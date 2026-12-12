// Background job runner (one per player): diary → evolution art, one job at a time in creation order.
// A new pet's first photo has a job of its own kind ("first"): plan → art, minutes after the photo, with no diary.
import fs from "node:fs/promises";
import path from "node:path";
import { gameTime } from "./clock.mjs";
import { stageForAge, RULES } from "./rules.mjs";
import { AppError, errorCode } from "./errors.mjs";
import { currentForm, careSummary, addForm, pushEvent, roomOf, firstMemoryIds } from "./sim.mjs";
import { personaContext, L } from "./context.mjs";
import { activitiesOfDay } from "./activities.mjs";
import { petPlanBrief, applyPetPlans } from "./plans.mjs";
import { earn, wishable, applyWish } from "./shop.mjs";
import { episodeOf } from "../public/shows/feed.js";
import { topicOf } from "../public/study/topics.js";
import {
  DIARY_SCHEMA, diarySystem, diaryUser, readDiary, evolutionPrompt, roomPrompt, FIRST_SCHEMA, firstSystem, firstUser, readFirst,
} from "./prompts.mjs";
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
        await (job.kind === "first" ? runFirst(state, job) : runJob(state, job));
        if (getState() !== state) return; // reset while running: discard
        job.status = "done";
        if (job.kind === "first" && state.intro) state.intro.first = "done";
      } catch (error) {
        if (getState() !== state) return;
        const code = errorCode(error);
        log.error(`job ${job.id} (${job.dayKey}, ${job.step}) failed: ${error.message}`);
        job.status = "failed";
        job.error = code;
        const day = state.days[job.dayKey];
        if (job.kind === "first") {
          // Nothing for the player to retry: the photo makes the pet evolve tonight, like any other.
          state.jobs.splice(state.jobs.indexOf(job), 1);
          if (state.intro) state.intro.first = "failed";
        } else if (day) {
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

  /** The first evolution: one photo, no diary, the room stays as it is. */
  async function runFirst(state, job) {
    const memory = state.memories.find((m) => m.id === job.memoryId);
    if (!memory) throw new AppError("jobState");
    if (!fal.configured) throw new AppError("noFal");
    const form = currentForm(state);
    const day = state.days[job.dayKey];
    const stage = stageForAge(day?.age ?? 1);
    const photo = await store.readMemory(memory.id);

    if (!job.plan) {
      job.step = "plan";
      onChange();
      const raw = await llm.json({
        system: firstSystem({ name: state.pet.name, form, stage }),
        images: [await referenceImage(state, form), { mediaType: "image/jpeg", data: await smallJpeg(photo) }],
        text: firstUser({
          memory: { title: L(memory.title, "en"), taste: L(memory.taste, "en"), playerNote: memory.caption || null, motif: memory.motif },
        }),
        schema: FIRST_SCHEMA,
        maxTokens: 4096,
        effort: "low",
        timeoutMs: 60_000,
      });
      if (getState() !== state) return;
      job.plan = readFirst(raw);
      await store.save(state, { immediate: true });
    }

    job.step = "drawing";
    onChange();
    const formId = Math.max(...state.forms.map((f) => f.id)) + 1;
    const prompt = evolutionPrompt({
      formId,
      photoCount: 1,
      visual: job.plan.visual,
      // A newborn that has just had its first meal: bright and well.
      care: { hungryHours: 0, boredHours: 0, averageFullness: 80, averageHappiness: 80 },
      stage,
    });
    const sheetPng = await fal.editImage({
      prompt,
      images: [await referenceImage(state, form), { mediaType: "image/jpeg", data: await smallJpeg(photo, 1024) }],
    });
    const { cells, sheet } = await splitSheet(sheetPng);
    if (getState() !== state) return;
    const newFormId = Math.max(...state.forms.map((f) => f.id)) + 1;
    await store.writeForm(newFormId, cells, sheet);
    if (getState() !== state) return;
    const room = roomOf(form);
    addForm(
      state,
      {
        id: newFormId,
        kind: "evolved",
        early: true,
        parent: form.id,
        name: job.plan.name,
        description: job.plan.description,
        personality: job.plan.personality,
        voice: job.plan.voice,
        visual: job.plan.visual,
        room: { description: room.description, visual: room.visual, imageFormId: room.imageFormId ?? null },
        dayKey: job.dayKey,
        memoryIds: [memory.id],
      },
      Math.max(state.sim.t, gameTime(state.clock, now())),
    );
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
      const context = personaContext(state, day.closedAt ?? state.sim.t, "en", { includeToday: false, stage, dayKey: day.key });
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
          // The day's games, videos and study, each as its activity tells a day (activities.mjs).
          ...activitiesOfDay(state, day),
          conversations: chats.map((e) => ({ player: e.text, me: e.reply })),
          pats: day.care.pats,
          care: careSummary(day),
        },
        // The pet's own calendar and what it may plan tonight (plans.mjs).
        calendar: petPlanBrief(state, day.key),
        // What the pet may wish for from the shop (shop.mjs): only what the catalogue sells.
        shop: { canWishFor: wishable(state, gameTime(state.clock, now())) },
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
      const { diary, plan, calendar, wish } = readDiary(raw);
      day.diary = diary;
      day.plan = plan;
      // The pet's calendar changes with the diary, once (a diary written again changes nothing more).
      day.planChanges ??= applyPetPlans(state, day.key, calendar, gameTime(state.clock, now()));
      if (!day.wished) day.wished = Boolean(applyWish(state, wish, gameTime(state.clock, now()))) || true; // once per diary
      day.diaryStatus = "done";
      earn(state, "diary", gameTime(state.clock, now()), { key: day.key }); // the diary coming out earns a はなまる (shop.mjs)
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
    // A photo that already made the pet evolve on its first day is not used again.
    const early = firstMemoryIds(state);
    const fresh = eaten.filter((m) => !early.has(m.id));
    if (eaten.length && !fresh.length) {
      day.evolution = { status: "none" };
      pushEvent(state, { type: "diary", at: gameTime(state.clock, now()), dayKey: day.key });
      return;
    }
    day.evolution = { status: "drawing" };
    onChange();
    const artMemories = [...fresh]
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
    const job = state?.jobs.find((j) => j.dayKey === key && j.status === "failed" && j.kind !== "first");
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

