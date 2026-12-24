// Copies the sound novel "しわよせ" (Shiwayose; its own repository, tenkoro614/noveality) into the game, where it is
// played in the Play sheet with the pet beside the reader (public/games/shiwayose.js):
//   node scripts/sync-shiwayose.mjs [path of the noveality checkout]     (by default the folder beside this one)
// The novel is never edited here. Its files are copied as they are, except that the page drops its links to a web
// font service: this site loads nothing from anybody else, so the novel uses the reader's own Mincho and round Gothic.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const from = path.resolve(process.argv[2] ?? path.join(root, "..", "noveality"));
const to = path.join(root, "public/games/shiwayose");
const FILES = ["css/style.css", "js/ui.js", "js/story.js", "js/story.en.js", "js/sound.js", "js/scenes.js", "js/engine.js"];

const git = (...args) => execFileSync("git", ["-C", from, ...args], { encoding: "utf8" }).trim();
if (git("status", "--porcelain", "--", "index.html", ...FILES)) throw new Error("the novel has changes that are not committed: commit them there first");
const commit = git("rev-parse", "HEAD");

rmSync(to, { recursive: true, force: true });
for (const file of FILES) {
  mkdirSync(path.dirname(path.join(to, file)), { recursive: true });
  cpSync(path.join(from, file), path.join(to, file));
}
cpSync(path.join(from, "LICENSE"), path.join(to, "LICENSE.txt"));
const page = readFileSync(path.join(from, "index.html"), "utf8").replace(/^<link [^>]*https:\/\/fonts\.[^>]*>\n/gm, "");
if (/https?:\/\//.test(page)) throw new Error("the page still loads something from another site");
writeFileSync(path.join(to, "index.html"), page);
writeFileSync(path.join(to, "README.md"), `# しわよせ (Shiwayose)

A sound novel in Japanese and English, copied from its own repository (tenkoro614/noveality) at commit
\`${commit}\` by \`node scripts/sync-shiwayose.mjs\`. **Do not edit these files here**: change the novel in its
repository, then run the script again.

The page is framed by \`public/games/shiwayose.js\`, which reads where the reader is through the novel's own
\`window.__novel\`. The code is under the MIT License (\`LICENSE.txt\`). The story text and the names "しわよせ" and
"Shiwayose" are not: they stay with the author (see \`ASSETS-LICENSE.md\` at the top of this repository).
`);
console.log(`copied ${FILES.length + 1} files at ${commit.slice(0, 7)}`);
