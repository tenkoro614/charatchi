# フリマ (Flea market; first built as おかいもの) — full specification

> **Name and voice (2026-12-12):** the app is called **フリマ**: a flea market where the cast sell to each other (C2C). Every item has a seller (`maker`), its one text (`blurb`) is the seller's own listing in the first person, and the reviews are buyers from the cast. Where this document says おかいもの or "the shop", read フリマ.

> **Badges of dream jobs (2026-12-12):** everything the フリマ sells is a **badge of a made-up dream job** a child would love to be (a star polisher, a cloud shepherd, a monster dentist, a sock detective…), listed by the member of the cast whose own settings make it a little ironic (Rocket, which has never launched, sells the shooting-star catcher's badge). There are no snacks and nothing is put out in the room: a badge is owned once, the pet pins it on its chest the moment its box is opened, wears one at a time, and keeps them all in the **バッジ** tab of おもいで (once もちもの). Where this document says "thing", "item" or もちもの, read "badge" and バッジ. The sections below are updated for it; the drawings are made by `scripts/make-shop-badges.mjs`.

Status: built (server/shop.mjs, public/shop.js, public/shop/items.js; tests/shop.test.mjs), with the defaults of §15 as written. Not built yet: the pet's own AI line on opening (§9.3) — the item's stock feeling is used.

Words: "player" is the person, "pet" is Mochi (whatever its current form). Japanese UI text is written as it will appear; English is the `en` string of the same key.

---

## 1. Summary

A small online shop inside Charatchi where the player orders things for the pet.

- The player pays with **はなまる**, earned by playing the game. There is no real money.
- An order is not instant. It becomes a **delivery on the calendar** (よてい), arrives on its day, and is opened together with the pet.
- Opened things are kept in **おもいで**, the app that is called にっき today, in a new tab **バッジ** (once もちもの).
- At night the pet sleeps with **the thing that was delivered last** beside its bed.
- What the shop sells is a **catalogue defined on the server**, added to by releases like games, videos and lessons. Nothing the pet does adds, removes or changes an item.

### 1.1 Principles

1. **Waiting is the fun.** The delivery date, the box and the unboxing matter more than the item.
2. **One catalogue for everyone.** Every player sees the same shop on the same day. Items arrive by release, not by AI.
3. **Kind money.** はなまる cannot be bought, lost, or go below zero. A cancelled order gives everything back.
4. **Badges are keepsakes.** A badge never makes a game easier or a meter fuller for ever: it lifts ごきげん once, when its box is opened.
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
- On the home screen, beside the day: a はなまる pill with the count. It hops when the count grows; a tap opens the フリマ.
- When はなまる are earned, the stamp that already appears (ticket, exam) is followed by "+1" flying to the おかいもの icon. Nothing new is shown for the diary's and the welcome stamp except a line in the shop ("きょうの はなまる +1").

---

## 3. The catalogue

### 3.1 Where it lives

`public/shop/items.js`, one frozen list `ITEMS`, in the same spirit as `public/shows/feed.js` and `public/study/topics.js`. The server imports it; the page imports the same file to draw the shop. **An item exists only because a release put it there.**

```js
{
  id: "star-polisher",                  // kebab-case, never reused
  category: "sky",                      // sky | night | creature | water | fun
  name: { ja: "ほしみがき", en: "Star Polisher" },
  maker: "astronaut",                   // the seller, a member of the cast (public/cast.js)
  blurb: { ja: "…", en: "…" },          // the seller's own listing, first person, in its voice
  price: 4,                             // 1…8 はなまる
  days: 2,                              // delivery time in days: 1, 2 or 3
  released: "2026-12-20",               // the day it came out (NEW for 3 days, public/news.js rule)
  until: null,                          // or a date: a seasonal badge leaves the shop after it (owned ones stay)
  icon: "shop/star-polisher",           // the badge: public/assets/shop/<id>.svg
  feel: [ { ja, en }, … ],              // 3 stock lines: how the pet feels being it, first person
  reviews: [ { by: "rocket", stars: 4, ja, en }, … ],   // 3, by members of the cast, in character (public/cast.js)
  mood: 18,                             // ごきげん +mood when its box is opened (nothing feeds)
}
```

Rules, checked by tests:

- Ids are unique; names, blurbs and feelings exist in both languages; reviews are by members of `MOCHI` and each reviewer appears at most once per item.
- Every badge is owned once (there is no `once` and no `place`); nobody reviews their own badge, nor more than three in all.
- Every badge has its drawing in `public/assets/shop/`.
- No Unicode emoji, no real brand names.

### 3.2 Categories

| Category | ja | What is in it | Version 1 size |
|---|---|---|---|
| sky | そら | star polisher, cloud shepherd, rainbow painter, shooting-star catcher, thunder tuner, sun waker | 6 |
| night | よる | dream courier, pillow inspector, moon baker, yawn collector, ghost lullaby singer | 5 |
| creature | いきもの | monster dentist, dinosaur sitter, cat translator, snowman stylist | 4 |
| water | みず | bubble maker, puddle tester, undersea postman | 3 |
| fun | わくわく | ice cream taster, candy-floss cloud maker, sock detective, treasure-map maker | 4 |

22 badges at launch, every one with its own shape and size (a pillow-shaped badge, a cracked egg, a sock, a grumpy thunder cloud…). New ones are added in later releases, a few at a time.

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

1. Header: "おかいもの", the はなまる counter. On a sale day only (§4.7), the sale's sign under it: an awning, the sale's name, "ぜんぶ ○% オフ", why the prices fell, and until when. On any other day there is no sign. Then "とどく もの" (orders on the way: a row of small boxes with their day, tap one for §4.5).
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
- On success: the box, with the badge peeking out of its top, hops up from the confirm sheet and flies in an arc into the よてい icon (about a second), which wiggles as it lands with a soft "pon". With reduced motion there is no flight, only the wiggle. Meanwhile the pet hops and says a line ("わーい！ ○日が たのしみ！"), and the shop shows the order under とどく もの.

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

### 4.7 Sales

- The calendar of sales is in the catalogue (`SALES` in public/shop/items.js), the same every year, on the player's game day:

| Sale | Days | Off |
|---|---|---|
| おとしだま セール | Jan 1-3 | 20% |
| とけとけ なつの セール | Jul 25-31 | 25% |
| くろねこ フライデー | the Friday after the fourth Thursday of November, to the Sunday | 30% |
| ピコピコ マンデー | the Monday after | 40% |

- Every item costs `round(price × (100 − off) / 100)`, never below 1 (`priceOn`). The server charges that price; a cancel gives back what was paid.
- Each sale has a silly reason told in one line (a black cat nibbled the price tags; Rocket pressed the wrong button).
- The sign is a picture (public/assets/shop/sale/, drawn by scripts/make-sale-scenes.mjs): the sale's own scene at the time of day (morning, day, evening, night: the sky, the sun or the moon and stars), with bunting across the top in the weekday's colours (confetti at the weekend). The words sit over it.
- While the pet sleeps, the badge delivered last lies on its pillow (§8.2).
- Cards and the item page show the old price struck through beside the sale price. The フリマ's icon wears a small "セール" tag. The pet knows of the sale (`saleToday` in its recall) and may mention it once.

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

- **Every badge** lifts ごきげん by its `mood` when its box is opened (capped at 100). ごきげん is the pet's only meter, so a badge and a photo from ごはん lift the same thing.
- The badge is added to `state.things` and the pet **pins it on at once** (the badge it wore before comes off). The first time, a hint points at おもいで.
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
| おもいで | photos, games, videos, study cards | unchanged, plus a new filter バッジ for delivery cards |
| **バッジ** | every badge delivered | new |

(The forms tab, if shown today, keeps its place after these.)

### 7.3 The memory card of a delivery

Delivered things are a fifth kind in `server/activities.mjs` (`id: "things"`), so they flow through the same interface as games and plans:

- `cards`: one per opened order — icon the item's, tone "gift", title the item's name, meta the category, note the pet's feeling, facts "○月○日に とどいた".
- `ofDay`: `{ delivered: [names] , ordered: [names] }` for the diary and for chat.
- `recall`: `{ myBadges: [name + how I felt], wearingBadge: name, onTheWay: [name + day], besideMyBed: name }`.

### 7.4 The バッジ tab

A grid of every badge owned, newest first: the badge, its name, the day it came, and つけてる on the one worn. Tapping one opens a card:

- the badge, the name, the day it came, and the pet's line about it;
- **つける** / **はずす** (pin it on, which takes off the one worn; or take it off);
- nothing can be sold, thrown away or given back.

---

## 8. The badge on the pet

### 8.1 By day

The pet wears **one badge at a time**, pinned on its chest at a fixed spot (the same for every form: `BADGE_AT` in public/shop.js). Nothing else from the market is drawn in the room.

### 8.2 By night: on the pillow

While the pet sleeps, the badge is not drawn on it. Instead **the badge that was delivered last lies on its pillow**, beside its head, tilted a little, the way a child puts a treasure by the pillow for the night.

- "Delivered last" = the badge with the latest **opening** time (`state.things` newest). If several boxes were opened on the same day, it is the last one opened.
- A box that arrived but was **not opened** before bedtime stands on the floor beside the bed **as a box**, and it wins over older badges. With several unopened boxes, the one that arrived last.
- It does not matter which badge is worn by day.
- With nothing delivered yet, nothing stands there.
- It is drawn on the right of the pillow in the in-bed picture (`PILLOW_AT` in public/shop.js), with the night's tint. It is not a button.
- `publicState.shop.bedside` = `{ item: id } | { box: true } | null`, worked out by the server so that the page, a shared picture and the AI agree.

### 8.3 Evolved forms **(default)**

Every evolution redraws the pet, so the badge sits at one fixed anchor for every form. If it looks wrong on a form, it can be taken off; nothing else depends on it.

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
| opened | the badge's `feel` line |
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

Through the `things` activity (§7.3) the chat and diary prompts get: what is on the way and when, what arrived today, the badges the pet owns (names only, newest 10), the one it wears (it may play at that job a little), and what stands beside the bed. The prompt says the pet may thank the player and look forward to deliveries, and must not ask for real-world purchases or money.

---

## 10. Data model

```js
state.wallet = { hanamaru: 3, earned: { "2026-12-20": { welcome: true, diary: true } } }   // per-day flags for the once-a-day stamps
state.orders = [ { id: "o12", item: "star-polisher", price: 4, at, dayKey, arriveAt, status, openedAt, note: null } ]
state.things = [ { item: "star-polisher", order: "o12", at, worn: true } ]      // the badges, in the order they were opened; one worn
state.wishes = [ { item: "moon-baker", at, line: { ja, en } } ]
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
| `POST /api/shop/thing` `{ item, worn }` | pins a badge on (the worn one comes off) / takes it off |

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
- `bedside`: nothing; the last opened of several; an unopened box wins; the latest box of several; which badge is worn does not matter.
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
3. おもいで: the rename, the memory card, the バッジ tab, wearing a badge, the bedside badge.
4. The wish list, the cast's reviews on the item page, chat and diary context.
