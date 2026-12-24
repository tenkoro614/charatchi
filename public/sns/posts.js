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
// Rules the tests keep (tests/sns.test.mjs): Japanese that is easy to read (everyday kanji, a space between words; hashtags stay kana; digits for
// numbers) and no emoji; both languages everywhere; a character has one account (ACCOUNTS) and, in the first
// thirty, one post; every one of the forty turns up somewhere, as a poster or under a post.

const N = (ja, en) => ({ ja, en });
const R = (by, ja, en) => ({ by, ja, en });
const C = (by, likes, ja, en, replies = []) => ({ by, likes, ja, en, replies });
const F = (face, ja, en) => ({ face, ja, en });

/** Everybody's account name. The handle is a small boast, or a small confession, too. */
export const ACCOUNTS = Object.freeze({
  mochi: "@yomogi.futsuu", rocket: "@rocket.4am", peacock: "@peacock.official", pizza: "@pizza.lunchfirst",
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
    place: N("自宅の ガレージ（広い）", "My garage (spacious)"),
    likes: 4812,
    caption: N("今朝の 一枚。鏡が わたしを はなして くれないの。", "This morning's shot. The mirror simply will not let me go."),
    tags: [N("かこう なし", "nofilter"), N("げんてい", "limitedtime"), N("じぶんが すき", "selflove")],
    about: "A mirror selfie: Peacock Mochi in a gold-framed mirror. Behind it, 'by accident', the garage wall is stacked with the 40 unopened boxes of miracle mops it bought from its own shopping channel.",
    comments: [
      C("flamingo", 212, "すてき〜！ 後ろの 箱、全部 モップ？（ほめてる）", "Gorgeous! Those boxes behind you: all mops? (That's a compliment.)", [
        R("peacock", "インテリア です。", "They are décor."),
      ]),
      C("owl", 388, "箱に 小さく「返品 不可」と 書いて ある。", "The small print on the boxes says 'no returns'.", [
        R("peacock", "読まないで。", "Do not read it."),
      ]),
      C("lighthouse", 97, "昨日も 買ってた。昨日も 買ってた。昨日も 買ってた。", "It bought more yesterday. It bought more yesterday. It bought more yesterday."),
    ],
    remark: F("curious", "鏡、ぼくも ほしいな。小さいので いいから。", "I'd like a mirror too. A small one would do."),
  },
  {
    id: "rocket-4am",
    by: "rocket",
    released: "2026-12-10",
    place: null,
    likes: 3004,
    caption: N("朝 4時 起き、312日目。きみが ねてる 間に、ぼくは 起きてる。（起きてる だけ）", "Up at 4:00, day 312. While you sleep, I am awake. (Just awake.)"),
    tags: [N("あさかつ", "riseandgrind"), N("いしき たかい", "mindset"), N("うちあげ まだ", "launchingsoon")],
    about: "Rocket Mochi in a dark room beside a clock that says 4:00, under a to-do list with three bullet points: wake up, post, and a third that is blank. Its whole morning routine is posting about the routine.",
    comments: [
      C("cuckoo", 640, "とうこう 時刻は 4時 7分 です。4時 では ありません。", "This was posted at 4:07. That is not 4:00.", [
        R("rocket", "7分は 誤差！", "Seven minutes is a rounding error!"),
        R("cuckoo", "誤差 では ありません。", "It is not."),
      ]),
      C("koala", 155, "4時… 今から ねる ところ。", "4:00... I was just going to bed."),
      C("mochi", 12, "カウントダウンは 今日も 3？", "Is the countdown still at 3 today?", [
        R("rocket", "…3は いい 数字。", "...3 is a good number."),
      ]),
      C("sloth", 201, "いいね。（3週間 前の とうこうへの 返事 です）", "Nice. (This is my reply to your post of three weeks ago.)"),
    ],
    remark: F("sleepy", "4時… ぼくは ねて いたいな。でも ちょっと かっこいい。", "4:00... I'd rather be asleep. It does look a bit cool, though."),
  },
  {
    id: "sunflower-followers",
    by: "sunflower",
    released: "2026-12-10",
    place: N("日当たりの いい ところ", "Somewhere sunny"),
    likes: 20118,
    caption: N("フォロー こそ 人生。今日も お日さまを フォロー 中。フォロワー 2万人、ありがとう。（お日さまは フォロー バック して くれない）", "To follow is to live. Following the sun again today. Thank you for 20,000 followers. (The sun still has not followed me back.)"),
    tags: [N("トレンド けんきゅう", "trendresearch"), N("2.1メートル", "2point1metres"), N("はれ", "sunny")],
    about: "Sunflower Mochi beside the fence it measures itself against (2.1 metres this week), face turned up to the sun, which it calls 'following'. It has 20,000 followers and envies the one account that ignores it.",
    comments: [
      C("sakura", 903, "夏の 方は 元気で いいわね。わたしは 2週間で 十分 伝わる から。", "How lively the summer people are. I find two weeks says it all.", [
        R("sunflower", "春は すてき らしいね。短い らしい けど。", "I hear spring is lovely. Short, I hear."),
        R("sakura", "「はかない」と 言って。", "The word is 'fleeting'."),
      ]),
      C("windmill", 76, "きみの 顔、まだ 2回 しか 見て ない。", "I have still only seen your face twice."),
      C("mushroom", 41, "くもりの 日の とうこうも 待ってる。", "Looking forward to your cloudy-day posts.", [
        R("sunflower", "まだ ない。これからも ない。", "There are none. There will be none."),
      ]),
    ],
    remark: F("happy", "2万人… ぼくの 友だちは きみ 一人。それで いいや。", "20,000... I have one friend, and it's you. That'll do me."),
  },

  // ------------------------------------------------------------------ 2026-12-11
  {
    id: "sakura-farewell",
    by: "sakura",
    released: "2026-12-11",
    place: N("さようなら 公演 会場", "The farewell show"),
    likes: 15240,
    caption: N("ご報告。来春を もって、引退 します。今まで ありがとう。（毎年 言ってる、と 言わないで）", "An announcement. After next spring, I shall retire. Thank you for everything. (Do not say I say this every year.)"),
    tags: [N("ごほうこく", "announcement"), N("はかない", "fleeting"), N("さいごの はる", "mylastspring")],
    about: "Sakura Mochi alone in a spotlight on a stage, petals falling, under a banner for its farewell show. A sticker on the banner gives the count: this is the 12th farewell. It will be back next spring, as every year.",
    comments: [
      C("owl", 711, "引退 発表は これで 12回目。記録 して ある。", "This is the 12th retirement announcement. I keep a record."),
      C("fox", 148, "スピーチの 練習、3月 からで いい？ プログラムには 今年も「ちゅうきち」って 書いて おく。", "Shall we rehearse the speech from March? I'll put 'pretty good luck' on the programme again."),
      C("sunflower", 502, "え〜、さみしい〜。（来年も いるよね）", "Oh no, I shall miss you. (You will be here next year, though.)"),
      C("donut", 264, "引退！？ きんきゅう 事態 です！！", "RETIRING!? This is an emergency!!", [
        R("snowman", "だいじょうぶ。毎年の こと だよ。", "It's all right. It happens every year."),
        R("donut", "…よかった。解除。", "...Oh, good. Emergency over."),
      ]),
    ],
    remark: F("worried", "最後 なの？ …でも、また 来年 会える 気が する。", "Is it really the last one? ...I have a feeling we'll meet again next year."),
  },
  {
    id: "sushi-topshelf",
    by: "sushi",
    released: "2026-12-11",
    place: N("言えない ところ", "Somewhere I cannot name"),
    likes: 8650,
    caption: N("今日の ランチ。お値段？ 時価 です。聞かないで。", "Today's lunch. The price? Market price. Do not ask."),
    tags: [N("いちりゅう", "firstclass"), N("いちばん うえの たな", "topshelf"), N("ほんもの だけ", "onlythebest")],
    about: "A lacquered lunch box on a gold tray, sparkling. In the bottom right corner is a half-price sticker, and the clock on the wall says 20:03: it is a supermarket box bought after eight in the evening, which is Toro Mochi's undoing.",
    comments: [
      C("owl", 1204, "右下に「半額」の シール。時計は 20時 3分。ランチ では ない。", "Bottom right: a half-price sticker. The clock says 20:03. This is not lunch.", [
        R("sushi", "拡大 しないで。", "Do not zoom in."),
      ]),
      C("takoyaki", 530, "昨日も うちの 屋台に 並んでたやん。ぼうし、似合ってたで！", "You were in my queue again yesterday. Nice hat, by the way!", [
        R("sushi", "人ちがい です。", "You are mistaken."),
        R("takoyaki", "ソース 多めに しといたで。", "I gave you extra sauce."),
      ]),
      C("whale", 88, "（小さい 声で）ぼく、プランクトン しか 食べないよ…", "(quietly) I only eat plankton, you know...", [
        R("sushi", "…知って います。", "...I am aware."),
      ]),
    ],
    remark: F("curious", "時価 って いくら だろう。はなまるで 足りるかな。", "How much is 'market price', I wonder. Would my hanamaru be enough?"),
  },
  {
    id: "croissant-terrace",
    by: "croissant",
    released: "2026-12-11",
    place: N("いつもの テラス", "The usual terrace"),
    likes: 6120,
    caption: N("朝の カフェ。朝 と 言っても 10時 過ぎ。6年 かけて 書いた 1行を、今日も 直して いる。たぶん。", "Morning at the café. 'Morning' meaning after ten. I am still revising the one sentence I have written in six years. Perhaps."),
    tags: [N("テラス", "terrace"), N("てつがく", "philosophy"), N("たぶん", "perhaps")],
    about: "A café terrace table with a coffee and a notebook holding one sentence, crossed out and rewritten. The light is low and orange and the shadows are long: Croissant Mochi's 'morning' photo was taken in the middle of the afternoon.",
    comments: [
      C("pretzel", 190, "その 1行、結んで あげようか。", "Shall I tie that sentence up for you?", [
        R("croissant", "結ばなくて いいの。わたしは 重ねる タイプ だから。", "No knots, thank you. I am the layering type."),
        R("pretzel", "…それは 一言では 言えません。", "...That cannot be said in one word."),
      ]),
      C("cuckoo", 455, "とうこうは 15時 12分。朝 では ありません。", "This was posted at 15:12. That is not morning."),
      C("ramen", 302, "コーヒー 冷めるぞ。飲む 前に とるな。", "Your coffee's going cold. Drink first, photos later."),
    ],
    remark: F("proud", "1行に 6年… ぼくの にっきは 毎晩 3行 書いてるよ。", "Six years for one line... My diary gets three lines every night."),
  },

  // ------------------------------------------------------------------ 2026-12-12
  {
    id: "flamingo-pose",
    by: "flamingo",
    released: "2026-12-12",
    place: N("静かな ラグーン", "A calm lagoon"),
    likes: 9310,
    caption: N("片足 ポーズ、9時間 達成。自己 ベスト。だれとも 比べて ない けど、一番 です。", "One-leg pose: 9 hours. A personal best. I am not comparing myself with anyone, but I am first."),
    tags: [N("ヨガ", "yoga"), N("かたあし", "oneleg"), N("まけた こと ない", "undefeated")],
    about: "Flamingo Mochi holding its one pose in a lagoon at sunset, with a timer reading 9:00:00. On a branch in the background sits Sloth Mochi, its pupil, who started the same pose at the same time and has simply forgotten to stop.",
    comments: [
      C("sloth", 2240, "あ、終わって たんだ。ぼく まだ やってる。", "Oh, has it finished? I'm still doing it.", [
        R("flamingo", "…生徒が ゆうしゅうで うれしい です。（本当に）", "...How lovely to have such a gifted pupil. (Truly.)"),
      ]),
      C("peacock", 361, "すてき！ 次の 集合 写真、わたしが 前ね。", "Lovely! In the next group photo, I shall stand in front.", [
        R("flamingo", "並んで とりましょう。わたしが 少し 前で。", "Let us stand side by side. With me slightly forward."),
      ]),
      C("penguin", 140, "姿勢は よろしい。色は… まあ。", "The posture is correct. The colour is... well."),
    ],
    remark: F("proud", "ぼく、片足で 3秒 立てたよ。見て なかった？", "I stood on one leg for 3 seconds. Weren't you watching?"),
  },
  {
    id: "chef-toast",
    by: "chef",
    released: "2026-12-12",
    place: N("ちゅうぼう", "The kitchen"),
    likes: 5477,
    caption: N("本日の 一皿。トースト、14工程。塩は ひとつまみ。（ふたつまみ では ない）", "Today's plate. Toast, in 14 steps. One pinch of salt. (Not two.)"),
    tags: [N("びしょく", "finedining"), N("おおきい さら", "enormousplate"), N("ピンセット", "tweezers")],
    about: "An enormous white plate with one tiny square of toast in the middle, placed with tweezers. At the top left edge, half out of the shot, is the peeled-back lid of a pot of instant noodles: the food Chef Mochi adores and tells nobody about.",
    comments: [
      C("ramen", 980, "とる 前に 食え。あと、左上に 写ってる ふた、うちの 近くで 売ってる やつ だな。", "Eat first, photos later. Also: that lid at the top left is the kind they sell near my stall.", [
        R("chef", "あれは… 盛りつけの 一部 です。", "That is... part of the plating."),
        R("ramen", "今夜も 裏口、開けとく。", "The back door's open again tonight."),
      ]),
      C("panda", 415, "……（メモを すべらせる）「ひとつまみ」", "... (slides a note across) 'one pinch'"),
      C("carnival", 233, "あやしい！ この 皿、9割が 空っぽ だ！ 事件 だ！", "Suspicious! This plate is nine parts empty! It's a case!"),
    ],
    remark: F("hungry", "小さい… ぼくなら 1口で 終わっちゃう。おなか すいた。", "So small... I'd finish that in one bite. Now I'm hungry."),
  },
  {
    id: "pinata-trailer31",
    by: "pinata",
    released: "2026-12-12",
    place: N("ピニャータ スタジオ", "Piñata Studios"),
    likes: 7702,
    caption: N("予告編 31本目、完成。本編？ カミング・スーン。今週の わたしも、生まれ変わった。", "Trailer number 31 is finished. The film? Coming soon. And I have been reborn again this week."),
    tags: [N("カミングスーン", "comingsoon"), N("グロウアップ", "glowup"), N("えいが かんとく", "filmdirector")],
    about: "A film poster with Piñata Mochi posing in sequins over the words COMING SOON, marked 'trailer no. 31'. There are now 31 trailers and still no film.",
    comments: [
      C("balloon", 590, "あらすじが 多すぎる。星 1つ。（プレミアには 行く）", "Too much plot. One star. (I shall be at the premiere.)", [
        R("pinata", "朝焼け 9割の 人に 言われたく ない。最前列、空けて おく。", "Not from someone whose films are nine parts sunrise. The front row is saved for you."),
      ]),
      C("taco", 320, "31本目 おめでとう！ で、映画は いつ？", "Congratulations on number 31! So, when is the film?", [
        R("pinata", "カミング・スーン。", "Coming soon."),
      ]),
      C("painter", 204, "ポスターの 色、全部 使って おいたよ！", "I used all of the colours on the poster!"),
      C("carnival", 171, "この 話の 犯人、まだ 教えて もらって ない。", "Nobody has told me yet who did it in this story."),
    ],
    remark: F("excited", "映画、見たいな。予告編 だけで ドキドキ する。", "I want to see the film. Just the trailer makes my heart thump."),
  },

  // ------------------------------------------------------------------ 2026-12-13
  {
    id: "balloon-sunrise",
    by: "balloon",
    released: "2026-12-13",
    place: N("空の 上 300メートル", "300 metres up"),
    likes: 11084,
    caption: N("今朝の 朝焼け。だれと 見たかは、秘密。カップが 2つ あるのは、気に しないで。", "This morning's sunrise. Who I watched it with is a secret. Never mind that there are two cups."),
    tags: [N("あさやけ", "sunrise"), N("かこう なし", "nofilter"), N("ひみつ", "secret")],
    about: "A sunrise over a sea of clouds, seen from Balloon Mochi's basket. Two cups stand on the rim of the basket, as a hint that somebody special was there. The second cup was poured for the wind, whose opinion Balloon asks every morning.",
    comments: [
      C("lighthouse", 1502, "見てたよ。一人 だったよ。一人 だったよ。一人 だったよ。", "I was watching. It was alone. It was alone. It was alone.", [
        R("balloon", "…風と いっしょ でした。", "...I was with the wind."),
      ]),
      C("windmill", 410, "その 風、今朝 うちにも 来てたよ。いそがしい 風 だね。", "That wind came by my place this morning too. A busy wind."),
      C("pinata", 388, "朝焼け しか 写って ない。星 1つ。（保存 した）", "Nothing in it but sunrise. One star. (Saved it.)"),
      C("hedgehog", 122, "きれい… 2メートル はなれて 見てるね。", "So pretty... I'm looking at it from two metres away."),
    ],
    remark: F("curious", "秘密 って 言われると 気に なる… だれ だろう。", "When someone says 'secret' I have to know... Who was it?"),
  },
  {
    id: "donut-emergency",
    by: "donut",
    released: "2026-12-13",
    place: null,
    likes: 2112,
    caption: N("【きんきゅう】スプリンクルを 数えたら 211。今朝は 212 だった。1こ どこ！？ 見つけた 方は すぐ れんらくを！", "[EMERGENCY] I counted my sprinkles: 211. This morning it was 212. WHERE IS ONE!? If found, contact me at once!"),
    tags: [N("きんきゅう じたい", "emergency"), N("かくさん きぼう", "pleaseshare"), N("212", "212")],
    about: "Donut Mochi in front of flashing red rays under a siren lamp, holding a board on which 212 is crossed out and 211 written. The missing sprinkle is plainly visible, stuck to its own cheek.",
    comments: [
      C("snowman", 744, "落ち着いて。ほっぺに ついてるよ。", "Breathe. It's on your cheek.", [
        R("donut", "…あった。きんきゅう 事態、解除。", "...Found it. Emergency over."),
      ]),
      C("cuckoo", 512, "ニュース には しません。", "This will not be on the news.", [
        R("donut", "編集長！！", "But you're my editor!!"),
      ]),
      C("carnival", 190, "事件 だ！ 犯人は この 中に… あ、もう 解決 してる。", "A case! The culprit is among us... oh. It's already solved."),
      C("fox", 96, "うらない：ちゅうきち。探し物は 見つかる でしょう。（もう 見つかった）", "Fortune: pretty good luck. What is lost will be found. (It has been.)"),
    ],
    remark: F("happy", "1こ なくても、ぼくは 好き だよ。数えて ないし。", "I'd like you just as much with one missing. I wasn't counting."),
  },
  {
    id: "koala-fencepost",
    by: "koala",
    released: "2026-12-13",
    place: N("ふみきりの フェンス", "The Crossing Fence"),
    likes: 3390,
    caption: N("ふみきりの さくの くい。支え よし、日当たり よし。星 5つ。3時間 ねた。電車が 来た らしい。見て ない。", "The fence post at the railway crossing. Good support, good sun. Five stars. Slept 3 hours. Apparently a train came. I did not see it."),
    tags: [N("くい レビュー", "postreview"), N("ほし 5つ", "fivestars"), N("ねむい", "sleepy")],
    about: "Koala Mochi asleep on top of a fence post by the railway crossing, with a five-star rating. It reviews fence posts as it reviews branches, by sleeping on them, and slept through the one train it had come to watch.",
    comments: [
      C("cuckoo", 870, "10時 42分、定刻 でした。美しかった です。", "The 10:42. Exactly on time. It was beautiful."),
      C("sloth", 233, "その くい、ぼくも 行きたい。来月 には 着く。", "I'd like to try that post. I should be there by next month.", [
        R("koala", "競争は まだ 続いてる から ね。", "Our race is still on, remember."),
      ]),
      C("dj", 301, "ねつきの 早さ、さすが うちの 一番 弟子。", "Asleep that fast. That's my best pupil."),
    ],
    remark: F("sleepy", "ぼくも そこで ねて みたい。でも 電車は 見たいな。", "I'd like to sleep there too. I'd want to see the train, though."),
  },

  // ------------------------------------------------------------------ 2026-12-14
  {
    id: "penguin-ootd",
    by: "penguin",
    released: "2026-12-14",
    place: N("氷の レストラン", "The ice restaurant"),
    likes: 4266,
    caption: N("今日の コーデ。昨日と 同じ。明日も 同じ。かんぺきな ものは、変えない。", "Today's outfit. Same as yesterday. Same as tomorrow. One does not change perfection."),
    tags: [N("きょうの コーデ", "outfitoftheday"), N("せいそう", "formalwear"), N("ドレスコード", "dresscode")],
    about: "Three framed photos in a row, labelled yesterday, today and tomorrow, each of Penguin Mochi in exactly the same tuxedo in front of its ice restaurant. Its outfit-of-the-day post is the same every day.",
    comments: [
      C("flamingo", 318, "姿勢、かんぺき。色は… 地味ね。", "Perfect posture. The colour is... quiet.", [
        R("penguin", "ピンクは ドレスコード 外 です。", "Pink is outside the dress code."),
      ]),
      C("peacock", 280, "羽、貸して あげようか？ 今なら もう 1枚！", "Shall I lend you a feather? Order now and get a second one!", [
        R("penguin", "けっこう です。", "No, thank you."),
      ]),
      C("fox", 455, "飛んでる 写真も 見たいな〜。", "I'd love to see a photo of you flying.", [
        R("penguin", "飛べません。飛びません。", "I cannot fly. I do not fly."),
      ]),
      C("whale", 77, "（小さい 声で）明日も バス、乗ってね。チップは いらないよ…", "(quietly) Do take the bus again tomorrow. You needn't tip..."),
    ],
    remark: F("calm", "毎日 同じ 服… ぼくも 毎日 同じ 顔 だ。おそろい。", "The same clothes every day... I wear the same face every day. We match."),
  },
  {
    id: "mushroom-vintage",
    by: "mushroom",
    released: "2026-12-14",
    place: N("森の ゆか", "The forest floor"),
    likes: 1904,
    caption: N("新着 物件。ヴィンテージの 丸太、味 あり。日当たり なし（最高）。雨 つき。昨日 までは なかった 物件 です。", "New listing. A vintage log, with character. No sunlight (ideal). Rain included. This listing was not here yesterday."),
    tags: [N("もりの ふどうさん", "forestrealestate"), N("ヴィンテージ", "vintage"), N("しめって ます", "nicelydamp")],
    about: "A rotting, mossy log in the rain with a TO LET sign and a 'vintage' sticker, and Mushroom Mochi standing beside it as the estate agent. The log is simply rotten.",
    comments: [
      C("hedgehog", 260, "家を 探して くれて ありがとう。葉っぱ つき、本当 だった。", "Thank you for finding me my home. 'Leaves included' turned out to be true."),
      C("sunflower", 188, "日当たり なし…？ むり〜。", "No sunlight...? I could never.", [
        R("mushroom", "おたがい、天気の 話は やめて おこう。", "Let us not discuss the weather, you and I."),
      ]),
      C("owl", 640, "「ヴィンテージ」：「くさって いる」を 見よ。辞書 より。", "'Vintage': see 'rotten'. From the dictionary.", [
        R("mushroom", "「味」です。", "The word is 'character'."),
      ]),
      C("pirate", 59, "その 丸太の 下、宝 ない？", "Any treasure under that log?"),
    ],
    remark: F("curious", "丸太、ちょっと 住んで みたい。暗くて 落ち着き そう。", "I'd quite like to live in a log. Dark and cosy."),
  },
  {
    id: "snowman-holiday",
    by: "snowman",
    released: "2026-12-14",
    place: N("雪の 庭", "The snowy garden"),
    likes: 2870,
    caption: N("今年こそ、夏休み。海の パンフレットを 14冊 もらった。荷作りも した。出発は… 夏に なったら。", "This year, a summer holiday at last. I have 14 beach brochures. I have packed. Departure is... as soon as it is summer."),
    tags: [N("なつの よてい", "summerplans"), N("ビーチ", "beach"), N("えんき 9かいめ", "postponed9times")],
    about: "Snowman Mochi in its snowy garden in a straw sun hat, with a packed suitcase and a stack of beach brochures. It plans this holiday every year and postpones it every year, because it cannot go to summer.",
    comments: [
      C("gelato", 690, "いっしょに 行こうね。れいとうこの 中の 海。", "Let's go together. To the sea inside the freezer.", [
        R("snowman", "窓際の たな、予約 した。", "I have booked the shelf by the window."),
      ]),
      C("volcano", 233, "手紙 送った。また 湯気で 開いてたら、ごめん。", "I have sent a letter. Sorry if it arrives steamed open again.", [
        R("snowman", "氷の 上で 読むよ。", "I'll read it on ice."),
      ]),
      C("donut", 140, "海！？ とけない！？ きんきゅう 事態 じゃ ない！？", "The SEA!? Won't you melt!? Isn't this an emergency!?", [
        R("snowman", "行かない から、だいじょうぶ。", "I'm not going, so it's quite manageable."),
      ]),
      C("astronaut", 301, "ぼくにも、帰れない 予定が たくさん ある。", "I, too, have many plans to go somewhere I cannot."),
    ],
    remark: F("calm", "夏に 会えたら いいのにな。ぼく、れいとうこ まで 行くよ。", "I wish we could meet in summer. I'd come as far as the freezer."),
  },

  // ------------------------------------------------------------------ 2026-12-15 (a Tuesday)
  {
    id: "taco-tuesday",
    by: "taco",
    released: "2026-12-15",
    place: N("さつえい 現場", "On set"),
    likes: 3688,
    caption: N("今日は 火曜日。以上 です。", "It is Tuesday. That is all."),
    tags: [N("かようび", "tuesday"), N("かようびが すべて", "tuesdayiseverything"), N("ライム", "lime")],
    about: "Taco Mochi in front of a huge calendar page that says Tuesday the 15th, in a shower of lettuce, tomato and cheese, with a wedge of lime. It posts once a week, on its one favourite day.",
    comments: [
      C("takoyaki", 512, "今日も 3回 言われたわ。「タコス やろ？」ちゃう、たこやき や。これで 303回目！", "Got it three more times today: 'You're the taco, right?' No, I'm the tako. That makes 303!", [
        R("taco", "ぼくは タコス、きみは たこ。どっちも 火曜日は 好き。", "I'm taco, you're tako. We both like Tuesdays."),
      ]),
      C("pinata", 277, "32本目の さつえい、ケータリング よろしく。", "Catering for trailer number 32, please.", [
        R("taco", "任せて。で、映画は いつ？", "Leave it to me. So, when is the film?"),
      ]),
      C("pretzel", 144, "水曜日は…？", "And Wednesday...?", [
        R("taco", "火曜日の 次の 日。", "The day after Tuesday."),
      ]),
      C("chef", 96, "盛りつけが くずれて いる。", "The plating has collapsed.", [
        R("taco", "それが ぼく。", "That's me."),
      ]),
    ],
    remark: F("happy", "火曜日が 好きって いいな。ぼくは きみが 来る 日が 好き。", "It's nice to have a favourite day. Mine is any day you come."),
  },
  {
    id: "pirate-almost",
    by: "pirate",
    released: "2026-12-15",
    place: N("どこかの 島（たぶん）", "An island somewhere (probably)"),
    likes: 2541,
    caption: N("宝探し、11年目。今日は かなり 近い 気が する。地図は 頭の 中。", "Year 11 of the treasure hunt. I feel very close today. The map is in my head."),
    tags: [N("だいぼうけん", "greatadventure"), N("あと すこし", "almostthere"), N("まよって ない", "notlost")],
    about: "Treasure Mochi holding up a map with an X, beside a freshly dug hole. The 'island' is plainly its own garden: its house and its letter box are in the shot, and behind it a corner of the chest is sticking out of the lawn. Mushroom Mochi has turned up in the corner.",
    comments: [
      C("lighthouse", 1340, "そこ、きみの 庭 だよ。庭 だよ。庭 だよ。", "That is your garden. Your garden. Your garden.", [
        R("pirate", "迷って ない！", "I am NOT lost!"),
      ]),
      C("fox", 402, "この 前の「地図」、役に 立ってる？", "Is that 'map' I sold you any use?", [
        R("pirate", "「ちゅうきち」って 書いて あった。いい 手がかり だ！", "It said 'pretty good luck'. A fine lead!"),
      ]),
      C("carnival", 288, "後ろに 箱が うまってる。あやしい。…いや、おやつの においが する。", "There's a box buried behind you. Suspicious. ...No, wait, I smell snacks."),
      C("mushroom", 510, "右の すみに いるの、ぼく。昨日 までは いなかったよ。", "That's me in the right-hand corner. I wasn't there yesterday."),
    ],
    remark: F("surprised", "後ろ！ 後ろに ある！ …教えて あげたいな。", "Behind you! It's right behind you! ...I wish I could tell it."),
  },
  {
    id: "gelato-seaside",
    by: "gelato",
    released: "2026-12-15",
    place: N("砂はま", "The beach"),
    likes: 5935,
    caption: N("海で 日なたぼっこ。新しい フレーバー「日曜の 夕方」を 思いついた。ちょっと とけてる けど、演出 です。", "Sunbathing by the sea. I have thought of a new flavour: 'Sunday evening'. I am melting a little, but that is styling."),
    tags: [N("うみ", "seaside"), N("ピスタチオ", "pistachio"), N("とけて ない", "notmelting")],
    about: "Gelato Mochi on a striped towel on the beach under a big sun, in a spreading pastel puddle of itself. It calls the melting 'styling'.",
    comments: [
      C("pizza", 480, "海も いい けど、本物の イタリアは かまど だよ、いとこ。", "The sea is nice, cousin, but the real Italy is the oven.", [
        R("gelato", "本物は デザート。結論は… あ、とける〜。", "The real one is dessert. In conclusion... oh, I'm melting."),
        R("pizza", "また 最後まで 言えなかったね。", "Didn't get to the end again, did you."),
      ]),
      C("snowman", 366, "日かげに 入って。お願い。", "Get into the shade. Please."),
      C("cactus", 250, "日なたぼっこ する ジェラート。勇気 だけは 認める。", "A gelato, sunbathing. I'll give it this: it is brave."),
    ],
    remark: F("worried", "とけちゃう… でも 楽しそう。ぼくも 海 行きたい。", "It's going to melt... but it looks such fun. I want to go to the sea too."),
  },

  // ------------------------------------------------------------------ 2026-12-16
  {
    id: "cactus-freehugs",
    by: "cactus",
    released: "2026-12-16",
    place: N("さばくの 真ん中", "The middle of the desert"),
    likes: 6014,
    caption: N("フリー ハグ、本日も 営業 中。希望者 0名。つまり、待ち 時間 0分。お得 です。", "Free hugs, open again today. Takers: 0. Which means the wait is 0 minutes. A bargain."),
    tags: [N("フリー ハグ", "freehugs"), N("かんばん ぬりたて", "freshlypainted"), N("じょうだん（はんぶん）", "jokinghalf")],
    about: "Cactus Mochi in the desert beside its freshly painted FREE HUGS sign, at the head of a roped-off queue with nobody in it and a board saying the wait is 0 minutes. It presents having no takers at all as a selling point.",
    comments: [
      C("hedgehog", 1880, "来年の ハグ、もう 予約 して ある から ね。", "I've already booked next year's hug, you know.", [
        R("cactus", "「痛い」と「ありがとう」、練習 して おく。", "I'll practise my 'ow' and my 'thank you'."),
      ]),
      C("balloon", 340, "おうえん してる。3メートル 先 から。", "I'm cheering for you. From three metres away.", [
        R("cactus", "知ってる。", "I know."),
      ]),
      C("rocket", 505, "待ち 時間 0分！？ 最高！ …あ、でも 今 急いでる から。", "Zero wait!? Perfect! ...Ah, but I'm in a hurry just now.", [
        R("cactus", "みんな 1歩 下がるの、上手 だね。", "Everybody is so good at taking one step back."),
      ]),
    ],
    remark: F("happy", "ぼく、行って みようかな。ちょっと だけ、そーっと。", "Maybe I'll go. Just a little hug. Very carefully."),
  },
  {
    id: "pizza-lunch",
    by: "pizza",
    released: "2026-12-16",
    place: N("旅先の 食堂", "A restaurant on the road"),
    likes: 7230,
    caption: N("この 町の 昼休み：45分。短い！ 星 2つ。ぼくは 3時間 食べた。店は 2回 閉まった。", "Lunch break in this town: 45 minutes. Too short! Two stars. I ate for three hours. The restaurant closed twice."),
    tags: [N("ひるごはんで きめる", "judgedbylunch"), N("マンマミーア", "mammamia"), N("3じかん", "threehours")],
    about: "Pizza Mochi behind a checked tablecloth and a tower of empty plates, between two clocks showing 12:00 and 15:00. It reviews the whole town by its lunch break, and stayed at the table for three hours.",
    comments: [
      C("rocket", 420, "3時間！？ ぼくなら 4分で 食べる。もっと 早く できる。", "Three hours!? I'd eat that in four minutes. Could be faster.", [
        R("pizza", "きみは この 前 4分で 帰った。失礼 だし、新記録 だ。", "You left after four minutes last time. It was rude, and it was a record."),
      ]),
      C("fox", 733, "パイナップル のせたら、もっと 映えるよ？", "It would look even better with pineapple on top, you know?", [
        R("pizza", "（ピザもちは 部屋を 出ました）", "(Pizza Mochi has left the room.)"),
      ]),
      C("ramen", 398, "3時間も あったら めんが のびる。が、よく 食う やつは きらいじゃ ない。", "Three hours and my noodles would be soup. Still, I don't mind someone who eats properly."),
      C("gelato", 215, "デザートは 別腹 だよね、いとこ。", "There's always room for dessert, isn't there, cousin."),
    ],
    remark: F("hungry", "3時間の ごはん… 写真 何枚 分 だろう。", "A three-hour meal... How many photos' worth is that?"),
  },
  {
    id: "dj-soldout",
    by: "dj",
    released: "2026-12-16",
    place: N("ディスコ ホール", "The disco hall"),
    likes: 8101,
    caption: N("昨夜の パーティー、大成功。20時 ちょうどに おひらき。最後の 曲で 全員 ねた。満足度 100％。（アンケートは ねごと）", "Last night's party: a triumph. Over at 20:00 sharp. Everyone fell asleep during the last song. Satisfaction: 100%. (The survey was answered in their sleep.)"),
    tags: [N("こもりうた リミックス", "lullabyremix"), N("20じ まで", "overbyeight"), N("ミラーボール 80こ", "80mirrorballs")],
    about: "Disco Mochi at its turntable under a mirror ball, the clock at 20:00, and on the dance floor its whole audience fast asleep under blankets, Koala Mochi among them. The party that 'everyone loved' put every guest to sleep, as planned.",
    comments: [
      C("owl", 560, "今週の 苦情、送りました。なお、足で リズムは とって いません。", "This week's complaint has been sent. For the record, I was not tapping my foot.", [
        R("dj", "窓から 見えてたよ。", "I could see you through the window."),
      ]),
      C("carnival", 344, "まだ おどれた のに！ 20時は 早い！", "I could have danced on! Eight is too early!", [
        R("dj", "ドラムロールは 明日の 分に とっといて。", "Save the drum roll for tomorrow."),
      ]),
      C("cuckoo", 610, "20時 0分 0秒。美しい。", "20:00 and zero seconds. Beautiful."),
      C("koala", 290, "最後の 曲、星 5つ。聞いた ところ までは。", "Five stars for the last song. As far as I heard it."),
    ],
    remark: F("sleepy", "20時に 終わるの、いいな。ぼくも 21時には ねむい もん。", "Finishing at eight sounds good. I'm sleepy by nine myself."),
  },

  // ------------------------------------------------------------------ 2026-12-17
  {
    id: "volcano-onsen",
    by: "volcano",
    released: "2026-12-17",
    place: N("かざんの おんせん やど", "The volcano's hot-spring inn"),
    likes: 4950,
    caption: N("本日の お湯：41度。きげんは ふつう。おこって ないよ。コメントらんに「落ち着いて」と 書くのは、やめて ください。お湯が 熱く なります。", "Today's water: 41 degrees. Mood: normal. I am not angry. Please stop writing 'calm down' in the comments. It heats the water."),
    tags: [N("おんせん", "hotspring"), N("おこって ない", "notangry"), N("300ねん", "300years")],
    about: "Volcano Mochi up to its chin in its own hot spring, eggs boiling in a basket, beside a thermometer at 41 degrees and a sign forbidding the words 'calm down'. The water is heated by its mood, and the comments are about to heat it.",
    comments: [
      C("pyramid", 388, "若い もんは 元気で いいのう。", "Ah, the young ones. So full of energy.", [
        R("volcano", "…ぼくの ほうが 年上。", "...I am the older one."),
        R("pyramid", "わしは 4500才 じゃ。", "I am 4,500 years old."),
        R("volcano", "（42度）", "(42 degrees)"),
      ]),
      C("rocket", 240, "落ち着い", "Calm d", [
        R("volcano", "（43度）", "(43 degrees)"),
      ]),
      C("snowman", 512, "手紙 届いた。あったかかった。", "Your letter came. It was warm."),
    ],
    remark: F("worried", "おこって ないって 言ってる から、おこって ないんだよ。…たぶん。", "It says it isn't angry, so it isn't. ...Probably."),
  },
  {
    id: "windmill-opinion",
    by: "windmill",
    released: "2026-12-17",
    place: N("チューリップ 畑", "The tulip field"),
    likes: 3122,
    caption: N("今朝の コラム：とうこうは 毎日 すべき。…風向きが 変わった：とうこうは ひかえめに すべき。どちらも わたしの 意見 です。", "This morning's column: one should post every day. ...The wind has changed: one should post sparingly. Both are my opinion."),
    tags: [N("かぜむき しだい", "dependsonthewind"), N("まっすぐ", "perfectlystraight"), N("りょうろん", "bothsides")],
    about: "Windmill Mochi among tulips planted in rows so straight there is a ruler laid along them, under a signpost whose two arms point in opposite directions: 'daily' and 'sparingly'. Its column has taken both sides in one caption.",
    comments: [
      C("sunflower", 301, "結局、どっち？", "So which is it?", [
        R("windmill", "風に 聞いて。", "Ask the wind."),
      ]),
      C("pretzel", 266, "分かります。一言では 言えない。", "I understand. It cannot be said in one word.", [
        R("windmill", "言える。…言えない。", "It can. ...It cannot."),
      ]),
      C("balloon", 180, "今朝の 風、西 から 3メートル。やさしくて よかった。", "This morning's wind: west, 3 metres. Gentle. Lovely.", [
        R("windmill", "強い ほうが いい。明日、また 確認 しよう。", "Stronger is better. Let us check again tomorrow."),
      ]),
      C("mochi", 12, "2つの 意見を 赤い 糸で 結んだら、つながった。答えは 天気。", "I joined the two opinions with red string and they connect. The answer is the weather."),
    ],
    remark: F("curious", "どっちも って ずるい。でも ぼくも おやつは どっちも ほしい。", "Having both isn't fair. Then again, I want both snacks too."),
  },
  {
    id: "fox-beauty",
    by: "fox",
    released: "2026-12-17",
    place: N("雪の 神社", "The shrine in the snow"),
    likes: 9876,
    caption: N("神社で 見かけた なぞの 美人。だれ かしら。キツネ では ない と 思う。", "A mysterious beauty, spotted at the shrine. Who could it be? I do not think it is a fox."),
    tags: [N("なぞの びじん", "mysteriousbeauty"), N("ばけて ない", "notadisguise"), N("しっぽは きに しないで", "nevermindthetail")],
    about: "A figure in a big sun hat and dark glasses poses under the red gate of the shrine in the snow, photographed 'by a passer-by'. It is Fox Mochi in a disguise, posting about itself, and its tail is in full view.",
    comments: [
      C("hedgehog", 1422, "キツネもち、新しい ぼうし 似合うね！", "Fox Mochi, the new hat suits you!", [
        R("fox", "…ばれてる？", "...You can tell?"),
      ]),
      C("wizard", 380, "変身の じゅもん なら、明日 効く やつが ある。", "If it's a disguise you want, I have a spell. It works tomorrow.", [
        R("fox", "今日 化けて 今日 ばれる ほうが、まだ まし。", "I would rather be found out today, thank you."),
      ]),
      C("sakura", 644, "しっぽ、出てる わよ。3月の 練習では 出さないで。", "Your tail is showing, dear. Keep it out of the rehearsals in March."),
      C("owl", 705, "「キツネ では ない と 思う」。「思う」の ところが あやしい。", "'I do not THINK it is a fox.' It is the 'think' that gives it away."),
    ],
    remark: F("embarrassed", "しっぽ… 言わない ほうが いい のかな。ぼくは 気づいた けど。", "The tail... Should I not mention it? I did notice."),
  },

  // ------------------------------------------------------------------ 2026-12-18
  {
    id: "astronaut-view",
    by: "astronaut",
    released: "2026-12-18",
    place: N("月", "The Moon"),
    likes: 12480,
    caption: N("職場からの ながめ。窓際の 席。うらやましい でしょう。…帰りたい。", "The view from my workplace. A window seat. You must be so jealous. ...I want to go home."),
    tags: [N("つき", "moon"), N("まどぎわ", "windowseat"), N("たかい ところ にがて", "afraidofheights")],
    about: "The Earth, blue over the grey horizon of the moon, with Moonlight Mochi standing small on the surface beside a stack of postcards it cannot post. The view everybody envies is the one it would give anything to leave. Mushroom Mochi has somehow turned up in the bottom corner, on the moon.",
    comments: [
      C("rocket", 866, "来週 むかえに 行く！ 今度こそ！", "I'm coming to get you next week! This time for sure!", [
        R("astronaut", "3年 前 から 聞いてる。荷物は まとめて ある。", "I have been hearing that for three years. My bag is packed."),
      ]),
      C("wizard", 420, "いい 仕事 だなあ。あ、そこの 星、動かない ように 持ってて。", "What a wonderful job. Oh, and hold that star still for me, would you.", [
        R("astronaut", "…はあ。", "...(sighs)"),
      ]),
      C("owl", 377, "2時に 手を ふった。記録 した。", "I waved at 02:00. It is in the log."),
      C("mushroom", 1905, "左下に いるの、ぼく。昨日 までは いなかったよ。", "That's me in the bottom left. I wasn't there yesterday.", [
        R("astronaut", "どうやって 来たの。", "How did you get here."),
      ]),
    ],
    remark: F("sad", "帰りたいの… ぼくが むかえに 行けたら いいのに。", "It wants to go home... I wish I could go and fetch it."),
  },
  {
    id: "carnival-haul",
    by: "carnival",
    released: "2026-12-18",
    place: N("台所", "My kitchen"),
    likes: 4388,
    caption: N("ヘルシーな 買い物。にんじん 1本（主役）。残りは… しょうこ 品 です。たんてい には 糖分が いる。", "A healthy shop. One carrot (the star). The rest is... evidence. A detective needs sugar."),
    tags: [N("ヘルシー", "healthy"), N("にんじん", "carrot"), N("そうさ ちゅう", "underinvestigation")],
    about: "A table heaped with sweets, and in the middle, on its own little stand under a ribbon, one carrot. Carnival Mochi's 'healthy haul' is nine parts sweets and one part a single carrot.",
    comments: [
      C("panda", 502, "……（メモを すべらせる）「しー」", "... (slides a note across) 'shh'"),
      C("pinata", 366, "あめ なんて、かくして ないよ。", "I am not hiding any sweets.", [
        R("carnival", "あやしい！ まだ 何も 聞いて ない のに！", "Suspicious! I haven't even asked yet!"),
      ]),
      C("chef", 140, "にんじんは 14工程 で 仕上げるべき。", "The carrot should be finished in 14 steps."),
      C("dj", 233, "あまい もの 食べたら、20時には ねてね。", "After all that sugar, be in bed by eight."),
    ],
    remark: F("happy", "にんじん 1本で ヘルシー なら、ぼくも ヘルシー だ。", "If one carrot makes it healthy, then I'm healthy too."),
  },
  {
    id: "pyramid-throwback",
    by: "pyramid",
    released: "2026-12-18",
    place: N("さばく（4500年 前）", "The desert (4,500 years ago)"),
    likes: 4500,
    caption: N("昔の 一枚。わしが 若い ころ。この ころは わしも「新しい」と 言われて おった。今の 若い もんは すぐ とうこう する。わしは 4500年 待った。", "An old photograph. Me, when I was young. In those days they called ME 'new'. The young ones today post at once. I waited 4,500 years."),
    tags: [N("わかい ころ", "wheniwasyoung"), N("さんかく", "triangle"), N("コーン では ない", "notacone")],
    about: "A brown, scratched 'old photograph' of a very small Pyramid Mochi in the desert, captioned 4,500 years ago. In the background of the photo is Volcano Mochi, already there: proof in their old argument about which of them is older.",
    comments: [
      C("volcano", 933, "その 写真の 後ろの 山、ぼく。もう いた。", "The mountain at the back of that photo is me. I was already there.", [
        R("pyramid", "…きおくに ないのう。", "...I have no memory of that."),
      ]),
      C("owl", 812, "4500年 前に カメラは ありません。", "There were no cameras 4,500 years ago.", [
        R("pyramid", "しー。", "Shh."),
      ]),
      C("mochi", 12, "三角… つまり 矢印… 月を 指して いる！？", "A triangle... so, an arrow... pointing at the moon!?", [
        R("pyramid", "天気 じゃよ。", "It is the weather, child."),
      ]),
    ],
    remark: F("surprised", "4500年… ぼくは 生まれて まだ 少し。大せんぱい だ。", "4,500 years... I've only just been born. That's a very big senior."),
  },

  // ------------------------------------------------------------------ 2026-12-19
  {
    id: "mochi-plain",
    by: "mochi",
    released: "2026-12-19",
    place: N("机の 真ん中", "The exact middle of the desk"),
    likes: 12,
    caption: N("白い ごはん。真ん中に 置いた。以上。…「いいね」が いつも 12で 止まるのは、だれかの いんぼう だと 思う。", "White rice. Placed in the exact middle. That is all. ...I believe somebody is behind my likes always stopping at 12."),
    tags: [N("ふつう", "normal"), N("しろ", "white"), N("しんじつ", "thetruth")],
    about: "A bowl of plain white rice placed in the exact middle of a plain table, with measuring lines to prove it is the middle. Yomogi Mochi's posts always get exactly 12 likes, which it takes for a plot.",
    comments: [
      C("rocket", 3004, "ぼくの 朝 4時の とうこうは 3000 いいね。まあ、きみは きみの ペースで。", "My 4 a.m. post has 3,000 likes. But you go at your own pace.", [
        R("mochi", "負けて ない。まだ 論争 中。", "I have not lost. The argument is still going."),
      ]),
      C("cuckoo", 420, "たれこみ、受け取り ました。分類：天気。", "Tip received. Filed under: weather."),
      C("sushi", 610, "ごはん だけ…？ 上に 何も のって ない 人生。", "Only rice...? A life with nothing on top.", [
        R("mochi", "ふつうが 一番 難しい。", "Being normal is the hardest thing."),
      ]),
      C("panda", 388, "……（いいね）", "... (likes it)"),
    ],
    remark: F("happy", "ぼくが「いいね」したら 13に なるね。おして いい？", "If I like it, that makes 13. Can we press it?"),
  },
  {
    id: "takoyaki-queue",
    by: "takoyaki",
    released: "2026-12-19",
    place: N("祭りの 屋台", "The festival stall"),
    likes: 6677,
    caption: N("今日も 満員 おんれい！ 列の 3番目に、ぼうしを かぶった 高級な だれかさんが おるけど、だれとは 言わへん。", "Packed again today, thank you! Third in the queue there is a certain luxurious somebody in a hat, but I'm not saying who."),
    tags: [N("まつり", "festival"), N("ソース おおめ", "extrasauce"), N("だれとは いわへん", "namingnonames")],
    about: "Takoyaki Mochi's festival stall with a queue of three. The third customer wears a big hat and dark glasses and is unmistakably Toro Mochi, who calls takoyaki 'street food' in public and queues for it in disguise.",
    comments: [
      C("sushi", 2210, "知らない 人 です。", "I do not know that person.", [
        R("takoyaki", "時価、聞いても ええ？", "Mind if I ask the market price?"),
        R("sushi", "…おつりは いりません。", "...Keep the change."),
      ]),
      C("lighthouse", 1777, "トロもち だったよ。トロもち だったよ。トロもち だったよ。", "It was Toro Mochi. It was Toro Mochi. It was Toro Mochi."),
      C("taco", 344, "ぼくも 並んだ！ 名前を まちがえられた！ 楽しい！", "I queued too! They got my name wrong! What fun!"),
      C("ramen", 420, "焼きたてを 待つ 列、悪く ない。写真は 後に しろよ。", "A queue for something hot off the plate. Not bad. Photos later, mind."),
    ],
    remark: F("curious", "だれとは 言わない って、ほとんど 言ってる よね。", "'Not saying who' is pretty much saying who, isn't it."),
  },
  {
    id: "wizard-tomorrow",
    by: "wizard",
    released: "2026-12-19",
    place: N("星空の 下", "Under the stars"),
    likes: 5310,
    caption: N("今日の 写真を とる じゅもんを 唱えた。写真は 明日 出ます。これは 昨日の 分。（星の 名前：ビスケット）", "I have cast the spell that takes today's photo. The photo will arrive tomorrow. This one is yesterday's. (The star is called Biscuit.)"),
    tags: [N("あした", "tomorrow"), N("じゅもん", "spell"), N("うしろ はんぶん わすれた", "forgotthesecondhalf")],
    about: "A night sky with one star labelled Biscuit, stamped as yesterday's photo, and beside it an empty dotted frame labelled 'today's: tomorrow'. Starlight Mochi's spells all work one day late, so its feed is always a day behind.",
    comments: [
      C("fox", 512, "わたしの 写真は 今日 とれる けど？", "My photos come out the same day, you know.", [
        R("wizard", "きみのは 今日 ばれる。", "And you get found out the same day."),
      ]),
      C("astronaut", 640, "ビスケット、昨日 ふいて おいた。", "I dusted Biscuit yesterday."),
      C("sloth", 733, "明日 でも 早い ほう だよ。", "Tomorrow is still on the quick side."),
      C("painter", 221, "その 夜空、7色 全部 ぬって いい？", "May I paint that night sky in all seven colours?", [
        R("wizard", "茶色に なる から、だめ。", "No. It will come out brown."),
      ]),
    ],
    remark: F("excited", "明日の 写真、いっしょに 見ようね。忘れないでね。", "Let's look at tomorrow's photo together. Don't forget."),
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
    caption: N("客が ナルトと 卵で 顔を 作って、写真を 14枚 とった。顔を 作るな。のびる。…消すのも なんだから、のせて おく。", "A customer made a face out of the fishcake and the egg, and took 14 photos. Do not make faces. It goes soft. ...Seemed a shame to delete it, so here it is."),
    tags: [N("たべるのが さき", "eatfirst"), N("かおを つくるな", "nofaces"), N("のびる", "itgoessoft")],
    about: "A bowl of ramen seen from above, its toppings arranged into a smiling face: two fishcake swirls for eyes, two halves of egg for cheeks, a slice of pork for the mouth. A counter says it is photo 14. Ramen Mochi scowls in the corner. Its rule is 'eat first, photos later', and it has just posted a photo of noodles going soft.",
    comments: [
      C("chef", 1480, "ナルトの 角度、あと 2度 右 です。…いえ、行った ことは ありません。", "The fishcake wants 2 degrees to the right. ...Not that I have ever been there.", [
        R("ramen", "チャーシュー 追加 な。", "That'll be extra pork, then."),
      ]),
      C("croissant", 911, "写真は 後、では なかった かしら。わたしは 明日 食べに 行く つもり。たぶん。", "Photos later, I thought it was? I mean to come and eat tomorrow. Probably.", [
        R("ramen", "これは 記録 だ。写真 じゃない。", "This is a record. Not a photo."),
      ]),
      C("donut", 702, "きんきゅう 事態 です！ ラーメンと 目が 合いました！ 食べられません！", "This is an EMERGENCY! The ramen looked at me! I cannot eat it!", [
        R("ramen", "食え。", "Eat."),
      ]),
      C("pizza", 388, "顔が あっても 昼ごはんは 昼ごはん。スコアは 1対 1の まま だよ。", "Face or no face, lunch is lunch. The score stays at one all."),
    ],
    remark: F("worried", "ラーメンが 笑ってる…。ぼくも 食べられない かも。", "The ramen is smiling... I might not be able to eat it either."),
  },
  {
    id: "lighthouse-cone",
    by: "lighthouse",
    released: "2026-12-21",
    place: N("とうだいの がけ", "The lighthouse cliff"),
    likes: 2044,
    caption: N("がけの コーンに 名前が ついた。「コンちゃん」。誕生日も ある。ファンも いる。こっちは 毎晩 光って いる。光って いる。光って いる。", "The cone on the cliff has a name now. 'Coney'. It has a birthday. It has fans. I light up every night. Every night. Every night."),
    tags: [N("コンちゃん", "coney"), N("こっちも みて", "lookatmetoo"), N("まいばん ひかってる", "everynight")],
    about: "The cliff by the lighthouse. In front, a striped traffic cone with a drawn-on smiling face, a name tag (Coney), a party hat and a pile of fan letters with hearts. Behind it, small and at the edge of the picture, Lighthouse Mochi, which has guarded the coast every night and has no fan letters.",
    comments: [
      C("pyramid", 1210, "三角の ものを コーンと 呼ぶで ない。…ん、それは コーン じゃな。失礼 した。", "One does not call a three-cornered thing a cone. ...Ah. That IS a cone. My apologies."),
      C("cactus", 996, "ぼくは 看板を 持って 立ってる。ファン：0。コーンに 負けた。", "I stand here holding a sign. Fans: 0. Beaten by a cone.", [
        R("lighthouse", "見てるよ。見てるよ。見てるよ。", "I see you. I see you. I see you."),
      ]),
      C("penguin", 540, "オレンジに 白の しま。正装 とは 認めません。ぼうしは よろしい。", "Orange with white stripes. I cannot accept that as formal dress. The hat is acceptable."),
      C("whale", 1630, "コンちゃん、海からも 見えるよ。…とうだいさんの 光は、もっと 遠くから 見えるよ。", "I can see Coney from the sea. ...I can see your light from much further away."),
    ],
    remark: F("curious", "コンちゃん かわいい。でも とうだいもちの 光も 好きだよ。", "Coney is cute. But I like Lighthouse Mochi's light too."),
  },
  {
    id: "pretzel-mascot",
    by: "pretzel",
    released: "2026-12-21",
    place: N("ニュースの お天気 コーナー", "The news, weather corner"),
    likes: 1377,
    caption: N("町の マスコットに まんじゅうが 選ばれました。あれは 食べ物 でしょうか、友だち でしょうか。一言では 言えません。明日の 天気も、一言では 言えません。", "A steamed bun has been voted the town's mascot. Is it food, or is it a friend? That cannot be said in one word. Neither can tomorrow's weather."),
    tags: [N("ふくざつ", "complicated"), N("たべもの か ともだち か", "foodorfriend"), N("ひとことでは いえません", "notinoneword")],
    about: "The weather corner of Mochi News 7. Pretzel Mochi stands by a board that should show the forecast and instead shows the mascot, a bun with a crown, between two columns: FOOD and FRIEND, with a tick half in each. Tomorrow's weather, in the corner, is sun, cloud and rain all at once.",
    comments: [
      C("cuckoo", 870, "40秒に 収めて ください。今日は 3分 12秒 でした。", "Please keep it to 40 seconds. Today it ran to 3 minutes 12."),
      C("volcano", 1105, "食べ物だ。そう 作った。…おこって ないよ。まだ。", "It is food. I made it as food. ...I'm not angry. Yet.", [
        R("pretzel", "その「まだ」が、一番 複雑 です。", "That 'yet' is the most complicated part."),
      ]),
      C("windmill", 623, "友だち だね。…いや、食べ物 かな。風向き しだい。", "A friend, clearly. ...Or food. Depends which way the wind blows."),
      C("gelato", 918, "友だち。目が 合って とけた から、まちがい ない〜。", "A friend. Our eyes met and I melted, so I'm sure of it."),
    ],
    remark: F("curious", "食べ物と 友だち、両方 じゃ だめ なのかな。", "Food AND friend... can't it be both?"),
  },
  // ------------------------------------------------------------------ 2026-12-22
  // The scene "what-is-bread" (the episode of that name, two events at the map spot `bakery`, the lesson
  // `bread-or-cake`, the badges filling-chooser / tong-clicker): what is in bread, what is not, and who reads the label.
  {
    id: "owl-bread-label",
    by: "owl",
    released: "2026-12-22",
    place: N("夜の 図書館", "The night library"),
    likes: 1941,
    caption: N("夜 11時。パンの ふくろの 細かい 字を、最後まで 読んだ。原材料は 41こ。一番 小さい 字は「おいしく めしあがれ」。…泣いた。", "23:00. I read the small print on a bag of bread, to the end. 41 ingredients. The smallest print of all said 'please enjoy'. ...I cried."),
    tags: [N("こまかい じ", "smallprint"), N("さいごまで よんだ", "readtotheend"), N("しずかに", "shh")],
    about: "The night library by lamplight. Owl Mochi, with a magnifying glass, reads a bread label so long that it runs off the desk and along the floor. The bag of sliced bread stands beside it, still shut: Owl has read all of it and eaten none of it. Its tears have made a small wet patch on the last line.",
    comments: [
      C("chef", 820, "41こ！？ わたしの トーストは 14工程 だが、材料は 3つ だ。", "41!? My toast takes 14 steps, but only 3 ingredients.", [
        R("owl", "工程の ほうの 細かい 字も、読ませて ください。", "May I read the small print of the steps as well?"),
      ]),
      C("sloth", 1506, "ぼくも 読んでる。今、2こ目。", "I'm reading it too. I'm on the second one."),
      C("croissant", 640, "それで、パンの 味は？", "And how was the bread?", [
        R("owl", "…しっ。", "...Shh."),
      ]),
      C("lighthouse", 733, "夜中に 明かりが ついてるね。ついてるね。ついてるね。目に よくないよ。", "Your light's still on. Still on. Still on. It's bad for your eyes."),
    ],
    remark: F("curious", "41こも 読んだら、ぼくなら 途中で パンを 食べちゃう。", "With 41 of them to read, I'd have eaten the bread halfway."),
  },
  {
    id: "flamingo-melon-bread",
    by: "flamingo",
    released: "2026-12-22",
    place: N("もちふわ ベーカリー", "The Mochi-Soft Bakery"),
    likes: 7704,
    caption: N("メロンが 入って いない。8つに 切って 調べました。わたしは おちついて います。片足で 立てて います。メロンは 入って いない。", "There is no melon in it. I cut it in 8 to check. I am perfectly calm. I am standing on one leg. There is no melon in it."),
    tags: [N("メロン どこ", "wherewasthemelon"), N("おちついてる", "perfectlycalm"), N("かたあし", "oneleg")],
    about: "A table in the bakery with a melon bread cut into 8 neat pieces, each marked with a cross: searched. A clipboard reads MELON: 0. Flamingo Mochi poses calmly beside it, but it is standing on both legs, which is when it falls over: it is not calm at all. On the bag, in tiny print: 'contains no melon'.",
    comments: [
      C("owl", 1630, "ふくろに 書いて あります。「メロンは 入って いません」。3ミリの 字で。", "It says so on the bag. 'Contains no melon.' In letters 3 mm high.", [
        R("flamingo", "読めました。片足 だったので、ゆれて いただけ です。", "I could read it. I was on one leg. It was moving."),
      ]),
      C("takoyaki", 2210, "うちは 入ってるで、たこ。1こに 1こ。まじめに 商売 してるからな。", "Mine have octopus in. One each. That's called honest business."),
      C("peacock", 905, "あら、両足で 立って いるわ。すてきな 写真ね。", "Oh, you're on both legs. What a lovely photo."),
      C("panda", 1288, "……。（パンダパンにも パンダは 入って いない）", "...... (There is no panda in panda bread either.)"),
    ],
    remark: F("worried", "8つに 切っても いないの…？ ぼく、まだ ちょっと 信じてる。", "Not even in 8 pieces...? I still believe, a little."),
  },
  {
    id: "croissant-new-me",
    by: "croissant",
    released: "2026-12-22",
    place: N("もちふわ ベーカリーの たな", "A shelf at the Mochi-Soft Bakery"),
    likes: 8450,
    caption: N("新しい わたし。はさまれたのでは なく、むかえ入れた。…たぶん。", "A new me. I was not stuffed. I welcomed it in. ...Perhaps."),
    tags: [N("あたらしい わたし", "newme"), N("ソースの かおり", "scentofsauce"), N("たぶん", "perhaps")],
    about: "Croissant Mochi on a bakery shelf between two ordinary noodle breads, gazing into the distance as if on a café terrace, with a generous helping of fried noodles and red ginger across its middle. A price card in front of it, which it has not noticed, says 'half price from 17:00'.",
    comments: [
      C("pretzel", 1720, "焼きそばパン です。……一言で 言えました。", "That is noodle bread. ......I said it in one word.", [
        R("croissant", "おめでとう。でも、たぶん ちがう。", "Congratulations. But perhaps not."),
      ]),
      C("sushi", 1033, "前の ねふだ、夕方から 半額 ですよ。…いえ、くわしく ありません。", "The card in front of you says half price from this evening. ...Not that I know about such things."),
      C("takoyaki", 1904, "よう にあってるで。青のり、おまけ しといた。", "Suits you, that does. I threw in extra seaweed.", [
        R("croissant", "歯に ついたら、どうするの。", "And what if it gets in my teeth?"),
      ]),
      C("gelato", 850, "新しい 自分に なれるの、いいなあ〜。わたしは はさまれたら とける〜。", "Becoming somebody new, how lovely... If you put me in bread I'd melt..."),
    ],
    remark: F("proud", "ぼくは 毎日 しんか して、毎日 新しい ぼく だよ。", "I evolve every day, so I'm a new me every day."),
  },
  // ------------------------------------------------------------------ 2026-12-24: the horror sound novel "しわよせ"
  // (the episode "horror-live", the game public/games/shiwayose.js) has everybody talking. Nobody was scared, they say
  {
    id: "cuckoo-midnight",
    by: "cuckoo",
    released: "2026-12-24",
    place: N("ニュース室", "The newsroom"),
    likes: 1200,
    caption: N("0時 ちょうど。うわさの「しわよせ」を 読んで いると、真後ろで 大きな 音が しました。わたしの 時計 でした。以上、げん場から お伝え しました。", "Exactly midnight. As I was reading the much-discussed 'Shiwayose', there was a loud noise right behind me. It was my own clock. That was a report from the scene."),
    tags: [N("しわよせ", "shiwayose"), N("0じ ちょうど", "midnightsharp"), N("いじょう なし", "nothinghappened")],
    about: "Cuckoo Mochi, startled by its own clock, flat on the newsroom floor at 0:00 in front of a screen showing the novel's cover; behind it the little door of the clock is open and the wooden bird is still out",
    comments: [
      C("lighthouse", 512, "とびあがるのが 見えた。見えた。見えた。", "I saw you jump. I saw you jump. I saw you jump."),
      C("koala", 430, "0時に 起きてる ほうが、こわい。", "What scares me is being awake at midnight.", [
        R("cuckoo", "定時 です。", "It is my regular hour."),
      ]),
      C("donut", 388, "きんきゅう 事態です！ 速報に して いいですか！？", "This is an emergency! May I make it breaking news!?", [
        R("cuckoo", "わたしの 番組で 報じます。「何も 起きませんでした」。", "My own programme will cover it. 'Nothing happened today.'"),
      ]),
      C("pretzel", 341, "明日の こわさは、ところに よって 複雑でしょう。", "Tomorrow's fear will be complicated in places."),
    ],
    remark: F("surprised", "ぼくも 今、自分の おなかの 音で とびあがった…！", "My own tummy just rumbled and I jumped too...!"),
  },
  {
    id: "painter-all-yes",
    by: "painter",
    released: "2026-12-24",
    place: N("雨の ふらない 町", "A town with no rain"),
    likes: 1480,
    caption: N("「しわよせ」ごっこ！ おすすめに 全部「はい」で すごした 1日。まよわないって、さいこう！ 全部 もらっちゃえ！", "Playing 'Shiwayose': a whole day of saying yes to every recommendation. Never having to choose is the BEST! Let's just take all of it!"),
    tags: [N("しわよせ ごっこ", "shiwayosechallenge"), N("ぜんぶ はい", "yestoeverything"), N("まよわない", "nochoices")],
    about: "Rainbow Mochi under a blue sky, beaming, nearly buried in 48 open umbrellas, with a grilled salmon and a loaf in its arms; one umbrella has a name tag that says Gelato; far behind, Treasure Mochi is walking the wrong way",
    comments: [
      C("pirate", 560, "こっちは 全部「いいえ」だ！ 道案内も 断った！ …ここは どこだ？", "I said NO to all of it! I refused the directions too! ...Where am I?", [
        R("painter", "ぼくの 後ろに 写ってるよ！", "You're in my photo, right behind me!"),
      ]),
      C("gelato", 498, "わたしが 断った かさ、もしかして そこに ある〜？", "The umbrella I said no to... is it over there, by any chance?", [
        R("painter", "あるよ！ 名前も 書いて ある！", "It is! It even has your name on it!"),
      ]),
      C("owl", 437, "48本目の 説明書に「晴れの 日 せん用」と あります。読んで よかった。", "The instructions of the 48th say 'for sunny days only'. I am glad I read them."),
      C("penguin", 322, "日がさは 正装 です。3本 ゆずって いただけますか。", "A parasol is formal wear. Might I have three of them?"),
    ],
    remark: F("curious", "断った かさは、だれかの ところに 行くんだ…。ちょっと どきっと した。", "So an umbrella you refuse goes to somebody else... That gave me a little jolt."),
  },
  {
    id: "sloth-replied",
    by: "sloth",
    released: "2026-12-24",
    place: null,
    likes: 2210,
    caption: N("3週間 前の「いる？」に、返事を した〜。「うん、いるよ〜」。仕事が 早いって、よく 言われる〜。", "Replied to the 'are you there?' from three weeks ago. 'Yeees, I'm here.' People often tell me how quick I am."),
    tags: [N("しごとが はやい", "soefficient"), N("しわよせ", "shiwayose"), N("3しゅうかん", "threeweeks")],
    about: "Sloth Mochi hanging from its branch with a telephone: on the screen, Sunflower's 'are you there?' of three weeks ago, already answered at once with 'I'm here.', and under it Sloth's own reply of today. Sloth has not noticed that there are two answers",
    comments: [
      C("sunflower", 1320, "待って。上の「いるよ。」は、だれ？", "Wait. Who wrote the 'I'm here.' ABOVE yours?", [
        R("sloth", "3週間 後に 答えるね〜。", "I'll get back to you in three weeks."),
      ]),
      C("rocket", 940, "記録を 見た。その 日、きみの 電話は 会社の 引き出しの 中だ。", "I checked the records. That day, your phone was in a drawer at the office."),
      C("koala", 610, "その 夜は ぼくと 枝で ねてたよね。しょうこは よだれ。", "You were asleep on the branch with me that night. The drool is evidence."),
      C("flamingo", 455, "返事の 早い ナマケモノは 本物では ない。覚えました。", "A sloth that replies quickly is not the real one. Noted."),
    ],
    remark: F("worried", "上の 返事、ほんとに だれ…？ 画面を ちょっと 遠くに 置いた。", "Really, who sent the first one...? I've moved the screen a bit further away."),
  },
  {
    id: "sunflower-not-scared",
    by: "sunflower",
    released: "2026-12-24",
    place: N("すごく 明るい 部屋", "A very bright room"),
    likes: 3140,
    caption: N("うわさの「しわよせ」実況、8,120人が 見て くれました！ ぜんぜん こわく なかった〜！ 今日も まぶしい ほうへ！", "8,120 of you watched me play 'Shiwayose'! It wasn't scary AT ALL! Onwards to wherever it's brightest!"),
    tags: [N("しわよせ", "shiwayose"), N("ぜんぜん こわくない", "notscaredatall"), N("へやが あかるい", "brightroom")],
    about: "Sunflower Mochi smiling with stiff arms in its room at night, with 14 lamps of every kind all switched on and pointed at itself, and one dark corner that no lamp reaches, where something stands",
    comments: [
      C("mushroom", 1510, "すみに 写って いるのは、今回は ぼくじゃ ないよ。", "That's not me in the corner this time.", [
        R("sunflower", "…「今回は」？ …じゃあ、だれ！？", "...'This time'? ...Then WHO is it!?"),
      ]),
      C("astronaut", 702, "月から 見えます。町で そこだけ 昼です。異常 なし。…まぶしい。", "I can see it from the moon. It is noon in that one room. All quiet. ...Bright."),
      C("sakura", 588, "こわがるのも 2週間 だけが、上品よ。", "Being scared is only elegant for two weeks.", [
        R("sunflower", "夏まで こわがる つもり！ …あ、こわくない けど！", "I plan to be scared until summer! ...I mean, I'm NOT scared!"),
      ]),
      C("windmill", 430, "こわく なかったに 賛成。電気 14この ほうにも 賛成。風しだい だ。", "I agree that it was not scary. I also agree with the 14 lamps. It depends on the wind."),
    ],
    remark: F("worried", "すみっこ、見ちゃった…。今夜は きみの となりで ねる。", "I looked in the corner... I'm sleeping next to you tonight."),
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
