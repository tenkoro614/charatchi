# Charatchi (キャラっち) marketing plan (zero ad spend)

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
| `tiktok-teaser-ja.mp4`, `tiktok-teaser-en.mp4` | 21 s vertical video of a real round of the cat-teaser game (ねこじゃらし) on its super-hard level, ending with the pet's catch, recorded from the game by `node scripts/make-teaser-video.mjs [ja\|en]` (the player is a script). Posted 2026-11-30 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/uQHB3j5Vmy8), [en](https://youtube.com/shorts/VdvagAYcwKA)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7714224871605079310), [en](https://www.tiktok.com/@amiai614/video/7714224984125705502)) |
| `tiktok-fight-ja.mp4`, `tiktok-fight-en.mp4` | About 40 s vertical video of もちもちファイト at double speed: the fighter select on the world map, the flight to the pet's country, a close first round, then the third, deciding round of another match (1-1) and its result. Recorded from the game in its attract mode (evenly matched pilots play both sides; only close rounds are kept) by `node scripts/make-fight-video.mjs [ja\|en]`. Posted 2026-12-01 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/C-CHeXguOAo), [en](https://youtube.com/shorts/koLKAQkNv0Q)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7714499116017011981), [en](https://www.tiktok.com/@amiai614/video/7714499319402990861)) |
| `tiktok-layers-ja.mp4`, `tiktok-layers-en.mp4` | 25 s vertical video with no captions: the real home screen full screen, then the picture pulls back through worlds of different moods and styles, each with its own camera move: an eerie dark bedroom (the game is on a hooded someone's phone), a loud comic (the bedroom is on television and three monsters on a sofa laugh at it), a cute pink room of round kittens (the comic is on a tablet one of them pats; a paw wipes the picture), an 8-bit video game (the cats' room is on an arcade cabinet, watched by a pixel hero and two slimes; the picture breaks into big squares), then a pop into Mochi's bright room: it was all on Mochi's phone. Mochi turns round, eats every world as a photo, and evolves (cat ears and tail, the comic's propeller hat, a night-sky cape, an 8-bit heart). End card: "It ate every world and evolved! What will you feed it?". Only the home screen is recorded from the game; the rest is drawn. Made by `node scripts/make-layers-video.mjs [ja\|en]`. Posted 2026-12-02 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/xuTCF-zmZBg), [en](https://youtube.com/shorts/Rbx1zfBOWus)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7714981883225935117), [en](https://www.tiktok.com/@amiai614/video/7714981688635313422)) |
| `tiktok-race-ja.mp4`, `tiktok-race-en.mp4` | About 34 s vertical video of もちもちレース (a race on flying cushions): the rider and course select, the count and the first bends of one race, then the last bends of the final lap of another on the night course, with the player and the pet finishing first and second a few lengths apart, and its result. Recorded from the game in its attract mode (evenly matched pilots ride both cushions; only a close finish with the pet in the picture is kept, so a run can take several minutes) by `node scripts/make-race-video.mjs [ja\|en]`. In stock, not posted (made 2026-12-03). |
| `fight-photos/*.jpg` | The seven photos the country fighters grew from (peacock, pizza, carnival, panda, cuckoo clock, piñata, pyramids), drawn by `scripts/generate-fight-art.mjs`. |
| `youtube-banner-2560x1440.png` | YouTube channel banner: name, tagline, address, and the first Mochi among four evolved pets inside the middle 1546×423 that every device shows, with two more evolved pets out in the room for computers and TVs. Built by `node scripts/make-youtube-banner.mjs`. On the Amiai channel since 2026-11-30. |
| `evolved/*.png` | Six real evolved pets, each from one sample photo (dinosaur bones, cotton candy, capybara onsen, tin robot, rocket launch, disco ball), grown with `scripts/grow-marketing-pet.mjs`. Reusable in any marketing picture. |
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
- Where the clickable link lives (checked 2026-12-03):
  - YouTube: links in Shorts descriptions and comments are never clickable. The channel link
    `https://charatchi.web.app/?ref=youtube` ("Play Charatchi / キャラっちで遊ぶ") shows under the channel name, one tap
    from any Short.
  - TikTok: caption links are never clickable, and the bio's website field needs 1,000 followers. The free "Switch to
    Business Account" is gone from both the app and the web; the only business option left is verification with a
    Japanese Corporate Number (法人番号), which an individual doesn't have. The bio says "Play free ▶
    charatchi.web.app" as text until 1,000 followers.
  - itch: the game page and the devlog post both open with "▶ Play in your browser / ブラウザで遊ぶ" linking
    `https://charatchi.web.app/?ref=itch`.
- Players = save folders in the storage bucket. Day-2 retention = saves with a second day in them.
- AI errors arrive by email (alert already set up).

## Loop

1. Post on one channel.
2. After 48 hours: visits by `ref`, new players, players with a second day, AI spend.
3. Keep the message that worked, change one thing (image, first line, or time of day), move to the next channel.
