# Where each feature's content lives

Every catalogue file starts with a long comment that defines its fields and its own rules (lengths, how many
reviews, which forms are taken). **Read that comment before adding an entry**: it is the specification, and the
tests enforce it. This page only says which files a new piece touches and how the pieces of one scene find each
other.

The last complete scene is the worked example: `git show --stat ae36d02` (「どこかの はらっぱ」: episode, spot,
lesson, three badges, no game), with its test in `tests/somewhere-field.test.mjs`. Copy its shape, not its words.

Use one id for the scene (kebab-case, for example `train-watching`) wherever a piece can carry it, and say in a
comment above each entry which other pieces it belongs with.

## Mochi TV episode

| File | What goes in |
|---|---|
| `public/shows/<id>.js` | The episode: drawn in code on a 540×960 stage with `public/shows/stage.js`; `makeShow({ id, text, scenes, music, score, cues, cast, voices, host, … })` from `public/shows/trip.js`. Exports `show` and its `TEXT` (ja + en with the same keys). |
| `public/shows/feed.js` | One entry at the end of `FEED`: `channel { handle, name, by }`, `about`, `title`, `caption`, `released`, `likes`, `facts`, `reactions`, `comments`, `notes`, `remarks`. |
| `tests/own-music.test.mjs` | Add the id to `OWN`: the test proves the tune and the ending are new. |

- The roles are constants at the top of the file (`const HOST = "cuckoo";`, `const RIVAL = "rocket";`); the picker
  reads them from there, and counts any other member of the cast the file names as a walk-on.
- The last scene is `cta`, the card for the posted video. Set `show.feature` to where it starts so the phone in
  the game stops before it, and keep every `reactions[].at` before that second.
- `facts` are all the AI ever learns of the episode when the pet writes about it: say plainly what happens.
- `comments` are by other members of the cast, each in its own voice; `notes` and `remarks` are the pet's, in the
  first person.
- Render: `node scripts/make-show-video.mjs <id> ja` (and `en`) → `marketing/assets/show-<id>-<lang>.mp4`.
  A sheet of frames: `node scripts/make-show-video.mjs <id> ja sheet <file.jpg> 2,8,14,…`.

## Map spot

| File | What goes in |
|---|---|
| `public/map/spots.js` | One `S(…)` entry: category, area, `at`, `road`, `since` (the release date), name, blurb, about, hours, `reviews` (exactly three, three different characters), `leave`, `events`. |
| `public/map/roads.js` | A road point, only if no road passes near the pin. |
| `public/assets/map/spots/<id>.svg` | Its picture, 4:3, nobody in the middle (the pet is stood there). |
| `public/assets/map/lm/<id>.svg` and a `<symbol id="lm-<id>">` in `public/assets/map/landmarks.svg` | The small drawing on the map. |

An ordinary spot with the category's ordinary rules. Once the map shows a spot it is never removed or moved.

When the scene's place is already a spot (a friend's stall, the park), add one event to that spot's `events`
instead: it has no date of its own and simply joins the round of things that can happen there.

## Study lesson

| File | What goes in |
|---|---|
| `public/study/topics.js` | One topic: title, summary, subject, `released`, `teacher`, `lesson`, `about`, `exam` (questions with `why`), `passAt`, `reactions`. |
| `public/study/<id>.js` | The lesson video, made like an episode; exports `show`. |
| `public/assets/study/<id>.svg` | Its picture in the list. |

The lesson teaches something **true** that the scene raises (why memories blur, why a train makes you sleepy).
Check the facts against a reliable source before writing the lesson and the exam; a child will repeat them. The
teacher is a member of the cast whose settings suit the subject, not one of the scene's stars. Any of the forty
may teach (all have pictures in `public/fighters/`), although the file's comment still says "a fighter". Study
titles use kanji with the reading in brackets, unlike the rest of the game: follow the existing titles.

## フリマ badges

| File | What goes in |
|---|---|
| `public/shop/items.js` | Usually three items for a scene, sharing one release-date constant: a dream job each, `maker`, `blurb`, price, mood, days, `feel`, `reviews`. |
| `scripts/make-shop-badges.mjs` | One drawing per badge (`D[...]`), then run the script: it writes `public/assets/shop/<id>.svg`. |

The shop sells only badges of jobs. Take the jobs from what somebody *does* in the scene, and check with
`pick-cast.mjs --inventory` that no badge has that job already. Each badge has one seller, with a kind irony
between the seller and the job, and **each character sells only one badge in the whole shop**
(`tests/shop.test.mjs`): choose sellers from the ones still free. Each badge has three reviews by three
different characters, and nobody reviews more than three badges in all. Each blurb uses a form no other item has
used (the file's comment lists the forms taken: add yours to that list).

## Game

Only when the input has something to play. The pieces a game touches:

| File | What goes in |
|---|---|
| `public/games/<id>.js` | The game. Keep the rules apart from the drawing where an older game does (`baseball.js` / `mochibaseball.js`). |
| `public/index.html` | Its card in the Play sheet (`data-game="<id>"`). |
| `public/assets/games/<id>.svg` | The card's picture. |
| `public/icons.js`, `public/i18n.js` | Its icon, its name, description and the pet's reactions (`play.<id>`, `react.<id>.*`), ja + en. |
| `public/news.js` | Its day in `GAME_RELEASED`, so it wears NEW. |
| `public/app.js`, server | Follow how the newest game (`mochibottle`) is started, scored and remembered. |

Make an original game in a familiar genre if that suits; never a copy of a particular existing game.

## Always

- `public/cast.js`: whatever the scene newly shows about a character, and any new bond.
- `tests/<scene-id>.test.mjs`: the scene's own test.
- Never commit `.claude/mockups/`, `.claude/worktrees/`, `data/`, `.session-secret`, or temporary entries in
  `.claude/launch.json`.
