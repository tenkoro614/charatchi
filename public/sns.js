// もちグラム (Mochigram): the photo app where the mochi of the world show off their sparkling lives
// (public/sns/posts.js has every post, public/sns/pictures.js draws its picture). The sheet is one feed, newest
// first: who posted and where, the picture, a heart, the caption and its hashtags, and the comments under it,
// which is where the showing-off comes apart. A button above the feed swaps it for the chart of who feels what about
// whom (public/sns/chart.js). The pet sits at the bottom and says how the post in view makes it feel.
// The server keeps only the day the app was last opened and the hearts given (server/sns.mjs).
import { api } from "./api.js";
import { t, pick, local, lang } from "./i18n.js";
import { CharacterView } from "./character.js";
import { icon } from "./icons.js";
import { el } from "./fx.js";
import { MOCHI } from "./shows/feed.js";
import { ACCOUNTS, timeline, dayKey, commentCount } from "./sns/posts.js";
import { paint, loadPictures } from "./sns/pictures.js";

const $ = (id) => document.getElementById(id);
const DAY = 86_400_000;
const PHOTO = 720; // a picture's side in pixels: sharp on a phone, and light enough to keep thirty of them
const DOUBLE_TAP = 320; // two taps on a picture within this many ms are a heart
const IN_VIEW = 0.7; // how much of a picture has to show for the pet to be looking at it

let host = null; // { form(), sns(), onChanged(result) } from app.js
let pet = null; // the pet at the bottom of the sheet
let open = false;
let bubbleTimer = null;
let remarkTimer = null;
let looking = null; // the post whose picture fills the view
let quietUntil = 0; // the pet's hello is not talked over
let fresh = new Set(); // the posts that came out since the app was last opened
let remarked = new Set(); // the posts the pet has spoken of, this time the sheet is open
let liked = new Set();
let painter = null; // draws a picture as its post comes near
let reader = null; // has the pet speak of the picture in view
const photos = new Map(); // "<post id>/<lang>" → the address of the picture, once drawn

// ------------------------------------------------------------------ the pet

function say(text, face = null, ms = 4200) {
  const node = $("sns-bubble");
  clearTimeout(bubbleTimer);
  if (face) pet?.react(face, ms);
  node.textContent = text;
  node.hidden = false;
  node.classList.remove("pop");
  void node.offsetWidth;
  node.classList.add("pop");
  bubbleTimer = setTimeout(() => (node.hidden = true), ms);
}

/** Stop watching the feed: it is going away. */
function leaveFeed() {
  clearTimeout(remarkTimer);
  painter?.disconnect();
  reader?.disconnect();
}

/** The pet looks at a post (or at none): once one has been in view for a moment it says what it feels, once. */
function lookAt(post) {
  clearTimeout(remarkTimer);
  looking = post?.id ?? null;
  if (!post || remarked.has(post.id)) return;
  remarkTimer = setTimeout(() => {
    if (!open) return;
    remarked.add(post.id);
    say(local(post.remark), post.remark.face, 5200);
  }, Math.max(900, quietUntil - performance.now()));
}

// ------------------------------------------------------------------ a post

const nameOf = (id) => local(MOCHI[id]);
const count = (n) => n.toLocaleString("en-US");

function avatar(id, cls) {
  const img = el("img", cls);
  img.src = `/fighters/${id}/win.webp`;
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  return img;
}

function when(post, now) {
  const days = Math.max(0, Math.round((Date.parse(`${dayKey(now)}T00:00:00Z`) - Date.parse(`${post.released}T00:00:00Z`)) / DAY));
  return days === 0 ? t("sns.today") : days === 1 ? t("sns.yesterday") : t("sns.daysAgo", { n: days });
}

/** The picture of a post as an address an <img> can show. Drawn once for each language, when first asked for. */
function photoOf(post) {
  const key = `${post.id}/${lang()}`;
  if (!photos.has(key)) {
    photos.set(key, (async () => {
      const language = lang();
      const { images, sprites } = await loadPictures([post.id]);
      const canvas = Object.assign(document.createElement("canvas"), { width: PHOTO, height: PHOTO });
      paint(canvas.getContext("2d"), post.id, images, sprites, language);
      const blob = await new Promise((done) => canvas.toBlob(done, "image/webp", 0.92));
      return blob ? URL.createObjectURL(blob) : canvas.toDataURL();
    })());
  }
  return photos.get(key);
}

