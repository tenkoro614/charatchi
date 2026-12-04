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
asset pack if you ever need to.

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

No service account or Admin SDK is needed: the browser signs in with Firebase, sends the ID token once, and the server
checks it against Google's public keys and issues its own HttpOnly session cookie (`SESSION_SECRET`, or a random
secret saved in `data/.session-secret`). The Firebase web config is public by design; keep `.env` out of git.

## Hosting for other people

- `HOST=0.0.0.0` (the loopback `Host` check turns off automatically) behind an HTTPS reverse proxy that sets
  `X-Forwarded-Proto: https` (and `X-Forwarded-Host` if it rewrites `Host`).
- Every pet lives in the time zone of the browser that created it (22:00 bedtime, 07:00 wake-up). Saves from before
  time zones existed, and browsers that report no zone, use the server's zone (`TZ`).
- Consider `CHARATCHI_TURBO=off` so players can't skip time, and `ALLOWED_EMAILS` to limit who can use your API keys.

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
  folder (`.push-keys.json`). They are sent from the same scheduled tick, so "hungry" and "bored" can arrive up to
  half an hour late.

## Layout

```
server/   index (entry) · app (HTTP, routes, per-player games) · rules · clock · sim · context · prompts
          llm (Claude) · fal (GPT Image) · images (sharp) · jobs (diary → evolution) · store · auth · errors
          notify (what to tell an absent player, and when) · push (Web Push: VAPID + encryption, node:crypto only)
public/   index.html + styles.css (verbatim from the kit) · app.js · api.js · i18n.js · character.js · fx.js · sound.js (retro sound effects, the pet's babbling voice, and the mini-games' music, all synthesized; switch in settings)
          login.js (Firebase, loaded only when login is on) · games/acchimuite.js · games/starcatch.js
          games/nekojarashi.js (the cat-teaser game) · games/teaser.js (its rules, with no drawing, so tests can play it)
          games/mochifight.js (the fighting game: screen, keyboard, touch pad) · games/fight.js (its rules, the ten fighters and
          the pet's play, with no drawing) · fighters/ (each fighter's five pictures and home stage, and fighters.json)
          games/mochirace.js (the racing game: screen, keyboard, touch pad) · games/race.js (its rules, the three courses and
          the pet's riding, with no drawing)
          push.js (the notifications switch) · sw.js (service worker: shows notifications, caches nothing)
tests/    sim, images, server (API with fake Claude/fal, login isolation)
scripts/  import-assets.mjs · generate-samples.mjs · make-*.mjs (marketing images and videos)
          generate-fight-art.mjs (country photos and stages) · make-fighters.mjs (fighter pictures from grown pets)
          make-rider-backs.mjs (the riders' back views for the race, from those pictures)
```

## Notifications

Settings has a notifications switch (off until the player turns it on, per browser). The pet then calls a player
who does not have the page open:

- when it has **evolved** (in the morning, one notice for the new form and its diary),
- when it has **written its diary** on a day without an evolution (that night),
- when it gets **hungry** or **bored** (a meter under 30; once per dip, never while it sleeps).

Nothing is sent while the page is open on any of the player's devices. On iPhone and iPad the page must first be
added to the Home Screen and opened from there. `CHARATCHI_PUSH=off` removes the feature; `VAPID_PUBLIC_KEY`,
`VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` replace the keys the server makes for itself.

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

## License

The source code is under the MIT License (see `LICENSE`). The artwork, sample photos, marketing material, and the
names "Charatchi" (キャラっち) are not: they stay with the author and need permission to reuse (see `ASSETS-LICENSE.md`).
The bundled 2048 in `public/games/2048/` is © Gabriele Cirulli, MIT License; its Clear Sans fonts are © Intel, Apache License 2.0.
