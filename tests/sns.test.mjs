// もちグラム (public/sns.js, public/sns/posts.js, public/sns/pictures.js, server/sns.mjs): the photo app where the
// cast show off. The catalogue keeps its own rules, every post has a picture that can be drawn, and the save keeps
// the day the app was last opened and the hearts given.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CAST_IDS } from "../public/cast.js";
import { MOCHI } from "../public/shows/feed.js";
import { POSTS, POST_IDS, ACCOUNTS, postOf, timeline, unread, dayKey, commentCount } from "../public/sns/posts.js";
import { PICTURES, needsOf, fileOf } from "../public/sns/pictures.js";
import { snsView, readSns, likePost, unreadPosts } from "../server/sns.mjs";
import { badgeCounts } from "../server/badges.mjs";
import { startApp, settle, at } from "./helpers.mjs";

const read = (name) => fs.readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8");
const codeOf = (fn) => { try { fn(); } catch (error) { return error.code; } return null; };
const FIRST_DAY = "2026-12-19"; // the day the app opened, with thirty posts in it
const FACES = ["happy", "sad", "sleepy", "hungry", "excited", "proud", "embarrassed", "surprised", "curious", "calm", "worried"];

/** Every piece of text in a post, as [where, { ja, en }]. */
function wordsOf(post) {
  const out = [["caption", post.caption], ["remark", post.remark], ...post.tags.map((tag, i) => [`tag ${i}`, tag])];
  if (post.place) out.push(["place", post.place]);
  post.comments.forEach((comment, i) => {
    out.push([`comment ${i}`, comment]);
    comment.replies.forEach((reply, k) => out.push([`comment ${i} reply ${k}`, reply]));
  });
  return out;
}

test("the app opens with thirty posts by thirty different mochi, and all forty of the cast are in it", () => {
  const first = POSTS.filter((post) => post.released <= FIRST_DAY);
  assert.equal(first.length, 30);
  assert.equal(new Set(first.map((post) => post.by)).size, 30, "one post each, to begin with");
  const seen = new Set(POSTS.flatMap((post) => [post.by, ...post.comments.flatMap((c) => [c.by, ...c.replies.map((r) => r.by)])]));
  assert.deepEqual(CAST_IDS.filter((id) => !seen.has(id)), [], "everybody posts or has something to say");
  assert.deepEqual(Object.keys(ACCOUNTS).sort(), [...CAST_IDS].sort(), "everybody has an account");
  assert.equal(new Set(Object.values(ACCOUNTS)).size, CAST_IDS.length, "and no two share a handle");
  for (const handle of Object.values(ACCOUNTS)) assert.match(handle, /^@[a-z0-9]+(\.[a-z0-9]+)+$/, handle);
});

