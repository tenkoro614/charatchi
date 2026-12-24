// カレンダー: the calendar (docs/yotei-spec.md). A month to look at, the plans of the day that is picked, and a form to
// add one or change one. The server keeps the plans and settles them as the clock passes (server/plans.mjs,
// GET /api/plans, POST /api/plans, /api/plans/edit, /api/plans/delete). The pet sits at the bottom and says what
// it thinks.
import { api } from "./api.js";
import { t, pick, local, lang } from "./i18n.js";
import { CharacterView } from "./character.js";
import { icon } from "./icons.js";
import { el } from "./fx.js";

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (y, m, d) => {
  const date = new Date(Date.UTC(y, m, d));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};
const partsOf = (key) => key.split("-").map(Number);
const shift = (key, days) => {
  const [y, m, d] = partsOf(key);
  return keyOf(y, m - 1, d + days);
};

let host = null; // { form(), name(), today(), todayPlans(), invitation(), join(plan), onChanged(state) } from app.js
let pet = null;
let open = false;
let today = null; // "YYYY-MM-DD" as the server has it
let picked = null; // the day whose plans are listed
let month = null; // { y, m } (m from 0) of the grid
let plans = []; // the plans of the months around the grid
let limits = { title: 30, note: 60, aheadDays: 366, left: 1 };
let editing = null; // the plan in the form, or null for a new one
let remind = "at";
let bubbleTimer = null;
let asked = 0;

// ------------------------------------------------------------------ words

const locale = () => (lang() === "en" ? "en-US" : "ja-JP");
const utc = (key) => {
  const [y, m, d] = partsOf(key);
  return new Date(Date.UTC(y, m - 1, d));
};
const monthName = ({ y, m }) => new Date(Date.UTC(y, m, 1)).toLocaleDateString(locale(), { year: "numeric", month: "long", timeZone: "UTC" });
const dayName = (key) => utc(key).toLocaleDateString(locale(), { month: "long", day: "numeric", weekday: "short", timeZone: "UTC" });
const weekdays = () => [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(Date.UTC(2023, 0, 1 + i)).toLocaleDateString(locale(), { weekday: "narrow", timeZone: "UTC" }));
/** "15:00", or in English "3:00 PM". */
export function timeText(time) {
  if (!time) return t("plans.allDay");
  if (lang() !== "en") return time.replace(/^0/, "");
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}

function say(text, face = null, ms = 4200) {
  const node = $("plans-bubble");
  clearTimeout(bubbleTimer);
  if (face) pet?.react(face, ms);
  node.textContent = text;
  node.hidden = false;
  bubbleTimer = setTimeout(() => (node.hidden = true), ms);
}

// ------------------------------------------------------------------ the month and the day

const plansOn = (key) => plans.filter((p) => p.dayKey === key);

function drawMonth() {
  $("plans-month").textContent = monthName(month);
  const first = new Date(Date.UTC(month.y, month.m, 1));
  const start = keyOf(month.y, month.m, 1 - first.getUTCDay()); // the Sunday on or before the 1st
  const grid = $("plans-grid");
  const cells = weekdays().map((name) => el("span", "plans-weekday", name));
  for (let i = 0; i < 42; i++) {
    const key = shift(start, i);
    const [, m, d] = partsOf(key);
    if (i >= 35 && m - 1 !== month.m) break; // a sixth week with nothing of this month in it
    const cell = el("button", "plans-cell");
    cell.type = "button";
    cell.dataset.day = key;
    if (m - 1 !== month.m) cell.classList.add("other");
    if (key === today) cell.classList.add("today");
    if (key === picked) cell.classList.add("picked");
    cell.setAttribute("aria-pressed", String(key === picked));
    const mine = plansOn(key).filter((p) => p.owner === "player").length;
    const pets = plansOn(key).filter((p) => p.owner === "pet").length;
    cell.setAttribute("aria-label", [dayName(key), mine ? t("plans.aria.mine", { n: mine }) : null, pets ? t("plans.aria.pets", { n: pets, name: host.name() }) : null].filter(Boolean).join("、"));
    const marks = el("span", "plans-marks");
    if (mine) marks.append(el("i", "mine"));
    if (pets) marks.append(el("i", "pets"));
    cell.append(el("span", "plans-num", String(d)), marks);
    cell.addEventListener("click", () => pickDay(key));
    cells.push(cell);
  }
  grid.replaceChildren(...cells);
  const index = (month.y - partsOf(today)[0]) * 12 + month.m - (partsOf(today)[1] - 1);
  $("plans-prev").disabled = index <= -2;
  $("plans-next").disabled = index >= 12;
}

