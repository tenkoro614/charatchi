// Draws the フリマ badges: public/assets/shop/<id>.svg, one dream job each, every badge its own shape, size and
// colours in the world's style (brown outline, pastels, a little depth underneath and a shine on top).
// Usage: node scripts/make-shop-badges.mjs [outdir]
import fs from "node:fs";
import path from "node:path";

const OUT = process.argv[2] ?? new URL("../public/assets/shop/", import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });

const C = {
  ink: "#5a3a2c", cream: "#fffdf8", white: "#ffffff",
  pink: "#ff8fa3", pinkL: "#ffd1e0", pinkM: "#ffb9c4", rose: "#f47f95", red: "#f0586a",
  yellow: "#ffe08a", gold: "#ffd34d", sun: "#fff3a8",
  mint: "#a9dfc4", mintL: "#dcf3e6", green: "#8fd19e", leaf: "#7cc48a",
  blue: "#7fc4f0", blueL: "#b9d7ff", sky: "#e6f1ff",
  lav: "#d9c8f5", lavD: "#b9a6ea", lavL: "#efe8fb", night: "#8f87cf",
  peach: "#ffc9a6", peachL: "#ffe6d4", tan: "#e9c48a", tanD: "#d9a86a", tanL: "#f6e3c0",
  terra: "#e8966a", terraL: "#f4b48a", blush: "#f9b6c2",
};

const r1 = (n) => Math.round(n * 10) / 10;
const P = (x, y) => `${r1(x)} ${r1(y)}`;
const rad = (d) => (d * Math.PI) / 180;
const polar = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

function mix(a, b, t) {
  const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
const darker = (c) => mix(c, C.ink, 0.28);

// ---------------------------------------------------------------- shapes
function roundPoly(pts, r) {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
    const u = (a, b) => { const dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy); return [dx / L, dy / L, L]; };
    const [ax, ay, la] = u(p0, p1), [bx, by, lb] = u(p2, p1);
    const ra = Math.min(r, la / 2), rb = Math.min(r, lb / 2);
    d += `${i ? "L" : "M"}${P(p1[0] + ax * ra, p1[1] + ay * ra)}Q${P(...p1)} ${P(p1[0] + bx * rb, p1[1] + by * rb)}`;
  }
  return d + "Z";
}
function smooth(points, k = 1 / 6) {
  const n = points.length, Q = (i) => points[(i + n) % n];
  let d = `M${P(...points[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = Q(i - 1), p1 = Q(i), p2 = Q(i + 1), p3 = Q(i + 2);
    d += `C${P(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k)} ${P(p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k)} ${P(...p2)}`;
  }
  return d + "Z";
}
const circle = (cx, cy, r) => `M${P(cx - r, cy)}A${r1(r)} ${r1(r)} 0 1 1 ${P(cx + r, cy)}A${r1(r)} ${r1(r)} 0 1 1 ${P(cx - r, cy)}Z`;
function scallop(cx, cy, R, n, bulge = 1.05, turn = 0) {
  const pts = Array.from({ length: n }, (_, i) => polar(cx, cy, R, turn + (i * 360) / n));
  let d = `M${P(...pts[0])}`;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2;
    d += `A${r1(half * bulge)} ${r1(half * bulge)} 0 0 1 ${P(...b)}`;
  }
  return d + "Z";
}
function burst(cx, cy, R, r, n, turn = -90) {
  return roundPoly(Array.from({ length: n * 2 }, (_, i) => polar(cx, cy, i % 2 ? r : R, turn + (i * 180) / n)), 2.2);
}
function gear(cx, cy, R, Ri, n) {
  const pts = [], step = 360 / n;
  for (let i = 0; i < n; i++) {
    const a = i * step - 90;
    pts.push(polar(cx, cy, Ri, a - step * 0.5), polar(cx, cy, Ri, a - step * 0.3), polar(cx, cy, R, a - step * 0.2), polar(cx, cy, R, a + step * 0.2), polar(cx, cy, Ri, a + step * 0.3));
  }
  return roundPoly(pts, 2.4);
}
function heart(cx, cy, s) {
  const p = (x, y) => P(cx + x * s, cy + y * s);
  return `M${p(0, 0.86)}C${p(-0.16, 0.74)} ${p(-1, 0.22)} ${p(-1, -0.28)}C${p(-1, -0.72)} ${p(-0.7, -0.96)} ${p(-0.42, -0.96)}C${p(-0.2, -0.96)} ${p(-0.05, -0.83)} ${p(0, -0.62)}C${p(0.05, -0.83)} ${p(0.2, -0.96)} ${p(0.42, -0.96)}C${p(0.7, -0.96)} ${p(1, -0.72)} ${p(1, -0.28)}C${p(1, 0.22)} ${p(0.16, 0.74)} ${p(0, 0.86)}Z`;
}
function rrect(x, y, w, h, r) {
  return `M${P(x + r, y)}H${r1(x + w - r)}Q${P(x + w, y)} ${P(x + w, y + r)}V${r1(y + h - r)}Q${P(x + w, y + h)} ${P(x + w - r, y + h)}H${r1(x + r)}Q${P(x, y + h)} ${P(x, y + h - r)}V${r1(y + r)}Q${P(x, y)} ${P(x + r, y)}Z`;
}
function ticket(x, y, w, h, r, n) {
  const ym = y + h / 2;
  return `M${P(x + r, y)}H${r1(x + w - r)}Q${P(x + w, y)} ${P(x + w, y + r)}V${r1(ym - n)}A${n} ${n} 0 0 0 ${P(x + w, ym + n)}V${r1(y + h - r)}Q${P(x + w, y + h)} ${P(x + w - r, y + h)}H${r1(x + r)}Q${P(x, y + h)} ${P(x, y + h - r)}V${r1(ym + n)}A${n} ${n} 0 0 0 ${P(x, ym - n)}V${r1(y + r)}Q${P(x, y)} ${P(x + r, y)}Z`;
}
function stamp(x, y, w, h, bite, nx, ny) {
  // perforated edge: bites on every side, traversed clockwise
  const seg = (x0, y0, x1, y1, n) => {
    let d = "";
    for (let i = 0; i < n; i++) {
      const t0 = (i + 0.5) / n, cx = x0 + (x1 - x0) * t0, cy = y0 + (y1 - y0) * t0;
      const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
      d += `L${P(cx - ux * bite, cy - uy * bite)}A${bite} ${bite} 0 0 0 ${P(cx + ux * bite, cy + uy * bite)}`;
    }
    return d + `L${P(x1, y1)}`;
  };
  return `M${P(x, y)}` + seg(x, y, x + w, y, nx) + seg(x + w, y, x + w, y + h, ny) + seg(x + w, y + h, x, y + h, nx) + seg(x, y + h, x, y, ny) + "Z";
}

// ---------------------------------------------------------------- parts
const ink = (w = 3.2) => `stroke="${C.ink}" stroke-width="${w}"`;
/** The badge body: a darker copy underneath for thickness, then the rim. */
const plate = (d, rim, extra = "") => `<path d="${d}" transform="translate(0 3.4)" fill="${darker(rim)}" ${ink()}/>\n<path d="${d}" fill="${rim}" ${ink()} ${extra}/>`;
/** Same, for shapes made of overlapping pieces (outline once, fill over it). */
const plateUnion = (ds, rim) => {
  const g = (dy, fill) => `<g transform="translate(0 ${dy})">${ds.map((d) => `<path d="${d}" fill="${fill}" ${ink(6.4)}/>`).join("")}${ds.map((d) => `<path d="${d}" fill="${fill}" stroke="none"/>`).join("")}</g>`;
  return g(3.4, darker(rim)) + "\n" + g(0, rim);
};
const face = (d, fill, w = 2.4) => `<path d="${d}" fill="${fill}" ${ink(w)}/>`;
const shine = (d, w = 3) => `<path d="${d}" stroke="${C.white}" stroke-width="${w}" opacity=".85" fill="none"/>`;
const dots = (pts, fill = C.white, r = 1.6) => pts.map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" stroke="none"/>`).join("");
const sparkle = (cx, cy, s, fill = C.sun) =>
  `<path d="M${P(cx, cy - s)}Q${P(cx + s * 0.16, cy - s * 0.16)} ${P(cx + s, cy)}Q${P(cx + s * 0.16, cy + s * 0.16)} ${P(cx, cy + s)}Q${P(cx - s * 0.16, cy + s * 0.16)} ${P(cx - s, cy)}Q${P(cx - s * 0.16, cy - s * 0.16)} ${P(cx, cy - s)}Z" fill="${fill}" ${ink(1.8)}/>`;

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><g fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">\n${body.trim()}\n</g></svg>\n`;


