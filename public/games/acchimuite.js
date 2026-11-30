// Mini-game: あっちむいてホイ / Look That Way! (first to 3 points).
// Mochi plays with its whole body (see actor.js): it counts along, throws its hand out, feints before it
// points, springs when it looks away, and topples when it is caught.
import { play } from "../sound.js";
import { t } from "../i18n.js";
import { wait, el, stamp, clearStamps, confetti, nextButton, replay } from "../fx.js";
import { createActor } from "./actor.js";

const HANDS = {
  rock: { glyph: "✊", key: "game.rock", beats: "scissors" },
  scissors: { glyph: "✌️", key: "game.scissors", beats: "paper" },
  paper: { glyph: "✋", key: "game.paper", beats: "rock" },
};
const handLabel = (h) => `${HANDS[h].glyph} ${t(HANDS[h].key)}`;
const dirGlyph = { left: "⬅️", right: "➡️" };
const pointGlyph = { left: "👈", right: "👉" };
const randomOf = (list) => list[Math.floor(Math.random() * list.length)];
const sideOf = { left: -1, right: 1 };

export async function startAcchimuite(root, ctx) {
  const { name, form, signal, reducedMotion } = ctx;
  root.replaceChildren();

  // Scoreboard
  const top = el("div", "game-top centered");
  const board = el("div", "scoreboard");
  board.setAttribute("role", "img");
  const pips = () => {
    const wrap = el("span", "pips");
    for (let i = 0; i < 3; i++) wrap.append(el("i"));
    return wrap;
  };
  const playerPips = pips();
  const petPips = pips();
  board.append(el("b", "", t("chat.you")), playerPips, el("span", "vs", "VS"), petPips, el("b", "", name));
  top.append(board);

  // Duel stage
  const stage = el("div", "game-stage duel");
  const charBox = el("div", "game-character");
  const actor = createActor(charBox, form, { reducedMotion });
  const { view } = actor;
  view.setMood("curious");
  const playerHand = el("div", "hand-bubble player");
  const petHand = el("div", "hand-bubble pet");
  const playerGlyph = el("span", "glyph", "✊");
  const petGlyph = el("span", "glyph", "✊");
  playerHand.append(playerGlyph);
  petHand.append(petGlyph);
  const fxStage = el("div", "fx-stage");
  stage.append(charBox, playerHand, petHand, fxStage);

  const explain = el("div", "explain");
  explain.setAttribute("aria-live", "polite");
  const head = el("p", "explain-head");
  const facts = el("ul", "explain-facts");
  explain.append(head, facts);
  const buttons = el("div", "game-buttons");
  root.append(top, stage, explain, buttons);

  const score = { player: 0, pet: 0 };
  function updateScore(scored) {
    [...playerPips.children].forEach((pip, i) => pip.classList.toggle("on", i < score.player));
    [...petPips.children].forEach((pip, i) => pip.classList.toggle("on", i < score.pet));
    board.setAttribute("aria-label", t("game.score", { a: score.player, b: score.pet, name }));
    if (scored) {
      const pip = (scored === "player" ? playerPips : petPips).children[score[scored] - 1];
      if (pip) replay(pip, "on");
    }
  }
  function labels(playerLabel, petLabel) {
    playerHand.dataset.label = playerLabel;
    petHand.dataset.label = petLabel;
  }
  function setExplain(text, list = []) {
    head.textContent = text;
    replay(head, "nudge");
    facts.replaceChildren(...list.map((f) => el("li", "", f)));
  }
  function waiting() {
    buttons.className = "game-buttons single";
    buttons.replaceChildren(el("span", "wait-dots", "• • •"));
  }
  function resetHands() {
    for (const h of [playerHand, petHand]) {
      h.className = `hand-bubble ${h === playerHand ? "player" : "pet"}`;
    }
  }
  function choose(options) {
    buttons.className = `game-buttons${options.length === 2 ? " two" : ""}`;
    buttons.replaceChildren();
    return new Promise((resolve, reject) => {
      options.forEach((opt, i) => {
        const b = el("button");
        b.type = "button";
        b.append(el("span", "", opt.icon), el("span", "", opt.label));
        b.addEventListener("click", () => resolve(opt.value), { once: true });
        buttons.append(b);
        if (i === 0) b.focus({ preventScroll: true });
      });
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    });
  }

  updateScore();
  labels(t("chat.you"), name);

  try {
    let tie = false;
    while (score.player < 3 && score.pet < 3) {
      // 1. Janken
      resetHands();
      clearStamps(fxStage);
      view.look(null);
      view.setMood(tie ? "surprised" : "curious");
      labels(t("chat.you"), name);
      playerGlyph.textContent = "✊";
      petGlyph.textContent = "✊";
      setExplain(t(tie ? "acchi.again" : "acchi.pickHand"), [t("acchi.rule")]);
      const mine = await choose(
        ["rock", "scissors", "paper"].map((h) => ({ value: h, icon: HANDS[h].glyph, label: t(HANDS[h].key) })),
      );
      waiting();
      const theirs = randomOf(["rock", "scissors", "paper"]);
      playerHand.classList.add("shaking");
      petHand.classList.add("shaking");
      // Mochi dips on every beat of the count, like the shaking fists.
      if (tie) {
        setExplain(t("acchi.aiko"));
        play("count");
        actor.pump();
        await wait(450, signal);
      } else {
        setExplain(t("acchi.jan"));
        play("count");
        actor.pump();
        await wait(450, signal);
        setExplain(t("acchi.ken"));
        play("count");
        actor.pump();
        await wait(450, signal);
      }
      playerHand.classList.remove("shaking");
      petHand.classList.remove("shaking");
      playerGlyph.textContent = HANDS[mine].glyph;
      petGlyph.textContent = HANDS[theirs].glyph;
      replay(playerHand, "pop");
      replay(petHand, "pop");
      setExplain(t(tie ? "game.sho" : "game.pon"));
      play("pon");
      actor.thrust();
      await wait(750, signal);

      // 2. Tie
      if (mine === theirs) {
        playerHand.classList.remove("pop");
        petHand.classList.remove("pop");
        replay(playerHand, "tie");
        replay(petHand, "tie");
        stamp(fxStage, t("acchi.stamp.tie"), "neutral");
        play("tie");
        view.setMood("surprised");
        actor.hop({ up: 8 });
        setExplain(t("acchi.tieHead"), [t("acchi.sameHands", { hand: handLabel(mine) })]);
        await wait(1900, signal);
        tie = true;
        continue;
      }
      tie = false;

      // 3. Decided
      const playerWon = HANDS[mine].beats === theirs;
      playerHand.classList.remove("pop");
      petHand.classList.remove("pop");
      playerHand.classList.add(playerWon ? "winner" : "loser");
      petHand.classList.add(playerWon ? "loser" : "winner");
      stamp(fxStage, t(playerWon ? "acchi.stamp.win" : "acchi.stamp.lose"), playerWon ? "good" : "bad");
      play(playerWon ? "good" : "bad");
      const [w, l] = playerWon ? [mine, theirs] : [theirs, mine];
      setExplain(t(playerWon ? "acchi.youWonJanken" : "acchi.petWonJanken", { name }), [
        t("acchi.beats", { a: handLabel(w), b: handLabel(l) }),
      ]);
      view.setMood(playerWon ? "worried" : "confident");
      if (playerWon) actor.flinch();
      else actor.hop({ up: 14, times: 2 });
      await wait(2000, signal);

      // 4. Hoi
      resetHands();
      clearStamps(fxStage);
      const pointerHand = playerWon ? playerHand : petHand;
      const pointerGlyph = playerWon ? playerGlyph : petGlyph;
      if (playerWon) {
        labels(`${t("chat.you")} ☝️`, `${name} 👀`);
        playerGlyph.textContent = "☝️";
        petGlyph.textContent = "👀";
      } else {
        labels(`${t("chat.you")} 👀`, `${name} ☝️`);
        playerGlyph.textContent = "👀";
        petGlyph.textContent = "☝️";
      }
      view.setMood(playerWon ? "hesitation" : "confidence");
      let myDir;
      if (playerWon) {
        setExplain(t("acchi.pointHead"), [t("acchi.pointRule", { name })]);
        myDir = await choose([
          { value: "left", icon: "👈", label: t("acchi.point.left") },
          { value: "right", icon: "👉", label: t("acchi.point.right") },
        ]);
      } else {
        setExplain(t("acchi.lookHead"), [t("acchi.lookRule", { name })]);
        myDir = await choose([
          { value: "left", icon: "⬅️", label: t("acchi.look.left") },
          { value: "right", icon: "➡️", label: t("acchi.look.right") },
        ]);
      }
      waiting();
      const petDir = randomOf(["left", "right"]);
      setExplain(t("game.acchi"));
      play("shake");
      pointerHand.classList.add("wiggle");
      // The looker braces to spring away; the pointer feints left and right.
      if (playerWon) actor.tense(900);
      else actor.sway(900);
      await wait(900, signal);
      pointerHand.classList.remove("wiggle");
      const pointDir = playerWon ? myDir : petDir;
      const lookDir = playerWon ? petDir : myDir;
      pointerGlyph.textContent = pointGlyph[pointDir];
      replay(pointerHand, `swipe-${pointDir}`);
      if (playerWon) {
        view.look(lookDir);
        actor.snap(sideOf[lookDir]);
      } else {
        playerGlyph.textContent = dirGlyph[lookDir];
        replay(playerHand, `swipe-${lookDir}`);
        view.setMood("confidence");
        actor.lunge(sideOf[pointDir]);
      }
      stamp(fxStage, t("game.hoi"), "neutral", "sm");
      play("hoi");
      setExplain(t("game.hoi"));
      await wait(1100, signal);

      // 5. Result facts
      const same = pointDir === lookDir;
      const pointerWho = playerWon ? t("chat.you") : name;
      const lookerWho = playerWon ? name : t("chat.you");
      const list = [
        t("acchi.factPoint", { who: pointerWho, glyph: pointGlyph[pointDir], dir: t(`game.${pointDir}`) }),
        t("acchi.factLook", { who: lookerWho, glyph: dirGlyph[lookDir], dir: t(`game.${lookDir}`) }),
        t(same ? "acchi.sameWay" : "acchi.otherWay"),
      ];
      if (same) {
        const who = playerWon ? "player" : "pet";
        score[who] += 1;
        updateScore(who);
        stamp(fxStage, t("acchi.stamp.point"), playerWon ? "good" : "bad");
        play(playerWon ? "point" : "bad");
        setExplain(t(playerWon ? "game.playerPoint" : "game.petPoint", { name }), list);
        view.look(null);
        view.setMood(playerWon ? "embarrassed" : "excited");
        // Caught, it topples the way it looked; when its own point lands, it jumps for joy.
        if (playerWon) actor.tumble(sideOf[lookDir]);
        else {
          actor.release();
          actor.hop({ up: 16, times: 2 });
        }
        if (playerWon) confetti(fxStage, 18);
      } else {
        stamp(fxStage, t("acchi.stamp.safe"), "neutral");
        play("safe");
        setExplain(t("acchi.safeHead"), list);
        view.look(null);
        view.setMood(playerWon ? "smirk" : "flustered");
        // It got away with it (a pleased little hop), or its point missed (it deflates).
        if (playerWon) actor.hop({ up: 10, delay: 150 });
        else actor.slump();
      }

      // 6. Next
      const over = score.player >= 3 || score.pet >= 3;
      await nextButton(buttons, t(over ? "acchi.toFinal" : "acchi.next"), signal);
      view.look(null);
      actor.release();
    }

    // 7. Final
    resetHands();
    const won = score.player >= 3;
    stamp(fxStage, won ? t("game.youWin") : t("game.petWin", { name }), won ? "good" : "bad", "lg");
    if (won) confetti(fxStage, 40);
    play(won ? "win" : "lose");
    view.setMood(won ? "happy" : "proud");
    actor.hop(won ? { up: 12 } : { up: 18, times: 3 });
    setExplain(t(won ? "acchi.finalWin" : "acchi.finalLose", { name }), [
      t("game.score", { a: score.player, b: score.pet, name }),
    ]);
    await nextButton(buttons, t("acchi.toRewards"), signal);
    return { player: score.player, pet: score.pet };
  } catch (error) {
    if (signal.aborted) return null;
    throw error;
  }
}
