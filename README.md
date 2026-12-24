# Charatchi (キャラっち)

A web virtual pet built from the replication kit (`SPEC.md`): a small mochi creature that eats your photos as
"memories", plays two mini-games, writes a diary every night at 22:00, and evolves overnight into a newly drawn form
that is revealed at 07:00.

## Quick start

```bash
npm install
cp .env.example .env      # add keys (optional: the game runs without them)
npm start                 # http://127.0.0.1:4321
npm test
```

Node.js 22.9 or newer. The artwork (`public/assets/`) and sample photos (`public/samples/`) are committed, so there is
nothing else to import. `npm run assets <zip or folder>` re-imports them from the replication kit or the original
asset pack if you ever need to. The sample photos, for feeding without a photo of your own, come in five kinds
(real, animals and things in the app's own style, original chibi anime characters, and felt-and-paper oddities);
`npm run samples` draws any that `scripts/generate-samples.mjs` lists and that are missing (each one is paid for).

## AI providers

| What | Provider | Setting |
|---|---|---|
| Tasting photos, chat, diary + evolution plan | **Claude Haiku 5.5** (`claude-haiku-5-5`) through the Anthropic API | `ANTHROPIC_API_KEY` (model override: `ANTHROPIC_MODEL`) |
| Drawing evolved forms (3×3 sprite sheet) | **OpenAI GPT Image** on fal.ai (`openai/gpt-image-2.6/flare/edit`) | `FAL_KEY` |

This replaces the spec's Gemini calls with Claude; the prompts, JSON shapes, and limits are the same, and Claude's
structured outputs guarantee the JSON. Image generation is unchanged from the spec. Without `ANTHROPIC_API_KEY`,
feeding and chat show a localized "key not set" message; without `FAL_KEY` the diary is still written and the evolution
shows a retry button.

## Google login

Players sign in with Google, and every account gets its own pet, memories, diaries, and forms
(`data/users/<hashed uid>/`). Login turns on when you provide your own Firebase project: copy
`firebase.config.example.json` to `firebase.config.json` (not committed) and fill in your project's web config, or set
`FIREBASE_PROJECT_ID` / `FIREBASE_API_KEY` / `FIREBASE_AUTH_DOMAIN` / `FIREBASE_APP_ID`. With neither, or with
`CHARATCHI_LOGIN=off`, there is a single local player like the spec. The repository does not include anyone's project.

One-time setup in your project's [Firebase console](https://console.firebase.google.com/) under Authentication:

1. **Authentication → Get started**, then **Sign-in method → Google → Enable**, pick a support email, **Save**.
2. **Authentication → Settings → Authorized domains**: `localhost` is there already; add the domain you host the
   game on, if any.
3. Optional, in `.env`: `ALLOWED_EMAILS=you@gmail.com,friend@gmail.com` so only those Google accounts can play (keeps
   AI costs in check).

### Play first, sign in later

With login on (and no `ALLOWED_EMAILS`), nobody meets a login screen. A new visitor gets a guest session
(`POST /api/guest`: a random id in the same signed cookie, kept for 400 days and renewed on each visit) and a save of
their own under `data/users/g-<hash>/`. The pet later asks to be saved with Google; signing in then moves the guest's
folder to the account (`POST /api/session` while holding the guest cookie). If the account already has a pet, the
server answers `409 saveConflict` with a short description of both, and the player chooses which one to keep
(`keep: "guest" | "account"`); the other is deleted. A returning player can sign in straight from the first screen.

Guests use your API keys, so there are limits: `GUEST_DAILY_LIMIT` new guests a day (default 500), 20 a day from one
address, 40 chat messages a day per guest, and a guest save that has not been opened for 60 days is deleted.
`CHARATCHI_GUEST=off` (or setting `ALLOWED_EMAILS`) puts the login screen back in front.

### The first minutes

A player's first pet introduces itself instead of showing a list of features (`public/coach.js`): it is asleep and
is woken with a tap, asks for a name, then asks to be patted, fed a photo, and played with. That first photo makes it
evolve within a minute or so, while the player is still there (a job of kind `first`: one small Claude call for the
plan, one fal image; no diary, and the room stays as it is). The photo is not used again that night. Only after the
player has seen the evolution does the pet explain the nightly diary, ask a guest to save it with Google, and ask
about notifications. The last thing it asks for is its first outing on the map (below). A pet born during sleeping hours stays up for 40 minutes to meet its player. Where the guide has
got to is kept in the save (`intro`, moved on with `POST /api/intro`), so a reload picks up where it left off; pets
created through the API without `intro: true`, and pets started over, skip it. Without `FAL_KEY` the pet says it will
evolve tonight instead.

The guide asks for one thing at a time, so everything else waits. While it runs, the apps it does not ask for
(どうが, もちグラム, べんきょう, フリマ, カレンダー, みんな, and マップ until the last step) are pale and answer a tap with "that's for
later", and the icons wear no numbers. The guide's bar (how far it has got, the answer to what the pet asks, the way
out) lies over the app icons, see-through, and slides clear of the one the guide is pointing at; the icons under it
show through and wait: above the pet there is only room for its words. Afterwards those apps are met a little at a time (`server/firsts.mjs` keeps what a player has met in
`state.met`; the page is told what is left in `firsts`, and reports with `POST /api/met`):