// ---------------------------------------------------------------- the badges, by item id (the seller in brackets)
const D = {};
const fillInk = (d, fill, w = 3.2) => `<path d="${d}" fill="${fill}" ${ink(w)}/>`;
const line = (d, w = 3.2, color = C.ink) => `<path d="${d}" stroke="${color}" stroke-width="${w}"/>`;
const tube = (d, color, w = 5) => `<path d="${d}" stroke="${C.ink}" stroke-width="${w + 3.2}"/><path d="${d}" stroke="${color}" stroke-width="${w}"/>`;
const star5 = (cx, cy, R, fill = C.sun, w = 2) => fillInk(roundPoly(Array.from({ length: 10 }, (_, i) => polar(cx, cy, i % 2 ? R * 0.48 : R, -90 + i * 36)), R * 0.12), fill, w);
const eyes = (x1, x2, y, r = 1.7) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${C.ink}" stroke="none"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${C.ink}" stroke="none"/>`;
const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="2.6" ry="1.6" fill="${C.blush}" stroke="none"/><ellipse cx="${x2}" cy="${y}" rx="2.6" ry="1.6" fill="${C.blush}" stroke="none"/>`;
const zzz = (x, y, s = 1) => `<path d="M${x} ${y}h${5 * s}l${-5 * s} ${5 * s}h${5 * s}" stroke="${C.ink}" stroke-width="${1.8 * s}"/>`;
/** Pieces that overlap, outlined once, with thickness underneath. */
const blob = (ds, fill) => plateUnion(ds, fill);
const note = (x, y) => `${line(`M${x + 2.2} ${y}V${y - 9}l5 2`, 1.8)}<circle cx="${x}" cy="${y}" r="2.4" fill="${C.ink}" stroke="none"/>`;

// 1 ほしみがき — polishes the stars every night (Astronaut: afraid of heights)
D["star-polisher"] = () =>
  plate(scallop(48, 47, 38, 20, 1.15), C.lavD) + face(circle(48, 47, 31), C.night)
  + dots([[30, 30], [66, 26], [24, 54], [70, 66], [40, 70]], C.sun, 1.3)
  + star5(48, 46, 21, C.yellow, 3) + eyes(43, 53, 46, 1.6) + line("M45.5 51q2.5 2 5 0", 1.8) + cheeks(40, 56, 50.5)
  + fillInk("M58 54Q70 50 74 58Q72 66 64 68Q60 62 58 54Z", C.pink, 2.4) + line("M62 58Q66 61 70 60", 1.6, C.white)
  + sparkle(28, 38, 4) + sparkle(68, 36, 3, C.white) + shine("M22 34q4-9 12-13.6", 2.8);

// 2 くもの ひつじかい — herds the clouds home before the rain (Balloon)
D["cloud-shepherd"] = () => {
  const cloud = [[26, 52, 16], [44, 40, 20], [64, 44, 17], [74, 58, 12], [48, 60, 16]].map(([x, y, r]) => circle(x, y, r));
  const sheep = [[40, 50, 7.5], [48, 46, 8], [56, 50, 7.5], [44, 57, 7], [53, 57, 7]].map(([x, y, r]) => circle(x, y, r));
  return blob(cloud, C.sky)
    + line("M44 62V70M52 62V70", 2.6)
    + sheep.map((d) => `<path d="${d}" ${ink(5.4)}/>`).join("") + sheep.map((d) => `<path d="${d}" fill="${C.white}" stroke="none"/>`).join("")
    + fillInk("M31 46Q36 43 38 48Q38 55 33 56Q28 55 28 50Q28 47 31 46Z", C.lav, 2.4) + eyes(31.4, 35.4, 50, 1.2) + cheeks(30, 37, 53)
    + tube("M72 72V40Q72 33 66 33Q61 33 61 38", C.tanD, 3)
    + shine("M24 44q2.6-6 8-8.6", 2.6) + shine("M38 26q4-5 10-6", 2.6);
};

