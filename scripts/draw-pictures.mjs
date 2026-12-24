// Draws the pictures of the game tiles (320x180) and of the study list (480x110), in the app's cocoa-outline style:
//   node scripts/draw-pictures.mjs public/assets
import { mkdirSync, writeFileSync } from "node:fs";
const out = process.argv[2];
mkdirSync(`${out}/games`, { recursive: true });
mkdirSync(`${out}/study`, { recursive: true });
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

// Mochi Bottle: little flavoured mochi dropping into a glass bottle, and Mochi a bit worried about it.
const blob = (x, y, fill, mouth = "q4,4 8,0") => `<g transform="translate(${x} ${y})"><circle r="14" fill="${fill}" ${thin}/><circle cx="-5" cy="-1" r="2.2" fill="${C}"/><circle cx="5" cy="-1" r="2.2" fill="${C}"/><path d="M-4,5 ${mouth}" fill="none" ${fine}/></g>`;
art.mochibottle = wrap(`${rays(196, 96, 12, "#dff3fc", "#cdeafa")}
  <path d="M0,156 h320 v24 h-320z" fill="#e9bd8d"/><path d="M0,156 h320" fill="none" ${thin}/>
  <ellipse cx="196" cy="160" rx="66" ry="6" fill="${C}" opacity="0.16"/>
  <path d="M178,26 v22 q0,10 -10,10 h-18 q-14,0 -14,14 v72 q0,14 14,14 h92 q14,0 14,-14 v-72 q0,-14 -14,-14 h-18 q-10,0 -10,-10 v-22z" fill="#f4fbff" ${S}/>
  ${blob(154, 142, "#f9b6c2")}${blob(182, 142, "#f9b6c2")}${blob(210, 142, "#b9e0a0")}${blob(238, 142, "#cdbcf3")}
  ${blob(154, 114, "#f6d88c")}${blob(182, 114, "#f9b6c2")}${blob(210, 114, "#b9e0a0")}${blob(238, 114, "#b9e0a0")}
  ${blob(154, 86, "#cdbcf3")}
  ${blob(196, 44, "#f9b6c2", "a3,3.500 0 1 0 8,0 a3,3.500 0 1 0 -8,0")}${blob(196, 10, "#b9e0a0", "a3,3.500 0 1 0 8,0 a3,3.500 0 1 0 -8,0")}
  <path d="M170,22 h52" fill="none" stroke="${C}" stroke-width="8" stroke-linecap="round"/>
  <path d="M146,76 v44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  ${mochi({ x: 66, y: 102, s: 0.92, face: "wow", look: 1, arms: "down", r: -4 })}
  <path d="M106,52 q-2,-10 4,-14 q6,6 2,14 q-3,4 -6,0z" fill="#9fd4ff" ${fine}/>
  ${spark(282, 40, 8)}${spark(296, 110, 6)}${spark(24, 34, 7)}`);

