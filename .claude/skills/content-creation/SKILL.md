---
name: content-creation
description: Plan and build a connected set of new キャラっち (Charatchi) content from one input of the user's — a memory, a theme, a feeling, a thing kids do ("train watching", "that big field we can never find again", "cassette games"). One scene told across Mochi TV, the map, Study, the フリマ, もちグラム (Mochigram, the cast's photo app) and sometimes a game, proposed first and built as one set. Use this whenever the user asks to add content, make a new episode, video, spot, lesson, badge, game or もちグラム post (Mochigram, "SNS post", "add posts", comments under a post), gives a topic and says "make a plan" / "プラン作って" / "add the content for …", or asks who should star in something — even when they name only one feature. Also holds the cast list and the rules for picking characters.
---

# Content creation for キャラっち

The user gives one input. You turn it into **one scene** and tell that scene in several places of the game at
once, so that a player who watches the episode finds the same place on the map, the lesson that explains it, the
badges of the jobs in it, and the stars showing off about it on もちグラム. The pieces are not separate tasks that happen to share a topic: each one points at
the others.

The order of work never changes, because the user wants to decide before anything is built:

1. **Read** what exists: `node .claude/skills/content-creation/scripts/pick-cast.mjs --inventory` prints the
   latest episodes, every channel, spot, lesson, badge and game, who may still sell a badge, and who has posted
   least on もちグラム. Look at
   `git branch -a` too: a scene on another branch is invisible to it.
2. **Pick the characters** with the picker below.
3. **Propose** the scene, short, and stop for the user's yes.
4. **Build** everything as one set: one branch, one release date, one pull request.
5. **Show** the output for review.
6. **Merge, deploy, post** — each only when the user says so.

Write to the user in English (they asked for that). The content itself is always in Japanese and English.

## What a scene is

- **One idea.** A single feeling or joke that fits in a sentence: "the waiting is the best part", "nobody can say
  where the field was". If the input holds several beats, they are beats of that one idea, not several ideas.
- **Not a schedule.** There is no cycle and no "one of each every time". The input decides which features get
  content. The user rejected a rota; do not bring one back.
- **At least two features**, so the scene is connected to something. Usually an episode plus two or three others.
- **A game only when the input has something to play.** "Build a big rail course" is an action; "a field we cannot
  find" is not. A game is the largest piece by far, so say so in the proposal and let the user drop it.
- **Existing mechanics only.** A new spot is an ordinary spot, a new badge an ordinary badge. No one-off logic
  ("can be visited only once") for the sake of the story: the user turned that down, and it is how content turns
  into bugs.
- **A place the map already has is not built twice.** If the scene happens at an existing spot, give that spot a
  new event (what can happen there) instead of a second spot, and say so in the proposal. That counts as the
  scene's map content.
- **もちグラム is the small piece that nearly always fits.** Whatever happened in the scene, somebody in it would
  show off about it afterwards, and somebody else would have something to say under the post. One to three posts
  with their comments cost little and tie the scene to the rest of the cast, so consider them for every scene;
  they are still not compulsory. A request may also be for posts alone ("add five posts"): then the posts are
  the whole job, and each is its own small idea.
- Say which features you **skip and why**, in a line each. Skipping is normal.

## Picking the characters

The cast is forty mochi. Who they are is written in one place, `public/cast.js`; `references/cast.md` is the same
list as a table for choosing from. Three episodes in a row once starred the same two characters and the user asked
whether the picker was broken — there was none. This is it:

```bash
node .claude/skills/content-creation/scripts/pick-cast.mjs                  # everyone, freshest first
node .claude/skills/content-creation/scripts/pick-cast.mjs sleepy train     # only who matches a word
node .claude/skills/content-creation/scripts/pick-cast.mjs --brief koala cuckoo   # full settings of your picks
```

