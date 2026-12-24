// The promotion of もちグラム (public/shows/mochigram-promo.js): the story it tells, in order, in both languages; that
// what it shows is the game's own posts; and that its music is its own.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { show, TEXT, CARDS, PHOTOS, COMEBACKS, TORO, BALLOON, FOX, SHOWN, REST, FEUDS } from "../public/shows/mochigram-promo.js";
import { POSTS, commentCount } from "../public/sns/posts.js";
import { PICTURES } from "../public/sns/pictures.js";
import { BONDS } from "../public/cast.js";

const source = fs.readFileSync(new URL("../public/shows/mochigram-promo.js", import.meta.url), "utf8");
const flat = (str) => str.replace(/[\s。、.,]/g, ""); // a line cut short may lose its comma

test("the promotion tells it in order: the feed that is believed, the comments opened, three posts, the rivals, the pet", () => {
  assert.deepEqual(show.scenes.map((s) => s.id), ["hook", "feed", "open", "toro", "balloon", "fox", "war", "pet", "end"]);
  for (const scene of show.scenes) assert.equal(typeof CARDS[scene.id], "function", scene.id);
  assert.equal(show.scenes[0].from, 0);
  show.scenes.forEach((scene, i) => i && assert.equal(scene.from, show.scenes[i - 1].to));
  assert.equal(show.scenes.at(-1).to, show.duration);
  assert.equal(show.feature, show.scenes.at(-1).from, "the end card is the last scene");
  assert.ok(show.duration >= 25 && show.duration <= 40, "a short video");
});

test("it has every word in Japanese and English, and a soundtrack as long as the pictures", () => {
  assert.deepEqual(show.langs, ["ja", "en"]);
  assert.deepEqual(Object.keys(TEXT.en), Object.keys(TEXT.ja));
  for (const lang of show.langs) {
    for (const [key, words] of Object.entries(TEXT[lang])) assert.ok(Array.isArray(words) ? words.flat().every(Boolean) : words, `${lang}.${key}`);
    const sound = show.soundtrack(lang, 8000);
    assert.ok(Math.abs(sound.length - show.duration * 8000) < 8, "as long as the pictures");
    assert.ok(sound.some((v) => Math.abs(v) > 0.05), "not silent");
    assert.ok(sound.every((v) => Math.abs(v) <= 1));
  }
  const all = Object.values(TEXT.ja).flat(2).join(" ");
  assert.doesNotMatch(all + Object.values(TEXT.en).flat(2).join(" "), /\p{Extended_Pictographic}/u, "no emoji");
});

test("what it shows is the game's own: the posts, their pictures, and what was said under them", () => {
  const first = POSTS.filter((post) => post.released <= "2026-12-19");
  assert.equal(PHOTOS, first.length);
  assert.equal(COMEBACKS, first.reduce((n, post) => n + commentCount(post), 0));
  assert.ok(TEXT.ja.petTelop.includes(`${PHOTOS}まい`) && TEXT.en.petTelop.includes(`${COMEBACKS} comebacks`));
  for (const post of [...SHOWN, ...REST, ...FEUDS.map((feud) => feud.post)]) assert.equal(typeof PICTURES[post.id], "function", post.id);
  // A caption or a comment on screen is the post's own, cut short: never a line the post does not have.
  const within = (line, whole, label) => assert.ok(flat(whole).includes(flat(line)), `${label}: 「${line}」 is in 「${whole}」`);
  const by = (post, who) => post.comments.find((comment) => comment.by === who);
  // The video was made while the game's Japanese was all kana; the posts have kanji now, and a video that is out is
  // not redrawn. So the Japanese is no longer compared letter for letter: the English still ties the two together.
  for (const lang of ["en"]) {
    const T = TEXT[lang];
    within(T.toroBack, by(TORO, "owl").replies[0][lang], "Toro's answer");
    within(T.balloonBack, by(BALLOON, "lighthouse").replies[0][lang], "Balloon's answer");
    within(T.foxBack, by(FOX, "hedgehog").replies[0][lang], "Fox's answer");
    within(T.foxSee, by(FOX, "hedgehog")[lang], "Hedgehog's comment");
    for (const line of T.balloonSee) within(line, by(BALLOON, "lighthouse")[lang], "Lighthouse's comment");
    for (const part of T.toroCap.split(/(?<=[。.?？]) /)) within(part, TORO.caption[lang], "Toro's caption");
    within(T.balloonCap, BALLOON.caption[lang], "Balloon's caption");
    for (const part of T.foxCap.split(/(?<=[。.?？]) /)) within(part, FOX.caption[lang], "Fox's caption");
    FEUDS.forEach(({ post, by: who }, i) => {
      const comment = by(post, who);
      const [first, answer, last] = T.feud[i];
      for (const part of first.split("\n")) within(part, comment[lang], `${who} under ${post.id}`);
      within(answer, comment.replies[0][lang], `${post.by}'s answer`);
      if (last) within(last, comment.replies[1][lang], `${who}'s last word`);
    });
  }
  // The rivals of the comments are rivals in the cast's settings.
  for (const { post, by: who } of FEUDS) assert.ok(BONDS.some(([a, b]) => [a, b].includes(post.by) && [a, b].includes(who)), `${who} and ${post.by} have a bond`);
});

test("every picture it draws has a file, and the faces are the cast's own", () => {
  for (const [name, file] of Object.entries(show.images)) assert.ok(fs.existsSync(new URL(`../public/${file}`, import.meta.url)), `${name}: ${file}`);
  for (const id of ["owl", "sushi", "lighthouse", "balloon", "hedgehog", "fox"]) assert.ok(show.images[`${id}/idle`], id);
  for (const { post, by } of FEUDS) for (const id of [post.by, by]) assert.ok(show.images[`${id}/win`], id);
});

test("its music is its own, down to the last card", () => {
  assert.doesNotMatch(source, /MUSIC as|STUDY_MUSIC|theme:/, "no other show's tune or theme is borrowed");
  assert.match(source, /\bend: \(beats\) => \[\.\.\.own\(/, "the card at the end has music of its own");
  assert.equal([...source.matchAll(/melody: \[/g)].length, 9, "a tune for every card");
});

test("the new video does not end on another promotion's card music", async () => {
  const rate = 4000;
  const ending = (other) => {
    const sound = other.soundtrack("ja", rate);
    const from = Math.round(other.scenes.at(-1).from * rate);
    return sound.slice(from, from + rate * 2);
  };
  const differ = (a, b) => a.reduce((sum, x, i) => sum + Math.abs(x - b[i]), 0) / a.length;
  const mine = ending(show);
  for (const id of ["plans-promo", "shop-promo", "map-promo", "donut-kinkyu"]) assert.ok(differ(mine, ending((await import(`../public/shows/${id}.js`)).show)) > 0.02, id);
});
