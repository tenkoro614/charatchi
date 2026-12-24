// Mochi TV: the pet watches episodes on its phone. The mood it gives, the memory it leaves, and the likes and
// comments that every player shares.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { existsSync } from "node:fs";
import { HOUR, RULES } from "../server/rules.mjs";
import { AppError } from "../server/errors.mjs";
import { createAuth } from "../server/auth.mjs";
import { cleanComment, COMMENT_LIMITS } from "../server/shows.mjs";
import { FEED, MOCHI, SHOW_IDS, episodeOf, playlist, likesAt, compact } from "../public/shows/feed.js";
import { startApp, settle, tempDir, fakeLlm } from "./helpers.mjs";

/** The journal's memories of one kind of activity (server/activities.mjs). */
const ofKind = (journal, kind) => journal.activities.filter((a) => a.kind === kind);

const FIREBASE = { projectId: "demo", apiKey: "k", authDomain: "demo.firebaseapp.com", sdkVersion: "12.18.0" };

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

/** An app where players sign in: "ok:<name>" is a good token for the player <name>. */
async function loginApp(options, fn) {
  const dataDir = await tempDir();
  const auth = await createAuth({
    firebase: FIREBASE,
    dataDir,
    env: { SESSION_SECRET: "x".repeat(32) },
    verifyIdToken: async (token) => {
      if (!token.startsWith("ok:")) throw new AppError("auth");
      const uid = token.slice(3);
      return { uid, email: `${uid}@example.com`, name: uid, emailVerified: true };
    },
  });
  return withApp({ dataDir, auth, ...options }, fn);
}

const cookieOf = (res) => ({ cookie: res.headers["set-cookie"][0].split(";")[0] });
const signIn = async (ctx, name) => cookieOf(await ctx.post("/api/session", { idToken: `ok:${name}` }));
const UK = "uk-day";

test("every episode comes with its title, reactions, comments and stock lines, in both languages", async () => {
  assert.deepEqual(SHOW_IDS.slice(0, 3), ["japan-company", "usa-day", "uk-day"]);
  assert.equal(new Set(SHOW_IDS).size, SHOW_IDS.length);
  const both = (value, what) => assert.ok(value?.ja?.trim() && value?.en?.trim(), `${what} needs ja and en`);
  for (const episode of FEED) {
    const { show } = await import(`../public/shows/${episode.id}.js`);
    assert.equal(show.id, episode.id);
    assert.ok(MOCHI[episode.channel.by] && episode.channel.handle.startsWith("@"), `${episode.id} needs a channel`);
    both(episode.channel.name, `${episode.id} channel`);
    assert.equal(show.host, episode.channel.by, `${episode.id}: the channel in the corner of the video is the one under it`);
    assert.equal(show.text.en.channel, episode.channel.name.en);
    assert.equal(show.text.ja.channel, episode.channel.name.ja);
    assert.ok(episode.about.length > 40, `${episode.id}: the AI is told what kind of video it is`);
    assert.ok(episode.comments.some((c) => c.by === episode.channel.by), `${episode.id}: its maker says something under it`);
    both(episode.title, `${episode.id} title`);
    both(episode.caption, `${episode.id} caption`);
    assert.ok(episode.facts.length >= 6);
    assert.ok(episode.reactions.length >= Math.min(8, Math.max(4, Math.floor(show.feature / 4))), `${episode.id}: the pet should have plenty to say`);
    let before = -2;
    for (const r of episode.reactions) {
      both(r, `${episode.id} reaction at ${r.at}`);
      assert.ok(r.at >= before + 2 && r.at < show.feature - 0.3, `${episode.id}: reaction at ${r.at} is too close to its neighbor or to the end`);
      assert.ok([...r.ja].length <= 18 && r.en.length <= 34, `${episode.id}: "${r.en}" is too long for the bubble`);
      before = r.at;
    }
    assert.ok(episode.comments.length >= 6);
    for (const c of episode.comments) {
      assert.ok(MOCHI[c.by], `${c.by} is not a mochi`);
      assert.ok(existsSync(new URL(`../public/fighters/${c.by}/win.webp`, import.meta.url)));
      both(c, `${episode.id} comment by ${c.by}`);
    }
    for (const line of [...episode.notes, ...episode.remarks]) both(line, `${episode.id} stock line`);
    // A stock comment must pass the same check as one the AI writes.
    for (const line of episode.remarks) assert.deepEqual(cleanComment(line), line);
    for (const line of episode.notes) assert.match(line.en, /\b(I|my|me)\b/i, "a memory is told in the first person");
  }
});

