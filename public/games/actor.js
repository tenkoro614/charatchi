// Mochi as an actor: the character drawn in three layers so its whole body can show what it is doing.
// `root` is the spot it stands on, the lifter is its height off the ground (the shadow stays behind),
// and the pose layer squashes, stretches and leans. Every move here means something in a game: a pump
// counts along, a flinch is a loss, a lunge points. None of them play under reduced motion.
import { CharacterView } from "../character.js";
import { el } from "../fx.js";

const UP = "cubic-bezier(.2, .8, .5, 1)";
const DOWN = "cubic-bezier(.5, 0, .8, .2)";

export function createActor(root, form, { reducedMotion }) {
  root.classList.add("actor");
  const shadow = el("div", "actor-shadow");
  const lifter = el("div", "actor-lift");
  const pose = el("div", "actor-pose");
  const viewRoot = el("div");
  pose.append(viewRoot);
  lifter.append(pose);
  root.replaceChildren(shadow, lifter);
  const view = new CharacterView(viewRoot);
  view.setForm(form);

  const lively = () => !reducedMotion();
  let held = null;

  /** Plays keyframes on the pose layer (sizes in % of the character, so they suit any size). */
  function act(frames, options) {
    if (!lively()) return null;
    return pose.animate(frames, options);
  }

  /** Lets go of a pose that `lunge` is holding. */
  function release() {
    held?.cancel();
    held = null;
  }

  /** A hop on the spot: joy, or a little start. `times` hops, `up` pixels high. */
  function hop({ up = 12, times = 1, delay = 0, ms = 300 } = {}) {
    if (!lively()) return;
    const options = { duration: ms, delay, iterations: times };
    lifter.animate(
      [
        { transform: "translateY(0)", easing: UP },
        { transform: `translateY(${-up}px)`, easing: DOWN },
        { transform: "translateY(0)" },
      ],
      options,
    );
    shadow.animate([{ transform: "scale(1)" }, { transform: "scale(0.7)" }, { transform: "scale(1)" }], options);
    pose.animate(
      [{ transform: "scale(1.12, 0.88)" }, { transform: "scale(0.94, 1.08)", offset: 0.5 }, { transform: "scale(1.12, 0.88)" }],
      options,
    );
  }

  /** One beat of counting along: a quick dip and back. */
  const pump = () =>
    act(
      [
        { transform: "scale(1)" },
        { transform: "translateY(3%) scale(1.08, 0.9)", offset: 0.35 },
        { transform: "translateY(-2%) scale(0.97, 1.04)", offset: 0.7 },
        { transform: "scale(1)" },
      ],
      { duration: 300, easing: "ease-out" },
    );

  /** Throwing its hand out: it pops toward the viewer. */
  const thrust = () =>
    act(
      [
        { transform: "scale(1)" },
        { transform: "translateY(-4%) scale(1.13)", offset: 0.3 },
        { transform: "translateY(1%) scale(1.03, 0.97)", offset: 0.65 },
        { transform: "scale(1)" },
      ],
      { duration: 360, easing: "ease-out" },
    );

  /** Losing a round: it shrinks back. */
  const flinch = () =>
    act(
      [
        { transform: "scale(1) rotate(0deg)" },
        { transform: "translateY(4%) scale(1.1, 0.86) rotate(-5deg)", offset: 0.2 },
        { transform: "translateY(3%) scale(1.07, 0.9) rotate(-3deg)", offset: 0.7 },
        { transform: "scale(1) rotate(0deg)" },
      ],
      { duration: 900, easing: "ease-out" },
    );

  /** About to point: it feints one way, then the other. */
  const sway = (ms) =>
    act(
      [
        { transform: "translateX(0) rotate(0deg)" },
        { transform: "translateX(-7%) rotate(-6deg)", offset: 0.25 },
        { transform: "translateX(7%) rotate(6deg)", offset: 0.6 },
        { transform: "translateX(-3%) rotate(-3deg)", offset: 0.85 },
        { transform: "translateX(0) rotate(0deg)" },
      ],
      { duration: ms, easing: "ease-in-out" },
    );

  /** About to look away: it crouches and trembles, ready to spring. */
  const tense = (ms) => {
    const frames = [{ transform: "scale(1)" }];
    const steps = 8;
    for (let i = 1; i <= steps; i++) {
      frames.push({ transform: `translate(${i % 2 ? -1.5 : 1.5}%, 4%) scale(1.08, 0.9)`, offset: 0.15 + (0.85 * i) / steps });
    }
    return act(frames, { duration: ms });
  };

  /** A sideways lunge (`side` -1 left, 1 right) that it holds until `release`. */
  function lunge(side) {
    release();
    held = act(
      [
        { transform: "translate(0, 4%) scale(1.08, 0.9) rotate(0deg)" },
        { transform: `translate(${side * 17}%, -3%) scale(0.94, 1.06) rotate(${side * 13}deg)`, offset: 0.4 },
        { transform: `translate(${side * 11}%, 0) scale(1) rotate(${side * 8}deg)` },
      ],
      { duration: 380, easing: "ease-out", fill: "forwards" },
    );
  }

  /** Snapping its head away to one side: a short spring that way (the look itself is the character's pose). */
  const snap = (side) =>
    act(
      [
        { transform: "translate(0, 4%) scale(1.08, 0.9)" },
        { transform: `translate(${side * 8}%, -3%) scale(0.95, 1.06) rotate(${side * 6}deg)`, offset: 0.4 },
        { transform: "translate(0, 0) scale(1) rotate(0deg)" },
      ],
      { duration: 420, easing: "ease-out" },
    );

  /** Caught looking the way the finger pointed: it topples that way and wobbles back up. */
  function tumble(side) {
    release();
    return act(
      [
        { transform: "translate(0, 0) rotate(0deg)" },
        { transform: `translate(${side * 14}%, 3%) rotate(${side * 30}deg) scale(1.05, 0.95)`, offset: 0.25 },
        { transform: `translate(${side * 12}%, 3%) rotate(${side * 26}deg)`, offset: 0.5 },
        { transform: `translate(${side * -3}%, 0) rotate(${side * -8}deg)`, offset: 0.72 },
        { transform: `translate(${side * 1}%, 0) rotate(${side * 3}deg)`, offset: 0.88 },
        { transform: "translate(0, 0) rotate(0deg)" },
      ],
      { duration: 1100, easing: "ease-out" },
    );
  }

  /** Its point missed: it deflates for a moment. */
  function slump() {
    release();
    return act(
      [
        { transform: "scale(1)" },
        { transform: "translateY(5%) scale(1.1, 0.87)", offset: 0.25 },
        { transform: "translateY(4%) scale(1.08, 0.9)", offset: 0.75 },
        { transform: "scale(1)" },
      ],
      { duration: 1200, easing: "ease-out" },
    );
  }

  return { root, shadow, lifter, pose, view, lively, act, hop, pump, thrust, flinch, sway, tense, lunge, snap, tumble, slump, release };
}
