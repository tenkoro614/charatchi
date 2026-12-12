// Draws one picture per game for the game tiles (320x180): node scripts/draw-game-tiles.mjs public/assets/games
import { mkdirSync, writeFileSync } from "node:fs";
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const C = "#5a3a2c";
const S = `stroke="${C}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
const thin = `stroke="${C}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
const fine = `stroke="${C}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;

/** Mochi, about 104 wide and 114 tall around (0,0). face: happy | fierce | wow | smile. look: -1 left, 1 right, 0 front. */
function mochi({ x, y, s = 1, r = 0, fill = "#fffdf8", face = "happy", look = 0, arms = "up", extra = "", shadow = true, cheek = "#f9b6c2" }) {
  const dx = look * 9;
  const eyes = {
    happy: `<path d="M${-24 + dx},-10 q7,-10 14,0 M${10 + dx},-10 q7,-10 14,0" fill="none" ${thin}/>`,
    smile: `<circle cx="${-17 + dx}" cy="-12" r="4.5" fill="${C}"/><circle cx="${17 + dx}" cy="-12" r="4.5" fill="${C}"/>`,
    wow: `<circle cx="${-17 + dx}" cy="-13" r="5.5" fill="${C}"/><circle cx="${17 + dx}" cy="-13" r="5.5" fill="${C}"/>`,
    fierce: `<circle cx="${-17 + dx}" cy="-10" r="4.5" fill="${C}"/><circle cx="${17 + dx}" cy="-10" r="4.5" fill="${C}"/><path d="M${-28 + dx},-24 l16,6 M${28 + dx},-24 l-16,6" fill="none" ${thin}/>`,
  }[face];
  const mouth = {
    happy: `<path d="M${-9 + dx},-2 q9,16 18,0 z" fill="#f47f95" ${thin}/>`,
    smile: `<path d="M${-7 + dx},-2 q7,8 14,0" fill="none" ${thin}/>`,
    wow: `<ellipse cx="${dx}" cy="3" rx="5" ry="6.5" fill="#f47f95" ${thin}/>`,
    fierce: `<path d="M${-8 + dx},2 q8,-7 16,0" fill="none" ${thin}/>`,
  }[face];
  const arm = {
    up: `<path d="M-46,2 q-16,-8 -14,-24 q8,-6 13,4 M46,2 q16,-8 14,-24 q-8,-6 -13,4" fill="${fill}" ${S}/>`,
    down: `<path d="M-49,18 q-12,4 -10,16 M49,18 q12,4 10,16" fill="none" ${S}/>`,
    none: "",
  }[arms];
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    ${shadow ? `<ellipse cx="0" cy="60" rx="44" ry="7" fill="${C}" opacity="0.16"/>` : ""}
    <ellipse cx="-21" cy="55" rx="14" ry="8" fill="${fill}" ${S}/><ellipse cx="21" cy="55" rx="14" ry="8" fill="${fill}" ${S}/>
    ${arm}
    <path d="M0,-58 C34,-58 52,-18 52,14 C52,44 30,56 0,56 C-30,56 -52,44 -52,14 C-52,-18 -34,-58 0,-58Z" fill="${fill}" ${S}/>
    <ellipse cx="${-31 + dx}" cy="2" rx="9" ry="6" fill="${cheek}"/><ellipse cx="${31 + dx}" cy="2" rx="9" ry="6" fill="${cheek}"/>
    ${eyes}${mouth}${extra}
  </g>`;
}
const star = (x, y, r, fill = "#ffd34d", rot = 0, st = S) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2, k = i % 2 ? r * 0.48 : r;
    d += `${i ? "L" : "M"}${(Math.cos(a) * k).toFixed(1)},${(Math.sin(a) * k).toFixed(1)}`;
  }
  return `<path transform="translate(${x} ${y}) rotate(${rot})" d="${d}Z" fill="${fill}" ${st}/>`;
};
const spark = (x, y, r, fill = "#fff") => `<path transform="translate(${x} ${y})" d="M0,${-r} Q${r * 0.2},${-r * 0.2} ${r},0 Q${r * 0.2},${r * 0.2} 0,${r} Q${-r * 0.2},${r * 0.2} ${-r},0 Q${-r * 0.2},${-r * 0.2} 0,${-r}Z" fill="${fill}"/>`;
const cloud = (x, y, s = 1, fill = "#fff", st = thin) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-30,12 a14,14 0 0 1 4,-27 a20,20 0 0 1 37,-4 a15,15 0 0 1 17,31 z" fill="${fill}" ${st}/>`;
const rays = (cx, cy, n, a, b) => {
  let d = "";
  for (let i = 0; i < n; i++) {
    const t0 = (2 * Math.PI * i) / n, t1 = t0 + Math.PI / n;
    d += `M${cx},${cy} L${(cx + Math.cos(t0) * 400).toFixed(0)},${(cy + Math.sin(t0) * 400).toFixed(0)} L${(cx + Math.cos(t1) * 400).toFixed(0)},${(cy + Math.sin(t1) * 400).toFixed(0)}Z`;
  }
  return `<rect width="320" height="180" fill="${a}"/><path d="${d}" fill="${b}"/>`;
};
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">${body}</svg>\n`;
const num = (x, y, n, size = 30, fill = C) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Arial Rounded MT Bold','Hiragino Maru Gothic ProN',sans-serif" font-weight="800" font-size="${size}" fill="${fill}">${n}</text>`;
const tile = (x, y, n, fill, rot = 0, tf = C) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-27" y="-27" width="54" height="54" rx="12" fill="${C}" opacity="0.18" transform="translate(0 5)"/><rect x="-27" y="-27" width="54" height="54" rx="12" fill="${fill}" ${S}/>${num(0, n > 99 ? 9 : 11, n, n > 99 ? 22 : 30, tf)}</g>`;