test("the phone stops before the card for the game, and shuffles so that no channel plays twice in a row", async () => {
  for (const id of SHOW_IDS) {
    const { show } = await import(`../public/shows/${id}.js`);
    assert.equal(show.scenes.at(-1).id, "cta");
    assert.equal(show.feature, show.scenes.at(-1).from);
    assert.ok(show.feature >= 10 && show.feature < show.duration);
  }
  let n = 0;
  const random = () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648);
  const seenOrders = new Set();
  for (let round = 0; round < 40; round++) {
    const seen = round % 2 ? { "uk-day": 2, "mochi-news": 1 } : {};
    const first = round % 5 === 0 ? "usa-day" : null;
    const order = playlist(seen, { first, random });
    assert.deepEqual([...order].sort(), [...SHOW_IDS].sort(), "every episode once");
    if (first) assert.equal(order[0], first);
    order.forEach((id, i) => assert.notEqual(episodeOf(id).channel.by, episodeOf(order[(i + 1) % order.length]).channel.by, `${order.join(" ")}: two alike in a row`));
    seenOrders.add(order.join(" "));
  }
  assert.ok(seenOrders.size > 30, "a new order each time");
});

test("likes grow with the days, and counts read like a phone app's", () => {
  const episode = FEED[0];
  const day0 = Date.parse(`${episode.released}T12:00:00Z`);
  assert.equal(likesAt(episode, day0), episode.likes);
  assert.ok(likesAt(episode, day0 + 3 * 24 * HOUR) > likesAt(episode, day0 + 24 * HOUR));
  assert.ok(likesAt(episode, day0 + 60 * 24 * HOUR) > likesAt(episode, day0 + 30 * 24 * HOUR));
  assert.equal(likesAt(episode, day0 - 24 * HOUR), episode.likes);
  assert.deepEqual([7, 999, 1000, 1280, 9999, 12345].map(compact), ["7", "999", "1K", "1.2K", "9.9K", "12K"]);
});

test("a public comment is short, in both languages, and carries no link, address or number", () => {
  const ok = { ja: "れつ、ならんで みたい。", en: "I want to join the queue." };
  assert.deepEqual(cleanComment({ ja: "  れつ、ならんで\n みたい。 ", en: ok.en }), ok);
  assert.equal(cleanComment({ ja: ok.ja }), null);
  assert.equal(cleanComment({ ja: "あ".repeat(COMMENT_LIMITS.ja + 1), en: ok.en }), null);
  for (const bad of ["see https://x.example", "mail me@example", "call 0901234567", "go to charatchi.web.app", "#follow me", "<b>hi</b>"]) {
    assert.equal(cleanComment({ ja: ok.ja, en: bad }), null, bad);
  }
});

test("watching lifts the mood up to a cap per hour, and one episode is one memory however often it is seen", () =>
  withApp({}, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    ctx.advance(5 * HOUR + 60_000); // a new pet is nearly as happy as it gets: let the afternoon wear that off
    const start = (await ctx.get("/api/state")).body.pet.happiness;
    assert.ok(start + RULES.watch.capPerHour < 100);

    let res = await ctx.post("/api/watch", { show: UK });
    assert.equal(res.status, 200);
    assert.equal(res.body.first, true);
    assert.equal(res.body.enough, false);
    assert.equal(res.body.state.pet.happiness, start + RULES.watch.gain);
    assert.equal(res.body.state.pet.watchedEnough, false);

    res = await ctx.post("/api/watch", { show: UK });
    assert.equal(res.body.first, false, "seen before");
    assert.equal(res.body.state.pet.happiness, start + 2 * RULES.watch.gain);
    assert.equal(res.body.state.pet.watchedEnough, true);

    res = await ctx.post("/api/watch", { show: "usa-day" });
    assert.equal(res.body.first, true);
    assert.equal(res.body.enough, true, "the hour's cap is reached");
    assert.equal(res.body.delta.happiness, 0);
    assert.equal(res.body.state.pet.happiness, start + RULES.watch.capPerHour);

    await settle(ctx);
    const journal = (await ctx.get("/api/journal")).body;
    assert.deepEqual(ofKind(journal, "videos").map((w) => [w.show, w.count]), [["usa-day", 1], [UK, 2]], "newest first, one card per episode");
    assert.equal(ofKind(journal, "videos")[1].title.en, "I tried ONE day in the UK");
    assert.equal(ofKind(journal, "videos")[1].written, true);
    assert.deepEqual((await ctx.get("/api/shows")).body.watched, { [UK]: 2, "usa-day": 1 });

    // The next hour it cheers the pet up again.
    ctx.advance(HOUR);
    res = await ctx.post("/api/watch", { show: UK });
    assert.equal(res.body.delta.happiness > 0, true);

    assert.equal((await ctx.post("/api/watch", { show: "no-such-show" })).status, 400);
    // Asleep, the pet watches nothing.
    ctx.advance(9 * HOUR);
    assert.equal((await ctx.post("/api/watch", { show: UK })).body.error, "sleeping");
  }));