function row(plan) {
  const node = el("button", `plans-row ${plan.owner} ${plan.status}`);
  node.type = "button";
  node.dataset.plan = plan.id;
  const text = el("span", "plans-row-text");
  text.append(el("strong", "", local(plan.title)));
  if (plan.note) text.append(el("small", "", plan.note));
  node.append(el("span", "plans-time", timeText(plan.time)), el("span", `plans-who ${plan.owner}`, plan.owner === "pet" ? host.name() : t("plans.owner.you")), text);
  if (plan.status === "done") {
    const mark = el("span", "plans-done");
    mark.append(icon("hanamaru"));
    mark.title = t("plans.state.done");
    node.append(mark);
  }
  // A plan the pet skipped because it was out on the map is not one it failed at.
  if (plan.status === "missed") node.append(el("span", `plans-missed${plan.skipped ? " skipped" : ""}`, t(plan.skipped ? "plans.state.skipped" : "plans.state.missed")));
  if (plan.kind === "delivery") node.querySelector(".plans-time").replaceChildren(icon("box"));
  if (plan.kind === "outing") node.querySelector(".plans-who").replaceChildren(icon("footprint"), host.name());
  node.addEventListener("click", () => (plan.kind === "delivery" ? host.delivery(plan) : plan.kind === "outing" ? host.outing(plan) : plan.owner === "player" ? openForm(plan) : openPetPlan(plan)));
  return node;
}

function drawDay() {
  $("plans-day-title").textContent = dayName(picked);
  const list = plansOn(picked);
  $("plans-list").replaceChildren(...(list.length ? list.map(row) : [el("p", "empty", t("plans.empty"))]));
  const past = picked < today;
  const add = $("plans-add");
  add.disabled = past || limits.left <= 0;
  $("plans-add-note").textContent = limits.left <= 0 ? t("plans.add.full") : "";
  $("plans-add-note").hidden = limits.left > 0;
}

function draw() {
  drawMonth();
  drawDay();
}

function pickDay(key) {
  picked = key;
  const [y, m] = partsOf(key);
  if (y !== month.y || m - 1 !== month.m) {
    month = { y, m: m - 1 };
    load();
  }
  draw();
}

function turn(by) {
  const next = new Date(Date.UTC(month.y, month.m + by, 1));
  month = { y: next.getUTCFullYear(), m: next.getUTCMonth() };
  // Keep a day picked that the grid shows: today when it is this month, otherwise the 1st.
  const [ty, tm] = partsOf(today);
  picked = ty === month.y && tm - 1 === month.m ? today : keyOf(month.y, month.m, 1);
  draw();
  load();
}

/** The plans of the month on the grid and of the weeks that show around it. */
async function load() {
  const mine = ++asked;
  const from = keyOf(month.y, month.m, -6);
  const to = keyOf(month.y, month.m + 1, 13);
  try {
    const data = await api(`/api/plans?from=${from}&to=${to}`);
    if (mine !== asked || !open) return;
    plans = data.plans;
    limits = data.limits;
    today = data.today;
    draw();
  } catch (error) {
    if (mine === asked && open) say(error.message, "worried");
  }
}

// ------------------------------------------------------------------ the form

function setRemind(value) {
  remind = value;
  const timed = $("plan-timed").checked;
  for (const button of $("plan-reminds").querySelectorAll("button")) {
    const id = button.dataset.remind;
    button.hidden = !timed && (id === "at" || id === "before30");
    button.setAttribute("aria-pressed", String(id === remind));
  }
}

function syncForm() {
  const timed = $("plan-timed").checked;
  $("plan-time").hidden = !timed;
  if (!timed && (remind === "at" || remind === "before30")) remind = "morning";
  setRemind(remind);
  $("plan-save").disabled = !$("plan-title").value.trim();
}

