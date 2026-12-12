// node gen.mjs <outdir>
// Writes the 22 flea-market item drawings: every item its own little object, own silhouette, own size,
// standing on the ground (bottom ≈ y 90–92) — except the four worn things, which keep their framing.
import fs from "node:fs";
import path from "node:path";

// Draws the フリマ items: public/assets/shop/<id>.svg, each its own shape and size, standing on the floor (y ≈ 90).
// Usage: node scripts/make-shop-items.mjs [outdir]
const OUT = process.argv[2] ?? new URL("../public/assets/shop/", import.meta.url).pathname;
if (!OUT) throw new Error("usage: node gen.mjs <outdir>");
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- palette (the world's)
const C = {
  ink: "#5a3a2c",
  cream: "#fffdf8",
  white: "#ffffff",
  pink: "#ff8fa3",
  pinkL: "#ffd1e0",
  pinkM: "#ffb9c4",
  rose: "#f47f95",
  red: "#f0586a",
  yellow: "#ffe08a",
  gold: "#ffd34d",
  sun: "#fff3a8",
  mint: "#a9dfc4",
  green: "#8fd19e",
  leaf: "#7cc48a",
  blue: "#7fc4f0",
  blueL: "#b9d7ff",
  sky: "#e6f1ff",
  lav: "#d9c8f5",
  lavD: "#b9a6ea",
  peach: "#ffc9a6",
  tan: "#e9c48a",
  tanD: "#d9a86a",
  terra: "#e8966a",
  terraL: "#f4b48a",
  blush: "#f9b6c2",
};

const r1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => `${r1(p[0])} ${r1(p[1])}`;
const rad = (d) => (d * Math.PI) / 180;
const rot = ([x, y], [cx, cy], deg) => {
  const a = rad(deg), c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};

const wrap = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><g fill="none" stroke="${C.ink}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">\n${body.trim()}\n</g></svg>\n`;

/** A closed smooth curve through points (Catmull-Rom → cubic). */
function smooth(points, closed = true, k = 1 / 6) {
  const n = points.length;
  const P = (i) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pt(points[0])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2 = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d + (closed ? "Z" : "");
}

/** A five-point star. */
function star(cx, cy, R, r = R * 0.48, turn = 0) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = rad(-90 + turn + i * 36);
    const rr = i % 2 ? r : R;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return `M${pts.map(pt).join("L")}Z`;
}

/** The world's four-point sparkle (as in the scenes). */
const sparkle = (cx, cy, s, fill = C.sun, extra = 'stroke-width="2"') => {
  const q = s * 0.2;
  return `<path d="M${r1(cx)} ${r1(cy - s)}Q${r1(cx + q)} ${r1(cy - q)} ${r1(cx + s)} ${r1(cy)}Q${r1(cx + q)} ${r1(cy + q)} ${r1(cx)} ${r1(cy + s)}Q${r1(cx - q)} ${r1(cy + q)} ${r1(cx - s)} ${r1(cy)}Q${r1(cx - q)} ${r1(cy - q)} ${r1(cx)} ${r1(cy - s)}Z" fill="${fill}" ${extra}/>`;
};

/** A scalloped (fluffy) circle: arcs bulging outward between n points. */
function fluffy(cx, cy, r, n, bulge = 0.62, phase = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rad(phase + (i * 360) / n);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  const chord = 2 * r * Math.sin(Math.PI / n);
  const ar = r1(chord * bulge);
  let d = `M${pt(pts[0])}`;
  for (let i = 1; i <= n; i++) d += `A${ar} ${ar} 0 0 1 ${pt(pts[i % n])}`;
  return d + "Z";
}

/** A heart, point down, centred at (cx, cy), w wide. */
function heart(cx, cy, w, sy = 1) {
  const s = w / 20;
  const P = (x, y) => `${r1(cx + x * s)} ${r1(cy + y * s * sy)}`;
  return `M${P(0, 8)}C${P(-12, 0)} ${P(-10, -10)} ${P(-4, -9)}C${P(-1.6, -8.6)} ${P(0, -6.5)} ${P(0, -5)}C${P(0, -6.5)} ${P(1.6, -8.6)} ${P(4, -9)}C${P(10, -10)} ${P(12, 0)} ${P(0, 8)}Z`;
}

/** A thick ribbon-like line: outlined in ink, filled with colour. */
const tube = (d, w, color, extra = "") =>
  `<path d="${d}" stroke-width="${r1(w + 6.4)}"/><path d="${d}" stroke="${color}" stroke-width="${w}" ${extra}/>`;

const items = {};

// ================================================================ snacks (small)

/** A bite along the edge from P0 to P3: tooth scallops bulging into the food (n points inward). */
function biteEdge(P0, P3, n, depth, teeth = 3) {
  const pts = [];
  for (let i = 0; i <= teeth; i++) {
    const u = i / teeth, off = depth * 4 * u * (1 - u);
    pts.push([P0[0] + (P3[0] - P0[0]) * u + n[0] * off, P0[1] + (P3[1] - P0[1]) * u + n[1] * off]);
  }
  let d = "";
  for (let i = 1; i < pts.length; i++) {
    const ch = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const r = r1(ch * 0.56);
    d += `A${r} ${r} 0 0 0 ${pt(pts[i])}`;
  }
  return d;
}

// A rice ball with a bite out of its shoulder, white all the way through: no filling to be seen.
items["rice-ball"] = () => {
  // right edge (53,42)→(75,81)
  const E0 = [53, 42], E1 = [75, 81];
  const at = (t) => [E0[0] + (E1[0] - E0[0]) * t, E0[1] + (E1[1] - E0[1]) * t];
  const len = Math.hypot(E1[0] - E0[0], E1[1] - E0[1]);
  const n = [-(E1[1] - E0[1]) / len, (E1[0] - E0[0]) / len];
  const P0 = at(0.06), P3 = at(0.6);
  const body = `M43 42Q48 33 53 42L${pt(P0)}${biteEdge(P0, P3, n, 13, 3)}L75 81Q80.5 91 69 91H27Q15.5 91 21 81Z`;
  return wrap(`
<path d="${body}" fill="${C.cream}"/>
<path d="M27 80Q28.5 73 31.5 68" stroke="#efe6da" stroke-width="3"/>
<path d="M${pt(P0)}${biteEdge(P0, P3, n, 13, 3)}" transform="translate(${r1(n[0] * 3.2)} ${r1(n[1] * 3.2)})" stroke="${C.white}" stroke-width="2.6"/>
<g fill="#ece4d8" stroke="none">
<ellipse cx="40" cy="51" rx="1.4" ry="2.4" transform="rotate(-25 40 51)"/>
<ellipse cx="32" cy="65" rx="1.4" ry="2.4" transform="rotate(20 32 65)"/>
<ellipse cx="47" cy="59" rx="1.4" ry="2.4" transform="rotate(70 47 59)"/>
</g>
<path d="M34 91V72Q34 67 39 67H57Q62 67 62 72V91Z" fill="#3f4a3f"/>
<path d="M38.5 72.5V85" stroke="#6f7f6c" stroke-width="2.6"/>
`);
};

// A pudding with its cherry perfectly centred, still wobbling on its plate.
items["pudding"] = () =>
  wrap(`
<ellipse cx="48" cy="85" rx="33" ry="6" fill="${C.blueL}"/>
<path d="M24 84.5Q48 89 72 84.5" stroke="${C.white}" stroke-width="2.6"/>
<path d="M30.5 83.5L35 57Q48 52 61 57L65.5 83.5Q48 88.5 30.5 83.5Z" fill="${C.yellow}"/>
<path d="M35 57Q48 52 61 57L62.2 64.2Q59.8 69.5 57 65Q54 72 50.5 65.6Q47 70.5 43.5 65.6Q40 69 37 65Q35.5 66.5 33.8 64Z" fill="#c98a4b"/>
<path d="M39.5 60.5Q44 58.5 49 58.8" stroke="#e5ad74" stroke-width="2.4"/>
<path d="M37.4 71.5L36.2 78.5" stroke="${C.white}" stroke-width="3"/>
<path d="M48 41.5Q47.6 35 52.5 30.5" stroke-width="2.6"/>
<circle cx="48" cy="47.5" r="6.5" fill="${C.red}"/>
<path d="M45 45.4q1.2-1.6 3-1.6" stroke="${C.white}" stroke-width="2.2"/>
<path d="M24.5 62Q21 69 24.5 76M18.6 65Q16.8 69 18.6 73M71.5 62Q75 69 71.5 76M77.4 65Q79.2 69 77.4 73" stroke-width="2.6"/>
`);

// A daifuku cut in half: one whole strawberry inside, served on a little wooden board.
items["strawberry-daifuku"] = () =>
  wrap(`
<path d="M18 92V86M78 92V86" stroke-width="5"/>
<path d="M18 92V86M78 92V86" stroke="${C.tanD}" stroke-width="1.6"/>
<rect x="9" y="82.5" width="78" height="6" rx="2.4" fill="${C.tan}"/>
<path d="M53 82.5C49 71 56 59 69.5 59C83 59 90 71 86 82.5Z" fill="#ffdbe4"/>
<path d="M60 66Q63.5 62 68.5 61.4" stroke="${C.white}" stroke-width="3"/>
<g fill="${C.white}" stroke="none"><circle cx="76" cy="64" r="1.3"/><circle cx="81" cy="71" r="1.3"/><circle cx="72" cy="69" r="1.1"/><circle cx="64" cy="73" r="1.1"/></g>
<path d="M18.5 82.5C13.5 66 25.5 51 43 51C60.5 51 72.5 66 67.5 82.5Z" fill="#ffdbe4"/>
<path d="M22.5 80.5C19 68 29 55.5 43 55.5C57 55.5 67 68 63.5 80.5Z" fill="${C.cream}" stroke="none"/>
<path d="M26.5 79.5C24 69.5 32 60 43 60C54 60 62 69.5 59.5 79.5Z" fill="#c98f9b" stroke-width="2.6"/>
<path d="M43 61.5C51.5 62.5 57 69.5 57 74C57 77.4 51.5 78.2 43 78.2C34.5 78.2 29 77.4 29 74C29 69.5 34.5 62.5 43 61.5Z" fill="${C.red}" stroke-width="2.6"/>
<path d="M43 66.5C47.6 67.5 50.5 71 50.5 73.6C50.5 75.2 47.4 75.4 43 75.4C38.6 75.4 35.5 75.2 35.5 73.6C35.5 71 38.4 67.5 43 66.5Z" fill="${C.pinkM}" stroke="none"/>
<g fill="${C.cream}" stroke="none"><circle cx="33" cy="71.5" r="1"/><circle cx="53" cy="71.5" r="1"/><circle cx="38.5" cy="65.8" r="1"/><circle cx="47.5" cy="65.8" r="1"/><circle cx="32" cy="75.6" r="1"/><circle cx="54" cy="75.6" r="1"/></g>
${sparkle(78, 46, 5, C.gold)}
`);

// Exactly 12 chocolate chips (counted twice), standing up proud, a few crumbs at its foot.
items["cookie"] = () => {
  const cx = 44, cy = 64, rx = 25, ry = 26.5;
  const face = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const k = 1 + 0.03 * Math.sin(a * 6 + 0.4) + 0.014 * Math.cos(a * 11);
    face.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
  }
  const chips = [
    [-0.5, -0.55], [0.1, -0.72], [0.6, -0.42], [-0.8, -0.05], [-0.2, -0.2], [0.35, -0.12],
    [0.8, 0.18], [-0.55, 0.44], [0.04, 0.3], [0.52, 0.52], [-0.18, 0.78], [-0.92, 0.42],
  ].map(([u, v]) => [cx + u * rx * 0.8, cy + v * ry * 0.8]);
  const chip = ([x, y], i) => {
    const t = [1.25, 1.1, 1.35][i % 3];
    return `<path d="M${r1(x)} ${r1(y - 3 * t)}Q${r1(x + 3.4 * t)} ${r1(y + 0.6 * t)} ${r1(x + 2.4 * t)} ${r1(y + 1.8 * t)}Q${r1(x)} ${r1(y + 2.9 * t)} ${r1(x - 2.4 * t)} ${r1(y + 1.8 * t)}Q${r1(x - 3.4 * t)} ${r1(y + 0.6 * t)} ${r1(x)} ${r1(y - 3 * t)}Z"/>`;
  };
  return wrap(`
<path d="M${cx} ${cy - ry}H${cx + 7}A${rx} ${ry} 0 0 1 ${cx + 7} ${cy + ry}H${cx}Z" fill="#d49a52"/>
<path d="${smooth(face)}" fill="#f2c27b"/>
<path d="M27 56Q30 46 39 41.5" stroke="#ffe2b0" stroke-width="3.2"/>
<g fill="#6b4433" stroke="none">${chips.map(chip).join("")}</g>
<path d="${fluffy(76, 88.6, 2.6, 5, 0.7, 10)}" fill="#f2c27b" stroke-width="2.2"/>
<path d="${fluffy(83.5, 89.6, 1.7, 5, 0.7, 40)}" fill="#f2c27b" stroke-width="2"/>
<path d="${fluffy(15, 89.2, 2.1, 5, 0.7, 0)}" fill="#f2c27b" stroke-width="2.2"/>
`);
};

// A slice of the melon grown to eat on the beach (see the little parasol), kept frosty in the freezer aisle.
items["melon-slice"] = () => {
  const g = `
<path d="M12 56H84A36 34 0 0 1 12 56Z" fill="${C.leaf}"/>
<path d="M82 60A34 31 0 0 1 14 60" stroke="#a9dc8c" stroke-width="2.4"/>
<path d="M18 56H78A30 28 0 0 1 18 56Z" fill="#d6f2b6" stroke="none"/>
<path d="M78 56A30 28 0 0 1 18 56" stroke-width="2.6"/>
<path d="M22 56H74Q48 75 22 56Z" fill="#f4f8d2" stroke="none"/>
<g fill="#c9b878" stroke="none">
<ellipse cx="32" cy="61" rx="1.3" ry="2.2" transform="rotate(-40 32 61)"/><ellipse cx="40" cy="64" rx="1.3" ry="2.2" transform="rotate(-20 40 64)"/>
<ellipse cx="48" cy="65" rx="1.3" ry="2.2"/><ellipse cx="56" cy="64" rx="1.3" ry="2.2" transform="rotate(20 56 64)"/><ellipse cx="64" cy="61" rx="1.3" ry="2.2" transform="rotate(40 64 61)"/>
</g>
<path d="M12 56H84"/>
<path d="M24 74Q30 81 38 84" stroke="${C.white}" stroke-width="3"/>
<g fill="${C.white}" stroke="none"><circle cx="20" cy="59.5" r="1.3"/><circle cx="76" cy="59.5" r="1.3"/><circle cx="27" cy="58.5" r="1"/><circle cx="69" cy="58.5" r="1"/></g>
`;
  const parasol = `
<path d="M0 -9V27" stroke-width="2.6"/>
<path d="M0 -9V27" stroke="${C.tan}" stroke-width="1"/>
<path d="M-12 1A12 10 0 0 1 12 1Q6 -2 0 1Q-6 -2 -12 1Z" fill="${C.pink}" stroke-width="2.6"/>
<path d="M0 -9Q-3 -4 -6 -.6M0 -9Q3 -4 6 -.6" stroke="${C.cream}" stroke-width="2.2"/>
<circle cx="0" cy="-10.5" r="1.8" fill="${C.yellow}" stroke-width="1.8"/>`;
  const flake = (x, y, s) =>
    `<path d="M${x} ${y - s}V${y + s}M${r1(x - s * 0.87)} ${r1(y - s / 2)}L${r1(x + s * 0.87)} ${r1(y + s / 2)}M${r1(x - s * 0.87)} ${r1(y + s / 2)}L${r1(x + s * 0.87)} ${r1(y - s / 2)}" stroke="${C.blue}" stroke-width="2.2"/>`;
  return wrap(`
<g transform="rotate(-6 48 74) translate(0 .5)">${g}
<g transform="translate(66 34) rotate(16)">${parasol}</g>
</g>
${flake(22, 42, 4.6)}
${flake(36, 34, 3.4)}
`);
};

// ================================================================ toys

// One star caught in the net, wearing its little tag; it arrived a day late.
items["star-net"] = () => {
  const bag = "M31 30C29 54 46 82 66 78C80 75 76 50 70 28Z";
  const mesh = [];
  for (let i = -60; i <= 120; i += 7) mesh.push(`M${i} 0L${i + 96} 96`);
  for (let i = -20; i <= 160; i += 7) mesh.push(`M${i} 0L${i - 96} 96`);
  return wrap(`
<defs><clipPath id="bag"><path d="${bag}"/></clipPath></defs>
${tube("M34 91L47 44", 3.6, C.tan)}
<path d="${bag}" fill="${C.cream}" stroke="none"/>
<g clip-path="url(#bag)"><path d="${mesh.join("")}" stroke-width="1.9" opacity=".34"/></g>
<g transform="rotate(14 57 59)">
<path d="${star(57, 59, 13.5)}" fill="${C.yellow}" stroke-width="2.8"/>
<path d="M51 56.5q1-2.8 3.2-3.6" stroke="${C.white}" stroke-width="2.4"/>
</g>
<path d="M45 52L63 70M49 74L69 54" stroke-width="1.9" opacity=".3"/>
<path d="M66 66.5Q67.5 68.5 67.5 71" stroke-width="2"/>
<path d="M62.5 74.5L67.5 70.5L72.5 74.5V82.5Q72.5 84 71 84H64Q62.5 84 62.5 82.5Z" fill="${C.pinkM}" stroke-width="2.4"/>
<circle cx="67.5" cy="74.6" r="1.2" fill="${C.ink}" stroke="none"/>
<path d="${bag.slice(0, -1)}"/>
<ellipse cx="50.5" cy="29" rx="20.5" ry="9.5" transform="rotate(-4 50.5 29)" stroke-width="7.4"/>
<ellipse cx="50.5" cy="29" rx="20.5" ry="9.5" transform="rotate(-4 50.5 29)" stroke="${C.lavD}" stroke-width="3"/>
${sparkle(80, 30, 5)}
${sparkle(23, 48, 3.6)}
`);
};

// Dug up from under the X on the map: a three-colour ball, a little sand still on it.
items["beach-ball"] = () => {
  const cx = 48, cy = 56, R = 29;
  const P = [38, 41];
  const cols = [C.pink, C.cream, C.yellow, C.cream, C.blue, C.cream];
  const far = (deg) => [P[0] + 90 * Math.cos(rad(deg)), P[1] + 90 * Math.sin(rad(deg))];
  const ctl = (deg) => [P[0] + 40 * Math.cos(rad(deg + 22)), P[1] + 40 * Math.sin(rad(deg + 22))];
  const wedges = cols.map((col, i) => {
    const a0 = -10 + i * 60, a1 = a0 + 60;
    return `<path d="M${pt(P)}Q${pt(ctl(a0))} ${pt(far(a0))}L${pt(far(a1))}Q${pt(ctl(a1))} ${pt(P)}Z" fill="${col}" stroke="none"/>`;
  });
  const seams = cols.map((_, i) => {
    const a0 = -10 + i * 60;
    return `M${pt(P)}Q${pt(ctl(a0))} ${pt(far(a0))}`;
  });
  return wrap(`
<defs><clipPath id="ball"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
<g clip-path="url(#ball)">${wedges.join("")}<path d="${seams.join("")}" stroke-width="2.4"/></g>
<circle cx="${P[0]}" cy="${P[1]}" r="5.5" fill="${C.cream}" stroke-width="2.6"/>
<circle cx="${cx}" cy="${cy}" r="${R}"/>
<path d="M62 33q7 4 9.5 11" stroke="${C.white}" stroke-width="3.6"/>
<g fill="#d9bf8a" stroke="none"><circle cx="60" cy="74" r="1.2"/><circle cx="66" cy="70" r="1"/><circle cx="55" cy="79" r="1"/><circle cx="34" cy="78" r="1.2"/></g>
<path d="M7 91C13 81.5 30 79 48 80.5C66 79 83 81.5 89 91Z" fill="#f2dfb2"/>
<g fill="#d9bf8a" stroke="none"><circle cx="20" cy="87" r="1.2"/><circle cx="30" cy="84" r="1.1"/><circle cx="44" cy="87" r="1.2"/><circle cx="58" cy="85" r="1"/></g>
<path d="M70 83l7 5.4M77 83l-7 5.4" stroke="${C.red}" stroke-width="3"/>
`);
};

// A sunrise kite, with a long tail that waves on its way down.
items["kite"] = () => {
  const c = [53, 28], deg = -14;
  const T = rot([53, 3.5], c, deg), Rt = rot([75, 22], c, deg), B = rot([53, 55], c, deg), L = rot([31, 22], c, deg);
  const X = rot([53, 22], c, deg);
  const sunC = X;
  const sky = `M${pt(T)}L${pt(Rt)}L${pt(L)}Z`;
  const ground = `M${pt(L)}L${pt(Rt)}L${pt(B)}Z`;
  const kite = `M${pt(T)}L${pt(Rt)}L${pt(B)}L${pt(L)}Z`;
  const sa = rot([43.5, 22], c, deg), sb = rot([62.5, 22], c, deg);
  const rays = [-150, -120, -90, -60, -30].map((a) => {
    const d = [Math.cos(rad(a + deg)), Math.sin(rad(a + deg))];
    return `M${pt([sunC[0] + d[0] * 12.5, sunC[1] + d[1] * 12.5])}L${pt([sunC[0] + d[0] * 16.5, sunC[1] + d[1] * 16.5])}`;
  }).join("");
  const tail = smooth([B, [50, 63], [55, 72], [43, 80], [30, 85], [20, 89.5]], false);
  const bow = (x, y, a, col) => `<g transform="translate(${x} ${y}) rotate(${a})">
<path d="M0 0C-2.6 -5 -8.6 -5.4 -8.6 0C-8.6 5.4 -2.6 5 0 0ZM0 0C2.6 -5 8.6 -5.4 8.6 0C8.6 5.4 2.6 5 0 0Z" fill="${col}" stroke-width="2.4"/>
<circle r="2.1" fill="${col}" stroke-width="2"/></g>`;
  return wrap(`
<defs><clipPath id="kite"><path d="${kite}"/></clipPath></defs>
<path d="${sky}" fill="${C.blueL}" stroke="none"/>
<path d="${ground}" fill="${C.peach}" stroke="none"/>
<g clip-path="url(#kite)">
<path d="M${pt(sa)}A9.5 9.5 0 0 1 ${pt(sb)}Z" fill="${C.gold}" stroke-width="2.6"/>
<path d="${rays}" stroke="${C.gold}" stroke-width="3"/>
<path d="M${pt(rot([30, 32], c, deg))}L${pt(rot([76, 32], c, deg))}" stroke="${C.pink}" stroke-width="5"/>
<path d="M${pt(rot([36, 42], c, deg))}L${pt(rot([70, 42], c, deg))}" stroke="${C.pink}" stroke-width="4"/>
</g>
<path d="M${pt(T)}L${pt(B)}M${pt(L)}L${pt(Rt)}" stroke-width="2.4"/>
<path d="${kite}"/>
<path d="${tail}" stroke-width="2.6"/>
${bow(51.5, 65.5, 20, C.pink)}
${bow(49, 76.5, -30, C.yellow)}
${bow(31, 84.8, 15, C.blue)}
<path d="M${pt(rot([37, 19], c, deg))}l4-4.4" stroke="${C.white}" stroke-width="3"/>
`);
};

// A top spinning on its one leg.
items["spinning-top"] = () => {
  const body = `
<ellipse cx="0" cy="31" rx="15" ry="2.6" fill="${C.ink}" opacity=".14" stroke="none" transform="rotate(-8)"/>
<path d="M-4.5 -18V-31Q0 -35 4.5 -31V-18" fill="${C.tan}"/>
<path d="M-29 0C-29 -11 -16 -19 0 -19C16 -19 29 -11 29 0C29 8 12 21 0 30C-12 21 -29 8 -29 0Z" fill="${C.mint}"/>
<path d="M-29 0C-29 -11 -16 -19 0 -19C16 -19 29 -11 29 0C18 8 -18 8 -29 0Z" fill="${C.pink}"/>
<path d="M-23 -8.5C-12 -4 12 -4 23 -8.5" stroke="${C.cream}" stroke-width="4"/>
<path d="M-14 -15C-6 -13 6 -13 14 -15" stroke="${C.pinkL}" stroke-width="3"/>
<path d="M-17 11C-6 15 6 15 17 11" stroke="${C.cream}" stroke-width="3.4"/>
<path d="M-29 0C-18 8 18 8 29 0" />
<path d="M-21 -11q4-4 9-5" stroke="${C.white}" stroke-width="3"/>
`;
  return wrap(`
<g transform="translate(48 59) rotate(8)">${body}</g>
<path d="M12 50Q8 60 13 70M6 54Q4 60 6.5 66M84 46Q88 56 84 66M90 50Q92 56 90 62" stroke-width="2.6"/>
`);
};

// Square stones, and a triangle on top: everybody looked up.
items["blocks"] = () => {
  const s = 26, dx = 7, dy = -6;
  const cube = (x, y, front, top, side) => `
<path d="M${x} ${y}l${dx} ${dy}h${s}l${-dx} ${-dy}Z" fill="${top}"/>
<path d="M${x + s} ${y}l${dx} ${dy}v${s}l${-dx} ${-dy}Z" fill="${side}"/>
<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="2" fill="${front}"/>
<path d="M${x + 4.5} ${y + 9}v-4.5h4.5" stroke="${C.white}" stroke-width="2.8"/>`;
  const bx = 18.5, by = 65;
  const mx = bx + 13, my = by - s;
  const apex = [mx + s / 2 + dx / 2, my - 27];
  return wrap(`
<ellipse cx="51" cy="91" rx="35" ry="2.4" fill="${C.ink}" opacity=".14" stroke="none"/>
${cube(bx, by, C.pink, "#ffc4cf", "#ec7d92")}
${cube(bx + s, by, C.blue, "#c2e4fa", "#62acdc")}
${cube(mx, my, C.mint, "#d3f0e2", "#86c9a9")}
<path d="M${mx + s} ${my}l${dx} ${dy}L${pt(apex)}Z" fill="#f2c043"/>
<path d="M${mx} ${my}h${s}L${pt(apex)}Z" fill="${C.yellow}"/>
<path d="M${mx + 6} ${my - 4}l4-7" stroke="${C.white}" stroke-width="2.8"/>
${sparkle(apex[0] - 15, apex[1] + 3, 4.4)}
${sparkle(apex[0] + 15, apex[1] - 1, 3.4)}
`);
};

// The lullaby remix: lid open, a little heart turning inside; wind the handle, and it stops at eight.
items["music-box"] = () => {
  const hx = 44, hy = 75.5;
  const hour = [hx - 0.866 * 5, hy + 0.5 * 5];
  return wrap(`
<circle cx="25" cy="88.4" r="2.8" fill="${C.tan}" stroke-width="2.4"/>
<circle cx="67" cy="88.4" r="2.8" fill="${C.tan}" stroke-width="2.4"/>
<path d="M23 57H79L82 33H26Z" fill="${C.pinkM}"/>
<path d="M29.5 53.5H75.5L77.6 36.5H31.6Z" fill="${C.sky}" stroke-width="2.4"/>
<path d="M36 50Q38 43 44 39.5M41 50.5l2.6-3" stroke="${C.white}" stroke-width="2.6"/>
<path d="M18 63H74L79 57H23Z" fill="${C.lavD}"/>
<path d="M48.5 60.5V53" stroke-width="2.2"/>
<path d="${heart(48.5, 50.5, 9)}" fill="${C.pink}" stroke-width="2.4"/>
<path d="M41 50q-2 2 0 4.4M56 50q2 2 0 4.4" stroke-width="2"/>
<path d="M74 63L79 57V82L74 88Z" fill="#f29aab"/>
<rect x="18" y="63" width="56" height="25" rx="3" fill="${C.pinkM}"/>
<path d="M22.5 68V83" stroke="#ffe1e7" stroke-width="2.6"/>
<circle cx="${hx}" cy="${hy}" r="8.6" fill="${C.cream}" stroke-width="2.8"/>
<g fill="${C.ink}" stroke="none"><circle cx="${hx}" cy="${hy - 5.8}" r="1"/><circle cx="${hx + 5.8}" cy="${hy}" r="1"/><circle cx="${hx}" cy="${hy + 5.8}" r="1"/><circle cx="${hx - 5.8}" cy="${hy}" r="1"/></g>
<path d="M${hx} ${hy}V${hy - 5.8}M${hx} ${hy}L${pt(hour)}" stroke-width="2.4"/>
<path d="M77 73H84.5L88 65" stroke-width="5.6"/>
<path d="M77 73H84.5L88 65" stroke="${C.tan}" stroke-width="2"/>
<circle cx="88" cy="64" r="3.4" fill="${C.gold}" stroke-width="2.4"/>
<g transform="translate(13 22) rotate(-10)">
<ellipse cx="0" cy="10" rx="4.2" ry="3.2" fill="${C.ink}" stroke="none"/>
<path d="M3.4 9V-3Q8 -1 9 4" stroke-width="2.6"/>
</g>
${sparkle(90, 42, 3.4)}
`);
};

// ================================================================ wear (framed for the pet, as before)

// A formal woolly hat: it passed the ice restaurant's dress code (see the bow tie).
items["woolly-hat"] = () =>
  wrap(`
<path d="M14 67C13 39 28 22 48 22C68 22 83 39 82 67Z" fill="#9fb6e8"/>
<path d="M31 65Q27 46 38 30M48 65V24M65 65Q69 46 58 30" stroke="#c9d8f7" stroke-width="3.4"/>
<path d="M22 52Q24 39 32 32" stroke="${C.white}" stroke-width="3"/>
<rect x="8" y="62.5" width="80" height="20.5" rx="10.2" fill="${C.cream}"/>
<path d="M18 67.5v11M26 67.5v11M34 67.5v11M62 67.5v11M70 67.5v11M78 67.5v11" stroke="#c9d8f7" stroke-width="3"/>
<path d="M48 72.8l-10-6.3v12.6zM48 72.8l10-6.3v12.6z" fill="${C.red}" stroke-width="2.8"/>
<rect x="44.6" y="69.4" width="6.8" height="6.8" rx="2.4" fill="${C.red}" stroke-width="2.6"/>
<path d="${fluffy(48, 13, 9.2, 9, 0.62, -90)}" fill="${C.cream}"/>
<path d="M44 9.5q2-2.2 4.6-2.4" stroke="#e6edf9" stroke-width="2.4"/>
`);

// Three seasons of knitting: a very long red scarf, its tail trailing all along the floor to the fringe.
items["red-scarf"] = () => {
  const loop = "M14 26Q48 44 82 26";
  const W = 10.5;
  const tail = "M64.5 38C65 54 72 66 64 76C57 84.5 46 84 36 85.5C28 86.7 20 85.8 13 85.8";
  return wrap(`
<path d="${tail}" stroke-width="${W + 6.4}" stroke-linecap="butt"/>
<path d="${tail}" stroke="${C.red}" stroke-width="${W}" stroke-linecap="butt"/>
<path d="M67.6 52Q68.6 60 66 67M48 82.6Q42 83 36 84" stroke="#ff9aa8" stroke-width="2.4"/>
<path d="M18.5 80.8V90.8M23.5 80.8V90.8" stroke="${C.cream}" stroke-width="2.8" stroke-linecap="butt"/>
<path d="M12 81.5H6.5M12 85.8H5.5M12 90H6.5" stroke-width="2.8"/>
${tube(loop, 17, C.red)}
<path d="M28 23.5V39M38 27V42.5" stroke="${C.cream}" stroke-width="3.4" stroke-linecap="butt"/>
<path d="M18 23Q28 28.5 40 31" stroke="#ff9aa8" stroke-width="2.6"/>
<rect x="56" y="26" width="17" height="16" rx="6" fill="${C.red}"/>
<path d="M60 30.5h9" stroke="#ff9aa8" stroke-width="3"/>
`);
};

// The pink ribbon from the television show: the second one is all gone.
items["ribbon"] = () => {
  const dots = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r || 2.6}"/>`).join("");
  return wrap(`
<path d="M43 53L29 81.5L36.5 79L39.5 86.5L50.5 57Z" fill="${C.pink}"/>
<path d="M53 53L67 81.5L59.5 79L56.5 86.5L45.5 57Z" fill="${C.pink}"/>
<path d="M45 46C33 24 9 22 9 41C9 59 31 63 45 50Z" fill="${C.pink}"/>
<path d="M51 46C63 24 87 22 87 41C87 59 65 63 51 50Z" fill="${C.pink}"/>
<path d="M40 44C33 39 25 38 20 41M56 44C63 39 71 38 76 41" stroke="${C.rose}" stroke-width="2.8"/>
<g fill="${C.white}" stroke="none">${dots([[22, 33], [16, 47], [29, 52], [33, 31, 2.2], [74, 33], [80, 47], [67, 52], [63, 31, 2.2], [39, 70], [34, 78, 2.2], [57, 70], [62, 78, 2.2]])}</g>
<rect x="39" y="37" width="18" height="21" rx="7" fill="${C.pinkM}"/>
<path d="M43 42q2-2.4 5-2.4" stroke="${C.white}" stroke-width="2.6"/>
`);
};