test("the pet writes its memory from its own life and its public comment from the episode alone", () =>
  loginApp({}, async (ctx) => {
    const alice = await signIn(ctx, "alice");
    await ctx.post("/api/pet", { name: "ひみつのなまえ" }, alice);
    assert.equal((await ctx.post("/api/watch", { show: UK }, alice)).status, 200);
    await ctx.get("/api/wait", alice);
    await settle(ctx);

    const note = ctx.llm.calls.find((c) => c.text.startsWith("The episode you just watched"));
    const remark = ctx.llm.calls.find((c) => c.text.startsWith("The episode (data)"));
    assert.match(note.system, /for your diary/);
    assert.match(note.system, /ひみつのなまえ/, "its memory is its own");
    assert.match(note.text, /lamp post/);
    assert.doesNotMatch(remark.system + remark.text, /ひみつのなまえ|Memories|Your current state/, "nothing private goes into a public comment");
    assert.match(remark.system, /It is public/);

    const journal = (await ctx.get("/api/journal", alice)).body;
    assert.equal(ofKind(journal, "videos")[0].note.en, "Losing stung! But it was fun."); // what the stand-in AI writes
    assert.equal(ofKind(journal, "videos")[0].mood, "proud");

    // The pet is told about the video when the player talks to it later.
    await ctx.post("/api/chat", { text: "イギリスの どうが どうだった？", lang: "ja" }, alice);
    const chat = ctx.llm.calls.at(-1);
    const context = JSON.parse(chat.text.slice("Context (data): ".length, chat.text.indexOf("\nThe player says")));
    assert.equal(context.watchedVideos[0].title, "I tried ONE day in the UK");
    assert.equal(context.watchedVideos[0].timesWatched, 1);
    assert.match(chat.system, /watchedVideos/);

    // That night's diary knows the video was watched.
    ctx.advance(13 * HOUR);
    await ctx.get("/api/state", alice);
    await settle(ctx);
    const diary = ctx.llm.calls.find((c) => c.text.includes("Today's record"));
    assert.deepEqual(JSON.parse(diary.text.split("Today's record (data): ")[1]).day.videosWatched, ["I tried ONE day in the UK"]);
  }));

test("likes and comments are shared by every player; a comment shows the pet's kind and a tag, never its name", () =>
  loginApp({}, async (ctx) => {
    const alice = await signIn(ctx, "alice");
    const bob = await signIn(ctx, "bob");
    await ctx.post("/api/pet", { name: "アリスのペット" }, alice);
    await ctx.post("/api/pet", { name: "ボブのペット" }, bob);
    const world = FEED.find((e) => e.id === UK).comments.length;
    const of = (body, id = UK) => body.shows.find((s) => s.id === id);

    const before = of((await ctx.get("/api/shows", bob)).body);
    assert.equal(before.comments, world);
    assert.equal(before.liked, false);

    // Alice's pet watches: its comment appears for Bob too, once.
    await ctx.post("/api/watch", { show: UK }, alice);
    await ctx.post("/api/watch", { show: UK }, alice);
    await ctx.get("/api/wait", alice);
    await settle(ctx);
    let seenByBob = (await ctx.get(`/api/shows/comments?show=${UK}`, bob)).body.comments;
    assert.equal(seenByBob.length, world + 1);
    const hers = seenByBob[0];
    assert.equal(hers.text.en, "Flat mochi got me.");
    assert.equal(hers.mine, false);
    assert.match(hers.tag, /^[0-9A-F]{4}$/);
    assert.ok(hers.name.en && hers.name.ja);
    assert.doesNotMatch(JSON.stringify(seenByBob), /アリスのペット|alice/, "neither the pet's name nor the player's");
    assert.equal(seenByBob.at(-1).world, true);
    assert.equal(seenByBob.filter((c) => c.creator).length, 1);
    const seenByAlice = (await ctx.get(`/api/shows/comments?show=${UK}`, alice)).body.comments;
    assert.equal(seenByAlice[0].mine, true);
    assert.equal(of((await ctx.get("/api/shows", bob)).body).comments, world + 1);

    // Likes: one per player, and they can be taken back.
    let liked = of((await ctx.post("/api/shows/like", { show: UK, liked: true }, alice)).body);
    assert.equal(liked.likes, before.likes + 1);
    liked = of((await ctx.post("/api/shows/like", { show: UK, liked: true }, alice)).body);
    assert.equal(liked.likes, before.likes + 1, "liking twice counts once");
    const forBob = of((await ctx.post("/api/shows/like", { show: UK, liked: true }, bob)).body);
    assert.deepEqual([forBob.likes, forBob.liked], [before.likes + 2, true]);
    assert.equal(of((await ctx.post("/api/shows/like", { show: UK, liked: false }, bob)).body).likes, before.likes + 1);
    assert.equal(of((await ctx.get("/api/shows", alice)).body, "usa-day").liked, false);

    // It is all on disk, with the player kept apart from what is shown.
    await ctx.app.flush();
    const saved = JSON.parse(await fs.readFile(path.join(ctx.dataDir, "shows", `${UK}.json`), "utf8"));
    assert.equal(saved.likes.length, 1);
    assert.equal(saved.comments.length, 1);

    // Bob reports the comment: it is hidden from everybody but its own pet, at once.
    assert.equal((await ctx.post("/api/shows/report", { show: UK, id: hers.id }, alice)).status, 400, "not one's own");
    assert.equal((await ctx.post("/api/shows/report", { show: UK, id: "world-0" }, bob)).status, 400, "not the world's");
    const after = await ctx.post("/api/shows/report", { show: UK, id: hers.id }, bob);
    assert.equal(after.body.comments.length, world);
    assert.equal(of((await ctx.get("/api/shows", bob)).body).comments, world);
    assert.equal((await ctx.get(`/api/shows/comments?show=${UK}`, alice)).body.comments[0].mine, true);

    // A new pet takes the old one's comments and likes away.
    await ctx.post("/api/pet", { name: "あたらしい", reset: true }, alice);
    await ctx.app.flush();
    const cleared = JSON.parse(await fs.readFile(path.join(ctx.dataDir, "shows", `${UK}.json`), "utf8"));
    assert.deepEqual([cleared.likes.length, cleared.comments.length], [0, 0]);
  }));