function commentNode(comment, reply = false) {
  const row = el("li", reply ? "sns-comment reply" : "sns-comment");
  const says = el("div", "sns-says");
  const words = el("p");
  words.append(el("b", "", nameOf(comment.by)), " ", local(comment));
  says.append(words);
  if (!reply && comment.likes) {
    const hearts = el("small", "sns-comment-likes");
    hearts.append(icon("heart"), ` ${count(comment.likes)}`);
    says.append(hearts);
  }
  if (comment.replies?.length) {
    const replies = el("ul", "sns-replies");
    for (const one of comment.replies) replies.append(commentNode(one, true));
    says.append(replies);
  }
  row.append(avatar(comment.by, "sns-avatar small"), says);
  return row;
}

function paintLikes(node, post) {
  const on = liked.has(post.id);
  const heart = node.querySelector(".sns-like");
  heart.replaceChildren(icon(on ? "heart" : "heart-off"));
  heart.setAttribute("aria-pressed", String(on));
  heart.setAttribute("aria-label", t(on ? "sns.unlike" : "sns.like"));
  node.querySelector(".sns-likes").textContent = t("sns.likes", { n: count(post.likes + (on ? 1 : 0)) });
}

async function like(post, node, on) {
  if (on) {
    const frame = node.querySelector(".sns-picture");
    frame.classList.remove("hearted");
    void frame.offsetWidth;
    frame.classList.add("hearted");
  }
  if (liked.has(post.id) === on) return;
  if (on) liked.add(post.id);
  else liked.delete(post.id);
  paintLikes(node, post);
  if (on) pet?.react("happy", 1400);
  try {
    host.onChanged(await api("/api/sns/like", { post: post.id, on }));
  } catch {
    if (on) liked.delete(post.id);
    else liked.add(post.id);
    paintLikes(node, post);
  }
}

function postNode(post, now) {
  const node = el("article", "sns-post");
  node.dataset.post = post.id;

  const head = el("header", "sns-by");
  const who = el("div", "sns-who");
  who.append(el("b", "", nameOf(post.by)), el("small", "", [ACCOUNTS[post.by], post.place && local(post.place)].filter(Boolean).join(" ・ ")));
  head.append(avatar(post.by, "sns-avatar"), who);
  if (fresh.has(post.id)) head.append(el("span", "sns-new", "NEW"));

  const frame = el("button", "sns-picture");
  frame.type = "button";
  const photo = el("img", "sns-photo");
  photo.alt = t("sns.picture", { name: nameOf(post.by) });
  const burst = el("span", "sns-burst");
  burst.append(icon("heart"));
  frame.append(photo, burst);
  let tapped = 0;
  frame.addEventListener("click", () => {
    const at = performance.now();
    if (at - tapped < DOUBLE_TAP) like(post, node, true);
    tapped = at;
  });

  const bar = el("div", "sns-bar");
  const heart = el("button", "sns-like");
  heart.type = "button";
  heart.addEventListener("click", () => like(post, node, !liked.has(post.id)));
  const talk = el("span", "sns-talk");
  talk.append(icon("chat"), ` ${commentCount(post)}`);
  bar.append(heart, el("b", "sns-likes"), talk, el("span", "sns-when", when(post, now)));

  const caption = el("p", "sns-caption");
  caption.append(el("b", "", nameOf(post.by)), " ", local(post.caption));
  for (const tag of post.tags) caption.append(" ", el("span", "sns-tag", `#${local(tag).replaceAll(" ", "")}`));

  // The first comment is always there to read; the rest open with a tap.
  const list = el("ul", "sns-comments");
  post.comments.forEach((comment, i) => {
    const row = commentNode(comment);
    row.hidden = i > 0;
    list.append(row);
  });
  node.append(head, frame, bar, caption, list);
  if (post.comments.length > 1) {
    const more = el("button", "sns-more", t("sns.comments.more", { n: commentCount(post) }));
    more.type = "button";
    more.setAttribute("aria-expanded", "false");
    more.addEventListener("click", () => {
      const opened = more.getAttribute("aria-expanded") !== "true";
      more.setAttribute("aria-expanded", String(opened));
      more.textContent = opened ? t("sns.comments.less") : t("sns.comments.more", { n: commentCount(post) });
      [...list.children].forEach((row, i) => (row.hidden = !opened && i > 0));
    });
    node.append(more);
  }
  paintLikes(node, post);
  return node;
}

// ------------------------------------------------------------------ the chart