// Link the Rails: a loop of wooden toy rail on the floor, a little train coming out of its tunnel, and Mochi down low to watch.
const railLoop = (stroke, width) => `<ellipse cx="204" cy="128" rx="98" ry="32" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const railWheel = (x) => `<circle cx="${x}" cy="0" r="7" fill="#fffdf8" ${fine}/><circle cx="${x}" cy="0" r="1.6" fill="${C}"/>`;
art.mochirail = wrap(`${rays(200, 84, 14, "#d9f3e5", "#c9ecd9")}
  <path d="M0,118 h320 v62 h-320z" fill="#f6dfba"/><path d="M0,118 h320" fill="none" ${thin}/>
  ${railLoop(C, 19)}${railLoop("#f2c078", 11)}<ellipse cx="204" cy="128" rx="98" ry="32" fill="none" stroke="${C}" stroke-width="1.6" stroke-dasharray="2 9" opacity="0.55"/>
  <path d="M254,112 v-22 a26,26 0 0 1 52,0 v22z" fill="#a9dfc4" ${S}/><path d="M266,112 v-20 a14,14 0 0 1 28,0 v20z" fill="#6f4a3a" ${fine}/>
  <ellipse cx="216" cy="166" rx="62" ry="5" fill="${C}" opacity="0.16"/>
  <g transform="translate(0 158)">
    <path d="M150,-30 h34 v24 h-34z" fill="#a9dfc4" ${thin}/><circle cx="167" cy="-36" r="11" fill="#fffdf8" ${thin}/><circle cx="163" cy="-38" r="1.8" fill="${C}"/><circle cx="171" cy="-38" r="1.8" fill="${C}"/>
    <path d="M184,-14 h10" fill="none" ${thin}/>
    <path d="M194,-52 h30 v46 h-30z" fill="#ffe08a" ${thin}/><path d="M201,-44 h16 v14 h-16z" fill="#fffdf8" ${fine}/>
    <path d="M224,-34 h38 q10,0 10,10 v18 h-48z" fill="#f59bb0" ${thin}/>
    <path d="M250,-34 v-14 h12 v14" fill="#fffdf8" ${thin}/>
    ${railWheel(160)}${railWheel(176)}${railWheel(206)}${railWheel(236)}${railWheel(258)}
  </g>
  <circle cx="246" cy="96" r="6" fill="#fffdf8" ${fine}/><circle cx="232" cy="78" r="9" fill="#fffdf8" ${fine}/>
  ${mochi({ x: 62, y: 104, s: 0.86, r: 8, face: "wow", look: 1, arms: "down" })}
  ${spark(24, 28, 7)}${spark(140, 36, 8)}${spark(300, 30, 6)}`);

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

// Shiwayose, the sound novel: a clear night, an umbrella nobody needs, one lit window too many, and Mochi peeping out from behind the book.
art.shiwayose = wrap(`<rect width="320" height="180" fill="#1b2140"/><rect y="96" width="320" height="84" fill="#262d52"/>
  <circle cx="262" cy="38" r="19" fill="#ffe9a8" ${thin}/><g fill="#fff" opacity="0.85"><circle cx="30" cy="26" r="2.4"/><circle cx="92" cy="16" r="1.8"/><circle cx="150" cy="34" r="2.2"/><circle cx="206" cy="18" r="1.8"/><circle cx="300" cy="78" r="2"/></g>
  <path d="M0,180 v-86 h34 v-24 h44 v36 h30 v74z M320,180 v-70 h-30 v-26 h-44 v96z" fill="#12172e"/>
  <g fill="#ffd77a"><rect x="44" y="82" width="9" height="11"/><rect x="60" y="82" width="9" height="11"/><rect x="12" y="108" width="9" height="11"/><rect x="258" y="98" width="9" height="11"/><rect x="300" y="122" width="9" height="11"/></g><rect x="274" y="98" width="9" height="11" fill="#8fe0cf"/>
  <g transform="translate(76 122) rotate(-14)"><path d="M0,-6 v48 a9,9 0 0 0 18,0" fill="none" ${S}/><path d="M-50,0 a50,46 0 0 1 100,0 q-8,-9 -17,0 q-8,-9 -16,0 q-9,-9 -17,0 q-8,-9 -17,0 q-8,-9 -16,0 q-9,-9 -17,0z" fill="#5f6b9e" ${S}/><path d="M0,-46 v-9" ${S}/></g>
  ${mochi({ x: 196, y: 100, s: 0.92, face: "wow", look: -1, arms: "none" })}
  <path d="M196,128 q-26,-16 -62,-10 v50 q36,-6 62,10 q26,-16 62,-10 v-50 q-36,-6 -62,10z" fill="#fffdf8" ${S}/><path d="M196,128 v50" ${thin}/><path d="M146,132 q20,-2 38,5 M146,146 q20,-2 38,5 M208,137 q18,-7 38,-5 M208,151 q18,-7 38,-5" fill="none" stroke="#a9b3d9" stroke-width="4" stroke-linecap="round"/>`);

for (const [id, svg] of Object.entries(art)) writeFileSync(`${out}/games/${id}.svg`, svg);

// ------------------------------------------------------------------ the study list: one wide picture per lesson
const band = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 110" preserveAspectRatio="xMidYMid slice">${body}</svg>\n`;
const chalk = (x, y, text, size, fill = "#fffdf8", rot = 0) => `<text x="${x}" y="${y}" text-anchor="middle" transform="rotate(${rot} ${x} ${y})" font-family="'Arial Rounded MT Bold','Hiragino Maru Gothic ProN',sans-serif" font-weight="800" font-size="${size}" fill="${fill}">${text}</text>`;
const pupil = (x, face = "smile", look = 1, extra = "") => mochi({ x, y: 62, s: 0.5, face, look, arms: "up", extra });
const study = {};

