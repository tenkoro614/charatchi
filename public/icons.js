// Drawn icons instead of emoji. Text anywhere in the app may still use an emoji as a short icon token
// (dictionaries, game code, speech lines); every such character is swapped for the matching drawing from
// /assets/icons.svg as soon as it lands in the page, so no screen shows a platform emoji.

export const ICONS = {
  "🍙": "memory", "🎾": "ball", "📔": "diary", "⚙": "gear", "⚡": "bolt", "💬": "chat", "📷": "camera",
  "💗": "heart", "💕": "heart", "💖": "heart", "♥": "heart", "💛": "heart-yellow", "♡": "heart-off",
  "✨": "sparkle", "⭐": "star", "🌟": "star", "★": "star", "🎵": "note", "🎶": "note",
  "💦": "sweat", "💧": "drop", "❗": "exclaim", "❓": "question", "🌸": "flower", "💢": "anger",
  "💤": "zzz", "😴": "zzz", "☀": "sun", "🌙": "moon", "🌇": "sunset",
  "😊": "smile", "😋": "yum", "😮": "surprised", "🎈": "balloon",
  "✊": "rock", "✌": "scissors", "✋": "paper",
  "👉": "point-right", "👈": "point-left", "☝": "point-up", "⬅": "arrow-left", "➡": "arrow-right",
  "👀": "eyes", "☁": "cloud", "🔒": "lock", "✕": "close",
  "🎮": "gamepad", "🥊": "glove", "🏁": "flag", "⚾": "baseball", "🌾": "teaser",
};

/** The drawing that stands for each game: on the game list, and beside a game among the memories. */
export const GAME_ICONS = Object.freeze({
  watch2048: "tiles", mochifight: "glove", mochirace: "flag", mochibaseball: "baseball",
  nekojarashi: "teaser", acchimuite: "point-right", starcatch: "star", mochibottle: "bottle", mochirail: "rail", shiwayose: "umbrella",
});

const TOKEN = new RegExp(`(${Object.keys(ICONS).join("|")})\\uFE0F?`, "gu");
const SVG = "http://www.w3.org/2000/svg";
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "TITLE"]);

/** A drawn icon element by id (see /assets/icons.svg). */
export function icon(id) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "ic");
  svg.setAttribute("aria-hidden", "true");
  svg.dataset.icon = id;
  const use = document.createElementNS(SVG, "use");
  use.setAttribute("href", `/assets/icons.svg#${id}`);
  svg.append(use);
  return svg;
}

function swapText(node) {
  const text = node.nodeValue;
  if (!text || !node.parentNode || SKIP.has(node.parentNode.nodeName) || node.parentNode.closest?.("svg")) return;
  TOKEN.lastIndex = 0;
  if (!TOKEN.test(text)) return;
  const parts = document.createDocumentFragment();
  let last = 0;
  TOKEN.lastIndex = 0;
  for (const match of text.matchAll(TOKEN)) {
    if (match.index > last) parts.append(text.slice(last, match.index));
    parts.append(icon(ICONS[match[1]]));
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.append(text.slice(last));
  node.replaceWith(parts);
}

function sweep(root) {
  if (root.nodeType === Node.TEXT_NODE) return swapText(root);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found = [];
  while (walker.nextNode()) found.push(walker.currentNode);
  found.forEach(swapText);
}

/** Swap every icon token on the page now, and keep doing it as the page changes. */
export function watchIcons(root = document.body) {
  sweep(root);
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") swapText(record.target);
      else record.addedNodes.forEach(sweep);
    }
  }).observe(root, { childList: true, characterData: true, subtree: true });
}