- an app never opened wears a NEW mark, and on each later visit the pet brings up one of them, once a day;
- the first はなまる earned after the guide makes the pet say what it is and where it is spent (help lists how it is
  earned);
- the pet's **first outing is the guide's last step, and nobody has to wait for it**. The pet asks to go out and
  points at the map; once it is out (the room is empty, most apps are locked), the guide's bar says that よびもどす
  brings it straight home and points at that button. Called back at any moment, even before it has arrived, a first
  outing counts in full: the memory, the review, the はなまる of a first visit. Waiting works as well: the pet
  runs, so the whole trip takes a tenth of the usual time (5 to 14 minutes instead of 40 to 140) at the same price,
  and it comes home by itself, also while the page is closed. Either way the guide ends when it is home and has told
  of its outing, with a line saying that from now on it walks. A player who skips the guide gets the same quick
  first outing later, without the pointing. A pet kept up on its first night can go too, as long as it is home
  before it falls asleep; a pet whose first evolution is on its way stays in until it has been seen.

A new pet has enough of everything else to try each app on its first day: ごきげん 45 (the farthest spot needs 20),
4 はなまる (3 to start with and 1 for the day's visit; 12 of the 22 things at the フリマ cost 4 or less, and no
spot costs more than 2), and nothing else is asked for.

No service account or Admin SDK is needed: the browser signs in with Firebase, sends the ID token once, and the server
checks it against Google's public keys and issues its own HttpOnly session cookie (`SESSION_SECRET`, or a random
secret saved in `data/.session-secret`). The Firebase web config is public by design; keep `.env` out of git.

## Hosting for other people

- `HOST=0.0.0.0` (the loopback `Host` check turns off automatically) behind an HTTPS reverse proxy that sets
  `X-Forwarded-Proto: https` (and `X-Forwarded-Host` if it rewrites `Host`).
- Every pet lives in the time zone of the browser that created it (22:00 bedtime, 07:00 wake-up). Saves from before
  time zones existed, and browsers that report no zone, use the server's zone (`TZ`).
- Consider `CHARATCHI_TURBO=off` so players can't skip time, and `ALLOWED_EMAILS`, `CHARATCHI_GUEST=off` or a lower
  `GUEST_DAILY_LIMIT` to limit who can use your API keys.

## Deploying your own copy on Firebase + Cloud Run

The author's copy is live at <https://charatchi.web.app>. To run your own, use your own Google Cloud project: copy
`deploy.env.example` to `deploy.env`, `firebase.config.example.json` to `firebase.config.json`, and
`.firebaserc.example` to `.firebaserc`, and fill them in (none of the three is committed). `./deploy.sh` builds the `Dockerfile` with Cloud Build, deploys the `charatchi`
Cloud Run service (Tokyo, 0–1 instances), then deploys Firebase Hosting, which forwards every request to it.

- **Saves** are in the Cloud Storage bucket named in `deploy.env` (`BUCKET`), mounted at `/data`. The service must stay at one
  instance: each player's state is held in memory and written to that folder.
- **Secrets** (Secret Manager): `anthropic-api-key`, `fal-key`, `session-secret`, `cron-secret`.
- **Night jobs**: the server sleeps when nobody is playing, so the Cloud Scheduler job `charatchi-tick` calls
  `POST /api/cron/tick` (header `X-Cron-Secret`) at :01 and :31 of every hour. It catches every player's clock up,
  and stays open until their diary and evolution jobs are done.
- **While a page is open**, it holds `GET /api/wait` during a running job so the work keeps going and the page hears
  the moment it finishes.
- The session cookie is named `__session` because Firebase Hosting forwards no other cookie.
- **Notifications** need no setup: the server makes its Web Push keys on first start and keeps them in the saves
  folder (`.push-keys.json`). They are sent from the same scheduled tick, so "bored" can arrive up to
  half an hour late.

## Layout

