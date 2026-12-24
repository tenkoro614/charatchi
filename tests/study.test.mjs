// Study: topics with a lesson to watch and an exam to sit. What a topic must have, that its lesson can be drawn,
// and what the server keeps of it: the mood it gives, the best exam, and what the diary hears that night.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { HOUR, RULES } from "../server/rules.mjs";
import { TOPICS, TOPIC_IDS, topicOf, mark } from "../public/study/topics.js";
import { createPen } from "../public/shows/stage.js";
import { dictionaries } from "../public/i18n.js";
import { whatsNew } from "../public/news.js";
import { startApp, settle } from "./helpers.mjs";

const root = new URL("../public/", import.meta.url);
const EDO = "edo-history";
const RIGHT = topicOf(EDO).exam.map((q) => q.answer);

async function withApp(options, fn) {
  const ctx = await startApp(options);
  try {
    await fn(ctx);
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
}

test("every topic has a teacher, a lesson and an exam, in both languages", () => {
  assert.ok(TOPIC_IDS.includes(EDO));
  assert.equal(new Set(TOPIC_IDS).size, TOPICS.length);
  const both = (value, what) => {
    for (const lang of ["ja", "en"]) assert.ok(typeof value?.[lang] === "string" && value[lang].trim(), `${what} (${lang})`);
  };
  for (const topic of TOPICS) {
    both(topic.title, `${topic.id} title`);
    both(topic.summary, `${topic.id} summary`);
    both(topic.subject, `${topic.id} subject`);
    assert.ok(topic.about.length > 20);
    assert.match(topic.released, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(existsSync(new URL(`fighters/${topic.teacher}/win.webp`, root)), `${topic.id}: no teacher ${topic.teacher}`);
    assert.ok(existsSync(new URL(`study/${topic.lesson}.js`, root)), `${topic.id}: no lesson`);
    assert.ok(topic.exam.length >= 3 && topic.passAt >= 1 && topic.passAt <= topic.exam.length);
    topic.exam.forEach((question, i) => {
      both(question.q, `${topic.id} question ${i + 1}`);
      both(question.why, `${topic.id} why ${i + 1}`);
      assert.equal(question.choices.length, 3);
      question.choices.forEach((choice, c) => both(choice, `${topic.id} question ${i + 1} choice ${c + 1}`));
      assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.choices.length);
      for (const lang of ["ja", "en"]) assert.equal(new Set(question.choices.map((c) => c[lang])).size, question.choices.length, "no choice twice");
    });
    // The right answer is not always in the same place.
    assert.ok(new Set(topic.exam.map((q) => q.answer)).size > 1);
    for (const r of topic.reactions) both(r, `${topic.id} reaction at ${r.at}`);
  }
});

test("an exam is marked question by question", () => {
  const topic = topicOf(EDO);
  assert.deepEqual(mark(topic, RIGHT), { right: [true, true, true, true, true], score: 5, total: 5, passed: true });
  const oneWrong = RIGHT.map((a, i) => (i === 2 ? (a + 1) % 3 : a));
  assert.deepEqual(mark(topic, oneWrong), { right: [true, true, false, true, true], score: 4, total: 5, passed: true });
  const twoWrong = oneWrong.map((a, i) => (i === 0 ? (a + 1) % 3 : a));
  assert.equal(mark(topic, twoWrong).passed, false);
  assert.equal(mark(topic, []).score, 0);
  assert.equal(topicOf("nothing"), null);
});

test("every lesson is a short video that can be drawn from start to end, in both languages", async () => {
  for (const topic of TOPICS) {
    const { show } = await import(`../public/study/${topic.lesson}.js`);
    assert.equal(show.id, topic.lesson);
    assert.deepEqual(show.langs, ["ja", "en"]);
    assert.ok(show.duration >= 30 && show.duration <= 90, `${show.duration} s`);
    assert.equal(show.scenes[0].from, 0);
    show.scenes.forEach((scene, i) => i && assert.equal(scene.from, show.scenes[i - 1].to));
    assert.equal(show.scenes.at(-1).to, show.duration);
    for (const r of topic.reactions) assert.ok(r.at > 0 && r.at < show.duration);
    assert.deepEqual(Object.keys(show.text.en).sort(), Object.keys(show.text.ja).sort());
    for (const file of [...Object.values(show.images), show.sprites]) assert.ok(existsSync(new URL(file, root)), `${file} is missing`);

    const sprites = JSON.parse(readFileSync(new URL(show.sprites, root), "utf8"));
    const images = Object.fromEntries(Object.keys(show.images).map((name) => [name, { width: 256, height: 256 }]));
    for (const lang of show.langs) {
      const calls = { drawImage: 0, fillText: 0 };
      const context = new Proxy({ font: "10px sans-serif", globalAlpha: 1 }, {
        get(target, key) {
          if (key in target) return target[key];
          if (key === "measureText") return (text) => ({ width: [...String(text)].length * 9 });
          if (/^create(Linear|Radial)Gradient$/.test(String(key))) return () => ({ addColorStop() {} });
          return (...args) => {
            if (key in calls) calls[key] += 1;
            for (const value of args) if (typeof value === "number") assert.ok(Number.isFinite(value), `${String(key)} was given ${value}`);
          };
        },
        set: (target, key, value) => ((target[key] = value), true),
      });
      const pen = createPen(context, images, sprites);
      for (let t = 0; t <= show.duration; t += 1 / 8) show.draw(pen, t, lang);
      assert.ok(calls.drawImage > 400 && calls.fillText > 1000, `${lang}: ${JSON.stringify(calls)}`);
    }
    const sound = show.soundtrack("ja", 8000);
    assert.ok(sound.length >= show.duration * 8000 && sound.some((v) => Math.abs(v) > 0.01), "the lesson has sound");
  }
});

test("the Study sheet has its words in both languages, and a drawn icon on its button", () => {
  const keys = (lang) => Object.keys(dictionaries[lang]).filter((k) => k.startsWith("study.") || k === "action.study").sort();
  assert.ok(keys("ja").length > 20);
  assert.deepEqual(keys("en"), keys("ja"));
  const html = readFileSync(new URL("index.html", root), "utf8");
  const button = /<button[^>]*id="study-btn"[^>]*>([\s\S]*?)<\/button>/.exec(html)[1];
  assert.doesNotMatch(button, /\p{Extended_Pictographic}/u);
  const icons = readFileSync(new URL("assets/icons.svg", root), "utf8");
  for (const id of ["book", "pencil", "hanamaru"]) assert.ok(icons.includes(`<symbol id="${id}"`), id);
  assert.ok(button.includes("/assets/icons.svg#book"));
});

test("a lesson and an exam lift the mood up to a cap per hour, and the best exam is kept", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    ctx.advance(5 * HOUR + 60_000); // a new pet is nearly as happy as it gets: let the afternoon wear that off
    const start = (await ctx.get("/api/state")).body.pet.happiness;
    assert.ok(start + RULES.study.capPerHour < 100);
    assert.deepEqual((await ctx.get("/api/study")).body.study, {});

    let res = await ctx.post("/api/study", { topic: EDO, lesson: true });
    assert.equal(res.status, 200);
    assert.equal(res.body.result, null);
    assert.equal(res.body.delta.happiness, RULES.study.lesson);
    assert.deepEqual([res.body.progress.lessons, res.body.progress.tries, res.body.progress.passed], [1, 0, false]);

    // A failed exam still counts as a try; its answers come back marked.
    const wrong = RIGHT.map((a) => (a + 1) % 3);
    res = await ctx.post("/api/study", { topic: EDO, answers: wrong });
    assert.deepEqual(res.body.result, { right: [false, false, false, false, false], score: 0, total: 5, passed: false });
    assert.equal(res.body.delta.happiness, RULES.study.tried);
    assert.deepEqual([res.body.progress.tries, res.body.progress.best, res.body.progress.passed], [1, 0, false]);

    res = await ctx.post("/api/study", { topic: EDO, answers: RIGHT });
    assert.equal(res.body.result.passed, true);
    assert.equal(res.body.delta.happiness, RULES.study.pass);
    assert.equal(res.body.state.pet.happiness, start + RULES.study.lesson + RULES.study.tried + RULES.study.pass);

    // A worse try later does not take the pass or the best score away, and the hour's cap holds.
    res = await ctx.post("/api/study", { topic: EDO, answers: wrong });
    assert.deepEqual([res.body.progress.tries, res.body.progress.best, res.body.progress.passed], [3, 5, true]);
    res = await ctx.post("/api/study", { topic: EDO, answers: RIGHT });
    assert.equal(res.body.enough, true);
    assert.equal(res.body.state.pet.happiness, start + RULES.study.capPerHour);
    assert.deepEqual((await ctx.get("/api/study")).body.study[EDO].best, 5);

    // Studied once, the topic is no longer new for this player.
    assert.ok(!res.body.state.whatsNew.study.includes(EDO));

    // What is not an exam of this topic is refused.
    for (const body of [{ topic: "nothing", lesson: true }, { topic: EDO }, { topic: EDO, answers: [0, 1] }, { topic: EDO, answers: [0, 1, 2, 3, 0] }, { topic: EDO, answers: "11111" }]) {
      assert.notEqual((await ctx.post("/api/study", body)).status, 200, JSON.stringify(body));
    }

    // The lesson is a memory in the journal, as a game or a video is (server/activities.mjs): one card per topic.
    const journal = (await ctx.get("/api/journal")).body;
    assert.ok(journal.activityKinds.includes("study"));
    const cards = journal.activities.filter((a) => a.kind === "study");
    assert.equal(cards.length, 1);
    assert.equal(cards[0].title.en, "The Edo Period");
    assert.equal(cards[0].icon, "book");
    assert.match(cards[0].facts.en, /Best exam: 5\/5, passed!/);
    assert.match(cards[0].note.en, /\bI\b|\bWe\b/, "how it felt, in the first person");

    // And the pet knows about it in chat: today's study, and everything it has studied so far.
    await ctx.post("/api/chat", { text: "えどじだいの べんきょう どうだった？", lang: "ja" });
    const chat = ctx.llm.calls.at(-1);
    const told = JSON.parse(chat.text.slice("Context (data): ".length, chat.text.indexOf("\nThe player says")));
    assert.equal(told.today.studied[0].topic, "The Edo Period");
    assert.deepEqual(told.studiedTopics.map((x) => [x.topic, x.lessonsWatched, x.exam.bestScore, x.exam.passed]), [["The Edo Period", 1, "5/5", true]]);
    assert.match(chat.system, /studiedTopics/);

    // That night's diary knows what was studied: one line per topic, with the day's best exam.
    ctx.advance(13 * HOUR);
    await ctx.get("/api/state");
    await settle(ctx);
    const diary = ctx.llm.calls.find((c) => c.text.includes("Today's record"));
    const studied = JSON.parse(diary.text.split("Today's record (data): ")[1]).day.studied;
    assert.equal(studied.length, 1);
    assert.equal(studied[0].topic, "The Edo Period");
    assert.equal(studied[0].watchedLesson, true);
    assert.deepEqual(studied[0].exam, { bestScore: "5/5", passed: true, tries: 4 });
    assert.match(diary.system, /studied/);

    // A sleeping pet does not study.
    assert.notEqual((await ctx.post("/api/study", { topic: EDO, lesson: true })).status, 200);
  }));

test("a new topic wears NEW for three days from its release, until it is studied", () => {
  const day = (d) => Date.parse(`${d}T12:00:00Z`);
  const released = topicOf(EDO).released;
  assert.ok(whatsNew({}, day(released)).study.includes(EDO));
  assert.ok(!whatsNew({ studied: { [EDO]: { lessons: 1 } } }, day(released)).study.includes(EDO));
  const later = new Date(day(released) + 3 * 24 * HOUR).toISOString().slice(0, 10);
  assert.ok(!whatsNew({}, day(later)).study.includes(EDO));
});

test("every lesson has its own picture for the study list", () => {
  for (const topic of TOPICS) {
    const file = new URL(`../public/assets/study/${topic.id}.svg`, import.meta.url);
    assert.ok(existsSync(file), `no picture for ${topic.id}`);
    assert.match(readFileSync(file, "utf8"), /^<svg /);
  }
  assert.match(readFileSync(new URL("../public/study.js", import.meta.url), "utf8"), /\/assets\/study\/\$\{id\}\.svg/);
});