// The owl's round reading glasses from the night library.
items["round-glasses"] = () => {
  const lens = (cx) => `
<circle cx="${cx}" cy="48" r="18.4" fill="${C.sky}" fill-opacity=".6" stroke-width="9.6"/>
<circle cx="${cx}" cy="48" r="18.4" stroke="#e7ae66" stroke-width="3.8"/>
<path d="M${cx - 9} ${48 - 3}q2-6 8-7.6M${cx + 6} ${48 + 8}l4-4" stroke="${C.white}" stroke-width="3.2"/>`;
  return wrap(`
<path d="M7 43L3 33M89 43L93 33" stroke-width="7"/>
<path d="M7 43L3 33M89 43L93 33" stroke="#e7ae66" stroke-width="2"/>
<path d="M43 44Q48 38 53 44" stroke-width="7"/>
<path d="M43 44Q48 38 53 44" stroke="#e7ae66" stroke-width="2"/>
${lens(26)}
${lens(70)}
<g fill="${C.ink}" stroke="none"><circle cx="9.5" cy="40" r="1.3"/><circle cx="86.5" cy="40" r="1.3"/></g>
`);
};

// ================================================================ decor

// A spare moon for the bedside, napping on its hook.
items["moon-lamp"] = () => {
  // crescent: outer circle O1 r1 minus inner circle O2 r2
  const O1 = [56, 52], R1 = 19, O2 = [65, 45], R2 = 16;
  const dx = O2[0] - O1[0], dy = O2[1] - O1[1], d = Math.hypot(dx, dy);
  const a = (R1 * R1 - R2 * R2 + d * d) / (2 * d), h = Math.sqrt(R1 * R1 - a * a);
  const m = [O1[0] + (a * dx) / d, O1[1] + (a * dy) / d];
  const I1 = [m[0] + (h * dy) / d, m[1] - (h * dx) / d];
  const I2 = [m[0] - (h * dy) / d, m[1] + (h * dx) / d];
  const [top, bot] = I1[1] < I2[1] ? [I1, I2] : [I2, I1];
  const moon = `M${pt(top)}A${R1} ${R1} 0 1 0 ${pt(bot)}A${R2} ${R2} 0 0 1 ${pt(top)}Z`;
  const hookX = r1(top[0]);
  const z = (x, y, s) => `M${x} ${y}h${s}l${-s} ${s}h${s}`;
  return wrap(`
<g transform="translate(-4 0)">
<path d="M22 91C22 83.5 28 81 37 81C46 81 52 83.5 52 91Z" fill="${C.lav}"/>
<path d="M27 86Q29 83.6 33 83" stroke="${C.white}" stroke-width="2.6"/>
${tube(`M37 81V20Q37 9 48 9Q${hookX} 9 ${hookX} 18`, 2.6, C.tan)}
<path d="M${hookX} 18V${r1(top[1])}" stroke-width="2.4"/>
<circle cx="${O1[0]}" cy="${O1[1]}" r="25" fill="${C.sun}" opacity=".7" stroke="none"/>
<path d="${moon}" fill="${C.yellow}"/>
<path d="M${O1[0] - 13} ${O1[1] - 6}Q${O1[0] - 13} ${O1[1] - 12} ${O1[0] - 8} ${O1[1] - 15}" stroke="${C.white}" stroke-width="2.8"/>
<path d="M44.5 55.5q2.6 2.4 5.2 0" stroke-width="2.4"/>
<ellipse cx="46" cy="61" rx="3.4" ry="2" fill="${C.blush}" stroke="none"/>
<path d="M51.5 63.5q1.6 1.4 3.2 0" stroke-width="2.2"/>
<path d="${z(78, 52, 5)}${z(85, 42, 4)}" stroke-width="2.4"/>
</g>
`);
};