test("every post is told the same way: a poster, a day, a caption, hashtags, comments by others, and the pet's remark", () => {
  assert.equal(new Set(POST_IDS).size, POSTS.length, "no two posts share an id");
  let last = "";
  for (const post of POSTS) {
    assert.match(post.id, /^[a-z]+(-[a-z0-9]+)+$/, post.id);
    assert.ok(CAST_IDS.includes(post.by) && post.id.startsWith(`${post.by}-`), `${post.id} starts with its poster`);
    assert.match(post.released, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(post.released >= last, `${post.id}: the list is in the order they were posted`);
    last = post.released;
    assert.ok(Number.isInteger(post.likes) && post.likes >= 0, post.id);
    assert.ok(post.tags.length >= 2 && post.tags.length <= 4, `${post.id}: two to four hashtags`);
    assert.ok(post.about.length > 40, `${post.id}: says what the picture shows and what is really going on`);
    assert.ok(FACES.includes(post.remark.face), `${post.id}: the pet can make the face "${post.remark.face}"`);
    // The comments: two to five, by different mochi, none of them the poster; the poster only ever replies.
    assert.ok(post.comments.length >= 2 && post.comments.length <= 5, `${post.id}: ${post.comments.length} comments`);
    const by = post.comments.map((c) => c.by);
    assert.equal(new Set(by).size, by.length, `${post.id}: one comment each`);
    assert.ok(!by.includes(post.by), `${post.id}: nobody comments on their own post`);
    for (const comment of post.comments) {
      assert.ok(CAST_IDS.includes(comment.by), `${post.id}: ${comment.by}`);
      assert.ok(Number.isInteger(comment.likes) && comment.likes > 0);
      assert.ok(comment.replies.length <= 3, `${post.id}: a thread is short`);
      for (const reply of comment.replies) assert.ok(CAST_IDS.includes(reply.by), `${post.id}: ${reply.by} answers`);
    }
    assert.equal(commentCount(post), post.comments.reduce((n, c) => n + 1 + c.replies.length, 0));
    assert.equal(postOf(post.id), post);
  }
  assert.equal(postOf("nope"), null);
});

test("the words: both languages everywhere, everyday kanji with spaces, no emoji, no real names", () => {
  const brands = /instagram|insta\b|tiktok|youtube|twitter|facebook|snapchat|threads|インスタ|ティックトック|ユーチューブ|ツイッター|プラレール/i;
  for (const post of POSTS) {
    for (const [where, words] of wordsOf(post)) {
      const label = `${post.id} ${where}`;
      assert.ok(words.ja?.trim() && words.en?.trim(), `${label}: in both languages`);
      for (const text of [words.ja, words.en]) {
        assert.doesNotMatch(text, /\p{Extended_Pictographic}/u, `${label}: no emoji`);
        assert.doesNotMatch(text, brands, `${label}: nothing real`);
      }
      assert.doesNotMatch(words.en, /[\u3040-\u30ff]/u, `${label}: the English is English`);
    }
    // Hashtags: Japanese ones are words with spaces (the page closes them up), English ones a single word.
    for (const tag of post.tags) assert.match(tag.en, /^[a-z0-9]+$/, `${post.id}: #${tag.en}`);
    // What has to fit: the pet's bubble, and a caption a child will read to the end.
    assert.ok([...post.remark.ja].length <= 46, `${post.id}: the remark is ${[...post.remark.ja].length} characters`);
    assert.ok([...post.caption.ja].length <= 110, `${post.id}: the caption is ${[...post.caption.ja].length} characters`);
    for (const comment of post.comments) assert.ok([...comment.ja].length <= 70, `${post.id}: ${comment.by}'s comment is ${[...comment.ja].length} characters`);
    // The pet speaks for itself: "I", never a report on the poster.
    assert.doesNotMatch(post.remark.en, /^(It|This|The post|They) (is|shows|posted)/, `${post.id}: the remark is a feeling, not a summary`);
  }
  for (const handle of Object.values(ACCOUNTS)) assert.doesNotMatch(handle, brands);
  // Everybody is called what Mochi TV calls them.
  const names = new Set(Object.values(MOCHI).map((name) => name.ja));
  for (const post of POSTS) for (const [where, words] of wordsOf(post)) for (const [name] of words.ja.matchAll(/[ァ-ヶー]+もち|[ぁ-ん]{2,}もち/gu)) assert.ok(names.has(name), `${post.id} ${where}: ${name}`);
});

test("it is not all peace: rivals turn up under each other's posts, and somebody always counts", () => {
  const under = (id, who) => postOf(id).comments.some((c) => c.by === who);
  // The feuds the cast's settings already hold (public/cast.js BONDS) are carried into the comments.
  for (const [post, rival] of [["peacock-mirror", "flamingo"], ["flamingo-pose", "peacock"], ["sunflower-followers", "sakura"], ["sakura-farewell", "sunflower"], ["pinata-trailer31", "balloon"], ["balloon-sunrise", "pinata"], ["croissant-terrace", "pretzel"], ["gelato-seaside", "pizza"], ["pyramid-throwback", "volcano"], ["volcano-onsen", "pyramid"], ["takoyaki-queue", "sushi"], ["sushi-topshelf", "takoyaki"]]) assert.ok(under(post, rival), `${rival} has something to say under ${post}`);
  // …and it is still the kind of place where somebody answers back: most posts have a thread.
  const threads = POSTS.filter((post) => post.comments.some((c) => c.replies.some((r) => r.by === post.by)));
  assert.ok(threads.length >= POSTS.length * 0.8, `${threads.length} posts where the poster answers`);
  // Nobody is piled on: no one writes under more than a quarter of the posts.
  const said = {};
  for (const post of POSTS) for (const c of post.comments) said[c.by] = (said[c.by] ?? 0) + 1;
  for (const [who, n] of Object.entries(said)) assert.ok(n <= Math.ceil(POSTS.length / 4), `${who} comments ${n} times`);
});

test("every post has its picture, drawn in both languages from files that exist", () => {
  assert.deepEqual(Object.keys(PICTURES).sort(), [...POST_IDS].sort());
  for (const id of POST_IDS) {
    for (const lang of ["ja", "en"]) {
      const needs = needsOf(id, lang);
      for (const name of needs) assert.ok(fs.existsSync(new URL(`../public${fileOf(name)}`, import.meta.url)), `${id}: ${name}`);
      for (const name of needs.filter((n) => !n.startsWith("spot/"))) assert.ok(CAST_IDS.includes(name.split("/")[0]), `${id}: ${name}`);
    }
  }
  assert.deepEqual(needsOf("nope"), []);
  // The words in a picture come through t(ja, en): none is written straight into a drawing.
  const source = read("sns/pictures.js");
  const drawings = source.slice(source.indexOf("export const PICTURES"), source.indexOf("// ------------------------------------------------------------------ drawing one"));
  for (const [call] of drawings.matchAll(/g\.(?:text|telop|chip)\("[^"]*[ぁ-んァ-ヶ][^"]*"/gu)) assert.fail(`a picture has words in one language only: ${call}`);
  assert.doesNotMatch(source, /\p{Extended_Pictographic}/u);
});

test("the feed is newest first, shows nothing before its day, and counts what came out since the last look", () => {
  const dawn = Date.parse("2026-12-12T00:30:00Z");
  const feed = timeline(dawn);
  assert.ok(feed.length > 0 && feed.length < POSTS.length);
  assert.ok(feed.every((post) => post.released <= "2026-12-12"));
  assert.equal(feed[0].released, "2026-12-12");
  for (let i = 1; i < feed.length; i++) assert.ok(feed[i - 1].released >= feed[i].released);
  assert.equal(timeline(Date.parse("2026-12-09T23:00:00Z")).length, 0, "nothing before the first post");
  const today = Date.parse(`${FIRST_DAY}T03:00:00Z`);
  assert.equal(timeline(today).length, 30);
  assert.equal(timeline(today)[0].id, POSTS.filter((post) => post.released <= FIRST_DAY).at(-1).id, "of one day's posts, the last written is on top");
  assert.equal(dayKey(today), FIRST_DAY);
  assert.equal(unread("", today), 30);
  assert.equal(unread(undefined, today), 30);
  assert.equal(unread("2026-12-18", today), 3);
  assert.equal(unread(FIRST_DAY, today), 0);
});

test("the save keeps the day it was opened and the hearts; the icon's number is what is new", () => {
  const today = Date.parse(`${FIRST_DAY}T03:00:00Z`);
  const state = { pet: { happiness: 80 } };
  assert.deepEqual(snsView(state), { read: "", liked: [] });
  assert.equal(unreadPosts(state, today), 30);
  const facts = { played: {}, diaryKeys: [], plansToday: [], now: today };
  assert.equal(badgeCounts(state, facts).sns, 30);
  assert.equal(badgeCounts(state, facts, { asleep: true }).sns, 0, "the app is the pet's too: locked while it sleeps");
  likePost(state, "mochi-plain");
  likePost(state, "fox-beauty");
  likePost(state, "fox-beauty");
  assert.deepEqual(snsView(state).liked, ["mochi-plain", "fox-beauty"]);
  likePost(state, "fox-beauty", false);
  assert.deepEqual(snsView(state).liked, ["mochi-plain"]);
  assert.equal(codeOf(() => likePost(state, "nope")), "invalid");
  readSns(state, today);
  assert.equal(snsView(state).read, FIRST_DAY);
  assert.equal(badgeCounts(state, facts).sns, 0);
});

test("the routes: opening reads what is out, a heart is kept, and the app is one of the things a player meets", async () => {
  const ctx = await startApp({ now: at(2026, 12, 19, 12) });
  try {
    const born = (await ctx.post("/api/pet", { name: "モチ" })).body;
    assert.ok(born.firsts.includes("sns"), "its icon wears NEW until it is opened");
    assert.deepEqual(born.sns, { read: "", liked: [] });
    assert.equal(born.badges.sns, 30);
    assert.ok(!(await ctx.post("/api/met", { what: "sns" })).body.firsts.includes("sns"));
    const opened = await ctx.post("/api/sns/read", {});
    assert.equal(opened.status, 200);
    assert.equal(opened.body.state.badges.sns, 0);
    assert.equal(opened.body.state.sns.read, FIRST_DAY);
    const hearted = await ctx.post("/api/sns/like", { post: "mochi-plain" });
    assert.deepEqual(hearted.body.state.sns.liked, ["mochi-plain"]);
    assert.deepEqual((await ctx.post("/api/sns/like", { post: "mochi-plain", on: false })).body.state.sns.liked, []);
    assert.equal((await ctx.post("/api/sns/like", { post: "nope" })).status, 400);
    assert.deepEqual((await ctx.get("/api/state")).body.sns, { read: FIRST_DAY, liked: [] }, "it is in the save");
  } finally {
    await settle(ctx);
    await ctx.app.flush();
    await ctx.close();
  }
});

test("the page: an icon with its number, a sheet with the pet in it, and words in both languages", () => {
  const html = read("index.html");
  const app = read("app.js");
  const i18n = read("i18n.js");
  for (const id of ["sns-btn", "badge-sns", "sns-dialog", "sns-title", "sns-close", "sns-body", "sns-char", "sns-bubble"]) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /<use href="\/assets\/icons\.svg#gram"\/>/);
  assert.match(read("assets/icons.svg"), /<symbol id="gram" /, "its icon is drawn");
  const from = app.indexOf('$("sns-btn").addEventListener("click"');
  const handler = app.slice(from, from + 260);
  assert.match(handler, /state\.pet\.asleep \|\| busy\) return;\n\s+if \(notYet\(\)\) return;/, "it waits for the guide, and for the pet to be awake");
  assert.match(handler, /meet\("sns"\);\n\s+openSns\(\);/);
  assert.match(app, /\$\("study-btn"\), \$\("shop-btn"\), \$\("sns-btn"\)\]\) \{\n\s+btn\.classList\.toggle\("locked", gone\);/, "locked while the pet sleeps or is out");
  const keys = ["action.sns", "sns.title", "sns.tagline", "sns.picture", "sns.likes", "sns.like", "sns.unlike", "sns.today", "sns.yesterday", "sns.daysAgo", "sns.comments.more", "sns.comments.less", "sns.end", "sns.hello", "sns.hello.new", "first.sns"];
  for (const key of keys) assert.equal([...i18n.matchAll(new RegExp(`^  "${key.replaceAll(".", "\\.")}": `, "gm"))].length, 2, `${key} in both languages`);
  const page = read("sns.js");
  for (const key of keys.filter((k) => k.startsWith("sns.") && k !== "sns.title")) assert.ok(page.includes(`"${key}"`), `${key} is used`);
  assert.doesNotMatch(page + html.slice(html.indexOf('id="sns-dialog"'), html.indexOf('id="plans-dialog"')).replace("✕", ""), /\p{Extended_Pictographic}/u, "no emoji in the new screen");
  // The contact sheet of the pictures is a page of its own files, as the game's security rules ask.
  const sheet = read("sns/preview.html");
  assert.match(sheet, /<script type="module" src="preview\.js"><\/script>/);
  assert.doesNotMatch(sheet, /<style|<script(?![^>]*src=)/);
});

test("the relationship chart is opened from the feed, fetched only then, and all its words are in both languages", async () => {
  const { dictionaries } = await import("../public/i18n.js");
  const [app, chart] = [read("sns.js"), read("sns/chart.js")];
  assert.match(app, /await import\("\.\/sns\/chart\.js"\)/);
  assert.doesNotMatch(app, /from "\.\/(sns\/chart|cast)\.js"/, "the feed does not wait for the cast's settings");
  const keys = Object.keys(dictionaries.ja).filter((key) => key.startsWith("chart."));
  assert.deepEqual(Object.keys(dictionaries.en).filter((key) => key.startsWith("chart.")), keys);
  for (const [, key] of (app + chart).matchAll(/"(chart\.[a-z.]+)"/g)) if (key !== "chart.js") assert.ok(keys.includes(key), key);
  // The words about the characters stay in public/cast.js.
  assert.doesNotMatch(chart.replace(/^\s*\/\/.*$|\/\*\*.*?\*\//gm, ""), /[\u3040-\u30ff\u4e00-\u9fff]/);
});