// 3 にじの いろぬりや — paints the rainbow after rain, one band a day (Painter)
D["rainbow-painter"] = () => {
  const band = (r, c) => `<path d="M${48 - r} 68A${r} ${r} 0 0 1 ${48 + r} 68" stroke="${c}" stroke-width="6.4" stroke-linecap="butt"/>`;
  const arch = "M6 68A42 42 0 0 1 90 68Q90 74 84 74H12Q6 74 6 68Z";
  return `<path d="${arch}" transform="translate(0 3.4)" fill="${darker(C.white)}" ${ink()}/>` + `<path d="${arch}" fill="${C.white}" ${ink()}/>`
    + band(36, C.red) + band(29.6, C.gold) + band(23.2, C.green) + band(16.8, C.blue)
    + `<path d="M${48 - 10.4} 68A10.4 10.4 0 0 1 ${48 + 10.4} 68" stroke="${C.lavL}" stroke-width="6.4" stroke-linecap="butt" stroke-dasharray="2 3"/>`
    + `<path d="M6 68A42 42 0 0 1 90 68" ${ink()}/>` + line("M34.4 68A13.6 13.6 0 0 1 61.6 68", 2)
    + [[16, 70, 9], [26, 72, 8], [80, 70, 9], [70, 72, 8]].map(([x, y, r]) => `<path d="${circle(x, y, r)}" ${ink(6.4)}/>`).join("") + [[16, 70, 9], [26, 72, 8], [80, 70, 9], [70, 72, 8]].map(([x, y, r]) => `<path d="${circle(x, y, r)}" fill="${C.white}" stroke="none"/>`).join("")
    + `<g transform="rotate(-30 62 40)">${fillInk(rrect(54, 33, 18, 9, 3), C.lavD, 2.6)}${line("M63 42V54", 2.6)}${fillInk(rrect(60.5, 53, 5, 11, 2.5), C.tanD, 2.2)}</g>`
    + sparkle(22, 30, 3.4);
};

// 4 ゆめの はいたつにん — delivers dreams to pillows at night (Koala: sleeps 22 hours)
D["dream-courier"] = () => {
  const wing = (s) => `<g transform="translate(48 0) scale(${s} 1) translate(-48 0)">${fillInk("M16 40Q4 34 2 42Q6 46 10 46Q4 50 6 54Q12 56 18 52Z", C.white, 2.6)}</g>`;
  return wing(1) + wing(-1)
    + plate(rrect(14, 26, 68, 46, 6), C.lavL) + line("M15 28L48 52L81 28", 2.8)
    + fillInk(circle(48, 52, 9.6), C.rose, 2.6) + `<path d="M50 46.5a4.8 4.8 0 1 0 2 8.4a3.8 3.8 0 1 1 -2 -8.4Z" fill="${C.sun}" stroke="none"/>`
    + zzz(64, 14) + zzz(72, 6, 0.7) + sparkle(24, 60, 3) + shine("M19 34q1.6-3 4.6-4", 2.4);
};

// 5 アイスの あじみがかり — tastes every ice cream, every flavour, to be sure (Snowman)
D["ice-cream-taster"] = () => {
  const drip = "M10 42Q10 10 48 10Q86 10 86 42V52Q86 58 82 58Q78 58 78 64Q78 72 72 72Q66 72 66 64V60Q66 56 60 56Q54 56 54 66Q54 78 46 78Q38 78 38 66V60Q38 56 32 56Q26 56 26 62Q26 68 20 68Q14 68 14 60Q10 58 10 52Z";
  return plate(drip, C.mint) + face("M17 42Q17 17 48 17Q79 17 79 42V48H17Z", C.mintL, 2.2)
    + fillInk("M38 48L48 74L58 48Z", C.tan, 2.6) + line("M41 52L52 62M45 49L55 58M55 52L45 62", 1.4, C.tanD)
    + fillInk(circle(43, 41, 8.4), C.pinkL, 2.6) + fillInk(circle(53, 39, 8.4), C.mint, 2.6) + fillInk(circle(48, 30, 7.6), C.peach, 2.6)
    + `<circle cx="48" cy="21.6" r="2.6" fill="${C.red}" ${ink(1.8)}/>`
    + `<g transform="rotate(34 68 34)">${fillInk(rrect(66.5, 22, 3.6, 20, 1.8), C.white, 2)}${fillInk("M64.6 22Q68.3 14 72 22Z", C.white, 2)}</g>`
    + shine("M20 34q4-10 14-13", 3);
};

