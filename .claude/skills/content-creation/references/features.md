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
- Words the joke depends on go in the upper two thirds and away from the right edge: the player's buttons (in the game)
  and the captions of YouTube and TikTok lie over the bottom and the right-hand side.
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
titles give a hard word's reading in brackets: follow the existing titles.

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

## もちグラム post

もちグラム is the cast's photo app (`public/sns.js`): a feed of square pictures with captions, hashtags, hearts and
comments. It is where the forty show off to each other, and the one part of the game that is not peaceful.

| File | What goes in |
|---|---|
| `public/sns/posts.js` | One entry per post in `POSTS`, in the order they were posted: `id` (starts with the poster's id), `by`, `released`, `place`, `likes`, `caption`, `tags`, `about`, `comments` (`C(by, likes, ja, en, [R(by, ja, en), …])`), `remark` (the pet's, with a face). A character's handle is in `ACCOUNTS`. |
| `public/sns/pictures.js` | `PICTURES["<post id>"]`: one small function that draws the picture on a 540 × 540 square with the kit at the top of the file. Words in it come through `t(ja, en)`. |
| `public/cast.js` | What the post newly shows about its poster, and a bond for any two who turn out to be something to each other in a thread. |

**What a post is.** A sparkling life, whether it is true or not. Three kinds, and a batch mixes them:

- a **boast** (じまん): the numbers, the view, the lunch, the followers, the outfit;
- a **hint** (におわせ): "never mind that there are two cups", "who I watched it with is a secret";
- a **pose**: the character presenting its own undoing as a selling point ("takers: 0, so the wait is 0 minutes").

**Only that character could have posted it.** Start from its `job`, `hobby`, third trait and `undoing` in
`public/cast.js`, and from the numbers already written there (31 trailers, 212 sprinkles, 4:00). Test: hand the
caption to another character unchanged. If it still works, it is not done.

**The comments are where it comes apart**, and they are most of the fun. Two to five under a post, each by a
different character in its own voice, and the poster only ever replies. Cast them from `BONDS` first:

- the **rival**, who pays a compliment with a hook in it (Flamingo under Peacock: "all mops? That's a compliment");
- the one who **was there** or knows the secret and says so, kindly or not (Takoyaki: "you were in my queue again");
- the one who **counts** (Owl reads the small print, Cuckoo the minutes, Lighthouse saw it and says so three times);
- the **innocent**, who gives the game away without meaning to (Hedgehog: "the new hat suits you, Fox Mochi!");
- and one who is simply **kind or beside the point**, so the feed is not all needles. About one comment in three.

Give the poster the last word where it has one ("Do not zoom in."). A reply is one line.

**How prickly, and where it stops.** Mounting, backhanded praise, envy of somebody's likes, a subtweet, a feud
carried from one post's comments into the next: all welcome, and a batch with none of it has missed the point.
What keeps it fit for small children, and a test of each line:

- The joke is on the one **showing off**, and it is about what they *did* (the sticker, the staging, the time
  stamp), never what they cannot help (their shape, their season, what they are made of).
- **Equals only.** A rival answers back; nobody is a victim. No more than two jabs under one post, and no pile-on.
- **Nobody is hurt, and nothing is wished on anybody.** Envy is funny when it is petty ("One star. (Saved it.)").
- A **hint at somebody special is always innocent** in the end (the second cup was for the wind).
- The usual rules hold: no real brands or apps (the app is もちグラム, the tags are made up), no emoji, everyday kanji
  with spaces and digits (hashtags stay kana), natural English.

**The picture shows the evidence.** Whatever the comments point at has to be *in* the picture and easy to see: the
half-price sticker, the tail, the chest behind the digger. Write `about` first (what it shows, and what is really
going on) and draw from it. Backdrops: draw one, or use a spot of the map with `spot(g, "<name>")`. A mochi is
`g.mochi(id, pose, x, feetY, height)` with the poses `idle`, `win`, `attack`, `hurt`, `down`; hats, dark glasses
and shut eyes are in the kit. Look at it with `/sns/preview.html?only=<post id>` (and `&lang=en`) at once: a picture
is not done until it has been looked at.

**The pet's `remark`** is what it feels as it looks: wanting the thing, doubting it, a little envy of its own, or
not getting the joke. First person, one or two short sentences, never a summary of the post.

**In a scene:** the stars post about the scene from their own side (the one who waited three hours posts the
waiting; the one who slept through it posts a review of the fence post), on the scene's release date, with the
scene's other characters underneath. A post may use the scene's spot as its backdrop and name it in `place`.

- `--inventory` lists who has posted least and commented least: spread the posts.
- A character keeps one handle. A second post by the same character continues its story (trailer number 32).
- `tests/sns.test.mjs` keeps the catalogue's rules (both languages, no emoji, every picture's files exist). A
  scene's own test should name its posts and check their release date.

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

- `public/cast.js`: whatever the scene newly shows about a character, and any new bond (a thread on もちグラム
  that makes two characters something to each other counts).
- `tests/<scene-id>.test.mjs`: the scene's own test.
- Never commit `.claude/mockups/`, `.claude/worktrees/`, `data/`, `.session-secret`, or temporary entries in
  `.claude/launch.json`.