The table shows, for every character, how many roles and walk-ons it has had, its last role, whether it may still
sell a badge, and how many reviews it has left. A **role** is a part the story is about (the host, the rival: the
ones an episode's file names in a constant at its top). A **walk-on** is a face in a crowd or a one-second joke.
Whoever had a role in the latest three episodes is marked `RESTING`; walk-ons make nobody rest, so a crowd is
free to be anyone. Then choose like this:

1. **Fit first.** The stars are the ones whose job, hobby, third trait or undoing *is* the scene's joke — the one
   who reads timetables for pleasure, the one who sleeps 22 hours a day. Search by word if you like, but choose by
   reading `references/cast.md`: a word finds only what the settings happen to say, and for most inputs finds
   nobody. A character that merely could be there is not a fit.
2. **Nobody who is resting gets a role**, unless the user asks for them by name. If the best fit is resting, take
   the next best fit and say so.
3. **Among those who fit, prefer the freshest**: never seen, then longest unseen, then least used. A heavily used
   character still wins when it is clearly the best fit, but the pair should not be two heavily used ones.
4. **Cast a pair by contrast.** The joke is the gap between two characters (the punctual one and the one who is
   asleep). Read what they are to each other with `--brief`, which also says when two of them have no bond yet;
   then write one, from both sides, into `BONDS` in `public/cast.js` in the same change. Players read the bonds in
   みんな, so write each side in Japanese and English as a sentence or two with something concrete in it, name the
   pair in a few words, and give away nothing a circle keeps to itself.
   Three or more who know each other may be a **circle** (`CIRCLES` in `public/cast.js`; `--brief` prints it): what
   each shows the others, what it keeps to itself, who knows half and what the rumour says. Content shows what is
   shown and only lets the rest be guessed: nobody in a circle says what it feels, and nobody is the villain. The
   envy there is うらやましい (wishing to be like a friend), never spite. The one place that tells both sides is the
   relationship chart in みんな, which draws every circle of three by itself: give each direction a `chip` (the
   same in a word or two) and look at the chart in both languages. A member may be the player's own pet (`PET`,
   named `{pet}` in the words): it has a name and a look only the player knows, so it is never in an episode, a post,
   a review or a badge, and neither is a plain white mochi, which everybody takes for it.
5. **Spread the small parts, inside the catalogues' limits.** The lesson's teacher, the badge sellers, the
   reviewers and the commenters under the video are other characters, each chosen because the part suits it;
   nobody holds more than two parts in one scene. The limits are hard, because tests enforce them:
   - **A character sells one badge, ever.** Sellers come only from the ones the picker shows as `free`. A star
     may sell if it is free and the job suits it.
   - A character reviews at most 3 badges and at most 9 spots in the whole game (the `badge rev.` and `spot rev.`
     columns). Any of the forty may teach; so far only the first ten have.
   - When fewer than three sellers are free and fit, propose fewer badges, or none, and tell the user why. Lifting
     the one-badge rule is the user's decision, not something to work around.
   - On もちグラム anybody may post and anybody may comment; a comment is a walk-on, not a part. Prefer posters who
     have posted least (`--inventory`), and under each post put the ones who have a reason to be there: the
     rival, the one who was there, the one who counts.
6. **The channel follows the star.** Use a channel one of the stars already has when the scene suits its format
   (`--inventory` lists them); otherwise give the leading star a new channel. Do not put a scene on a channel only
   because that channel was used last.
7. **Write them as they are.** Read the full settings before writing a line or a gesture. Every character is "it"
   in English. Anything the scene newly shows about a character (a habit, a fact, a bond) goes into
   `public/cast.js` in the same change, so the next piece of content agrees with it.
8. **In a new episode's file, name the roles in constants at the top** (`const HOST = "cuckoo";`), and draw
   walk-ons by id where they appear. The picker tells roles from walk-ons by exactly that.

In the proposal, name the stars and give the reason in a sentence each, including when they last had a role.

## The proposal

Short enough to read in a minute. Nothing is built before the user says yes. Use this shape:

```markdown
## Scene: 「<title in Japanese>」 (<title in English>)

**One idea:** <one or two sentences>

**Stars:** <who and why, and that they are not the latest episodes' stars>

| Feature | Content | How it ties in |
|---|---|---|
| Mochi TV | … | The scene itself |
| Map | … | … |
| Study | … | … |
| Flea market | three job badges: … | … |
| もちグラム | who posts what (the boast or the hint), and who says what under it | … |
| Game | … or "skipped: nothing to play" | … |

**Small parts:** <teacher>, <the badge sellers>, in a line.

**Episode beats:** 3–5 numbered beats, one line each, ending on the last picture.

**Things to know:** at most three: only what the user must decide or would not expect (a brand name replaced,
the game being the biggest piece, something the scene needs that has never been drawn).

Release date: <one date for everything>.
```

A skipped feature keeps its row in the table, with the reason in place of the content.

The release date is the day the scene is expected to go live: today (Japan time) when it will be built and
merged the same day, otherwise the day the user names. If the merge slips, change the date before merging, or
the NEW marks will already have run out.

A lesson teaches something true. In the proposal give the lesson's question, not facts from memory; check the
facts against a reliable source before writing the lesson and its exam, and tell the user what you checked.

If the scene depends on showing something particular on a character (a missing tooth, a costume), look at how
episodes draw the cast (`public/shows/stage.js`) before promising it.

