// しわよせ (Shiwayose): a sound novel, read with the pet beside you. The novel is a page of its own, bundled untouched
// in ./shiwayose/ (scripts/sync-shiwayose.mjs copies it from its repository) and shown here over the whole screen. The
// pet sits in the bar above it, sees what the reader sees (the novel's own window.__novel says which scene it is) and
// says how that feels. Reaching one of the ten endings is the result of the game; the novel keeps its own bookmark in
// the browser, so closing it halfway loses nothing.
import { soundOn, play } from "../sound.js";
import { t, lang } from "../i18n.js";
import { el } from "../fx.js";
import { CharacterView } from "../character.js";

const PAGE = "/games/shiwayose/index.html";
const LOOK_MS = 250; // how often the pet looks at the page

/** The ten endings, and the ones that end well (the novel's own list, in public/games/shiwayose/js/story.js). */
export const ENDING_IDS = Object.freeze(["e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "e10"]);
export const GOOD_ENDINGS = Object.freeze(["e4", "e7", "e8", "e9"]);

/** Scene of the novel → what the pet whispers there (novel.pet.<key>) and its face. A scene not here leaves it as it was. */
export const WHISPERS = Object.freeze({
  pro: ["mother", "worried"], start: ["umbrella", "curious"], meet: ["station", "neutral"], minato: ["minato", "calm"], fuku: ["gyoza", "happy"],
  call: ["phone", "worried"], exitW: ["window", "worried"], exitF: ["leave", "curious"], exitK: ["leave", "curious"],
  park: ["park", "worried"], drive: ["road", "surprised"], drive1: ["road", "surprised"], driveS: ["road", "surprised"], old: ["dark", "worried"],
  gate: ["house", "calm"], dining: ["supper", "hungry"], upstairs: ["doors", "worried"], cellar: ["ledger", "curious"], porch: ["stars", "happy"], dawn: ["dawn", "neutral"],
});

/** What a night in the novel comes to: which ending, and how many recommendations were followed and refused. */
export const resultOf = (S) => ({ ending: S.end, refused: Math.min(30, S.r), followed: Math.min(30, S.f) });

/** Loads the novel and waits until it has opened. */
function openNovel(frame, signal) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + 15_000;
    const check = () => {
      if (signal.aborted) return reject(signal.reason);
      const view = frame.contentWindow;
      if (view?.__novel) return resolve(view);
      if (Date.now() > deadline) return reject(new Error(t("novel.loadFailed")));
      setTimeout(check, 100);
    };
    check();
    frame.src = PAGE;
  });
}

export function startShiwayose(area, { form, signal }) {
  return new Promise((resolve, reject) => {
    // ---- the cover: what kind of story it is, before it starts
    const cover = el("div", "novel-cover");
    const face = el("div", "novel-cover-pet");
    new CharacterView(face).setForm(form);
    const ask = el("p", "novel-ask", t("novel.ask"));
    const begin = el("button", "primary-btn", t("novel.begin"));
    begin.type = "button";
    cover.append(ask, face, el("p", "novel-warning", t("novel.warning")), begin);
    area.replaceChildren(cover);

    let timer = null;
    let screen = null;
    const tidy = () => {
      clearInterval(timer);
      screen?.remove(); // takes the page, and its sound, with it
    };
    signal.addEventListener("abort", () => { tidy(); reject(signal.reason ?? new DOMException("aborted", "AbortError")); }, { once: true });

    begin.addEventListener("click", async () => {
      begin.disabled = true;
      play("select");
      screen = el("div", "novel-screen");
      const bar = el("div", "novel-bar");
      const petBox = el("div", "novel-pet");
      const pet = new CharacterView(petBox);
      pet.setForm(form);
      const line = el("p", "novel-say", t("novel.pet.cover"));
      line.setAttribute("role", "status");
      const leave = el("button", "novel-leave", t("novel.leave"));
      leave.type = "button";
      bar.append(petBox, line, leave);
      const frame = el("iframe", "novel-frame");
      frame.title = t("play.shiwayose");
      screen.append(bar, frame);
      area.replaceChildren(screen);

      let result = null; // the last ending reached in this sitting
      leave.addEventListener("click", () => {
        if (!result) return area.closest("dialog").close(); // the novel has kept the page
        tidy();
        resolve(result);
      });

      let novel;
      try {
        novel = await openNovel(frame, signal);
      } catch (error) {
        if (signal.aborted) return;
        tidy();
        return reject(error);
      }
      const { __novel: book, document: page } = novel;
      book.setLang(lang());
      if (book.P.opt.mute !== !soundOn()) page.getElementById("b-mute").click(); // as loud, or as quiet, as the game around it
      frame.focus();

      const say = (key, mood) => {
        const text = t(`novel.pet.${key}`);
        if (line.textContent === text) return;
        line.textContent = text;
        pet.setMood(mood);
      };
      const app = page.getElementById("app");
      let nights = book.P.runs;
      timer = setInterval(() => {
        if (book.P.runs > nights) {
          nights = book.P.runs;
          result = resultOf(book.S);
          leave.textContent = t("novel.finish");
          leave.classList.add("done");
          const good = GOOD_ENDINGS.includes(result.ending);
          return say(good ? "good" : "bad", good ? "happy" : "worried");
        }
        if (app.classList.contains("is-after")) return;
        if (app.classList.contains("is-title")) return say("cover", "neutral");
        const whisper = WHISPERS[book.S.node];
        if (whisper) say(...whisper);
      }, LOOK_MS);
    });
  });
}
