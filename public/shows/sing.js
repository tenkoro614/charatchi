// 歌ってみた ("I tried singing it"): what the cover videos share. A song is a few sections, each four bars of
// melody over chords with one line of the words per bar; `cover()` turns a song and a look into an episode: a title
// card, the sections with the words lighting up as they are sung, a last pose with the credits (vocal, mix and movie
// are all the singer), and the card for the game. Every song here is the channel's own: words and tune.
import { W, H, INK, lerp, seg, rnd, ease, pop, slam } from "./stage.js";
import { hop, bob, ctaScene, band, makeShow } from "./trip.js";
import { note } from "../sound.js";

/** A microphone on a stand, its head at (x, y). */
export function mic(g, x, y, scale = 1) {
  g.at(x, y, { scale }, () => {
    g.line(0, 20, 0, 260, "#3a3a46", 7);
    g.rr(-40, 256, 80, 12, 6, "#3a3a46", INK, 3);
    g.rr(-11, 6, 22, 40, 8, "#5a5a6a", INK, 3.5);
    g.oval(0, -8, 20, 22, "#c9ced8", INK, 3.5);
    g.line(-14, -8, 14, -8, "rgba(47,58,106,0.5)", 2.5);
    g.line(0, -28, 0, 12, "rgba(47,58,106,0.5)", 2.5);
  });
}

/** How much of `line` has been sung when `p` (0…1) of its bar has gone by: the words before, and the rest. */
export function sung(line, p) {
  const chars = [...line];
  const n = Math.round(chars.length * Math.min(1, p * 1.15));
  return [chars.slice(0, n).join(""), chars.join("")];
}

/** A line of the words across the screen, the sung part in `hot`. */
export function lyric(g, line, p, y, { size = 34, cold = "#ffffff", hot = "#ff6b9a", back = "rgba(20,16,40,0.55)", x = 34 } = {}) {
  const [done, all] = sung(line, p);
  g.rr(14, y - size * 0.85, W - 28, size * 1.7, 16, back, null, 0);
  g.text(all, x, y, size, { fill: cold, align: "left", max: W - 2 * x });
  if (done) g.text(done, x, y, size, { fill: hot, align: "left", max: (W - 2 * x) * (done.length / Math.max(1, all.length)) + 1 });
}

/** The words written downwards, right to left, the sung part in `hot` (spaces start a new column). */
export function tategaki(g, line, p, x, y, { size = 40, cold = "#ffffff", hot = "#ffd76a" } = {}) {
  const chars = [...line];
  const n = Math.round(chars.filter((c) => c !== " ").length * Math.min(1, p * 1.15));
  let col = 0, row = 0, seen = 0;
  for (const c of chars) {
    if (c === " ") {
      col++;
      row = 0;
      continue;
    }
    g.text(c, x - col * size * 1.3, y + row * size * 1.12, size, { fill: seen < n ? hot : cold });
    seen++;
    row++;
  }
}

const SECTION = 16; // beats: four bars, a line of the words to each

/**
 * An episode from a song. `song.sections` is a list of { id, chords, melody, ...band options }, and the words of
 * section `id` are text[lang].lines[id] (four lines). `look` draws it: back(g, s, part), singer(g, s, part),
 * words(g, s, line, p, part, next), title(g, s), bow(g, s); `part` is the section's id.
 */
export function cover({ id, host, bpm, text, cast = [], song, look, bar = "#ff6b9a", voices = {}, cues = {}, tune = (v) => v }) {
  const intro = {
    id: "title", beats: song.intro ?? 8, chips: false,
    draw(g, s) {
      look.back(g, s, "title");
      look.title(g, s);
    },
  };
  const parts = song.sections.map((part) => ({
    id: part.id, beats: SECTION, blink: look.blink ?? 0.3,
    draw(g, s) {
      const bar4 = Math.min(3, Math.floor(s.b / 4));
      const lines = s.T.lines[part.id];
      look.back(g, s, part.id);
      look.singer(g, s, part.id);
      look.words(g, s, lines[bar4], seg(s.b, bar4 * 4, bar4 * 4 + 3.4), part.id, lines[bar4 + 1] ?? null, bar4);
    },
  }));
  const bow = {
    id: "bow", beats: song.outro ?? 6, chips: false,
    draw(g, s) {
      look.back(g, s, "bow");
      look.bow(g, s);
    },
  };
  const first = song.sections[0];
  const music = {
    title: (beats) => band(beats, { chords: first.chords, drums: song.count ?? "h...h...", bass: 0.3, bassStyle: "root", arp: 0.08, arpStyle: first.arpStyle ?? "pad" }),
    bow: (beats) => band(beats, { chords: [song.sections.at(-1).chords.at(-1)], drums: "k.......", bass: 0.45, bassStyle: "root", arp: 0.1, arpStyle: "pad" }),
  };
  for (const { id: part, ...opts } of song.sections) music[part] = (beats) => tune(band(beats, { scale: song.scale, wave: song.wave ?? "soft", lead: 0.32, ...opts }), part);
  return makeShow({
    id, host, text, cast, bpm, bar, voices: { host: note("A4"), ...voices },
    scenes: [intro, ...parts, bow, ctaScene(8)],
    music,
    cues: {
      title: () => [[0, "select", 0.4], [(song.intro ?? 8) - 2, "pon", 0.35], [(song.intro ?? 8) - 1, "pon", 0.45]],
      bow: () => [[0.2, "win", 0.5], [1.2, "star", 0.4]],
      cta: () => [[0.1, "evolved", 0.5], [0.1, "bighit", 0.6], [1.3, "pon", 0.6], [2.4, "hello", 0.5]],
      ...cues,
    },
    blink: 0.3,
  });
}

/** The title card every cover opens on: the tag, the song, who sings. */
export function titleCard(g, s, { tag = "#ff6b9a", fill = "#fff", edge = undefined, y = 330 } = {}) {
  const { b, T } = s;
  g.chip(T.tag, W / 2, y - 110, { size: 28, fill: tag, scale: pop(b, 0.2, 0.3), align: "center" });
  g.telop(T.song, W / 2, y, s.lang === "ja" ? 58 : 50, { fill, edge, scale: slam(b, 0.8), max: W - 40 });
  if (b >= 2) g.chip(T.by, W / 2, y + 100, { size: 24, fill: "#fff", scale: pop(b, 2, 0.3), align: "center" });
}

/** The credits on the last pose: all three jobs are the singer. */
export function credits(g, s, y = 250, fill = "#fff") {
  const { b, T } = s;
  T.credits.forEach((line, i) => {
    if (b >= 0.6 + i * 0.5) g.chip(line, W / 2, y + i * 52, { size: 22, fill, scale: pop(b, 0.6 + i * 0.5, 0.3), align: "center" });
  });
  if (b >= 2.6) g.telop(T.thanks, W / 2, y - 90, 40, { fill: "#fff", scale: pop(b, 2.6, 0.3), max: W - 40 });
}

export { W, H, INK, lerp, seg, rnd, ease, pop, slam, hop, bob };
