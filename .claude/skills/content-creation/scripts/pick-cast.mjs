#!/usr/bin/env node
// The character picker for new content. It reads the game's own files, so it is never out of date:
//   public/cast.js (who everyone is), public/shows/feed.js and public/shows/<episode>.js (who has starred),
//   public/study/topics.js (who teaches), public/shop/items.js (who sells and reviews), public/map/spots.js
//   (who reviews), public/news.js (the games).
//
//   node .claude/skills/content-creation/scripts/pick-cast.mjs                 everyone, freshest candidates first
//   node .claude/skills/content-creation/scripts/pick-cast.mjs train sleepy    only who matches a word, same order
//   node .claude/skills/content-creation/scripts/pick-cast.mjs --brief koala cuckoo   the full settings of the ones named
//   node .claude/skills/content-creation/scripts/pick-cast.mjs --inventory     what the game already has, feature by feature
//                                                                           (もちグラム too: who has posted and commented least)
//   node .claude/skills/content-creation/scripts/pick-cast.mjs --list          the cast list as Markdown (references/cast.md)
//
// It does not choose for you: fit comes first, and only a writer can judge fit (SKILL.md, "Picking the characters").
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const { CAST_IDS, PROFILES, BONDS, castBrief } = await load("public/cast.js");
const { FEED, MOCHI } = await load("public/shows/feed.js");
const { TOPICS } = await load("public/study/topics.js");
const { ITEMS } = await load("public/shop/items.js");
const { SPOTS } = await load("public/map/spots.js");
const { GAME_RELEASED } = await load("public/news.js");
const { POSTS } = await load("public/sns/posts.js");

/** How many of the latest episodes count as "just seen": nobody with a role in them takes a role in the next one. */
export const RECENT_EPISODES = 3;
/** The catalogues' own limits (tests/shop.test.mjs, tests/map.test.mjs): one badge per seller for ever, and so many reviews each. */
const MAX_BADGE_REVIEWS = 3;
const MAX_SPOT_REVIEWS = 9;

/**
 * Who is in an episode. `roles`: the channel's owner and whoever the episode's file names in a constant at its top
 * (`const HOST = "cuckoo"`, `const RIVAL = "rocket"`): the ones the story is about. `walkOns`: any other member of
 * the cast the file draws or gives a line (a face in a crowd, a one-second joke). Only roles make a character rest.
 */
function castOf(episode) {
  const roles = new Set([episode.channel?.by].filter((id) => CAST_IDS.includes(id)));
  const walkOns = new Set();
  const file = path.join(root, "public", "shows", `${episode.id}.js`);
  if (fs.existsSync(file)) {
    const source = fs.readFileSync(file, "utf8");
    for (const [, id] of source.matchAll(/^const [A-Z][A-Z0-9_]* = "([a-z]+)";/gm)) if (CAST_IDS.includes(id)) roles.add(id);
    for (const id of CAST_IDS) if (!roles.has(id) && new RegExp(`["'\`]${id}["'\`]`).test(source)) walkOns.add(id);
  }
  return { roles: [...roles], walkOns: [...walkOns] };
}

const episodes = [...FEED].sort((a, b) => (a.released < b.released ? -1 : a.released > b.released ? 1 : 0));
const recent = episodes.slice(-RECENT_EPISODES);
const usage = Object.fromEntries(
  CAST_IDS.map((id) => [id, { roles: 0, walkOns: 0, last: null, lastShow: null, recent: false, channels: [], teaches: 0, sells: 0, badgeReviews: 0, spotReviews: 0 }]),
);
for (const episode of episodes) {
  const { roles, walkOns } = castOf(episode);
  for (const id of roles) {
    usage[id].roles++;
    usage[id].last = episode.released;
    usage[id].lastShow = episode.id;
    if (recent.includes(episode)) usage[id].recent = true;
  }
  for (const id of walkOns) usage[id].walkOns++;
  const owner = usage[episode.channel?.by];
  if (owner && !owner.channels.some((c) => c.handle === episode.channel.handle)) owner.channels.push(episode.channel);
}
for (const topic of TOPICS) if (usage[topic.teacher]) usage[topic.teacher].teaches++;
for (const item of ITEMS) {
  if (usage[item.maker]) usage[item.maker].sells++;
  for (const review of item.reviews ?? []) if (usage[review.by]) usage[review.by].badgeReviews++;
}
for (const spot of SPOTS) for (const review of spot.reviews ?? []) if (usage[review.by]) usage[review.by].spotReviews++;