// The cactus's cousin, the one that does not prick: free hugs.
items["potted-plant"] = () =>
  wrap(`
<path d="M26.5 46C21 44 17 37 20 32C23 28 29 31 31 38" fill="${C.green}"/>
<path d="M69.5 42C75 40 79 33 76 28C73 24 67 27 65 34" fill="${C.green}"/>
<path d="M48 20C62 20 68 33 68 47C68 60 61 68 48 68C35 68 28 60 28 47C28 33 34 20 48 20Z" fill="${C.green}"/>
<path d="M38 26Q34 40 37 64M58 26Q62 40 59 64" stroke="#bfeac8" stroke-width="3"/>
<path d="M33 36Q35 28 41 24.5" stroke="${C.white}" stroke-width="3"/>
<path d="M40.5 44.5q2.4-2.8 4.8 0M50.7 44.5q2.4-2.8 4.8 0" stroke-width="2.4"/>
<ellipse cx="38.5" cy="50" rx="3.6" ry="2.2" fill="${C.blush}" stroke="none"/>
<ellipse cx="57.5" cy="50" rx="3.6" ry="2.2" fill="${C.blush}" stroke="none"/>
<path d="M46 50.5q2 1.8 4 0" stroke-width="2.2"/>
<path d="${fluffy(48, 15, 5.6, 5, 0.75, -90)}" fill="${C.pink}" stroke-width="2.6"/>
<circle cx="48" cy="15" r="2.2" fill="${C.yellow}" stroke="none"/>
<path d="M30 68H66L62 90H34Z" fill="${C.terra}"/>
<rect x="26.5" y="63" width="43" height="9" rx="3.5" fill="${C.terraL}"/>
<path d="${heart(48, 80.5, 10.5)}" fill="${C.pinkL}" stroke-width="2.4"/>
`);

