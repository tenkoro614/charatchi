// Mochi TV, the part every player shares: who liked an episode, and what the players' pets wrote under it.
// One file per episode in <data>/shows/<id>.json ({ likes: [who], comments: [...] }), with the little pictures of
// the pets who commented beside it in <data>/shows/avatars/. All of it is kept in memory and written whole, which
// is right for one server instance (deploy.sh runs one); more instances would need a database instead.
//
// A player is known here only by `who` (the name of their save folder). It never leaves the server: other players
// see the pet's form name and a short tag made from a hash of it.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { FEED, MOCHI, SHOW_IDS, episodeOf, likesAt } from "../public/shows/feed.js";
import { AppError } from "./errors.mjs";

export const COMMENT_LIMITS = Object.freeze({ ja: 60, en: 120, shown: 60 });

const tagOf = (who) => crypto.createHash("sha256").update(`mochi-tv:${who}`).digest("hex").slice(0, 4).toUpperCase();

/**
 * A comment as it may be shown to everybody, or null: both languages, short, one line, and nothing that looks like
 * an address, a link or a number to call. The AI writes these from the episode alone; this is the second lock.
 */
export function cleanComment(text) {
  const out = {};
  for (const lang of ["ja", "en"]) {
    const line = String(text?.[lang] ?? "").replace(/\s+/g, " ").trim();
    if (!line || [...line].length > COMMENT_LIMITS[lang]) return null;
    if (/https?:|www\.|[@＠#＃<>]|\d{5,}|\.(com|net|jp|app|io)\b/i.test(line)) return null;
    out[lang] = line;
  }
  return out;
}

export function createShows({ dir, now = Date.now, log = console } = {}) {
  const root = path.join(dir, "shows");
  const avatars = path.join(root, "avatars");
  const books = new Map(); // show id → { likes: Set, comments: [] }
  let loading = null;
  let writing = Promise.resolve();

  async function load() {
    await fs.mkdir(avatars, { recursive: true });
    for (const id of SHOW_IDS) {
      let saved = null;
      try {
        saved = JSON.parse(await fs.readFile(path.join(root, `${id}.json`), "utf8"));
      } catch (error) {
        if (error.code !== "ENOENT") log.warn(`shows: ${id}.json could not be read:`, error.message);
      }
      books.set(id, {
        likes: new Set(Array.isArray(saved?.likes) ? saved.likes.map(String) : []),
        comments: Array.isArray(saved?.comments) ? saved.comments.filter((c) => c?.id && c.who && c.text) : [],
      });
    }
  }
  const ready = () => (loading ??= load());

  /** Write one episode's file whole, one write after another so two never cross. */
  function save(id) {
    const book = books.get(id);
    const file = path.join(root, `${id}.json`);
    const data = JSON.stringify({ likes: [...book.likes], comments: book.comments });
    writing = writing
      .then(async () => {
        await fs.writeFile(`${file}.tmp`, data);
        await fs.rename(`${file}.tmp`, file);
      })
      .catch((error) => log.error(`shows: ${id}.json was not saved:`, error.message));
    return writing;
  }

  function bookOf(id) {
    const book = books.get(id);
    if (!book) throw new AppError("invalid");
    return book;
  }

  const visible = (book, who) => book.comments.filter((c) => !c.hidden || c.who === who);

  /** Every episode as the phone lists it for the player `who`. */
  async function summary(who) {
    await ready();
    return FEED.map((episode) => {
      const book = books.get(episode.id);
      return {
        id: episode.id,
        likes: likesAt(episode, now()) + book.likes.size,
        liked: book.likes.has(who),
        comments: episode.comments.length + visible(book, who).length,
      };
    });
  }

  /** The comments under an episode: the player's own pet first, then other pets (newest first), then the mochi of the world. */
  async function comments(id, who) {
    await ready();
    const episode = episodeOf(id);
    const book = bookOf(id);
    const pets = visible(book, who)
      .sort((a, b) => Number(b.who === who) - Number(a.who === who) || b.at - a.at)
      .slice(0, COMMENT_LIMITS.shown)
      .map((c) => ({
        id: c.id,
        name: c.name,
        tag: tagOf(c.who),
        avatar: c.avatar ? `/media/shows/${c.id}.webp?v=${c.at}` : "/assets/happy.png",
        text: c.text,
        at: c.at,
        mine: c.who === who,
      }));
    const world = episode.comments.map((c, i) => ({
      id: `world-${i}`,
      name: MOCHI[c.by],
      cast: c.by, // its face opens its page in みんな
      avatar: `/fighters/${c.by}/win.webp`,
      text: { ja: c.ja, en: c.en },
      likes: c.likes,
      creator: c.by === episode.channel.by,
      world: true,
    }));
    return [...pets, ...world];
  }

  async function like(id, who, on) {
    await ready();
    const book = bookOf(id);
    if (on ? book.likes.has(who) : !book.likes.has(who)) return;
    if (on) book.likes.add(who);
    else book.likes.delete(who);
    await save(id);
  }

  /**
   * The pet of `who` writes under an episode. A pet has one comment per episode: a new one takes the old one's place.
   * `picture` is a small image of the pet (a Buffer, webp) or null for the first form, whose picture every player has.
   */
  async function post(id, who, { name, text, picture = null }) {
    await ready();
    const book = bookOf(id);
    const clean = cleanComment(text);
    if (!clean) throw new AppError("invalid");
    await remove(id, who, { write: false });
    const comment = {
      id: `c${crypto.randomBytes(6).toString("hex")}`,
      who,
      name: { ja: String(name?.ja ?? "").slice(0, 40), en: String(name?.en ?? "").slice(0, 60) },
      text: clean,
      at: now(),
      avatar: Boolean(picture),
    };
    if (picture) await fs.writeFile(path.join(avatars, `${comment.id}.webp`), picture);
    book.comments.push(comment);
    await save(id);
    return comment;
  }

  async function remove(id, who, { write = true } = {}) {
    const book = bookOf(id);
    const gone = book.comments.filter((c) => c.who === who);
    if (!gone.length) return;
    book.comments = book.comments.filter((c) => c.who !== who);
    await Promise.all(gone.map((c) => fs.rm(path.join(avatars, `${c.id}.webp`), { force: true })));
    if (write) await save(id);
  }

  /** A player says a comment should not be there: it is hidden from everybody at once, until someone looks at it. */
  async function report(id, commentId, who) {
    await ready();
    const book = bookOf(id);
    const comment = book.comments.find((c) => c.id === commentId);
    if (!comment || comment.who === who) throw new AppError("invalid");
    comment.hidden = true;
    comment.reports = [...new Set([...(comment.reports ?? []), who])].slice(0, 20);
    log.warn(`shows: comment ${comment.id} under ${id} was reported and hidden`);
    await save(id);
  }

  /** A player is gone: so are their pet's comments and their likes. */
  async function forget(who) {
    await ready();
    for (const id of SHOW_IDS) {
      const book = books.get(id);
      const liked = book.likes.delete(who);
      const wrote = book.comments.some((c) => c.who === who);
      if (wrote) await remove(id, who, { write: false });
      if (liked || wrote) await save(id);
    }
  }

  /** The file of a comment's picture, or null if there is no such comment to show. */
  async function avatarFile(commentId) {
    await ready();
    for (const book of books.values()) {
      if (book.comments.some((c) => c.id === commentId && c.avatar)) return path.join(avatars, `${commentId}.webp`);
    }
    return null;
  }

  return { summary, comments, like, post, report, forget, avatarFile, flush: () => writing };
}
