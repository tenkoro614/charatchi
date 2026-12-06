# Charatchi (キャラっち) marketing plan (zero ad spend)

Goal: get the first 50–100 real players and learn which channel and message brings people who come back on day 2.

## The catch: marketing is free, players are not

Every player who chats, feeds a photo, or evolves spends Anthropic and fal credits. Since 2026-12-05 nobody has to
sign in: a visitor starts as a guest, and a guest's first photo makes the pet evolve within a minute (one plan and
one image). Guests are capped (500 new guests a day, 20 a day per address, 40 chats a day each; `GUEST_DAILY_LIMIT`
changes the first, `CHARATCHI_GUEST=off` brings the sign-in wall back). Turbo mode lets anyone evolve once a minute.
Before posting anywhere, decide one of:

1. Set hard monthly spending limits in the Anthropic and fal dashboards (recommended), or
2. Turn turbo off for the public site, or
3. Accept the spend.

## Assets (in `marketing/assets/`)

| File | Use |
|---|---|
| `share-1200x630.png` (also served at `/share.png`) | Link preview on X, Slack, LINE, Discord; Product Hunt gallery |
| `evolution-1200x675.png` | Lead image for every post |
| `evolution-2-1200x675.png` | Same idea with a second pet (takoyaki → dinosaur → rocket) |
| `tiktok-evolution-ja.mp4`, `tiktok-evolution-en.mp4` | 25 s vertical "guess the evolution" video for viewers abroad: "I fed my pet only Japanese icons for 3 days", a maneki-neko → a daruma → Mt. Fuji over a lake (photos made with fal), each with a one-line culture note (`notes.json`), a yo-scale festival tune with taiko, and a red hanko-style "EVOLVED!" stamp on each reveal. The pet (Maneki Mochi → Maneki Daruma Mochi → Sakura Fuji Mochi) is kept in `marketing/pets/evolution-2026-12-04/`; made by `node scripts/make-tiktok-video.mjs marketing/pets/evolution-2026-12-04 ja\|en`. Everything that matters sits in a centered column 800 px wide and above y = 1500. Posted on TikTok 2026-12-04 (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715703102468312333), [en](https://www.tiktok.com/@amiai614/video/7715703296987630861)) and 2026-12-05 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/-gJfCxjxPdw), [en](https://youtube.com/shorts/Ccv5CAu7Srw)). Earlier versions (sushi → torii → rocket from 2026-11-29, its phone fix, and a first cut whose day-3 photo looked like Kiyomizu-dera) were deleted 2026-12-05 |
| `tiktok-2048-ja.mp4`, `tiktok-2048-en.mp4` | 23 s vertical video of a real round of "2048 with Mochi" (taking turns, Mochi pushing the tiles), recorded from the game by `node scripts/make-2048-video.mjs [ja\|en]`. The phone screen is cut below the board (the arrow buttons and "Stop here" are left out). Everything that matters sits in a centered column 800 px wide and above y = 1500, so phones taller than 9:16 and the apps' buttons and captions cover nothing. Posted 2026-12-04 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/SKifCicvSQk), [en](https://youtube.com/shorts/SgGTqipPCQo)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715681873816554766), [en](https://www.tiktok.com/@amiai614/video/7715682048295423245)); the first posts of 2026-11-30, cut at the sides on phones, were deleted 2026-12-05 |
| `tiktok-diary-ja.mp4`, `tiktok-diary-en.mp4` | 37–44 s vertical video: a notification that the pet wrote its diary, reading the diary, then talking with the pet the next morning. The diary and replies are the pet's real ones (each run writes new ones); only the opening notification is drawn. Made by `node --env-file-if-exists=.env scripts/make-diary-video.mjs [ja\|en]`. The phone screen is cut above the Feed/Play/Diary buttons, and everything that matters sits in a centered column 800 px wide and above y = 1500. Made 2026-11-30, remade 2026-12-04 (the English cut re-recorded after the pet's English replies were told never to say "きみ"). Posted 2026-12-04 on TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715723840378178829), [en](https://www.tiktok.com/@amiai614/video/7715723889950739726)) and 2026-12-05 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/dqMrE2h_zow), [en](https://youtube.com/shorts/ENyx6wXww_U)) |
| `tiktok-teaser-ja.mp4`, `tiktok-teaser-en.mp4` | 21 s vertical video of a real round of the cat-teaser game (ねこじゃらし) on its super-hard level, ending with the pet's catch, recorded from the game by `node scripts/make-teaser-video.mjs [ja\|en]` (the player is a script). The phone screen is cut below the ring. Everything that matters sits in a centered column 800 px wide and above y = 1500, so phones taller than 9:16 and the apps' buttons and captions cover nothing. Posted 2026-12-04 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/nv3bO2Q2gJo), [en](https://youtube.com/shorts/wkJ3JEwYPpU)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715682236036648206), [en](https://www.tiktok.com/@amiai614/video/7715682330731351310)); the first posts of 2026-11-30, cut at the sides on phones, were deleted 2026-12-05 |
| `tiktok-fight-ja.mp4`, `tiktok-fight-en.mp4` | About 40 s vertical video of もちもちファイト at double speed: the fighter select on the world map, the flight to the pet's country, a close first round, then the third, deciding round of another match (1-1) and its result. Recorded from the game in its attract mode (evenly matched pilots play both sides; only close rounds are kept) by `node scripts/make-fight-video.mjs [ja\|en]`. Everything that matters sits in a centered column 800 px wide and above y = 1500, so phones taller than 9:16 and the apps' buttons and captions cover nothing. Posted 2026-12-04 (in ja the pet wins the deciding round, in en the player does) on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/iRMrXtVbVkM), [en](https://youtube.com/shorts/Cj9Ff4b2w6k)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715682437497392398), [en](https://www.tiktok.com/@amiai614/video/7715682560365333773)); the first posts of 2026-12-01, cut at the sides on phones, were deleted 2026-12-05 |
| `tiktok-layers-ja.mp4`, `tiktok-layers-en.mp4` | 26 s vertical video with no captions, remade 2026-12-04: the real home screen, then ten pull-backs in a row, each about a fifth faster than the last, every one a zoom-out into a new world: an eerie dark bedroom (a hooded someone's phone), a loud comic (on television, three monsters on a sofa laugh), a pink room of round kittens (on a tablet), a cinema, under the sea (an octopus holds it), an 8-bit arcade cabinet, a museum painting, a space-station monitor, a snow globe, and last Mochi's bright room: it was all on Mochi's phone. Mochi eats all ten worlds as photos, one every 0.2 s, and evolves with a trait from eight of them (night-sky cape, cat ears and tail, propeller hat, 3D glasses, a fish friend, an 8-bit heart, a planet's ring, a striped scarf). End card: "It ate 10 worlds and evolved! What will you feed it?". Only the home screen is recorded from the game; the rest is drawn. Every text and character sits in a centered column 800 px wide and above y = 1500. Made by `node scripts/make-layers-video.mjs [ja\|en]` (run the two one after the other). Posted on TikTok 2026-12-04 (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715695426237648141), [en](https://www.tiktok.com/@amiai614/video/7715695539655822605)) and 2026-12-05 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/_G8imzLX5kk), [en](https://youtube.com/shorts/I-PyWqoVbcg)). The earlier five-world version (2026-12-02, and its phone fix) was deleted 2026-12-05 |
| `tiktok-race-ja.mp4`, `tiktok-race-en.mp4` | About 34 s vertical video of もちもちレース (a race on flying cushions): the rider and course select, the count and the first bends of one race, then the last bends of the final lap of another on the night course, with the player and the pet finishing first and second a few lengths apart, and its result. Recorded from the game in its attract mode (evenly matched pilots ride both cushions; only a close finish with the pet in the picture is kept, so a run can take several minutes) by `node scripts/make-race-video.mjs [ja\|en]`. All of it sits in a centered column 800 px wide and above y = 1500, so phones taller than 9:16 (which cut the sides) and the apps' buttons and captions cover nothing. Posted 2026-12-04 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/dPlH9_7qN38), [en](https://youtube.com/shorts/PLaH8kysBQU)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715656168080739597), [en](https://www.tiktok.com/@amiai614/video/7715659212117789966)); the first posts of the same day, cut at the sides on phones, were deleted 2026-12-05. There is also an itch.io devlog ([Mochi Race: race your pet on flying cushions](https://amiai.itch.io/charatchi/devlog/1831258/mochi-race-race-your-pet-on-flying-cushions)) |
| `tiktok-onboarding-ja.mp4`, `tiktok-onboarding-en.mp4` | 48–53 s vertical video of a new player's first minute, with no sign-in: tap the sleeping pet to wake it and name it, the pet itself asks to be patted and fed, it eats one photo (a rubber duck) and says what it tasted like, and about a minute later it evolves. Captions: "Tap the sleeping pet…", "It tells you what it wants", "It eats your photos", "One minute later… it evolved!"; end card "No sign-up. Play right now!". Recorded from the real game as a guest (the pet's lines and its evolved form are real ones, so each run differs; the wait for the evolution is cut) by `node --env-file-if-exists=.env scripts/make-onboarding-video.mjs [ja\|en]`, which needs both API keys. Each scene shows a 696 px window of the phone screen at full column width, and everything that matters sits in a centered column 800 px wide and above y = 1500. Posted 2026-12-05 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/bEpqINAdHhM), [en](https://youtube.com/shorts/gukKaXplMNY)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715924569806081294), [en](https://www.tiktok.com/@amiai614/video/7715924668993113357)). Stills for reference are in `marketing/onboarding/` |
| `tiktok-baseball-ja.mp4`, `tiktok-baseball-en.mp4` | 32–33 s vertical video of Mochi Baseball, the three-inning game against the pet's team: the team select, the two line-ups, a run-scoring hit, a home run, a strikeout thrown by the player, and the final line score. Captions: "Baseball with my pet!", "Ten mochi · three innings", "My team v my pet's team!", "Line it up… and swing!", "Going, going… home run!", "You pitch too. Strikeout!", "Can you beat your pet's team?"; the line "Bat, pitch, three innings!" stays under the picture; end card "Can you beat your pet? Come and try!". Recorded from the real game by `node scripts/make-baseball-video.mjs [ja\|en] [seed]` with no API keys: a scripted hand plays a whole game through the game's own controls (so each run is a different game; it replays until one has a home run and a strikeout and is not a blowout), and the best moments are cut out. Set `RECORDING=<folder>` to keep the recorded game and redraw from it without playing again. Each scene shows the phone screen at full column width, and everything that matters sits in a centered column 800 px wide and above y = 1500. Posted 2026-12-05 on YouTube Shorts (Amiai channel: [ja](https://youtube.com/shorts/iHZ_VoBV9AU), [en](https://youtube.com/shorts/v0o6Sp6fmMg)) and TikTok (@amiai614: [ja](https://www.tiktok.com/@amiai614/video/7715965258480897294), [en](https://www.tiktok.com/@amiai614/video/7715964152413555982)). Stills for reference are in `marketing/baseball/` |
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