// 6 かいじゅうの はいしゃさん — brushes the teeth of very big, very nervous monsters (Hedgehog)
D["monster-dentist"] = () => {
  const tooth = "M24 18Q36 10 48 18Q60 10 72 18Q84 28 78 46Q74 58 72 76Q70 86 63 82Q58 70 48 66Q38 70 33 82Q26 86 24 76Q22 58 18 46Q12 28 24 18Z";
  return fillInk("M24 20L20 8L32 14Z", C.lavD, 2.6) + fillInk("M72 20L76 8L64 14Z", C.lavD, 2.6)
    + plate(tooth, C.white) + eyes(40, 56, 40, 2) + line("M44 47q4 3 8 0", 2) + cheeks(35, 61, 45)
    + `<g transform="rotate(-35 58 60)">${fillInk(rrect(40, 57, 36, 6, 3), C.blue, 2.4)}${fillInk(rrect(66, 50, 12, 7, 2), C.white, 2.2)}${line("M68.5 50V46M72 50V46M75.5 50V46", 1.8, C.mint)}</g>`
    + [[28, 58, 3.4], [24, 66, 2.4], [32, 66, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.sky}" ${ink(1.6)}/>`).join("")
    + shine("M26 26q3-5 8-6.6", 2.6);
};

// 7 くつしたの たんてい — finds the other sock, every time (Mochi: red string on the cork board)
D["sock-detective"] = () => {
  const sock = "M30 8H58V50Q58 56 64 60L76 66Q86 72 80 82Q74 90 62 86L38 76Q28 72 28 60Z";
  return plate(sock, C.white) + `<defs><clipPath id="sock"><path d="${sock}"/></clipPath></defs>`
    + `<g clip-path="url(#sock)"><path d="M20 26H70M20 40H70" stroke="${C.pink}" stroke-width="7" stroke-linecap="butt"/><path d="M50 74Q60 70 70 78" stroke="${C.pinkM}" stroke-width="14"/></g>`
    + `<path d="${sock}" ${ink()}/>` + fillInk(rrect(28, 6, 32, 9, 3), C.pinkM, 2.8)
    + `<g transform="translate(-2 2)">${tube("M30 66L20 78", C.terra, 5)}${fillInk(circle(36, 58, 12), C.sky, 3)}${line("M31 55.6Q31 51 36 51Q40.6 51 40.6 55Q40.6 57.6 37.4 58.8Q36 59.4 36 61.4", 2.4, C.rose)}<circle cx="36" cy="64.6" r="1.4" fill="${C.rose}" stroke="none"/>${shine("M28.6 54q1.4-4 5-5", 2)}</g>`;
};

// 8 シャボンだま しょくにん — blows bubbles big enough to ride (Whale: the sea's bus)
D["bubble-maker"] = () => {
  const bubbles = [[42, 50, 30], [76, 24, 13], [80, 62, 9]];
  return bubbles.map(([x, y, r]) => plate(circle(x, y, r), C.blueL)).join("")
    + face(circle(42, 50, 23), C.sky, 2.2)
    + `<circle cx="42" cy="50" r="23" stroke="${C.lav}" stroke-width="2" stroke-dasharray="6 5" opacity=".9"/>`
    + tube("M46 58L62 82", C.pinkM, 3) + fillInk(circle(40, 48, 11), "none", 3) + `<path d="${circle(40, 48, 11)}" stroke="${C.pinkM}" stroke-width="3.6"/>`
    + bubbles.map(([x, y, r]) => shine(`M${x - r * 0.6} ${y - r * 0.15}q${r * 0.15} -${r * 0.4} ${r * 0.45} -${r * 0.5}`, 2.4)).join("")
    + sparkle(18, 22, 3);
};

// 9 まくらの ふわふわ けんさかん — inspects every pillow for fluffiness (Sloth: replies in three weeks)
D["pillow-inspector"] = () => {
  const pillow = "M10 14Q48 24 86 14Q76 47 86 80Q48 70 10 80Q20 47 10 14Z";
  return plate(pillow, C.lavL) + line("M22 24Q48 32 74 24M22 70Q48 62 74 70", 1.8, C.lavD)
    + fillInk(circle(48, 47, 15), C.white, 2.6) + `<circle cx="48" cy="47" r="15" stroke="${C.red}" stroke-width="2.6"/><circle cx="48" cy="47" r="11" stroke="${C.red}" stroke-width="1.6"/>`
    + line("M41 47.5L46 52.5L55.6 41.6", 3.4, C.red)
    + `<g transform="rotate(30 72 60)">${fillInk("M72 44Q80 54 74 70Q66 58 72 44Z", C.white, 2.2)}${line("M72.5 50L73.6 74", 1.6)}</g>`
    + shine("M18 24q1-4 4.6-6", 2.4) + zzz(18, 52, 0.8);
};

// 10 おつきさまの パンやさん — bakes the moon fresh every month (Croissant: nothing before 10:00)
D["moon-baker"] = () => {
  const mitt = "M20 86V40Q20 20 38 16Q50 14 58 22L64 30V22Q64 12 72 12Q80 12 80 22V50Q80 60 76 66V86Z";
  return plate(mitt, C.peach) + fillInk(rrect(17, 76, 62, 12, 4), C.red, 2.8) + dots([[26, 82], [38, 82], [50, 82], [62, 82], [72, 82]], C.white, 1.5)
    + fillInk("M52 28a18 18 0 1 0 6 30a14 14 0 1 1 -6 -30Z", C.tan, 2.8)
    + line("M33 38Q37 42 36 46M34 52Q39 54 41 58M45 60Q47 64 51 65", 1.8, C.tanD)
    + star5(60, 36, 3.6, C.sun, 1.8) + dots([[66, 48], [58, 64]], C.sun, 1.4)
    + shine("M27 34q3-8.6 10-11.6", 2.6);
};

// 11 みずたまりの テスター — jumps in every puddle to check it is a proper one (Penguin: overdressed)
D["puddle-tester"] = () => {
  const drop = "M48 4Q60 22 76 40Q86 54 80 68Q72 86 48 86Q24 86 16 68Q10 54 20 40Q36 22 48 4Z";
  return plate(drop, C.blue) + face("M48 16Q58 30 70 43Q78 54 73 65Q67 78 48 78Q29 78 23 65Q18 54 26 43Q38 30 48 16Z", C.sky, 2.4)
    + fillInk("M26 68Q48 60 70 68Q66 74 48 74Q30 74 26 68Z", C.blueL, 2.4)
    + fillInk("M40 34H54V54Q62 56 64 62Q64 67 58 67H40Z", C.yellow, 2.8) + fillInk(rrect(38, 30, 18, 7, 3), C.gold, 2.4)
    + line("M30 58L24 52M32 52L30 45M66 54L72 48M64 47L68 41", 2.2, C.blue)
    + `<circle cx="22" cy="44" r="2" fill="${C.white}" ${ink(1.6)}/><circle cx="74" cy="40" r="2" fill="${C.white}" ${ink(1.6)}/>`
    + shine("M30 46q2.6-6 7-9.6", 2.6);
};

// 12 ねこの ことばの つうやくしゃ — translates what cats say (mostly "no") (Fox: fortune slips)
D["cat-translator"] = () => {
  const bubble = "M48 8Q86 8 86 42Q86 74 50 74Q44 74 38 72L20 84L24 68Q10 60 10 42Q10 8 48 8Z";
  return plate(bubble, C.peachL) + fillInk("M30 30L32 16L42 25Q48 23 54 25L64 16L66 30Q72 38 68 48Q62 60 48 60Q34 60 28 48Q24 38 30 30Z", C.white, 2.8)
    + fillInk("M33.6 25L34 20L38 23.6Z", C.pinkM, 1.4) + fillInk("M62.4 25L62 20L58 23.6Z", C.pinkM, 1.4)
    + eyes(41, 55, 40, 2) + line("M44 47q2 2.4 4 0q2 2.4 4 0", 1.8) + `<path d="M46.6 44h2.8l-1.4 1.6z" fill="${C.pink}" stroke="${C.ink}" stroke-width="1"/>`
    + line("M20 42H30M20 48L30 46M66 46L76 48M66 42H76", 1.4) + cheeks(36, 60, 46)
    + fillInk(rrect(66, 58, 22, 12, 6), C.white, 2.2) + dots([[72, 64], [77, 64], [82, 64]], C.ink, 1.3)
    + shine("M17 34q3-10 12-15", 2.8);
};

// 13 きょうりゅうの ベビーシッター — babysits dinosaurs (Pyramid: was there, 66 million years ago, roughly)
D["dino-sitter"] = () => {
  const egg = "M48 6Q76 6 80 48Q82 86 48 88Q14 86 16 48Q20 6 48 6Z";
  return plate(egg, C.sun) + dots([[30, 30], [66, 34], [26, 62], [70, 66]], C.peach, 2.6)
    + fillInk("M30 40Q30 20 48 20Q66 20 66 40V52H30Z", C.green, 2.8) + fillInk("M40 20L44 13L48 19L52 13L56 20Z", C.mint, 2)
    + eyes(41, 55, 36, 2) + line("M45 43q3 2.4 6 0", 1.8) + cheeks(37, 59, 41)
    + fillInk("M22 48L30 44L36 52L42 46L48 52L54 46L60 52L66 44L74 48Q76 70 70 76Q60 84 48 84Q36 84 26 76Q20 70 22 48Z", C.white, 2.8)
    + dots([[36, 64], [58, 70], [48, 76]], C.peach, 2.6)
    + shine("M24 30q4-12 14-18", 3);
};

// 14 かみなりの おとの ちょうりつし — tunes the thunder so it is in key (DJ: asked to turn it down)
D["thunder-tuner"] = () => {
  const cloud = [[24, 40, 14], [40, 30, 17], [58, 30, 16], [72, 42, 13], [48, 44, 15]].map(([x, y, r]) => circle(x, y, r));
  return fillInk("M50 50L36 72H46L40 92L62 64H52L60 50Z", C.gold, 3)
    + blob(cloud, C.lav) + eyes(41, 55, 38, 1.8) + line("M45 44q3 2.4 6 0", 1.8) + cheeks(36, 60, 42)
    + `<g transform="rotate(-20 76 70)">${line("M72 58V70Q76 76 80 70V58M76 74V86", 2.6)}</g>`
    + note(16, 74) + note(26, 86) + shine("M28 30q2-5 6.6-7.6", 2.6);
};

// 15 ながれぼしの キャッチャー — catches shooting stars before they land on someone (Rocket: never launched)
D["star-catcher"] = () => {
  const glove = [rrect(22, 16, 13, 40, 6.5), rrect(35, 10, 13, 44, 6.5), rrect(48, 12, 13, 44, 6.5), rrect(61, 20, 12, 38, 6), circle(46, 56, 25), `M72 50Q86 40 88 52Q88 64 72 72Z`];
  return blob(glove, C.terraL) + line("M35 26V44M48 22V44M61 26V44", 1.8, C.terra)
    + face(circle(46, 60, 16), C.peachL, 2.4)
    + line("M8 16L36 52M16 8L40 46M4 30L32 56", 2.6, C.sun) + `<path d="M8 16L36 52M16 8L40 46M4 30L32 56" stroke="${C.ink}" stroke-width="1" opacity=".0"/>`
    + star5(46, 58, 12, C.yellow, 2.8) + eyes(42.5, 49.5, 58, 1.3) + line("M44.6 61.6q1.4 1.2 2.8 0", 1.4)
    + line("M24 70Q34 82 48 82Q62 82 70 72", 2, C.terra)
    + shine("M26 24q1-4 3.6-5.6", 2.2);
};

// 16 ゆきだるまの スタイリスト — does the snowmen's hair, hats and scarves (Peacock)
D["snowman-stylist"] = () => {
  const mirror = "M48 6Q76 6 76 36Q76 62 54 66V80Q54 88 48 88Q42 88 42 80V66Q20 62 20 36Q20 6 48 6Z";
  return plate(mirror, C.pink) + face("M48 13Q69 13 69 36Q69 58 48 58Q27 58 27 36Q27 13 48 13Z", C.sky, 2.4)
    + fillInk(circle(48, 44, 11), C.white, 2.6) + fillInk(circle(48, 28, 8), C.white, 2.6)
    + fillInk("M39 22Q42 12 52 14Q60 16 58 24Q50 18 39 22Z", C.lavD, 2.2) + `<path d="${heart(56, 18, 3.2)}" fill="${C.pink}" ${ink(1.4)}/>`
    + eyes(45, 51, 28, 1.3) + fillInk("M48 30.4L54 31.4L48 32.6Z", C.terra, 1.2)
    + fillInk("M38 35Q48 40 58 35L58 39Q48 44 38 39Z", C.red, 2) + fillInk("M54 39L58 50L52 50Z", C.red, 2)
    + sparkle(64, 46, 2.6, C.white) + shine("M31 26q3-7 8.6-9.6", 2.6) + dots([[48, 76]], C.white, 1.8);
};

// 17 わたあめの くもや — spins clouds into candy floss (Carnival: hums within four seconds)
D["candy-floss-maker"] = () => {
  const fluff = [[34, 32, 15], [50, 22, 16], [64, 34, 15], [48, 42, 17], [30, 46, 11], [68, 48, 10]].map(([x, y, r]) => circle(x, y, r));
  return `<g transform="translate(0 3.4)">${fillInk(rrect(45, 50, 6, 42, 3), darker(C.white), 3)}</g>` + fillInk(rrect(45, 50, 6, 42, 3), C.white, 3)
    + line("M45 62L51 58M45 72L51 68M45 82L51 78", 2, C.blue)
    + blob(fluff, C.pinkL)
    + line("M30 36Q38 28 46 34Q54 40 62 32", 2.2, C.pinkM) + line("M38 48Q46 44 56 48", 2, C.pinkM)
    + sparkle(80, 22, 3.4) + sparkle(14, 28, 2.6, C.white) + note(78, 70)
    + shine("M24 30q2-6 7.6-8.6", 2.6) + shine("M42 13q3-3 7.6-3.6", 2.4);
};

// 18 あくびの コレクター — collects yawns in jars (Wizard: spells work one day late)
D["yawn-collector"] = () => {
  const jar = "M26 22H70V30Q80 36 80 52V76Q80 88 68 88H28Q16 88 16 76V52Q16 36 26 30Z";
  return plate(jar, C.lavL) + fillInk(rrect(22, 8, 52, 14, 4), C.lavD, 3) + line("M30 15H66", 1.8, C.white)
    + `<path d="M48 64a6 6 0 1 1 6 -6a10 10 0 1 1 -10 -10a14 14 0 1 1 14 14" stroke="${C.lavD}" stroke-width="3"/>`
    + fillInk(rrect(28, 70, 40, 12, 3), C.cream, 2.2) + zzz(39, 73, 0.9) + zzz(48, 73, 0.9)
    + sparkle(68, 44, 3) + sparkle(26, 44, 2.2, C.sun) + shine("M22 50q1-8 6-12", 2.8);
};

// 19 うみの そこの ゆうびんやさん — delivers letters under the sea (Lighthouse: the gossip relay)
D["sea-postman"] = () => {
  const n = 7, pts = Array.from({ length: n + 1 }, (_, i) => polar(48, 76, 42, 180 + (i * 180) / n));
  let shell = `M30 80L${P(...pts[0])}`;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], h = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; shell += `A${r1(h * 1.05)} ${r1(h * 1.05)} 0 0 1 ${P(...b)}`; }
  shell += "L66 80Q66 90 56 90H40Q30 90 30 80Z";
  const ribs = pts.slice(1, -1).map(([x, y]) => `M48 84L${P(48 + (x - 48) * 0.72, 76 + (y - 76) * 0.72)}`).join("");
  return plate(shell, C.peach) + line(ribs, 1.8, C.terra)
    + fillInk(rrect(26, 38, 44, 30, 3), C.white, 2.8) + line("M27 40L48 56L69 40", 2.4)
    + fillInk(rrect(58, 42, 9, 10, 1.5), C.sky, 1.8) + fillInk("M59.6 47Q62.6 44 65.6 47Q62.6 50 59.6 47Z", C.blue, 1.2)
    + [[20, 20, 3], [28, 12, 2], [74, 22, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.sky}" ${ink(1.6)}/>`).join("")
    + shine("M16 60q2-8 8-13", 2.6);
};

