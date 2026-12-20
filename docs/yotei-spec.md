# カレンダー (Calendar, first called よてい) — full specification

Status: full spec, draft 3. Nothing is built yet. Sections marked **(default)** use my recommendation for a question the product owner has not answered; they are listed again in §16.

Words: "player" is the person, "pet" is Mochi (whatever its current form). Japanese UI text is written as it will appear; English is the `en` string of the same key.

---

## 1. Summary

A calendar inside Charatchi with two kinds of plans:

- **きみの よてい (player plans)** — the player adds, edits and deletes them.
- **モチの よてい (pet plans)** — the pet makes them for itself. They are added, changed and cancelled only by the AI call that writes the nightly diary.

The calendar produces:

- push notifications (reminders, a morning notice, invitations from the pet),
- reactions on the home screen (a ticket invitation, countdowns, a question afterwards),
- context for chat and the diary, through the shared activity interface (`server/activities.mjs`).

### 1.1 Principles

1. The pet never changes or deletes a player plan.
2. A pet plan is always one of a fixed list of types (§5.2). The AI chooses the type and writes the words; the app decides the behaviour.
3. Whatever the AI answers, the server validates it and silently drops what is not valid. A bad answer never fails the diary.
4. Every line the pet says is first-person feeling, like a line of its diary.
5. Nothing is sent at night (22:00–07:00) or while the app is on screen.
6. No Unicode emoji in the UI: drawn icons only. Kids-safe wording everywhere.
7. Plan text is the player's private data: it is sent to the AI as data, never as instructions, and is shown to nobody else.

### 1.2 Out of scope (version 1)

Repeating plans; plans longer than one day; sync with Google/Apple calendars; sharing plans with other players; past plans as おもいで cards; new poses of the pet for `solo` plans; exact-minute reminders.

---

## 2. Time

- All plan days and times are in the player's time zone (`state.clock.tz`) on the **game clock** (`state.sim.t`), like every other event in the save. With turbo on, plans come due faster; that is intended for testing.
- A day is a `dayKey` `"YYYY-MM-DD"` as `clock.dayKey(t, tz)` gives it. A time is `"HH:MM"` with minutes `00` or `30` **(default A)**, or `null` for an all-day plan.
- `planAt(plan)` is the game time of the plan: the day's local midnight plus its time; for an all-day plan, the day's 07:00 (wake time).
- Night is `RULES.sleepHour` (22) to `RULES.wakeHour` (7). Bedtime of a day is its 22:00.

---

## 3. Data model

### 3.1 The save

`state.plans` — an array, oldest first. Absent in older saves; read as `[]` (no migration step, `state.plans ??= []` on first write).

```
Plan = {
  id: "y<seq>",                         // nextId(state, "y")
  owner: "player" | "pet",
  dayKey: "YYYY-MM-DD",
  time: "HH:MM" | null,
  createdAt: <game time>,
  status: "planned" | "done" | "missed" | "cancelled",
  doneAt: <game time> | null,

  // player plans only
  title: string,                        // ≤ 30 chars, control characters removed, trimmed
  note: string,                         // ≤ 60 chars, may be ""
  remind: "none" | "at" | "before30" | "morning",
  reaction: { ja, en, mood } | null,    // what the pet said when it was added (§8.1)
  asked: boolean,                       // the pet has asked "どうだった？" (§8.4)

  // pet plans only
  type: "game" | "study" | "video" | "snack" | "talk" | "solo" | "cheer",
  ref: string | null,                   // game id, topic id, or the id of the player plan it cheers; null otherwise
  title: { ja, en },                    // ≤ 30 chars each
  lines: { why, invite, done, missed }, // each { ja, en }, ≤ 60 chars each (§5.4)
  stop: boolean,                        // the player pressed やめてほしい (§4.5)
  invited: boolean,                     // its ticket has been shown or pushed

  // both
  said: { at?: true, morning?: true },  // which notices have been sent (§7)
}
```

`title` is a plain string for a player plan and `{ ja, en }` for a pet plan; views always send both forms as given and the page uses `local()` for the second.

### 3.2 Limits (`RULES.plans`)

| Name | Value | Meaning |
|---|---|---|
| `title` | 30 | characters of a title |
| `note` | 60 | characters of a note |
| `line` | 60 | characters of each pet line |
| `aheadDays` | 366 | how far ahead a player plan may be |
| `future` | 50 | player plans not yet past |
| `perDay` | 8 | player plans on one day |
| `petFuture` | 5 | pet plans not yet past |
| `petPerDay` | 2 | pet plans on one day |
| `petChanges` | 2 | changes the diary may make in one night |
| `petAhead` | 7 | days ahead a pet plan may be |
| `petFrom`, `petTo` | "07:30", "21:30" | earliest and latest time of a pet plan |
| `keepDays` | 60 | past plans older than this are removed at day close |
| `dayReactions` | 5 | AI-written reactions to added plans per day (§8.1) |
| `guestFuture` | 10 | player plans for a guest |

