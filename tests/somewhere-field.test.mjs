import { test } from "node:test";
import assert from "node:assert/strict";
import { show, TEXT, RINGS } from "../public/shows/somewhere-field.js";
import { episodeOf } from "../public/shows/feed.js";
import { spotOf } from "../public/map/spots.js";
import { topicOf } from "../public/study/topics.js";
import { itemOf } from "../public/shop/items.js";

const ID = "somewhere-field";

test("the field: the memory runs in the order it was written", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["open", "ride", "arrive", "play", "chime", "never", "ask", "last", "cta"]);
  assert.ok(show.duration > 40 && show.duration < 55, `${show.duration} s`);
});

test("the field: in the game it stops before the card for the game", () => {
  const cta = show.scenes.at(-1);
  assert.equal(cta.id, "cta");
  assert.equal(show.feature, cta.from, "the phone in the game plays up to the card and no further");
  assert.ok(episodeOf(ID).reactions.every((r) => r.at < show.feature), "the pet says nothing over a card it never sees");
});

test("the field: both languages say the same things", () => {
  assert.deepEqual(Object.keys(TEXT.ja).sort(), Object.keys(TEXT.en).sort());
});

test("the field: the evening chime is a tune of its own, rung once, before they part", () => {
  const chime = show.scenes.find((s) => s.id === "chime");
  assert.ok(RINGS.length >= 6);
  for (const [, at] of RINGS) assert.ok(at >= 0 && at * show.beat < chime.to - chime.from);
  // not the first line of the song every town plays at five (so so la so so so mi, in any key)
  const steps = RINGS.map(([name]) => name);
  assert.notDeepEqual(steps.slice(0, 7), ["C4", "C4", "D4", "C4", "C4", "C4", "A3"]);
});

test("the field: it has sound in both languages for its whole length", () => {
  for (const lang of ["ja", "en"]) {
    const sound = show.soundtrack(lang, 4000);
    assert.equal(sound.length, Math.round(show.duration * 4000));
    assert.ok(sound.some((x) => Math.abs(x) > 0.2), lang);
  }
});

test("the field is one scene in four places, all out on the same day", () => {
  const day = episodeOf(ID).released;
  const spot = spotOf(ID);
  const topic = topicOf("fuzzy-memory");
  const badges = ["clover-crown-weaver", "four-leaf-finder", "evening-chime-ringer"].map(itemOf);
  assert.equal(spot.since, day, "the spot opens with the episode");
  assert.equal(topic.released, day, "the lesson comes out with the episode");
  for (const badge of badges) assert.equal(badge.released, day, `${badge.id} comes out with the episode`);
  // …and each of them points at the others
  assert.match(topic.about, /field/);
  assert.ok(spot.events.some((e) => e.found === "clover"), "the pet can bring a clover home from the field");
  assert.match(JSON.stringify(spot), /チャイム/);
  assert.match(JSON.stringify(badges), /はらっぱ/);
});
