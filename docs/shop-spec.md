# フリマ (Flea market; first built as おかいもの) — full specification

> **Name and voice (2026-12-12):** the app is called **フリマ**: a flea market where the cast sell to each other (C2C). Every item has a seller (`maker`), its one text (`blurb`) is the seller's own listing in the first person, and the reviews are buyers from the cast. Where this document says おかいもの or "the shop", read フリマ.

Status: built (server/shop.mjs, public/shop.js, public/shop/items.js; tests/shop.test.mjs), with the defaults of §15 as written. Not built yet: the pet's own AI line on opening (§9.3) — the item's stock feeling is used.

Words: "player" is the person, "pet" is Mochi (whatever its current form). Japanese UI text is written as it will appear; English is the `en` string of the same key.

---

## 1. Summary

A small online shop inside Charatchi where the player orders things for the pet.

- The player pays with **はなまる**, earned by playing the game. There is no real money.
- An order is not instant. It becomes a **delivery on the calendar** (よてい), arrives on its day, and is opened together with the pet.
- Opened things are kept in **おもいで**, the app that is called にっき today, in a new tab **もちもの**.
- At night the pet sleeps with **the thing that was delivered last** beside its bed.
- What the shop sells is a **catalogue defined on the server**, added to by releases like games, videos and lessons. Nothing the pet does adds, removes or changes an item.

### 1.1 Principles

1. **Waiting is the fun.** The delivery date, the box and the unboxing matter more than the item.
2. **One catalogue for everyone.** Every player sees the same shop on the same day. Items arrive by release, not by AI.
3. **Kind money.** はなまる cannot be bought, lost, or go below zero. A cancelled order gives everything back.
4. **Things are keepsakes.** An item never makes a game easier or a meter fuller for ever. A snack is the one exception, once.
5. **The pet has feelings about its things**, in the first person, like a line of its diary.
6. **Safe for children.** No real brands, no real prices, no pressure to buy, no countdown timers that punish.

### 1.2 Out of scope (version 1)

- Buying はなまる, ads, or anything to do with real money.
- Items that change how a game plays.
- Clothes drawn to fit each evolved form (see §8.3 for what version 1 does instead).
- Gifts from the pet to the player, or between players.
- The AI inventing items, prices or stock.

---

## 2. Money: はなまる

### 2.1 Earning

| The player… | はなまる | Limit |
|---|---|---|
| keeps one of the pet's plans together (the ticket is stamped) | 1 | as many as there are plans |
| passes a study topic's exam for the first time | 2 | once per topic |
| has the pet's diary come out for a day | 1 | once per day |
| opens the game on a day (a welcome stamp) **(default)** | 1 | once per day |

- A new pet starts with **3** はなまる, enough for one small order on the first day.
- The wallet is capped at **99**. Earnings past the cap are dropped, and the page says so once ("さいふが いっぱい！").
- Earning is decided on the server at the moment the thing happens (`earn(state, reason, t)`); the page never sends an amount.
- Old saves start with 3 plus 2 for each exam already passed, capped at 20 **(default)**.

### 2.2 Spending

- Prices are whole numbers from **1 to 8**.
- The price is taken when the order is placed. If the wallet is short the order is refused (`shopShort`).
- Cancelling an order before its delivery day gives the whole price back.

### 2.3 Where the player sees it

- A small はなまる counter in the shop's header and on the item page.
- When はなまる are earned, the stamp that already appears (ticket, exam) is followed by "+1" flying to the おかいもの icon. Nothing new is shown for the diary's and the welcome stamp except a line in the shop ("きょうの はなまる +1").

---

## 3. The catalogue

### 3.1 Where it lives

`public/shop/items.js`, one frozen list `ITEMS`, in the same spirit as `public/shows/feed.js` and `public/study/topics.js`. The server imports it; the page imports the same file to draw the shop. **An item exists only because a release put it there.**

