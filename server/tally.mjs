// How many times each game has been played and each Mochi TV episode watched, by every player together. Only the
// totals are kept, never who: <data>/tally.json is { games: { id: n }, shows: { id: n } }. A game counts when its
// result comes back (POST /api/play), an episode when half of it has played (POST /api/watch). Like shows.mjs it is
// kept in memory and written whole, one write after another, which is right for the one server instance.
import fs from "node:fs/promises";
import path from "node:path";

const KINDS = ["games", "shows"];

export function createTally({ dir, log = console } = {}) {
  const file = path.join(dir, "tally.json");
  let counts = null;
  let loading = null;
  let writing = Promise.resolve();

  async function load() {
    let saved = null;
    try {
      saved = JSON.parse(await fs.readFile(file, "utf8"));
    } catch (error) {
      if (error.code !== "ENOENT") log.warn("tally: tally.json could not be read:", error.message);
    }
    counts = {};
    for (const kind of KINDS) {
      counts[kind] = {};
      for (const [id, n] of Object.entries(saved?.[kind] ?? {})) if (Number.isSafeInteger(n) && n > 0) counts[kind][id] = n;
    }
  }
  const ready = () => (loading ??= load());

  function save() {
    const data = JSON.stringify(counts);
    writing = writing
      .then(async () => {
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(`${file}.tmp`, data);
        await fs.rename(`${file}.tmp`, file);
      })
      .catch((error) => log.error("tally: tally.json was not saved:", error.message));
    return writing;
  }

  /** One more play of the game (kind "games") or view of the episode (kind "shows") `id`. The caller checks the id. */
  async function add(kind, id) {
    await ready();
    if (!KINDS.includes(kind)) throw new Error(`tally: no kind ${kind}`);
    counts[kind][id] = (counts[kind][id] ?? 0) + 1;
    await save();
  }

  /** The totals of one kind: { id: n }, a copy. */
  async function of(kind) {
    await ready();
    return { ...counts[kind] };
  }

  return { add, of, flush: () => writing };
}
