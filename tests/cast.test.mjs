// The cast's settings (public/cast.js): everyone has one, each is unique and concrete, and bonds are told both ways.
import test from "node:test";
import assert from "node:assert/strict";
import { PROFILES, CAST_IDS, BONDS, CIRCLES, PET, circlesOf, bondsOf, profileOf, castBrief } from "../public/cast.js";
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
    // Players read both sides on the pages of みんな: enough to understand alone, short enough for a bubble.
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

test("a circle is three or more who know each other, told in both languages: what each shows and what it keeps to itself", () => {
  const both = (n, what) => assert.ok(n.ja && n.en && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(n.en), what);
  const bonded = (a, b) => BONDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  assert.equal(new Set(CIRCLES.map((c) => c.id)).size, CIRCLES.length);
  for (const c of CIRCLES) {
    assert.ok(c.members.length >= 3 && new Set(c.members).size === c.members.length, c.id);
    for (const a of c.members) for (const b of c.members) if (a < b) assert.ok(bonded(a, b), `${c.id}: ${a} and ${b} have a bond`);
    both(c.idea, `${c.id}.idea`);
    // Every member shows something to every other member, and keeps something else to itself.
    for (const a of c.members) for (const b of c.members) if (a !== b) assert.ok(c.hearts.some((h) => h.from === a && h.to === b), `${c.id}: ${a} to ${b}`);
    for (const h of c.hearts) {
      assert.ok(c.members.includes(h.from) && c.members.includes(h.to) && h.from !== h.to, `${c.id}: ${h.from} to ${h.to}`);
      both(h.shows, "shows"), both(h.hides, "hides");
      for (const n of [h.shows, h.hides]) assert.ok(n.ja.length >= 30 && n.en.length >= 60, `${h.from} to ${h.to} says what happens: ${n.ja}`);
      assert.notEqual(h.shows.ja, h.hides.ja);
      if (h.when) both(h.when, "when");
      assert.doesNotMatch(h.hides.ja + h.hides.en, /くやし|嫉妬|hate|jealous/i, "envy sits beside liking somebody: うらやましい");
    }
    // The chart in みんな (public/everyone/chart.js) has room for three, one friend by each, and a few words an arrow.
    assert.equal(c.members.length, 3, `${c.id}: the chart draws three`);
    assert.equal(new Set(c.half.map((h) => h.via)).size, c.half.length, `${c.id}: one half-knower by each member`);
    for (const a of c.members) for (const b of c.members) if (a !== b) {
      const chips = c.hearts.filter((h) => h.from === a && h.to === b && h.chip).map((h) => h.chip);
      assert.equal(chips.length, 1, `${c.id}: one arrow from ${a} to ${b}`);
      for (const words of [chips[0].shows, chips[0].hides]) {
        both(words, "chip");
        assert.ok(words.ja.length <= 11 && words.en.length <= 16, `${words.ja} / ${words.en} fits on the arrow`);
        assert.doesNotMatch(words.ja + words.en, /くやし|嫉妬|hate|jealous/i);
      }
    }
    // Ring 2 knows one member and half of the truth; the one who sees is outside the circle.
    for (const h of c.half) {
      assert.ok(profileOf(h.id) && !c.members.includes(h.id) && c.members.includes(h.via) && bonded(h.id, h.via), `${c.id}: ${h.id}`);
      both(h.knows, "knows"), both(h.misses, "misses"), both(h.chip, "chip");
      assert.ok(h.chip.ja.length <= 11 && h.chip.en.length <= 16, h.chip.ja);
    }
    assert.ok(profileOf(c.sees.id) && !c.members.includes(c.sees.id) && c.members.some((m) => bonded(c.sees.id, m)), `${c.id}: who sees`);
    both(c.sees.how, "sees"), both(c.sees.chip, "sees.chip"), both(c.seed, "seed");
    assert.ok(c.members.includes(c.sees.via) && bonded(c.sees.id, c.sees.via));
    assert.ok(c.rumours.length >= 2 && c.irony.length >= 2);
    for (const r of c.rumours) {
      assert.ok(profileOf(r.by) && !c.members.includes(r.by), `${r.by} is outside the circle`);
      both(r.says, "says"), both(r.how, "how"), both(r.count, "count");
    }
    assert.equal(c.rumours.length, 3, "the picture grows three times");
    assert.ok(c.members.includes(c.ending.by) && c.ending.by !== PET);
    both(c.ending.says, "ending"), both(c.ending.how, "ending.how");
    for (const n of c.irony) both(n, c.id);
    assert.doesNotMatch(JSON.stringify(c), /\p{Extended_Pictographic}/u);
    assert.deepEqual(circlesOf(c.members[0]).map((x) => x.id).includes(c.id), true);
  }
});

test("a writer's brief says what the members of a circle show each other and keep to themselves", () => {
  const brief = castBrief(["mochi", "rocket", "sushi", "owl"]);
  assert.doesNotMatch(brief, /\{pet\}|\[object/);
  assert.match(brief, /to pet, shows: Beams: 'I know, right!'[^\n]* Keeps to itself: /);
  assert.match(brief, /of pet, rocket, sushi: Has noticed that the player's pet is envious/);
  assert.match(brief, /of pet, rocket, sushi: The only one who sees all of it/);
  assert.match(brief, /with owl: Asks it for the answer to every mystery/);
  assert.doesNotMatch(castBrief(["mochi", "cuckoo"]), /Keeps to itself/);
});

test("everybody somebody knows, from both sides, for its page", () => {
  assert.deepEqual(bondsOf(PET).map((b) => b.id), ["rocket", "sushi", "mochi"]);
  for (const id of CAST_IDS) assert.ok(bondsOf(id).length >= 2, id);
  const [mine] = bondsOf("owl").filter((b) => b.id === "mochi");
  const [theirs] = bondsOf("mochi").filter((b) => b.id === "owl");
  assert.equal(mine.sees, theirs.seen);
  assert.equal(mine.kind, theirs.kind);
});

test("the white mochi is the player's own pet: nobody in the cast has its name, and it is no character of ours to write", () => {
  assert.equal(MOCHI.mochi.ja, "よもぎもち");
  assert.equal(profileOf(PET), null);
  assert.ok(CIRCLES[0].members.includes(PET));
  // The words name it by {pet}, and only by that.
  assert.match(JSON.stringify(CIRCLES), /\{pet\}/);
  assert.doesNotMatch(JSON.stringify([CIRCLES, PROFILES, MOCHI]), /しろもち|Plain Mochi/);
});