```js
{
  id: "star-net",                       // kebab-case, never reused
  category: "toy",                      // snack | toy | wear | decor | book
  name: { ja: "ほしの あみ", en: "Star Net" },
  blurb: { ja: "…", en: "…" },          // one or two sentences, what it is
  price: 3,                             // 1…8 はなまる
  days: 2,                              // delivery time in days: 1, 2 or 3
  released: "2026-12-20",               // the day it came out (NEW for 3 days, public/news.js rule)
  until: null,                          // or a date: a seasonal item leaves the shop after it (owned ones stay)
  once: true,                           // false only for snacks: can be ordered again
  icon: "shop/star-net",                // public/assets/shop/<id>.svg
  feel: [ { ja, en }, … ],              // 2–3 stock lines: how the pet feels about it, first person
  reviews: [ { by: "rocket", stars: 1, ja, en }, … ],   // 2–3, by members of the cast, in character (public/cast.js)
  mood: 12,                             // ごきげん +mood when its box is opened (every item; nothing feeds)
  place: "bedside",                     // where it stands in the room: bedside | shelf | wall | floor (see §8)
}
```

Rules, checked by tests:

- Ids are unique; names, blurbs and feelings exist in both languages; reviews are by members of `MOCHI` and each reviewer appears at most once per item.
- `once: false` only when `category === "snack"`.
- Every item has its drawing in `public/assets/shop/`.
- No Unicode emoji, no real brand names.

### 3.2 Categories

| Category | ja | Kept after opening? | Version 1 size |
|---|---|---|---|
| snack | おやつ | No: eaten at once, ごきげん +`mood` | 5 |
| toy | おもちゃ | Yes | 6 |
| wear | ふく | Yes, can be put on | 4 |
| decor | へやの かざり | Yes, can be placed | 5 |
| book | ほん | Yes | 2 |

About 22 items at launch. New ones are added in later releases, a few at a time.

### 3.3 What is NOT in the catalogue

- No "recommended for Mochi" row built from what the pet did. The front page is ordered by release and category only (§4.2).
- The pet's wish list (§9.2) only points at items that already exist. It never creates one.

---

## 4. The shop (the player's side)

### 4.1 Home screen

- A new icon, **おかいもの** (a paper bag), in the app grid (its place: §12). Locked while the pet sleeps, like the other apps **(default)**.
- Its badge (server/badges.mjs, app `shop`) is the number of **boxes waiting to be opened**. A box cannot be opened while the pet sleeps, so the badge is hidden then (`awake: true`).

### 4.2 Front page

From top to bottom:

1. Header: "おかいもの", the はなまる counter, and "とどく もの" (orders on the way: a row of small boxes with their day, tap one for §4.5).
2. **あたらしい しょうひん** — items released in the last 3 days (hidden when there are none).
3. **モチの ほしいもの** — the wish list (§9.2), at most 3, each with a small heart (hidden when empty).
4. Category tabs: ぜんぶ / おやつ / おもちゃ / ふく / かざり / ほん. Cards in a 2-column grid: drawing, name, price, and one of the marks NEW / もってる (owned) / とどく まえ (on the way).

Items past their `until` date are not listed. An owned `once` item stays listed, greyed, with もってる.

### 4.3 Item page

- The drawing, large; the name; the blurb; the price in はなまる; "とどくのは ○月○日(○)" worked out from today and `days`.
- Reviews by the cast, with stars. They are written once in the catalogue and are the same for everyone.
- **ちゅうもんする** (primary). Disabled with a reason when: not enough はなまる ("あと ○こ たりないよ"), already owned, already on the way, or three orders are already on the way.

### 4.4 Ordering

- One tap on ちゅうもんする, then a small confirm sheet: the item, the price, the day it comes, **ちゅうもんする** / **やめる**. No second confirmation.
- On success: the box flies to the よてい icon, the pet says a line ("わーい！ ○日が たのしみ！"), and the shop shows the order under とどく もの.

### 4.5 An order on the way

- Card: the item, the day it comes, **キャンセル** (until the end of the day before delivery). After that the button is gone: "もう はこんでいるよ".
- Cancelling returns the price and removes the delivery from the calendar.

