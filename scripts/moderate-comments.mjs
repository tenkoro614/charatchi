// Looks after the comments players' pets leave under the episodes of Mochi TV (server/shows.mjs keeps them in
// <data>/shows/<episode>.json). Run it against the data folder while the server is stopped, or restart the server
// afterwards: the server reads these files once, when it starts.
//   node scripts/moderate-comments.mjs [data-dir]                     list every comment; reported ones are marked
//   node scripts/moderate-comments.mjs [data-dir] restore <id>        show a reported comment again
//   node scripts/moderate-comments.mjs [data-dir] delete <id>         remove a comment (and its picture) for good
// The data folder defaults to CHARATCHI_DATA_DIR, or ./data.
import fs from "node:fs/promises";
import path from "node:path";
import { SHOW_IDS } from "../public/shows/feed.js";

const args = process.argv.slice(2);
const dir = path.resolve(args[0] && !["restore", "delete"].includes(args[0]) ? args.shift() : process.env.CHARATCHI_DATA_DIR || "data");
const [action, id] = args;
if (action && (!["restore", "delete"].includes(action) || !/^c[0-9a-f]{12}$/.test(id ?? ""))) {
  console.error("usage: moderate-comments.mjs [data-dir] [restore <id> | delete <id>]");
  process.exit(1);
}

const fileOf = (show) => path.join(dir, "shows", `${show}.json`);
const read = async (show) => JSON.parse(await fs.readFile(fileOf(show), "utf8").catch(() => '{"likes":[],"comments":[]}'));

let found = false;
for (const show of SHOW_IDS) {
  const book = await read(show);
  if (!action) {
    console.log(`\n${show}: ${book.likes.length} likes, ${book.comments.length} comments`);
    for (const c of book.comments) {
      const mark = c.hidden ? `REPORTED ×${c.reports?.length ?? 1}, hidden` : "shown";
      console.log(`  ${c.id}  [${mark}]  ${c.name?.en ?? "?"}  ${new Date(c.at).toISOString().slice(0, 10)}\n      ja: ${c.text.ja}\n      en: ${c.text.en}`);
    }
    continue;
  }
  const comment = book.comments.find((c) => c.id === id);
  if (!comment) continue;
  found = true;
  if (action === "restore") {
    delete comment.hidden;
    delete comment.reports;
  } else {
    book.comments = book.comments.filter((c) => c !== comment);
    await fs.rm(path.join(dir, "shows", "avatars", `${id}.webp`), { force: true });
  }
  await fs.writeFile(fileOf(show), JSON.stringify(book));
  console.log(`${action === "restore" ? "Restored" : "Deleted"} ${id} under ${show}. Restart the server so it reads the change.`);
}
if (action && !found) {
  console.error(`No comment ${id} in ${dir}/shows.`);
  process.exit(1);
}