// 20 あさの おこしやさん — wakes up the sun, gently (Cuckoo: startled by its own clock)
D["sun-waker"] = () => {
  const rays = Array.from({ length: 9 }, (_, i) => { const a = 180 + 10 + i * 20; const [x1, y1] = polar(48, 66, 34, a), [x2, y2] = polar(48, 66, 44, a); return `M${P(x1, y1)}L${P(x2, y2)}`; }).join("");
  const sun = "M10 66A38 38 0 0 1 86 66Q86 72 80 72H16Q10 72 10 66Z";
  return tube(rays, C.gold, 4) + plate(sun, C.yellow) + face("M18 66A30 30 0 0 1 78 66Z", C.sun, 2.2)
    + fillInk(circle(36, 36, 6), C.pink, 2.4) + fillInk(circle(60, 36, 6), C.pink, 2.4)
    + fillInk(circle(48, 52, 15), C.white, 2.8) + line("M48 44V52L54 55", 2.4) + line("M38 66L35 70M58 66L61 70", 2.6)
    + line("M24 50L20 46M72 50L76 46M22 58H17M74 58H79", 2, C.terra)
    + fillInk(rrect(14, 72, 68, 12, 4), C.peach, 2.8) + `<g transform="translate(0 3)"></g>` + shine("M22 58q2-8 8.6-13", 2.6);
};

