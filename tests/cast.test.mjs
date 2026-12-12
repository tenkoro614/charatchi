// The cast's settings (public/cast.js): everyone has one, each is unique and concrete, and bonds are told both ways.
import test from "node:test";
import assert from "node:assert/strict";
import { PROFILES, CAST_IDS, BONDS, profileOf, castBrief } from "../public/cast.js";
import { MOCHI } from "../public/shows/feed.js";
import { FIGHTERS } from "../server/rules.mjs";
import { CAST } from "../scripts/cast.mjs";

test("every predefined mochi has settings, and nobody else does", () => {
  assert.deepEqual([...CAST_IDS].sort(), Object.keys(MOCHI).sort());
  for (const id of [...FIGHTERS, ...Object.keys(CAST)]) assert.ok(profileOf(id), id);
  assert.equal(profileOf("nobody"), null);
});

test("each one is told in full: character, job, hobby, favourites, undoing, a brief and a line in both languages", () => {
  for (const p of Object.values(PROFILES)) {
    assert.equal(p.traits.length, 3, p.id);
    assert.equal(p.loves.length, 3, p.id);
    for (const key of ["from", "job", "hobby", "undoing"]) assert.ok(typeof p[key] === "string" && p[key].length >= 8, `${p.id}.${key}`);
    for (const key of ["brief", "catch"]) assert.ok(p[key].ja && p[key].en, `${p.id}.${key}`);
    assert.ok(p.job.length >= 40, `${p.id}: the job says what is odd about it, concretely`);
    assert.doesNotMatch(JSON.stringify(p), /\p{Extended_Pictographic}/u, `${p.id}: no emoji`);
  }
});

test("nobody shares a job, a hobby, a brief or a line with anybody else", () => {
  for (const pick of [(p) => p.job, (p) => p.hobby, (p) => p.undoing, (p) => p.brief.ja, (p) => p.brief.en, (p) => p.catch.ja, (p) => p.catch.en, (p) => p.traits.join()]) {
    const all = Object.values(PROFILES).map(pick);
    assert.equal(new Set(all).size, all.length);
  }
});

test("bonds join two different members of the cast, once per pair, and are told from both sides", () => {
  const pairs = new Set();
  for (const [a, b, aSees, bSees] of BONDS) {
    assert.ok(profileOf(a) && profileOf(b) && a !== b, `${a}-${b}`);
    const key = [a, b].sort().join("-");
    assert.ok(!pairs.has(key), `${key} is told twice`);
    pairs.add(key);
    assert.ok(aSees.length >= 15 && bSees.length >= 15 && aSees !== bSees, key);
    assert.equal(profileOf(a).bonds[b], aSees);
    assert.equal(profileOf(b).bonds[a], bSees);
  }
  for (const p of Object.values(PROFILES)) assert.ok(Object.keys(p.bonds).length >= 2, `${p.id} knows at least two others`);
});

test("a writer's brief names the chosen characters and only the bonds between them", () => {
  const brief = castBrief(["panda", "carnival"]);
  assert.match(brief, /^panda — /);
  assert.match(brief, /with carnival:/);
  assert.doesNotMatch(brief, /with rocket:|with chef:/);
  assert.equal(castBrief().split("\n\n").length, CAST_IDS.length);
});