const art = {};

// 2048 with Mochi: number tiles tumbling in, Mochi cheering beside them.
art.watch2048 = wrap(`${rays(100, 90, 14, "#ffe9a8", "#ffdf8a")}
  <rect x="26" y="22" width="150" height="150" rx="22" fill="#f6c98b" ${S}/>
  ${tile(66, 62, 2, "#fffdf8")}${tile(136, 62, 4, "#ffe0c2")}${tile(66, 132, 8, "#ffb37a")}${tile(136, 132, 16, "#ff8f6b", 0, "#fffdf8")}
  ${tile(196, 40, 2048, "#ffd34d", 14)}
  ${spark(232, 22, 9)}${spark(176, 14, 6)}${spark(300, 60, 7)}
  ${mochi({ x: 250, y: 112, s: 0.92, face: "happy", look: -1 })}`);

// Mochi Fight: two mochi squaring up over a burst.
const glove = (x, y, fill, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M-14,-12 q0,-10 12,-10 q16,0 16,14 q0,12 -12,14 l-14,0 q-6,-4 -2,-18z" fill="${fill}" ${S}/><path d="M-16,8 l16,0" ${thin}/></g>`;
art.mochifight = wrap(`${rays(160, 86, 16, "#ff9aa8", "#ff7f93")}
  ${mochi({ x: 76, y: 104, s: 0.92, face: "fierce", look: 1, arms: "none", r: 6 })}${glove(124, 96, "#ff5d6c")}${glove(40, 118, "#ff5d6c")}
  ${mochi({ x: 244, y: 104, s: 0.92, face: "fierce", look: -1, arms: "none", r: -6, fill: "#c9f0d3", cheek: "#8fd6a5" })}${glove(196, 96, "#4c8dff", -1)}${glove(280, 118, "#4c8dff", -1)}
  ${star(160, 60, 34, "#ffe14d", 12)}
  <text x="160" y="72" text-anchor="middle" font-family="'Arial Rounded MT Bold',sans-serif" font-weight="900" font-size="26" fill="${C}" transform="rotate(-8 160 62)">VS</text>
  ${spark(160, 142, 10)}${spark(24, 26, 8)}${spark(296, 30, 8)}`);

// Mochi Race: riding a flying cushion past the clouds.
art.mochirace = wrap(`<rect width="320" height="180" fill="#9fd4ff"/><rect y="120" width="320" height="60" fill="#c5e6ff"/>
  ${cloud(60, 40, 1.1)}${cloud(268, 34, 0.9)}${cloud(250, 150, 1.3)}${cloud(40, 158, 1)}
  <path d="M10,84 h56 M0,108 h44 M22,132 h40" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <g transform="rotate(-8 170 100)">
    ${mochi({ x: 168, y: 70, s: 0.86, face: "happy", look: 1, arms: "up", shadow: false })}
    <path d="M92,116 q78,-16 156,0 q14,14 0,26 q-78,16 -156,0 q-14,-12 0,-26z" fill="#b89cf2" ${S}/>
    <path d="M110,128 q60,-10 120,0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
    <path d="M92,134 l-16,10 M92,134 l-18,-2" ${thin} fill="none"/><circle cx="72" cy="146" r="5" fill="#ffd34d" ${thin}/>
  </g>
  <g transform="translate(270 60)"><path d="M0,-34 v78" ${S}/><path d="M0,-34 h44 v32 h-44z" fill="#fff" ${S}/><path d="M0,-34 h11 v8 h-11z M22,-34 h11 v8 h-11z M11,-26 h11 v8 h-11z M33,-26 h11 v8 h-11z M0,-18 h11 v8 h-11z M22,-18 h11 v8 h-11z M11,-10 h11 v8 h-11z M33,-10 h11 v8 h-11z" fill="${C}"/></g>
  ${spark(120, 26, 8)}${spark(208, 160, 7)}`);

// Mochi Baseball: a big swing and the ball flying off.
art.mochibaseball = wrap(`<rect width="320" height="180" fill="#a6dcff"/>
  ${cloud(70, 34, 1)}${cloud(238, 26, 0.8)}
  <path d="M0,118 q160,-40 320,0 v62 h-320z" fill="#7fcf8f" ${S}/>
  <path d="M-10,150 q170,-46 340,0 v40 h-340z" fill="#e7b98a"/>
  <path d="M150,150 l34,-14 l34,14 l-34,14z" fill="#fffdf8" ${thin}/>
  <g transform="translate(150 62) rotate(-38)"><path d="M-6,0 l-5,-66 q11,-12 22,0 l-5,66z" fill="#f2c078" ${S}/><path d="M-7,0 h14 v10 h-14z" fill="${C}"/></g>
  ${mochi({ x: 104, y: 106, s: 0.9, face: "fierce", look: 1, arms: "up", extra: `<path d="M-44,-34 q44,-44 88,0 q-4,8 -14,6 q-30,-16 -60,0 q-10,2 -14,-6z" fill="#4c8dff" ${S}/><path d="M30,-34 q26,0 34,10 l-40,2z" fill="#4c8dff" ${S}/>` })}
  <path d="M176,84 q40,-34 78,-40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/>
  <g transform="translate(270 40)"><circle r="20" fill="#fffdf8" ${S}/><path d="M-11,-15 q9,15 0,30 M11,-15 q-9,15 0,30" fill="none" stroke="#f0586a" stroke-width="3.5" stroke-linecap="round"/></g>
  ${spark(232, 76, 8)}${spark(300, 84, 6)}`);

// Cat Teaser: Mochi with cat ears jumping after the fluffy teaser.
art.nekojarashi = wrap(`${rays(220, 60, 14, "#e3d9fb", "#d6c9f7")}
  <path d="M0,152 q160,-22 320,0 v28 h-320z" fill="#c4b3ef"/>
  <path d="M300,170 q-20,-80 -86,-112" fill="none" ${S}/>
  <g transform="translate(206 54) rotate(-58)"><path d="M0,10 q-18,-24 0,-56 q18,32 0,56z" fill="#ffd77a" ${S}/><path d="M0,2 v-34 M-6,-10 l6,6 l6,-6 M-6,-24 l6,6 l6,-6" fill="none" ${thin}/></g>
  ${mochi({ x: 104, y: 100, s: 0.92, r: 10, face: "wow", look: 1, arms: "up", extra: `<path d="M-40,-36 l2,-30 l26,14z M40,-36 l-2,-30 l-26,14z" fill="#fffdf8" ${S}/><path d="M-33,-44 l1,-12 l10,6z M33,-44 l-1,-12 l-10,6z" fill="#f9b6c2"/><path d="M24,-2 l22,-4 M24,6 l22,4 M-24,-2 l-22,-4 M-24,6 l-22,4" ${fine} fill="none"/>` })}
  <g fill="#b39be8"><circle cx="262" cy="140" r="8"/><circle cx="250" cy="126" r="4"/><circle cx="262" cy="122" r="4"/><circle cx="274" cy="126" r="4"/></g>
  ${spark(160, 30, 8)}${spark(264, 28, 6)}${spark(36, 36, 7)}`);

// Look That Way!: a big pointing hand, and Mochi looking the other way.
art.acchimuite = wrap(`${rays(160, 90, 12, "#ffd9b5", "#ffc999")}
  <g transform="translate(92 92)"><path d="M-56,-26 q-10,26 0,52 l52,0 q18,0 18,-14 q10,-12 -2,-22 l52,0 q12,-8 0,-18 l-78,0 q-6,-12 -22,-10z" fill="#fffdf8" ${S}/><path d="M-12,2 l22,0 M-10,16 l16,0" fill="none" ${thin}/><path d="M-60,-30 v60" stroke="#4c8dff" stroke-width="12" stroke-linecap="round"/></g>
  <path d="M176,38 l22,0 m-8,-8 l8,8 l-8,8" fill="none" stroke="#f0586a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  ${mochi({ x: 246, y: 104, s: 0.92, face: "wow", look: -1, arms: "down", r: -4 })}
  <path d="M292,44 q10,6 6,18 M304,34 q14,10 8,30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <path d="M210,40 q-2,-10 4,-14 q6,6 2,14 q-3,4 -6,0z" fill="#9fd4ff" ${fine}/>
  ${spark(30, 30, 8)}${spark(150, 156, 7)}`);

// Star Catch: stars falling out of the night into Mochi's basket.
const trail = (x, y, len) => `<path d="M${x - len * 0.5},${y - len} L${x},${y}" stroke="#fff3a8" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`;
art.starcatch = wrap(`<rect width="320" height="180" fill="#3b4a8c"/><rect y="110" width="320" height="70" fill="#4f5fa6"/>
  <path d="M0,160 q80,-26 160,-8 q90,-22 160,4 v24 h-320z" fill="#2c3870"/>
  <g fill="#fff" opacity="0.8"><circle cx="24" cy="24" r="2.5"/><circle cx="96" cy="58" r="2"/><circle cx="150" cy="18" r="2.5"/><circle cx="300" cy="96" r="2"/><circle cx="206" cy="70" r="2"/><circle cx="44" cy="98" r="2"/></g>
  ${trail(66, 46, 34)}${star(66, 46, 22, "#ffd34d", 12)}
  ${trail(226, 34, 30)}${star(226, 34, 17, "#ffe98a", -10)}
  ${trail(288, 70, 22)}${star(288, 70, 12, "#ffd34d", 20)}
  ${cloud(140, 40, 0.85, "#a9b3d9")}<path d="M124,62 l-5,12 M140,64 l-5,12 M156,62 l-5,12" stroke="#9fd4ff" stroke-width="4" stroke-linecap="round"/>
  ${mochi({ x: 160, y: 104, s: 0.86, face: "happy", look: 0, arms: "none", shadow: false })}
  <g transform="translate(160 142)"><path d="M-44,-10 h88 l-10,36 q-34,8 -68,0z" fill="#f2c078" ${S}/><path d="M-40,4 h80 M-36,16 h72" fill="none" ${fine}/>${star(-14, -12, 13, "#ffd34d", -14, thin)}${star(14, -14, 11, "#ffe98a", 18, thin)}</g>
  ${spark(30, 136, 7, "#fff3a8")}${spark(296, 140, 6, "#fff3a8")}`);

for (const [id, svg] of Object.entries(art)) writeFileSync(`${out}/${id}.svg`, svg);
console.log(Object.keys(art).join(" "));