### 4.6 Limits (`RULES.shop`)

| Limit | Value |
|---|---|
| Orders on the way at once | 3 |
| Orders placed per day | 3 |
| Wallet cap | 99 |
| Guests | may browse and order like anyone; nothing is different **(default)** |

---

## 5. Delivery on the calendar

### 5.1 The plan

Placing an order adds one plan to `state.plans`:

```js
{ id, owner: "player", kind: "delivery", order: "<order id>", dayKey, time: null, status: "planned",
  title: { ja: "おとどけ：ほしの あみ", en: "Delivery: Star Net" } }
```

- It is drawn in the calendar with a **box icon** and the きみ label. It shows on the day's dot like any plan of the player.
- It **cannot be edited or deleted from the calendar**. Tapping it opens the order card (§4.5), where it can be cancelled.
- It does not count toward the player's plan limits (`future`, `perDay`).
- It has no reminder setting. The arrival has its own notification (§6.3).
- The pet does not react to it with the "new plan" reaction of the calendar; it has its own lines (§9.1).

### 5.2 The delivery day

- `dayKey` = the order's day + `days`, in the player's time zone (the calendar's own day arithmetic, `dayAfter`).
- The **arrival time** is fixed when the order is placed: a whole quarter of an hour between 10:00 and 18:00, chosen from the order's id so it is stable (`arriveAt`). It is not shown; the calendar says "いちにち".
- If the pet is asleep at that moment (it cannot be, between 10 and 18, but a newborn kept up late changes nothing here), the box simply waits.

### 5.3 Status

| Order status | Meaning | Plan status |
|---|---|---|
| `ordered` | on the way | `planned` |
| `arrived` | the box is at home, not opened | `planned` until opened |
| `opened` | opened; the item is owned or eaten | `done` |
| `cancelled` | cancelled before the day; the plan is removed | — |

There is no "missed": a box waits for ever. A box that has waited more than a day makes the pet mention it once a day.

---

## 6. Arrival and unboxing

### 6.1 The box

From `arriveAt` on, `publicState.shop.boxes` lists the arrived, unopened orders, oldest first. On the home screen a cardboard box sits to the right of the pet (one box drawn, with a "×2" mark for more).

### 6.2 The banner

When a box is waiting and the home screen is bare, the same banner as the pet's invitation drops in at the top:

- small line "にもつが とどいたよ！", big line the item's name, buttons **あける** / **あとで**.
- An invitation ticket and a delivery banner never show together: the invitation goes first.
- あとで folds it away for this visit; the box stays and can be tapped.

### 6.3 Notification (push)

One kind, `shopArrived`: "モチ：にもつが とどいたよ！ いっしょに あけよう". Sent once per order at `arriveAt` if the player is away, under the existing rules of `collectNotices` (quiet at night, the daily cap). Tapping it opens the home screen. It has its own switch in せってい, on by default, shared with the calendar's **(default)**.

### 6.4 Opening

A short scene on the home screen (about 3 seconds, skippable by tapping):

1. The pet hops to the box and shakes it.
2. The lid pops, the item rises with a few stars, its name appears.
3. The pet says the item's first feeling (`feel[0]`, or the AI's line, §9.3).

Then:

- **Every item** lifts ごきげん by its `mood` when its box is opened (capped at 100). Nothing from the market feeds the pet: おなか is for ごはん.
- **snack**: the pet eats it with the usual munch. Nothing is kept except the memory.
- **anything else**: it is added to `state.things`, and a toast says "もちものに はいったよ". The first time, a hint points at おもいで.
- A memory card is written (§7.3) and the delivery's plan becomes `done` with its はなまる drawn on the calendar. Opening a delivery does **not** earn a はなまる (it would be money for spending money).

Several boxes are opened one after another, oldest first, each with its own tap.

---

## 7. にっき becomes おもいで

### 7.1 The rename

The home-screen app にっき is renamed **おもいで** (`action.diary` → "おもいで" / "Memories"), with the same book icon. Its badge keeps counting unread diary days.