```
server/   index (entry) · app (HTTP, routes, per-player games) · rules · clock · sim · context · prompts
          plays (a game that was played, as a memory: the facts, and how it felt to the pet)
          llm (Claude) · fal (GPT Image) · images (sharp) · jobs (diary → evolution) · store · auth · errors
          firsts (what a player has met once: the apps the guide leaves out, はなまる, the first outing)
          notify (what to tell an absent player, and when) · push (Web Push: VAPID + encryption, node:crypto only)
public/   index.html + styles.css (verbatim from the kit) · app.js · api.js · i18n.js · character.js · fx.js · sound.js (retro sound effects, the pet's babbling voice, and the mini-games' music, all synthesized; switch in settings)
          coach.js (the pet's own introduction) · login.js (Firebase, loaded only when login is on) · games/acchimuite.js · games/starcatch.js
          games/nekojarashi.js (the cat-teaser game) · games/teaser.js (its rules, with no drawing, so tests can play it)
          games/mochifight.js (the fighting game: screen, keyboard, touch pad) · games/fight.js (its rules, the ten fighters and
          the pet's play, with no drawing) · fighters/ (each fighter's five pictures and home stage, and fighters.json)
          games/mochirace.js (the racing game: screen, keyboard, touch pad) · games/race.js (its rules, the three courses and
          the pet's riding, with no drawing)
          games/mochibaseball.js (the baseball game: screen, mouse, keyboard, touch pad) · games/baseball.js (its rules:
          the pitches, the bat on the ball, the field, and the pet's team, with no drawing)
          games/mochibottle.js (the bottle puzzle battle: screen, keyboard, buttons, touch) · games/bottle.js (its rules,
          the hard mochi and the pet's play, with no drawing)
          games/mochirail.js (the toy-rail puzzle: screen, touch, mouse, keyboard) · games/rail.js (its rules: the
          pieces, the puzzles of three levels, the joined track and the hint, with no drawing)
          games/shiwayose.js (the sound novel, whose own page is in games/shiwayose/)
          push.js (the notifications switch) · install.js (the offer to put the game on the home screen)
          sw.js (service worker: shows notifications, and offline.html when there is no connection; the game
          itself is never cached) · manifest.webmanifest (name, colours and icons of the installed app)
tests/    sim, images, server (API with fake Claude/fal, login isolation), guest (guests, moving a pet to an
          account, the first evolution), plays (games as memories, and what the AI is told of them)
public/shows/  stage.js (the drawing kit for animated episodes) · trip.js (what the episodes of "Pizza Mochi's World
          Trip" share) · japan-company.js · usa-day.js · uk-day.js (the episodes) · preview.html
          feed.js (Mochi TV: titles, the pet's reactions, the world's comments) · ../watch.js (the phone that plays them)
public/sns/    posts.js (もちグラム: every post, its comments, the pet's remark) · pictures.js (each post's picture, drawn
          in code) · preview.html (all the pictures on one sheet) · ../sns.js (the app) · server/sns.mjs (what is kept)
public/everyone.js  みんな (the cast's app, and castLink for the other apps) · everyone/chart.js (who feels what, in three layers)
scripts/  import-assets.mjs · generate-samples.mjs · make-*.mjs (marketing images and videos)
          generate-fight-art.mjs (country photos and stages) · make-fighters.mjs (fighter pictures from grown pets)
          make-rider-backs.mjs (the riders' back views for the race, from those pictures)
```

## Notifications

Settings has a notifications switch (off until the player turns it on, per browser). The pet then calls a player
who does not have the page open:

- when it has **evolved** (in the morning, one notice for the new form and its diary),
- when it has **written its diary** on a day without an evolution (that night),
- when it gets **bored** (ごきげん, its one meter, under 30; once per dip, never while it sleeps). It says what it would
  like: anything that lifts the meter, one thing at a time (`server/wish.mjs`: a photo, a game, a video, a lesson, a chat,
  a pat, a box to open). On the home screen its words and the icon that hops ask for the same thing, and so does the chat.

Nothing is sent while the page is open on any of the player's devices. On iPhone and iPad the page must first be
added to the Home Screen and opened from there. `CHARATCHI_PUSH=off` removes the feature; `VAPID_PUBLIC_KEY`,
`VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` replace the keys the server makes for itself.

## Installing it as an app (Android)

The game is a web app that can be installed: `manifest.webmanifest` names it and lists its icons, and `sw.js` gives
it a page of its own for when there is no connection. Chrome on Android (and the other browsers that offer
installing) hand the page an install prompt, which `install.js` keeps. The pet asks for it once, as the very last
thing of its introduction, after its first outing: 「ぼくを ホームがめんに おいて くれる？」. Whoever says "later"
finds **Add to home screen** in Settings for as long as the browser offers it. Nothing is shown on iPhone and iPad,
where Safari has no such prompt (Share → Add to Home Screen still works), or once the game is installed.

Android cuts home-screen icons to the launcher's shape, so the manifest also lists "maskable" icons with the pet
drawn smaller: `node scripts/make-pwa-icons.mjs` makes them from `public/assets/icon-512.png`.

## 2048 with Mochi

The first game in the Play sheet is a team game: you and the pet take turns moving the tiles of the real 2048, and a
draw decides who starts. The pet stands on the board, hops to the side it wants to push from, and shoves the tiles
across; how well it plays depends on its mood and age (`public/games/bot2048.js`). In all three games the pet acts with
its whole body (`public/games/actor.js`): it counts along, flinches, lunges, hops and topples to show what is happening. The game is the original 2048 by
Gabriele Cirulli, bundled under its MIT License in `public/games/2048/` (see the README there); both players' moves
are real arrow-key presses sent to it.

## Mochi Fight

