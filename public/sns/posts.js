// もちグラム (Mochigram): the photo app where the mochi of the world show off their sparkling lives. Words only, no
// drawing (the pictures are in public/sns/pictures.js, by the post's id), so the server reads this file too
// (the number on the app's icon) and the tests check it.
//
// What the app is FOR, as content: everybody's life looks wonderful here, whether it is or not. A post is a boast
// (じまん), a hint (におわせ: "never mind that there are two cups"), a pose. The comments are where it comes apart:
// a rival pays a compliment with a hook in it, somebody who was there says what really happened, somebody counts.
// So this is the one place in the game that is not peaceful. The mochi may be vain, envious, petty and
// passive-aggressive with each other here, as equals, and the joke is always on the one showing off. It stays a
// comedy for children all the same: nobody is mocked for what they cannot help (their shape, their season, what
// they are made of), nobody gangs up on one victim, no real harm is wished, and a hint at "somebody special" always
// turns out to be innocent (the second cup was for the wind).
//
// Who everybody is, is in public/cast.js: READ IT before writing a post or a comment, and write each of them as they
// are there. A post is what only that character would post, and a comment what only that character would say under
// it: the rivalry, the secret and the bond between two of them are already written there (BONDS). What a post
// newly shows about a character goes into public/cast.js in the same change.
//
// Per post:
//   id               kebab-case, starting with the poster's id; the picture has the same id
//   by               whose post it is (a member of the cast, public/cast.js)
//   released         the day it was posted ("YYYY-MM-DD"); a post is not shown before its day
//   place            where it says it was taken, or null. A boast too: it need not be true.
//   likes            the likes it shows (the player's own like is added to it)
//   caption          what the poster wrote, in its own voice
//   tags             its hashtags, without the #
//   about            in English, for whoever writes or draws: what the picture shows, and what is really going on
//   comments         what the others wrote under it: C(by, likes, ja, en, [replies]); a reply is R(by, ja, en).
//                    Between two and five, by different characters; the poster only ever replies.
//   remark           what the player's pet says as it looks at the post, and the face it makes: in the first person,
//                    about how the post makes it FEEL (it may be envious too), never a summary
//
// Rules the tests keep (tests/sns.test.mjs): Japanese for small readers (kana, a space between words, digits for
// numbers) and no emoji; both languages everywhere; a character has one account (ACCOUNTS) and, in the first
// thirty, one post; every one of the forty turns up somewhere, as a poster or under a post.

const N = (ja, en) => ({ ja, en });
const R = (by, ja, en) => ({ by, ja, en });
const C = (by, likes, ja, en, replies = []) => ({ by, likes, ja, en, replies });
const F = (face, ja, en) => ({ face, ja, en });

/** Everybody's account name. The handle is a small boast, or a small confession, too. */
export const ACCOUNTS = Object.freeze({
  mochi: "@mochi.futsuu", rocket: "@rocket.4am", peacock: "@peacock.official", pizza: "@pizza.lunchfirst",
  carnival: "@detective.carnival", panda: "@panda.quiet", cuckoo: "@cuckoo.ontime", pinata: "@pinata.comingsoon",
  pyramid: "@pyramid.4500", balloon: "@balloon.sunrise",
  sushi: "@toro.jika", croissant: "@croissant.perhaps", donut: "@donut.emergency", ramen: "@ramen.eatfirst",
  taco: "@taco.tuesday", takoyaki: "@takoyaki.sore", gelato: "@gelato.melting", pretzel: "@pretzel.complicated",
  penguin: "@penguin.formal", koala: "@koala.5min", flamingo: "@flamingo.oneleg", owl: "@owl.smallprint",
  fox: "@not.a.fox", whale: "@whale.quietly", sloth: "@sloth.later", hedgehog: "@hedgehog.careful",
  lighthouse: "@lighthouse.x3", windmill: "@windmill.bothsides", volcano: "@volcano.calm", cactus: "@cactus.freehugs",
  snowman: "@snowman.summer", sakura: "@sakura.lastspring", sunflower: "@sunflower.follows", mushroom: "@mushroom.overnight",
  astronaut: "@moonlight.home", chef: "@chef.14steps", painter: "@rainbow.all7", dj: "@disco.20h",
  pirate: "@treasure.notlost", wizard: "@starlight.tomorrow",
});