### 7.2 Tabs

| Tab | Holds | Change |
|---|---|---|
| にっき | the daily diary | unchanged; it is still the first tab |
| おもいで | photos, games, videos, study cards | unchanged, plus a new filter もちもの for delivery cards |
| **もちもの** | everything delivered and kept | new |

(The forms tab, if shown today, keeps its place after these.)

### 7.3 The memory card of a delivery

Delivered things are a fifth kind in `server/activities.mjs` (`id: "things"`), so they flow through the same interface as games and plans:

- `cards`: one per opened order — icon the item's, tone "gift", title the item's name, meta the category, note the pet's feeling, facts "○月○日に とどいた".
- `ofDay`: `{ delivered: [names] , ordered: [names] }` for the diary and for chat.
- `recall`: `{ myThings: [name + how I felt], onTheWay: [name + day] }`.

### 7.4 The もちもの tab

A grid of everything owned, newest first: drawing, name, the day it came. Tapping one opens a card:

- the drawing, the name, the day it came, and the pet's line about it;
- for **wear**: **きせる** / **はずす**;
- for **decor**, **toy**, **book**: **かざる** / **しまう** (put out in the room, or away);
- nothing can be sold, thrown away or given back.

Snacks are not listed here (they were eaten); their cards remain under おもいで.

---

## 8. Things in the room

### 8.1 By day

- One **wear** item at a time, drawn as a small prop on the pet (version 1: a fixed place above or beside the pet, the same for every form; see §8.3).
- Up to **three** placed things (decor, toy, book) stand at fixed spots of the meadow: left, right, far right. Placing a fourth asks which to put away.

### 8.2 By night: beside the bed

While the pet sleeps, the day's things are not shown. Instead **one thing stands beside the bed: the one that was delivered last.**

- "Delivered last" = the kept item with the latest **opening** time (`state.things` newest). If several boxes were opened on the same day, it is the last one opened.
- A box that arrived but was **not opened** before bedtime stands beside the bed **as a box**, and it wins over older things: the newest delivery is what the pet goes to sleep next to. With several unopened boxes, the one that arrived last.
- A snack leaves nothing to put there, so it never counts; the previous thing stays.
- It does not matter whether the thing is worn, placed or put away by day.
- With nothing delivered yet, nothing stands there.
- It is drawn at the right of the bed, small, with the night's tint. Tapping the sleeping pet keeps doing what it does today; the bedside thing is not a button.
- `publicState.shop.bedside` = `{ item: id } | { box: true } | null`, worked out by the server so that the page, a shared picture and the AI agree.

The pet may mention it the next morning ("ほしの あみと いっしょに ねたよ").

### 8.3 Clothes and evolved forms **(default)**

Every evolution redraws the pet, so clothes cannot be fitted to each body. Version 1 draws a wear item as a small accessory floating at a fixed anchor (a hat above the head line, a scarf at the neck line taken from `character-layout.json`), the same for every form. If it looks wrong on a form, the item can be taken off; nothing else depends on it.

---

## 9. What the pet says and knows

### 9.1 Stock lines

Moments with fixed lines (three variants each, both languages), so the feature works without AI:

| Moment | Example |
|---|---|
| ordered | わーい！ ○日が たのしみ！ |
| the day before | あした、にもつが くるね。そわそわ… |
| arrived | にもつが とどいたよ！ はやく あけよう！ |
| a box has waited a day | はこ、まだ あけないの？ |
| opened (not a snack) | the item's `feel` line |
| snack eaten | おいしい〜！ ありがとう！ |
| cancelled | そっか… また こんどね。 |
| morning after a delivery | ○○と いっしょに ねたよ。 |

### 9.2 The wish list

When the nightly diary is written, the AI **may** name one item id the pet wishes for (`DIARY_SCHEMA.wish`: an id from a list it is given, or null) with a line why (first person, at most 60 characters).