const args = process.argv.slice(2);
const name = (id) => MOCHI[id]?.en ?? id;

if (args[0] === "--brief") {
  const asked = args.slice(1);
  const unknown = asked.filter((id) => !PROFILES[id]);
  if (unknown.length) console.log(`Not in the cast: ${unknown.join(", ")} (ids are in references/cast.md)\n`);
  const ids = asked.filter((id) => PROFILES[id]);
  if (!ids.length) {
    console.log("Name at least one cast id: pick-cast.mjs --brief koala cuckoo");
  } else {
    console.log(castBrief(ids));
    console.log("");
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const bond = BONDS.some(([a, b]) => (a === ids[i] && b === ids[j]) || (a === ids[j] && b === ids[i]));
        if (!bond) console.log(`${ids[i]} and ${ids[j]}: no bond yet. If they share the scene, write one, from both sides, in BONDS (public/cast.js).`);
      }
    }
    for (const id of ids) {
      const others = Object.keys(PROFILES[id].bonds).filter((other) => !ids.includes(other));
      console.log(`${id}'s other bonds (not shown above): ${others.join(", ") || "none"}`);
    }
  }
} else if (args[0] === "--inventory") {
  const en = (n) => (typeof n === "string" ? n : (n?.en ?? ""));
  console.log(`MOCHI TV: ${FEED.length} episodes. The latest ${RECENT_EPISODES} (whoever has a role in them rests):`);
  for (const e of recent) console.log(`  ${e.released}  ${e.id}  on ${e.channel.handle}  roles: ${castOf(e).roles.join(", ")}  walk-ons: ${castOf(e).walkOns.join(", ") || "none"}`);
  console.log("\nCHANNELS (a scene may go on one its star already has, when the format suits):");
  for (const id of CAST_IDS) for (const c of usage[id].channels) console.log(`  ${id.padEnd(10)} ${c.handle.padEnd(24)} ${en(c.name)}`);
  console.log(`\nMAP: ${SPOTS.length} spots (if the scene's place is here already, it gets a new event, not a second spot):`);
  for (const s of SPOTS) console.log(`  ${String(s.id).padEnd(18)} ${String(s.cat ?? "").padEnd(7)} ${en(s.name)}${s.friend ? `  (${s.friend}'s place)` : ""}`);
  console.log(`\nSTUDY: ${TOPICS.length} lessons:`);
  for (const t of TOPICS) console.log(`  ${t.id.padEnd(22)} taught by ${String(t.teacher).padEnd(9)} ${en(t.title)}`);
  console.log(`\nフリマ: ${ITEMS.length} badges (a job is never sold twice, and a character sells only one badge, ever):`);
  for (const item of ITEMS) console.log(`  ${item.id.padEnd(24)} sold by ${String(item.maker).padEnd(10)} ${en(item.name)}`);
  const free = CAST_IDS.filter((id) => usage[id].sells === 0);
  console.log(`  Still free to sell (${free.length} of ${CAST_IDS.length}): ${free.join(", ")}`);
  const full = CAST_IDS.filter((id) => usage[id].badgeReviews >= MAX_BADGE_REVIEWS);
  console.log(`  Cannot review another badge (${MAX_BADGE_REVIEWS} written): ${full.join(", ") || "nobody"}`);
  // もちグラム: who has posted, and who has had least to say. A comment is a walk-on: it makes nobody rest.
  const posted = Object.fromEntries(CAST_IDS.map((id) => [id, POSTS.filter((post) => post.by === id).length]));
  const said = Object.fromEntries(CAST_IDS.map((id) => [id, POSTS.reduce((n, post) => n + post.comments.filter((c) => c.by === id).length, 0)]));
  console.log(`\nもちグラム: ${POSTS.length} posts (each one is what only its poster would post; the comments are where it comes apart). The latest 5:`);
  for (const post of POSTS.slice(-5)) console.log(`  ${post.released}  ${post.id.padEnd(22)} by ${post.by.padEnd(10)} comments: ${post.comments.map((c) => c.by).join(", ")}`);
  const least = Math.min(...Object.values(posted));
  console.log(`  Posted least (${least} each): ${CAST_IDS.filter((id) => posted[id] === least).join(", ")}`);
  const quiet = [...CAST_IDS].sort((a, b) => said[a] - said[b]).slice(0, 10);
  console.log(`  Fewest comments: ${quiet.map((id) => `${id} (${said[id]})`).join(", ")}`);
  console.log(`\nGAMES: ${Object.entries(GAME_RELEASED).map(([id, day]) => `${id} (${day})`).join(", ")}`);
  console.log("\nNot shown: scenes on other branches or in open pull requests. Check `git branch -a` before proposing, so two scenes do not take the same stars, sellers or release day.");
} else if (args[0] === "--list") {
  const cell = (text) => String(text).replaceAll("|", "\\|");
  const lines = [
    "# The cast: forty mochi",
    "",
    "Made by `node .claude/skills/content-creation/scripts/pick-cast.mjs --list` from `public/cast.js`, which is the",
    "one place the characters are written down. This list is for choosing; before writing a character, read its full",
    "settings (`pick-cast.mjs --brief <id> <id>`), including what it is to the others in the scene.",
    "",
    "The third trait is the catch: the gap between what a character is and what it does is where its jokes come from.",
    "",
    "| id | name | from | traits | job | hobby | undoing |",
    "|---|---|---|---|---|---|---|",
    ...CAST_IDS.map((id) => {
      const p = PROFILES[id];
      return `| \`${id}\` | ${cell(MOCHI[id]?.en ?? id)} / ${cell(MOCHI[id]?.ja ?? "")} | ${cell(p.from)} | ${cell(p.traits.join(", "))} | ${cell(p.job)} | ${cell(p.hobby)} | ${cell(p.undoing)} |`;
    }),
    "",
  ];
  console.log(lines.join("\n"));
} else {
  const words = args.map((w) => w.toLowerCase());
  // Whole words only (with a plain ending), so "eat" does not find "weather" and "theatrical".
  const finds = (id, w) => new RegExp(`\\b${w.replace(/[^a-z0-9]/g, "")}(s|es|ed|ing|y)?\\b`).test(JSON.stringify(PROFILES[id]).toLowerCase());
  const matches = (id) => words.length === 0 || words.some((w) => finds(id, w));
  // Freshest first: never had a role, then longest unseen, then fewest roles. Whoever was just seen goes last.
  const order = CAST_IDS.filter(matches).sort((a, b) => {
    const [x, y] = [usage[a], usage[b]];
    return Number(x.recent) - Number(y.recent) || (x.last ?? "").localeCompare(y.last ?? "") || x.roles - y.roles || x.walkOns - y.walkOns;
  });
  console.log(`Latest episodes: ${recent.map((e) => `${e.id} ${e.released} [${castOf(e).roles.join(", ")}]`).join(" · ")}`);
  console.log("RESTING = had a role in one of them: no role in the next scene. A walk-on does not make anyone rest.");
  console.log(`badge = may still sell one ("free") or has sold its one ("sold"). Reviews: at most ${MAX_BADGE_REVIEWS} of badges and ${MAX_SPOT_REVIEWS} of spots each.`);
  if (words.length) console.log(`Matching ${words.map((w) => `"${w}"`).join(" or ")}: ${order.length} of ${CAST_IDS.length}. A word finds only what cast.js happens to say; no match is normal, so read references/cast.md too.`);
  console.log("");
  console.log(["id".padEnd(11), "roles", "walk-ons", "last role".padEnd(38), "teaches", "badge", "badge rev.", "spot rev.", "who it is"].join("  "));
  for (const id of order) {
    const u = usage[id];
    console.log(
      [
        id.padEnd(11),
        String(u.roles).padStart(5),
        String(u.walkOns).padStart(8),
        (u.last ? `${u.last} ${u.lastShow}${u.recent ? " RESTING" : ""}` : "never").padEnd(38),
        String(u.teaches).padStart(7),
        (u.sells ? "sold" : "free").padEnd(5),
        `${u.badgeReviews}/${MAX_BADGE_REVIEWS}`.padStart(10),
        `${u.spotReviews}/${MAX_SPOT_REVIEWS}`.padStart(9),
        `${name(id)}: ${PROFILES[id].traits.join(", ")} — ${PROFILES[id].brief.en}`,
      ].join("  "),
    );
  }
}
