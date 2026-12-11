// One lesson of the Study tab (public/study/<id>.js) as a video of its own, for the phone apps: a hook card of a few
// seconds (the lesson's own `hook` and `hookNews` words, or else the topic's title and summary, with its teacher and
// the pet), the whole lesson as it plays in the game, and the end card of the Study promotion (study-promo.js: the
// game, its address, free to play) with the lesson's teacher. Every frame is still a pure function of the time.
// The sound is the lesson's own soundtrack, with the promotion's band and noises under the two cards.
// Rendered by scripts/make-study-video.mjs; plays in preview.html?lesson=<id>.
import { W, H, clamp, lerp, seg, ease, pop, slam } from "./stage.js";
import { hop, bob, band } from "./trip.js";
import { synth, renderSfx, speech, note } from "../sound.js";
import { topicOf } from "../study/topics.js";
import { TEXT as PROMO, CARDS, CARD_MUSIC, CARD_CUES, stretch } from "./study-promo.js";

const HOOK = 5; // beats
const END = 6;
const PINK = "#ff8fa3";
const RED = "#e8545f";
const atTempo = (voices) => voices.map((v) => ({ ...v, t: v.t * stretch, d: v.d * stretch }));
const tidy = (seconds) => Math.round(seconds * 1000) / 1000;

/** The hook: what the lesson asks, the news it ends on, its teacher and the pet. */
function hook(g, b, t, T, topic, lang) {
  g.rays(W / 2, 470, { turn: t * 0.4, a: "#e2f3c4", b: "#c8e89a" });
  g.dots("rgba(255,255,255,0.35)", 44, 5, t * 20);
  g.chip(PROMO[lang].study, W / 2, 112, { size: 24, fill: "#fff3c4", scale: pop(b, 0.1, 0.4), align: "center" });
  g.chip(topic.subject[lang], W / 2, 168, { size: 20, fill: "#fff", scale: pop(b, 0.3, 0.4), align: "center" });
  g.telop(T.hook ?? topic.title[lang], W / 2, 290, 72, { fill: "#fff", scale: slam(b, 0.3), max: W - 50 });
  const k = pop(b, 1.6, 0.5);
  const rot = -0.03 + Math.sin(b * Math.PI) * 0.01;
  g.at(W / 2, 470, { scale: k, rot }, () => g.rr(-236, -70, 472, 140, 26, RED, "#5a3a2c", 5));
  g.telop(T.hookNews ?? topic.summary[lang], W / 2, 470, 36, { fill: "#fff", scale: k, rot, max: 430 });
  g.mochi(topic.teacher, "win", 360, lerp(1250, 900, ease.back(seg(b, 0.6, 1.6))), 260, { ...bob(b, 0, 0.08), flip: true });
  g.image("pet/happy", 150, lerp(1250, 800, ease.back(seg(b, 1, 2))) - hop(b, 0.5) * 10, 190);
  g.bubble("?", 150, 690, { size: 40, scale: pop(b, 2.6, 0.4) });
}

// The end card points at this lesson's own test: the link opens the Study sheet straight on its exam.
const TEST_NOTE = { ja: "このリンクで すぐ テストに ちょうせん！", en: "This link opens the test. Try it now!" };

/** The video of `lesson` (the `show` of public/study/<id>.js). */
export function lessonVideo(lesson) {
  const topic = topicOf(lesson.id);
  if (!topic) throw new Error(`no topic has the lesson "${lesson.id}"`);
  const beat = lesson.beat;
  const start = HOOK * beat;
  const end = start + lesson.duration;
  const duration = end + END * beat;

  function draw(g, t, lang = "ja") {
    const at = clamp(t, 0, duration - 1e-6);
    const T = lesson.text[lang] ?? lesson.text.ja;
    const c = g.c;
    c.save();
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    if (at < start) hook(g, at / beat, at, T, topic, lang);
    else if (at < end) lesson.draw(g, at - start, lang);
    else {
      const b = (at - end) / beat;
      CARDS.end(g, b, at, { ...(PROMO[lang] ?? PROMO.ja), url: `charatchi.web.app/?test=${topic.id}`, free: TEST_NOTE[lang] ?? TEST_NOTE.ja }, lang, topic.teacher);
      g.flash(0.55 * (1 - seg(b, 0, 0.3)));
    }
    if (at >= start && at < end) g.flash(0.55 * (1 - seg((at - start) / beat, 0, 0.3)));
    c.fillStyle = "rgba(255,255,255,0.6)";
    c.fillRect(0, H - 7, W, 7);
    c.fillStyle = PINK;
    c.fillRect(0, H - 7, W * clamp(at / duration), 7);
    c.restore();
  }

  function soundtrack(lang = "ja", rate = 44100) {
    const T = lesson.text[lang] ?? lesson.text.ja;
    const out = new Float32Array(Math.round(tidy(duration) * rate));
    const mix = (samples, at, gain) => {
      const from = Math.round(at * rate);
      for (let i = 0; i < samples.length && from + i < out.length; i++) out[from + i] += samples[i] * gain;
    };
    const card = (voices, cues, at) => {
      mix(synth(atTempo(voices), rate), at, 0.8);
      for (const [when, what, volume] of cues) {
        if (typeof what === "string") mix(renderSfx(what, rate), at + when * beat, volume);
        else mix(synth(speech(what.say.replace(/\n/g, " "), { pitch: what.pitch, step: 0.06 }), rate), at + when * beat, volume);
      }
    };
    const hookCues = [[0.3, "bighit", 0.7], [0.4, { say: T.hook ?? topic.title[lang], pitch: note("G4") }, 0.5], [1.6, "bighit", 0.6], [2.6, "huh", 0.45]];
    if (lesson.score) {
      // A lesson with one song of its own keeps it under the whole video, cards and all.
      mix(synth(lesson.score(duration / beat), rate), 0, 0.85);
      card([], hookCues, 0);
      mix(lesson.soundtrack(lang, rate, { music: false }), start, 1);
      card([], CARD_CUES.end(), end);
    } else {
      card(band(HOOK, { chords: ["C", "G"], drums: "k.h.s.hk", theme: [0, 3] }), hookCues, 0);
      mix(lesson.soundtrack(lang, rate), start, 1);
      card(CARD_MUSIC.end(END), CARD_CUES.end(), end);
    }
    const fade = Math.round(0.6 * rate);
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
    for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 1.05) * 0.95;
    return out;
  }

  return {
    id: `study-${lesson.id}`,
    host: topic.teacher,
    langs: lesson.langs,
    fps: 30,
    beat,
    bpm: lesson.bpm,
    duration: tidy(duration),
    feature: tidy(end),
    scenes: [
      { id: "hook", from: 0, to: tidy(start) },
      ...lesson.scenes.map((s) => ({ id: s.id, from: tidy(s.from + start), to: tidy(s.to + start) })),
      { id: "end", from: tidy(end), to: tidy(duration) },
    ],
    images: { "pet/happy": "assets/happy.png", ...lesson.images },
    sprites: lesson.sprites,
    text: lesson.text,
    draw,
    soundtrack,
  };
}
