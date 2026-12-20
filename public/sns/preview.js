// Every picture of もちグラム on one sheet (?lang=en for English, ?only=<post id> for one of them, big).
import { POSTS } from "./posts.js";
import { SIZE, paint, loadPictures } from "./pictures.js";

const query = new URLSearchParams(location.search);
const lang = query.get("lang") === "en" ? "en" : "ja";
const posts = POSTS.filter((post) => !query.get("only") || post.id === query.get("only"));
await document.fonts.load("900 40px 'Hiragino Maru Gothic ProN'").catch(() => {});
const { images, sprites } = await loadPictures(posts.map((post) => post.id));
for (const post of posts) {
  const figure = document.createElement("figure");
  const canvas = Object.assign(document.createElement("canvas"), { width: SIZE * 2, height: SIZE * 2 });
  paint(canvas.getContext("2d"), post.id, images, sprites, lang);
  figure.append(canvas, Object.assign(document.createElement("figcaption"), { textContent: `${post.id} — ${post.about}` }));
  document.getElementById("sheet").append(figure);
}
document.title = `Mochigram pictures (${posts.length})`;