- The list it is given is the catalogue minus what is owned, on the way, or past `until`. An answer that is not in that list is dropped.
- `state.wishes` keeps at most 3, newest first; a wish leaves when the item is ordered.
- The wish changes **nothing** about the item: not its price, its delivery time, or whether it is sold. It is a heart on an existing card and a line on the item page ("モチ：○○").
- Without AI (or with no answer) there are simply no wishes.

### 9.3 A line of its own on opening **(default)**

As with a game's memory: the stock `feel` line is shown at once, and an AI call in the background may replace the memory card's note with the pet's own line. At most 3 such calls a day.

### 9.4 Chat and diary context

Through the `things` activity (§7.3) the chat and diary prompts get: what is on the way and when, what arrived today, what the pet owns (names only, newest 10), and what stands beside the bed. The prompt says the pet may thank the player and look forward to deliveries, and must not ask for real-world purchases or money.

---

## 10. Data model

```js
state.wallet = { hanamaru: 3, earned: { "2026-12-20": { welcome: true, diary: true } } }   // per-day flags for the once-a-day stamps
state.orders = [ { id: "o12", item: "star-net", price: 3, at, dayKey, arriveAt, status, openedAt, note: null } ]
state.things = [ { item: "star-net", order: "o12", at, worn: false, placed: false } ]      // kept items, in the order they were opened
state.wishes = [ { item: "moon-lamp", at, line: { ja, en } } ]
```

- `state.orders` keeps opened and cancelled orders for 60 days (as plans are kept), then drops them; `state.things` is kept for ever.
- Pruning happens in `closeDay`, with the plans.

---

## 11. Server

### 11.1 New module `server/shop.mjs`

`itemOf(id)`, `shopView(state, t)`, `earn(state, reason, t)`, `placeOrder(state, t, itemId)`, `cancelOrder(state, t, orderId)`, `syncOrders(state, t)` (ordered → arrived at `arriveAt`), `openOrder(state, t, orderId)`, `setThing(state, itemId, { worn, placed })`, `bedside(state, t)`, `homeShop(state, t)`, `shopNotice(state, t, { send })`, `applyWish(state, answer, t)`, `pruneOrders(state, t)`.

### 11.2 Endpoints

| Method and path | Does |
|---|---|
| `GET /api/shop` | the catalogue's ids with each one's state for this player (owned / on the way / wished), the wallet, the orders on the way |
| `POST /api/shop/order` `{ item }` | places an order; returns the order, the plan and the state |
| `POST /api/shop/cancel` `{ order }` | cancels it; returns the state |
| `POST /api/shop/open` `{ order }` | opens an arrived box; returns what happened (kept or eaten, the delta) and the state |
| `POST /api/shop/thing` `{ item, worn?, placed? }` | puts on / takes off, puts out / away |

All of them need the pet to be awake, except `GET /api/shop` and `cancel`.

### 11.3 Errors

`shopGone` (no such item, or past `until`), `shopShort` (not enough はなまる), `shopOwned`, `shopOnTheWay`, `shopFull` (three on the way, or three ordered today), `shopTooLate` (cancel on or after the delivery day), `shopNotHere` (open before it arrived), `shopNoRoom` (a fourth placed thing).

### 11.4 `publicState`

```js
shop: {
  hanamaru,                          // the wallet
  boxes: [ { order, item } ],        // arrived, unopened, oldest first
  onTheWay: [ { order, item, dayKey } ],
  worn: itemId | null,
  placed: [ itemId, … ],             // at most 3
  bedside: { item } | { box: true } | null,
}
badges.shop                          // boxes.length, 0 while asleep
```

### 11.5 Where existing code changes

- `server/sim.mjs`: `advance` calls `syncOrders`; `closeDay` calls `pruneOrders`; `publicState.shop`; the once-a-day stamps (`earn`) where the day opens and where the diary comes out.
- `server/plans.mjs`: plans of `kind: "delivery"` are skipped by edit / delete / limits / reactions, and `planView` gives them the box icon and `order`.
- `server/app.mjs`: the routes; `earn` after a kept plan (`planDone`) and a first exam pass.
- `server/badges.mjs`: one entry, `shop`.
- `server/activities.mjs`: the fifth kind, `things`.
- `server/notify.mjs`: `shopNotice` in `collectNotices`.
- `server/prompts.mjs`, `server/jobs.mjs`: `DIARY_SCHEMA.wish`, the list of ids, `applyWish`.
- `server/rules.mjs`: `RULES.shop`.

