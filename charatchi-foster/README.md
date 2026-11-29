# キャラっち (Charatchi)

A web virtual pet built from the replication kit (`SPEC.md`): a small mochi creature that eats your photos as
"memories", plays two mini-games, writes a diary every night at 22:00, and evolves overnight into a newly drawn form
that is revealed at 07:00.

## Quick start

```bash
cd charatchi-foster
npm install
cp .env.example .env      # add keys (optional: the game runs without them)
npm start                 # http://127.0.0.1:4321
npm test
```

Node.js 22.9 or newer. The artwork (`public/assets/`) and sample photos (`public/samples/`) are committed, so there is
nothing else to import. `npm run assets` re-imports them from `../charatchi-replication-kit.zip` or the original asset
pack if you ever need to.

## AI providers

| What | Provider | Setting |
|---|---|---|
| Tasting photos, chat, diary + evolution plan | **Claude Haiku 5.5** (`claude-haiku-5-5`) through the Anthropic API | `ANTHROPIC_API_KEY` (model override: `ANTHROPIC_MODEL`) |
| Drawing evolved forms (3×3 sprite sheet) | **OpenAI GPT Image** on fal.ai (`openai/gpt-image-2.6/flare/edit`) | `FAL_KEY` |

This replaces the spec's Gemini calls with Claude; the prompts, JSON shapes, and limits are the same, and Claude's
structured outputs guarantee the JSON. Image generation is unchanged from the spec. Without `ANTHROPIC_API_KEY`,
feeding and chat show a localized "key not set" message; without `FAL_KEY` the diary is still written and the evolution
shows a retry button.

## Google login (optional)

Without Firebase settings the game is single-player on this computer, exactly like the spec. With them, players sign in
with Google and every account gets its own pet, memories, diaries, and forms (`data/users/<hashed uid>/`).

1. In the [Firebase console](https://console.firebase.google.com), with the Google account you want to own it, choose
   **Add project** (for example `charatchi`). Google Analytics is not needed.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**, pick a support email, **Save**.
3. **Project settings → General → Your apps → Web (`</>`)**, register an app (no Hosting needed) and copy `apiKey`,
   `authDomain`, `projectId`, and `appId` from the config it shows.
4. **Authentication → Settings → Authorized domains**: `localhost` is there already; add the domain you host the game
   on, if any.
5. Put the values in `.env`:

   ```bash
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_API_KEY=AIza...
   FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   FIREBASE_APP_ID=1:1234:web:abcd
   # optional: only these Google accounts may play (keeps AI costs in check)
   ALLOWED_EMAILS=you@gmail.com,friend@gmail.com
   ```

No service account or Admin SDK is needed: the browser signs in with Firebase, sends the ID token once, and the server
checks it against Google's public keys and issues its own HttpOnly session cookie (`SESSION_SECRET`, or a random
secret saved in `data/.session-secret`). The Firebase web config is public by design; keep `.env` out of git.

## Hosting for other people

- `HOST=0.0.0.0` (the loopback `Host` check turns off automatically) behind an HTTPS reverse proxy that sets
  `X-Forwarded-Proto: https`.
- The game clock uses the server's local time zone (22:00 bedtime, 07:00 wake-up). Set `TZ=Asia/Tokyo` (or yours).
- Consider `CHARATCHI_TURBO=off` so players can't skip time, and `ALLOWED_EMAILS` to limit who can use your API keys.

## Layout

```
server/   index (entry) · app (HTTP, routes, per-player games) · rules · clock · sim · context · prompts
          llm (Claude) · fal (GPT Image) · images (sharp) · jobs (diary → evolution) · store · auth · errors
public/   index.html + styles.css (verbatim from the kit) · app.js · api.js · i18n.js · character.js · fx.js
          login.js (Firebase, loaded only when login is on) · games/acchimuite.js · games/starcatch.js
tests/    sim, images, server (API with fake Claude/fal, login isolation)
scripts/  import-assets.mjs · generate-samples.mjs
```