/** The feed gives way to the chart; its back button brings the feed again. */
async function showChart(posts, now) {
  const { chartNode } = await import("./sns/chart.js"); // the cast's settings are only fetched when asked for
  if (!open) return;
  leaveFeed();
  looking = null;
  const head = el("div", "chart-head");
  const back = el("button", "icon-btn small");
  back.type = "button";
  back.setAttribute("aria-label", t("chart.back"));
  back.append(icon("arrow-left"));
  head.append(back, el("h3", "", t("chart.title")));
  back.addEventListener("click", () => {
    render(posts, now);
    $("sns-body").querySelector(".chart-open").focus({ preventScroll: true });
  });
  const flipped = (inside) => say(t(inside ? "chart.pet.inside" : "chart.pet.outside"), inside ? "surprised" : "curious");
  $("sns-body").replaceChildren(head, chartNode(flipped));
  $("sns-body").scrollTop = 0;
  back.focus({ preventScroll: true });
  say(t("chart.hint"), "curious");
}

function chartButton(posts, now) {
  const button = el("button", "chart-open");
  button.type = "button";
  const words = el("span");
  words.append(el("b", "", t("chart.open")), el("small", "", t("chart.open.sub")));
  const faces = el("span", "chart-open-faces");
  faces.append(...["mochi", "rocket", "sushi"].map((id) => avatar(id, "sns-avatar small")));
  button.append(faces, words, icon("point-right"));
  button.addEventListener("click", () => showChart(posts, now).catch(() => {}));
  return button;
}

// ------------------------------------------------------------------ the feed

function render(posts, now) {
  const body = $("sns-body");
  const byId = new Map(posts.map((post) => [post.id, post]));
  leaveFeed();
  painter = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      painter.unobserve(entry.target);
      photoOf(byId.get(entry.target.dataset.post)).then((src) => (entry.target.querySelector(".sns-photo").src = src)).catch(() => {});
    }
  }, { root: body, rootMargin: "800px 0px" });
  reader = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const post = byId.get(entry.target.closest(".sns-post").dataset.post);
      if (entry.intersectionRatio >= IN_VIEW) lookAt(post);
      else if (looking === post.id) lookAt(null);
    }
  }, { root: body, threshold: IN_VIEW });

  const feed = el("div", "sns-feed");
  for (const post of posts) {
    const node = postNode(post, now);
    feed.append(node);
    painter.observe(node);
    reader.observe(node.querySelector(".sns-picture"));
  }
  feed.append(el("p", "sns-end", t("sns.end")));

  // Along the top: everybody who has posted, newest first. A tap goes to their post.
  const faces = el("div", "sns-faces");
  const shown = new Set();
  for (const post of posts) {
    if (shown.has(post.by)) continue;
    shown.add(post.by);
    const face = el("button", fresh.has(post.id) ? "sns-face new" : "sns-face");
    face.type = "button";
    face.append(avatar(post.by, "sns-avatar"), el("span", "", nameOf(post.by)));
    face.addEventListener("click", () => feed.querySelector(`[data-post="${post.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    faces.append(face);
  }
  body.replaceChildren(el("p", "sns-tagline", t("sns.tagline")), chartButton(posts, now), faces, feed);
  body.scrollTop = 0;
}

function close() {
  if (!open) return;
  open = false;
  clearTimeout(bubbleTimer);
  leaveFeed();
  if ($("sns-dialog").open) $("sns-dialog").close();
}

export const closeSns = close;

export function initSns(options) {
  host = options;
  $("sns-dialog").addEventListener("close", close);
  $("sns-close").addEventListener("click", close);
}

export function openSns() {
  if (open || !host) return;
  open = true;
  const now = Date.now();
  const mine = host.sns() ?? { read: "", liked: [] };
  const posts = timeline(now);
  liked = new Set(mine.liked);
  remarked = new Set();
  // To somebody who has never opened it everything is new, so nothing wears the mark.
  fresh = new Set(mine.read ? posts.filter((post) => post.released > mine.read).map((post) => post.id) : []);
  $("sns-dialog").showModal();
  pet ??= new CharacterView($("sns-char"));
  pet.setForm(host.form());
  pet.setMood("curious");
  $("sns-bubble").hidden = true;
  render(posts, now);
  quietUntil = performance.now() + 3400;
  say(pick(fresh.size ? "sns.hello.new" : "sns.hello"), "excited", 3200);
  api("/api/sns/read", {}).then(host.onChanged).catch(() => {});
}