End with one plain question: whether to build it as proposed. If the user asks for the script first, write the
whole story, every line, not an outline.

## Rules for the content

These come from the user's corrections; each has a reason, so apply the reason when a new case comes up.

- **For young children, kind and safe.** Nobody is mocked for what they cannot help; nobody is mean. The humour
  may be dry, even cynical, but never at a child's expense.
- **もちグラム is the one place that is not peaceful, on purpose.** The user asked for it: sparkling lives whether
  they are true or not, hints (におわせ), and under them a prickly, jealous world (ギスギス), not only a kind one.
  There the cast may be vain, envious, petty and passive-aggressive with each other. It stays inside the rule
  above because of how it is done: they are equals, the joke lands on the one showing off, the truth comes out in
  the comments, and nobody is hurt, ganged up on, or mocked for what they cannot help. A hint at "somebody
  special" always turns out innocent. `references/features.md` has the craft; outside もちグラム the cast are as
  kind as ever.
- **Original only.** No copyrighted songs, characters or footage, and **no real brands** — not the name and not
  the look. Say the thing generically ("おもちゃの レール", a toy train set) and draw it in the game's own style.
  The game is public, and a brand in it is somebody else's property.
- **Everything is drawn in the game's style** (flat, round, cocoa outlines), never photo-realistic.
- **No Unicode emoji in new screens or strings.** Icons are drawn (`public/icons.js`).
- **Japanese that is easy to read:** everyday words in kanji, as in a book for a 9-year-old (「3時間 待った」),
  because all-kana text is hard to read: the user asked for kanji. Only the kanji taught in elementary school; a
  word that needs a harder one stays in kana (友だち, かわいい). Keep a space between words and digits for numbers.
  Names stay as they are: the cast (〜もち), the apps (しんか, みんな, もちグラム, おもいで…), ごきげん and はなまる. English is
  natural English, not a gloss.
- **The pet speaks in the first person, about how it felt.** Its notes, reactions and memories read like a diary
  line ("ぼくも まって みたい"), never like a summary of what happened.
- **Every video has its own new music**, written for it. Never reuse another episode's tune or ending; a test
  (`tests/own-music.test.mjs`) compares them.
- **In the game an episode has no promotion card.** The last scene (`cta`) is for the posted video only;
  `show.feature` cuts it for the phone in the game.
- **Videos are high tempo**: quick cuts, a joke every few seconds, 40–55 seconds in all.
- **One release date** for every piece of the scene, so they appear together and wear NEW together.

## Building it

Work on a branch. `references/features.md` lists, feature by feature, the files to touch and what each needs, with
the last scene as a worked example — read it before the first edit of a feature you have not built in this
session.

- Add one test file for the scene, `tests/<scene-id>.test.mjs`: the episode's scene order and length, both
  languages saying the same things, and that every piece names the others (the spot, the lesson, the badges
  exist and carry the same release date).
- Run the whole suite (`npm test`, in the background: it takes over two minutes) and fix what fails.
- Open the game in the preview and look at every new piece at phone size, in both languages: the episode at the
  top of Mochi TV with its NEW mark, the spot's card on the map, the lesson, the badges' listings, the game, and
  the new posts at the top of もちグラム with their comments opened (their pictures alone: `/sns/preview.html`).
- Render the episode (`node scripts/make-show-video.mjs <id> ja` and `… en`) and a frame sheet of it.

## Showing it, and what happens after

Put the review material in `.claude/mockups/<scene-id>-review/` (never committed) and send it to the user: the
rendered episode, frame sheets, a picture of the spot, the lesson's frames, the badges, the posts. Say plainly what you
checked and what you did not (for example, sound by ear).

Then open a pull request and show its link. Changes reach `main` only through a pull request, and each of these
needs the user's own yes, every time: **merging**, **deploying** (`./deploy.sh`), and **posting** the video to
YouTube and TikTok. An earlier yes does not carry over to the next scene. After posting, record where it went in
`marketing/PLAN.md` and `marketing/posts.md` (with the two rendered videos) in a second, notes-only pull request.

Do not spend image-generation or AI credit without asking; the content is drawn in code.

## Reference files

- `references/cast.md` — the forty characters in one table. Regenerate after `public/cast.js` changes:
  `node .claude/skills/content-creation/scripts/pick-cast.mjs --list > .claude/skills/content-creation/references/cast.md`
  (`tests/content-skill.test.mjs` fails when it is out of date).
- `references/features.md` — where each feature's content lives and what a new piece needs.
- `scripts/pick-cast.mjs` — the character picker, and the inventory of what the game already has.