### 3.3 Status rules

A plan's status changes only in these ways. `sync` is the existing per-request and per-tick catch-up of a save.

| Owner / type | planned → done | planned → missed | → cancelled |
|---|---|---|---|
| player | `sync` passes `planAt` | never | never (delete removes it) |
| pet `solo`, `cheer` | `sync` passes `planAt` (`cheer`: the cheered plan's `planAt`) | the cheered player plan was deleted | diary `cancel` |
| pet `game`, `study`, `video`, `snack`, `talk` | the matching action happens between `planAt` and bedtime (§5.3) | bedtime passes | diary `cancel` |

`done` and `missed` are final. A `missed` plan stays on its day; a diary `change` that moves it creates a new plan (the old one stays `missed`), so history is never rewritten.

---

## 4. The player's side

### 4.1 Home screen

- New app icon **カレンダー** (called よてい at first) in `#actions`, after にっき, before せってい. Id `plans-btn`. Its tile shows a drawn calendar page with **today's day number** as live text in the tile (not an image). Tile colour `#fff2cf`.
- A dot (`.dot`, as the にっき icon has) when a plan of today is still `planned` and its time is ahead.
- A ticket badge when a pet invitation is open (§6.2). The badge wins over the dot.
- Locked while the pet sleeps? **No** — the calendar can be opened at any time; only the pet's reactions are silent at night.
- The **きょうの ひとこと** widget (`#status-line`) gains one line, first match only:
  1. an open invitation: the pet plan's title;
  2. today's next planned plan: `"{time} {title}"` (all-day: `"きょう：{title}"`);
  3. a player plan 1–3 days ahead: `"{title}まで あと {n}にち"`.

### 4.2 The sheet

`<dialog class="sheet tall plans" id="plans-dialog">`, opened by `plans-btn`, built by a new module `public/plans.js` (as `study.js` builds the study sheet).

**Header:** title カレンダー, close button. No back button (one screen; forms are a nested sheet).

**Month grid**

- Month name and year, with ◀ ▶ buttons. Range: 2 months back to 12 months ahead.
- Seven columns, week starting on Sunday (`ja`) / Sunday (`en`). Weekday names from `Intl.DateTimeFormat`.
- Each day cell is a button: the day number, and under it up to two marks — a pink dot (`--pink`) if the player has a plan that day, a mint dot (`--mint-deep`) if the pet has one. A day where a pet plan is `done` shows a small はなまる instead of the mint dot.
- Today is ringed; the selected day is filled. Days outside the month are dimmed but can be tapped.
- `aria-label` of a cell: the full date plus the counts ("12月14日、きみの よてい 1、モチの よてい 1").

**Day list** (below the grid, for the selected day; today when the sheet opens)

- Heading: the date and weekday.
- Rows sorted: all-day first, then by time, player before pet at the same time.
- A row: time (or おわりまで for all-day), an owner chip (きみ pink / the pet's name mint), the title, and a state mark: nothing for これから, はなまる for できた, a small drooping ticket for できなかった. Cancelled pet plans are not listed.
- Empty day: "この日は まだ よていが ないよ。"
- Tap a player row → the edit form (§4.4). Tap a pet row → the pet-plan card (§4.5).

**＋ よていを たす** — primary button pinned under the list. Opens the add form with the selected day filled in. Disabled with a note when the limit `future` is reached.

**The pet at the bottom** (the `study-pet` pattern): the pet and a bubble. It says, in order of priority: its reaction to a plan just added; the invite line of an open invitation; "きょうは よていが {n}こ あるね"; otherwise one of three idle lines ("つぎの おたのしみは なにかな〜").

### 4.3 Add form

A nested `<dialog class="sheet">` over the calendar.

| Field | Control | Rule |
|---|---|---|
| なにを する？ | text input, `maxlength=30`, autofocus | required after trimming |
| いつ？ | `<input type="date">` | `min` = today, `max` = today + 366 days |
| なんじ？ | a switch じかんを きめる + `<select>` of 48 half-hours | off = all-day |
| おしらせ | four pill buttons | timed: なし / その じかんに (default) / 30ぷん まえ. All-day: なし / あさ (default). あさ is also offered for timed plans. If notifications are off, a hint line "つうちは せっていで オンに できるよ" and the choice is still saved |
| メモ | text input, `maxlength=60` | optional |

Buttons: やめる (closes, nothing saved) and きめる (saves). きめる is disabled until the title is not empty. A plan whose time has already passed today cannot be saved ("もう すぎた じかんだよ").

On save: `POST /api/plans`, the form closes, the grid selects that day, the new row pulses once, and the pet says its reaction (§8.1).

### 4.4 Edit form

The same form filled in, plus a けす button. けす asks once in place ("ほんとうに けす？" with けす / やめる), then deletes. (The page's `api()` helper only does GET and POST, so edit and delete are `POST /api/plans/edit` and `/delete`.) A past plan (`done`) can be deleted but not edited.

Editing the day or time of a plan clears `said` and `asked`, so reminders apply to the new time.

### 4.5 Pet-plan card

A small nested sheet, read-only **(default C)**:

- the type's drawn icon, the title, the day and time, the state;
- the pet's `why` line in a bubble;
- for an inviting plan that is `planned` and whose time has come: a いっしょに やる！ button (same as いいよ！ on the ticket, §6.2);
- for a `planned` plan in the future: a small text button **やめてほしい**. It asks once ("モチに やめてって いう？"), then `POST /api/plans/:id/stop` sets `stop: true`. The row shows "やめるか かんがえちゅう…" and that night's diary is told to cancel it (§5.5). The player cannot undo this.

---

## 5. The pet's plans

### 5.1 When they change

Only inside the nightly diary job (`server/jobs.mjs`), in the same AI call. The diary's JSON answer gains one optional field, `plans` (§5.5). Guests' pets make plans too (the diary already runs for them).

**(default E)** Pet plans start with the first diary after this feature ships; there is no warm-up period.

### 5.2 Types

| Type | `ref` | Example title | Inviting | Icon |
|---|---|---|---|---|
| `game` | a game id of `RULES`/`GAMES` | ベースボールの さいせん | yes | the game's icon (`GAME_ICONS`) |
| `study` | a topic id of `TOPICS` | うちゅうの テストに ちょうせん | yes | `book` |
| `video` | — | あたらしい どうがを みる | yes | `phone` |
| `snack` | — | おやつの じかん | yes | `plate` (new) |
| `talk` | — | ききたい ことが ある | yes | `chat` |
| `solo` | — | おひるね, ひなたぼっこ, おえかき | no | `star` |
| `cheer` | a player plan's id | きみの えんそくを おうえん | no | `megaphone` (new) |

A `cheer` plan takes the day and time of the player plan it cheers (an all-day plan: 07:30). If that player plan is edited, the cheer follows it; if it is deleted, the cheer becomes `missed` silently and is hidden.

### 5.3 What makes an inviting plan done

Checked in the server where the action is applied (`applyPlay`, `applyStudy`, `applyWatch`, `applyFeed`, chat), by one helper `plansAfter(state, t, action)`:

| Type | Action that completes it |
|---|---|
| `game` | a play of the game `ref` |
| `study` | a lesson watched to the end or an exam sat, of topic `ref` |
| `video` | any episode watched to the end |
| `snack` | a photo fed |
| `talk` | a chat message sent |

The action must happen at or after `planAt` and before that day's bedtime. The first matching `planned` plan of the day is completed (`status: "done"`, `doneAt: t`); one action completes at most one plan. The response of the action carries `planDone: PlanView` so the page can celebrate (§6.3).

### 5.4 The five moments

Every pet plan has behaviour at the same five moments. The words are written when the plan is made, so no AI call happens later.

| Moment | When | What happens | Words |
|---|---|---|---|
| Made | diary saved | the plan appears on the calendar; the diary may mention it | `lines.why` |
| Before | the day before and the morning of | countdown in the note widget; morning notice (§7) | stock, built from the title |
| At the time | `planAt` | inviting types: the ticket (§6) or a push. `cheer`: a push/bubble cheering the player. `solo`: nothing pushed; the bubble says it once if the app is open | `lines.invite` |
| Done | the action, or the time for `solo`/`cheer` | cheer, はなまる on the day | `lines.done` |
| Missed | bedtime | the ticket droops and goes; the diary hears it | `lines.missed` |

For `solo` and `cheer`, `invite` is what the pet says at the time ("いまから おひるね するね", "えんそく、たのしんでね！") and `missed` is unused but still required in the answer.

**Stock lines.** `server/plans.mjs` holds, per type, two stock `{ ja, en }` lines for each of `why`, `invite`, `done`, `missed`. They replace any line that is missing, too long, or not a string in both languages.

### 5.5 The diary's answer

`DIARY_SCHEMA` gains:

```
plans: array (0–2 items) of {
  op: "add" | "change" | "cancel",
  id: string,                 // change, cancel: one of the pet's own planned or today-missed plans; "" for add
  type: one of the seven types // add, change
  ref: string,                // "" when the type has none
  inDays: integer 1–7,        // add, change: days after the diary's day
  time: "HH:MM",
  title: { ja, en },
  why: { ja, en }, invite: { ja, en }, done: { ja, en }, missed: { ja, en },
}
```

**What the diary prompt is told** (added to `dayRecord`, in English):

- `calendar.today`: every plan of the day, as `{ owner, title, time, type?, outcome: "done" | "missed" | "happened" }`;
- `calendar.ahead`: the next 7 days, as `{ id (pet plans only), owner, inDays, time, title, type? }`;
- `calendar.asksToStop`: ids of pet plans the player asked to stop;
- `calendar.canAdd`: how many more pet plans may be added (0 when at the limit);
- `calendar.games` and `calendar.lessons`: the ids and English names that `ref` may use, with which lessons are not yet passed and each game's record, so a rematch or a retry makes sense.

**What the system prompt adds** (wording to be tuned; the rules are fixed):

- You keep a little calendar of your own plans. Tonight you may add, change or cancel up to 2 of them, or none. Most nights change 0 or 1.
- Choose only from the listed types. Prefer plans that grow out of today: a rematch of a game you lost, another try at an exam you did not pass, a `cheer` for something on the player's calendar, a `snack` when you were hungry today, a quiet `solo` plan after a busy day.
- Cancel every plan listed in `asksToStop`, kindly, without blaming the player.
- A plan you missed today may be moved (`change`) once; if you already moved it before, let it go (`cancel`).
- Never plan anything that needs the player to go somewhere, buy something, or do anything outside this app. Never use a person's name or a real place from the player's plans in your own plan's title, except the player plan's own title inside a `cheer`.
- Lines are first person, in your current voice, ≤ 60 characters (Japanese) / ≤ 60 characters (English), no emoji.

### 5.6 Validation (server, `applyPetPlans(state, day, answer)`)

Applied in order; an item that fails any check is dropped and the rest continue. Run only after the diary itself was accepted.

1. `answer.plans` is an array; only the first `petChanges` items are read. First, every plan in `asksToStop` that the answer did not cancel is cancelled by the server.
2. `op` is one of the three. For `change`/`cancel`, `id` names a pet plan that is `planned`, or `missed` with `dayKey` = the diary's day.
3. For `add`/`change`: `type` is known; `ref` exists for `game` (a real game), `study` (a real topic), `cheer` (a `planned` player plan within the next 7 days) and is empty otherwise.
4. Day = the diary's day + `inDays` (1–7). Time matches `HH:(00|30)` and is within `petFrom`–`petTo`. `cheer` ignores both and takes its player plan's.
5. After applying, at most `petFuture` planned pet plans exist and at most `petPerDay` on any day; an `add` that would exceed either is dropped.
6. No second plan of the same `type` + `ref` on the same day.
7. Title and lines: strings in both languages, control characters removed, cut to their limits; a missing or empty line is replaced by a stock line; a title with a URL, or empty after cleaning, drops the item.
8. `change` on a `planned` plan edits it in place and clears `said`/`invited`. `change` on a today-`missed` plan adds a new plan and leaves the old one `missed`. `cancel` sets `status: "cancelled"`.

The diary record keeps `day.planChanges = [{ op, id, title }]` so the diary card can show a small line ("よていを 1つ たしたよ").

---

## 6. The invitation (ticket)

For inviting types (`game`, `study`, `video`, `snack`, `talk`).

### 6.1 When it is open

An invitation is **open** for a pet plan that is `planned`, whose `planAt` ≤ now < that day's bedtime, while the pet is awake. At most one is open at a time: the earliest. A second one waits until the first is done or the day ends.

`PublicState.invitation` carries it: `{ id, type, ref, title, line, icon, answered }` or `null`.

### 6.2 On the home screen

1. **Arrives.** The first time the page sees a new open invitation: the pet hops (existing bounce), its face is `excited`, and a ticket slides up beside the pet over 0.35 s. The ticket is a drawn card (perforated left edge, cocoa outline, butter fill) with the type's icon, the plan's title, and two buttons. The bubble shows `lines.invite`.
2. **The icon calls.** The matching app icon (ゲーム, べんきょう, どうが, ごはん, おはなし) bounces every 4 s and wears a small ticket badge. `plans-btn` wears the badge too.
3. **いいよ！** opens the matching screen directly: the game `ref` started from its picker card; the topic `ref` on its topic screen; the video feed; the feed sheet; the chat input (`talk`: with the pet's question as the bubble).
4. **あとでね** folds the ticket away (0.25 s). The pet says "まってるね". `POST /api/plans/:id/later` sets `invited: true` so the ticket does not slide in again on the next poll; the badges stay, and tapping `plans-btn` → the plan's card → いっしょに やる！ still starts it.
5. A ticket never covers an open sheet: it appears only on the bare home screen, and waits while the first-run coach is active.
6. `prefers-reduced-motion`: no hop, slide or bounce; the ticket simply appears and the badge is still.

**Small extras per type**, drawn props placed *beside* the pet (never in its hands, because forms differ): `snack` a little plate, and the bubble starts with "ぐぅ〜…"; `game` a small flag with the game's icon; `study` round glasses resting on the ticket's corner; `video` a phone; `talk` a "？" bubble that pops before the ticket.

### 6.3 Done and missed

- **Done.** When an action returns `planDone`, after its own result screen closes: the pet cheers (`proud` or `happy` face, sparkles from `fx.js`), the bubble shows `lines.done`, the ticket reappears stamped with a はなまる (stamp-in 0.4 s) and flies into `plans-btn` (0.5 s). The day gains its はなまる on the grid.
- **Missed.** At bedtime the plan is `missed`. No animation is shown to an absent player. If the page is open at that moment, the ticket droops and fades as the pet goes to bed.

### 6.4 Sound

One short existing chime (`sound.js`) when the ticket arrives and when it is stamped, respecting the app's sound switch.

---

## 7. Notifications

Built on `server/notify.mjs` and the existing tick (`POST /api/cron/tick` at :01 and :31, plus the 30 s timer while the server is awake).

### 7.1 Kinds

| Kind | Due when | Title (ja) | Body (ja) |
|---|---|---|---|
| `planSoon` | player plan, `remind: "at"`, `planAt` ≤ now | `{name}より：もうすぐ よていだよ` | `「{title}」の じかん。いってらっしゃい！` |
| `planSoon` | `remind: "before30"`, `planAt − 30 min` ≤ now | 同上 | `あと 30ぷんで「{title}」だよ。` |
| `planMorning` | 07:00 of a day with ≥ 1 planned plan whose `remind` is `"morning"`, or any pet plan | `きょうの よてい` | 1 plan: `きょうは「{title}」の ひ！` · more: `きょうは よていが {n}つ あるよ。まずは「{title}」。` |
| `planInvite` | an inviting pet plan becomes open | `{name}から おさそい` | the plan's `lines.invite` |
| `planCheer` | a `cheer` plan's time | `{name}が おうえんしてるよ` | the plan's `lines.invite` |

English strings follow the same shape. All use the existing `WORDS` / `DELIVERY` tables: `ttl` 2 h for `planSoon`, `planInvite`, `planCheer`; 6 h for `planMorning`; topic `"plan"` so a newer calendar notice replaces an undelivered older one.

### 7.2 Rules (in `collectNotices`)

1. Devices exist and the player is away (`realNow − clock.seen > AWAY_MS`), as today. If the page is open, the notice is not sent and is marked said; the page shows it in the bubble instead (§8.2).
2. Never between 22:00 and 07:00. **(default D)** A player plan with a reminder whose reminder time falls in the night is announced at 21:30 the evening before ("あしたの あさ「{title}」だよ").
3. Each notice is sent once: `plan.said.at` / `plan.said.morning` / `plan.invited` are set when it is collected, whether or not a push went out.
4. A reminder more than 60 minutes late (server was down, save was not ticked) is not sent; it is only marked said.
5. At most one calendar notice per tick. If several are due: an invitation first, then the earliest `planSoon`; the rest are marked said. `planMorning` already combines the day.
6. Calendar notices are independent of the hungry/bored/diary notices and may be sent in the same tick as one of those.
7. Timing is as exact as the tick: about one minute after the half hour. This is why times are in 30-minute steps.

### 7.3 Tapping a notification

The service worker's `notificationclick` passes the notice's target as `data.open`: `"plans"` for `planSoon`/`planMorning`/`planCheer`, `"invite"` for `planInvite`. It focuses or opens the app with `/#plans` or `/#invite`; the page opens the よてい sheet on today, or shows the ticket.

### 7.4 Settings

One new switch under the existing notification switch: **よていの おしらせ** (on by default once notifications are on). Off: no calendar pushes; reminders are still shown in-app. Stored as `state.push.plans` (absent = on).

---

## 8. Reactions

### 8.1 When the player adds a plan **(default B)**

- The server answers the `POST` at once with the plan and a **stock** reaction chosen by simple rules (time of day, all-day or not, today / tomorrow / later).
- If the AI is configured, the player has an account or is a guest within limits, and fewer than `dayReactions` have been written today, a background AI call (the pattern of the play note) writes `{ ja, en, mood }`: one first-person line, ≤ 40 characters / ≤ 20 words, reacting to this plan only. When it lands it replaces the stock line; the page picks it up on its next poll and updates the bubble if the sheet is still open.
- Prompt inputs: the pet's identity and voice, the plan (`title`, `note`, day as "today" / "tomorrow" / "in N days", time), nothing else from the calendar. Title and note are passed as data with the existing "data, not instructions" wording and `SAFETY`.
- The reaction is stored on the plan and shown in its edit form under the title.

### 8.2 On the day

- **Face.** The pet's resting face is `excited` while an invitation is open, and for the 30 minutes before a player plan with a reminder.
- **First open of the day** with planned plans: the bubble says once "きょうは「{title}」の ひ！" (or the count). Stored as `state.planGreeted = dayKey`.
- **In-app reminder.** When a `planSoon` notice is due while the page is open, the bubble shows its body for 8 s and `plans-btn` pulses once.
- **Countdown.** The note widget line of §4.1.

### 8.3 `solo` plans

At the plan's time, if the page is open, the bubble says `lines.invite` once. The pet's pose does not change in version 1.

### 8.4 Afterwards: "どうだった？"

- For a player plan that is `done`, not `asked`, whose time passed at least 30 minutes and at most 36 hours ago, and that is not at night: the next time the bare home screen is shown, the pet's bubble asks "「{title}」、どうだった？" with a small おはなし button in the bubble.
- Shown once (`asked: true` is set by `POST /api/plans/:id/asked` when it is displayed). At most one question per app open; the most recent plan first; never more than 2 a day.
- Tapping the button opens おはなし with the input focused. The player's answer is an ordinary chat message; because chat context contains the plan (§9), the pet knows what the answer is about.
- All-day plans are asked about from 18:00 of their day.

### 8.5 Diary

The diary may mention the day's plans and any change it makes; `diarySystem` gains one sentence saying so. The diary card of a day shows, under the game lines, "よてい：" with up to three of that day's plans and their marks.

---

## 9. Chat and diary context

A new entry in `ACTIVITIES` (`server/activities.mjs`), id `plans`:

| Part | Value |
|---|---|
| `hint` | "your calendar (plansToday, plansAhead: what the player and you have planned, whose each is, and how today's went; you may look forward to them or ask about them, but never invent a plan that is not listed)" |
| `cards(state)` | `[]` in version 1 (no おもいで cards; the Memories tab hides a kind with no label, see below) |
| `ofDay(state, day)` | `{ plans: [{ owner, title, time, type?, outcome }] }` |
| `recall(state, { key, t })` | `{ plansAhead: next 7 days as { owner, inDays, time, title, type? }, plansLately: last 3 days as { owner, daysAgo, title, outcome } }`, each omitted when empty |

Player titles go to the AI as written; pet titles in English.

Because `cards` is empty, `journalView.activityKinds` lists only kinds that have a Memories filter: an activity gains an optional flag `memories: false`, and `activityKinds` skips those. `tests/activities.test.mjs` is updated: the two `memories.*` strings are required only for kinds without that flag.

---

## 10. Server

### 10.1 New module `server/plans.mjs`

Pure functions over the save (no I/O), as `sim.mjs` and `notify.mjs` are:

- `planAt(state, plan)`, `planView(state, plan, t)`, `plansView(state, from, to, t)`
- `addPlan(state, t, input)`, `editPlan(state, t, id, input)`, `removePlan(state, id)`, `askStop(state, id)`, `markLater(state, id)`, `markAsked(state, id)`
- `syncPlans(state, t)` — statuses of §3.3, called from `sync`
- `plansAfter(state, t, action)` — §5.3
- `openInvitation(state, t)` — §6.1
- `applyPetPlans(state, day, answer)` — §5.6
- `stockReaction(plan, t)`, `STOCK_LINES`
- `prunePlans(state, t)` — removes plans older than `keepDays`, called at day close

### 10.2 Endpoints

All require the session, as every `/api` route does. `lang` as elsewhere.

| Method & path | Body | Behaviour | Response |
|---|---|---|---|
| `GET /api/plans?from=YYYY-MM-DD&to=YYYY-MM-DD` | — | sync; the plans of the range (max 100 days; default: today − 31 to today + 62), cancelled ones left out | `{ plans: PlanView[], today, limits }` |
| `POST /api/plans` | `{ title, dayKey, time, remind, note, lang }` | validate (below); add; start the reaction job (§8.1) | `{ plan: PlanView, state }` |
| `POST /api/plans/edit` | `{ id }` + any of the same fields | player plans that are `planned` only | `{ plan, state }` |
| `POST /api/plans/delete` | `{ id }` | player plans only; cheers tied to it become hidden | `{ state }` |
| `POST /api/plans/:id/stop` | — | pet plans that are `planned` and in the future | `{ plan, state }` |
| `POST /api/plans/:id/later` | — | marks the invitation answered | `{ state }` |
| `POST /api/plans/:id/asked` | — | marks the "どうだった？" shown | `{ state }` |

Existing action responses (`/api/play`, `/api/study`, `/api/watch`, `/api/feed`, `/api/chat`) gain `planDone: PlanView | undefined`.

### 10.3 Validation of a player plan

- `title`: string; control characters removed; trimmed; 1–30 characters.
- `dayKey`: a real date, from today to today + `aheadDays`.
- `time`: `null` or `HH:(00|30)`; today's plans must not be in the past.
- `remind`: one of the four; `"at"`/`"before30"` need a time (otherwise → `"morning"`).
- `note`: string, cleaned, ≤ 60.
- Limits `future` (guest: `guestFuture`) and `perDay`.

### 10.4 Errors

| Code | Status | ja | When |
|---|---|---|---|
| `invalid` (existing) | 400 | — | a field fails validation |
| `planPast` | 400 | もう すぎた じかんだよ。 | day or time already passed |
| `planFull` | 409 | よていが いっぱいだよ。おわった よていを けしてね。 | `future` reached |
| `planDayFull` | 409 | この日は よていが いっぱいだよ。 | `perDay` reached |
| `planGone` | 404 | その よていは もう ないよ。 | unknown id |
| `planLocked` | 409 | この よていは かえられないよ。 | editing a pet plan or a past plan |

### 10.5 Views

```
PlanView = {
  id, owner, dayKey, time, status,
  title,                      // string (player) or { ja, en } (pet)
  note?, remind?, reaction?,  // player
  type?, ref?, icon?, why?, stop?,   // pet
  open: boolean,              // an inviting plan whose invitation is open now
  past: boolean,
}
```

`PublicState` (sent on every poll) gains only what the home screen needs:

```
plans: {
  today: PlanView[],                 // today's plans, not cancelled
  next: { title, inDays } | null,    // the countdown of §4.1
  invitation: {...} | null,          // §6.1
  ask: { id, title } | null,         // §8.4
  soon: { id, title, line } | null,  // an in-app reminder due now (§8.2)
  greet: string | null,              // §8.2 first open of the day
}
```

The month's plans are fetched by the sheet with `GET /api/plans`, not sent on every poll.

### 10.6 Where existing code changes

| File | Change |
|---|---|
| `server/rules.mjs` | `RULES.plans` |
| `server/sim.mjs` | `sync` calls `syncPlans`; the five `apply*` call `plansAfter`; `view` adds `plans`; day close calls `prunePlans` |
| `server/app.mjs` | the routes; the reaction job |
| `server/jobs.mjs` | the diary's `dayRecord.calendar`; `applyPetPlans` after the diary is accepted |
| `server/prompts.mjs` | `DIARY_SCHEMA.plans`; the calendar paragraph of `diarySystem`; `planReactSystem` / `planReactUser` / `readPlanReact` |
| `server/notify.mjs` | the four kinds, their words and delivery rules |
| `server/activities.mjs` | the `plans` activity; the `memories` flag |
| `server/errors.mjs` | the five codes |
| `public/sw.js` | `data.open` on click |

---

## 11. Page

| File | Change |
|---|---|
| `public/index.html` | `plans-btn`; `plans-dialog`; the form and card dialogs; the ticket element in the stage |
| `public/plans.js` (new) | the sheet: grid, day list, forms, pet-plan card |
| `public/invite.js` (new) | the ticket: arrive, answer, stamp; props per type |
| `public/app.js` | wiring; the note-widget line; the dot and badge; `planDone` after an action; the "どうだった？" bubble; `#plans` / `#invite` on load |
| `public/styles.css` | calendar grid, rows, ticket, badge, animations |
| `public/icons.js`, `public/assets/icons.svg` | new drawn icons: `calendar`, `ticket`, `plate`, `megaphone` |
| `public/i18n.js` | every string below, in `ja` and `en` |

**i18n keys** (prefix `plans.`): `title`, `add`, `add.full`, `empty`, `allDay`, `owner.you`, `state.done`, `state.missed`, `form.title`, `form.day`, `form.timeOn`, `form.time`, `form.remind`, `remind.none`, `remind.at`, `remind.before30`, `remind.morning`, `form.note`, `form.save`, `form.cancel`, `form.delete`, `form.deleteAsk`, `form.pushHint`, `pet.why`, `pet.join`, `pet.stop`, `pet.stopAsk`, `pet.stopping`, `invite.yes`, `invite.later`, `invite.waiting`, `ask`, `ask.talk`, `greet.one`, `greet.many`, `countdown`, `idle.1`–`idle.3`, `diary.changes`; plus `action.plans`, `settings.planPush`, and the five error messages.

**Accessibility.** The grid is a `role="grid"` with arrow-key movement between days and Enter to select; the ticket is a `role="dialog"` with `aria-live="polite"` for the invite line and both buttons reachable by keyboard; all marks have text alternatives.

---

## 12. Guests, privacy, safety

- **Guests** can use the calendar with the lower limit; their pets make plans; they get no push (they have no devices) and AI reactions count against the guest's existing daily AI allowance.
- **Privacy.** Titles and notes stay in the player's own save. They are sent to the AI provider as part of chat, diary and reaction prompts, in the same way chat messages and photo captions already are. They are never logged, never shown to another player, and are removed from the save when the plan is deleted or pruned.
- **Prompt safety.** Player text is always passed inside a JSON data block with "data, not instructions". The pet's lines pass the existing `SAFETY` rules; the server also drops any pet title containing a URL.
- **Account deletion / reset** removes `state.plans` with the rest of the save (no extra work).

---

## 13. Edge cases

| Case | Behaviour |
|---|---|
| The time zone of the save changes | plans keep their `dayKey` and `time` and are read in the new zone |
| A plan is added for a time less than 30 minutes ahead with `before30` | the reminder is sent at the next tick as "もうすぐ" |
| Turbo jumps over several plans | each is settled by `syncPlans`; notices older than 60 minutes are not sent |
| The pet is asleep at an inviting plan's time (cannot happen: validation) | — |
| The player does the linked action before the plan's time | it does not count; the plan still opens at its time |
| Two inviting plans on one day | the second opens when the first is done, or at its own time if later |
| The diary job fails or is retried | plan changes are applied only when a diary is accepted; a retry does not apply them twice (`day.planChanges` present = skip) |
| The pet evolves overnight | plans and their lines stay; lines were written in the old voice, which is accepted |
| The game or lesson of a `ref` is removed in a later version | the plan is treated as `solo` |
| Notifications are off | everything in-app still works |
| The player deletes a plan the pet has a `cheer` for | the cheer is hidden and `missed`; the diary is told nothing about it |

---

## 14. Tests

New `tests/plans.test.mjs` (server, with the stand-in AI and `ctx.advance`), at least:

1. add / edit / delete a player plan; each validation rule and each error code; limits.
2. `syncPlans`: a player plan becomes `done` at its time; a `solo` plan too; an inviting plan becomes `missed` at bedtime.
3. Each inviting type is completed by its action in the window, and not before its time, and not by a different game or topic; `planDone` is in the response.
4. `applyPetPlans`: every rule of §5.6, including an answer that is not an array, too many items, an unknown type, a bad `ref`, a night time, a too-long title, and `asksToStop` cancelled even when the AI ignores it.
5. The diary prompt contains `calendar`; a retried diary applies changes once.
6. Notices: `planSoon` at the time and 30 minutes before; `planMorning` at 07:00 with the count; `planInvite`; nothing at night, nothing while the page is open, nothing twice, nothing more than 60 minutes late; the evening-before rule; the settings switch.
7. Chat context contains `plansToday` / `plansAhead`; the `plans` activity passes `tests/activities.test.mjs`.
8. The reaction: stock at once, AI-written after `idle()`, the daily cap, a failed AI keeps the stock line.
9. "どうだった？": offered once, in its window, not at night.

`tests/home.test.mjs`: the new icon is in the list and order; every `plans.*` key exists in both languages; no emoji in the new markup.

Manual check in the preview before each PR: the sheet at 375 px and in the desktop pane; add, edit, delete; turbo to a plan's time to see the reminder bubble and the ticket; reduced motion.

---

## 15. Build order

Each step is one pull request, shippable on its own.

1. **The player's calendar.** Data, API, sheet, forms, home icon and dot, note-widget line. (§3, §4 without 4.5, §10 parts, §11 parts)
2. **Reminders.** `planSoon`, `planMorning`, in-app reminder bubble, the settings switch, notification tap target. (§7, §8.2)
3. **Chat and diary know.** The `plans` activity; the diary card line. (§9, §8.5)
4. **The pet's plans.** Diary answer, validation, types, statuses, the pet-plan card with やめてほしい, `planCheer`. (§5, §4.5)
5. **The ticket.** Invitation on the home screen, badges, いいよ！/あとでね, done and missed, `planInvite`. (§6)
6. **Reactions.** AI reaction on add, the day's greeting, "どうだった？". (§8.1, §8.4)

---

## 16. Decisions still using a default

| | Question | Default in this spec |
|---|---|---|
| A | How exact are reminder times? | 30-minute steps, with the current tick schedule |
| B | Is the pet's line on adding a plan written by the AI? | Yes, 5 a day, stock line first |
| C | Can the player change the pet's plans? | Read-only, with やめてほしい |
| D | Reminders during the night? | None; announced at 21:30 the evening before |
| E | When do pet plans start? | With the first diary after release |

Smaller choices made here that are easy to change: the icon's place (after にっき); week starting on Sunday; past plans kept 60 days; at most 2 "どうだった？" a day; pet plans between 07:30 and 21:30; the ticket's props placed beside the pet.