// The rug with the heart in the middle, where the koala slept 22 hours: thick, soft, tasselled.
items["small-rug"] = () => {
  const tassel = (x, y, dx) => tube(`M${x} ${y}h${dx}`, 2.4, C.cream);
  const left = [[18.6, 70.6], [16.4, 75.4], [14.2, 80.2], [12, 85]].map(([x, y]) => tassel(x - 1.2, y, -4.2)).join("");
  const right = [[77.4, 70.6], [79.6, 75.4], [81.8, 80.2], [84, 85]].map(([x, y]) => tassel(x + 1.2, y, 4.2)).join("");
  return wrap(`
<ellipse cx="48" cy="90.2" rx="40" ry="2" fill="${C.ink}" opacity=".12" stroke="none"/>
${left}${right}
<path d="M10 87.5V90.5H86V87.5" fill="#86c7a6"/>
<path d="M21.5 66.5H74.5Q77.5 66.5 78.4 69.1L86.6 84.5Q87.8 88 84 88H12Q8.2 88 9.4 84.5L17.6 69.1Q18.5 66.5 21.5 66.5Z" fill="${C.mint}"/>
<path d="M24.5 70.5H71.5L79.5 84H16.5Z" stroke="${C.cream}" stroke-width="2.6" stroke-dasharray="5 3.6"/>
<path d="${heart(48, 78, 17, 0.6)}" fill="${C.pink}" stroke-width="2.8"/>
<path d="M42.4 75q1.4-1.4 3.4-1.4" stroke="${C.white}" stroke-width="2"/>
`);
};