---

## 12. Page

- `public/shop.js` (new): the sheet, the item page, the confirm sheet, the order card.
- `public/shop/items.js` (new): the catalogue. `public/assets/shop/*.svg`: the drawings, and one box.
- `public/invite.js`: the banner learns a second kind (a delivery) with its own words and buttons.
- `public/app.js`: the ninth icon and its badge, the box beside the pet, the unboxing scene, the day's things and the bedside thing, the rename to おもいで, the もちもの tab and its card.
- `public/plans.js`: a delivery row (box icon, opens the order card).
- `public/i18n.js`: `shop.*`, `things.*`, the renamed `action.diary`.
- The app grid keeps two rows of four, in this order (decided by the product owner):
  - row 1: おはなし · ごはん · よてい · おもいで
  - row 2: どうが · ゲーム · おかいもの · べんきょう
- せってい leaves the grid for a **second page**: swiping the grid sideways shows it, as the pages of a phone's home screen do. Two small dots under the grid say which page is showing, and tapping a dot changes the page too (for a mouse or a keyboard).

---

## 13. Edge cases

- **The item leaves the shop (`until`) while on the way**: the order still arrives.
- **An item is removed from the catalogue by a later release**: it should not happen (ids are never removed; use `until`). If an id is unknown, an order on the way is cancelled with its price returned, and an owned thing is hidden, not deleted.
- **Turbo clock / the game date jumps**: `syncOrders` works from `arriveAt`, so several orders may arrive at once; they are opened one by one.
- **The pet evolves**: nothing changes; things belong to the pet, whatever its form.
- **A new pet is started**: wallet, orders, things and wishes start again with the save.
- **Ordering at 23:59**: the day of the order is the game day of `state.sim.t` in the player's time zone, like every plan.
- **Cancel at midnight**: allowed while `today < dayKey`.
- **Wallet at 99**: earnings are dropped; nothing else is blocked.
- **Offline or failed request while opening**: the box stays; nothing is half-opened, because the server opens it in one step.

---

## 14. Tests

- `earn`: each reason, the once-a-day flags, the cap, old saves.
- The catalogue's own rules (§3.1).
- `placeOrder`: price taken, plan created on the right day, every refusal; `cancelOrder`: refund, plan removed, too late.
- `syncOrders`: arrival at `arriveAt`, several at once; a delivery plan cannot be edited or deleted and does not count toward limits.
- `openOrder`: kept or eaten, the meter's cap, the memory card, the plan done, no はなまる earned.
- `bedside`: nothing; the last opened of several; an unopened box wins; the latest box of several; a snack does not count; worn / placed / put away does not matter.
- `things` in chat and diary context; `applyWish` drops ids not offered; a wish never changes an item.
- The badge; the notification (once per order, quiet rules).
- i18n keys in both languages; no emoji.

---

## 15. Defaults to confirm

1. A welcome はなまる once a day for opening the game (§2.1), and the starting amounts (3 for a new pet; old saves 3 + 2 per passed exam, at most 20).
2. おかいもの is locked while the pet sleeps (§4.1).
3. The arrival notification shares the calendar's switch in せってい (§6.3).
4. Clothes as small accessories at a fixed anchor, the same on every form (§8.3).
5. An AI line of the pet's own on opening, at most 3 a day (§9.3).

## 16. Build order

1. The wallet and the catalogue: `earn`, about 22 drawn items, the shop sheet and the item page (ordering disabled).
2. Orders as deliveries on the calendar, cancelling, arrival, the banner, the notification, the unboxing.
3. おもいで: the rename, the memory card, the もちもの tab, wearing and placing, the bedside thing.
4. The wish list, the cast's reviews on the item page, chat and diary context.
