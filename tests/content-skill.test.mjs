// The content-creation skill (.claude/skills/content-creation): its cast list is the cast of public/cast.js, and
// its character picker runs on the game's own files.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { CAST_IDS } from "../public/cast.js";
import { FEED } from "../public/shows/feed.js";

const skill = path.join(import.meta.dirname, "..", ".claude", "skills", "content-creation");
const picker = path.join(skill, "scripts", "pick-cast.mjs");
const run = (...args) => execFileSync(process.execPath, [picker, ...args], { encoding: "utf8" });

test("the skill's cast list is exactly what the picker makes from cast.js today", () => {
  const list = fs.readFileSync(path.join(skill, "references", "cast.md"), "utf8");
  assert.equal(list, run("--list"), "run: node .claude/skills/content-creation/scripts/pick-cast.mjs --list > .claude/skills/content-creation/references/cast.md");
  for (const id of CAST_IDS) assert.ok(list.includes(`| \`${id}\` |`), id);
  assert.equal(CAST_IDS.length, 40);
});

test("the picker lists everyone, rests the stars of the latest three episodes, and puts them last", () => {
  const out = run();
  const rows = out.split("\n").filter((line) => CAST_IDS.includes(line.split(/\s+/)[0]));
  assert.equal(rows.length, CAST_IDS.length);
  const latest = [...FEED].sort((a, b) => a.released.localeCompare(b.released)).slice(-3);
  const resting = rows.filter((row) => row.includes(" RESTING")).map((row) => row.split(/\s+/)[0]);
  for (const episode of latest) assert.ok(resting.includes(episode.channel.by), `${episode.channel.by} rests after ${episode.id}`);
  assert.deepEqual(rows.slice(-resting.length).map((row) => row.split(/\s+/)[0]).sort(), [...resting].sort(), "whoever rests is offered last");
  assert.ok(!rows[0].includes(" RESTING"));
});

test("the picker narrows by a word and gives full settings on request", () => {
  const some = run("timetable").split("\n").filter((line) => CAST_IDS.includes(line.split(/\s+/)[0]));
  assert.ok(some.length >= 1 && some.length < CAST_IDS.length);
  assert.ok(some.some((row) => row.startsWith("cuckoo")));
  assert.ok(!run("eat").split("\n").some((line) => line.startsWith("pretzel")), "a word is matched whole: 'eat' is not in 'weather'");
  const brief = run("--brief", "koala", "owl", "nobody");
  assert.match(brief, /^koala — /m);
  assert.match(brief, /with owl: /);
  assert.ok(!/^mochi — /m.test(brief));
  assert.match(brief, /^Not in the cast: nobody/m);
  assert.match(run("--brief", "taco", "whale"), /^taco and whale: no bond yet\./m, "silence would not say whether there is a bond");
});

test("a role makes a character rest, a walk-on does not", () => {
  // takoyaki-sore: Takoyaki hosts; what-is-bread: Takoyaki is the baker. donut-kinkyu: Cactus flies through the hole and is not marked as having had a role.
  const rows = Object.fromEntries(run().split("\n").filter((line) => CAST_IDS.includes(line.split(/\s+/)[0])).map((line) => [line.split(/\s+/)[0], line.split(/\s+/)]));
  assert.ok(Number(rows.takoyaki[1]) >= 2, "a role in each of the two");
  assert.ok(Number(rows.cactus[2]) >= 1 && rows.cactus[1] === "0", "Cactus has walked on and never had a role");
  assert.match(rows.rocket[3], /^\d{4}-\d{2}-\d{2}$/, "a role has a date");
});

test("the inventory shows what the game has, and who may still sell a badge", () => {
  const out = run("--inventory");
  for (const part of ["MOCHI TV:", "CHANNELS", "MAP:", "STUDY:", "フリマ:", "もちグラム:", "Posted least", "GAMES:"]) assert.ok(out.includes(part), part);
  for (const episode of FEED.slice(-3)) assert.ok(out.includes(episode.id));
  assert.ok(out.includes("somewhere-field") && out.includes("fuzzy-memory") && out.includes("four-leaf-finder") && out.includes("mochibottle"));
  const free = out.match(/Still free to sell \((\d+) of 40\): (.*)/);
  assert.equal(free[2].split(", ").length, Number(free[1]));
  assert.ok(!free[2].split(", ").includes("sunflower"), "Sunflower has sold its one badge");
});

test("the skill says when to use it, and names its files as they are", () => {
  const text = fs.readFileSync(path.join(skill, "SKILL.md"), "utf8");
  assert.match(text, /^---\nname: content-creation\ndescription: .{80,}\n---\n/);
  for (const file of ["references/cast.md", "references/features.md", "scripts/pick-cast.mjs"]) {
    assert.ok(text.includes(file), file);
    assert.ok(fs.existsSync(path.join(skill, file)), file);
  }
  assert.ok(text.split("\n").length < 500);
});
