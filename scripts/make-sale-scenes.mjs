// The フリマ's sale signs (public/assets/shop/sale/): one scene for every sale and time of day, and a string of
// bunting for every day of the week, laid over the scene. Run: node scripts/make-sale-scenes.mjs
//
// <sale>-<time>.svg   720×280, the sale's things at the sides and open sky in the middle (the words go there)
//                     time: morning | day | evening | night
// bunting-<0-6>.svg   720×70, flags in the colours of the weekday (0 Sunday … 6 Saturday); at the weekend, confetti
//
// Same hand as the badges: cocoa outlines, pastel fills, no words.
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/assets/shop/sale/", import.meta.url);
mkdirSync(OUT, { recursive: true });

const INK = "#5a3a2c";
const W = 720;
const H = 280;
const line = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

// ------------------------------------------------------------------ times of day

const TIMES = {
  morning: { sky: ["#ffd9c9", "#fff4e4"], ground: "#cfe9b8", hill: "#e2f2c9", glow: "#fff1b8", light: "sun", lightAt: [360, 70] },
  day: { sky: ["#9fd8f6", "#e6f6ff"], ground: "#a9dc9b", hill: "#c4ebb2", glow: "#fff6c4", light: "sun", lightAt: [360, 46] },
  evening: { sky: ["#f79f8c", "#ffd8b0"], ground: "#d9b48f", hill: "#eac7a0", glow: "#ffcf8a", light: "sun", lightAt: [360, 120] },
  night: { sky: ["#2c3266", "#5e5aa6"], ground: "#4a4a7e", hill: "#5d5c93", glow: "#fff3c0", light: "moon", lightAt: [360, 50] },
};

function sky(time) {
  const T = TIMES[time];
  const stars =
    time === "night"
      ? [[70, 40], [150, 90], [260, 30], [330, 70], [420, 36], [500, 84], [690, 120], [40, 130], [560, 26]]
          .map(([x, y], i) => sparkle(x, y, i % 3 === 0 ? 7 : 4.5, "#fff3c0"))
          .join("")
      : "";
  const clouds =
    time === "night"
      ? ""
      : cloud(130, 56, 0.9, time === "evening" ? "#ffe6d6" : "#ffffff") + cloud(470, 40, 0.7, time === "evening" ? "#ffe6d6" : "#ffffff");
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sky[0]}"/><stop offset="1" stop-color="${T.sky[1]}"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}${clouds}`;
}

function light(time) {
  const T = TIMES[time];
  const [x, y] = T.lightAt;
  if (T.light === "moon") {
    return `<circle cx="${x}" cy="${y}" r="40" fill="${T.glow}" opacity="0.25"/>
<path d="M${x + 10} ${y - 30} a30 30 0 1 0 18 52 a24 24 0 1 1 -18 -52z" fill="#fff3c0" ${line(3.5)}/>`;
  }
  const rays = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5;
    return `<path d="M${(x + Math.cos(a) * 40).toFixed(1)} ${(y + Math.sin(a) * 40).toFixed(1)}L${(x + Math.cos(a) * 52).toFixed(1)} ${(y + Math.sin(a) * 52).toFixed(1)}" stroke="#f2b24a" stroke-width="5" stroke-linecap="round"/>`;
  }).join("");
  return `<circle cx="${x}" cy="${y}" r="60" fill="${T.glow}" opacity="0.45"/>${rays}<circle cx="${x}" cy="${y}" r="30" fill="#ffd66b" ${line(3.5)}/>`;
}

function ground(time) {
  const T = TIMES[time];
  return `<path d="M0 232 C120 200 240 214 360 226 C480 238 600 204 720 222 V280 H0z" fill="${T.hill}"/>
<path d="M0 250 C160 236 300 246 420 252 C540 258 640 240 720 246 V280 H0z" fill="${T.ground}" ${line(3.5)}/>`;
}

// ------------------------------------------------------------------ little shapes

