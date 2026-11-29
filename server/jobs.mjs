// Background job runner (one per player): diary → evolution art, one job at a time in creation order.
import fs from "node:fs/promises";
import path from "node:path";
import { gameTime } from "./clock.mjs";
import { stageForAge, RULES } from "./rules.mjs";
import { AppError, errorCode } from "./errors.mjs";
import { currentForm, careSummary, addForm, pushEvent, roomOf } from "./sim.mjs";
import { personaContext, describeGame, L } from "./context.mjs";
import { DIARY_SCHEMA, diarySystem, diaryUser, readDiary, evolutionPrompt, roomPrompt } from "./prompts.mjs";
import { smallJpeg, splitSheet, roomJpeg, rasterRoom } from "./images.mjs";

export function createJobRunner({ getState, store, llm, fal, assetsDir, now = Date.now, onChange = () => {}, log = console }) {
  let running = null;

  /** Jobs left "running" after a restart are queued again. */
  function recover() {
    const state = getState();
    if (!state) return;
    for (const job of state.jobs) if (job.status === "running") job.status = "queued";
  }

  function kick() {
    // Start asynchronously so an empty run can never leave a settled promise blocking future jobs.
    running ??= Promise.resolve().then(drain).finally(() => {
      running = null;
    });
    return running;
  }

  async function drain() {
    for (;;) {
      const state = getState();
      const job = state?.jobs.find((j) => j.status === "queued");
      if (!job) return;
      job.status = "running";
      job.attempts += 1;
      job.error = null;
      try {
        await runJob(state, job);
        if (getState() !== state) return; // reset while running: discard
        job.status = "done";
      } catch (error) {
        if (getState() !== state) return;
        const code = errorCode(error);
        log.error(`job ${job.id} (${job.dayKey}, ${job.step}) failed: ${error.message}`);
        job.status = "failed";
        job.error = code;
        const day = state.days[job.dayKey];
        if (day) {
          if (job.step === "diary") day.diaryStatus = "failed";
          else day.evolution = { status: "failed", error: code };
        }
      }
      await store.save(state, { immediate: true });
      onChange();
    }
  }

  async function referenceImage(state, form) {
    if (form.kind === "evolved") {
      try {
        return { mediaType: "image/png", data: await store.readFormCell(form.id, "neutral") };
      } catch {
        /* fall back to the original art */
      }
    }
    return { mediaType: "image/png", data: await fs.readFile(path.join(assetsDir, "game-neutral-base.png")) };
  }

  /**
   * Redraws the pet's room for its new form, starting from the room it lives in now.
   * The room is a nice-to-have: if it can't be drawn, the new form keeps the old room and still evolves.
   */
  async function drawRoom(state, form, newFormId, plan) {
    const current = roomOf(form);
    const keep = { description: current.description, visual: current.visual, imageFormId: current.imageFormId ?? null };
    if (!plan.room || typeof fal.editRoom !== "function") return keep;
    try {
      let reference;
      try {
        reference = current.imageFormId != null
          ? { mediaType: "image/jpeg", data: await store.readRoom(current.imageFormId) }
          : null;
      } catch {
        reference = null;
      }
      reference ??= { mediaType: "image/png", data: await rasterRoom(path.join(assetsDir, "room.svg")) };
      const drawn = await fal.editRoom({
        prompt: roomPrompt({ visual: plan.room.visual, formName: L(plan.name, "en") }),
        images: [reference],
      });
      if (getState() !== state) return keep;
      await store.writeRoom(newFormId, await roomJpeg(drawn));
      return { description: plan.room.description, visual: plan.room.visual, imageFormId: newFormId };
    } catch (error) {
      log.warn?.(`room for form ${newFormId} was not drawn (${error.message}); keeping the current room`);
      return keep;
    }
  }

  async function runJob(state, job) {
    const day = state.days[job.dayKey];
    if (!day) throw new AppError("jobState");
    const form = currentForm(state);
    const memoriesById = new Map(state.memories.map((m) => [m.id, m]));
    const eaten = day.events.filter((e) => e.type === "feed").map((e) => memoriesById.get(e.memoryId)).filter(Boolean);

    // Step 1: diary (skipped if it already exists, e.g. on retry).
    if (!day.diary) {
      job.step = "diary";
      day.diaryStatus = "writing";
      onChange();
      const stage = stageForAge(day.age);
      const context = personaContext(state, day.closedAt ?? state.sim.t, "en", { includeToday: false, stage });
      const photos = [];
      for (const memory of eaten.slice(0, 4)) {
        try {
          photos.push({ mediaType: "image/jpeg", data: await smallJpeg(await store.readMemory(memory.id)) });
        } catch {
          /* missing file: skip */
        }
      }
      const chats = day.events.filter((e) => e.type === "chat" && e.text);
      const dayRecord = {
        ...context,
        day: {
          date: day.key,
          dayOfLife: day.age,
          memories: eaten.map((m) => ({
            title: L(m.title, "en"),
            taste: L(m.taste, "en"),
            flavor: m.flavor,
            playerNote: m.caption || null,
            motif: m.motif,
          })),
          games: day.events.filter((e) => e.type === "play").map((e) => describeGame(e)),
          conversations: chats.map((e) => ({ player: e.text, me: e.reply })),
          pats: day.care.pats,
          care: careSummary(day),
        },
      };
      const raw = await llm.json({
        system: diarySystem({ name: state.pet.name, form, age: day.age, stage }),
        images: [await referenceImage(state, form), ...photos],
        text: diaryUser({ titles: eaten.slice(0, photos.length).map((m) => L(m.title, "en")), dayRecord }),
        schema: DIARY_SCHEMA,
        maxTokens: 8192,
        effort: "medium",
        timeoutMs: 120_000,
      });
      if (getState() !== state) return;
      const { diary, plan } = readDiary(raw);
      day.diary = diary;
      day.plan = plan;
      day.diaryStatus = "done";
      // On an evolving day the diary is announced later, together with the new form (see revealForm).
      if (!job.evolve) pushEvent(state, { type: "diary", at: gameTime(state.clock, now()), dayKey: day.key });
      await store.save(state, { immediate: true });
      onChange();
    }

    if (!job.evolve) return;

    // Step 2: drawing.
    job.step = "drawing";
    if (!fal.configured) throw new AppError("noFal");
    if (!day.plan) throw new AppError("output", { detail: "no evolution plan" });
    day.evolution = { status: "drawing" };
    onChange();
    const artMemories = [...eaten]
      .sort((a, b) => b.nutrition - a.nutrition || b.at - a.at)
      .slice(0, RULES.limits.artMemories);
    const refs = [await referenceImage(state, form)];
    for (const memory of artMemories) {
      try {
        refs.push({ mediaType: "image/jpeg", data: await smallJpeg(await store.readMemory(memory.id), 1024) });
      } catch {
        /* skip */
      }
    }
    const formId = Math.max(...state.forms.map((f) => f.id)) + 1;
    const prompt = evolutionPrompt({
      formId,
      photoCount: refs.length - 1,
      visual: day.plan.visual,
      care: careSummary(day),
      stage: stageForAge(day.age + 1),
    });
    const sheetPng = await fal.editImage({ prompt, images: refs });
    const { cells, sheet } = await splitSheet(sheetPng);
    if (getState() !== state) return;
    const newFormId = Math.max(...state.forms.map((f) => f.id)) + 1;
    await store.writeForm(newFormId, cells, sheet);
    const room = await drawRoom(state, form, newFormId, day.plan);
    if (getState() !== state) return;
    const newForm = {
      id: newFormId,
      kind: "evolved",
      parent: form.id,
      name: day.plan.name,
      description: day.plan.description,
      personality: day.plan.personality,
      voice: day.plan.voice,
      visual: day.plan.visual,
      room,
      dayKey: day.key,
      memoryIds: artMemories.map((m) => m.id),
    };
    day.evolution = { status: "done", formId: newFormId };
    const t = Math.max(state.sim.t, gameTime(state.clock, now()));
    addForm(state, newForm, t);
  }

  /** Requeue a failed job for that day (continues from the failed step). */
  function retry(key) {
    const state = getState();
    const job = state?.jobs.find((j) => j.dayKey === key && j.status === "failed");
    if (!job) throw new AppError("jobState");
    job.status = "queued";
    job.error = null;
    const day = state.days[key];
    if (day) {
      if (!day.diary) day.diaryStatus = "queued";
      else if (job.evolve) day.evolution = { status: "queued" };
    }
    kick();
  }

  return {
    recover,
    kick,
    retry,
    get running() {
      return running;
    },
    hasQueued: () => Boolean(getState()?.jobs.some((j) => j.status === "queued")),
  };
}

