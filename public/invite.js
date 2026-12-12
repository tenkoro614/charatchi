// The pet's invitation (docs/yotei-spec.md §6). When the time of something the pet planned to do together has
// come, a ticket slides up on the home screen: the pet hops and says its line, and the app the plan is about wears
// a little ticket and bounces. いいよ！ opens that app; あとでね folds the ticket away (it can still be taken up
// from the app or the calendar). When the plan is kept, the ticket comes back stamped and flies into よてい.
// The server says which invitation is open (state.plans.invitation, server/plans.mjs).
import { api } from "./api.js";
import { t, local } from "./i18n.js";
import { icon } from "./icons.js";
import { el } from "./fx.js";
import { play as sfx } from "./sound.js";

const $ = (id) => document.getElementById(id);
/** The app each kind of plan is done in. */
const APPS = { game: "play-btn", study: "study-btn", video: "watch-btn", snack: "feed-btn", talk: "talk-btn" };

let host = null; // { state(), bare(), start(type, ref), say(text, ms), react(mood), hop(), onState(state) } from app.js
let arrived = null; // the id of the invitation whose ticket has slid in
let accepted = null; // the id of the one the player said yes to (its ticket stays away while they go and do it)
let kept = null; // a plan just done together, waiting for the home screen to celebrate on
let celebrating = false;
let timers = [];

const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function badge(id, on) {
  const button = $(id);
  let mark = button.querySelector(".ticket-badge");
  if (on && !mark) button.append((mark = el("span", "ticket-badge")));
  if (mark) mark.hidden = !on;
  button.classList.toggle("invited", on);
}

function fill(plan, { stamped = false } = {}) {
  $("ticket-icon").replaceChildren(icon(plan.icon));
  $("ticket-from").textContent = t(stamped ? "invite.kept" : "invite.from", { name: host.state().pet.name });
  $("ticket-title").textContent = local(plan.title);
  $("ticket-buttons").hidden = stamped;
  $("ticket-stamp").hidden = !stamped;
  $("ticket").classList.toggle("stamped", stamped);
}

function show() {
  const ticket = $("ticket");
  ticket.classList.remove("fold", "fly");
  ticket.hidden = false;
}

function hide() {
  $("ticket").hidden = true;
  $("ticket").classList.remove("arrive", "fold", "fly");
}

/** The plan was kept: the ticket comes back with a はなまる and flies into the calendar. */
function celebrate() {
  const plan = kept;
  kept = null;
  celebrating = true;
  fill(plan, { stamped: true });
  show();
  $("ticket").classList.add("arrive");
  host.react("proud");
  host.hop();
  host.say(local(plan.line), 5200);
  sfx("star");
  later(() => {
    const ticket = $("ticket");
    const from = ticket.getBoundingClientRect();
    const to = $("plans-btn").getBoundingClientRect();
    ticket.style.setProperty("--fly-x", `${to.left + to.width / 2 - (from.left + from.width / 2)}px`);
    ticket.style.setProperty("--fly-y", `${to.top + to.height / 2 - (from.top + from.height / 2)}px`);
    ticket.classList.add("fly");
  }, still() ? 2200 : 1900);
  later(() => {
    hide();
    celebrating = false;
    const button = $("plans-btn");
    button.classList.remove("attention-once");
    void button.offsetWidth;
    button.classList.add("attention-once");
    renderInvite();
  }, 2500);
}

/** Called whenever the home screen is drawn: shows, hides or celebrates as the state says. */
export function renderInvite() {
  if (!host) return;
  const state = host.state();
  const invitation = state?.pet && !state.pet.asleep ? state.plans?.invitation ?? null : null;
  for (const [type, id] of Object.entries(APPS)) badge(id, invitation?.type === type);
  badge("plans-btn", Boolean(invitation));
  if (celebrating) return;
  if (kept && host.bare()) return celebrate();
  if (invitation?.id !== accepted) accepted = null;
  const wanted = invitation && !invitation.answered && invitation.id !== accepted && host.bare() && !kept;
  if (!wanted) return hide();
  fill(invitation);
  if ($("ticket").hidden) show();
  if (arrived !== invitation.id) {
    // It has just come: the ticket slides up, the pet hops and says it.
    arrived = invitation.id;
    $("ticket").classList.add("arrive");
    host.react("excited");
    host.hop();
    host.say(local(invitation.line), 6500);
    sfx("open");
  }
}

/** Something done together fulfilled the pet's plan (an action's `planDone`): celebrate once the home screen shows. */
export function planKept(plan) {
  if (!plan) return;
  kept = plan;
  renderInvite();
}

/** The player takes the invitation up from somewhere else (the plan's card in the calendar). */
export function acceptInvite(plan) {
  accepted = plan.id;
  hide();
  host.start(plan.type, plan.ref);
}

export function initInvite(options) {
  host = options;
  $("ticket-yes").addEventListener("click", () => {
    const invitation = host.state().plans?.invitation;
    if (!invitation) return hide();
    accepted = invitation.id;
    hide();
    host.start(invitation.type, invitation.ref);
  });
  $("ticket-later").addEventListener("click", async () => {
    const invitation = host.state().plans?.invitation;
    const ticket = $("ticket");
    ticket.classList.add("fold");
    later(hide, 240);
    host.say(t("invite.waiting"), 3200);
    if (!invitation) return;
    accepted = invitation.id; // until the server has heard
    try {
      host.onState((await api("/api/plans/later", { id: invitation.id })).state);
    } catch {
      /* the ticket stays away for now, and comes back if the server never heard */
    }
  });
  // The home screen becomes bare again without being drawn (a sheet closes): look again now and then.
  setInterval(() => (kept || host.state()?.plans?.invitation) && renderInvite(), 700);
}