// The never-late clock with the green rim, pendulum swinging.
items["wall-clock"] = () => {
  const c = [48, 36], R = 25;
  const ticks = [0, 90, 180, 270].map((a) => {
    const p = [c[0] + 18 * Math.sin(rad(a)), c[1] - 18 * Math.cos(rad(a))];
    return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="1.8"/>`;
  }).join("");
  const small = [30, 60, 120, 150, 210, 240, 300, 330].map((a) => {
    const p = [c[0] + 18 * Math.sin(rad(a)), c[1] - 18 * Math.cos(rad(a))];
    return `<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="1"/>`;
  }).join("");
  const bob = rot([48, 80], [48, 50], -12);
  return wrap(`
${tube(`M48 50L${pt(bob)}`, 2.4, C.gold)}
<circle cx="${r1(bob[0])}" cy="${r1(bob[1])}" r="8" fill="${C.gold}"/>
<path d="M${r1(bob[0] - 4)} ${r1(bob[1] - 2)}q1-3 4-3.6" stroke="${C.white}" stroke-width="2.4"/>
<path d="M${r1(bob[0] + 12)} ${r1(bob[1] - 9)}q4 5 2 11M${r1(bob[0] + 17)} ${r1(bob[1] - 7)}q2.4 3.4 1 7" stroke-width="2.4"/>
<circle cx="${c[0]}" cy="${c[1]}" r="${R}" fill="${C.cream}" stroke-width="12"/>
<circle cx="${c[0]}" cy="${c[1]}" r="${R}" stroke="${C.leaf}" stroke-width="5.6"/>
<path d="M30 23Q34 17 40 15.2" stroke="#c6ebc9" stroke-width="2.4"/>
<g fill="${C.ink}" stroke="none">${ticks}${small}</g>
<path d="M48 36V24M48 36H57" stroke-width="3.2"/>
<circle cx="48" cy="36" r="2.6" fill="${C.red}" stroke-width="2"/>
`);
};

// A picture painted in yellow, and only yellow, after the rain: hung a little crooked.
items["star-picture"] = () =>
  wrap(`
<path d="M48 9L24 34M48 9L72 34" stroke-width="2.4"/>
<circle cx="48" cy="8.5" r="3" fill="${C.tan}" stroke-width="2.4"/>
<g transform="rotate(-5 48 60)">
<rect x="17" y="31" width="62" height="58" rx="5" fill="${C.tan}"/>
<rect x="25.5" y="39.5" width="45" height="41" rx="2" fill="${C.cream}" stroke-width="2.8"/>
<path d="M31 46l3 2M64 45l-2.6 2.4M30.5 72l3.4-1.2M65 73.5l-3.2-1.6M48 42.5v2.6" stroke="${C.gold}" stroke-width="2.8"/>
<path d="${star(48, 59.5, 14.5, 7)}" fill="${C.gold}"/>
<path d="M42.5 53q1-2.8 3.4-3.8" stroke="${C.white}" stroke-width="2.4"/>
<g fill="${C.cream}" stroke="none"><circle cx="21" cy="35" r="1.6"/><circle cx="75" cy="35" r="1.6"/><circle cx="21" cy="85" r="1.6"/><circle cx="75" cy="85" r="1.6"/></g>
<circle cx="66" cy="84.8" r="2" fill="#a8744c" stroke="none"/>
</g>
`);

// ================================================================ books

// Rocket's picture book of stars: the countdown on the cover is stuck at 3.
items["star-book"] = () => {
  const three = "M53 51.5Q55 46 61 46Q67 46 67 51.5Q67 56 61.5 56.6Q68 57.2 68 62.6Q68 69 61 69Q54.5 69 52.5 63.5";
  return wrap(`
<path d="M66 87.5v4.5l3-2.2 3 2.2v-4.5" fill="${C.red}" stroke-width="2.4"/>
<rect x="16" y="37" width="68" height="52" rx="4" fill="#7782c9"/>
<path d="M78 37.6H80Q82 37.6 82 39.6V85.4Q82 87.4 80 87.4H18" stroke="none" fill="${C.cream}"/>
<path d="M80.6 40V85.8H22" stroke="#e6d9c4" stroke-width="2"/>
<rect x="12" y="34" width="68" height="52" rx="4" fill="#8f9ae0"/>
<path d="M21 34V86" stroke-width="2.6"/>
<g fill="${C.sun}" stroke="none"><circle cx="30" cy="42" r="1.6"/><circle cx="74" cy="40.5" r="1.4"/><circle cx="46" cy="79" r="1.4"/><circle cx="73" cy="79" r="1.6"/></g>
${sparkle(46, 43, 3.8)}
<g transform="translate(34 62) rotate(18)">
<path d="M0 -15Q8 -6 6 9H-6Q-8 -6 0 -15Z" fill="${C.cream}" stroke-width="2.6"/>
<circle cx="0" cy="-3" r="2.8" fill="${C.blue}" stroke-width="2"/>
<path d="M-6 3l-5 6.6 5-1.4M6 3l5 6.6-5-1.4" fill="${C.red}" stroke-width="2.2"/>
<path d="M-3 11q3 8 6 0z" fill="${C.gold}" stroke-width="2"/>
</g>
<path d="${three}" stroke-width="9"/>
<path d="${three}" stroke="${C.yellow}" stroke-width="4"/>
<g fill="${C.yellow}" stroke-width="2"><circle cx="56" cy="78" r="2"/><circle cx="62" cy="78" r="2"/><circle cx="68" cy="78" r="2"/></g>
`);
};

// The lighthouse's very thick book of all the ships: a ship, and a whale's spout far out.
items["sea-book"] = () => {
  // front cover x 13..57, y 14..91; the pages recede to the upper right (24 deep)
  const ex = 24, ey = -9;
  const pages = [];
  for (let i = 1; i <= 6; i++) {
    const f = i / 7.2;
    pages.push(`M${r1(57.5 + ex * f)} ${r1(16 + ey * f)}V${r1(88 + ey * f)}`);
  }
  const tops = [];
  for (let i = 1; i <= 2; i++) {
    const f = i / 3;
    tops.push(`M${r1(16 + ex * f)} ${r1(14 + ey * f)}H${r1(57 + ex * f)}`);
  }
  return wrap(`
<path d="M57 14L${57 + ex} ${14 + ey}V${88 + ey}Q${57 + ex} ${91 + ey} ${55 + ex} ${91.5 + ey}L57 91Z" fill="${C.cream}"/>
<path d="M13 14L${13 + ex} ${14 + ey}H${57 + ex}L57 14Z" fill="${C.cream}"/>
<path d="${pages.join("")}${tops.join("")}" stroke="#d8c3a8" stroke-width="2"/>
<path d="M${13 + ex} ${14 + ey}H${57 + ex}V${88 + ey}" stroke="#5f9fd0" stroke-width="2.6"/>
<path d="M13 14L${13 + ex} ${14 + ey}H${57 + ex}V${88 + ey}Q${57 + ex} ${91 + ey} ${55 + ex} ${91.5 + ey}L57 91" />
<rect x="13" y="14" width="45" height="77" rx="4" fill="#7fb6ea"/>
<path d="M13.5 18Q13 14 17 14H58V43H13.5Z" fill="#d6ecff" stroke="none"/>
<path d="M13 43H58" stroke-width="2.6"/>
<rect x="13" y="14" width="45" height="77" rx="4"/>
<path d="M20.5 14V91" stroke-width="2.6"/>
<path d="M20.5 22h-7M20.5 83h-7" stroke="#5f9fd0" stroke-width="2.4"/>
<path d="M24 57q3.6-3.4 7.2 0t7.2 0t7.2 0t7.2 0M24 72q3.6-3.4 7.2 0t7.2 0t7.2 0t7.2 0" stroke="${C.cream}" stroke-width="2.6"/>
<path d="M24.5 46H45L42 53H27.5Z" fill="${C.red}" stroke-width="2.6"/>
<path d="M35 45V23" stroke-width="2.4"/>
<path d="M36.5 25L45.5 40H36.5Z" fill="${C.cream}" stroke-width="2.4"/>
<path d="M33.5 27.5L27 40H33.5Z" fill="${C.cream}" stroke-width="2.4"/>
<path d="M47.5 43.5Q48.5 37.5 52.5 37.5Q56.5 37.5 57 43.5" fill="#4f88bf" stroke-width="2.4"/>
<path d="M52.5 36V29.5M52.5 30Q49.5 26.6 47.5 29M52.5 30Q55.5 26.6 57.5 29" stroke-width="2.2"/>
<path d="M25 83h20" stroke="${C.cream}" stroke-width="3.2"/>
`);
};

// ---------------------------------------------------------------- write
const ids = Object.keys(items);
for (const id of ids) fs.writeFileSync(path.join(OUT, `${id}.svg`), items[id]());
console.log(`${ids.length} drawings → ${OUT}`);