// The Edo period: a castle under the red sun, and a black ship steaming in.
study["edo-history"] = band(`<rect width="480" height="110" fill="#ffe6cf"/>
  <circle cx="392" cy="40" r="27" fill="#f0586a"/>
  ${cloud(150, 26, 0.6)}${cloud(446, 70, 0.5)}
  <path d="M0,92 q120,-10 240,0 t240,0 v18 h-480z" fill="#b9dfa0"/>
  <g transform="translate(262 0)">
    <path d="M-52,92 l10,-26 h84 l10,26z" fill="#c9bfb2" ${thin}/>
    <path d="M-34,66 v-18 h68 v18z" fill="#fffdf8" ${thin}/><path d="M-50,50 q50,-16 100,0 l-10,-12 h-80z" fill="#3f6f7a" ${thin}/>
    <path d="M-22,38 v-14 h44 v14z" fill="#fffdf8" ${thin}/><path d="M-36,26 q36,-14 72,0 l-12,-12 h-48z" fill="#3f6f7a" ${thin}/>
    <path d="M-8,14 l8,-10 l8,10z" fill="#ffd34d" ${thin}/>
    <path d="M-6,66 v-10 h12 v10" fill="#5a3a2c"/>
  </g>
  <g transform="translate(340 0)"><path d="M0,92 q4,-22 -4,-40" fill="none" ${S}/><ellipse cx="-12" cy="52" rx="20" ry="9" fill="#5fae72" ${thin}/><ellipse cx="8" cy="40" rx="17" ry="8" fill="#5fae72" ${thin}/></g>
  <g transform="translate(60 0)"><path d="M-44,96 q44,-8 88,0 v14 h-88z" fill="#8fc8f0"/><path d="M-36,78 h72 l-10,18 h-52z" fill="#3d3d47" ${thin}/><path d="M-6,78 v-22 h12 v22z" fill="#3d3d47" ${thin}/><path d="M-22,78 v-34 M22,78 v-28" ${thin}/>${cloud(6, 40, 0.34, "#d8d2cc", fine)}</g>
  ${pupil(168, "wow", -1)}`);

// The dinosaurs: the great rock falling, a volcano, and a long-neck looking up.
study["dinosaur-extinction"] = band(`<rect width="480" height="110" fill="#ffd9a0"/><rect y="0" width="480" height="40" fill="#ffc48a" opacity="0.6"/>
  <path d="M0,92 q120,-12 240,-2 t240,2 v18 h-480z" fill="#9fcf7c"/>
  <g transform="translate(410 0)"><path d="M-58,94 l40,-58 h30 l42,58z" fill="#a8846c" ${thin}/><path d="M-18,36 q4,10 10,2 q5,12 10,2 q6,8 10,-4" fill="#ff7a4d" ${thin}/>${cloud(-4, 18, 0.5, "#d8d2cc", fine)}</g>
  <path d="M30,-6 L122,36" stroke="#ffb14d" stroke-width="16" stroke-linecap="round" opacity="0.75"/><path d="M52,2 L122,36" stroke="#fff3a8" stroke-width="7" stroke-linecap="round"/>
  <circle cx="126" cy="38" r="13" fill="#8d7b70" ${thin}/><circle cx="122" cy="34" r="3" fill="#6f6058"/><circle cx="131" cy="42" r="2.2" fill="#6f6058"/>
  <g transform="translate(270 0)">
    <path d="M-50,84 q-26,-2 -36,-16 q22,10 40,-2 q22,-18 52,-6 q6,-34 2,-50 q14,-12 30,-2 q6,10 -6,14 l-10,2 q4,30 -2,54 l0,10 h-14 v-10 h-22 v10 h-14 v-10z" fill="#7cc48a" ${thin}/>
    <circle cx="20" cy="16" r="2.6" fill="${C}"/><path d="M-30,62 q10,-6 20,0" fill="none" stroke="#5fae72" stroke-width="3" stroke-linecap="round"/>
  </g>
  <path d="M196,96 q-4,-18 -14,-22 M196,96 q0,-20 6,-26 M196,96 q6,-14 16,-16" fill="none" stroke="#3f8f5a" stroke-width="4" stroke-linecap="round"/>
  ${pupil(336, "wow", -1)}`);

