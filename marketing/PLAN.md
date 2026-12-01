# キャラっち marketing plan (zero ad spend)

Goal: get the first 50–100 real players and learn which channel and message brings people who come back on day 2.

## The catch: marketing is free, players are not

Every player who chats, feeds a photo, or evolves spends Anthropic and fal credits. Sign-in is open and turbo mode
lets anyone evolve once a minute. Before posting anywhere, decide one of:

1. Set hard monthly spending limits in the Anthropic and fal dashboards (recommended), or
2. Turn turbo off for the public site, or
3. Accept the spend.

## Assets (in `marketing/assets/`)

| File | Use |
|---|---|
| `share-1200x630.png` (also served at `/share.png`) | Link preview on X, Slack, LINE, Discord; Product Hunt gallery |
| `evolution-1200x675.png` | Lead image for every post |
| `evolution-2-1200x675.png` | Same idea with a second pet (takoyaki → dinosaur → rocket) |
| `tiktok-evolution-ja.mp4`, `tiktok-evolution-en.mp4` | 22 s vertical "guess the evolution" video with retro sound (sushi → torii → rocket). Posted 2026-11-29 on TikTok (@amiai614) and YouTube Shorts (Amiai channel) |
| `tiktok-2048-ja.mp4`, `tiktok-2048-en.mp4` | 23 s vertical video of a real round of "2048 with Mochi" (taking turns, Mochi pushing the tiles), recorded from the game by `node scripts/make-2048-video.mjs [ja\|en]`. Posted 2026-11-30 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/xrpH9OSLDFk), [en](https://youtube.com/shorts/dahxXJ2SIKs)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7714130058247556366), [en](https://www.tiktok.com/@amiai614/video/7714130324015435022)) |
| `tiktok-diary-ja.mp4`, `tiktok-diary-en.mp4` | 37–44 s vertical video: a notification that the pet wrote its diary, reading the diary, then talking with the pet the next morning. The diary and replies are the pet's real ones (each run writes new ones); only the opening notification is drawn. Made by `node --env-file-if-exists=.env scripts/make-diary-video.mjs [ja\|en]`. In stock, not posted (made 2026-11-30). |
| `tiktok-teaser-ja.mp4`, `tiktok-teaser-en.mp4` | 21 s vertical video of a real round of the cat-teaser game (ねこじゃらし) on its super-hard level, ending with the pet's catch, recorded from the game by `node scripts/make-teaser-video.mjs [ja\|en]` (the player is a script). In stock, not posted (made 2026-11-30). |
| `home-awake-ja.png` | Second image: what the game looks like |
| `home-asleep-ja.png` | "It sleeps at 22:00 and evolves overnight" screenshot |

`evolution-1200x675.png` (and `evolution-2-1200x675.png`, a second pet) is the lead image: one pet fed nothing but odd sample photos for three days, and what it became each morning
(`node scripts/make-evolution-image.mjs <player folder> m1:1 m5:2 m10:3`).

## Channels, in order

| # | Channel | Why | Post |
|---|---|---|---|
| 1 | X, Japanese | Home audience; cute + AI + たまごっち-style nostalgia travels well | `posts.md` A |
| 2 | X, English | Indie-game and AI-art crowd | `posts.md` B |
| 3 | Zenn or note article (Japanese) | "How I built it" with Claude + image generation; long-lived search traffic | outline in `posts.md` C |
| 4 | Hacker News "Show HN" | One shot; best on a weekday morning US time | `posts.md` D |
| 5 | Reddit r/WebGames, r/SideProject | Read each subreddit's self-promotion rule first | `posts.md` E |
| 6 | Product Hunt | Last, once the evolution before/after exists | — |

One channel every day or two, not all at once, so results can be told apart.

## Measuring (free)

- Every link carries `?ref=<channel>` (for example `https://charatchi.web.app/?ref=x-ja`). Cloud Run's request log
  records it, so visits per channel can be counted with a log query.
- Players = save folders in the storage bucket. Day-2 retention = saves with a second day in them.
- AI errors arrive by email (alert already set up).

## Loop

1. Post on one channel.
2. After 48 hours: visits by `ref`, new players, players with a second day, AI spend.
3. Keep the message that worked, change one thing (image, first line, or time of day), move to the next channel.