function cloud(x, y, s, fill) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 14 a20 20 0 0 1 8 -30 a28 28 0 0 1 50 -6 a22 22 0 0 1 34 18 a16 16 0 0 1 0 18z" fill="${fill}" ${line(4)} opacity="0.95"/></g>`;
}

function sparkle(x, y, r, fill) {
  const k = r * 0.32;
  return `<path d="M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}z" fill="${fill}"/>`;
}

/** A price tag on a string: a rounded tag with a hole, and a "%" drawn as two dots and a slash. `bite`: a nibbled corner. */
function tag(x, y, angle, fill, { s = 1, bite = false, drip = false, string = 40 } = {}) {
  const corner = bite
    ? `M14 0 H58 a10 10 0 0 1 10 10 V30 a7 7 0 0 0 -9 6 a7 7 0 0 0 -8 7 a7 7 0 0 0 -6 7 H14 L-6 30z`
    : `M14 0 H58 a10 10 0 0 1 10 10 V50 a10 10 0 0 1 -10 10 H14 L-6 30z`;
  const drips = drip
    ? `<path d="M22 58 v10 a5 5 0 0 0 10 0 v-10 M44 58 v16 a5 5 0 0 0 10 0 v-16" fill="${fill}" ${line(3.5)}/>`
    : "";
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">
<path d="M10 30 Q-10 ${-string / 2} -2 ${-string}" fill="none" ${line(3)}/>
${drips}<path d="${corner}" fill="${fill}" ${line(4)}/>
<circle cx="8" cy="30" r="5" fill="#fff" ${line(3)}/>
<circle cx="30" cy="20" r="5.5" fill="${INK}"/><circle cx="50" cy="40" r="5.5" fill="${INK}"/><path d="M52 16 L28 44" ${line(4.5)}/>
</g>`;
}

function face(x, y, s = 1, { sleepy = false } = {}) {
  const eyes = sleepy
    ? `<path d="M-12 0 q5 4 10 0 M4 0 q5 4 10 0" fill="none" ${line(2.6)}/>`
    : `<circle cx="-8" cy="0" r="3.2" fill="${INK}"/><circle cx="10" cy="0" r="3.2" fill="${INK}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${eyes}<path d="M-3 6 q2.5 3 5 0" fill="none" ${line(2.4)}/><ellipse cx="-16" cy="7" rx="5" ry="3" fill="#f7a8b8" opacity="0.8"/><ellipse cx="18" cy="7" rx="5" ry="3" fill="#f7a8b8" opacity="0.8"/></g>`;
}

// ------------------------------------------------------------------ the sales