// The journey of blood: the heart, the red road out and the blue road home.
const cell = (x, y, r = 8) => `<g transform="translate(${x} ${y})"><ellipse rx="${r}" ry="${r * 0.72}" fill="#f0586a" ${fine}/><ellipse rx="${r * 0.4}" ry="${r * 0.26}" fill="#c93a4d"/></g>`;
study["blood-journey"] = band(`<rect width="480" height="110" fill="#ffe1e6"/>
  <path d="M250,46 q60,-40 120,-6 t120,0" fill="none" stroke="#5a3a2c" stroke-width="20" stroke-linecap="round"/><path d="M250,46 q60,-40 120,-6 t120,0" fill="none" stroke="#f47f8c" stroke-width="12" stroke-linecap="round"/>
  <path d="M230,70 q-60,40 -120,6 t-120,0" fill="none" stroke="#5a3a2c" stroke-width="20" stroke-linecap="round"/><path d="M230,70 q-60,40 -120,6 t-120,0" fill="none" stroke="#7fb0f0" stroke-width="12" stroke-linecap="round"/>
  ${cell(316, 22)}${cell(382, 40, 7)}${cell(448, 30)}${cell(160, 92, 7)}${cell(92, 80)}${cell(28, 86, 7)}
  <g transform="translate(240 58)"><path d="M0,34 C-58,-4 -40,-44 -14,-38 C-6,-36 0,-28 0,-22 C0,-28 6,-36 14,-38 C40,-44 58,-4 0,34Z" fill="#f0586a" ${S}/><path d="M-22,-24 q-10,2 -10,14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
    <circle cx="-10" cy="-4" r="3" fill="${C}"/><circle cx="10" cy="-4" r="3" fill="${C}"/><path d="M-5,6 q5,5 10,0" fill="none" ${fine}/></g>
  ${spark(196, 20, 7)}${spark(292, 92, 6)}
  ${pupil(418, "happy", -1)}`);

// The abc conjecture: chalk on a blackboard.
study["abc-conjecture"] = band(`<rect width="480" height="110" fill="#c9a26b"/><rect x="8" y="8" width="464" height="94" rx="10" fill="#3f7a63" ${thin}/>
  ${chalk(170, 68, "a + b = c", 44)}
  ${chalk(52, 40, "2·3·5", 17, "#ffe98a", -8)}${chalk(300, 38, "rad", 18, "#ffc9d2", 6)}${chalk(306, 82, "1+8=9", 16, "#bfe6ff", -5)}
  <path d="M94,80 h154" stroke="#ffe98a" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9"/>
  ${star(350, 62, 11, "#ffe98a", 10, fine)}
  <rect x="24" y="92" width="26" height="8" rx="3" fill="#fffdf8" ${fine}/><rect x="56" y="92" width="18" height="8" rx="3" fill="#ffc9d2" ${fine}/>
  ${pupil(418, "wow", -1, `<circle cx="-26" cy="-12" r="13" fill="none" ${thin}/><circle cx="8" cy="-12" r="13" fill="none" ${thin}/><path d="M-13,-12 h8" ${thin}/>`)}`);

// Matcha: tea fields, a bowl of whisked green tea, and the whisk.
study["matcha-history"] = band(`<rect width="480" height="110" fill="#e6f3c8"/>
  <path d="M0,70 q120,-34 240,-10 t240,-6 v56 h-480z" fill="#a9d68a"/>
  <path d="M0,82 q120,-30 240,-8 t240,-6 M0,96 q120,-26 240,-6 t240,-6" fill="none" stroke="#6fb26a" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 8"/>
  ${cloud(70, 24, 0.55)}${cloud(420, 22, 0.5)}
  <g transform="translate(240 62)"><path d="M-14,-38 q-6,-8 0,-14 M4,-40 q-6,-8 0,-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <path d="M-46,-22 h92 q2,44 -30,54 h-32 q-32,-10 -30,-54z" fill="#4a4038" ${S}/><ellipse cx="0" cy="-22" rx="46" ry="10" fill="#8fc65a" ${thin}/><path d="M-22,-24 q10,-5 22,0 q10,4 20,-1" fill="none" stroke="#d9efb0" stroke-width="3" stroke-linecap="round"/><path d="M-16,32 h32 v6 h-32z" fill="#4a4038" ${thin}/></g>
  <g transform="translate(330 66) rotate(18)"><path d="M-7,-34 h14 v26 h-14z" fill="#e9cf9a" ${thin}/><path d="M-16,-8 h32 l-4,36 q-12,6 -24,0z" fill="#f2dfb2" ${thin}/><path d="M-8,-6 l2,32 M0,-6 v34 M8,-6 l-2,32" fill="none" ${fine}/><path d="M-9,-16 h18" stroke="#3d3d47" stroke-width="3"/></g>
  <path d="M144,34 q14,-14 26,0 q-12,12 -26,0z M388,84 q12,-12 22,0 q-10,10 -22,0z" fill="#6fb26a" ${fine}/>
  ${pupil(120, "happy", 1)}`);

