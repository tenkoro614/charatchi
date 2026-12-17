// The promotion of the マップ (public/shows/map-promo.js): the story it tells, in order, in both languages, with the
// game's own numbers.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { show, TEXT, CARDS, SPOT, NEAR, TERMS, TOTAL, LEAVE, SHIPS, EVENT, REVIEWS } from "../public/shows/map-promo.js";
import { spotOf } from "../public/map/spots.js";
import { termsOf, tripTimes } from "../public/map/trip.js";
import { profileOf } from "../public/cast.js";
import { dictionaries } from "../public/i18n.js";
import { landmarkPictures } from "../scripts/make-landmark-pictures.mjs";

const root = new URL("../public/", import.meta.url);

test("the promotion tells an outing in the order it happens: pick, the reviews, go, walk, wait, there, back, the memory, and off again", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["hook", "pick", "reviews", "go", "walk", "wait", "there", "back", "memory", "again", "end"]);
  for (const scene of show.scenes) assert.equal(typeof CARDS[scene.id], "function", scene.id);
  assert.equal(show.scenes[0].from, 0);
  show.scenes.forEach((scene, i) => i && assert.equal(scene.from, show.scenes[i - 1].to));
  assert.equal(show.scenes.at(-1).to, show.duration);
  assert.ok(show.duration >= 20 && show.duration <= 45, "a short video");
});

test("the trip is the game's own: the lighthouse, its minutes, what it costs and gives, and when the pet is home", () => {
  assert.equal(SPOT, spotOf("lighthouse"));
  assert.deepEqual(TERMS, termsOf(SPOT));
  const minute = 60_000;
  const times = tripTimes(SPOT, LEAVE * minute);
  assert.equal((times.homeAt - times.leaveAt) / minute, TOTAL);
  const home = `${Math.floor((LEAVE + TOTAL) / 60)}:${String((LEAVE + TOTAL) % 60).padStart(2, "0")}`;
  for (const lang of show.langs) {
    const T = TEXT[lang];
    assert.equal(T.spot, SPOT.name[lang]);
    assert.equal(T.blurb, SPOT.blurb[lang]);
    assert.ok(SPOT.events.some((event) => event.feel[lang] === T.feel), "the memory is one the game writes");
    for (const [words, n] of [[T.walk, TERMS.walkMin], [T.stay, TERMS.stayMin], [T.far, TERMS.walkMin], [T.near, termsOf(NEAR).walkMin], [T.stareLong, TOTAL], [T.total, TOTAL]]) assert.ok(words.includes(String(n)), words);
    assert.ok(T.tummy.includes(String(-TERMS.fullness)) && T.mood.includes(String(TERMS.gives.happiness)));
    assert.ok(T.total.includes(home) && T.signTime.includes(home));
    assert.equal(T.signOut, dictionaries[lang]["map.sign.out"]);
    assert.equal(T.go, dictionaries[lang]["map.start"]);
  }
  assert.ok(termsOf(NEAR).walkMin < TERMS.walkMin / 5, "the place it passed over is far nearer");
});

test("the reviews and the memory it shows are the game's own: the spot's three reviews, and what the pet did and wrote", () => {
  assert.equal(REVIEWS, SPOT.reviews);
  assert.equal(REVIEWS.length, 3);
  const critic = REVIEWS.at(-1);
  assert.equal(critic.by, "cuckoo", "the complaint comes last, from the one who wants things said once");
  assert.equal(critic.stars, Math.min(...REVIEWS.map((review) => review.stars)));
  assert.match(JSON.stringify(profileOf("cuckoo")), /punctual/);
  assert.ok(SPOT.events.includes(EVENT));
  assert.match(EVENT.feel.en, /three times/, "the memory is about telling it three times, as the video shows");
  for (const lang of show.langs) {
    const T = TEXT[lang];
    assert.equal(T.reviews, dictionaries[lang]["map.reviews"].replace("{n}", REVIEWS.length));
    assert.equal(T.critic, critic[lang]);
    assert.equal(T.newMemory, dictionaries[lang]["map.toast.memory"]);
    assert.equal(T.did, EVENT.did[lang]);
    assert.equal(T.feel, EVENT.feel[lang]);
    assert.ok(T.myFeel.includes(String(TOTAL)), "the other memory is as long as the outing");
  }
  for (const review of REVIEWS) assert.ok(show.images[`${review.by}/idle`], review.by);
});

test("the lighthouse is the one in the cast: it says things three times, has counted 48,211 ships, and cannot walk", () => {
  const brief = JSON.stringify(profileOf("lighthouse"));
  assert.match(brief, /three times/);
  assert.match(brief, new RegExp(SHIPS.toLocaleString("en-US")));
  assert.match(brief, /would love to go for a walk/);
  assert.ok(TEXT.ja.count.includes(String(SHIPS + 1)), "the pet counts one more");
  assert.equal(show.host, "lighthouse");
});

test("every picture it draws exists, and the buildings are the map's own", async () => {
  for (const [name, file] of Object.entries(show.images)) assert.ok(existsSync(new URL(file, root)), `${name}: ${file}`);
  const pictures = await landmarkPictures();
  for (const [id, svg] of Object.entries(pictures)) {
    assert.equal(await readFile(new URL(`assets/map/lm/${id}.svg`, root), "utf8"), svg, `${id}: run node scripts/make-landmark-pictures.mjs`);
  }
  assert.ok(pictures.home && pictures.lighthouse);
});

test("it has every word in Japanese and English, and a soundtrack as long as the pictures", () => {
  assert.deepEqual(show.langs, ["ja", "en"]);
  assert.deepEqual(Object.keys(TEXT.en), Object.keys(TEXT.ja));
  for (const lang of show.langs) {
    for (const [key, words] of Object.entries(TEXT[lang])) assert.ok(words, `${lang}.${key}`);
    const sound = show.soundtrack(lang, 8000);
    assert.ok(Math.abs(sound.length - show.duration * 8000) < 8, "as long as the pictures, to the millisecond");
    assert.ok(sound.some((v) => Math.abs(v) > 0.05), "not silent");
    assert.ok(sound.every((v) => Math.abs(v) <= 1));
  }
});

test("its music is its own: no other show's tune, theme or ending is borrowed", async () => {
  const source = await readFile(new URL("shows/map-promo.js", root), "utf8");
  assert.doesNotMatch(source, /MUSIC as|STUDY_MUSIC|theme:|from "\.\/(shop|plans|study)-promo\.js"/);
  assert.match(source, /melody: /);
  const rate = 4000;
  const ending = (other) => {
    const sound = other.soundtrack("ja", rate);
    const from = Math.round(other.scenes.at(-1).from * rate);
    return sound.slice(from, from + rate * 2);
  };
  const differ = (a, b) => a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length;
  for (const id of ["shop-promo", "plans-promo"]) assert.ok(differ(ending(show), ending((await import(`../public/shows/${id}.js`)).show)) > 0.02, id);
});