// 21 たからの ちずかき — draws treasure maps (Pirate: buried its own treasure, lost the map)
D["map-maker"] = () => {
  const roll = (x) => fillInk(rrect(x, 14, 12, 66, 6), C.tan, 3);
  return `<g transform="translate(0 3.4)">${fillInk(rrect(14, 20, 68, 54, 2), darker(C.tanL))}</g>` + fillInk(rrect(14, 20, 68, 54, 2), C.tanL)
    + roll(8) + roll(76)
    + fillInk(smooth([[32, 50], [38, 40], [50, 38], [60, 44], [58, 56], [44, 60]]), C.mint, 2.2)
    + line("M44 40Q44 32 48 30M44 40Q38 34 34 36M44 40Q50 34 54 36", 1.8, C.green)
    + `<path d="M28 66Q40 70 50 62Q58 56 66 60" stroke="${C.red}" stroke-width="2" stroke-dasharray="0.1 4.4"/>`
    + line("M63 55L71 63M71 55L63 63", 3.2, C.red)
    + line("M26 28q3-2 6 0t6 0M60 28q3-2 6 0", 1.8, C.blue) + line("M20 70l3 -4", 0)
    + shine("M11 22v10", 2.4);
};

// 22 おばけの ねかしつけ — sings ghosts to sleep (Mushroom: turns up overnight, uninvited)
D["ghost-lullaby"] = () => {
  const lantern = "M30 18H66V24Q80 34 80 52Q80 72 66 80V84H30V80Q16 72 16 52Q16 34 30 24Z";
  return line("M48 4V12", 2.6) + fillInk(rrect(40, 10, 16, 8, 3), C.terra, 2.4)
    + plate(lantern, C.sun) + line("M30 24H66M30 80H66M48 24Q34 52 48 80M48 24Q62 52 48 80", 1.6, C.gold)
    + fillInk("M34 66V48Q34 34 48 34Q62 34 62 48V66L58 62L54 66L50 62L46 66L42 62L38 66Z", C.white, 2.6)
    + fillInk("M38 40Q46 26 58 38L64 30Q66 40 58 42Z", C.blue, 2) + `<circle cx="65" cy="29" r="2.4" fill="${C.white}" ${ink(1.4)}/>`
    + line("M41 50q2.4 2 4.8 0M51 50q2.4 2 4.8 0", 1.8) + cheeks(40, 57, 55)
    + zzz(66, 52, 0.8) + note(22, 40)
    + shine("M22 46q2-8 8-11", 2.6);
};

// 23 かんむりあみ — weaves crowns of white clover in the field (Sakura: more fleeting than anything, back every year)
D["clover-crown-weaver"] = () => {
  const flowers = Array.from({ length: 10 }, (_, i) => polar(48, 48, 30.5, -90 + i * 36));
  return plate(scallop(48, 48, 37, 10, 1.1, -90), C.leaf) + face(circle(48, 48, 23), C.mintL, 2.2)
    + flowers.map(([x, y]) => fillInk(circle(x, y, 6.6), C.white, 2.2)).join("")
    + dots(flowers.map(([x, y]) => [x, y + 0.4]), C.pinkL, 2)
    + fillInk(heart(48, 49.5, 9), C.pinkM, 2.4)
    + shine("M30 22q4-5 10-6.6", 2.6);
};

// 24 よつばさがし — finds four-leaf clovers (Sunflower: only looks down on cloudy days)
D["four-leaf-finder"] = () => {
  const leaves = [[35, 33], [61, 33], [35, 59], [61, 59]].map(([x, y]) => circle(x, y, 15.5));
  return tube("M50 60Q54 78 68 88", C.leaf, 4)
    + blob(leaves, C.green)
    + line("M48 46L37 35M48 46L59 35M48 46L37 57M48 46L59 57", 2, C.mintL)
    + fillInk(circle(48, 46, 3.4), C.yellow, 2)
    + sparkle(80, 18, 3.6) + sparkle(14, 74, 2.8, C.white)
    + shine("M24 28q2-6 8-8.6", 2.6);
};