test("a comment the AI gets wrong is replaced by a stock line; a guest's pet remembers but does not comment", () =>
  loginApp({}, async (ctx) => {
    const llm = ctx.llm;
    const json = llm.json.bind(llm);
    llm.json = (input) => json(input.schema.properties.comment ? { ...input, text: `${input.text} LEAK` } : input);
    const alice = await signIn(ctx, "alice");
    await ctx.post("/api/pet", { name: "モチ" }, alice);
    await ctx.post("/api/watch", { show: UK }, alice);
    await ctx.get("/api/wait", alice);
    await settle(ctx);
    const mine = (await ctx.get(`/api/shows/comments?show=${UK}`, alice)).body.comments[0];
    assert.equal(mine.mine, true);
    assert.ok(FEED.find((e) => e.id === UK).remarks.some((r) => r.en === mine.text.en), "a stock line stood in");

    const guest = cookieOf(await ctx.post("/api/guest", {}));
    await ctx.post("/api/pet", { name: "ゲスト" }, guest);
    const calls = llm.calls.length;
    const res = await ctx.post("/api/watch", { show: UK }, guest);
    assert.equal(res.body.first, true);
    await settle(ctx);
    assert.equal(llm.calls.length, calls, "no AI for a guest's video");
    const forGuest = (await ctx.get(`/api/shows/comments?show=${UK}`, guest)).body.comments;
    assert.equal(forGuest.filter((c) => c.mine).length, 0);
    assert.equal(forGuest.filter((c) => !c.world).length, 1, "it still reads the others'");
    const journal = (await ctx.get("/api/journal", guest)).body;
    assert.equal(ofKind(journal, "videos").length, 1);
    assert.equal(ofKind(journal, "videos")[0].written, false);
    assert.ok(ofKind(journal, "videos")[0].note.ja);
  }));

test("without the AI the memory and the comment are stock lines of the episode", () =>
  withApp({ llm: { ...fakeLlm(), configured: false } }, async (ctx) => {
    await ctx.post("/api/pet", { name: "モチ" });
    await ctx.post("/api/watch", { show: "japan-company" });
    await settle(ctx);
    const episode = FEED[0];
    const journal = (await ctx.get("/api/journal")).body;
    assert.ok(episode.notes.some((n) => n.en === ofKind(journal, "videos")[0].note.en));
    const comments = (await ctx.get("/api/shows/comments?show=japan-company")).body.comments;
    assert.equal(comments[0].mine, true);
    assert.ok(episode.remarks.some((r) => r.en === comments[0].text.en));
    assert.equal(comments[0].avatar, "/assets/happy.png", "the first form's picture is one every page has");
  }));