function openForm(plan = null) {
  editing = plan; // one that has passed can only be deleted
  const fresh = !plan;
  const locked = Boolean(plan && plan.status !== "planned");
  $("plan-form-title").textContent = t(fresh ? "plans.form.new" : locked ? "plans.form.past" : "plans.form.edit");
  $("plan-title").value = plan ? local(plan.title) : "";
  $("plan-title").maxLength = limits.title;
  $("plan-note").value = plan?.note ?? "";
  $("plan-note").maxLength = limits.note;
  $("plan-day").min = today;
  $("plan-day").max = shift(today, limits.aheadDays);
  $("plan-day").value = plan?.dayKey ?? (picked >= today ? picked : today);
  $("plan-timed").checked = Boolean(plan?.time);
  $("plan-time").value = plan?.time ?? "15:00";
  remind = plan?.remind ?? "at";
  for (const field of [$("plan-title"), $("plan-note"), $("plan-day"), $("plan-timed"), $("plan-time")]) field.disabled = locked;
  for (const button of $("plan-reminds").querySelectorAll("button")) button.disabled = locked;
  $("plan-save").hidden = locked;
  $("plan-delete").hidden = fresh;
  $("plan-delete-ask").hidden = true;
  $("plan-error").hidden = true;
  // What the pet said when this plan was made.
  $("plan-reaction").textContent = plan?.reaction ? `${host.name()}：${local(plan.reaction)}` : "";
  $("plan-reaction").hidden = !plan?.reaction;
  syncForm();
  $("plan-dialog").showModal();
  if (fresh) $("plan-title").focus();
}

function fail(error) {
  const node = $("plan-error");
  node.textContent = error.message;
  node.hidden = false;
}

async function save(event) {
  event.preventDefault();
  if ($("plan-save").disabled) return;
  const timed = $("plan-timed").checked;
  const body = {
    title: $("plan-title").value,
    dayKey: $("plan-day").value,
    time: timed ? $("plan-time").value : null,
    remind,
    note: $("plan-note").value,
    lang: lang(),
  };
  $("plan-save").disabled = true;
  try {
    const result = await api(editing ? "/api/plans/edit" : "/api/plans", editing ? { id: editing.id, ...body } : body);
    host.onChanged(result.state);
    $("plan-dialog").close();
    const fresh = !editing;
    picked = result.plan.dayKey;
    const [y, m] = partsOf(picked);
    month = { y, m: m - 1 };
    await load();
    $("plans-list").querySelector(`[data-plan="${result.plan.id}"]`)?.classList.add("fresh");
    say(pick(fresh ? "plans.added" : "plans.changed", { title: local(result.plan.title) }), fresh ? "excited" : "happy");
    if (fresh) hearReaction(result.plan.id);
  } catch (error) {
    fail(error);
    $("plan-save").disabled = false;
  }
}

/**
 * The pet may be writing a line of its own about the new plan: the server answers /api/wait when it has, and the
 * pet says it in place of the stock line (if the calendar is still open).
 */
async function hearReaction(id) {
  try {
    await api("/api/wait");
    if (!open) return;
    await load();
    const plan = plans.find((p) => p.id === id);
    if (open && plan?.reaction) say(local(plan.reaction), plan.reaction.mood, 6000);
  } catch {
    /* the stock line stands */
  }
}

async function remove() {
  if (!editing) return;
  try {
    const result = await api("/api/plans/delete", { id: editing.id });
    host.onChanged(result.state);
    $("plan-dialog").close();
    await load();
    say(t("plans.deleted"), "calm");
  } catch (error) {
    fail(error);
  }
}

// ------------------------------------------------------------------ one of the pet's own plans

let shown = null; // the pet's plan on the card

/** The pet's plans are its own: the player reads why it made one, and may ask it to stop (it decides tonight). */
function openPetPlan(plan) {
  shown = plan;
  $("pet-plan-owner").textContent = t("plans.pet.owner", { name: host.name() });
  $("pet-plan-icon").replaceChildren(icon(plan.icon));
  $("pet-plan-title").textContent = local(plan.title);
  $("pet-plan-when").textContent = `${dayName(plan.dayKey)} ${timeText(plan.time)}`;
  $("pet-plan-why").textContent = local(plan.status === "planned" ? plan.why : plan.line);
  const state = plan.stop ? "plans.pet.stopping" : plan.status === "done" ? "plans.pet.done" : plan.status === "missed" ? (plan.skipped ? "plans.pet.skipped" : "plans.pet.missed") : null;
  $("pet-plan-state").textContent = state ? t(state) : "";
  $("pet-plan-state").hidden = !state;
  $("pet-plan-stop").hidden = plan.status !== "planned" || plan.past || plan.stop;
  $("pet-plan-join").hidden = host.invitation()?.id !== plan.id; // its time has come: the invitation is open
  $("pet-plan-stop-ask").hidden = true;
  $("pet-plan-stop-q").textContent = t("plans.pet.stopAsk", { name: host.name() });
  $("pet-plan-error").hidden = true;
  $("pet-plan-dialog").showModal();
}