// The oldest civilization: a stepped temple by the river, and a clay tablet.
study["oldest-civilization"] = band(`<rect width="480" height="110" fill="#fbe3ad"/>
  <circle cx="84" cy="32" r="20" fill="#ffd34d" ${thin}/>
  <path d="M0,86 h480 v24 h-480z" fill="#e9c98a"/>
  <path d="M0,96 q40,-8 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 v14 h-480z" fill="#8fc8f0"/>
  <g transform="translate(250 0)"><path d="M-76,88 l8,-20 h136 l8,20z" fill="#d9a86c" ${thin}/><path d="M-54,68 l7,-18 h94 l7,18z" fill="#e3b57a" ${thin}/><path d="M-32,50 l6,-16 h52 l6,16z" fill="#eec48c" ${thin}/><path d="M-12,34 v-12 h24 v12z" fill="#f6d4a0" ${thin}/>
    <path d="M-8,88 l5,-54 h6 l5,54z" fill="#c8935a" ${fine}/></g>
  <g transform="translate(374 0)"><path d="M0,88 q6,-26 -2,-46" fill="none" ${S}/><path d="M-2,42 q-22,-14 -34,2 M-2,42 q-10,-22 -28,-16 M-2,42 q4,-22 24,-20 M-2,42 q20,-10 32,6" fill="none" stroke="#3f8f5a" stroke-width="6" stroke-linecap="round"/></g>
  <g transform="translate(436 58) rotate(8)"><rect x="-22" y="-26" width="44" height="52" rx="8" fill="#d9a86c" ${thin}/><path d="M-12,-14 l6,4 l-6,4 M2,-14 v8 M10,-14 l-5,8 M-12,2 v8 M-4,2 l6,4 l-6,4 M10,2 v8 M-12,16 l6,0 M2,14 l6,4" fill="none" ${fine}/></g>
  ${pupil(150, "smile", 1)}`);

// The edge of space: a ringed planet, a rocket, and Mochi in a helmet.
study["space-edge"] = band(`<rect width="480" height="110" fill="#2f3a78"/><ellipse cx="300" cy="55" rx="210" ry="34" fill="#5a4fa8" opacity="0.45" transform="rotate(-10 300 55)"/>
  <g fill="#fff"><circle cx="30" cy="20" r="2"/><circle cx="96" cy="88" r="1.8"/><circle cx="150" cy="16" r="2.2"/><circle cx="214" cy="92" r="1.8"/><circle cx="262" cy="22" r="2"/><circle cx="440" cy="18" r="2.2"/><circle cx="462" cy="84" r="1.8"/><circle cx="330" cy="96" r="2"/></g>
  ${spark(200, 30, 7, "#fff3a8")}${spark(404, 92, 6, "#fff3a8")}${spark(58, 60, 5, "#fff3a8")}
  <g transform="translate(350 50) rotate(-16)"><ellipse rx="52" ry="11" fill="none" stroke="#ffd98a" stroke-width="7"/><circle r="28" fill="#ffb37a" ${thin}/><path d="M-26,-8 q26,10 52,0 M-24,10 q24,8 48,-2" fill="none" stroke="#f08a5a" stroke-width="5" stroke-linecap="round"/><path d="M-52,0 a52,11 0 0 0 104,0" fill="none" stroke="#ffd98a" stroke-width="7"/></g>
  <g transform="translate(120 46)"><circle r="17" fill="#7fc4f0" ${thin}/><path d="M-10,-8 q8,-6 12,2 q-4,8 -12,4z M2,6 q8,-2 10,6 q-6,4 -10,-2z" fill="#7cc48a"/></g>
  <g transform="translate(446 52) rotate(32)"><path d="M0,-26 q16,14 12,40 h-24 q-4,-26 12,-40z" fill="#fffdf8" ${thin}/><circle cy="-4" r="6" fill="#7fc4f0" ${fine}/><path d="M-12,8 l-10,12 l10,-2z M12,8 l10,12 l-10,-2z" fill="#f0586a" ${fine}/><path d="M-6,16 q6,18 12,0z" fill="#ffd34d" ${fine}/></g>
  ${mochi({ x: 226, y: 56, s: 0.5, r: -10, face: "happy", look: 1, arms: "up", shadow: false, extra: `<circle cx="0" cy="-6" r="66" fill="#bfe6ff" opacity="0.25" ${thin}/><path d="M-44,-44 q12,-14 30,-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>` })}`);

for (const [id, svg] of Object.entries(study)) writeFileSync(`${out}/study/${id}.svg`, svg);
console.log(Object.keys(art).join(" "), "|", Object.keys(study).join(" "));