const SCENES = {
  // おとしだま: a kite up in the sky, a pocket-money envelope with a plum flower, a little rice-cake stack, plum blossoms.
  "new-year": (time) => {
    const kite = `<g transform="translate(110 110) rotate(-12)">
<path d="M0 -58 L44 0 L0 58 L-44 0z" fill="#ff8f9e" ${line(4)}/><path d="M0 -58 L0 58 M-44 0 L44 0" ${line(3)}/>
${face(0, -8, 0.9)}
<path d="M0 58 q-20 30 0 52 q20 22 -6 50" fill="none" ${line(3)}/>
<path d="M-12 84 l12 6 l-12 6z M-14 128 l12 6 l-12 6z" fill="#ffd66b" ${line(2.5)}/></g>`;
    const envelope = `<g transform="translate(560 168) rotate(8)">
<rect x="-40" y="-56" width="80" height="104" rx="10" fill="#ff7b8e" ${line(4)}/>
<path d="M-40 -30 L0 -6 L40 -30" fill="none" ${line(3.5)}/>
${flower(0, 18, 1, "#fff")}</g>`;
    const mochi = `<g transform="translate(250 236)">
<ellipse cx="0" cy="8" rx="44" ry="12" fill="#e9b47a" ${line(3.5)}/>
<ellipse cx="0" cy="-6" rx="36" ry="18" fill="#fffaf2" ${line(3.5)}/><ellipse cx="0" cy="-28" rx="26" ry="14" fill="#fffaf2" ${line(3.5)}/>
<circle cx="0" cy="-46" r="9" fill="#ffb347" ${line(3)}/>${face(0, -8, 0.7, { sleepy: time === "night" })}</g>`;
    const branch = `<path d="M720 30 C660 40 630 70 600 74 M650 50 C640 30 620 26 606 22" fill="none" stroke="#8a5a44" stroke-width="7" stroke-linecap="round"/>
${flower(640, 50, 0.9, "#ffc6d3")}${flower(604, 72, 0.75, "#ffc6d3")}${flower(612, 22, 0.65, "#ffe0e7")}`;
    return kite + branch + envelope + mochi + tag(440, 196, 14, "#fff2a8", { s: 0.8 });
  },
  // とけとけ なつ: the price tags melt and drip, an ice lolly melts, and the sea lies behind.
  "melty-summer": (time) => {
    const sea = `<path d="M0 214 C60 206 120 222 180 214 C240 206 300 222 360 214 C420 206 480 222 540 214 C600 206 660 222 720 214 V250 H0z" fill="${time === "night" ? "#6b78c2" : "#8fd6e8"}" ${line(3.5)}/>`;
    const lolly = `<g transform="translate(108 150) rotate(-10)">
<rect x="-6" y="40" width="12" height="40" rx="6" fill="#f2cf9a" ${line(3.5)}/>
<path d="M-30 -50 a30 30 0 0 1 60 0 V40 a8 8 0 0 1 -8 8 a8 8 0 0 1 -8 -8 v10 a8 8 0 0 1 -16 0 v-14 a8 8 0 0 1 -8 4 a10 10 0 0 1 -10 -10z" fill="#ffa9c0" ${line(4)}/>
<path d="M-30 -20 H30" stroke="#ffd2de" stroke-width="10"/>${face(0, 4, 0.85)}
<path d="M-18 70 q4 10 -2 16" fill="none" stroke="#ffa9c0" stroke-width="7" stroke-linecap="round"/></g>`;
    const string = `<path d="M440 40 Q560 90 700 34" fill="none" ${line(3)}/>`;
    const tags = tag(480, 98, 8, "#ffe28a", { s: 0.75, drip: true, string: 34 }) + tag(560, 112, -6, "#bfe8ff", { s: 0.75, drip: true, string: 34 }) + tag(640, 96, 10, "#ffc2d4", { s: 0.75, drip: true, string: 34 });
    const puddle = `<ellipse cx="560" cy="246" rx="70" ry="10" fill="#ffe7a0" ${line(3)}/>`;
    return sea + lolly + string + tags + puddle;
  },
  // くろねこ フライデー: a black cat with a price tag in its mouth, nibbled tags, paw prints.
  "black-cat-friday": (time) => {
    const cat = `<g transform="translate(120 170)">
<path d="M58 40 C100 40 104 0 80 -6" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
<path d="M58 40 C100 40 104 0 80 -6" fill="none" stroke="#3b3346" stroke-width="7" stroke-linecap="round"/>
<path d="M-46 64 C-56 10 -40 -20 0 -22 C40 -20 56 10 46 64z" fill="#3b3346" ${line(4)}/>
<path d="M-40 -40 L-34 -86 L-8 -64z M40 -40 L34 -86 L8 -64z" fill="#3b3346" ${line(4)}/>
<ellipse cx="0" cy="-42" rx="46" ry="38" fill="#3b3346" ${line(4)}/>
<path d="M-32 -82 L-28 -70 L-18 -66z M32 -82 L28 -70 L18 -66z" fill="#f7a8b8"/>
<ellipse cx="-16" cy="-48" rx="8" ry="10" fill="#ffe27a"/><ellipse cx="16" cy="-48" rx="8" ry="10" fill="#ffe27a"/>
<ellipse cx="-16" cy="-46" rx="3" ry="7" fill="${INK}"/><ellipse cx="16" cy="-46" rx="3" ry="7" fill="${INK}"/>
<ellipse cx="-30" cy="-30" rx="6" ry="3.5" fill="#f7a8b8" opacity="0.8"/><ellipse cx="30" cy="-30" rx="6" ry="3.5" fill="#f7a8b8" opacity="0.8"/>
<path d="M-60 -36 h18 M-60 -26 h18 M60 -36 h-18 M60 -26 h-18" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>
${tag(-4, -30, 70, "#ffe28a", { s: 0.5, bite: true, string: 0 })}
<path d="M-6 -34 q6 5 12 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
    const string = `<path d="M430 44 Q560 96 700 40" fill="none" ${line(3)}/>`;
    const tags = tag(470, 100, 6, "#ffc2d4", { s: 0.75, bite: true, string: 34 }) + tag(560, 118, -8, "#c9f0d2", { s: 0.75, bite: true, string: 34 }) + tag(642, 98, 12, "#ffe28a", { s: 0.75, bite: true, string: 34 });
    const paws = [[260, 262], [300, 250], [350, 264], [396, 250], [446, 262]]
      .map(([x, y]) => `<g transform="translate(${x} ${y})" fill="${time === "night" ? "#2a2440" : "#5a4a68"}" opacity="0.55"><ellipse cx="0" cy="0" rx="7" ry="6"/><circle cx="-8" cy="-8" r="3"/><circle cx="0" cy="-11" r="3"/><circle cx="8" cy="-8" r="3"/></g>`)
      .join("");
    return cat + string + tags + paws;
  },
  // ピコピコ マンデー: a big panel of buttons (one pressed wrong), pixel hearts, and a little rocket.
  "beep-boop-monday": (time) => {
    const grid = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 90} 0 V280" stroke="${time === "night" ? "#7d7bd0" : "#ffffff"}" stroke-width="2" opacity="0.35"/>`).join("") +
      Array.from({ length: 4 }, (_, i) => `<path d="M0 ${i * 80 + 20} H720" stroke="${time === "night" ? "#7d7bd0" : "#ffffff"}" stroke-width="2" opacity="0.35"/>`).join("");
    const keys = [];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const wrong = r === 1 && c === 2;
        keys.push(`<rect x="${-54 + c * 38}" y="${-40 + r * 34}" width="30" height="26" rx="7" fill="${wrong ? "#ff6f87" : ["#bfe8ff", "#ffe28a", "#c9f0d2"][(r + c) % 3]}" ${line(3)}/>`);
      }
    }
    const panel = `<g transform="translate(120 176) rotate(-6)">
<rect x="-70" y="-76" width="140" height="150" rx="18" fill="#e9e2fb" ${line(4)}/>
<rect x="-54" y="-64" width="108" height="20" rx="6" fill="#4a4a7e" ${line(3)}/>
<path d="M-44 -54 h10 M-28 -54 h6 M-16 -54 h14" stroke="#9cf0c0" stroke-width="4" stroke-linecap="round"/>
${keys.join("")}${face(0, 58, 0.7)}
${sparkle(60, -40, 12, "#ffe28a")}<path d="M38 -6 l14 -8 M40 6 l16 0" ${line(3)}/></g>`;
    const heart = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M-20 -12 h12 v-6 h16 v6 h0 h-4 v0 h4 v-6 h16 v6 h12 v14 h-6 v8 h-8 v8 h-8 v8 h-8 v-8 h-8 v-8 h-8 v-8 h-6z"/></g>`;
    const rocket = `<g transform="translate(610 150) rotate(30)">
<path d="M0 -60 C24 -36 26 0 18 30 H-18 C-26 0 -24 -36 0 -60z" fill="#fff6e9" ${line(4)}/>
<path d="M-18 6 L-34 34 L-16 30z M18 6 L34 34 L16 30z" fill="#ff8f9e" ${line(3.5)}/>
<circle cx="0" cy="-20" r="11" fill="#bfe8ff" ${line(3.5)}/>${face(0, 6, 0.6)}
<path d="M-10 32 q10 30 0 40 q14 -10 10 -40 q10 20 6 34 q10 -20 4 -34z" fill="#ffd66b" ${line(3)}/></g>`;
    return grid + panel + heart(470, 100, 1, "#ff8fa8") + heart(536, 196, 0.7, "#ffc2d4") + heart(430, 214, 0.55, "#ff8fa8") + rocket + tag(520, 52, -14, "#c9f0d2", { s: 0.65, string: 0 });
  },
};