async function stopPetPlan() {
  if (!shown) return;
  try {
    const result = await api("/api/plans/stop", { id: shown.id });
    host.onChanged(result.state);
    $("pet-plan-dialog").close();
    await load();
    say(t("plans.pet.asked"), "worried");
  } catch (error) {
    $("pet-plan-error").textContent = error.message;
    $("pet-plan-error").hidden = false;
  }
}

// ------------------------------------------------------------------ open and close

/** Opens the calendar on `day` ("YYYY-MM-DD"), or on today. */
export async function openPlans({ day = null } = {}) {
  if (open || !host) return;
  open = true;
  today = host.today();
  picked = day ?? today;
  const [y, m] = partsOf(picked);
  month = { y, m: m - 1 };
  plans = host.todayPlans();
  $("plans-dialog").showModal();
  pet ??= new CharacterView($("plans-char"));
  pet.setForm(host.form());
  pet.setMood("happy");
  $("plans-bubble").hidden = true;
  draw();
  await load();
  if (!open) return;
  const ahead = plansOn(today).filter((p) => p.status === "planned").length;
  // A pet on its first day has no plans of its own yet: it says when they will come.
  say(ahead ? t("plans.hello.today", { n: ahead }) : host.firstDay?.() ? t("plans.hello.first") : pick("plans.hello"), ahead ? "excited" : "happy");
}

function close() {
  if (!open) return;
  open = false;
  clearTimeout(bubbleTimer);
  if ($("plan-dialog").open) $("plan-dialog").close();
  if ($("pet-plan-dialog").open) $("pet-plan-dialog").close();
  if ($("plans-dialog").open) $("plans-dialog").close();
}

export const closePlans = close;

export function initPlans(options) {
  host = options;
  $("plans-dialog").addEventListener("close", close);
  $("plans-close").addEventListener("click", close);
  $("plans-prev").addEventListener("click", () => turn(-1));
  $("plans-next").addEventListener("click", () => turn(1));
  $("plans-add").addEventListener("click", () => openForm());
  // Arrow keys walk the days of the grid.
  $("plans-grid").addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const from = event.target.closest?.(".plans-cell")?.dataset.day;
    if (!step || !from) return;
    event.preventDefault();
    pickDay(shift(from, step));
    $("plans-grid").querySelector(`[data-day="${picked}"]`)?.focus();
  });

  $("pet-plan-close").addEventListener("click", () => $("pet-plan-dialog").close());
  $("pet-plan-stop").addEventListener("click", () => ($("pet-plan-stop-ask").hidden = false));
  $("pet-plan-stop-no").addEventListener("click", () => ($("pet-plan-stop-ask").hidden = true));
  $("pet-plan-stop-yes").addEventListener("click", stopPetPlan);
  $("pet-plan-join").addEventListener("click", () => {
    const plan = shown;
    close();
    host.join(plan);
  });

  // The form
  const times = $("plan-time");
  for (let i = 0; i < 48; i++) {
    const value = `${pad(Math.floor(i / 2))}:${i % 2 ? "30" : "00"}`;
    const option = el("option", "", value);
    option.value = value;
    times.append(option);
  }
  $("plan-form").addEventListener("submit", save);
  $("plan-title").addEventListener("input", syncForm);
  $("plan-timed").addEventListener("change", () => {
    if ($("plan-timed").checked && remind === "morning") remind = "at";
    syncForm();
  });
  for (const button of $("plan-reminds").querySelectorAll("button")) button.addEventListener("click", () => setRemind(button.dataset.remind));
  $("plan-cancel").addEventListener("click", () => $("plan-dialog").close());
  $("plan-close").addEventListener("click", () => $("plan-dialog").close());
  $("plan-delete").addEventListener("click", () => ($("plan-delete-ask").hidden = false));
  $("plan-delete-no").addEventListener("click", () => ($("plan-delete-ask").hidden = true));
  $("plan-delete-yes").addEventListener("click", remove);
}

/** The time options are worded in the page's language each time the form's language may have changed. */
export function wordPlanTimes() {
  for (const option of $("plan-time").options) option.textContent = timeText(option.value);
}