Mochi Fight (もちもちファイト) is a one-on-one play-fight in the manner of an arcade fighting game: ten mochi, one per country (Japan,
USA, India, Italy, Brazil, China, Germany, Mexico, Egypt, Turkey), each with a home stage, two special moves and a
super move themed on what it ate. The player picks a fighter on a world map, and a level; the pet picks another
fighter and operates it, a plane flies to that fighter's country, and the match is the best of three rounds there. On a computer it is played with
the keyboard (arrows to move, jump and crouch, hold away to guard, Z pat, X kick, C special, ↓ + C second special,
V super when the gauge is full); a touch screen gets a virtual stick and four buttons.

The rules, the fighters' moves and the pet's play are in `public/games/fight.js`, with no drawing, so the tests play
whole matches. The fighters are real pets: each evolved from one photo of something from its country
(`scripts/generate-fight-art.mjs` draws the photos, the stages and the world map, `scripts/grow-marketing-pet.mjs` raises a pet on each
photo, `scripts/make-fighters.mjs` cuts the fighters' pictures). The fighters, moves, stages and music are this
game's own.

## Mochi Race

Mochi Race (もちもちレース) is a race on flying cushions (ざぶとん), seen from behind the player's own: four riders, three laps. The
player picks one of the ten mochi of Mochi Fight (each rides differently: top speed, turning, dash), one of three
courses (Yomogi Meadow, Kinako Dunes, Sakura Night) and a level (easy, normal, hard); the pet picks another mochi
and rides it, and two more riders fill the grid. The cushion goes forward by itself. The player steers, and holds
one button to charge: charging slows the cushion and turns it tighter, and letting go dashes, harder the longer the
charge. Dash pads and ramps speed a rider up, puddles of syrup and the grass slow one down. On a computer it is
played with the keyboard (← → to steer, Space to charge); a touch screen gets a virtual stick and one button.

The rules, the courses and the riders' steering are in `public/games/race.js`, with no drawing, so the tests ride
whole races. The race is seen from behind, so a rider going away shows its back: `scripts/make-rider-backs.mjs` makes
the back views from the fighters' front pictures (it paints over the face and mirrors the picture). The riders,
courses, rules and music are this game's own.

## Mochi Baseball

Mochi Baseball (もちもちベースボール) is three innings of baseball between two teams of five mochi, seen from behind home
plate. The player picks a captain from the ten mochi (each bats and pitches differently: contact, power, speed,
velocity, control, and two pitches besides the fastball) and a level (easy, normal, hard); the pet picks another
captain, and the other eight are dealt four to a team. The player's team bats first.

- At bat: move the bat's reach onto where the ball will cross and swing as it arrives. Early pulls the ball to
  left, late pushes it to right; hitting a little under the ball lifts it, over it beats it into the ground. A
  ring shows where the pitch is heading, and it bends late.
- On the mound: pick one of three pitches, point at a spot, press, and press again as the ring closes. A good
  release puts the ball on the spot; a poor one misses, and a very poor one hangs over the middle.
- A ball in play is shown from above. Fielding, throws and base running are automatic: nobody steals, bunts or
  makes an error. The home team does not bat in the last inning when ahead, a walk-off ends the game, and a tie
  after three innings is a draw.

On a computer it is played with the mouse (or ← → ↑ ↓ and Space; 1 2 3 pick a pitch); a touch screen gets a virtual
stick and one button, or a finger on the picture. The rules are in `public/games/baseball.js`, with no drawing, so
the tests play whole games. The teams, the rules, the pictures and the music are this game's own.

## Mochi Bottle

Mochi Bottle (もちもちボトル) is a falling-puzzle battle: the player has one glass bottle and the pet another, and
whoever's bottle fills up first loses. The player picks how strong the pet is (easy, normal, hard).

- Little mochi of four flavours (sakura, matcha, kinako, grape; each has its own mark as well as its colour) drop
  in pairs through the bottle's narrow neck into its wide body. Slide a pair left and right, turn it, hurry it
  or drop it: arrow keys, Z to turn the other way and Space to drop; the four buttons under the bottle; or a
  finger on the bottle itself (slide, pull down, flick down, tap to turn). In the neck a pair cannot slide.
- Mochi are soft: when a pair lands, each half falls on by itself. Faint marks show where the halves will rest.
- Four or more of one flavour touching stick together and pop. What rested on them falls, and another four from
  that is a chain, worth more each time. Emptying the bottle is a bonus.
- Popping sends rock-hard mochi (かちかちもち) to the other bottle: one for each 40 points of a pop, so more for
  a chain, and three more for an empty bottle. They wait over the bottle and fall in, six at most at once, when
  its next pair lands without a pop; a pop of one's own first cancels the ones waiting. A hard mochi has no
  flavour, and goes only when something pops right beside it.
- The pairs fall faster every eight pairs. A bottle is lost when a mochi is left stuck in its neck.

The pet plays its bottle through the same moves a player has (`choose` and `steer` in `games/bottle.js`): it looks
at every place its pair could go and takes the best, slipping more often on an easier level; on hard it also looks
a pair ahead and drops at once. Both bottles get the same pairs. The server checks a result (`validatePlay`): the
level, who won, and a score that the mochi popped could have earned. Winning is worth more happiness on a harder
level. The game, its pieces and its music are this game's own.

## Link the Rails

Link the Rails (レールつなぎ) is a puzzle with a toy train set: wooden rails lie on the rug, turned the wrong way, and
a tap turns one a quarter. Join the tunnel to the station by any track and the train runs the whole way while the
pet lies down low to watch. It cannot be lost.

- Three levels (easy 4×4, hard 5×5, super hard 5×6 with bridges, where the track crosses itself). Every puzzle is
  made from a seed and can be solved; spare rails that lead nowhere fill the other squares.
- After a while without a turn, one rail that is out of place rocks, as a hint.
- Touch or mouse on the rug; on a keyboard the arrow keys move and Space or Enter turns.

The rules are in `public/games/rail.js`, with no drawing, so the tests make and solve hundreds of puzzles. It came
out with the episode about watching trains (`public/shows/train-watching.js`), whose toy rails these are.

## Shiwayose

しわよせ (Shiwayose) is a horror sound novel in Japanese and English with ten endings, read with the pet beside you. The
novel has its own repository (tenkoro614/noveality) and is bundled here untouched, as a page of its own, in
`public/games/shiwayose/`: change it there, then run `node scripts/sync-shiwayose.mjs`, which copies it.

- `public/games/shiwayose.js` shows it over the whole screen. It opens in the pet's bright room with a music box; then the
  light fails, the colour drains out, a voice recommends the story, and the dark tears open on the novel's cover. A tap
  skips this, and with reduced motion it is not shown.
- The pet sits in a bar above the novel and says how each scene feels. An ending is the result of the game, and becomes a
  memory like any other; the novel keeps its own bookmark in the browser, so it can be closed halfway.
- It is a little scary, for older children and grown-ups, and its cover says so before it starts.

Its story text and name are not under the MIT License (`ASSETS-LICENSE.md`). It came out with the episode `horror-live`, in
which Sunflower Mochi streams it.

## Games as memories

Every game played is kept with its day, and the pet remembers it. A moment after a game ends the pet writes a line
about it for its diary: how it felt, in the first person and in the voice of its age and form ("ぼく、ほっぺが
ぷくーって ふくれた。まけちゃった…ぷんぷん。", "I rolled into a little ball and sulked for a while."). Under it
sit the facts: which game, the level, who won and by how much, who played whom.

- **Diary → Memories** lists the games among the photos, newest first: the pet's note, then the facts. The buttons
  on top show everything, only the photos, or only the games.
- Each day in the diary lists what was played that day, with the pet's note for each.
- When the pet talks or writes its diary, the AI is given the latest six games from earlier days (what happened
  and what the pet wrote then) and a record of every game so far (who beat whom, the best 2048 tile, the best Star
  Catch score), so the pet can answer "who won at baseball yesterday?" or call for a rematch. The games of the day
  itself are still told in full.

The note is one small call to Claude per game (`playSystem` in `server/prompts.mjs`), made after the result is
saved, so the result screen doesn't wait for it (the page holds `GET /api/wait` open meanwhile, which keeps a host
that pauses between requests at work until the note is saved); the pet is told the result, how that game has gone between the two before, and its
last few notes so it doesn't repeat itself. It writes about at most 20 games a day. Past that, without an API key,
or when the call fails, the game shows a stock line of feeling from `server/plays.mjs` instead, as do games played
before this existed. The facts are always made from the stored result, never by the AI.

## Shows

`public/shows/` holds short animated episodes starring the mochi of the game's world, each one minute, in Japanese and
English. The first three are one series, "Pizza Mochi's World Trip": Pizza Mochi (the mochi from Italy) spends one day
somewhere and films it, playing on fond stereotypes of the place:

| Episode | What happens |
|---|---|
| `japan-company` | "I joined a Japanese company for one day": the packed train, the morning shout, the bowing contest, seven stamps for one pencil, the meeting about the meeting, ho-ren-so, waiting for the boss to go home, the party, the last train. Resigning takes seven stamps too, so the host is suddenly a regular employee |
| `usa-day` | "One day in the USA": "How are you?" with nobody waiting for the answer, a small coffee the size of the host, a twelve-layer burger, the tip screen whose "No tip" button runs away, 100 degrees (Fahrenheit), driving to the shop next door, the arctic supermarket, the big game that is mostly time-outs. The host comes back able to say only "AWESOME!" |
| `uk-day` | "One day in the UK": four seasons before breakfast, a queue nobody knows the reason for, "Sorry" from the one who got bumped (and to a lamp post), tea as the answer to everything, a hurricane that is "a bit breezy", the guard who never moves, chips that are fries, the silent Tube. The host comes back saying "Not bad." in a bowler hat |

Every episode ends the way a manzai double act does, on a punchline rather than a moral: the running jokes come
back, one slap with "なんでやねん！", "もうええわ！", a bow, one last gag, and then the game.

The other mochi have channels of their own, and each is a different kind of video, told its own way: the genre's
habits played completely straight over something silly.

| Episode | Channel (host) | Kind of video |
|---|---|---|
| `mochi-news` | Mochi News 7 (Cuckoo) | Breaking news, with a ticker, a live reporter, an expert and the weather: the office printer is jammed. It is fixed by turning it off and on; then the cyan runs out |
| `monday-quest` | Mochi Quest (Yomogi Mochi) | An old role-playing game: message windows, command menus, HP and Gold. The quest is getting to work on a Monday; the alarm clock is the first monster and "Save? Yes / Yes" the end |
| `wild-sunday` | Mochi Planet (Pyramid, narrating) | A solemn nature documentary, subtitles under a letterboxed picture: the Panda Mochi's Sunday. The hunt (a cake in the fridge), the great migration (three metres to the sofa), its one predator (Monday) |
| `balloon-love` | Balloon Pictures (Balloon) | A sepia silent film told in intertitle cards, with a piano: a balloon in love with a cactus, a villain with a pin, "POP.", and bubble wrap |
| `pinata-trailer` | Piñata Studios (Piñata) | A trailer for an action film, in black cards and booms: "In a world where every party ends the same way, one piñata has had enough." Then he sneezes |
| `peacock-shop` | Peacock Shopping (Peacock) | Late-night TV shopping: THE STONE, an ordinary rock. No charging, no updates, the price slashed twice, only four trillion left |
| `confetti-noir` | Detective Carnival (Carnival) | A black-and-white detective story told in the detective's own weary voice. The only colour is the trail of confetti the culprit left, which leads to his own desk |

Those all run a minute at 150 beats a minute. Eight more are short-video formats, each at its own tempo and length
(`bpm` in `makeShow()`), so the feed does not keep one pulse:

| Episode | Channel (host) | Format | Tempo, length |
|---|---|---|---|
| `rocket-wait` | Rocket Can't Wait (Rocket) | A loop: can Rocket wait ten seconds? He lifts off at 3, the clock hits 0 over an empty pad, and he falls back to the first frame | 180 BPM, 15 s |
| `panda-asmr` | Panda's Quiet Kitchen (Panda) | "Oddly satisfying" ASMR in long, quiet shots: a roll cake, pancakes, a mirror glaze, each eaten just before it is finished. The finale is a clean empty plate | 72 BPM, 45 s |
| `cuckoo-waitforit` | Cuckoo's Fixed Camera (Cuckoo) | "Wait for it": one shot of a clock tower and no cuts. Noon comes, nothing happens, and the cuckoo realises it is the cuckoo | 100 BPM, 30 s |
| `pinata-glowup` | Pinata Glow Up (Piñata) | The transition trend: a new look on the drop, then every bar, then every beat. Look 5/5 is covered in candy | 128 BPM, 24 s |
| `pizza-speedrun` | Pizza Mochi Speedruns (Pizza) | A speedrun of making a pizza, with a split timer and a glitch through the oven door. World record; the pizza is plain dough | 200 BPM, 40 s |
| `peacock-utattemita` | Peacock Sings (Tried It) (Peacock) | 歌ってみた, a cover upload: karaoke lyrics over a flattering illustration, self-harmony in four windows, a high note that cracks the glass. Nobody sings or speaks: the voice is the game's sound effects tuned to the notes | 140 BPM, 45 s |
| `rocket-mindset` | Rocket's Mindset (Rocket) | 意識高い系, the high achiever's 4 AM routine: thin captions, a cold shower, a habit tracker, buzzwords. Everything is done by 6:30; at 7:00, when the day begins, Rocket falls asleep standing | 120 BPM, 40 s |
| `mochi-conspiracy` | Yomogi Truth Files (Yomogi Mochi) | A conspiracy video, entirely invented: does the fridge light really go out? Red string, a redacted report, an anonymous source with panda ears. The camera in the fridge says yes; then Panda opens it for a snack | 90 BPM, 50 s |
| `mochi-buttons` | Yomogi Truth Files (Yomogi Mochi) | File #048, the one that goes too far: does the elevator's close button do anything? 47 presses or none, 4 s either way; a montage of the crosswalk ×200, the thermostat ×999 and a dead remote ×10,000, all SAME; red string over the whole room, the moon is a button and the sun a timer; the source is a cuckoo clock; a DO NOT PRESS button seems to black out everything (it was Panda at the breaker); and the like count goes down | 90 BPM, 66 s |
| `carnival-supermarket` | Carnival's Healthy Haul (Carnival Mochi) | A samba parade through the local supermarket: every food rolls down the aisle on a float with a wildly exaggerated health claim and three judges hold up score cards. Broccoli scores an 11, a carrot gives X-ray eyes (Panda caught with ice cream), natto ties up the jury, candy sends them hyper then asleep, water makes them cry a flood; the manager stops it all, everyone congas out, and the prize goes to a cabbage that never paraded. The sound is a samba school (surdo, tamborim, agogô, cuíca, apito, brass) | 100 BPM, 48 s |
| `balloon-utattemita` | Balloon Sings (Balloon Mochi) | 歌ってみた, pattern 1: the channel's own idol-pop song "Fluffy Flight" on a pink stage, a crowd with penlights calling HEY!, the words lighting up karaoke-style (shared kit: `sing.js`) | 140 BPM, 30 s |
| `rocket-utattemita` | Rocket Sings (Rocket Mochi) | 歌ってみた, pattern 2: the channel's own fast rock song "Rocket Before Dawn" as a lyric video, every word slammed huge onto a black screen; he is asleep by the end | 176 BPM, 25 s |
| `panda-utattemita` | Panda's Enka (Panda Mochi) | 歌ってみた, pattern 3: the channel's own enka "Rain on Bamboo Hill", sung very seriously in front of a gold screen in the rain, the words written downwards, long notes with kobushi | 84 BPM, 46 s |
| `donut-kinkyu` | Donut Mochi's Emergency Video (Donut Mochi) | 「緊急で動画を回しています」: a siren, a red strip, a face too close to the camera. There is a HOLE in his belly and you can see through it. A ball, a paper plane and Cactus Mochi fly through it; Chef Mochi mends it with cream and nobody knows who he is any more; Moonlight Mochi points out that a donut has a hole. Then Toro Mochi's own emergency: a fish on his head. The whole cast is the newer mochi (`scripts/cast.mjs`, `scripts/make-cast.mjs`) | 120 BPM, 31 s |

A show is plain code with no AI and nothing left to chance:

- `public/shows/stage.js` is the drawing kit (Canvas 2D on a 540 × 960 stage: mochi sprites with squash and stretch and
  things to wear, captions, speech bubbles, a timeline that puts scenes on a beat).
- `public/shows/trip.js` is what the episodes share: the World Trip's opening and manzai stage, the last card, the
  band, and `makeShow()`, which turns an episode's words, scenes, music and noises into a show (with its own host,
  and anything drawn over every scene: a film's bars and grain, a news ticker). A new episode is one file that
  calls it, and an entry in `public/shows/feed.js`; the tests then check it like the others
  (`SHOW=<id> node --test tests/show.test.mjs` before it is in the feed).
- An episode exports `show`: `duration`, `scenes`, the `images` it needs (the fighters' sprites in `public/fighters/`),
  `draw(pen, seconds, lang)`, which draws any moment from its time alone, and `soundtrack(lang, rate)`, which
  renders the music, noises and hummed voices with the game's own synth (`public/sound.js`).
- `public/shows/preview.html` plays it in a page with sound (click to play, arrow keys to step).

```bash
node scripts/make-show-video.mjs japan-company ja        # → marketing/assets/show-japan-company-ja.mp4 (1080×1920)
node scripts/make-show-video.mjs japan-company en
node scripts/make-show-video.mjs usa-day ja              # and uk-day; each in ja and en
node scripts/make-show-video.mjs japan-company ja still 12.5 frame.jpg   # one frame
node scripts/make-show-video.mjs japan-company ja sheet sheet.jpg        # three frames of every scene on one sheet
node scripts/make-study-promo.mjs ja                     # → marketing/assets/study-promo-ja.mp4: the Study tab promotion (public/shows/study-promo.js)
node scripts/make-study-video.mjs matcha-history ja      # → marketing/assets/study-matcha-history-ja.mp4: one lesson as its own video (public/shows/study-video.js)
```

The movie is framed for TikTok and YouTube Shorts: the whole stage sits in the part of the picture every phone shows
(a centered column 800 px wide, above y = 1500) over a blurred copy of itself. `FRAME=full` in front of the command
fills the picture with the stage instead.

The script draws every frame in headless Google Chrome and joins them with the sound in ffmpeg (both must be
installed; `CHROME_PATH` points at another Chrome), so a run always gives the same movie. To watch it live, start the
game and open `/shows/preview.html?show=japan-company&lang=ja`.

## Mochi TV

The episodes also play inside the game. The **みる / Watch** button has the pet take out its phone (`public/watch.js`):
a short-video app of the mochi world, with the episode on its screen, a like button, comments, a share button
(`/?show=uk-day` opens the phone on that episode) and a swipe up or down to the next or previous episode. The phone
plays an episode from its code, not from the rendered movie: about 900 KB for all eighteen instead of 17 MB each, in
whichever language the game is in. Each episode shows whose channel it is. The phone stops an episode before its last
card (the one that advertises the game: `show.feature` is where the episode itself ends), and plays them in a new
shuffled order every time it comes out, never two from the same channel in a row (`playlist()` in `feed.js`).

What is new, and how popular. A game or an episode wears a **NEW** mark for three days from the day it came out
(`released` in `feed.js`, `GAME_RELEASED` in `public/news.js`), on the Play or Watch button and on its own card or
under the video, until the player has tried it: played the game once, or watched half of the episode. Every game card
and every video also says how many times it has been played by all players together. `server/tally.mjs` keeps only
those totals (`<data>/tally.json`), never who; a game counts when its result comes back, an episode when half of it
has played. A new game needs its line in `GAME_RELEASED` (a test checks every game has one).

- **The pet watches along.** At set seconds of each episode it says what it thinks in a bubble beside the phone and
  makes a face (`reactions` in `public/shows/feed.js`, which holds everything around the episodes: titles, the
  facts of each episode, comments and stock lines).
- **Mood.** Watching half of an episode counts as watching it and lifts the pet's mood by 12, up to 24 in one hour
  (`RULES.watch`); past that the pet says it has seen plenty.
- **Memory.** The first time the pet sees an episode it becomes a memory (Diary → Memories → Videos): a line of how
  it felt, written by the pet in the first person like the notes about games. Seeing it again adds no second memory,
  only counts up. The diary of that night and later chats know which episodes it has seen.
- **Likes and comments are shared by all players** and kept on the server (`server/shows.mjs`,
  `<data>/shows/<episode>.json`). Under each episode are comments by the mochi of the world and one by each player's
  pet, posted when it first watches. A comment shows the pet's form name, a four-letter tag and a small picture of
  it: never the name the player gave it, nor anything else of the player. The AI writes that comment from the
  episode's facts and the pet's kind alone (its private memory is a separate request), and the server checks the
  result again (short, both languages, no links, addresses or numbers), falling back to a stock line. Guests' pets
  watch, like and read but do not comment. A new pet replaces the old one's comments.
- **Reports.** Any player can report another pet's comment; it is hidden from everybody at once. To look them over:
  `node scripts/moderate-comments.mjs [data-dir]` lists every comment, `... restore <id>` shows one again and
  `... delete <id>` removes it (restart the server afterwards).
- The store is one file per episode held in memory, which fits the single server instance `deploy.sh` runs. More
  instances would need a database.

## もちグラム

The cast's photo app (`public/sns.js`), next to しんか on the home screen: a feed of square pictures with captions,
hashtags, hearts and comments, in which the forty predefined mochi show off to each other. It is the one part of
the game that is not peaceful, on purpose. A post is a sparkling life whether or not it is true (Toro Mochi's "top
shelf" lunch has a half-price sticker on it and the clock says 20:03), or a hint at somebody special that turns out
innocent (the second cup was for the wind); the comments are where it comes apart: the rival's compliment with a
hook in it, the one who was there, the one who counts. They are vain, envious and petty with each other as equals,
the joke is on the one showing off, and nobody is mocked for what they cannot help.

- `public/sns/posts.js` holds every post (its header comment is the specification): who posted it and when, the
  caption, the hashtags, `about` (what the picture shows and what is really going on), the comments with their
  replies, and `remark`: what the pet feels as it looks, which it says from the corner of the screen once the post
  has been in view for a moment. Each of the forty has a handle in `ACCOUNTS`. The app opened with 30 posts by 30
  different mochi; the other ten are in the comments.
- `public/sns/pictures.js` draws each post's picture on a square with the kit of the shows (`public/shows/stage.js`),
  from the cast's own sprites and the map's spots; nothing is generated. `/sns/preview.html` shows them all
  (`?lang=en`, `?only=<post id>`).
- A post appears on its `released` day (UTC, as Mochi TV does). The icon's number is the posts that came out since
  the app was last opened (`POST /api/sns/read`), and a heart is kept in the save (`POST /api/sns/like`):
  `state.sns = { read, liked }`.
- New posts are a content type of the content-creation skill (`.claude/skills/content-creation`), usually one or
  two with each scene; whatever a post newly shows about a character goes into `public/cast.js`.

## みんな

The forty predefined mochi are the same in every app, so they have an app of their own (`public/everyone.js`), open
even while the pet is asleep or out. All its words about them come from `public/cast.js`.

- Everybody is seen from the player's pet, in three layers (`public/everyone/chart.js`, all the words in `CIRCLES`),
  a card each with everything on it in view:
  1. the pet and each of the two beside it, face to face: what each says, and what each thinks;
  2. the ten who know one of the three directly: how, and a rumour that is mostly true;
  3. the other 28, who have only seen the pet with one of the two from far away: how they misunderstood it, and what it
     really was.
- What the characters are to each other is not shown to players: `BONDS` is for whoever writes the cast.
- The main character is the player's own pet (`PET`), with the name and the look it has now. The white mochi is only
  ever the player's: the character that used to look and be called like it is よもぎもち (Yomogi Mochi, id `mochi`; its
  pictures are made by `scripts/make-yomogi.mjs` from `scripts/white-mochi/`). In a chat the pet knows its friends
  (`FRIENDS` in `server/prompts.mjs`), and says no more of what it feels than it shows them.
- A tap on a face opens its page: its picture, its catchphrase (`catch`), who it is (`brief`) and its card.
- A face in another app opens the same page over that app (`castLink`): who posts and comments in もちグラム, who sells
  and reviews in フリマ, who reviews and lives in マップ, and the cast's comments under どうが (the video waits).

## License

The source code is under the MIT License (see `LICENSE`). The artwork, sample photos, marketing material, and the
names "Charatchi" (キャラっち) are not: they stay with the author and need permission to reuse (see `ASSETS-LICENSE.md`).
The bundled 2048 in `public/games/2048/` is © Gabriele Cirulli, MIT License; its Clear Sans fonts are © Intel, Apache License 2.0.