// 25 ゆうやけ チャイムがかり — rings the five o'clock chime over the field (Owl: it is its own alarm clock)
D["evening-chime-ringer"] = () => {
  const bell = "M33 58Q35 52 35 44Q35 28 48 28Q61 28 61 44Q61 52 63 58Q64 62 60 62H36Q32 62 33 58Z";
  return plate(circle(48, 48, 38), C.terra) + face(circle(48, 48, 31), C.peach, 2.2)
    + `<defs><clipPath id="dusk"><path d="${circle(48, 48, 29.6)}"/></clipPath></defs>`
    + `<g clip-path="url(#dusk)"><path d="M10 64H86V86H10Z" fill="${C.terraL}" stroke="none"/><path d="${circle(48, 66, 17)}" fill="${C.sun}" stroke="none"/><path d="M10 68H86V86H10Z" fill="${C.tan}" stroke="none"/></g>`
    + line("M48 22V28", 2.6) + fillInk(bell, C.gold, 2.8) + line("M38 54H58", 1.8, C.tanD)
    + fillInk(circle(48, 65, 3.6), C.terra, 2.2)
    + note(72, 40) + note(22, 44)
    + shine("M24 34q3-8 10-11", 2.6);
};

// 26 ふみきりばん — keeps the railway crossing (Cactus: asks everybody to step back, and would love a hug)
D["crossing-keeper"] = () => {
  const board = (deg) => `<g transform="rotate(${deg} 48 36)">${fillInk(rrect(18, 31, 60, 10, 3.4), C.gold, 2.6)}${line("M29 31v10M41 31v10M55 31v10M67 31v10", 3.6)}</g>`;
  return plate(circle(48, 48, 38), C.blue) + face(circle(48, 48, 31), C.sky, 2.2)
    + fillInk(rrect(44.5, 36, 7, 42, 2.6), C.gold, 2.6) + line("M44.5 62h7M44.5 72h7", 3.4)
    + board(28) + board(-28)
    + fillInk(rrect(30, 50, 36, 13, 5), "#4a3a34", 2.6)
    + fillInk(circle(39, 56.5, 4), C.red, 1.6) + fillInk(circle(57, 56.5, 4), C.red, 1.6)
    + dots([[38, 55.4], [56, 55.4]], C.white, 1.1)
    + shine("M22 34q3-8 10-11", 2.6);
};

// 27 じこくひょうよみ — reads timetables (Pretzel: the one thing it can say in one word is a time)
D["timetable-reader"] = () => {
  const rows = [38, 47, 56, 65].map((y) => `M30 ${y}h8M44 ${y}h22`).join("");
  return plate(rrect(14, 12, 68, 74, 12), C.mint) + face(rrect(21, 19, 54, 60, 7), C.cream, 2.2)
    + `<path d="${rrect(21, 19, 54, 13, 7)}" fill="${C.leaf}" ${ink(2.2)}/>`
    + line(rows, 2.4, C.tanD)
    + `<path d="M26 43h46v8H26z" fill="${C.sun}" stroke="none"/>` + line("M30 47h8M44 47h22", 2.6)
    + fillInk(circle(70, 70, 13), C.white, 2.6) + line("M70 62V70L76 73", 2.6) + dots([[70, 70]], C.ink, 1.6)
    + shine("M22 30q1-7 7-9", 2.6);
};

// 28 レールしき — lays toy rails (Toro: rates a loop like a conveyor belt, in plates)
D["rail-layer"] = () => {
  const loop = "M22 50A26 17 0 1 1 74 50A26 17 0 1 1 22 50Z";
  const joints = Array.from({ length: 10 }, (_, i) => { const a = rad(i * 36 + 18); const [ux, uy] = [Math.cos(a), Math.sin(a)]; return `M${P(48 + ux * 21.5, 50 + uy * 13)}L${P(48 + ux * 30.5, 50 + uy * 21)}`; }).join("");
  return plate(scallop(48, 48, 37, 12, 1.08, -90), C.terra) + face(circle(48, 48, 29), C.peachL, 2.2)
    + `<path d="${loop}" stroke="${C.ink}" stroke-width="12.4"/><path d="${loop}" stroke="${C.tan}" stroke-width="7.6"/>`
    + line(joints, 1.6)
    + `<g transform="translate(48 33)">${fillInk(rrect(-10, -8, 20, 12, 4), C.mint, 2.4)}${fillInk(rrect(-6, -13, 9, 7, 2.6), C.mint, 2.2)}<circle cx="-5" cy="5" r="2.6" fill="${C.tanD}" ${ink(1.6)}/><circle cx="5" cy="5" r="2.6" fill="${C.tanD}" ${ink(1.6)}/>${dots([[7, -2]], C.sun, 1.6)}</g>`
    + star5(48, 52, 6.4, C.sun, 1.8)
    + shine("M26 26q4-6 10-7.6", 2.6);
};

// 29 まんじゅうの かおかき — paints the faces on manju (Chef: with tweezers, 14 tries for a mouth, and then nobody eats it)
const bun = (cx, cy, r) => `M${P(cx - r, cy)}A${r1(r)} ${r1(r * 0.82)} 0 0 1 ${P(cx + r, cy)}Q${P(cx + r * 0.98, cy + r * 0.36)} ${P(cx + r * 0.9, cy + r * 0.4)}Q${P(cx, cy + r * 0.62)} ${P(cx - r * 0.9, cy + r * 0.4)}Q${P(cx - r * 0.98, cy + r * 0.36)} ${P(cx - r, cy)}Z`;
D["manju-face-painter"] = () =>
  plate(scallop(48, 48, 37, 10, 1.08, -90), C.pink) + face(circle(48, 48, 29), C.cream, 2.2)
    + fillInk(bun(46, 54, 20), "#dba066", 2.8)
    + dots([[39, 51], [53, 51]], C.ink, 2.2) + line("M42 57q4 3.4 8 0", 2.4)
    + dots([[33.5, 56], [58.5, 56]], C.blush, 2.6)
    + line("M70 20L55.4 47M76 26L56.6 48.6", 2.8) + line("M68 18L78 28", 3.4) // tweezers, coming in with the second eye
    + shine("M24 34q3-8 10-11", 2.6);

// 30 なまえ つけやさん — gives things names (Windmill: the name turns with the wind; the kettle is on its sixth)
D["thing-namer"] = () =>
  plate(rrect(12, 16, 72, 66, 14), C.blue) + face(rrect(19, 23, 58, 52, 9), C.sky, 2.2)
    + fillInk("M32 62Q30 44 46 44T60 62Z", C.mint, 2.8) + line("M40 44q6-9 12 0", 2.6) + fillInk("M60 50l9-5v6l-8 4z", C.mint, 2.4) // the kettle
    + dots([[42, 54], [50, 54]], C.ink, 1.8)
    + `<g transform="rotate(-12 60 30)">${fillInk(rrect(42, 22, 36, 15, 4), C.sun, 2.6)}${line("M48 27h9M48 32h20", 2.2, C.tanD)}${line("M46 29.6h28", 2.6, C.red)}</g>` // a name tag, crossed out again
    + line("M30 36q-2-4 1-8", 2.4, C.white)
    + shine("M20 34q1-7 7-9", 2.6);

