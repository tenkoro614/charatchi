// The cast's settings (public/cast.js): everyone has one, each is unique and concrete, and bonds are told both ways.
import test from "node:test";
import assert from "node:assert/strict";
import { PROFILES, CAST_IDS, BONDS, CIRCLES, PET, circlesOf, profileOf, castBrief } from "../public/cast.js";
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
  const known = (id) => id === PET || profileOf(id);
  for (const [a, b, aSees, bSees, kind] of BONDS) {
    assert.ok(known(a) && known(b) && a !== b, `${a}-${b}`);
    const key = [a, b].sort().join("-");
    assert.ok(!pairs.has(key), `${key} is told twice`);
    pairs.add(key);
    // Enough to understand alone, short enough to be read.
    for (const n of [aSees, bSees]) {
      assert.ok(n.ja.length >= 24 && n.ja.length <= 80 && n.en.length >= 40 && n.en.length <= 200, `${key}: ${n.ja}`);
      assert.match(n.ja, /[\u3040-\u30ff]/), assert.doesNotMatch(n.en, /[\u3040-\u30ff\u4e00-\u9fff]/);
    }
    assert.notEqual(aSees.ja, bSees.ja);
    assert.ok(kind.ja.length <= 12 && kind.en.length <= 20, `${kind.ja} / ${kind.en} fits on a line of the chart`);
    if (a !== PET) assert.equal(profileOf(a).bonds[b], aSees);
    if (b !== PET) assert.equal(profileOf(b).bonds[a], bSees);
    // What the circle keeps to itself is told only in the chart's other view.
    if ([a, b].includes(PET)) assert.doesNotMatch(aSees.ja + bSees.ja, /うらやまし|仲間に 入り/);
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

test("the circle around the player's pet, in three layers, each line short and in both languages", () => {
  const both = (n, ja, en, what) => {
    assert.ok(n.ja && n.en && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(n.en), what);
    assert.ok(n.ja.length <= ja && n.en.length <= en, `${what} is read at a glance: ${n.ja} (${n.ja.length}) / ${n.en} (${n.en.length})`);
    assert.doesNotMatch(n.ja + n.en, /くやし|嫉妬|hate|jealous/i, "envy sits beside liking somebody: うらやましい");
  };
  const knows = (a, b) => BONDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  assert.equal(new Set(CIRCLES.map((c) => c.id)).size, CIRCLES.length);
  for (const c of CIRCLES) {
    // 1: the pet and each of the two nearest to it. What they say is not what they think.
    assert.equal(c.pairs.length, 2, c.id);
    const three = [PET, ...c.pairs.map((p) => p.with)];
    for (const p of c.pairs) {
      assert.ok(knows(PET, p.with) && [PET, p.with].includes(p.starts), p.with);
      for (const mind of [p.pet, p.other]) {
        both(mind.says, 20, 34, "says"), both(mind.thinks, 26, 46, "thinks");
        assert.notEqual(mind.says.ja, mind.thinks.ja);
      }
      both(p.twist, 45, 80, "twist");
    }
    // 2: eight to ten who know one of the three directly. Mostly right.
    assert.ok(c.near.length >= 8 && c.near.length <= 10, `${c.near.length} friends`);
    for (const n of c.near) {
      assert.ok(profileOf(n.id) && !three.includes(n.id) && three.includes(n.to) && knows(n.id, n.to), `${n.id} knows ${n.to}`);
      both(n.tie, 16, 30, "tie"), both(n.says, 36, 70, "near");
      assert.ok(n.truth >= 50 && n.truth <= 100, n.id);
    }
    // 3: everybody else. They have never met the three (Volcano has only read what Rocket wrote it). Terribly wrong.
    for (const f of c.far) {
      assert.ok(profileOf(f.id) && (f.id === "volcano" || three.every((one) => !knows(f.id, one))), `${f.id} has never met them`);
      both(f.says, 36, 80, "far"), both(f.really, 28, 60, "really");
      // It is about the pet and one of the two, and says so: a misunderstanding, not a random fib.
      assert.ok(c.pairs.some((p) => p.with === f.about), f.id);
      for (const lang of ["ja", "en"]) assert.ok(f.says[lang].includes("{pet}") && f.says[lang].includes(MOCHI[f.about][lang]), `${f.id}: ${f.says[lang]}`);
      assert.ok(f.truth <= 10, f.id);
    }
    const all = [...three, ...c.near.map((n) => n.id), ...c.far.map((f) => f.id)];
    assert.deepEqual([...all].sort(), [PET, ...CAST_IDS].sort(), "the whole cast is here, everybody in one layer");
    assert.equal(new Set([...c.near, ...c.far].map((one) => one.says.ja)).size, c.near.length + c.far.length, "no rumour is told twice");
    assert.doesNotMatch(JSON.stringify(c), /\p{Extended_Pictographic}/u);
    assert.ok(circlesOf(c.pairs[0].with).includes(c) && circlesOf(c.near[0].id).includes(c) && !circlesOf(c.far[0].id).includes(c));
  }
});

test("a writer's brief says what those around the pet say, think and have heard", () => {
  const brief = castBrief(["mochi", "rocket", "sushi", "owl"]);
  assert.doesNotMatch(brief, /\{pet\}|\[object|undefined/);
  assert.match(brief, /to the player's pet, says: "I know, right\? Watch this!" Thinks, and tells nobody: /);
  assert.match(brief, /has heard \(90% true\): "I hear the player's pet is a little envious of Rocket Mochi\."/);
  assert.match(brief, /with owl: Asks it for the answer to every mystery/);
  assert.match(castBrief(["pretzel"]), /has heard \(\d% true\)/);
  assert.doesNotMatch(castBrief(["cuckoo", "pretzel"]), /tells nobody/);
});

test("the white mochi is the player's own pet: nobody in the cast has its name, and it is no character of ours to write", () => {
  assert.equal(MOCHI.mochi.ja, "よもぎもち");
  assert.equal(profileOf(PET), null);
  // The words name it by {pet}, and only by that.
  assert.match(JSON.stringify(CIRCLES), /\{pet\}/);
  assert.doesNotMatch(JSON.stringify([CIRCLES, PROFILES, MOCHI]), /しろもち|Plain Mochi/);
});