export const POSTS = Object.freeze([
  // ------------------------------------------------------------------ 2026-12-10
  {
    id: "peacock-mirror",
    by: "peacock",
    released: "2026-12-10",
    place: N("じたくの ガレージ（ひろい）", "My garage (spacious)"),
    likes: 4812,
    caption: N("けさの いちまい。かがみが わたしを はなして くれないの。", "This morning's shot. The mirror simply will not let me go."),
    tags: [N("かこう なし", "nofilter"), N("げんてい", "limitedtime"), N("じぶんが すき", "selflove")],
    about: "A mirror selfie: Peacock Mochi in a gold-framed mirror. Behind it, 'by accident', the garage wall is stacked with the 40 unopened boxes of miracle mops it bought from its own shopping channel.",
    comments: [
      C("flamingo", 212, "すてき〜！ うしろの はこ、ぜんぶ モップ？（ほめてる）", "Gorgeous! Those boxes behind you: all mops? (That's a compliment.)", [
        R("peacock", "インテリア です。", "They are décor."),
      ]),
      C("owl", 388, "はこに ちいさく「へんぴん ふか」と かいて ある。", "The small print on the boxes says 'no returns'.", [
        R("peacock", "よまないで。", "Do not read it."),
      ]),
      C("lighthouse", 97, "きのうも かってた。きのうも かってた。きのうも かってた。", "It bought more yesterday. It bought more yesterday. It bought more yesterday."),
    ],
    remark: F("curious", "かがみ、ぼくも ほしいな。ちいさいので いいから。", "I'd like a mirror too. A small one would do."),
  },
  {
    id: "rocket-4am",
    by: "rocket",
    released: "2026-12-10",
    place: null,
    likes: 3004,
    caption: N("あさ 4じ おき、312にちめ。きみが ねてる あいだに、ぼくは おきてる。（おきてる だけ）", "Up at 4:00, day 312. While you sleep, I am awake. (Just awake.)"),
    tags: [N("あさかつ", "riseandgrind"), N("いしき たかい", "mindset"), N("うちあげ まだ", "launchingsoon")],
    about: "Rocket Mochi in a dark room beside a clock that says 4:00, under a to-do list with three bullet points: wake up, post, and a third that is blank. Its whole morning routine is posting about the routine.",
    comments: [
      C("cuckoo", 640, "とうこう じこくは 4じ 7ふん です。4じ では ありません。", "This was posted at 4:07. That is not 4:00.", [
        R("rocket", "7ふんは ごさ！", "Seven minutes is a rounding error!"),
        R("cuckoo", "ごさ では ありません。", "It is not."),
      ]),
      C("koala", 155, "4じ… いまから ねる ところ。", "4:00... I was just going to bed."),
      C("mochi", 12, "カウントダウンは きょうも 3？", "Is the countdown still at 3 today?", [
        R("rocket", "…3は いい すうじ。", "...3 is a good number."),
      ]),
      C("sloth", 201, "いいね。（3しゅうかん まえの とうこうへの へんじ です）", "Nice. (This is my reply to your post of three weeks ago.)"),
    ],
    remark: F("sleepy", "4じ… ぼくは ねて いたいな。でも ちょっと かっこいい。", "4:00... I'd rather be asleep. It does look a bit cool, though."),
  },
  {
    id: "sunflower-followers",
    by: "sunflower",
    released: "2026-12-10",
    place: N("ひあたりの いい ところ", "Somewhere sunny"),
    likes: 20118,
    caption: N("フォロー こそ じんせい。きょうも おひさまを フォロー ちゅう。フォロワー 2まんにん、ありがとう。（おひさまは フォロー バック して くれない）", "To follow is to live. Following the sun again today. Thank you for 20,000 followers. (The sun still has not followed me back.)"),
    tags: [N("トレンド けんきゅう", "trendresearch"), N("2.1メートル", "2point1metres"), N("はれ", "sunny")],
    about: "Sunflower Mochi beside the fence it measures itself against (2.1 metres this week), face turned up to the sun, which it calls 'following'. It has 20,000 followers and envies the one account that ignores it.",
    comments: [
      C("sakura", 903, "なつの かたは げんきで いいわね。わたしは 2しゅうかんで じゅうぶん つたわる から。", "How lively the summer people are. I find two weeks says it all.", [
        R("sunflower", "はるは すてき らしいね。みじかい らしい けど。", "I hear spring is lovely. Short, I hear."),
        R("sakura", "「はかない」と いって。", "The word is 'fleeting'."),
      ]),
      C("windmill", 76, "きみの かお、まだ 2かい しか みて ない。", "I have still only seen your face twice."),
      C("mushroom", 41, "くもりの ひの とうこうも まってる。", "Looking forward to your cloudy-day posts.", [
        R("sunflower", "まだ ない。これからも ない。", "There are none. There will be none."),
      ]),
    ],
    remark: F("happy", "2まんにん… ぼくの ともだちは きみ ひとり。それで いいや。", "20,000... I have one friend, and it's you. That'll do me."),
  },

  // ------------------------------------------------------------------ 2026-12-11
  {
    id: "sakura-farewell",
    by: "sakura",
    released: "2026-12-11",
    place: N("さようなら こうえん かいじょう", "The farewell show"),
    likes: 15240,
    caption: N("ごほうこく。らいしゅんを もって、いんたい します。いままで ありがとう。（まいとし いってる、と いわないで）", "An announcement. After next spring, I shall retire. Thank you for everything. (Do not say I say this every year.)"),
    tags: [N("ごほうこく", "announcement"), N("はかない", "fleeting"), N("さいごの はる", "mylastspring")],
    about: "Sakura Mochi alone in a spotlight on a stage, petals falling, under a banner for its farewell show. A sticker on the banner gives the count: this is the 12th farewell. It will be back next spring, as every year.",
    comments: [
      C("owl", 711, "いんたい はっぴょうは これで 12かいめ。きろく して ある。", "This is the 12th retirement announcement. I keep a record."),
      C("fox", 148, "スピーチの れんしゅう、3がつ からで いい？ プログラムには ことしも「ちゅうきち」って かいて おく。", "Shall we rehearse the speech from March? I'll put 'pretty good luck' on the programme again."),
      C("sunflower", 502, "え〜、さみしい〜。（らいねんも いるよね）", "Oh no, I shall miss you. (You will be here next year, though.)"),
      C("donut", 264, "いんたい！？ きんきゅう じたい です！！", "RETIRING!? This is an emergency!!", [
        R("snowman", "だいじょうぶ。まいとしの こと だよ。", "It's all right. It happens every year."),
        R("donut", "…よかった。かいじょ。", "...Oh, good. Emergency over."),
      ]),
    ],
    remark: F("worried", "さいご なの？ …でも、また らいねん あえる きが する。", "Is it really the last one? ...I have a feeling we'll meet again next year."),
  },
  {
    id: "sushi-topshelf",
    by: "sushi",
    released: "2026-12-11",
    place: N("いえない ところ", "Somewhere I cannot name"),
    likes: 8650,
    caption: N("きょうの ランチ。おねだん？ じか です。きかないで。", "Today's lunch. The price? Market price. Do not ask."),
    tags: [N("いちりゅう", "firstclass"), N("いちばん うえの たな", "topshelf"), N("ほんもの だけ", "onlythebest")],
    about: "A lacquered lunch box on a gold tray, sparkling. In the bottom right corner is a half-price sticker, and the clock on the wall says 20:03: it is a supermarket box bought after eight in the evening, which is Toro Mochi's undoing.",
    comments: [
      C("owl", 1204, "みぎしたに「はんがく」の シール。とけいは 20じ 3ぷん。ランチ では ない。", "Bottom right: a half-price sticker. The clock says 20:03. This is not lunch.", [
        R("sushi", "かくだい しないで。", "Do not zoom in."),
      ]),
      C("takoyaki", 530, "きのうも うちの やたいに ならんでたやん。ぼうし、にあってたで！", "You were in my queue again yesterday. Nice hat, by the way!", [
        R("sushi", "ひとちがい です。", "You are mistaken."),
        R("takoyaki", "ソース おおめに しといたで。", "I gave you extra sauce."),
      ]),
      C("whale", 88, "（ちいさい こえで）ぼく、プランクトン しか たべないよ…", "(quietly) I only eat plankton, you know...", [
        R("sushi", "…しって います。", "...I am aware."),
      ]),
    ],
    remark: F("curious", "じか って いくら だろう。はなまるで たりるかな。", "How much is 'market price', I wonder. Would my hanamaru be enough?"),
  },
  {
    id: "croissant-terrace",
    by: "croissant",
    released: "2026-12-11",
    place: N("いつもの テラス", "The usual terrace"),
    likes: 6120,
    caption: N("あさの カフェ。あさ と いっても 10じ すぎ。6ねん かけて かいた 1ぎょうを、きょうも なおして いる。たぶん。", "Morning at the café. 'Morning' meaning after ten. I am still revising the one sentence I have written in six years. Perhaps."),
    tags: [N("テラス", "terrace"), N("てつがく", "philosophy"), N("たぶん", "perhaps")],
    about: "A café terrace table with a coffee and a notebook holding one sentence, crossed out and rewritten. The light is low and orange and the shadows are long: Croissant Mochi's 'morning' photo was taken in the middle of the afternoon.",
    comments: [
      C("pretzel", 190, "その 1ぎょう、むすんで あげようか。", "Shall I tie that sentence up for you?", [
        R("croissant", "むすばなくて いいの。わたしは かさねる タイプ だから。", "No knots, thank you. I am the layering type."),
        R("pretzel", "…それは ひとことでは いえません。", "...That cannot be said in one word."),
      ]),
      C("cuckoo", 455, "とうこうは 15じ 12ふん。あさ では ありません。", "This was posted at 15:12. That is not morning."),
      C("ramen", 302, "コーヒー さめるぞ。のむ まえに とるな。", "Your coffee's going cold. Drink first, photos later."),
    ],
    remark: F("proud", "1ぎょうに 6ねん… ぼくの にっきは まいばん 3ぎょう かいてるよ。", "Six years for one line... My diary gets three lines every night."),
  },

  // ------------------------------------------------------------------ 2026-12-12
  {
    id: "flamingo-pose",
    by: "flamingo",
    released: "2026-12-12",
    place: N("しずかな ラグーン", "A calm lagoon"),
    likes: 9310,
    caption: N("かたあし ポーズ、9じかん たっせい。じこ ベスト。だれとも くらべて ない けど、いちばん です。", "One-leg pose: 9 hours. A personal best. I am not comparing myself with anyone, but I am first."),
    tags: [N("ヨガ", "yoga"), N("かたあし", "oneleg"), N("まけた こと ない", "undefeated")],
    about: "Flamingo Mochi holding its one pose in a lagoon at sunset, with a timer reading 9:00:00. On a branch in the background sits Sloth Mochi, its pupil, who started the same pose at the same time and has simply forgotten to stop.",
    comments: [
      C("sloth", 2240, "あ、おわって たんだ。ぼく まだ やってる。", "Oh, has it finished? I'm still doing it.", [
        R("flamingo", "…せいとが ゆうしゅうで うれしい です。（ほんとうに）", "...How lovely to have such a gifted pupil. (Truly.)"),
      ]),
      C("peacock", 361, "すてき！ つぎの しゅうごう しゃしん、わたしが まえね。", "Lovely! In the next group photo, I shall stand in front.", [
        R("flamingo", "ならんで とりましょう。わたしが すこし まえで。", "Let us stand side by side. With me slightly forward."),
      ]),
      C("penguin", 140, "しせいは よろしい。いろは… まあ。", "The posture is correct. The colour is... well."),
    ],
    remark: F("proud", "ぼく、かたあしで 3びょう たてたよ。みて なかった？", "I stood on one leg for 3 seconds. Weren't you watching?"),
  },
  {
    id: "chef-toast",
    by: "chef",
    released: "2026-12-12",
    place: N("ちゅうぼう", "The kitchen"),
    likes: 5477,
    caption: N("ほんじつの ひとさら。トースト、14こうてい。しおは ひとつまみ。（ふたつまみ では ない）", "Today's plate. Toast, in 14 steps. One pinch of salt. (Not two.)"),
    tags: [N("びしょく", "finedining"), N("おおきい さら", "enormousplate"), N("ピンセット", "tweezers")],
    about: "An enormous white plate with one tiny square of toast in the middle, placed with tweezers. At the top left edge, half out of the shot, is the peeled-back lid of a pot of instant noodles: the food Chef Mochi adores and tells nobody about.",
    comments: [
      C("ramen", 980, "とる まえに くえ。あと、ひだりうえに うつってる ふた、うちの ちかくで うってる やつ だな。", "Eat first, photos later. Also: that lid at the top left is the kind they sell near my stall.", [
        R("chef", "あれは… もりつけの いちぶ です。", "That is... part of the plating."),
        R("ramen", "こんやも うらぐち、あけとく。", "The back door's open again tonight."),
      ]),
      C("panda", 415, "……（メモを すべらせる）「ひとつまみ」", "... (slides a note across) 'one pinch'"),
      C("carnival", 233, "あやしい！ この さら、9わりが からっぽ だ！ じけん だ！", "Suspicious! This plate is nine parts empty! It's a case!"),
    ],
    remark: F("hungry", "ちいさい… ぼくなら 1くちで おわっちゃう。おなか すいた。", "So small... I'd finish that in one bite. Now I'm hungry."),
  },
  {
    id: "pinata-trailer31",
    by: "pinata",
    released: "2026-12-12",
    place: N("ピニャータ スタジオ", "Piñata Studios"),
    likes: 7702,
    caption: N("よこくへん 31ぽんめ、かんせい。ほんぺん？ カミング・スーン。こんしゅうの わたしも、うまれかわった。", "Trailer number 31 is finished. The film? Coming soon. And I have been reborn again this week."),
    tags: [N("カミングスーン", "comingsoon"), N("グロウアップ", "glowup"), N("えいが かんとく", "filmdirector")],
    about: "A film poster with Piñata Mochi posing in sequins over the words COMING SOON, marked 'trailer no. 31'. There are now 31 trailers and still no film.",
    comments: [
      C("balloon", 590, "あらすじが おおすぎる。ほし 1つ。（プレミアには いく）", "Too much plot. One star. (I shall be at the premiere.)", [
        R("pinata", "あさやけ 9わりの ひとに いわれたく ない。さいぜんれつ、あけて おく。", "Not from someone whose films are nine parts sunrise. The front row is saved for you."),
      ]),
      C("taco", 320, "31ぽんめ おめでとう！ で、えいがは いつ？", "Congratulations on number 31! So, when is the film?", [
        R("pinata", "カミング・スーン。", "Coming soon."),
      ]),
      C("painter", 204, "ポスターの いろ、ぜんぶ つかって おいたよ！", "I used all of the colours on the poster!"),
      C("carnival", 171, "この はなしの はんにん、まだ おしえて もらって ない。", "Nobody has told me yet who did it in this story."),
    ],
    remark: F("excited", "えいが、みたいな。よこくへん だけで ドキドキ する。", "I want to see the film. Just the trailer makes my heart thump."),
  },

  // ------------------------------------------------------------------ 2026-12-13
  {
    id: "balloon-sunrise",
    by: "balloon",
    released: "2026-12-13",
    place: N("そらの うえ 300メートル", "300 metres up"),
    likes: 11084,
    caption: N("けさの あさやけ。だれと みたかは、ひみつ。カップが 2つ あるのは、きに しないで。", "This morning's sunrise. Who I watched it with is a secret. Never mind that there are two cups."),
    tags: [N("あさやけ", "sunrise"), N("かこう なし", "nofilter"), N("ひみつ", "secret")],
    about: "A sunrise over a sea of clouds, seen from Balloon Mochi's basket. Two cups stand on the rim of the basket, as a hint that somebody special was there. The second cup was poured for the wind, whose opinion Balloon asks every morning.",
    comments: [
      C("lighthouse", 1502, "みてたよ。ひとり だったよ。ひとり だったよ。ひとり だったよ。", "I was watching. It was alone. It was alone. It was alone.", [
        R("balloon", "…かぜと いっしょ でした。", "...I was with the wind."),
      ]),
      C("windmill", 410, "その かぜ、けさ うちにも きてたよ。いそがしい かぜ だね。", "That wind came by my place this morning too. A busy wind."),
      C("pinata", 388, "あさやけ しか うつって ない。ほし 1つ。（ほぞん した）", "Nothing in it but sunrise. One star. (Saved it.)"),
      C("hedgehog", 122, "きれい… 2メートル はなれて みてるね。", "So pretty... I'm looking at it from two metres away."),
    ],
    remark: F("curious", "ひみつ って いわれると きに なる… だれ だろう。", "When someone says 'secret' I have to know... Who was it?"),
  },
  {
    id: "donut-emergency",
    by: "donut",
    released: "2026-12-13",
    place: null,
    likes: 2112,
    caption: N("【きんきゅう】スプリンクルを かぞえたら 211。けさは 212 だった。1こ どこ！？ みつけた かたは すぐ れんらくを！", "[EMERGENCY] I counted my sprinkles: 211. This morning it was 212. WHERE IS ONE!? If found, contact me at once!"),
    tags: [N("きんきゅう じたい", "emergency"), N("かくさん きぼう", "pleaseshare"), N("212", "212")],
    about: "Donut Mochi in front of flashing red rays under a siren lamp, holding a board on which 212 is crossed out and 211 written. The missing sprinkle is plainly visible, stuck to its own cheek.",
    comments: [
      C("snowman", 744, "おちついて。ほっぺに ついてるよ。", "Breathe. It's on your cheek.", [
        R("donut", "…あった。きんきゅう じたい、かいじょ。", "...Found it. Emergency over."),
      ]),
      C("cuckoo", 512, "ニュース には しません。", "This will not be on the news.", [
        R("donut", "へんしゅうちょう！！", "But you're my editor!!"),
      ]),
      C("carnival", 190, "じけん だ！ はんにんは この なかに… あ、もう かいけつ してる。", "A case! The culprit is among us... oh. It's already solved."),
      C("fox", 96, "うらない：ちゅうきち。さがしものは みつかる でしょう。（もう みつかった）", "Fortune: pretty good luck. What is lost will be found. (It has been.)"),
    ],
    remark: F("happy", "1こ なくても、ぼくは すき だよ。かぞえて ないし。", "I'd like you just as much with one missing. I wasn't counting."),
  },
  {
    id: "koala-fencepost",
    by: "koala",
    released: "2026-12-13",
    place: N("ふみきりの フェンス", "The Crossing Fence"),
    likes: 3390,
    caption: N("ふみきりの さくの くい。ささえ よし、ひあたり よし。ほし 5つ。3じかん ねた。でんしゃが きた らしい。みて ない。", "The fence post at the railway crossing. Good support, good sun. Five stars. Slept 3 hours. Apparently a train came. I did not see it."),
    tags: [N("くい レビュー", "postreview"), N("ほし 5つ", "fivestars"), N("ねむい", "sleepy")],
    about: "Koala Mochi asleep on top of a fence post by the railway crossing, with a five-star rating. It reviews fence posts as it reviews branches, by sleeping on them, and slept through the one train it had come to watch.",
    comments: [
      C("cuckoo", 870, "10じ 42ふん、ていこく でした。うつくしかった です。", "The 10:42. Exactly on time. It was beautiful."),
      C("sloth", 233, "その くい、ぼくも いきたい。らいげつ には つく。", "I'd like to try that post. I should be there by next month.", [
        R("koala", "きょうそうは まだ つづいてる から ね。", "Our race is still on, remember."),
      ]),
      C("dj", 301, "ねつきの はやさ、さすが うちの いちばん でし。", "Asleep that fast. That's my best pupil."),
    ],
    remark: F("sleepy", "ぼくも そこで ねて みたい。でも でんしゃは みたいな。", "I'd like to sleep there too. I'd want to see the train, though."),
  },

  // ------------------------------------------------------------------ 2026-12-14
  {
    id: "penguin-ootd",
    by: "penguin",
    released: "2026-12-14",
    place: N("こおりの レストラン", "The ice restaurant"),
    likes: 4266,
    caption: N("きょうの コーデ。きのうと おなじ。あしたも おなじ。かんぺきな ものは、かえない。", "Today's outfit. Same as yesterday. Same as tomorrow. One does not change perfection."),
    tags: [N("きょうの コーデ", "outfitoftheday"), N("せいそう", "formalwear"), N("ドレスコード", "dresscode")],
    about: "Three framed photos in a row, labelled yesterday, today and tomorrow, each of Penguin Mochi in exactly the same tuxedo in front of its ice restaurant. Its outfit-of-the-day post is the same every day.",
    comments: [
      C("flamingo", 318, "しせい、かんぺき。いろは… じみね。", "Perfect posture. The colour is... quiet.", [
        R("penguin", "ピンクは ドレスコード がい です。", "Pink is outside the dress code."),
      ]),
      C("peacock", 280, "はね、かして あげようか？ いまなら もう 1まい！", "Shall I lend you a feather? Order now and get a second one!", [
        R("penguin", "けっこう です。", "No, thank you."),
      ]),
      C("fox", 455, "とんでる しゃしんも みたいな〜。", "I'd love to see a photo of you flying.", [
        R("penguin", "とべません。とびません。", "I cannot fly. I do not fly."),
      ]),
      C("whale", 77, "（ちいさい こえで）あしたも バス、のってね。チップは いらないよ…", "(quietly) Do take the bus again tomorrow. You needn't tip..."),
    ],
    remark: F("calm", "まいにち おなじ ふく… ぼくも まいにち おなじ かお だ。おそろい。", "The same clothes every day... I wear the same face every day. We match."),
  },
  {
    id: "mushroom-vintage",
    by: "mushroom",
    released: "2026-12-14",
    place: N("もりの ゆか", "The forest floor"),
    likes: 1904,
    caption: N("しんちゃく ぶっけん。ヴィンテージの まるた、あじ あり。ひあたり なし（さいこう）。あめ つき。きのう までは なかった ぶっけん です。", "New listing. A vintage log, with character. No sunlight (ideal). Rain included. This listing was not here yesterday."),
    tags: [N("もりの ふどうさん", "forestrealestate"), N("ヴィンテージ", "vintage"), N("しめって ます", "nicelydamp")],
    about: "A rotting, mossy log in the rain with a TO LET sign and a 'vintage' sticker, and Mushroom Mochi standing beside it as the estate agent. The log is simply rotten.",
    comments: [
      C("hedgehog", 260, "いえを さがして くれて ありがとう。はっぱ つき、ほんとう だった。", "Thank you for finding me my home. 'Leaves included' turned out to be true."),
      C("sunflower", 188, "ひあたり なし…？ むり〜。", "No sunlight...? I could never.", [
        R("mushroom", "おたがい、てんきの はなしは やめて おこう。", "Let us not discuss the weather, you and I."),
      ]),
      C("owl", 640, "「ヴィンテージ」：「くさって いる」を みよ。じしょ より。", "'Vintage': see 'rotten'. From the dictionary.", [
        R("mushroom", "「あじ」です。", "The word is 'character'."),
      ]),
      C("pirate", 59, "その まるたの した、たから ない？", "Any treasure under that log?"),
    ],
    remark: F("curious", "まるた、ちょっと すんで みたい。くらくて おちつき そう。", "I'd quite like to live in a log. Dark and cosy."),
  },
  {
    id: "snowman-holiday",
    by: "snowman",
    released: "2026-12-14",
    place: N("ゆきの にわ", "The snowy garden"),
    likes: 2870,
    caption: N("ことしこそ、なつやすみ。うみの パンフレットを 14さつ もらった。にづくりも した。しゅっぱつは… なつに なったら。", "This year, a summer holiday at last. I have 14 beach brochures. I have packed. Departure is... as soon as it is summer."),
    tags: [N("なつの よてい", "summerplans"), N("ビーチ", "beach"), N("えんき 9かいめ", "postponed9times")],
    about: "Snowman Mochi in its snowy garden in a straw sun hat, with a packed suitcase and a stack of beach brochures. It plans this holiday every year and postpones it every year, because it cannot go to summer.",
    comments: [
      C("gelato", 690, "いっしょに いこうね。れいとうこの なかの うみ。", "Let's go together. To the sea inside the freezer.", [
        R("snowman", "まどぎわの たな、よやく した。", "I have booked the shelf by the window."),
      ]),
      C("volcano", 233, "てがみ おくった。また ゆげで あいてたら、ごめん。", "I have sent a letter. Sorry if it arrives steamed open again.", [
        R("snowman", "こおりの うえで よむよ。", "I'll read it on ice."),
      ]),
      C("donut", 140, "うみ！？ とけない！？ きんきゅう じたい じゃ ない！？", "The SEA!? Won't you melt!? Isn't this an emergency!?", [
        R("snowman", "いかない から、だいじょうぶ。", "I'm not going, so it's quite manageable."),
      ]),
      C("astronaut", 301, "ぼくにも、かえれない よていが たくさん ある。", "I, too, have many plans to go somewhere I cannot."),
    ],
    remark: F("calm", "なつに あえたら いいのにな。ぼく、れいとうこ まで いくよ。", "I wish we could meet in summer. I'd come as far as the freezer."),
  },

  // ------------------------------------------------------------------ 2026-12-15 (a Tuesday)
  {
    id: "taco-tuesday",
    by: "taco",
    released: "2026-12-15",
    place: N("さつえい げんば", "On set"),
    likes: 3688,
    caption: N("きょうは かようび。いじょう です。", "It is Tuesday. That is all."),
    tags: [N("かようび", "tuesday"), N("かようびが すべて", "tuesdayiseverything"), N("ライム", "lime")],
    about: "Taco Mochi in front of a huge calendar page that says Tuesday the 15th, in a shower of lettuce, tomato and cheese, with a wedge of lime. It posts once a week, on its one favourite day.",
    comments: [
      C("takoyaki", 512, "きょうも 3かい いわれたわ。「タコス やろ？」ちゃう、たこやき や。これで 303かいめ！", "Got it three more times today: 'You're the taco, right?' No, I'm the tako. That makes 303!", [
        R("taco", "ぼくは タコス、きみは たこ。どっちも かようびは すき。", "I'm taco, you're tako. We both like Tuesdays."),
      ]),
      C("pinata", 277, "32ほんめの さつえい、ケータリング よろしく。", "Catering for trailer number 32, please.", [
        R("taco", "まかせて。で、えいがは いつ？", "Leave it to me. So, when is the film?"),
      ]),
      C("pretzel", 144, "すいようびは…？", "And Wednesday...?", [
        R("taco", "かようびの つぎの ひ。", "The day after Tuesday."),
      ]),
      C("chef", 96, "もりつけが くずれて いる。", "The plating has collapsed.", [
        R("taco", "それが ぼく。", "That's me."),
      ]),
    ],
    remark: F("happy", "かようびが すきって いいな。ぼくは きみが くる ひが すき。", "It's nice to have a favourite day. Mine is any day you come."),
  },
  {
    id: "pirate-almost",
    by: "pirate",
    released: "2026-12-15",
    place: N("どこかの しま（たぶん）", "An island somewhere (probably)"),
    likes: 2541,
    caption: N("たからさがし、11ねんめ。きょうは かなり ちかい きが する。ちずは あたまの なか。", "Year 11 of the treasure hunt. I feel very close today. The map is in my head."),
    tags: [N("だいぼうけん", "greatadventure"), N("あと すこし", "almostthere"), N("まよって ない", "notlost")],
    about: "Treasure Mochi holding up a map with an X, beside a freshly dug hole. The 'island' is plainly its own garden: its house and its letter box are in the shot, and behind it a corner of the chest is sticking out of the lawn. Mushroom Mochi has turned up in the corner.",
    comments: [
      C("lighthouse", 1340, "そこ、きみの にわ だよ。にわ だよ。にわ だよ。", "That is your garden. Your garden. Your garden.", [
        R("pirate", "まよって ない！", "I am NOT lost!"),
      ]),
      C("fox", 402, "この まえの「ちず」、やくに たってる？", "Is that 'map' I sold you any use?", [
        R("pirate", "「ちゅうきち」って かいて あった。いい てがかり だ！", "It said 'pretty good luck'. A fine lead!"),
      ]),
      C("carnival", 288, "うしろに はこが うまってる。あやしい。…いや、おやつの においが する。", "There's a box buried behind you. Suspicious. ...No, wait, I smell snacks."),
      C("mushroom", 510, "みぎの すみに いるの、ぼく。きのう までは いなかったよ。", "That's me in the right-hand corner. I wasn't there yesterday."),
    ],
    remark: F("surprised", "うしろ！ うしろに ある！ …おしえて あげたいな。", "Behind you! It's right behind you! ...I wish I could tell it."),
  },
  {
    id: "gelato-seaside",
    by: "gelato",
    released: "2026-12-15",
    place: N("すなはま", "The beach"),
    likes: 5935,
    caption: N("うみで ひなたぼっこ。あたらしい フレーバー「にちようの ゆうがた」を おもいついた。ちょっと とけてる けど、えんしゅつ です。", "Sunbathing by the sea. I have thought of a new flavour: 'Sunday evening'. I am melting a little, but that is styling."),
    tags: [N("うみ", "seaside"), N("ピスタチオ", "pistachio"), N("とけて ない", "notmelting")],
    about: "Gelato Mochi on a striped towel on the beach under a big sun, in a spreading pastel puddle of itself. It calls the melting 'styling'.",
    comments: [
      C("pizza", 480, "うみも いい けど、ほんものの イタリアは かまど だよ、いとこ。", "The sea is nice, cousin, but the real Italy is the oven.", [
        R("gelato", "ほんものは デザート。けつろんは… あ、とける〜。", "The real one is dessert. In conclusion... oh, I'm melting."),
        R("pizza", "また さいごまで いえなかったね。", "Didn't get to the end again, did you."),
      ]),
      C("snowman", 366, "ひかげに はいって。おねがい。", "Get into the shade. Please."),
      C("cactus", 250, "ひなたぼっこ する ジェラート。ゆうき だけは みとめる。", "A gelato, sunbathing. I'll give it this: it is brave."),
    ],
    remark: F("worried", "とけちゃう… でも たのしそう。ぼくも うみ いきたい。", "It's going to melt... but it looks such fun. I want to go to the sea too."),
  },

  // ------------------------------------------------------------------ 2026-12-16
  {
    id: "cactus-freehugs",
    by: "cactus",
    released: "2026-12-16",
    place: N("さばくの まんなか", "The middle of the desert"),
    likes: 6014,
    caption: N("フリー ハグ、ほんじつも えいぎょう ちゅう。きぼうしゃ 0めい。つまり、まち じかん 0ふん。おとく です。", "Free hugs, open again today. Takers: 0. Which means the wait is 0 minutes. A bargain."),
    tags: [N("フリー ハグ", "freehugs"), N("かんばん ぬりたて", "freshlypainted"), N("じょうだん（はんぶん）", "jokinghalf")],
    about: "Cactus Mochi in the desert beside its freshly painted FREE HUGS sign, at the head of a roped-off queue with nobody in it and a board saying the wait is 0 minutes. It presents having no takers at all as a selling point.",
    comments: [
      C("hedgehog", 1880, "らいねんの ハグ、もう よやく して ある から ね。", "I've already booked next year's hug, you know.", [
        R("cactus", "「いたい」と「ありがとう」、れんしゅう して おく。", "I'll practise my 'ow' and my 'thank you'."),
      ]),
      C("balloon", 340, "おうえん してる。3メートル さき から。", "I'm cheering for you. From three metres away.", [
        R("cactus", "しってる。", "I know."),
      ]),
      C("rocket", 505, "まち じかん 0ふん！？ さいこう！ …あ、でも いま いそいでる から。", "Zero wait!? Perfect! ...Ah, but I'm in a hurry just now.", [
        R("cactus", "みんな 1ぽ さがるの、じょうず だね。", "Everybody is so good at taking one step back."),
      ]),
    ],
    remark: F("happy", "ぼく、いって みようかな。ちょっと だけ、そーっと。", "Maybe I'll go. Just a little hug. Very carefully."),
  },
  {
    id: "pizza-lunch",
    by: "pizza",
    released: "2026-12-16",
    place: N("たびさきの しょくどう", "A restaurant on the road"),
    likes: 7230,
    caption: N("この まちの ひるやすみ：45ふん。みじかい！ ほし 2つ。ぼくは 3じかん たべた。みせは 2かい しまった。", "Lunch break in this town: 45 minutes. Too short! Two stars. I ate for three hours. The restaurant closed twice."),
    tags: [N("ひるごはんで きめる", "judgedbylunch"), N("マンマミーア", "mammamia"), N("3じかん", "threehours")],
    about: "Pizza Mochi behind a checked tablecloth and a tower of empty plates, between two clocks showing 12:00 and 15:00. It reviews the whole town by its lunch break, and stayed at the table for three hours.",
    comments: [
      C("rocket", 420, "3じかん！？ ぼくなら 4ふんで たべる。もっと はやく できる。", "Three hours!? I'd eat that in four minutes. Could be faster.", [
        R("pizza", "きみは この まえ 4ふんで かえった。しつれい だし、しんきろく だ。", "You left after four minutes last time. It was rude, and it was a record."),
      ]),
      C("fox", 733, "パイナップル のせたら、もっと はえるよ？", "It would look even better with pineapple on top, you know?", [
        R("pizza", "（ピザもちは へやを でました）", "(Pizza Mochi has left the room.)"),
      ]),
      C("ramen", 398, "3じかんも あったら めんが のびる。が、よく くう やつは きらいじゃ ない。", "Three hours and my noodles would be soup. Still, I don't mind someone who eats properly."),
      C("gelato", 215, "デザートは べつばら だよね、いとこ。", "There's always room for dessert, isn't there, cousin."),
    ],
    remark: F("hungry", "3じかんの ごはん… しゃしん なんまい ぶん だろう。", "A three-hour meal... How many photos' worth is that?"),
  },
  {
    id: "dj-soldout",
    by: "dj",
    released: "2026-12-16",
    place: N("ディスコ ホール", "The disco hall"),
    likes: 8101,
    caption: N("さくやの パーティー、だいせいこう。20じ ちょうどに おひらき。さいごの きょくで ぜんいん ねた。まんぞくど 100％。（アンケートは ねごと）", "Last night's party: a triumph. Over at 20:00 sharp. Everyone fell asleep during the last song. Satisfaction: 100%. (The survey was answered in their sleep.)"),
    tags: [N("こもりうた リミックス", "lullabyremix"), N("20じ まで", "overbyeight"), N("ミラーボール 80こ", "80mirrorballs")],
    about: "Disco Mochi at its turntable under a mirror ball, the clock at 20:00, and on the dance floor its whole audience fast asleep under blankets, Koala Mochi among them. The party that 'everyone loved' put every guest to sleep, as planned.",
    comments: [
      C("owl", 560, "こんしゅうの くじょう、おくりました。なお、あしで リズムは とって いません。", "This week's complaint has been sent. For the record, I was not tapping my foot.", [
        R("dj", "まどから みえてたよ。", "I could see you through the window."),
      ]),
      C("carnival", 344, "まだ おどれた のに！ 20じは はやい！", "I could have danced on! Eight is too early!", [
        R("dj", "ドラムロールは あしたの ぶんに とっといて。", "Save the drum roll for tomorrow."),
      ]),
      C("cuckoo", 610, "20じ 0ふん 0びょう。うつくしい。", "20:00 and zero seconds. Beautiful."),
      C("koala", 290, "さいごの きょく、ほし 5つ。きいた ところ までは。", "Five stars for the last song. As far as I heard it."),
    ],
    remark: F("sleepy", "20じに おわるの、いいな。ぼくも 21じには ねむい もん。", "Finishing at eight sounds good. I'm sleepy by nine myself."),
  },

  // ------------------------------------------------------------------ 2026-12-17
  {
    id: "volcano-onsen",
    by: "volcano",
    released: "2026-12-17",
    place: N("かざんの おんせん やど", "The volcano's hot-spring inn"),
    likes: 4950,
    caption: N("ほんじつの おゆ：41ど。きげんは ふつう。おこって ないよ。コメントらんに「おちついて」と かくのは、やめて ください。おゆが あつく なります。", "Today's water: 41 degrees. Mood: normal. I am not angry. Please stop writing 'calm down' in the comments. It heats the water."),
    tags: [N("おんせん", "hotspring"), N("おこって ない", "notangry"), N("300ねん", "300years")],
    about: "Volcano Mochi up to its chin in its own hot spring, eggs boiling in a basket, beside a thermometer at 41 degrees and a sign forbidding the words 'calm down'. The water is heated by its mood, and the comments are about to heat it.",
    comments: [
      C("pyramid", 388, "わかい もんは げんきで いいのう。", "Ah, the young ones. So full of energy.", [
        R("volcano", "…ぼくの ほうが としうえ。", "...I am the older one."),
        R("pyramid", "わしは 4500さい じゃ。", "I am 4,500 years old."),
        R("volcano", "（42ど）", "(42 degrees)"),
      ]),
      C("rocket", 240, "おちつい", "Calm d", [
        R("volcano", "（43ど）", "(43 degrees)"),
      ]),
      C("snowman", 512, "てがみ とどいた。あったかかった。", "Your letter came. It was warm."),
    ],
    remark: F("worried", "おこって ないって いってる から、おこって ないんだよ。…たぶん。", "It says it isn't angry, so it isn't. ...Probably."),
  },
  {
    id: "windmill-opinion",
    by: "windmill",
    released: "2026-12-17",
    place: N("チューリップ ばたけ", "The tulip field"),
    likes: 3122,
    caption: N("けさの コラム：とうこうは まいにち すべき。…かぜむきが かわった：とうこうは ひかえめに すべき。どちらも わたしの いけん です。", "This morning's column: one should post every day. ...The wind has changed: one should post sparingly. Both are my opinion."),
    tags: [N("かぜむき しだい", "dependsonthewind"), N("まっすぐ", "perfectlystraight"), N("りょうろん", "bothsides")],
    about: "Windmill Mochi among tulips planted in rows so straight there is a ruler laid along them, under a signpost whose two arms point in opposite directions: 'daily' and 'sparingly'. Its column has taken both sides in one caption.",
    comments: [
      C("sunflower", 301, "けっきょく、どっち？", "So which is it?", [
        R("windmill", "かぜに きいて。", "Ask the wind."),
      ]),
      C("pretzel", 266, "わかります。ひとことでは いえない。", "I understand. It cannot be said in one word.", [
        R("windmill", "いえる。…いえない。", "It can. ...It cannot."),
      ]),
      C("balloon", 180, "けさの かぜ、にし から 3メートル。やさしくて よかった。", "This morning's wind: west, 3 metres. Gentle. Lovely.", [
        R("windmill", "つよい ほうが いい。あした、また かくにん しよう。", "Stronger is better. Let us check again tomorrow."),
      ]),
      C("mochi", 12, "2つの いけんを あかい いとで むすんだら、つながった。こたえは てんき。", "I joined the two opinions with red string and they connect. The answer is the weather."),
    ],
    remark: F("curious", "どっちも って ずるい。でも ぼくも おやつは どっちも ほしい。", "Having both isn't fair. Then again, I want both snacks too."),
  },
  {
    id: "fox-beauty",
    by: "fox",
    released: "2026-12-17",
    place: N("ゆきの じんじゃ", "The shrine in the snow"),
    likes: 9876,
    caption: N("じんじゃで みかけた なぞの びじん。だれ かしら。キツネ では ない と おもう。", "A mysterious beauty, spotted at the shrine. Who could it be? I do not think it is a fox."),
    tags: [N("なぞの びじん", "mysteriousbeauty"), N("ばけて ない", "notadisguise"), N("しっぽは きに しないで", "nevermindthetail")],
    about: "A figure in a big sun hat and dark glasses poses under the red gate of the shrine in the snow, photographed 'by a passer-by'. It is Fox Mochi in a disguise, posting about itself, and its tail is in full view.",
    comments: [
      C("hedgehog", 1422, "キツネもち、あたらしい ぼうし にあうね！", "Fox Mochi, the new hat suits you!", [
        R("fox", "…ばれてる？", "...You can tell?"),
      ]),
      C("wizard", 380, "へんしんの じゅもん なら、あした きく やつが ある。", "If it's a disguise you want, I have a spell. It works tomorrow.", [
        R("fox", "きょう ばけて きょう ばれる ほうが、まだ まし。", "I would rather be found out today, thank you."),
      ]),
      C("sakura", 644, "しっぽ、でてる わよ。3がつの れんしゅうでは ださないで。", "Your tail is showing, dear. Keep it out of the rehearsals in March."),
      C("owl", 705, "「キツネ では ない と おもう」。「おもう」の ところが あやしい。", "'I do not THINK it is a fox.' It is the 'think' that gives it away."),
    ],
    remark: F("embarrassed", "しっぽ… いわない ほうが いい のかな。ぼくは きづいた けど。", "The tail... Should I not mention it? I did notice."),
  },

  // ------------------------------------------------------------------ 2026-12-18
  {
    id: "astronaut-view",
    by: "astronaut",
    released: "2026-12-18",
    place: N("つき", "The Moon"),
    likes: 12480,
    caption: N("しょくばからの ながめ。まどぎわの せき。うらやましい でしょう。…かえりたい。", "The view from my workplace. A window seat. You must be so jealous. ...I want to go home."),
    tags: [N("つき", "moon"), N("まどぎわ", "windowseat"), N("たかい ところ にがて", "afraidofheights")],
    about: "The Earth, blue over the grey horizon of the moon, with Moonlight Mochi standing small on the surface beside a stack of postcards it cannot post. The view everybody envies is the one it would give anything to leave. Mushroom Mochi has somehow turned up in the bottom corner, on the moon.",
    comments: [
      C("rocket", 866, "らいしゅう むかえに いく！ こんどこそ！", "I'm coming to get you next week! This time for sure!", [
        R("astronaut", "3ねん まえ から きいてる。にもつは まとめて ある。", "I have been hearing that for three years. My bag is packed."),
      ]),
      C("wizard", 420, "いい しごと だなあ。あ、そこの ほし、うごかない ように もってて。", "What a wonderful job. Oh, and hold that star still for me, would you.", [
        R("astronaut", "…はあ。", "...(sighs)"),
      ]),
      C("owl", 377, "2じに てを ふった。きろく した。", "I waved at 02:00. It is in the log."),
      C("mushroom", 1905, "ひだりしたに いるの、ぼく。きのう までは いなかったよ。", "That's me in the bottom left. I wasn't there yesterday.", [
        R("astronaut", "どうやって きたの。", "How did you get here."),
      ]),
    ],
    remark: F("sad", "かえりたいの… ぼくが むかえに いけたら いいのに。", "It wants to go home... I wish I could go and fetch it."),
  },
  {
    id: "carnival-haul",
    by: "carnival",
    released: "2026-12-18",
    place: N("だいどころ", "My kitchen"),
    likes: 4388,
    caption: N("ヘルシーな かいもの。にんじん 1ぽん（しゅやく）。のこりは… しょうこ ひん です。たんてい には とうぶんが いる。", "A healthy shop. One carrot (the star). The rest is... evidence. A detective needs sugar."),
    tags: [N("ヘルシー", "healthy"), N("にんじん", "carrot"), N("そうさ ちゅう", "underinvestigation")],
    about: "A table heaped with sweets, and in the middle, on its own little stand under a ribbon, one carrot. Carnival Mochi's 'healthy haul' is nine parts sweets and one part a single carrot.",
    comments: [
      C("panda", 502, "……（メモを すべらせる）「しー」", "... (slides a note across) 'shh'"),
      C("pinata", 366, "あめ なんて、かくして ないよ。", "I am not hiding any sweets.", [
        R("carnival", "あやしい！ まだ なにも きいて ない のに！", "Suspicious! I haven't even asked yet!"),
      ]),
      C("chef", 140, "にんじんは 14こうてい で しあげるべき。", "The carrot should be finished in 14 steps."),
      C("dj", 233, "あまい もの たべたら、20じには ねてね。", "After all that sugar, be in bed by eight."),
    ],
    remark: F("happy", "にんじん 1ぽんで ヘルシー なら、ぼくも ヘルシー だ。", "If one carrot makes it healthy, then I'm healthy too."),
  },
  {
    id: "pyramid-throwback",
    by: "pyramid",
    released: "2026-12-18",
    place: N("さばく（4500ねん まえ）", "The desert (4,500 years ago)"),
    likes: 4500,
    caption: N("むかしの いちまい。わしが わかい ころ。この ころは わしも「あたらしい」と いわれて おった。いまの わかい もんは すぐ とうこう する。わしは 4500ねん まった。", "An old photograph. Me, when I was young. In those days they called ME 'new'. The young ones today post at once. I waited 4,500 years."),
    tags: [N("わかい ころ", "wheniwasyoung"), N("さんかく", "triangle"), N("コーン では ない", "notacone")],
    about: "A brown, scratched 'old photograph' of a very small Pyramid Mochi in the desert, captioned 4,500 years ago. In the background of the photo is Volcano Mochi, already there: proof in their old argument about which of them is older.",
    comments: [
      C("volcano", 933, "その しゃしんの うしろの やま、ぼく。もう いた。", "The mountain at the back of that photo is me. I was already there.", [
        R("pyramid", "…きおくに ないのう。", "...I have no memory of that."),
      ]),
      C("owl", 812, "4500ねん まえに カメラは ありません。", "There were no cameras 4,500 years ago.", [
        R("pyramid", "しー。", "Shh."),
      ]),
      C("mochi", 12, "さんかく… つまり やじるし… つきを さして いる！？", "A triangle... so, an arrow... pointing at the moon!?", [
        R("pyramid", "てんき じゃよ。", "It is the weather, child."),
      ]),
    ],
    remark: F("surprised", "4500ねん… ぼくは うまれて まだ すこし。だいせんぱい だ。", "4,500 years... I've only just been born. That's a very big senior."),
  },

  // ------------------------------------------------------------------ 2026-12-19
  {
    id: "mochi-plain",
    by: "mochi",
    released: "2026-12-19",
    place: N("つくえの まんなか", "The exact middle of the desk"),
    likes: 12,
    caption: N("しろい ごはん。まんなかに おいた。いじょう。…「いいね」が いつも 12で とまるのは、だれかの いんぼう だと おもう。", "White rice. Placed in the exact middle. That is all. ...I believe somebody is behind my likes always stopping at 12."),
    tags: [N("ふつう", "normal"), N("しろ", "white"), N("しんじつ", "thetruth")],
    about: "A bowl of plain white rice placed in the exact middle of a plain table, with measuring lines to prove it is the middle. Plain Mochi's posts always get exactly 12 likes, which it takes for a plot.",
    comments: [
      C("rocket", 3004, "ぼくの あさ 4じの とうこうは 3000 いいね。まあ、きみは きみの ペースで。", "My 4 a.m. post has 3,000 likes. But you go at your own pace.", [
        R("mochi", "まけて ない。まだ ろんそう ちゅう。", "I have not lost. The argument is still going."),
      ]),
      C("cuckoo", 420, "たれこみ、うけとり ました。ぶんるい：てんき。", "Tip received. Filed under: weather."),
      C("sushi", 610, "ごはん だけ…？ うえに なにも のって ない じんせい。", "Only rice...? A life with nothing on top.", [
        R("mochi", "ふつうが いちばん むずかしい。", "Being normal is the hardest thing."),
      ]),
      C("panda", 388, "……（いいね）", "... (likes it)"),
    ],
    remark: F("happy", "ぼくが「いいね」したら 13に なるね。おして いい？", "If I like it, that makes 13. Can we press it?"),
  },
  {
    id: "takoyaki-queue",
    by: "takoyaki",
    released: "2026-12-19",
    place: N("まつりの やたい", "The festival stall"),
    likes: 6677,
    caption: N("きょうも まんいん おんれい！ れつの 3ばんめに、ぼうしを かぶった こうきゅうな だれかさんが おるけど、だれとは いわへん。", "Packed again today, thank you! Third in the queue there is a certain luxurious somebody in a hat, but I'm not saying who."),
    tags: [N("まつり", "festival"), N("ソース おおめ", "extrasauce"), N("だれとは いわへん", "namingnonames")],
    about: "Takoyaki Mochi's festival stall with a queue of three. The third customer wears a big hat and dark glasses and is unmistakably Toro Mochi, who calls takoyaki 'street food' in public and queues for it in disguise.",
    comments: [
      C("sushi", 2210, "しらない ひと です。", "I do not know that person.", [
        R("takoyaki", "じか、きいても ええ？", "Mind if I ask the market price?"),
        R("sushi", "…おつりは いりません。", "...Keep the change."),
      ]),
      C("lighthouse", 1777, "トロもち だったよ。トロもち だったよ。トロもち だったよ。", "It was Toro Mochi. It was Toro Mochi. It was Toro Mochi."),
      C("taco", 344, "ぼくも ならんだ！ なまえを まちがえられた！ たのしい！", "I queued too! They got my name wrong! What fun!"),
      C("ramen", 420, "やきたてを まつ れつ、わるく ない。しゃしんは あとに しろよ。", "A queue for something hot off the plate. Not bad. Photos later, mind."),
    ],
    remark: F("curious", "だれとは いわない って、ほとんど いってる よね。", "'Not saying who' is pretty much saying who, isn't it."),
  },
  {
    id: "wizard-tomorrow",
    by: "wizard",
    released: "2026-12-19",
    place: N("ほしぞらの した", "Under the stars"),
    likes: 5310,
    caption: N("きょうの しゃしんを とる じゅもんを となえた。しゃしんは あした でます。これは きのうの ぶん。（ほしの なまえ：ビスケット）", "I have cast the spell that takes today's photo. The photo will arrive tomorrow. This one is yesterday's. (The star is called Biscuit.)"),
    tags: [N("あした", "tomorrow"), N("じゅもん", "spell"), N("うしろ はんぶん わすれた", "forgotthesecondhalf")],
    about: "A night sky with one star labelled Biscuit, stamped as yesterday's photo, and beside it an empty dotted frame labelled 'today's: tomorrow'. Starlight Mochi's spells all work one day late, so its feed is always a day behind.",
    comments: [
      C("fox", 512, "わたしの しゃしんは きょう とれる けど？", "My photos come out the same day, you know.", [
        R("wizard", "きみのは きょう ばれる。", "And you get found out the same day."),
      ]),
      C("astronaut", 640, "ビスケット、きのう ふいて おいた。", "I dusted Biscuit yesterday."),
      C("sloth", 733, "あした でも はやい ほう だよ。", "Tomorrow is still on the quick side."),
      C("painter", 221, "その よぞら、7しょく ぜんぶ ぬって いい？", "May I paint that night sky in all seven colours?", [
        R("wizard", "ちゃいろに なる から、だめ。", "No. It will come out brown."),
      ]),
    ],
    remark: F("excited", "あしたの しゃしん、いっしょに みようね。わすれないでね。", "Let's look at tomorrow's photo together. Don't forget."),
  },
  // ------------------------------------------------------------------ 2026-12-21
  // The scene "face-manju" (the episode of that name, the map spot `volcano`, the lesson `faces-everywhere`, the
  // badges manju-face-painter / thing-namer / sorry-sayer): things with faces are getting more love than the cast.
  {
    id: "ramen-face-bowl",
    by: "ramen",
    released: "2026-12-21",
    place: N("きぶんの やたい", "The Whenever Stall"),
    likes: 3120,
    caption: N("きゃくが ナルトと たまごで かおを つくって、しゃしんを 14まい とった。かおを つくるな。のびる。…けすのも なんだから、のせて おく。", "A customer made a face out of the fishcake and the egg, and took 14 photos. Do not make faces. It goes soft. ...Seemed a shame to delete it, so here it is."),
    tags: [N("たべるのが さき", "eatfirst"), N("かおを つくるな", "nofaces"), N("のびる", "itgoessoft")],
    about: "A bowl of ramen seen from above, its toppings arranged into a smiling face: two fishcake swirls for eyes, two halves of egg for cheeks, a slice of pork for the mouth. A counter says it is photo 14. Ramen Mochi scowls in the corner. Its rule is 'eat first, photos later', and it has just posted a photo of noodles going soft.",
    comments: [
      C("chef", 1480, "ナルトの かくど、あと 2ど みぎ です。…いえ、いった ことは ありません。", "The fishcake wants 2 degrees to the right. ...Not that I have ever been there.", [
        R("ramen", "チャーシュー ついか な。", "That'll be extra pork, then."),
      ]),
      C("croissant", 911, "しゃしんは あと、では なかった かしら。わたしは あした たべに いく つもり。たぶん。", "Photos later, I thought it was? I mean to come and eat tomorrow. Probably.", [
        R("ramen", "これは きろく だ。しゃしん じゃない。", "This is a record. Not a photo."),
      ]),
      C("donut", 702, "きんきゅう じたい です！ ラーメンと めが あいました！ たべられません！", "This is an EMERGENCY! The ramen looked at me! I cannot eat it!", [
        R("ramen", "くえ。", "Eat."),
      ]),
      C("pizza", 388, "かおが あっても ひるごはんは ひるごはん。スコアは 1たい 1の まま だよ。", "Face or no face, lunch is lunch. The score stays at one all."),
    ],
    remark: F("worried", "ラーメンが わらってる…。ぼくも たべられない かも。", "The ramen is smiling... I might not be able to eat it either."),
  },
  {
    id: "lighthouse-cone",
    by: "lighthouse",
    released: "2026-12-21",
    place: N("とうだいの がけ", "The lighthouse cliff"),
    likes: 2044,
    caption: N("がけの コーンに なまえが ついた。「コンちゃん」。たんじょうびも ある。ファンも いる。こっちは まいばん ひかって いる。ひかって いる。ひかって いる。", "The cone on the cliff has a name now. 'Coney'. It has a birthday. It has fans. I light up every night. Every night. Every night."),
    tags: [N("コンちゃん", "coney"), N("こっちも みて", "lookatmetoo"), N("まいばん ひかってる", "everynight")],
    about: "The cliff by the lighthouse. In front, a striped traffic cone with a drawn-on smiling face, a name tag (Coney), a party hat and a pile of fan letters with hearts. Behind it, small and at the edge of the picture, Lighthouse Mochi, which has guarded the coast every night and has no fan letters.",
    comments: [
      C("pyramid", 1210, "さんかくの ものを コーンと よぶで ない。…ん、それは コーン じゃな。しつれい した。", "One does not call a three-cornered thing a cone. ...Ah. That IS a cone. My apologies."),
      C("cactus", 996, "ぼくは かんばんを もって たってる。ファン：0。コーンに まけた。", "I stand here holding a sign. Fans: 0. Beaten by a cone.", [
        R("lighthouse", "みてるよ。みてるよ。みてるよ。", "I see you. I see you. I see you."),
      ]),
      C("penguin", 540, "オレンジに しろの しま。せいそう とは みとめません。ぼうしは よろしい。", "Orange with white stripes. I cannot accept that as formal dress. The hat is acceptable."),
      C("whale", 1630, "コンちゃん、うみからも みえるよ。…とうだいさんの ひかりは、もっと とおくから みえるよ。", "I can see Coney from the sea. ...I can see your light from much further away."),
    ],
    remark: F("curious", "コンちゃん かわいい。でも とうだいもちの ひかりも すきだよ。", "Coney is cute. But I like Lighthouse Mochi's light too."),
  },
  {
    id: "pretzel-mascot",
    by: "pretzel",
    released: "2026-12-21",
    place: N("ニュースの おてんき コーナー", "The news, weather corner"),
    likes: 1377,
    caption: N("まちの マスコットに まんじゅうが えらばれました。あれは たべもの でしょうか、ともだち でしょうか。ひとことでは いえません。あすの てんきも、ひとことでは いえません。", "A steamed bun has been voted the town's mascot. Is it food, or is it a friend? That cannot be said in one word. Neither can tomorrow's weather."),
    tags: [N("ふくざつ", "complicated"), N("たべもの か ともだち か", "foodorfriend"), N("ひとことでは いえません", "notinoneword")],
    about: "The weather corner of Mochi News 7. Pretzel Mochi stands by a board that should show the forecast and instead shows the mascot, a bun with a crown, between two columns: FOOD and FRIEND, with a tick half in each. Tomorrow's weather, in the corner, is sun, cloud and rain all at once.",
    comments: [
      C("cuckoo", 870, "40びょうに おさめて ください。きょうは 3ぷん 12びょう でした。", "Please keep it to 40 seconds. Today it ran to 3 minutes 12."),
      C("volcano", 1105, "たべものだ。そう つくった。…おこって ないよ。まだ。", "It is food. I made it as food. ...I'm not angry. Yet.", [
        R("pretzel", "その「まだ」が、いちばん ふくざつ です。", "That 'yet' is the most complicated part."),
      ]),
      C("windmill", 623, "ともだち だね。…いや、たべもの かな。かぜむき しだい。", "A friend, clearly. ...Or food. Depends which way the wind blows."),
      C("gelato", 918, "ともだち。めが あって とけた から、まちがい ない〜。", "A friend. Our eyes met and I melted, so I'm sure of it."),
    ],
    remark: F("curious", "たべものと ともだち、りょうほう じゃ だめ なのかな。", "Food AND friend... can't it be both?"),
  },
]);

export const POST_IDS = Object.freeze(POSTS.map((post) => post.id));
export const postOf = (id) => POSTS.find((post) => post.id === id) ?? null;

/** "YYYY-MM-DD" of a moment, in UTC as the release days of Mochi TV are. */
export const dayKey = (now) => new Date(now).toISOString().slice(0, 10);

/** The posts that are out at `now`, newest first; of two from the same day, the one written later comes first. */
export function timeline(now) {
  const today = dayKey(now);
  return POSTS.map((post, at) => ({ post, at }))
    .filter(({ post }) => post.released <= today)
    .sort((a, b) => b.post.released.localeCompare(a.post.released) || b.at - a.at)
    .map(({ post }) => post);
}

/** How many posts came out after the day the player last opened the app (`read`, "YYYY-MM-DD" or nothing). */
export function unread(read, now) {
  return timeline(now).filter((post) => post.released > (read ?? "")).length;
}

/** Every comment under a post, replies counted too. */
export const commentCount = (post) => post.comments.reduce((sum, comment) => sum + 1 + comment.replies.length, 0);