function flower(x, y, s, fill) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    return `<circle cx="${(Math.cos(a) * 11).toFixed(1)}" cy="${(Math.sin(a) * 11).toFixed(1)}" r="9" fill="${fill}" ${line(3)}/>`;
  }).join("");
  return `<g transform="translate(${x} ${y}) scale(${s})">${petals}<circle r="6" fill="#ffd66b" ${line(2.5)}/></g>`;
}

for (const id of Object.keys(SCENES)) {
  for (const time of Object.keys(TIMES)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
${sky(time)}${light(time)}${ground(time)}${SCENES[id](time)}
</svg>
`;
    writeFileSync(new URL(`${id}-${time}.svg`, OUT), svg);
  }
}

// ------------------------------------------------------------------ bunting by weekday

const WEEKDAYS = [
  ["#ff8f9e", "#ffd66b", "#9fd8f6", "#c9f0d2"], // Sunday: a bit of everything
  ["#9fd8f6", "#c9b8f5", "#bfe8ff", "#ffffff"], // Monday: cool blues
  ["#ff8f9e", "#ffc2d4", "#ffe0e7", "#ffffff"], // Tuesday: pinks
  ["#a9dc9b", "#d8f2b8", "#ffe28a", "#ffffff"], // Wednesday: greens
  ["#ffb347", "#ffe28a", "#fff2a8", "#ffffff"], // Thursday: sunny
  ["#3b3346", "#ffe27a", "#ff8f9e", "#ffffff"], // Friday: the black cat's colours
  ["#c9b8f5", "#ff8f9e", "#9fd8f6", "#ffd66b"], // Saturday: party
];

for (const [day, colors] of WEEKDAYS.entries()) {
  const n = 13;
  const sag = (x) => 10 + 26 * Math.sin((Math.PI * x) / W);
  const flags = Array.from({ length: n }, (_, i) => {
    const x = 18 + (i * (W - 36)) / (n - 1);
    const y = sag(x);
    return `<path d="M${(x - 18).toFixed(1)} ${y.toFixed(1)} L${(x + 18).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y + 34).toFixed(1)}z" fill="${colors[i % colors.length]}" ${line(3)}/>`;
  }).join("");
  const weekend = day === 0 || day === 6;
  const confetti = weekend
    ? [[60, 56], [140, 62], [230, 54], [320, 64], [400, 60], [490, 56], [580, 64], [668, 52]]
        .map(([x, y], i) => `<rect x="${x}" y="${y}" width="9" height="5" rx="2" fill="${colors[(i + 1) % colors.length]}" transform="rotate(${(i * 47) % 90 - 45} ${x} ${y})" ${line(1.5)}/>`)
        .join("")
    : "";
  const path = Array.from({ length: 37 }, (_, i) => {
    const x = (i * W) / 36;
    return `${i ? "L" : "M"}${x.toFixed(1)} ${sag(x).toFixed(1)}`;
  }).join(" ");
  writeFileSync(
    new URL(`bunting-${day}.svg`, OUT),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 70">
<path d="${path}" fill="none" ${line(3)}/>${flags}${confetti}
</svg>
`,
  );
}
console.log("sale scenes written");