// 31 ごめんね がかり — says sorry, and thank you, to food with a face (Gelato: met the biscuit's eyes and melted first)
D["sorry-sayer"] = () =>
  plate(circle(48, 48, 38), C.lav) + face(circle(48, 48, 31), C.lavL, 2.2)
    + fillInk(circle(48, 52, 17), C.tan, 2.8)
    + dots([[42, 49], [54, 49]], C.ink, 2.2) + line("M43 56q5 3.6 10 0", 2.4)
    + dots([[37.6, 54], [58.4, 54]], C.blush, 2.4) + dots([[40, 61], [56, 61], [48, 41]], C.tanD, 1.4)
    + fillInk("M48 20q4.6-5.4 8 -1.4q3 4 -8 11.4q-11-7.4-8-11.4q3.4-4 8 1.4Z", C.pink, 2.4) // a small heart over its head
    + shine("M22 36q3-8 10-11", 2.6);

// 32 何でも はさむ 係 — puts anything in bread (Takoyaki: round, so it rolled straight out)
D["filling-chooser"] = () =>
  plate(scallop(48, 48, 38, 14, 1.1), C.terra) + face(circle(48, 48, 31), C.peachL, 2.2)
    + fillInk(rrect(22, 36, 52, 20, 10), C.tanD, 2.8)
    + fillInk("M24 46Q24 32 48 31Q72 32 72 46Q48 54 24 46Z", "#b8763a", 2.6)
    + line("M30 43q4-6 8 0t8 0t8 0t8 0", 2.2, C.yellow) + line("M34 37q4-4 8 0t8 0t8 0", 2, C.yellow)
    + line("M45 33l3 4M51 32l2 4", 2.6, C.red)
    + fillInk(rrect(20, 47, 56, 20, 10), C.tan, 2.8) + eyes(42, 54, 56, 1.8) + line("M45.6 60q2.4 2 4.8 0", 1.8) + cheeks(37.5, 58.5, 60)
    + shine("M26 52h12", 2.6);

// 33 トング カチカチ 係 — clicks the tongs, and nobody knows why (Taco: picked up a bread and fell apart itself)
D["tong-clicker"] = () =>
  plate(gear(48, 48, 40, 35, 14), C.mint) + face(circle(48, 48, 29.5), C.mintL, 2.2)
    + `<g transform="rotate(38 48 48)">${fillInk(rrect(38, 27, 6.5, 43, 3), "#cdd5e0", 2.6)}${fillInk(rrect(51.5, 27, 6.5, 43, 3), "#cdd5e0", 2.6)}${fillInk(rrect(35.5, 22, 10, 12, 4), "#aab4c2", 2.6)}${fillInk(rrect(50.5, 22, 10, 12, 4), "#aab4c2", 2.6)}${fillInk(circle(48, 70, 6), C.gold, 2.6)}</g>`
    + line("M62 23l4-5M69 30l6-3M57 19l1-6", 2.6, C.red) + sparkle(31, 34, 4.4) + shine("M24 40q3-9 10-13", 2.6);

// 34 ていねいな おことわり係 — says no, with a bow (Panda: shook its head, and nobody's feelings were hurt); an umbrella, declined
D["polite-refuser"] = () =>
  plate(roundPoly([[48, 9], [84, 30], [78, 74], [48, 88], [18, 74], [12, 30]], 13), "#7f8bc0") + face(circle(48, 48, 29), C.sky, 2.2)
    + line("M48 47v18q0 6 6 6t6-6", 3.2) + fillInk("M25 48Q27 26 48 25Q69 26 71 48q-5.800-5-11.500 0-5.800-5-11.500 0-5.800-5-11.500 0-5.700-5-11.500 0Z", "#5f6b9e", 2.8) + line("M48 25v-4", 2.8)
    + `<g transform="rotate(-14 66 66)">${fillInk(rrect(52, 58, 28, 16, 6), C.cream, 2.6)}${eyes(61, 71, 65, 1.6)}${line("M63.600 69.400h4.800", 1.8)}</g>`
    + line("M20 44q-3 4 0 8M76 44q3 4 0 8", 2.6, C.white) + shine("M26 32q5-7 13-10", 2.6);

// 35 本物 見分け係 — tells the real one from the other (Piñata: a new look every week, stopped at its own door)
D["real-one-checker"] = () =>
  plate(rrect(11, 15, 74, 66, 18), "#5f6b9e") + face(rrect(18, 22, 60, 52, 12), "#dff3ec", 2.2)
    + fillInk(bun(34, 58, 11), C.cream, 2.6) + dots([[30.5, 56], [37.5, 56]], C.ink, 1.7) + line("M32 60q2 1.800 4 0", 1.7)
    + `<g opacity="0.45">${fillInk(bun(64, 58, 11), "#b8c4d8", 2.6)}</g>` + dots([[60.5, 56], [67.5, 56]], C.ink, 1.7) + line("M62 61h4", 1.7)
    + line("M44 47l11 12", 5) + fillInk(circle(36, 38, 13), "rgba(191,227,247,0.75)", 3) + line("M31 38l4 4 7-8", 3, "#3fae8c")
    + sparkle(66, 34, 4.6) + shine("M22 34q1-7 7-9", 2.6);

// 36 夜の トイレ つきそい係 — comes along at night (Donut: still in the corridor); a door ajar, a lamp, two of them
D["toilet-escort"] = () =>
  plate(scallop(48, 48, 37, 8, 1.06, -67.5), C.night) + face(circle(48, 48, 29.5), "#efe6ff", 2.2)
    + fillInk(rrect(50, 27, 22, 40, 3), "#c98b5a", 2.8) + fillInk("M50 27l-9 5v40l9-5z", "#ffe9a8", 2.6) + dots([[55, 48]], C.gold, 2)
    + fillInk(circle(61, 38, 4.6), C.cream, 2.2) + line("M61 35.500v5M58.500 38h5", 1.6)
    + fillInk(bun(32, 60, 10), C.pinkM, 2.6) + dots([[29, 58], [35, 58]], C.ink, 1.6) + line("M30.500 62q1.500 1.500 3 0", 1.6)
    + fillInk(rrect(20, 45, 9, 11, 3), C.gold, 2.4) + line("M21.500 45q3-6 6 0", 2.2)
    + sparkle(27, 34, 3.8) + shine("M23 40q3-9 10-12", 2.6);

for (const [id, draw] of Object.entries(D)) fs.writeFileSync(path.join(OUT, `${id}.svg`), svg(draw()));
console.log("wrote", Object.keys(D).length, "badges to", OUT);
