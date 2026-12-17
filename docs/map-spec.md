# マップ (the town map) — full specification

Status: full spec, draft 3 (draft 2 rewrote it as a map app in the style of Google Maps; draft 3 adds what a trip needs and gives, §6.5–6.7). Nothing is built yet. Sections marked **(default)** use my recommendation for a question the product owner has not answered; they are listed again in §17.

Words: "player" is the person, "pet" is Mochi (whatever its current form). A **spot** is one place on the map with its own page: a description, a picture, reviews. A **trip** (おでかけ) is one outing: home → a spot → home. A **friend** is a member of the cast (`public/cast.js`). Japanese UI text is written as it will appear; English is the `en` string of the same key.

---

## 1. Summary

**マップ** is a map app for the pet's town. It works the way a real map app does: a map you drag and zoom, pins, a search bar, category chips, and a card for each spot that slides up from the bottom with its **picture**, **description** and **reviews**. The look is the game's own: no real map service's name, logo, colours or pin shape.

There are **100 spots** in all: scenery, the shopping centre and other shops, places to play, and friends' houses. Version 1 opens with 20 of them; the rest are added later, one catalogue entry at a time (Appendix A lists all 100).

1. The player finds a spot (by dragging the map, searching, or the chips) and opens its card.
2. **ここへ いく** shows the route along the roads, like directions: the walking time, the time there, when the pet will be home.
3. **しゅっぱつ！** sends the pet off, with a little going-out scene.
4. While it is out, the room is empty: a **signboard (かんばん)** and a **note** in the pet's hand stand where it stood. The trip is added to **よてい**, and any plan of the pet's that falls inside the trip is skipped. On the map the pet can be followed along the route, like navigation.
5. When it comes home there is a ただいま scene, a new **おもいで** (a snapshot of the pet at the spot, with the pet's own review), and a push notification if the player is away.

### 1.1 Principles

1. **One shape for every spot.** Scenery, shops and friends' houses are the same kind of object (§4.2). The app never asks "which spot is this?"; it only reads the spot's fields.
2. **A trip is four times.** Leaving, arriving, starting back, home — fixed when the trip starts. Where the pet is, what the sign says and what is locked all follow from those four times and the clock (§6). No timers, and no saved state beyond `out` / `home`.
3. **Roads are a tree that grows from home.** There is exactly one way to every spot, so there is no route search (§3.3).
4. **No AI call during a trip.** Every line is a stock line of the spot. The nightly diary and chat hear about trips through the shared activity interface (`server/activities.mjs`), like games and deliveries.
5. **Adding a spot is one catalogue entry and one picture.** No server change, no page change (§4.6).
6. Nothing bad happens while the pet is out: the meters stand still, and it is always home before bedtime. What a trip costs and gives is settled at its two ends: はなまる when it leaves, the meters when it is home (§6.5).
7. Every line the pet says or writes is first-person feeling, like a line of its diary.
8. Friends and reviewers are members of the cast and are written from `public/cast.js`, as they are there.
9. No Unicode emoji in the UI: drawn icons only. Kids-safe wording everywhere. No real brands, no real places, no real map data.

### 1.2 Out of scope (version 1)

Left out on purpose; each can be added later without changing the model:

- the player writing reviews or rating spots;
- saved lists, favourites, sharing a spot;
- going from one spot to another without coming home first;
- trips longer than a day, or planned for a later day;
- the pet deciding to go out by itself;
- things bought on the map that are kept (a spot's fee buys the visit, not an item; badges stay at the フリマ);
- a spot that needs a certain ごきげん, age or form;
- opening hours that are really checked (the `hours` line is a joke line, shown only);
- weather, seasons, traffic, a satellite view;
- other players' pets on the map;
- mini-games at a spot;
- AI-written lines for a trip.

---

## 2. Time

- All trip times are **game times** (`state.sim.t`) in the player's time zone, like plans and deliveries. With turbo on, trips pass faster; that is intended for testing.
- A trip always starts and ends on the same game day, between wake time and `MAP_RULES.lastHome` (§6.3). So a trip never meets bedtime, the diary, or the morning's evolution.

---

## 3. The world

### 3.1 Coordinates

- The world is a square of **1000 × 1000 units**. `x` grows to the east (right), `y` to the south (down). A position is `[x, y]`.
- **Home** is at `[500, 560]`, in the middle of town.
- The ground is one drawn picture, `public/assets/map/world.svg` (2000 × 2000 px): grass, forest, hills, snow, sand, sea. It holds no roads and no buildings; those are drawn from the data, so the picture never changes when a spot is added.

### 3.2 Areas

Eight named areas. An area is only a label on the map and a word on the card ("もり の ばしょ"); no rule depends on it.

| Id | Name (ja / en) | Where | Looks like |
|---|---|---|---|
| `town` | まち / Town | the middle | pale paths, little roofs |
| `forest` | もり / Forest | west | round dark-green trees |
| `hills` | おか / Hills | north | soft green mounds, one grey peak |
| `snow` | ゆきの さと / Snow Village | far north-west | white ground, blue shadows |
| `seaside` | うみべ / Seaside | east | sand, then sea to the edge |
| `fields` | はたけ / Fields | south-west | stripes of flowers and wheat |
| `desert` | さばく / Desert | south-east | warm sand, small dunes |
| `sky` | そら / Sky | the top edge | a band of clouds; the moon |

### 3.3 Roads

Roads are a list of points, each naming the point it comes **from**. Home is the root, so the roads form a tree:

```js
export const WORLD = { size: 1000, home: [500, 560] };
export const ROADS = {
  // id:      { at: [x, y], from: "<road id>" | "home", by: "walk" | "swim" | "climb" }
  center:     { at: [500, 500], from: "home",   by: "walk" },
  westgate:   { at: [360, 500], from: "center", by: "walk" },
  forestpath: { at: [220, 470], from: "westgate", by: "walk" },
  pier:       { at: [800, 520], from: "eastgate", by: "walk" },
  island:     { at: [900, 600], from: "pier",   by: "swim" },
  moonladder: { at: [640,  20], from: "peak",   by: "climb" },
  …
};
```

- A spot stands at its own `at` and names the road point it hangs on (`road`). Its **route** is: home → up the tree to that point → the spot. Read backwards from the spot by following `from` until `"home"`; no search, no choice.
- `by` is how the pet travels the piece of road that ends at that point: `walk` (waddling), `swim` (in a swim ring), `climb` (on a ladder). It changes only the drawing.
- Roads are drawn by code from `ROADS` as soft pale ribbons over the ground picture. A new branch is one new entry.
- Version 1 has about 30 road points: a ring of four in town and one trunk into each area, with short branches.

### 3.4 Walking time

`walkMin(spot)` = the route's length ÷ `MAP_RULES.unitsPerMin`, rounded to 5 minutes, at least 5. With the default numbers (§6.6), the nearest spot is 5 minutes from home and the farthest (the moon) about 60.

---

## 4. Spots

### 4.1 Categories

Four, as chips on the map and a word on the card. The pin's colour and icon come from the category.

| Id | Chip (ja / en) | What it holds | Pin | Planned |
|---|---|---|---|---|
| `nature` | けしき / Scenery | landscape: a big tree, a beach, a waterfall | green, a leaf | 36 |
| `shop` | おみせ / Shops | the shopping centre, small shops | orange, a bag | 14 |
| `play` | あそびば / Fun | the park, the pool, the station | blue, a ball | 10 |
| `friend` | ともだち / Friends | where a member of the cast lives or works | pink, a house with a heart | 40 |

100 in all. Home is not a spot: it has its own marker and no card.

### 4.2 The spot interface

Everything the app knows about a spot is one entry of `SPOTS` in `public/map/spots.js`:

```js
Spot = {
  id,                       // "park", "library" — never changes
  cat,                      // "nature" | "shop" | "play" | "friend"
  area,                     // an area id (§3.2)
  at: [x, y],               // where its pin stands
  road,                     // the road point it hangs on (§3.3)
  rank,                     // 1 | 2 | 3: from which zoom its name shows (§5.3)
  since,                    // "YYYY-MM-DD": the day it opens

  name:  { ja, en },        // ≤ 14 characters
  blurb: { ja, en },        // one line under the name, ≤ 30 characters
  about: { ja, en },        // the description on the card, ≤ 90 characters
  hours: { ja, en } | null, // a joke line shown like opening hours, ≤ 20 characters; never checked
  photo,                    // its picture: public/assets/map/spots/<id>.svg (4:3)
  stand: [px, py],          // where the pet's feet are in the picture, in % (for the snapshot, §7.6)
  friend,                   // a cast id for cat "friend", else null

  fee,                      // optional: はなまる paid to go; else the category's (§6.5)
  gives: { happiness, fullness },   // optional: what the visit gives; else the category's (§6.5)

  reviews: [ { by, stars, ja, en }, … ],   // exactly 3, by members of the cast (§4.4)
  leave:   [ { ja, en }, … ],              // ≥ 2: the note the pet leaves at home, ≤ 40 characters
  events:  [ Event, … ],                   // ≥ 3: what can happen there (§4.5)
}

Event = {
  id,                       // unique within the spot
  did:  { ja, en },         // what happened, plainly, ≤ 40 characters
  feel: { ja, en },         // how it felt, first person, ≤ 60 characters — the pet's own review, and the memory's note
  back: { ja, en },         // what the pet says when it walks in, ≤ 40 characters
  stars,                    // 3 | 4 | 5: the stars the pet gives the spot that day
  found: iconId | null,     // a small thing it brings home, drawn on the memory (an acorn, a shell)
}
```

The same file exports `CATEGORIES` and `AREAS` (ids, names, pin colours). `ROADS` and `WORLD` are in `public/map/roads.js`.

### 4.3 Description and picture

- **Description**: `blurb` is the one line seen in lists and at the top of the card; `about` is two or three short sentences in the map's own friendly voice, with one concrete, slightly funny fact (a number, a thing, a habit). For a friend's place the fact comes from `cast.js`.
- **`hours`** is shown where a map app shows opening hours, and is only a joke: 「きぶんで あくよ」 (Ramen's stall), 「あさ 10じ より まえは むり」 (Croissant's café), 「いつでも ひらいてるよ」 (a meadow). Nothing checks it.
- **Picture**: one drawing per spot, 4:3, in the game's own picture style, showing the place with nobody in the middle of it (the pet is added there for the snapshot). No text inside the picture. **(default)** Pictures are drawn as the rest of the game's art is; if they are to be generated instead, that needs fal credit and is asked first.

### 4.4 Reviews

Each spot has **three reviews by members of the cast**, written once in the catalogue and the same for everyone, exactly as badges have at the フリマ (`{ by, stars, ja, en }`). Rules, checked by a test where they can be:

- Read `public/cast.js` before writing one. A review reacts to a fact of **this** spot in that character's own voice; a line that would fit any other spot is not a review.
- Nobody reviews its own place. Prefer reviewers who have a bond with the friend who lives there (`BONDS`) and let it show.
- Three different reviewers per spot; nobody writes more than nine reviews in the whole map.
- Stars are 2 to 5. A low score is the reviewer's own quirk, never unkind about the place or its owner (Rocket gives the park 2 stars because it waited 3 seconds for the slide).
- ≤ 50 characters each.

**The pet's own review.** After the pet has been to a spot, its review is the first on the card, under the heading モチの クチコミ: the `feel` line and the `stars` of its latest event there, with the day. It replaces itself on each visit.

**The rating** on the card ("4.3 ★ (4)") is the average of the cast's three reviews and the pet's, if there is one, to one decimal. It is worked out when shown and saved nowhere.

Example, the park:

| By | Stars | Review |
|---|---|---|
| Rocket | 2 | すべりだいで 3びょうも まった。ながい。 |
| Sloth | 5 | ブランコを 1かい こいだ。まだ ゆれてる。 |
| Flamingo | 4 | かたあしで たつのに ちょうど いい しばふ。 |

Example, the Night Library (Owl's):

| By | Stars | Review |
|---|---|---|
| Moonlight (astronaut) | 5 | よる 2じに てを ふると、ふりかえして くれる。 |
| Mirror Ball (dj) | 3 | しずかすぎる。でも まいしゅう てがみが くるよ。 |
| Koala | 4 | おきてる じかんが あわない。メモを おいてきた。 |

### 4.5 What happens there

- When a trip ends, its event is `events[n % events.length]`, where `n` is how many times the pet has already reached this spot. So a spot's events come in order and repeat only after all were seen. `leave` lines are chosen the same way.
- At a **friend's place** the friend answers the door, and what happens is that friend being itself, using only what `cast.js` says. If writing an event shows something new about a friend, it is added to `cast.js` in the same change.
- At a **shop** the spot's fee (§6.5) pays for the visit: a taste, a ride, a try. The pet brings home the feeling and nothing to keep.
- Example, the park: `did` ブランコに のった。 / `feel` そらに とどきそう だったのに、ブランコが まいかい つれもどす。くやしくて わらった。 / `back` ブランコで そらまで とんだ きぶん！ / `stars` 5.
- Example, the Night Library: `did` ふくろうと さいごの ページの ちいさい じを よんだ。 / `feel` ちいさい じを さいごまで よんだ。おちは なかった。ふくろうが まんぞく そうで、こっちも まんぞく。 / `back` ちいさい じ、ぜんぶ よんできたよ！ / `stars` 4.

### 4.6 Adding a spot later

1. Add one entry to `SPOTS` (§4.2) with a `since` day.
2. Add its picture `public/assets/map/spots/<id>.svg`.
3. If no road passes near it, add one entry to `ROADS`.
4. For a friend's place, read `cast.js` first.

That is all. Before `since` the spot does not exist on the map; from that day its pin is there, wearing a small **あたらしい** ribbon for 7 days or until the pet has been. A spot is never removed, renamed by id, or moved: memories and the visit count point at its id.

### 4.7 The catalogue's own rules (checked by a test)

- Ids are unique; every `cat`, `area` and `road` is known; every `at` is inside the world; no two pins stand closer than 30 units.
- Every road point's `from` chain ends at `"home"` (the roads are a tree).
- Every text exists in both languages and is within its length; no Unicode emoji.
- Exactly 3 reviews, by 3 different members of `CAST_IDS`, none by the spot's own `friend`; nobody has more than nine in all; stars 2–5.
- ≥ 2 `leave` lines and ≥ 3 events; event stars 3–5.
- `fee` is 0–3; `gives.happiness` is 4–16 and `gives.fullness` 0–20; a spot with a fee gives more than a free one of its category.
- `friend` is set exactly for `cat: "friend"`, is in `CAST_IDS`, and no two spots share a friend.
- Every `photo` and `found` has a file.
- At most 100 spots.

---

## 5. The map screen

### 5.1 Opening

- App icon **マップ** (`map-btn`: a drawn folded map with a pin; tile colour `#dff3e4`). **(default)** It is the third icon of the second row of the app grid (どうが ゲーム マップ フリマ), and wears a NEW mark until first opened (`server/firsts.mjs`, like the other apps the first minutes' guide leaves out). During that guide the icon is pale and a tap is answered with "that's for later".
- It opens a full-height sheet, `<dialog class="sheet tall map" id="map-dialog">`, built by a new module `public/map.js`.
- The map can be opened at any time, also while the pet sleeps (it is then drawn asleep at home with "Z z z", and no trip can start).

### 5.2 Layout

From top to bottom, like a map app:

1. **The search bar**: a rounded field, ばしょを さがす, with a magnifier and the close button.
2. **The chips**, one row that scrolls sideways: ぜんぶ · けしき · おみせ · あそびば · ともだち · まだ いってない.
3. **The map**, filling the rest.
4. On the map, bottom right: **＋ / −** and the **げんざいち** button (a little target), which flies the map to the pet.
5. **The bottom sheet**, over the lower part of the map. It has three heights (a peek, half, full) and is dragged by its handle. What it shows is one value, `view`: `list`, `spot`, `route` or `trip`.

### 5.3 Dragging, zooming, pins

- The whole map (ground picture, roads, pins, the pet) is one layer moved by **one transform** (`x`, `y`, `scale`). Drag to pan; pinch, the wheel, double-tap or ＋/− to zoom, from 1× (the whole world fits the width) to 3×. The map cannot be dragged past its edges.
- Every open spot has a **pin**: a soft drop shape in its category's colour with the category's icon. A spot the pet has reached wears a small footprint stamp; a new one wears its ribbon.
- **Names appear as you zoom in**, by `rank`: rank 1 always shows its pin and name; rank 2 from 1.6×; rank 3 from 2.4×. Below its zoom a spot is a small dot in its colour, and can still be tapped.
- **Home** is a little house with a heart flag. **The pet** stands there as a small figure of its current form (its `neutral` picture, a soft shadow and a slow ripple on the ground under it; no frame or circle around its face), breathing.
- **The cute bit**: when the map opens, the view glides from the whole town down to home, and the pet hops once and waves. Its bubble says one of three lines (どこに いこうかな？ / きょうは どっちに いく？ / ちずを みると わくわく するね！).
- Tapping the pet at home makes it look around and point at a spot it has not been to yet, if there is one (あそこ、まだ いったこと ないよ！).

### 5.4 Searching and the list (`view: "list"`)

- With nothing chosen, the sheet lists the open spots **nearest first** (by walking time): a small picture, the name, the category, 4.3 ★, あるいて 10ぷん, and a footprint if visited.
- **A chip** keeps only its category on the map and in the list; まだ いってない keeps the spots not yet reached. One chip at a time.
- **Typing** in the search bar keeps the spots whose name, friend's name or category word contains the text (spaces ignored, in the language shown). No result: みつからなかったよ。ほかの ことばで さがしてみてね。
- Tapping a row flies the map to the pin and opens its card.
- The header of the list shows the counter **いった ばしょ 7 / 20** (reached, of the spots open today).

### 5.5 The spot card (`view: "spot"`)

Tapping a pin or a row drops the map's pin with a bounce and slides the card up to half height:

1. **The picture**, full width, with a soft rounded top.
2. **The name**, then one line: the rating **4.3 ★★★★☆ (4)** · the category · the area.
3. Chips of facts: footprints **あるいて 15ふん** · the fee, **はなまる 1** or **むりょう** · a footprint stamp **2かい いったよ** or a sparkle **はじめての ばしょ（はなまる +1）**.
4. The big button **ここへ いく**, or the refusal line of §6.3 in its place.
5. **The description** (`about`), and the `hours` joke line with a small clock.
6. For a friend's place: the friend's face and name with its `brief` from `cast.js` (ここに すんでいるのは…).
7. **クチコミ**: the pet's own review first, if any (§4.4), then the cast's three: face, name, stars, line. Faces are the cast's own pictures, with no frame around them.

Dragging the card up shows all of it; dragging it down or tapping the map goes back to the list. Tapping another pin swaps the card.

### 5.6 The route (`view: "route"`)

**ここへ いく** sends nothing to the server yet. It shows directions:

1. The map zooms out just enough to hold home and the spot.
2. **The route** draws itself along the roads from home to the pin as a bright ribbon, in about a second, with small footprints trotting along it once.
3. The pet turns to face the way and leans forward, ready.
4. The sheet becomes a short card:
   - **おうち → こうえん**
   - three facts in a row: footprints **あるいて 15ふん** · a clock **むこうで 30ぷん** · a house **かえりは 16:40ごろ**;
   - what it takes and gives (§6.5), in two short lines: **つかうもの: おなか 6** (and **はなまる 1** at a paid spot; **なし** when it takes nothing) and **かえったら: ごきげん +9** (and **おなか +10** where the pet is fed). おなか appears once: on the first line when the trip takes it, on the second when the trip gives it;
   - if a plan of the pet's falls inside the trip (§8.2): a calendar line, **「おひるね」15:00 は おやすみに なるよ**;
   - the big button **しゅっぱつ！** and a small もどる.

Nothing happens until しゅっぱつ！ is pressed, so a wrong tap costs nothing.

---

## 6. A trip

### 6.1 The four times

`public/map/trip.js` holds the pure rules, used by the server and the page alike: `routeOf(spot)`, `walkMin(spot)`, `termsOf(spot)`, `paceOf`, `tripTimes`, `phaseOf`, `positionOf`, `plansInside`.

Times are fixed at the start (`t` = the game time of leaving):

| Time | Value |
|---|---|
| `leaveAt` | `t` |
| `arriveAt` | `leaveAt` + `walkMin` |
| `departAt` | `arriveAt` + `stay[cat]` |
| `homeAt` | `departAt` + `walkMin` |

The way back is the same route reversed. With the catalogue as it is the shortest trip takes 40 minutes (the fountain) and the longest 2 hours 20 minutes (the lighthouse).

**The first outing is a quick one.** Until the pet has come home from a spot once (`state.met.outing`, `server/firsts.mjs`), it runs: `paceOf(spot, { first: true })` gives a tenth of the walk and of the stay, a minute each at least, so the first trip takes 5 minutes (the fountain) to 14 (the lighthouse) and a new player sees the whole of it, ただいま and memory included, in one sitting. Everything else is the usual: the fee, the おなか it uses, what it gives, the events, the はじめて スタンプ, and the memory still says how far the spot is. A first outing counts whenever it is called back, even before it arrives (§6.4), so there is only ever one. It is the last step of the first minutes' guide (`public/coach.js`): the pet asks for it and points at the map, and while it is out the guide points at よびもどす, with a line under it, so a new player need not wait at all; one who waits sees it come home within those minutes. The map says so: until then the list's sheet carries one line (いきたい ばしょを タップ してね。ぼく ひとりで いってくるよ！), and the route card, above しゅっぱつ！, has the pet say that it will run, that the room will be empty meanwhile, and that よびもどす calls it back.

### 6.2 Phases

One function, `phaseOf(trip, t)`:

| Phase | When | The pet is… |
|---|---|---|
| `going` | `t < arriveAt` | on the route, walking away from home |
| `there` | `arriveAt ≤ t < departAt` | at the spot |
| `returning` | `departAt ≤ t < homeAt` | on the route, walking home |
| `home` | `t ≥ homeAt` | home |

`positionOf(trip, t)` gives the point on the route and the `by` of the road under it, so the map can draw the pet walking, in its swim ring, or on the ladder.

A trip's saved `status` has only two values: `"out"` and `"home"`. `syncTrips(state, t)` (run by the existing `advance`) turns `out` into `home` once `t ≥ homeAt` and applies everything of §7.5 **once**.

### 6.3 When the pet can leave

Checked by `canGo(state, t, spotId)` on the server; the card shows the same reasons (the button gives way to the pet's line).

| Code | Refused when | The pet says |
|---|---|---|
| `mapAsleep` | it is asleep | ねているよ。あした いこうね。 |
| `mapOut` | it is already out | — (the map shows the trip instead) |
| `mapHungry` | おなか is less than the trip takes (§6.5) | そこまで あるくには おなかが あと 4 たりないよ… さきに ごはん たべたいな。 (with a ごはん button) |
| `mapShort` | there is not enough はなまる for the spot's fee | はなまるが あと 1つ たりないよ。また こんど いこうね。 |
| `mapLate` | `homeAt` would be after `lastHome` (21:00) (§6.7) | いまから いくと ねる じかんに まにあわないよ。あした いこう！ |
| `mapTired` | `perDay` trips were already reached today | きょうは もう たくさん あるいたよ。あしが ぱんぱん！ |
| `mapTingly` | a new pet's first photo is turning into its first evolution (`intro.first` is `queued`): it stays in to be seen changing | いま からだが むずむず してるんだ… おでかけは もうすこし まってね。 |
| `mapNoSpot` | the spot is unknown or not open yet | — |

ごきげん is never a reason to stay home: a sad pet may always go out, and comes back happier.

### 6.4 Calling it back (よびもどす)

One button, on the map and on the sign. `POST /api/map/back`:

- **Before it arrived** (`going`): the pet runs home at once. The trip ends with `reached: false`: no memory, no review, no change to the meters, the fee is given back, its calendar entry is removed, and it does not count toward `perDay`. It bursts in out of breath: はぁ はぁ… いそいで かえってきたよ！ どうしたの？
- **After it arrived** (`there` or `returning`): the pet comes home at once and the trip ends as a normal return (§7.5), memory and all.

- **Its first outing** (`state.met.outing` not yet set, §6.1) counts in full whenever the call comes: called back before it arrived, it "was there and back already" (`arriveAt`, `departAt` and `homeAt` are all set to now), and the trip ends as a normal return. The first minutes' guide tells the player to press the button, and nobody should lose a first memory by doing as they were told. The page says so too: its fine print under the button is the "after" line.

"At once" is literal: `homeAt` is set to now. There is no walking back to simulate.

### 6.5 What a trip needs and gives

Every spot has the same four terms, worked out by one function, `termsOf(spot)`, which the card, the server's check and the homecoming all use:

| Term | What it is | Where it comes from |
|---|---|---|
| `uses` | おなか the walk uses | 1 for every 5 minutes walked, both ways |
| `need` | おなか the pet must have to leave | exactly the おなか the trip takes away: `uses` − `gives.fullness`, or 0 when the spot feeds it more than the walk uses |
| `fee` | はなまる paid to go | the spot's `fee`, else its category's |
| `gives` | ごきげん and おなか the visit gives | the spot's `gives`, else its category's; ごきげん gets +1 for every 10 minutes of the walk one way, because a far place feels bigger |

**By category** (`MAP_RULES.terms`), used when a spot says nothing:

| Category | `fee` | `gives.happiness` | `gives.fullness` |
|---|---|---|---|
| `nature` | 0 | 6 | 0 |
| `play` | 0 | 8 | 0 |
| `friend` | 0 | 10 | 0 |
| `shop` | 1 | 10 | 0 |

**A spot's own terms** follow three rules of thumb, so the whole map stays even:

- Scenery and visiting a friend at home are always free.
- A spot where the pet eats (a stall, a restaurant, the bakery; a friend who cooks) gives おなか +10 to +20. That is a snack, not a meal: ごはん still gives 15 to 40.
- One はなまる buys about +10 おなか or +4 ごきげん on top of the category's. No spot costs more than 3.

**When each thing happens:**

| Moment | はなまる | おなか | ごきげん |
|---|---|---|---|
| Before しゅっぱつ！ | must have `fee` | must have `need` | no requirement |
| Leaving | − `fee` | — | — |
| While out (walking and at the spot) | — | **does not change** | **does not change** |
| ただいま (a reached trip) | + 1 the first time at this spot | − `uses` + `gives.fullness` | + `gives.happiness` |
| Called back before arriving | + `fee` (given back) | — | — |

- "Does not change" is literal: the decay step treats `away` like `asleep`, and nothing is added or taken until the pet is home. So the bars the player saw at しゅっぱつ！ are the bars at the door, and the result floats up in the ただいま scene where it can be seen.
- Walking costs three times what resting would (12 an hour against 4), so sending the pet out is never a way to dodge hunger; time at the spot costs nothing.
- **はじめて スタンプ**: the first time the pet reaches a spot, the player earns 1 はなまる (`RULES.shop.earn.spot`). Once per spot, so 100 in the whole map; a paid spot's first visit pays for itself.
- **おなか works like a price**, the same way はなまる does: what the pet needs is what the trip takes. If it comes home with おなか −6, it needs 6 to go; if the spot leaves it fuller, it needs nothing. The card therefore shows one number, not two.
- So the pet can never run out on the way (it cannot fall under 0), but it may come home hungry. Under the hungry line (30) its ただいま line ends with おなか ぺこぺこ〜, which invites ごはん.
- A very hungry pet can still go somewhere it will be fed (the bakery, Ramen's stall), if there is はなまる for it.
- Both meters are clamped to 0–100 and はなまる to its cap, as always.

**What that looks like** (walking times are examples; the real ones come from the map):

| Spot | Walk, one way | Fee | Needs おなか | Comes home with |
|---|---|---|---|---|
| ふんすい ひろば (play) | 5 min | — | 2 | おなか −2, ごきげん +8 |
| こうえん (play) | 15 min | — | 6 | おなか −6, ごきげん +9 |
| はらっぱ (nature) | 20 min | — | 8 | おなか −8, ごきげん +8 |
| たき (nature) | 45 min | — | 18 | おなか −18, ごきげん +10 |
| よるの としょかん (Owl) | 35 min | — | 14 | おなか −14, ごきげん +13 |
| とうだい (Lighthouse) | 50 min | — | 20 | おなか −20, ごきげん +15 |
| しずかな キッチン (Panda) | 25 min | — | 0 | おなか ±0 (−10 walk, +10: Panda shares), ごきげん +12 |
| パンやさん (shop) | 5 min | 1 | 0 | おなか +10 (−2 walk, +12 bread), ごきげん +10 |
| きぶんの やたい (Ramen) | 10 min | 1 | 0 | おなか +11 (−4 walk, +15 ramen), ごきげん +11 |
| もちもちモール (shop) | 10 min | 2 | 0 | おなか +6 (−4 walk, +10 tasting), ごきげん +15 |

The most any trip can need is 24 (the farthest spot, an hour's walk each way).

### 6.6 Numbers (`MAP_RULES` in `public/map/trip.js`)

| Name | Value | Meaning |
|---|---|---|
| `unitsPerMin` | 15 | world units walked in one game minute |
| `stay` | nature 20, play 30, shop 30, friend 40 | game minutes at the spot, by category |
| `terms` | the table of §6.5 | fee and gifts by category |
| `hungerPer5` | 1 | おなか used per 5 minutes walked |
| `farBonus` | 1 per 10 min | ごきげん added for the walk one way |
| `feeMax` | 3 | the most はなまる a spot may cost |
| `lastHome` | "21:00" | the latest a trip may end (§6.7) |
| `perDay` | 3 | reached trips in one day |
| `firstFaster` | 10 | the first outing's walk and stay are divided by this (§6.1) |
| `keep` | 300 | finished trips kept in the save (the newest) |
| `newDays` | 7 | days a new spot wears its ribbon |

and `RULES.shop.earn.spot: 1` (the first visit to a spot).

### 6.7 Bedtime

The pet sleeps from 22:00 to 07:00. A trip never touches that:

1. **Home by 21:00.** A trip can start only if its `homeAt` is 21:00 or earlier. That leaves an hour at home before bed: for the ただいま scene, for ごはん (it may come home hungry), and for the day's last chat. The diary, written after bedtime, always has the whole outing in it.
2. **So every spot has its own last departure**, and near spots stay possible later than far ones without any extra rule:

   | Trip | Takes | Last しゅっぱつ！ |
   |---|---|---|
   | the nearest scenery (5 min away) | 30 min | 20:30 |
   | the park (15 min away) | 1 h | 20:00 |
   | a friend 30 min away | 1 h 40 min | 19:20 |
   | the farthest friend (60 min away) | 2 h 40 min | 18:20 |

   From 17:00 the card shows it under the button: **きょうは 19:20までに しゅっぱつ してね**. After it, the button gives way to the `mapLate` line.
3. **Not before it wakes.** A sleeping pet cannot be sent (`mapAsleep`); the earliest trip starts at 07:00.
4. **Nothing is cut short.** Because of rule 1 there is no "bedtime came while it was out": no forced return, no sleeping at a friend's, no trip across midnight. The pet goes to bed at 22:00 as on any other day, and a trip does not make it sleep earlier or later.
5. **A newborn kept up on its first night** (awake for 40 minutes past bedtime to meet its player) may leave, but must be home before it falls asleep: for it, the latest `homeAt` is the end of those 40 minutes, not 21:00. Its quick first outing (§6.1) fits; a second, full-length trip does not.
6. If the app is closed all evening, the trip still ends at its `homeAt` (§7.5); the pet is home and asleep by 22:00, and the ただいま scene waits for the morning, after any evolution.

---

## 7. The moments of a trip

Every trip passes the same six moments. Each has one cute interaction, the same code for every spot; the spot supplies the words and the picture, and its **category** supplies one small prop:

| Category | Carries when leaving | Brings home |
|---|---|---|
| `nature` | a straw hat and a butterfly net | a leaf stuck on its head, and the `found` thing |
| `shop` | an empty shopping bag, far too big | the same bag, still empty, and a "free sample" sticker on its cheek |
| `play` | a ball under its arm | a little dust, very pleased with itself |
| `friend` | a small wrapped present | a thank-you note from the friend, held up high |

| # | Moment | When | Where it shows | Words from |
|---|---|---|---|---|
| 1 | いってきます | しゅっぱつ！ is pressed | map, then home | stock |
| 2 | The empty room | from `leaveAt` to `homeAt` | home | the spot's `leave` |
| 3 | On the way | the same time | map | stock, by phase |
| 4 | Arriving | `arriveAt` | map, home (the sign) | stock, by category |
| 5 | ただいま | `homeAt` | home, push | the event's `back` |
| 6 | The memory | after ただいま | おもいで, the spot's card | the event's `did`, `feel`, `stars`, `found` |

### 7.1 いってきます (going)

`POST /api/map/go { to }` starts the trip. Then, in about 4 seconds (a tap skips it):

1. On the map, the pet pulls out a tiny map of its own, holds it upside-down, turns it the right way round and nods.
2. Its prop pops on (the table above). It hops twice; the bubble says **いってきます！**
3. It sets off along the route, waddling. The camera follows for a moment; the part of the ribbon behind it fades to a row of footprints.
4. The sheet changes to the trip view (§7.3).

If the player goes back to the home screen during or after this: the pet is at the door, turns, waves with both arms, hops out; the door closes with a soft *pata*; a trail of footprints stays on the floor; and the sign drops in on its post with a wooden *clack* and a wobble.

### 7.2 The empty room: the signboard and the note

While the pet is out, the home screen shows the room without it. Where it stood:

- **The signboard (かんばん)**: a wooden board on a post, a little crooked.
  - line 1, big: **おでかけちゅう**
  - line 2: the spot's name, with its pin in the corner
  - line 3: **16:40ごろ かえるね**
- **The note**: a paper taped under the board, in the pet's own hand. It flutters every 6 seconds.
  - its first line is one of the spot's `leave` lines (こうえんで ブランコに のってくるね。まっててね！);
  - if a plan is skipped for this trip (§8.2), a second line says so: **「おひるね」は きょうは おやすみ するね。ごめんね！**
- **Footprints** lead from the rug to the door.

Interactions:

- Tap the sign: it swings, with the wooden sound, and the note is read out in a speech bubble.
- Three quick taps: the sign spins once round its post and settles.
- A small button on the post, **マップで みる**, opens the map on the trip. Under it, the text button **よびもどす** (§6.4), which asks once: もう かえってきて もらう？
- **Status chip**: おでかけ中. **Status line** (`#status-line`): 「モチは こうえんへ おでかけちゅう。16:40ごろ かえるよ（あと 42ふん）。」, counting down like the sleeping line.
- **Locks**: everything that is locked while the pet sleeps is locked while it is out (おはなし, ごはん, ゲーム, どうが, べんきょう, フリマ), with the placeholder おでかけちゅうだよ。16:40ごろ かえるよ。 よてい, おもいで, せってい and マップ stay open. On the server, one helper `assertHome` stands beside the existing `assertAwake`.
- A delivery that arrives while the pet is out is not lost: **the box waits at the foot of the sign**, and its banner shows after ただいま.

### 7.3 On the way: navigation (`view: "trip"`)

While the pet is out, the map is in navigation mode:

- **A banner across the top**, like turn-by-turn directions, with an arrow and one line by phase: **こうえんまで あと 8ふん** / **こうえんに いるよ（あと 22ふん）** / **おうちまで あと 6ぷん**.
- The route stays drawn. The pet's figure is where `positionOf` says, waddling with its prop; in a swim ring on a `swim` road; hand over hand on a `climb` road; at the spot it bounces beside the pin.
- The map follows the pet until the player drags it; げんざいち follows again. Other pins can be opened and read, but ここへ いく gives way to いまは おでかけちゅうだよ.
- The sheet shows a bar **おうち → こうえん → おうち** with a tiny pet moving along it, かえり 16:40ごろ, and the text button **よびもどす**.
- **The cute bit**: tapping the pet makes it stop, turn and wave, with a tiny bubble — one of three stock lines for the phase (going: もうすぐ つくよ〜 / てくてく… / みてみて、ここまで きたよ！; there: いま いい ところ！ / たのしいよ〜 / まだ かえらないよ！; returning: いま かえるね！ / おみやげばなし、あるよ / おうち みえてきた！).

### 7.4 Arriving

If the app is open at `arriveAt`:

- On the map: the pin jumps, three sparkles rise, and the pet hops. At a friend's place the friend's face pops up beside the pin for a moment; at scenery a small creature of the place appears (a butterfly, a frog, a seagull); at a shop the door bell rings; at a play place the ball bounces away and the pet chases it.
- On the home screen: the note on the sign flips to a second side: **ついたよ！ いま こうえんに いるよ。** The sign does one small jump.

Nothing is pushed for arriving.

### 7.5 ただいま (coming home)

At `homeAt`, `syncTrips` ends the trip (once):

1. `status: "home"`; the trip's event is fixed (§4.5); the meters change, and a first visit earns its はなまる (§6.5).
2. The spot's entry in `state.spots` is updated: one more visit, this event, today (which is also the pet's review, §4.4).
3. The trip is written into the day's events (`{ type: "trip", … }`) so the diary hears it.
4. Its calendar entry becomes `done` (§8.1).

**The scene**, on the home screen, the next time it is bare — at once if the app is open (about 5 seconds, a tap skips it):

1. *Knock knock.* The sign shakes twice.
2. The door opens a crack and the pet **peeks in** — only its eyes — then bursts through.
3. The board flips to **ただいま！** and tips over as the pet hops past it to its place, wearing what it brought home (§7's table).
4. It says the event's `back` line (ブランコで そらまで とんだ きぶん！).
5. It holds up a **snapshot** — the spot's picture with the pet standing in it — which flies into the おもいで icon, whose number goes up by one.
6. What the trip gave floats up one after another (`ごきげん +9`, `おなか −6`, and `はなまる +1` with a はじめて stamp on a first visit), and a toast says **おもいでが 1つ ふえたよ** with a **みる** button that opens おもいで on that card.
7. A second, smaller line under the toast: **モチが クチコミを かいたよ** (the pet's review is now on the spot's card).

The scene is shown once (`POST /api/map/seen` sets `seen`). Order with the other things that wait for a bare home screen: the evolution cutscene, then ただいま, then a pet invitation, then a delivery banner.

### 7.6 The memory

Outings are a sixth kind in `server/activities.mjs` (`id: "outings"`), so they use the same card and the same code as games and deliveries:

| Card field | Value |
|---|---|
| `icon` | the spot's picture (the snapshot) |
| `tone` | `"outing"` (a new soft green tile) |
| `title` | the spot's name |
| `meta` | けしき / おみせ / あそびば, or the friend's name |
| `note` | the event's `feel` — how it felt, in the pet's words |
| `facts` | the event's `did`, the pet's stars (★★★★★), 「あるいて 15ふん」 |
| own fields | `spot`, `found`, `friend` |

- **The snapshot** is not a new image file: it is the spot's `photo` with the pet's figure (the form it had that day) layered at `stand`, in a white photo border tilted a little.
- おもいで gets a new filter **おでかけ** (`memories.filter.outings`, `memories.none.outings` = まだ おでかけ していないよ。マップを ひらいてみよう！).
- An opened outing card shows the snapshot large, the found thing beside it, and a **マップで みる** button that opens the spot's card.
- The おもいで icon's number also counts trips that came home since おもいで was last opened (`state.tripsRead`).

---

## 8. On the calendar (よてい)

### 8.1 The trip is added

Starting a trip adds one plan to `state.plans`, the way an order adds a delivery:

```js
{ id, owner: "pet", kind: "outing", trip: "<trip id>", dayKey, time: "HH:MM" /* leaveAt */, status: "planned",
  title: { ja: "おでかけ：こうえん", en: "Outing: Park" } }
```

- It is drawn with a **footprint icon** and the pet's label, and shows on the day's mint dot.
- While the pet is out its row says いま おでかけちゅう（16:40ごろ かえるよ）.
- When the trip ends reached, it becomes `done` and gets its はなまる mark on the calendar. It does **not** earn a はなまる coin.
- A trip called back before arriving removes it.
- It cannot be edited, stopped or deleted from the calendar; tapping it opens the map (while out) or its memory card (afterwards).
- It does not count toward the pet-plan limits and is never touched by the diary's plan changes.

So the calendar becomes the record of where the pet went on which day.

### 8.2 Existing plans are skipped

A plan of the **pet's own** whose time comes while the pet is out is **skipped**: the pet cannot nap, play or have a snack at home when it is not there.

- **Which plans**: owner `pet`, status `planned`, of today, types `game`, `study`, `video`, `snack`, `talk` and `solo`, with a time inside the trip. Not the player's plans (they happen as always), not `cheer` (the pet cheers from wherever it is), not deliveries (the box waits by the sign), not the outing itself.
- **When**: at the moment the plan's time passes while the trip is `out` (`syncTrips`). So a trip called back before that time skips nothing.
- **How**: the plan becomes `missed` with one new field, `skip: "<trip id>"`. No new status. No ticket is shown and nothing is pushed for it.
- **On the calendar** its row shows a footprint and **おでかけで おやすみ**, not the drooping ticket.
- **Told in advance**: the route card names it before しゅっぱつ！ (§5.6), and the pet's note at home says so (§7.2). Both use the same pure function, `plansInside(plans, leaveAt, homeAt)`.
- **Afterwards**: the diary hears it as `outcome: "skipped"` (not as something the pet failed at), and, by the existing rule for a plan missed today, may move it to another day once.

---

## 9. Notification (push)

One kind, `tripBack`: title 「モチが かえってきたよ」, body 「ただいま！ こうえんの おもいでが できたよ。」. Sent once per trip at `homeAt` if the app is not on screen, under the existing rules of `collectNotices` (the daily cap). Tapping it opens the home screen, where the ただいま scene plays. **(default)** It shares the calendar's switch in せってい.

A trip called back by the player sends nothing: the player is there.

---

## 10. What the pet knows (chat and diary)

Through the `outings` activity:

- `hint`: "your outings on the town map (outingsToday: where you went today, what happened, how it felt and the stars you gave; placesIveBeen: spots you know and how often; you cannot chat while out) — you may talk about them and say where you would like to go next, but only spots from knownSpots, and never ask the player to go anywhere in real life".
- `ofDay`: `{ outings: [ { spot, category, withFriend, whatHappened, howIFelt, stars, calledBack } ] }`.
- `recall`: `{ placesIveBeen: [ { spot, times, lastFelt } ], knownSpots: [names of the open spots], friendsVisited: [names] }`.

No change to any prompt's rules beyond the hint; the diary may mention an outing as it mentions a game.

---

## 11. Data model

```js
state.trips = [ Trip ]                 // oldest first; at most one with status "out"
state.spots = { park: { n: 3, event: "swing", dayKey: "2026-12-20" } }   // per spot reached: times, latest event, its day
state.tripsRead = <game time>          // when おもいで was last opened (for its number)

Trip = {
  id: "t<seq>",                        // nextId(state, "t")
  to: "park",                          // the spot's id
  cat: "play",
  walkMin: 15,
  fee: 0,                              // はなまる paid at leaving
  leaveAt, arriveAt, departAt, homeAt, // game times (§6.1)
  dayKey,
  status: "out" | "home",
  reached: true | false,               // false only when called back before arriving
  calledBack: boolean,
  leave: 0,                            // index of the note's line
  event: "<event id>" | null,          // set when the trip ends reached
  form: "<form id>",                   // the pet's form that day, for the snapshot
  delta: { happiness, fullness, hanamaru } | null,   // what it came home with (hanamaru: the first-visit stamp)
  seen: boolean,                       // the ただいま scene was shown
  said: { back?: true },               // the push was sent
}
```

- Absent in older saves; read as `[]` / `{}` (no migration step).
- `closeDay` keeps the newest `keep` finished trips. `state.spots` is never pruned, so the counter, the stamps and the pet's reviews stay right.
- A new pet starts with a fresh map: trips and `spots` belong to the save.
- One new field on a plan: `skip` (§8.2).

---

## 12. Server

### 12.1 Modules

- `public/map/spots.js` — the catalogue (§4.2). Shared with the page.
- `public/map/roads.js` — `WORLD`, `ROADS` (§3). Shared with the page.
- `public/map/trip.js` — pure rules (§6.1). Shared with the page.
- `server/map.mjs` (new) — everything that changes the save: `canGo(state, t, spotId)`, `startTrip(state, t, spotId)`, `callBack(state, t)`, `syncTrips(state, t)`, `markSeen(state, tripId)`, `awayOf(state, t)`, `mapView(state, t)`, `tripNotice(state, t)`, `tripCards(state)`, `tripsOfDay(state, key)`, `tripRecall(state, at)`, `pruneTrips(state)`.

### 12.2 Endpoints

| Method and path | Does |
|---|---|
| `POST /api/map/go` `{ to }` | starts a trip; returns the trip and the state |
| `POST /api/map/back` | calls the pet back (§6.4); returns what happened and the state |
| `POST /api/map/seen` `{ trip }` | marks the ただいま scene as shown |

There is no `GET`: the catalogue is a file of the page, and everything else is in `publicState`.

### 12.3 Errors

`mapAsleep`, `mapOut`, `mapHungry`, `mapShort`, `mapLate`, `mapTired`, `mapNoSpot` (§6.3), `mapHome` (よびもどす when it is already home), and `away` — any action that needs the pet at home while it is out. Bilingual messages, shown as they are.

### 12.4 `publicState`

```js
pet.status: "away"                 // new value, checked right after "asleep"
pet.away: true | false
map: {
  out:  TripView | null,           // the trip the pet is on
  back: TripView | null,           // a finished trip whose ただいま was not shown yet (with its event and delta)
  spots: { id: { n, event, dayKey } },
  left: 2,                         // trips still possible today
}
TripView = { id, to, cat, walkMin, fee, leaveAt, arriveAt, departAt, homeAt, note: { ja, en }, skips: [plan titles],
             reached, calledBack, event: { did, feel, back, stars, found } | null, delta | null }
```

`out` never carries the event: what happened is a surprise until the pet is home.

### 12.5 Where existing code changes

- `server/sim.mjs`: `petStatus` gains `away`; the decay step skips while away; `advance` calls `syncTrips`; `closeDay` calls `pruneTrips`; `publicState.map`.
- `server/app.mjs`: the three routes; `assertHome` on the actions that need the pet.
- `server/plans.mjs`: plans of `kind: "outing"` are left alone by edit / stop / delete / limits / diary changes, like deliveries; `planView` gives them the footprint icon and `trip`, and gives a plan with `skip` the outcome `"skipped"`.
- `server/activities.mjs`: the sixth kind, `outings`.
- `server/badges.mjs`: the `diary` count adds trips home since `tripsRead`.
- `server/notify.mjs`: `tripNotice` in `collectNotices`; invitations and delivery notices are held while away.
- `server/shop.mjs`: a small `spend(state, n)` beside `earn`, used for a spot's fee and its refund; the earning reason `spot`.
- `server/rules.mjs`: `RULES.shop.earn.spot`. The map's own numbers are `MAP_RULES` in `public/map/trip.js`, because the page reads them too and cannot read the server's rules.

---

## 13. Page

- `public/map.js` (new): the sheet, the one-transform map (drag, pinch, zoom), pins and names by rank, search and chips, the list, the spot card, the route, the いってきます scene, navigation.
- `public/app.js`: the icon, the empty room (sign, note, footprints, the waiting box), the locks, the status line and chip, the ただいま scene, the outing card and its filter in おもいで.
- `public/plans.js`: an outing row (footprint icon; opens the map or the memory card); the おでかけで おやすみ mark.
- `public/invite.js`: waits while `pet.away`.
- `public/assets/map/`: `world.svg`; `spots/<id>.svg` (one per spot); four pins; the footprint, swim ring and ladder; the props of §7; the sign and post; the note; the small found things; the snapshot's border.
- `public/assets/icons.svg`: `map`, `footprint`, `pin`.
- `public/sound.js`: five short sounds of the feature's own — a pin dropping, setting off (three rising notes), the sign's *clack*, *knock knock*, and the ただいま fanfare.
- `public/i18n.js`: `map.*`, `action.map`, `memories.filter.outings`, `memories.none.outings`, `plans.state.skipped`, the new errors.

---

## 14. Accessibility and reduced motion

- **The list is the map for anyone who cannot drag**: every open spot is a row of a real list, reachable by keyboard and screen reader, and opens the same card. Pins are buttons too.
- A pin's `aria-label` is its spot and state: 「こうえん、あそびば、4.3 てん、あるいて 15ふん、2かい いった」.
- ＋ / − and げんざいち are real buttons; zoom also answers `+` and `-` keys; arrow keys pan.
- The sheet and the navigation banner are `aria-live` regions; the pet's map lines are mirrored to the hidden live element as its bubble lines are.
- With reduced motion: the map jumps instead of gliding, the route appears at once, the pet moves in small steps without the waddle, the scenes are still pictures with their lines, and the sign does not swing.
- The sign's three lines and the note are real text, not a picture.

---

## 15. Edge cases

- **The app is closed for the whole trip**: `syncTrips` ends it on the next request or tick; the push went out at `homeAt`; the scene plays on the next visit.
- **Turbo clock / the game time jumps**: a trip can start and end within one tick; it ends once, the plans inside it are skipped once, and the scene plays once.
- **Two requests press しゅっぱつ！ at once**: the second gets `mapOut`.
- **A spot's `since` is in the future**: it has no pin, is not found by search, and `go` answers `mapNoSpot`.
- **A spot id is unknown to a later release**: it should not happen (spots are never removed). If it does, its memories keep their saved text and show the map's own placeholder picture.
- **The pet becomes hungry while the player reads a card**: the server refuses with `mapHungry`; the card shows the line.
- **Called back in the same second it arrives**: `t ≥ arriveAt` counts as arrived.
- **A plan and the trip start in the same minute**: a plan at exactly `leaveAt` is inside the trip and is skipped; one at exactly `homeAt` is not.
- **The player adds a plan of their own during the trip**: nothing special; player plans are never skipped.
- **The pet evolves**: it cannot happen during a trip (trips end by 21:00). The map draws the current form; an old snapshot keeps the form of its day (`trip.form`).
- **A new pet is started while one is out**: the trip goes with the save.
- **Guests**: the map works for a guest; nothing here calls the AI.
- **A very small screen**: the sheet's half height is never more than 55% of the screen, so some map always shows.

---

## 16. Tests

- The catalogue's own rules (§4.7): shapes, lengths, both languages, the reviewers' rules, the roads being a tree, pins not on top of each other, files present.
- `routeOf`, `walkMin`, `tripTimes`, `phaseOf`, `positionOf`: the nearest spot, the farthest, a route with a `swim` piece.
- `termsOf`: a spot with nothing of its own takes its category's terms; a spot's own `fee` and `gives` win; the far bonus; `need` equals the おなか the trip takes, and is 0 for a spot that feeds more than the walk uses.
- `canGo`: each refusal; おなか one under `need` and exactly at it (it then comes home at 0); a starving pet allowed to a spot that feeds it; one はなまる short; a near spot allowed and a far one refused at the same evening time; a trip that would end at exactly 21:00 allowed; a spot before its `since`.
- `startTrip`: the four times, the calendar plan, the note's line; the meters stand still while away.
- The meters and the wallet do not move between leaving and coming home, whatever the clock does; the fee is taken once at leaving; the first-visit はなまる comes once per spot and respects the cap.
- `syncTrips`: ends once; the event by visit count (in order, then round again); the meters' change and clamps; `state.spots`; the plan `done`; the day's event.
- Skipping: a pet plan inside the trip becomes `missed` with `skip`; one outside does not; a player plan, a `cheer` and a delivery do not; a call back before the plan's time skips nothing; `plansInside` agrees with what is skipped.
- `callBack`: before arriving (no memory, no review, fee given back, plan removed, not counted) and after (a normal return).
- The rating: the cast's three alone, and with the pet's review.
- Locks: every action that needs the pet answers `away`; the calendar, the memories and the map do not.
- The `outings` activity: cards, `ofDay`, `recall`; the おもいで number and `tripsRead`.
- The notification: once per trip, not after a call back; invitations held while away.
- Old saves without `trips`; pruning keeps `state.spots`.
- i18n keys in both languages; no emoji.

---

## 17. Defaults to confirm

1. **"100"** is the number of spots the map will hold in the end: 36 scenery, 14 shops, 10 places to play, 40 friends' places (one per member of the cast). Version 1 opens 20 of them (Appendix A).
2. **Skipping on よてい**: the trip is added to the calendar, and a plan of the pet's own whose time comes while it is out is skipped, with a line on the route card and on the note. The player's own plans are never touched (§8).
3. **Reviews** are written by the cast, three per spot, and the pet adds its own after each visit. The player does not write reviews (§4.4).
4. **Pictures** are drawings in the game's own style, one per spot; generating them instead would need fal credit and your OK (§4.3).
5. **How long**: 5 to 60 minutes of walking each way and 20 to 40 minutes there, so 30 minutes to about 2 hours 40 minutes; よびもどす brings the pet home at once (§6).
6. **While it is out**: the same locks as while asleep, and おなか and ごきげん do not move at all; everything a trip gives arrives at ただいま (§6.5, §7.2).
7. **What a trip needs**: exactly what it takes. おなか: what the walk uses (1 per 5 minutes) less what the spot feeds, so 2 to 24, and nothing at a spot that feeds more. はなまる: the spot's fee; scenery and friends' homes free, shops 1, never more than 3 (§6.5).
8. **What it gives**: ごきげん +6 to +16, a snack's worth of おなか where the pet eats, and 1 はなまる the first time at each spot (§6.5).
9. **Bedtime**: home by 21:00, an hour before bed, so each spot has its own last departure; 3 trips a day (§6.7).
10. **Words**: stock lines of each spot, no AI call per trip (§1.1).
11. **Shops**: the fee buys the visit (a taste, a ride), never a thing to keep (§4.5).
12. **The icon** is in the second row of the app grid, between ゲーム and フリマ (§5.1). **The push** shares the calendar's switch (§9).

## 18. Build order

1. **The map to look at.** The world picture, roads, the catalogue with the 20 first spots (texts, reviews; placeholder pictures allowed), the pure rules and their tests; the sheet with drag and zoom, pins, search, chips, the list and the spot card.
2. **Going and coming home.** The route card, `go` / `back` on the server, the いってきます scene, the empty room (sign, note, locks, status line), navigation on the map, よびもどす.
3. **ただいま.** The scene, the snapshot and the memory kind with its filter, the pet's review and the rating, the calendar entry and the skipping, the push.
4. **Polish.** Chat and diary context, the final pictures, the props and sounds, reduced motion.

After that, new spots arrive in small batches (§4.6) until the map holds its 100.

---

## Appendix A. The 100 spots

A plan, not final text: names may still change when each spot is written. **v1** marks the 20 that open first.

### A.1 Scenery (`nature`, 36)

| # | Id | Name (ja / en) | Area | v1 |
|---|---|---|---|---|
| 1 | `big-tree` | おおきな き / The Big Tree | forest | v1 |
| 2 | `acorn-path` | どんぐり みち / Acorn Path | forest | |
| 3 | `sunbeam` | こもれび ひろば / Sunbeam Clearing | forest | |
| 4 | `mushroom-ring` | きのこの わ / The Mushroom Ring | forest | |
| 5 | `spring` | もりの いずみ / The Forest Spring | forest | |
| 6 | `bamboo` | たけばやし / The Bamboo Grove | forest | |
| 7 | `lookout` | みはらしの おか / Lookout Hill | hills | v1 |
| 8 | `echo-rock` | やまびこ いわ / Echo Rock | hills | |
| 9 | `cloud-pass` | くもの とうげ / Cloud Pass | hills | |
| 10 | `waterfall` | たき / The Waterfall | hills | v1 |
| 11 | `sunset-hill` | ゆうやけの おか / Sunset Hill | hills | |
| 12 | `wind-path` | かぜの とおりみち / The Wind's Path | hills | |
| 13 | `beach` | すなはま / The Sandy Beach | seaside | v1 |
| 14 | `shell-cove` | かいがらの いりえ / Shell Cove | seaside | |
| 15 | `tide-pools` | しおだまり / The Tide Pools | seaside | |
| 16 | `pier` | さんばし / The Pier | seaside | v1 |
| 17 | `island` | こじま / The Little Island (by swim ring) | seaside | |
| 18 | `pond` | はすの いけ / The Lily Pond | town | v1 |
| 19 | `brook` | おがわ / The Brook | fields | |
| 20 | `stepping-stones` | とびいし / The Stepping Stones | fields | |
| 21 | `meadow` | はらっぱ / The Meadow | fields | v1 |
| 22 | `clover-hill` | クローバーの おか / Clover Hill | fields | |
| 23 | `flower-field` | はなばたけ / The Flower Field | fields | v1 |
| 24 | `tulip-lane` | チューリップの みち / Tulip Lane | fields | |
| 25 | `wheat-field` | むぎばたけ / The Wheat Field | fields | |
| 26 | `scarecrow` | かかしの はたけ / The Scarecrow's Patch | fields | |
| 27 | `dune` | さきゅう / The Big Dune | desert | |
| 28 | `oasis` | オアシス / The Oasis | desert | |
| 29 | `arch` | いわの アーチ / The Rock Arch | desert | |
| 30 | `snowfield` | ゆきの はら / The Snowfield | snow | |
| 31 | `frozen-pond` | こおりの いけ / The Frozen Pond | snow | |
| 32 | `icicle-cave` | つららの どうくつ / The Icicle Cave | snow | |
| 33 | `rainbow-foot` | にじの ふもと / The Foot of the Rainbow | hills | |
| 34 | `firefly-marsh` | ほたるの さわ / Firefly Marsh | forest | |
| 35 | `steam-valley` | ゆげの たに / Steam Valley | hills | |
| 36 | `secret-cave` | ひみつの ほらあな / The Secret Cave | seaside | |

### A.2 Shops (`shop`, 14)

| # | Id | Name (ja / en) | Area | v1 |
|---|---|---|---|---|
| 37 | `mall` | もちもちモール / Mochi Mall (the shopping centre) | town | v1 |
| 38 | `bakery` | パンやさん / The Bakery | town | v1 |
| 39 | `market` | あさいち / The Morning Market | town | |
| 40 | `greengrocer` | やおやさん / The Greengrocer | town | |
| 41 | `bookshop` | ほんやさん / The Bookshop | town | |
| 42 | `toyshop` | おもちゃやさん / The Toy Shop | town | |
| 43 | `florist` | はなやさん / The Florist | town | |
| 44 | `sweets` | だがしや / The Penny Sweet Shop | town | |
| 45 | `hats` | ぼうしや / The Hat Shop | town | |
| 46 | `stationery` | ぶんぼうぐや / The Stationery Shop | town | |
| 47 | `flea-square` | フリマ ひろば / Flea-Market Square | town | |
| 48 | `post` | ゆうびんきょく / The Post Office | town | |
| 49 | `juice` | ジュース スタンド / The Juice Stand | seaside | |
| 50 | `music-shop` | がっきや / The Music Shop | town | |

### A.3 Places to play (`play`, 10)

| # | Id | Name (ja / en) | Area | v1 |
|---|---|---|---|---|
| 51 | `park` | こうえん / The Park | town | v1 |
| 52 | `fountain` | ふんすい ひろば / Fountain Square | town | v1 |
| 53 | `sports-field` | うんどうじょう / The Sports Field | town | |
| 54 | `pool` | プール / The Pool | town | |
| 55 | `station` | えき / The Station | town | |
| 56 | `school` | がっこう / The School | town | |
| 57 | `ferris-wheel` | かんらんしゃ / The Ferris Wheel | seaside | |
| 58 | `cinema` | えいがかん / The Cinema | town | |
| 59 | `museum` | はくぶつかん / The Museum | town | |
| 60 | `treehouse` | きのうえの ひみつきち / The Treehouse | forest | |

### A.4 Friends' places (`friend`, 40)

One per member of the cast; the spot's id is the friend's id. "From `cast.js`" is the fact the place is built on.

| # | Friend | Name (ja / en) | Area | From `cast.js` | v1 |
|---|---|---|---|---|---|
| 61 | `mochi` | もちつきごや / The Pounding Shed | town | part-time rice-cake pounder; the cork board with red string | |
| 62 | `rocket` | はっしゃだい / The Launch Pad | fields | the countdown stuck at 3 for two years | |
| 63 | `peacock` | つうはん スタジオ / The Shopping Studio | town | 40 unopened miracle mops in the garage | |
| 64 | `pizza` | まきがまの いえ / The Wood-Oven House | town | wood ovens; three-hour lunches | |
| 65 | `carnival` | たんてい じむしょ / The Detective's Office | forest (next door to Panda) | two cases solved, both its own surprise parties; Panda's next-door neighbour | |
| 66 | `panda` | しずかな キッチン / The Quiet Kitchen | forest | never says a word; the nap between step 2 and step 3 | v1 |
| 67 | `cuckoo` | ニュース 7 スタジオ / The News 7 Studio | town | "nothing happened today", exactly on the hour | |
| 68 | `pinata` | ピニャータ スタジオ / Piñata Studios | town | 31 trailers and no film | |
| 69 | `pyramid` | ピラミッド / The Pyramid | desert | 4,500 years old; sand labelled by century | |
| 70 | `balloon` | ききゅうの おか / Balloon Hill | hills | films nine parts sunrise; drifts off with the wind | |
| 71 | `sushi` | じかの カウンター / The Market-Price Counter | seaside | every price is "market price" | |
| 72 | `croissant` | テラスの カフェ / The Terrace Café | town | on the terrace from 10:00; one sentence in six years | |
| 73 | `donut` | きんきゅう ほうそうきょく / The Emergency Station | town | everything is an emergency; 212 sprinkles | |
| 74 | `ramen` | きぶんの やたい / The Stall That Opens When It Likes | town | no fixed hours; "eat first, photos later" | v1 |
| 75 | `taco` | ロケべんの くるま / The Catering Truck | town | has catered 31 trailers; lives for Tuesdays | |
| 76 | `takoyaki` | おまつりの やたい / The Festival Stall | town | never waits to cool down; spins a globe | v1 |
| 77 | `gelato` | ひかげの ジェラートや / The Gelato Stand in the Shade | seaside | flavours "Monday" and "almost"; melts | |
| 78 | `pretzel` | おてんき デスク / The Weather Desk | town | tomorrow is always "complicated"; unties knots | |
| 79 | `penguin` | こおりの レストラン / The Ice Restaurant | snow | one dish: fish; dress code "what Penguin is wearing" | |
| 80 | `koala` | ユーカリの えだ / The Gum-Tree Branch | forest | reviews branches after 22 hours' sleep | |
| 81 | `flamingo` | ラグーンの ヨガ きょうしつ / The Lagoon Yoga Class | seaside | one pose on the timetable | |
| 82 | `owl` | よるの としょかん / The Night Library | forest | night librarian; small print; "shh" | v1 |
| 83 | `fox` | きつねの じんじゃ / The Fox's Shrine | snow | every fortune slip says "pretty good luck" | |
| 84 | `whale` | くじらバスの のりば / The Whale Bus Stop | seaside | one route, no timetable | |
| 85 | `sloth` | ナマケモノの き / Sloth's Tree | forest | one yoga pose per season; "later" | v1 |
| 86 | `hedgehog` | まるたの おうち / The Log House | forest | leaves collect on its back; housemate Mushroom | v1 |
| 87 | `lighthouse` | とうだい / The Lighthouse | seaside | says everything three times; counts ships | v1 |
| 88 | `windmill` | ふうしゃごや / The Windmill | fields | changes its mind with the wind; measured tulips | v1 |
| 89 | `volcano` | かざんの おんせんやど / The Volcano's Hot-Spring Inn | hills | water heated by its own mood | |
| 90 | `cactus` | フリーハグの かんばん / The Free Hugs Sign | desert | takers so far: 0; the sign is freshly painted | |
| 91 | `snowman` | ふゆの アイスやさん / The Winter Ice-Cream Stand | snow | 3 cones sold last year | |
| 92 | `sakura` | さくらの き / The Cherry Tree | snow (by the shrine) | a farewell speech every April | |
| 93 | `sunflower` | ひまわりばたけ / The Sunflower Field | fields | follows the sun; 2.1 metres by the fence | |
| 94 | `mushroom` | もりの ふどうさんや / The Forest Estate Agency | forest | every rotting log is "vintage, with character" | |
| 95 | `astronaut` | おつきさま / The Moon (up the ladder) | sky | switches the moon on at dusk; postcards it cannot post | |
| 96 | `chef` | トーストの レストラン / The Toast Restaurant | town | one dish: toast, in 14 steps | |
| 97 | `painter` | あめあがりの アトリエ / The After-Rain Studio | hills | has found brown 600 times | |
| 98 | `dj` | ミラーボール ホール / Mirror Ball Hall | town | parties end at 20:00 sharp; 80 mirror balls | |
| 99 | `pirate` | かいぞくの にわ / The Pirate's Garden | seaside | the lost treasure is in its own garden | |
| 100 | `wizard` | ほしの とんがりやね / The Starlight Roof | hills | spells work a day late; stars named after snacks | |

### A.5 Spots with a fee

Everything not listed here is free. Fees are a plan, like the names.

| Fee | Spots |
|---|---|
| 1 | every shop but the mall; `pool`, `ferris-wheel`, `cinema`, `museum`; the friends who serve food or a ride: `ramen`, `takoyaki`, `chef`, `penguin`, `gelato`, `snowman`, `croissant`, `whale` |
| 2 | `mall`; `volcano` (the hot spring) |
| 3 | `sushi` ("market price") |

Free, and still gives おなか: `panda` (shares what it cooked), `taco` (leftovers from the set), `pizza` (a three-hour lunch).

Places that are new to a friend's story (the ladder to the moon, the Weather Desk, the Starlight Roof and the like) are added to `cast.js` in the change that opens the spot.

---

## As built (v1)

What the first version does, where it differs from or narrows the text above:

- **25 spots** are open (Appendix A lists the 100 planned): 7 in town, 5 in the forest, 3 in the fields, 2 in the hills, 3 by the sea, 3 in the desert, 2 in the snow village. Each is one entry in `public/map/spots.js`, one picture, and one building.
- **A spot is a small building, not a pin.** Every spot stands on the map as its own drawing (`public/assets/map/landmarks.svg`, symbol `lm-<id>`, 64 × 64, standing on its bottom centre), with a nameplate under it carrying a dot in its kind's colour and NEW while it is new. At a friend's place the friend stands beside the door. A yellow flag flies on a building the pet has been to. Buildings grow a little as the map comes closer.
- **Adding a spot** is therefore: its entry, its picture `spots/<id>.svg`, its building `lm-<id>`, and a road point if none is near. The ground picture keeps a clearing of 42 units around every spot and a corridor along every road.
- **The ground** (`public/assets/map/world.svg`) is a drawn picture map: houses and gardens in town, trees, crops, dunes, cabins in the snow, waves. Roads are drawn over it from `public/map/roads.js`; `swim` and `climb` change only how a piece of road is drawn (no branch uses them yet).
- **Things move on the map** (the life layer of `public/map.js`): clouds with their shadows, a sailboat, gulls, a balloon over the hills, butterflies by day and fireflies after sunset, the windmill's sails, smoke and steam, a fish that jumps now and then. The light follows the pet's clock (dawn, day, evening, dusk, night), and the lighthouse's lamp turns once the sun is low. With reduced motion everything stands still.
- **The map answers a tap.** The sea and the pond splash (sometimes a fish jumps), the snow throws snowflakes, the forest drops leaves, and anywhere else a flower comes up and stays a while. A tapped cloud rains and a flower grows under it; the boat hops; the balloon lifts; the house sends up hearts. None of it is saved or changes any number.
- **Closing a card.** A spot's card closes when the map is dragged, when the map is tapped, or with its ×. A card opened from the spot on the map has no back arrow; one opened from the list has one, back to the list. The way to a spot stays open while the map is dragged (it is there to be looked along) and closes with a tap on the map, its × or its back arrow.
- **Opening and closing.** The map grows out of the button that opened it (the マップ icon, or マップで みる on the signboard) and shrinks back into it when it closes, also with Esc; once it is open the search bar comes down and the sheet comes up. With reduced motion it appears and disappears at once.
- **The sheet moves.** A card slides up from where the sheet's top was; a closing card slides down and away, with the list already under it; between two views of the same height the new one fades up. With reduced motion it changes at once.
- **Names have character.** No spot is called just what it is ("the park"): its name takes one fact of its own card (ぶらぶら こうえん, 52まいの さんばし, 3かい とうだい).
- **Pictures are drawings** (`.svg`), not generated images. The props, found things and moving things are one sprite, `public/assets/map/icons.svg`.
- **The sheet** has a fifth, small view, `home`: the trip ended while the map was open, with one button back to the room.
- **A homecoming nobody watched before bedtime** plays no scene: the pet is in bed, the memory and its number on おもいで are there in the morning.
- **A delivery box** that arrives while the pet is out stays on the floor where it always stands; it opens once the pet is home.
- **Not built yet:** dragging the sheet by its handle (the list opens and closes with a tap).
