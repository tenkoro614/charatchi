// フリマ (the page is still おかいもの in the code): what the cast sells to the pet, a flea market between the cast.
// Everything on sale is a BADGE of a dream job, the kind a child would love to BE (a star polisher, a monster
// dentist, a sock detective). When its box is opened the pet wears the badge on its chest and "becomes" that job;
// it wears one badge at a time. Words only, no drawing, so the server reads this file too (to take an order, to put
// a delivery on the calendar and to tell the pet what arrived) and the tests check it. One catalogue for everyone:
// an item exists only because a release put it here (docs/shop-spec.md §3). Nothing the pet does adds one.
// Every badge has ONE seller, a member of the cast, chosen so there is a kind, concrete irony between the seller's
// settings in public/cast.js and the job (the moon's caretaker, afraid of heights, sells the star polisher's badge).
// Everything written about it comes from that character's settings: no two items could swap their words.
// Per item:
//   id         kebab-case, never reused
//   category   sky | night | creature | water | fun (CATEGORIES, in the order the page shows them)
//   name       the job, as the listing shows it: short (ja 13 characters at most)
//   maker      the seller: the cast id (a key of PROFILES in public/cast.js) of who lists the badge
//   blurb      the seller's OWN little story, the only text of the listing: first person, in that character's voice
//              from public/cast.js (speech habits, catch line where natural, obsession and undoing). One small
//              moment with a beginning, a turn and an ending: why it is selling the badge, the day it tried the
//              job, how it got the badge, ending on the ironic or the touching beat. Three to five short
//              sentences, ja 130 characters at most. EVERY ITEM USES A DIFFERENT FORM, so no two read alike (a case
//              file, a recipe, a counter dialogue, a news bulletin, a notice, a spell that breaks off, a boast that
//              collapses, a poem, a match report, an old memory, a call from the DJ booth, a denied rumour, a
//              confession, a sales pitch, terms and conditions, a postcard, a repainted sign, a review that dozes
//              off, an apology, a list of tries, a countdown, a signal to all ships, a night log, a fortune slip,
//              an instruction manual, a property listing, a bus announcement, a menu, an interview, a live stream,
//              a timetable, a point-and-call check, a forecast, a bill, a score sheet, a newspaper column, a flavour card, a stand-up routine, a week day by day, silent stage directions, a film trailer, one side of a phone call): a new item takes a form
//              nobody has used. It holds every concrete fact that the item's reviews and feel lines rely on
//   price      in はなまる, 2…8
//   days       how long the delivery takes: 1, 2 or 3 days
//   mood       what it adds to ごきげん, once, when its box is opened: 14…30, a little more for a pricier badge.
//   released   the day it came out: it wears NEW for a few days (public/news.js)
//   until      null, or the last day a seasonal badge is in the shop (owned ones stay)
//   icon       the drawing, a badge: public/assets/<icon>.svg (the box it arrives in is public/assets/shop/box.svg)
//   feel       three stock lines: how the pet feels now that it wears the badge and gets to be this job, in the
//              first person, like a line of its diary (a feeling, not a fact): cheerful, never about eating,
//              touching the blurb's story where that comes naturally
//   reviews    the buyers' reviews: exactly three, by three different members of the cast, written in character.
//              ALWAYS READ public/cast.js BEFORE WRITING ONE. The rule: a review is never by the item's seller, and
//              it reacts to a fact of THIS badge (one its blurb states) in that character's own voice —
//              a line that would fit any other item is not a review. Prefer reviewers who have a bond with the
//              seller (BONDS) and let it show: Owl on Moonlight's 02:00 wave, Cuckoo filing Mochi's tip.
//              Nobody reviews more than three items in the whole catalogue
// Every badge is owned once and worn, so there is no `once` and no `place`.
// Japanese is easy to read: everyday kanji (those taught in elementary school), a space between words, numbers as digits. Names stay as they are. No emoji, no real brands.
// Kind and safe: nobody is mocked for what they cannot help, nobody is mean, nothing is scary (the ghosts are cosy).

const N = (ja, en) => ({ ja, en });
const V = (by, stars, ja, en) => ({ by, stars, ja, en });

const RELEASED = "2026-12-12";
const FIELD_DAY = "2026-12-18"; // the day of the scene "somewhere-field"
const TRAIN_DAY = "2026-12-20"; // the day of the scene "train-watching"
const FACE_DAY = "2026-12-21"; // the day of the scene "face-manju"
const BREAD_DAY = "2026-12-22"; // the day of the scene "what-is-bread"
const HORROR_DAY = "2026-12-24"; // the day of the scene "horror-live": the tie-in badges of the sound novel しわよせ

export const CATEGORIES = Object.freeze(["sky", "night", "creature", "water", "fun"]);

export const ITEMS = Object.freeze([
  // ------------------------------------------------------------------ sky
  {
    id: "star-polisher",
    category: "sky",
    name: N("ほしみがき", "Star Polisher"),
    maker: "astronaut",
    blurb: N("月の 日誌。夜 8時、月を つけて ふいた。ほしもちに「星も みがいて」と バッジを もらった。星は 月より 高い。記録：「異常 なし。こわかった」。この バッジは きみへ。地球から みがいて ね。", "Moon log. 20:00: switched the moon on and dusted it. Starlight Mochi gave me a badge: 'polish the stars too.' The stars are higher than the moon. Entry: 'All quiet. Scary.' This badge is for you. Polish them from the Earth."),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/star-polisher",
    feel: [
      N("ほしみがきの バッジを つけたら、夜空が ぼくの 仕事場に なった。", "With the star polisher's badge on, the night sky became my workplace."),
      N("窓から 星に ふーって 息を かけた。ぴかって した 気が する。", "I huffed on a star from my window. I think it twinkled."),
      N("つきあかりさん、高い ところは ぼくに 任せて。地面から だけど。", "Leave the high places to me, Moonlight. From the ground, that is."),
    ],
    reviews: [
      V("wizard", 5, "一番 いい 仕事に ほしみがきまで ついた！ なのに 日誌には「こわかった」。なぜ ため息なのか、まだ 分からない。", "The best job there is, and now star polishing too! Yet the log says 'Scary.' I still don't understand the sighing."),
      V("owl", 4, "2時に 月から 手を ふって くれた。今日は ぞうきんも ふって いた。図書館の 日誌に 書きました。", "At 02:00 it waved to me from the moon. Tonight it waved a duster too. I wrote it in the library log."),
      V("rocket", 4, "星まで 乗せて いって あげる！ 来週！ …と 3年 言ってる。それまでに 全部 みがいて おいて！", "I'll fly you to the stars! Next week! ...I've said so for three years. Have them all polished by then!"),
    ],
  },
  {
    id: "cloud-shepherd",
    category: "sky",
    name: N("くもの ひつじかい", "Cloud Shepherd"),
    maker: "balloon",
    blurb: N("雲の 歌。朝焼け、羊の 雲が 12ひき。つえは とがって いるから 持たない。「どっちへ？」と 風に 聞いた。……（長い ま）……羊も わたしも、風の 行く ほうへ。帰ったのは 夜 だった。", "Cloud song. Sunrise: twelve cloud sheep. I carry no crook; crooks are pointed. 'Which way?' I asked the wind. ...(a long pause)... The sheep and I went where the wind went. We came home at night."),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/cloud-shepherd",
    feel: [
      N("雲を 見上げて 1ぴき、2ひきって 数えた。全部 ぼくの 羊。", "I looked up and counted the clouds, one, two. Every one is my sheep."),
      N("風に 任せて いいんだって。心が ふわっと 軽く なった。", "It's all right to let the wind decide. My heart went light and fluffy."),
      N("12ひき ちゃんと 夜には 帰って きた。ほっと した。", "All twelve came home by night. What a relief."),
    ],
    reviews: [
      V("hedgehog", 5, "とがった つえは 持たない、って。ぼくの 針は ぬけないから、2メートル はなれて じっと 見送ったよ。", "It carries no crook because crooks are pointed. My spines don't come off, so I waved it off from two metres, very still."),
      V("windmill", 3, "強い 風なら 羊は もっと 早く 帰る。でも 夜に 帰れたなら いい 風。…風向き しだい だね。", "In a strong wind the sheep would be home sooner. But home by night means a good wind. ...Depends which way it blows."),
      V("cactus", 4, "羊は とがって ない ものが 好き。だから ぼくは 13ひきめに なれない。…じょうだんだよ。（半分）", "Sheep like things that aren't pointed. So I can't be the thirteenth. ...I'm joking. (Half joking.)"),
    ],
  },
  {
    id: "rainbow-painter",
    category: "sky",
    name: N("にじの いろぬりや", "Rainbow Painter"),
    maker: "painter",
    blurb: N("雨上がりの 仕事、1回目：赤を ぬったら、だいだいが さびしそう。2回目：だいだいも。3回目から 7回目：黄色、緑、青、あい、むらさき。全部 同じ 分だけ！ 選ばなくて いい 仕事が あった！", "After-the-rain job, try 1: I painted red, and orange looked lonely. Try 2: orange too. Tries 3 to 7: yellow, green, blue, indigo, violet. All exactly equal! There is a job where you don't have to choose!"),
    price: 6,
    mood: 27,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/rainbow-painter",
    feel: [
      N("好きな 色を 1つに しなくて いいんだ。全部 好き で いいんだ。", "I don't have to pick one favourite colour. I'm allowed to love them all."),
      N("雨が やむのが 楽しみに なった。今度は ぼくの 番。", "Now I look forward to the rain stopping. It'll be my turn."),
      N("空に 7色の 橋を かける 気分。わくわく する。", "It feels like building a seven-colour bridge across the sky. So exciting."),
    ],
    reviews: [
      V("pinata", 5, "毎週「全部！」と 言う にじもちに ぴったりの 仕事。今週の おめかしも 7色。カミング・スーン！", "The perfect job for Rainbow, who says 'all of them!' every week. This week's makeover: seven colours too. Coming soon!"),
      V("balloon", 4, "朝焼けの 空に にじが かかった。次の 映画の ポスターに する。…9割は やっぱり 朝焼け だけど。", "A rainbow over the sunrise. It goes on my next film's poster. ...Nine parts sunrise, all the same."),
      V("sunflower", 5, "雨上がり、一番 明るい ほうを 向いたら にじ だった！ お日さま どこ？ あ、にじの となりに いた！", "After the rain I turned to the brightest thing, and it was the rainbow! Where's the sun? Oh, right next to it!"),
    ],
  },
  {
    id: "star-catcher",
    category: "sky",
    name: N("ながれぼしの キャッチャー", "Shooting-Star Catcher"),
    maker: "rocket",
    blurb: N("10、9、流れ星を 取りに 行く！ 8、7、グローブ よし！ 6、5、4、来た！ 3… 3… 3… 発射台で 止まった ままの グローブに、星が ぽすっと 入った。待つのも 悪く ない。…いや、もう 待てない！", "10, 9: off to catch a shooting star! 8, 7: glove ready! 6, 5, 4: here it comes! 3... 3... 3... It dropped right into my glove, still stuck on the launch pad. Waiting isn't so bad. ...No, I can't wait any more!"),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/star-catcher",
    feel: [
      N("願いごとを 言う 前に キャッチ しちゃった。願いは 明日 言う。", "I caught it before I could make a wish. I'll make the wish tomorrow."),
      N("待つのが 苦手な ロケットさんが、待って つかまえた 星 なんだね。", "Rocket, who hates waiting, waited and caught a star. I like that."),
      N("グローブを 広げて 夜空を 見てる。どきどき が 止まらない。", "I hold my glove open and watch the night sky. My heart won't stop thumping."),
    ],
    reviews: [
      V("sloth", 5, "ロケットが 待って 星を 取った。待つのは いいよ。…ロケットが 好きだよ、と 言うのは 3週間後に する。", "Rocket waited and caught a star. Waiting is nice. ...I'll tell Rocket I like it in about three weeks."),
      V("astronaut", 4, "飛んで いない ロケットの グローブに 星が 入るのが、月から 見えた。日曜の 夜、また かばんを つめた。", "From the moon I saw a star land in the glove of a rocket that never took off. On Sunday night I packed my bag again."),
      V("pizza", 4, "星が グローブに 入るまで 0.4秒！ 切手を 買う 記録より 速い。ロケットに「もっと 速く」と 言い 返した。", "Star to glove in 0.4 seconds! Faster than my stamp record. I told Rocket 'could be faster', for once."),
    ],
  },
  {
    id: "thunder-tuner",
    category: "sky",
    name: N("かみなりの ちょうりつし", "Thunder Tuner"),
    maker: "dj",
    blurb: N("イェー、雲の みんな、のってる？ ゴロゴロ、いい ドロップ！ …もうすぐ 8時。かみなりさん、音を 下げ… 今 ぼく「下げて」って 言った？ 曲を 変えよう。子守歌 リミックス、ゴロ… ゴロ… おやすみ。", "Yeah, clouds, are you dancing? Rumble rumble, great drop! ...It's nearly eight. Thunder, turn it dow... wait, did I just say 'turn it down'? Change of track: the lullaby remix. Rum... ble... good night."),
    price: 6,
    mood: 27,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/thunder-tuner",
    feel: [
      N("かみなりが 子守歌に なった。もう ゴロゴロも こわく ないよ。", "Thunder turned into a lullaby. Rumbles don't scare me any more."),
      N("ゴロゴロの リズムで、ちょっと だけ おどっちゃった。", "I danced a little to the rumble rhythm."),
      N("8時に なったら、空も ぼくも おやすみ。", "At eight o'clock the sky and I both say good night."),
    ],
    reviews: [
      V("owl", 4, "今週の 苦情：8時から かみなりが 小さく なりすぎ。ゴロゴロに 合わせて 足は 動いて いません。", "This week's complaint: after eight the thunder is too quiet. My foot was not moving to the rumble."),
      V("carnival", 3, "ドラムロール！ …かみなりの ほうが 大きい。くやしい。8時に やさしく 雲から 下ろされた。あやしい。", "Drum roll! ...The thunder was louder. Unfair. At eight I was gently lifted off the cloud. Suspicious."),
      V("pretzel", 4, "明日の 天気：かみなり。ただし 8時 までは ノリノリ、8時からは 子守歌。…一言では 言えません。", "Tomorrow's weather: thunder. Lively until eight, a lullaby after eight. ...It cannot be said in one word."),
    ],
  },
  {
    id: "sun-waker",
    category: "sky",
    name: N("たいようの おこしやさん", "Sun Waker"),
    maker: "cuckoo",
    blurb: N("ニュース です。今朝 6時 ちょうど、太陽を 起こしました。「ポッポー」と 鳴きました。太陽は 無事 のぼり、飛び上がったのは わたくし でした。なお 2019年の 1分の ちこくは、まだ 忘れて おりません。", "The news. At exactly six this morning, I woke the sun. I called 'cuckoo'. The sun rose safely; the one who jumped was me. Note: I have still not forgotten my one minute late in 2019."),
    price: 8,
    mood: 30,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/sun-waker",
    feel: [
      N("朝、ぼくが 太陽を 起こす 番。「ポッポー」って 言って みた。", "In the morning it's my turn to wake the sun. I tried saying 'cuckoo'."),
      N("お日さまが のぼったら、ぼくも びっくりして 飛び起きた。えへへ。", "When the sun came up, I jumped out of bed in surprise too. Hee hee."),
      N("1分 くらい おくれても、お日さまは きっと おこらないよ。", "Even a minute late, I'm sure the sun wouldn't mind."),
    ],
    reviews: [
      V("croissant", 3, "6時 ちょうど？ 太陽は まじめね。わたしの ところへは 10時に 起こしに 来て。それも 目安 だけど。たぶんね。", "Exactly six? How earnest the sun is. Come and wake me at ten. Even that is more of a suggestion. Perhaps."),
      V("mochi", 4, "ネタを 送った。「太陽が のぼるのは、はとどけいさんが 鳴くから？」 また「天気」の ファイルに 入った。", "I sent a tip: 'Does the sun rise because Cuckoo calls?' It was filed under 'weather' again."),
      V("sunflower", 5, "お日さまを 起こして くれて ありがとう！ 6時から ずっと そっちを 向いてる。お日さま どこ？ あ、いた！", "Thank you for waking the sun! I've faced it since six. Where's the sun? Oh, there!"),
    ],
  },

  // ------------------------------------------------------------------ night
  {
    id: "dream-courier",
    category: "night",
    name: N("ゆめの はいたつにん", "Dream Courier"),
    maker: "koala",
    blurb: N("夢の 配達、星 5つの 仕事 です。ねむって いる 間に 夢を 配る。つまり、ねて いれば いい。今夜の お届けは 40こ、全部 枝の 夢。くわしい ことは あと 5分… （22時間）", "Dream delivery: a five-star job. You hand out dreams while you are asleep. In other words, you just sleep. Tonight's deliveries: 40, all of them dreams about branches. The details in five more minutes... (22 hours)"),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/dream-courier",
    feel: [
      N("ゆうべ 枝の 夢を 見た。コアラさんから 届いたんだ。", "Last night I dreamt about a branch. It came from Koala."),
      N("ねるのが 仕事 なんて すてき。今日は 早く ねるね。", "Sleeping as a job! How lovely. I'm going to bed early tonight."),
      N("ぼくも だれかに いい 夢を 届けたいな。", "I want to deliver a good dream to somebody too."),
    ],
    reviews: [
      V("sloth", 4, "ぼくにも 枝の 夢が 届いた。夢の 中でも コアラと レース して、ぼくが 前に いた らしい。知らなかった。", "A branch dream came to me too. We were racing in it, and it seems I was ahead. I hadn't noticed."),
      V("owl", 5, "届いた 夢に メモ。「枝、星 5つ」。字を 1つ 直して、大事に しまいました。起きて いる 時間が ちがうので。", "A note came with the dream: 'Branch, five stars.' I corrected one letter and put it away safely. We are never awake at the same time."),
      V("panda", 5, "……（うなずく）……（メモ：「枝の 夢、次は 竹で」）", "... (nods) ... (a note: 'Branch dream. Next time, bamboo.')"),
    ],
  },
  {
    id: "pillow-inspector",
    category: "night",
    name: N("まくらの けんさかん", "Pillow Inspector"),
    maker: "sloth",
    blurb: N("お問い合わせ ありがとう。「まくらの 検査は まだ？」との こと。返事が 3週間 おくれて ごめんね。1こ目の まくらで 試しに ねたら、そのまま だった。結果：合格。残り 99こは、明日の 明日で いい？", "Thank you for your enquiry: 'Is the pillow inspection done yet?' Sorry this reply is three weeks late. I tried out the first pillow and stayed there. Result: pass. Would the day after tomorrow do for the other 99?"),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/pillow-inspector",
    feel: [
      N("ぼくの まくらも 合格 かな。毎晩 検査 しよう。", "I wonder if my pillow passes. I'll inspect it every night."),
      N("急がなくて いい 仕事って あるんだね。ほっと した。", "There are jobs you don't have to hurry. That makes me feel calm."),
      N("まくらに ほっぺを つけたら、もう ねむい。検査 中 です。", "Cheek on the pillow, and I'm sleepy already. Inspection in progress."),
    ],
    reviews: [
      V("rocket", 3, "ぼくは まくらを 3秒で 検査 した。ねむれなかった。ナマケモノが 3週間 かけた 理由が 分かった！", "I inspected a pillow in 3 seconds. Couldn't sleep. Now I see why Sloth took three weeks!"),
      V("koala", 4, "1こ目で ねた ナマケモノに 星 5つ。ぼくなら ねる 前に 星を つける。…と 思ったら ねてた。星 4つ。", "Five stars to Sloth for sleeping on pillow number 1. I'd give my stars before sleeping. ...Then I fell asleep. Four stars."),
      V("flamingo", 4, "1つの ポーズを ずっと 続けるのは 得意 ですね。まくらの 上でも。先生より 長く ねないで ください。", "You are good at holding one pose. Even on a pillow. Please do not sleep longer than your teacher."),
    ],
  },
  {
    id: "moon-baker",
    category: "night",
    name: N("おつきさまの パンやさん", "Moon Baker"),
    maker: "croissant",
    blurb: N("お月さまの 作り方。1、バターを たっぷり。2、夜 10時から 焼く。朝 では ないから 間に合う。3、丸く なる まで 焼く。4、20分 ちこく して、できたのは 三日月。わたしに 似て いる。たぶんね。", "How to make the moon. 1: plenty of butter. 2: bake from ten at night; it isn't morning, so I can manage. 3: bake until it is round. 4: I was twenty minutes late, and out came a crescent. It looks like me. Perhaps."),
    price: 7,
    mood: 29,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/moon-baker",
    feel: [
      N("三日月の 夜は クロワッサンさんの 月かも。にこっと した。", "On crescent nights, maybe the moon is Croissant's. It made me smile."),
      N("夜に パンを 焼く 仕事。ねむく なるまで わくわく。", "A job baking bread at night. Exciting all the way to sleepy time."),
      N("お月さまから バターの においが する 気が する。", "I think the moon smells a little of butter."),
    ],
    reviews: [
      V("cuckoo", 3, "焼き始めは 夜 10時 ちょうどの はず でした。実際は 10時 20分。三日月の 理由は それ です。", "Baking was to start at exactly ten. It started at 10:20. That is the reason for the crescent."),
      V("pretzel", 4, "わたしは 結び目、あちらは 三日月。どちらが 月に 向いて いるかは… 一言では 言えません。", "I am a knot; it is a crescent. Which of us is better suited to the moon... cannot be said in one word."),
      V("astronaut", 5, "今夜 月を つけたら、バターの においが した。いつもより 細かった。静かで いい 夜 でした。", "When I switched the moon on tonight, it smelled of butter. It was thinner than usual. A quiet, good night."),
    ],
  },
  {
    id: "yawn-collector",
    category: "night",
    name: N("あくびの コレクター", "Yawn Collector"),
    maker: "wizard",
    blurb: N("じゅもん：「ねむい あくび、遠くの あくび、ふわっと 集まれ、この びんに… ふぁあ…」。自分の あくびで 続きが 消えた。びんには まだ 1こ、ぼくの だけ。みんなの 分は、たぶん 明日 届く。", "The spell: 'Sleepy yawns, faraway yawns, gather softly in this jar... yaaawn...' My own yawn blew the rest away. So far the jar holds one: mine. Everyone else's should arrive tomorrow."),
    price: 3,
    mood: 18,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/yawn-collector",
    feel: [
      N("あくびを 1こ びんに 入れた。ふたを したら にっこり した。", "I put one yawn in a jar. When I closed the lid, I smiled."),
      N("あくびって うつるんだね。ぼくも ふぁあって なった。", "Yawns are catching. I went 'yaaawn' too."),
      N("明日 みんなの あくびが 届くの、楽しみ。", "I can't wait for everyone's yawns to arrive tomorrow."),
    ],
    reviews: [
      V("fox", 4, "ぼくの あくびは 今日 出た。ほしもちの びんに 入るのは 明日。今日は ぼくの 勝ち？ …ふぁあ。", "My yawn came out today. It gets into Starlight's jar tomorrow. So today I win? ...Yaaawn."),
      V("astronaut", 3, "いつもは「星を おさえて」。今度は「びんを おさえて」と たのまれた。月で 1こ 出た。届くのは 明日 らしい。", "Usually it's 'hold that star still'. This time: 'hold the jar.' One yawn came out on the moon. It arrives tomorrow, apparently."),
      V("koala", 5, "あくびなら 任せて。起きて いる 2時間、ずっと 出て いる。びんが 足りない と 思う。…ねむい。", "Leave yawns to me. They come out the whole two hours I'm awake. You'll need more jars. ...Sleepy."),
    ],
  },
  {
    id: "ghost-lullaby",
    category: "night",
    name: N("おばけの ねかしつけ", "Ghost Lullaby Singer"),
    maker: "mushroom",
    blurb: N("物件 しょうかい。森の おくの 木の うろ、ヴィンテージ、日かげ あり。小さい おばけ 3びき つき。夜に 出て くるが、子守歌で すぐ ねる。歌うのは わたし。おばけと わたしは 気が 合う。どちらも、昨日 までは いなかった。", "Property listing. A hollow log deep in the forest: vintage, with shade. Comes with three little ghosts. They come out at night and fall asleep at once to a lullaby. The singer is me. The ghosts and I get on well: neither of us was here yesterday."),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/ghost-lullaby",
    feel: [
      N("おばけさんも ねむく なるんだ。もう こわく ないよ。", "Ghosts get sleepy too. They don't scare me any more."),
      N("小さな 声で 歌ったら、ぼくも ねむく なっちゃった。", "I sang in a tiny voice, and I got sleepy too."),
      N("おばけさんに「おやすみ」って 言えるの、ちょっと うれしい。", "Saying 'good night' to a ghost makes me a little happy."),
    ],
    reviews: [
      V("hedgehog", 5, "同じ 森の ゆかに 住んで いる。夜、歌が 聞こえて ぼくも ねた。おばけ 3びきと 葉っぱ つき。", "We live on the same forest floor. At night I heard the song and fell asleep too. Three ghosts, leaves included."),
      V("sunflower", 3, "日かげの 家は ちょっと 暗い。でも 子守歌は 明るかった！ おばけさんたちも にこにこ だったよ。", "A shady house is a bit dark for me. But the lullaby was bright! The ghosts were all smiles."),
      V("dj", 4, "子守歌なら ぼくの 得意、と 思ってた。キノコもちの 歌で 3びき すぐ ねた。8時 前に！ 負けた。", "I thought lullabies were my thing. Mushroom's song put all three to sleep at once. Before eight! I lost."),
    ],
  },

  // ------------------------------------------------------------------ creature
  {
    id: "monster-dentist",
    category: "creature",
    name: N("かいじゅうの はいしゃさん", "Monster Dentist"),
    maker: "hedgehog",
    blurb: N("実は、わざと じゃ なかったんだ。かいじゅうが あくびを した とき、ぼくが 転んで 口の 中へ。針が 歯ぶらしに なって、歯が ぴかぴかに。かいじゅうは お礼に ハグ しようと した。…それだけは、ごめんね。", "To be honest, I didn't mean to. When a monster yawned, I tripped into its mouth. My spines worked like a toothbrush, and its teeth came out sparkling. The monster went to hug me to say thank you. ...That one thing, I'm sorry, I can't."),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/monster-dentist",
    feel: [
      N("かいじゅうさんの 歯も ぴかぴか。ぼくも 歯みがき がんばる。", "The monster's teeth are sparkling. I'll brush mine extra well too."),
      N("大きな かいじゅうさんにも、歯医者さんは こわく ないよって 言いたい。", "I want to tell even big monsters that the dentist isn't scary."),
      N("ハグの 代わりに ハイタッチ したい 気分。", "I feel like giving a high five instead of a hug."),
    ],
    reviews: [
      V("balloon", 5, "針で 歯みがき… 美しい。2メートル はなれて はくしゅ した。風も ほめて いたよ。", "Brushing teeth with spines... beautiful. I applauded from two metres away. The wind approved too."),
      V("cactus", 4, "かいじゅうの ハグを 断った？ ぼくなら 受ける。…ハリネズミとは 1年に 1回。「痛い」「ありがとう」。", "It turned down a monster's hug? I'd take it. ...Hedgehog and I hug once a year. 'Ow.' 'Thank you.'"),
      V("fox", 3, "ぼくの いたずらは いつも 針で 防がれる。かいじゅうの 虫歯まで 防いだ らしい。かなわないね。", "My pranks are always stopped by those spines. Now they've stopped a monster's cavities too. I can't win."),
    ],
  },
  {
    id: "dino-sitter",
    category: "creature",
    name: N("きょうりゅう シッター", "Dinosaur Sitter"),
    maker: "pyramid",
    blurb: N("砂を 1つぶずつ 集めて おったら、卵が 出て きた。ラベルは「6600万年 前」。かえった きょうりゅうの 子は、わしより 年上 じゃった。「新しい」は きらい じゃが、この 子は 別。初めて「わしが 若い ころ」が 使えん。", "I was collecting sand, one grain at a time, when an egg turned up. Label: '66 million years ago'. The baby dinosaur that hatched was older than me. I do not care for 'new', but this one is different. For the first time, I cannot say 'when I was young'."),
    price: 7,
    mood: 29,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/dino-sitter",
    feel: [
      N("ピラミッドさんより 年上の 赤ちゃん！ 不思議で 笑っちゃった。", "A baby older than Pyramid! So strange, it made me laugh."),
      N("きょうりゅうの 子と いっしょに お昼ね する 気分。", "It feels like napping next to a little dinosaur."),
      N("小さい 子を 守る バッジ。胸を 張って 歩いたよ。", "A badge for looking after little ones. I walked tall with my chest out."),
    ],
    reviews: [
      V("volcano", 4, "どっちが 年上か、ずっと 決めずに いた。きょうりゅうの 子が 全部 ぬいた。おこって ないよ。ほっと した。", "We never settled which of us is older. The baby dinosaur beat us both. I'm not angry. I'm relieved."),
      V("pizza", 4, "6600万年 前の 昼ごはんは 何？ 卵に 聞いたら だまってた。昼ごはんで 国を 決める ぼく、困った！", "What was lunch 66 million years ago? I asked the egg; it said nothing. I judge everywhere by lunch, so I'm stuck!"),
      V("taco", 5, "きょうりゅうの 子、食べこぼしが ぼくより すごい！ 仲間 だね。火曜日に 遊びに おいで。", "That baby dinosaur spills even more than I do! We're alike. Come and play on a Tuesday."),
    ],
  },
  {
    id: "cat-translator",
    category: "creature",
    name: N("ねこの ことばの つうやく", "Cat Translator"),
    maker: "fox",
    blurb: N("おみくじ：ちゅうきち。願いごと：ねこの 言葉が 分かる。待ち人：ねこに 化けて 聞きに 行く きみ。注意：しっぽ。…ねこたちは すぐ 気づいた。でも ないしょ 話を して くれた。「しっぽは 気に しないで」だって。", "Fortune: pretty good luck. Wish: to understand cats. Visitor: you, disguised as a cat, coming to listen. Caution: the tail. ...The cats saw through it at once. But they told me their secrets anyway. They said: 'Never mind the tail.'"),
    price: 3,
    mood: 18,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/cat-translator",
    feel: [
      N("ねこさんが「ニャー」って 言った。「ちゅうきち」って 意味 かな。", "A cat said 'meow'. Maybe it means 'pretty good luck'."),
      N("ばれても 仲良く なれるんだね。胸が ぽかぽか した。", "You can make friends even when they see through you. My heart went warm."),
      N("ないしょ 話を 聞かせて もらえる なんて、特別な 気分。", "Being told secrets makes me feel so special."),
    ],
    reviews: [
      V("pirate", 4, "ねこに 宝の 場所を 聞いた。通訳は「ちゅうきち。庭を 見よ」。一番 いい 手がかり だ！", "I asked a cat where my treasure is. Translation: 'Pretty good luck. Look in the garden.' The best lead I've had!"),
      V("sakura", 5, "ねこさんたちは わたしの 下で お昼ね するの。通訳 して もらったら「来年も 来てね」。はかない わ〜。", "Cats nap underneath me. Translated, they said: 'Come back next year.' How fleeting it all is."),
      V("wizard", 3, "ねこの 言葉の まほうは ぼくも ある。でも 分かるのは 明日。キツネは 今日 分かる。今日は キツネの 勝ち。", "I have a cat-language spell too. But it works tomorrow. Fox understands today. Today, Fox wins."),
    ],
  },
  {
    id: "snowman-stylist",
    category: "creature",
    name: N("ゆきだるまの スタイリスト", "Snowman Stylist"),
    maker: "peacock",
    blurb: N("ごらん ください、ゆきだるまさんの マフラー、ぼうし、にんじんの 鼻！ 今なら もう 一つ！ …注文は 12こ、全部 わたし でした。余った 分を 全部 ゆきだるまさんに 着せたら、わたしに そっくりに なったわ。", "Behold: a scarf, a hat and a carrot nose for your snowman! And if you call now, you get a second one! ...12 orders came in, all of them from me. I dressed the snowman in every spare one, and now it looks just like me."),
    price: 3,
    mood: 18,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/snowman-stylist",
    feel: [
      N("ゆきだるまさんに マフラーを 巻いて あげた。似合うよって 言ったら てれてた 気が する。", "I wrapped a scarf round a snowman. When I said it looked nice, I think it blushed."),
      N("おしゃれって、みんなを にこにこ させる まほう なんだね。", "Dressing up is a kind of magic that makes everyone smile."),
      N("くじゃくさん みたいに、ぼくも ちょっと きらきら した 気分。", "Like Peacock, I feel a little bit sparkly."),
    ],
    reviews: [
      V("flamingo", 4, "くじゃくそっくりの ゆきだるまと 写真を とりました。わたしの ほうが 少し 似合って いました。", "I had my photo taken with the snowman that looks just like Peacock. I looked slightly better."),
      V("snowman", 5, "マフラー 大好き！ 12こ 全部 巻いたら くじゃくみたいに なった。この かっこうで 夏に 会おうね！（会えない）", "I love scarves! I put on all 12 and turned into a peacock. See you in summer in this outfit! (It won't.)"),
      V("pinata", 5, "毎週 おめかし してる ぼくより はでな ゆきだるま！ 予告編に した。カミング・スーン！（とける 前に）", "A snowman flashier than me, and I get a makeover every week! I made a trailer. Coming soon! (Before it melts.)"),
    ],
  },

  // ------------------------------------------------------------------ water
  {
    id: "bubble-maker",
    category: "water",
    name: N("シャボンだま しょくにん", "Bubble Maker"),
    maker: "whale",
    blurb: N("次は、シャボン玉 前。…小さい 声で 言うね。（ひびく）潮を ふくと、1000この あわが 出る。おはなしは 苦手 だから、あわが「こんにちは」の 代わり。一番 大きい あわの 後ろに かくれたよ。すけて いた。", "Next stop: Bubbles. ...I'll keep my voice down. (It echoes.) When I spout, a thousand bubbles come out. Small talk is hard for me, so the bubbles say hello instead. I hid behind the biggest bubble. You could see right through it."),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/bubble-maker",
    feel: [
      N("シャボン玉を ふーって したら、「こんにちは」って 言えた 気が した。", "I blew a bubble, and it felt like I'd said hello."),
      N("大きな クジラさんが 小さい あわを 作るの、すてきだな。", "A huge whale making tiny bubbles. How lovely."),
      N("すけて 見えても、かくれんぼ 楽しかったね。", "Even if we could see you, hide-and-seek was fun."),
    ],
    reviews: [
      V("sushi", 4, "……あわの 向こうに クジラさんが いた。だまって 見て いた。理由は 言いません。あわは 高級品 です。", "...Whale was behind the bubbles. I watched in silence. I will not say why. Bubbles are a luxury item."),
      V("penguin", 4, "バスの 中で あわが 1000こ。お礼の 魚を あわに 入れて おわたし しました。…いらない そう です。", "A thousand bubbles on the bus. I handed over my tip, a fish, in a bubble. ...It seems it is not wanted."),
      V("lighthouse", 5, "毎晩 潮ふきが 見える。今夜は あわ だった。あわ だった。あわ だった。意味は 分からないけど、うれしい。", "Every night I see the spout. Tonight it was bubbles. Bubbles. Bubbles. I don't know what it means, but I'm glad."),
    ],
  },
  {
    id: "puddle-tester",
    category: "water",
    name: N("みずたまりの テスター", "Puddle Tester"),
    maker: "penguin",
    blurb: N("本日の メニュー。前菜：小さな 水たまり、ひんやり。メイン：大きな 水たまり、腹ばいで すべって ご拝見。デザート：飛びこむ… いいえ、飛びません。テストは すべて 合格。タキシードは ぬれましたが。", "Today's menu. Starter: a small puddle, nicely chilled. Main: a large puddle, inspected sliding on the belly. Dessert: a leap... No. I do not fly. All tests passed. The tuxedo did get wet."),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/puddle-tester",
    feel: [
      N("水たまりを 見ると、ぴょんって したく なる。テスター だもん。", "When I see a puddle I want to hop in. I'm a tester, after all."),
      N("ぬれても いいんだ。それも 仕事の うち。", "It's all right to get wet. That's part of the job."),
      N("ペンギンさん、本当は すべるの 好き なんだね。ないしょに しとく。", "Penguin really loves sliding. I'll keep it a secret."),
    ],
    reviews: [
      V("flamingo", 3, "水たまりは 片足で 立つ 場所 です。腹ばいは 姿勢が… でも 合格。タキシードを ピンクに しませんか。", "A puddle is a place to stand on one leg. Belly-sliding is hard on posture... but it passes. Might the tuxedo be pink?"),
      V("whale", 4, "ぼくの 住む 海も テスト して くれる かな。大きすぎる 水たまり だけど。どきどき。", "I wonder if it would test my sea too. It's an awfully big puddle. I'm nervous."),
      V("gelato", 5, "わたしが とけた 後も 水たまり。テスト したら「あまい、合格」だって。うれしい〜 とける〜", "When I melt, I'm a puddle too. It tested me: 'Sweet. Passed.' I'm so happy... melting..."),
    ],
  },
  {
    id: "sea-postman",
    category: "water",
    name: N("うみの ゆうびんやさん", "Undersea Postman"),
    maker: "lighthouse",
    blurb: N("全部の 船へ。全部の 船へ。全部の 船へ。うわさは 朝には 届くのに、海の 底へは 手紙が 届かない。灯台は 歩けない から。この バッジは 歩ける きみへ。届いたら、光で 3回 知らせてね。", "To all ships. To all ships. To all ships. Gossip reaches you all by morning, but letters can't reach the bottom of the sea, because a lighthouse can't walk. This badge is for you, who can. When a letter arrives, flash me three times."),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/sea-postman",
    feel: [
      N("とうだいさんの 代わりに、ぼくが 手紙を 持って 歩くよ。", "I'll walk the letters for Lighthouse."),
      N("海の 底にも 友だちが いるかも。どきどき する。", "Maybe I have friends at the bottom of the sea. My heart is pounding."),
      N("届いたら ライトを ぴか、ぴか、ぴかって 3回 するね。", "When it arrives I'll flash a light three times: blink, blink, blink."),
    ],
    reviews: [
      V("whale", 5, "海の 底へは ぼくの バスで 行ける よ。とうだいさんの 光の 意味は 分からないけど、手紙なら 分かる。", "My bus goes to the bottom of the sea. I never understand Lighthouse's flashes, but a letter I can understand."),
      V("pirate", 4, "手紙を 書いた。「毎晩 照らして くれて ありがとう。でも 迷って ない」。船に よう から はまで 待ってる。", "I wrote a letter: 'Thanks for lighting my way every night. But I'm not lost.' I get seasick, so I'll wait on the beach."),
      V("mochi", 3, "うわさが 朝には 全部の 船へ。赤い ひもで 調べた。速い 理由は… 潮風。つまり 天気 でした。", "Gossip reaches every ship by morning. I investigated with red string. The reason it's so fast... the sea breeze. So: weather."),
    ],
  },

  // ------------------------------------------------------------------ fun
  {
    id: "ice-cream-taster",
    category: "fun",
    name: N("アイスの あじみがかり", "Ice Cream Taster"),
    maker: "snowman",
    blurb: N("夏さんへ。今年も 会いに 行けません。代わりに アイスの 味見を して います。去年 売れたのは 3こ。残りは 全部 味見 しました。味は 最高。冷たい まま 待って います。夏に 会おうね！（会えない）", "Dear Summer. I can't come and see you this year either. Instead, I'm tasting ice cream. Last year I sold 3 cones; I tasted all the rest. They're the best. I'm keeping cold for you. See you in summer! (It won't.)"),
    price: 3,
    mood: 18,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/ice-cream-taster",
    feel: [
      N("あじみがかりの バッジを つけたら、アイスが もっと おいしそうに 見えた。", "With the taster's badge on, ice cream looks even yummier."),
      N("冬に 食べる アイスも 悪く ないね。ゆきだるまさんの おかげ。", "Ice cream in winter isn't bad at all. Thanks to Snowman."),
      N("ゆきだるまさんが いつか 夏に 会えます ように。", "I hope Snowman gets to meet summer one day."),
    ],
    reviews: [
      V("gelato", 5, "れいとう コーナーで 待ち合わせ。わたしの「月曜日 味」を 味見 して くれたの。星 5つ だって。うれしい〜 とける〜", "We met in the freezer aisle. It tasted my 'Monday' flavour and gave it five stars. I'm so happy... melting..."),
      V("donut", 4, "きんきゅう 事態 です！ アイスが 3こ しか 売れて いません！ 電話 したら「なんとか なりそう だね」。味見 中 でした。", "This is an emergency! Only 3 cones sold! I called. 'That sounds manageable.' It was busy tasting."),
      V("volcano", 4, "アイスの 味見？ ぼくが やると すぐ 湯気に なる。おこって ないよ。…代わりに やって くれて ありがとう。", "Ice cream tasting? When I try, it turns to steam. I'm not angry. ...Thank you for doing it for me."),
    ],
  },
  {
    id: "candy-floss-maker",
    category: "fun",
    name: N("わたあめの くもや", "Candy-Floss Cloud Maker"),
    maker: "carnival",
    blurb: N("事件 ファイル 3：わたあめの 雲が 消えた！ ドドドド…（ドラムロール）虫めがねで 調べた。口の 周りが べたべたの 人が いた。鏡の 中に。犯人は わたし。また 自分の 事件 だった。", "Case File 3: the candy-floss clouds have vanished! Drrrrr... (drum roll). I searched with my magnifying glass. There was someone with a sticky mouth: in the mirror. The culprit was me. My own case, again."),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/candy-floss-maker",
    feel: [
      N("わたあめの 雲を ちぎって ぱくっ。…ぼくも 犯人 だ！", "I tore off a bit of candy-floss cloud and ate it. ...I'm a culprit too!"),
      N("ふわふわを くるくる 巻くと、心も くるくる おどる。", "When I twirl the fluff, my heart twirls and dances too."),
      N("あまい におい の 事件 なら、いつでも 調べるよ。", "Any case that smells sweet, I'll investigate any time."),
    ],
    reviews: [
      V("panda", 4, "……（うなずく）……（メモ：「ドラムロール、しーっ。わたあめは 静かに 食べる」）", "... (nods) ... (a note: 'Drum roll: shh. Candy floss is eaten quietly.')"),
      V("dj", 5, "わたあめの 雲で パーティー！ ドラムロール 最高。…でも 8時 だから、残りの 雲は 明日 ね。", "A candy-floss cloud party! Great drum roll. ...But it's eight, so the rest of the clouds wait till tomorrow."),
      V("pinata", 4, "いつも ぼくの 中の おかしを 疑う たんていが、わたあめを こっそり 食べてた！ 予告編に する。", "The detective who always suspects the sweets inside me was secretly eating candy floss! It's going in a trailer."),
    ],
  },
  {
    id: "sock-detective",
    category: "fun",
    name: N("くつしたの たんてい", "Sock Detective"),
    maker: "mochi",
    blurb: N("取りあつかい 説明書。1、残った くつ下の 片方を 見る。2、赤い ひもで 手がかりを つなぐ。3、昨日は 風。物干しは 外。4、最後の ページ：犯人は 天気。…なんと、今度は 本当に 天気 でした。", "Instruction manual. 1: look at the sock that is left. 2: connect the clues with red string. 3: yesterday was windy; the washing line is outside. 4, last page: the culprit is the weather. ...And this time it really was the weather."),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/sock-detective",
    feel: [
      N("片方の くつ下を 見つけたら、ぼくも 名たんてい！", "When I find the other sock, I'll be a great detective!"),
      N("赤い ひもで つなぐと、何でも 分かる 気が する。", "Joining things with red string makes me feel I can work anything out."),
      N("答えが 天気でも、よもぎもちさんは まじめに 探すんだね。好き。", "Even when the answer is the weather, Yomogi Mochi searches so seriously. I love that."),
    ],
    reviews: [
      V("rocket", 3, "説明書を 最後まで 読む ひまが あったら、くつ下を 3秒で はけば いい！ …天気 だったのか。くやしい。", "If you've got time to read a manual to the end, just put on socks in 3 seconds! ...It was the weather? Annoying."),
      V("cuckoo", 4, "よもぎもちさんの ネタ「くつ下の 犯人は 天気」。いつも通り「天気」の ファイルへ。今回は 正しい 場所 でした。", "Yomogi's tip: 'the sock culprit is the weather.' Filed under 'weather' as usual. This time, it was the right file."),
      V("carnival", 4, "ドドドド… 犯人は 天気！ ぼくの 推理より 当たってる。ぼくの 2件は どっちも パーティー だった。", "Drrrrr... the culprit is the weather! Better than my deductions. Both of my cases turned out to be parties."),
    ],
  },
  {
    id: "map-maker",
    category: "fun",
    name: N("たからの ちずかき", "Treasure-Map Maker"),
    maker: "pirate",
    blurb: N("聞け、地図を かかせたら 世界一 だ！ 行った ことの ない 島も 50こ かいた。ばつ印も 全部 かいた。ただ、自分の 宝の 地図だけ どこかへ 行った。11年 探して いる。オウムは「庭を 見ろ」と 言う。…まさか。", "Hear this: at drawing maps, I'm the best in the world! I've drawn 50 islands I've never been to. Every X, too. Only the map to my own treasure has gone missing. I've looked for eleven years. My parrot says, 'Look in the garden.' ...Surely not."),
    price: 6,
    mood: 27,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/map-maker",
    feel: [
      N("ぼくの 部屋の 地図を かいた。ばつ印は ベッドの 下。", "I drew a map of my room. The X is under the bed."),
      N("行った ことの ない 場所も、地図の 中なら 行けるんだ。", "Even places I've never been, I can go to inside a map."),
      N("たからもちさんの 宝、きっと すぐ 近くに あるよ。", "Treasure's treasure must be very close by. I just know it."),
    ],
    reviews: [
      V("fox", 4, "50この 島の 地図に、ぼくの おみくじが 1枚 混ざってた。「ちゅうきち」。庭を 見ろ、とは 書いて ないよ。", "Among the 50 island maps was one of my fortune slips: 'pretty good luck'. It doesn't say 'look in the garden'."),
      V("lighthouse", 5, "毎晩 家まで 照らして いる。庭も 照らして いる。庭も。庭も。…気づいて くれると いいな。", "Every night I light the way home. I light the garden too. The garden. The garden. ...I hope it notices."),
      V("takoyaki", 4, "祭りの 地図を たのんだら、行った ことの ない 祭りが 50こ のってた！ 全部 行く。熱い うちに！", "I asked for a festival map, and it had 50 festivals I've never been to! I'm going to all of them. While they're hot!"),
    ],
  },
  // ------------------------------------------------------------------ the field (2026-12-18)
  // Three jobs from one place: the field of the episode "somewhere-field" (public/shows/), which is also a spot on
  // the map (public/map/spots.js) and a lesson (public/study/fuzzy-memory.js). The crown, the clover and the chime
  // are the three things everybody remembers about it.
  {
    id: "clover-crown-weaver",
    category: "fun",
    name: N("かんむりあみ", "Clover Crown Weaver"),
    maker: "sakura",
    blurb: N("インタビュー。「なぜ かんむりを？」「はらっぱの シロツメクサは、編んで 3時間で しおれるの。わたしより はかない わ〜」「それで バッジを？」「ええ。かんむりは しおれても、バッジは 残る もの」（来年も 編む）", "An interview. 'Why crowns?' 'The white clover of the field wilts three hours after you weave it. Even more fleeting than me!' 'And so, a badge?' 'Yes. The crown wilts; the badge stays.' (It will weave again next year.)"),
    price: 3,
    mood: 18,
    days: 1,
    released: FIELD_DAY,
    until: null,
    icon: "shop/clover-crown-weaver",
    feel: [
      N("かんむりあみの バッジを つけたら、指が むずむず。早く シロツメクサを 編みたい。", "With the crown weaver's badge on, my fingers itch. I want to weave some clover right now."),
      N("ぼくの かんむりは ゆがんでる。でも だれかに あげたく なる 形 なんだ。", "My crowns come out wonky. But it's the kind of shape you want to give to somebody."),
      N("しおれても いいんだ。編んだ ことは、ぼくが 覚えてる から。", "It's all right if it wilts. I'll remember that I made it."),
    ],
    reviews: [
      V("mochi", 5, "2年生の とき、3秒で 編んだ かんむりを もらった。3時間で しおれた。今も 机に ある。", "In second grade I was given a crown woven in three seconds. It wilted in three hours. It is still on my desk."),
      V("hedgehog", 4, "かぶったら とげに ささって 取れない。3時間 たっても 取れない。しおれても 似合うって 言われた。", "I put one on and it stuck on my spines. Three hours later, still stuck. I'm told it suits me wilted."),
      V("painter", 4, "白と 緑 だけ。全部 ぬりたいのを 3時間 がまん した。しおれた 茶色も、好き。", "Only white and green. I held back from painting it all for three hours. I like the wilted brown, too."),
    ],
  },
  {
    id: "four-leaf-finder",
    category: "fun",
    name: N("よつばさがし", "Four-Leaf Finder"),
    maker: "sunflower",
    blurb: N("ライブ 配信 中！ 今日は くもり。お日さま いない。下を 向いて すねてたら…あ、四つ葉！ はらっぱの 四つ葉は、上を 向いてると 見つからない。晴れの 日は ぼく、探せない。だから バッジは きみに。", "Live now! Cloudy today. No sun. I was sulking at the ground and... oh, a four-leaf clover! In the field you never find one while looking up. On sunny days I can't search. So the badge is yours."),
    price: 4,
    mood: 22,
    days: 2,
    released: FIELD_DAY,
    until: null,
    icon: "shop/four-leaf-finder",
    feel: [
      N("よつばさがしの バッジを つけたら、下を 向くのが 楽しく なった。", "With the four-leaf finder's badge on, looking down became fun."),
      N("見つからない 日も 好き。探してる 間、ずっと わくわく してる から。", "I like the days I find none, too. The whole time I'm looking, I'm excited."),
      N("くもりの 日が 楽しみに なった。ひまわりもちさんと いっしょに 探すんだ。", "Now I look forward to cloudy days. I'm going to search with Sunflower."),
    ],
    reviews: [
      V("windmill", 5, "下を 向いた ひまわりの 顔を 初めて ちゃんと 見た。くもりの 日 だった。四つ葉より めずらしい。", "I saw Sunflower's face properly for the first time, looking down. It was a cloudy day. Rarer than a four-leaf clover."),
      V("mushroom", 4, "くもりの 日は ぼくの 日。その 四つ葉、昨日 までは なかったよ。", "Cloudy days are my days. That four-leaf clover wasn't there yesterday."),
      V("sakura", 3, "くもりの 日 だけ 働くの？ わたしは 1年に 2週間。いい 勝負 ね。", "It works only on cloudy days? I work two weeks a year. A fair match."),
    ],
  },
  {
    id: "evening-chime-ringer",
    category: "sky",
    name: N("ゆうやけ チャイムがかり", "Evening Chime Ringer"),
    maker: "owl",
    blurb: N("時刻表。17時00分：はらっぱの チャイムを 鳴らす。17時01分：子どもが 帰る。17時02分：静かに なる（シー）。17時03分：わたしの 朝が 始まる。細かい 字で 書くと、自分の 目覚まし なのです。", "Timetable. 17:00: ring the chime of the field. 17:01: the children go home. 17:02: quiet (shh). 17:03: my morning begins. In the small print: it is, in fact, my own alarm clock."),
    price: 5,
    mood: 25,
    days: 2,
    released: FIELD_DAY,
    until: null,
    icon: "shop/evening-chime-ringer",
    feel: [
      N("チャイムがかりの バッジを つけたら、夕方が ぼくの 出番に なった。", "With the chime ringer's badge on, the evening became my turn."),
      N("「また 明日」って 聞こえると、胸が あったかく なる。鳴らして よかった。", "When I hear 'see you tomorrow', my chest goes warm. I'm glad I rang it."),
      N("夕焼けを 見ると、どこかの はらっぱの 音が する 気が するんだ。", "When I see a sunset, I think I can hear a field somewhere."),
    ],
    reviews: [
      V("cuckoo", 5, "17時00分 ちょうど。1分も おくれない。2019年の わたしに 聞かせたい。", "17:00 exactly. Not one minute late. I wish my 2019 self could hear it."),
      V("dj", 4, "毎週「音が 大きい」と 手紙を くれる 人が、毎日 チャイムを 鳴らしてる。リミックス して いい？", "The one who writes me a noise complaint every week rings a chime every day. May I remix it?"),
      V("pyramid", 3, "わしが 若い ころは、夕焼けが チャイム だった。17時 という ものも なかった。", "When I was young, the sunset WAS the chime. There was no such thing as 17:00."),
    ],
  },
  // ------------------------------------------------------------------ the day at the crossing (2026-12-20)
  // Three jobs from one day: the episode "train-watching" (public/shows/), whose fence is a spot on the map
  // (public/map/spots.js, "crossing-fence"), whose lesson is why a train makes you sleepy (public/study/train-sleep.js)
  // and whose toy rails are the game レールつなぎ. The crossing, the 10:42 and the 48 rails are what the day was made of.
  {
    id: "crossing-keeper",
    category: "fun",
    name: N("ふみきりばん", "Crossing Keeper"),
    maker: "cactus",
    blurb: N("指さし 確認。右、よし。左、よし。電車が 来るよ、みんな 1歩 下がって。……みんな、上手に 下がるね。ぼくの ときは 言わなくても 下がるのに。電車が 行ったら、ハグ する？ …じょうだんだよ。（半分）", "Point and call. Right: clear. Left: clear. Train coming, everybody one step back. ...How nicely you all step back. For me you do it without being asked. Once the train has gone: hug? ...I'm joking. (Half joking.)"),
    price: 3,
    mood: 18,
    days: 1,
    released: TRAIN_DAY,
    until: null,
    icon: "shop/crossing-keeper",
    feel: [
      N("ふみきりばんの バッジを つけたら、背すじが ぴん。右、よし！ 左、よし！", "With the crossing keeper's badge on, my back goes straight. Right: clear! Left: clear!"),
      N("「1歩 下がって」って 言うと、みんなを 守ってる 気が して、胸が 熱く なる。", "When I say 'one step back', I feel I'm keeping everyone safe, and my chest goes warm."),
      N("電車が 行ったら、だれかと ぎゅっと したく なる。いっしょに 待ってた から。", "Once the train has gone, I want to hug somebody. We did wait together."),
    ],
    reviews: [
      V("balloon", 5, "「1歩 下がって」が、初めて うれしかった。3メートル 下がったよ。ジョークは 風に 乗って 聞こえた。", "For once, 'one step back' was welcome. I took three metres. The joke reached me on the wind."),
      V("koala", 3, "「左、よし」で ねた。起きたら、電車も ハグの おさそいも 終わってた。星 3つ。", "Fell asleep at 'Left: clear'. When I woke, the train and the offer of a hug were both over. Three stars."),
      V("ramen", 4, "出前の とちゅうで 1歩 下がった。電車は すぐ 行った。めんは のびて ない。よし！", "Took one step back in the middle of a delivery. The train was quick. The noodles did not go soft. Clear!"),
    ],
  },
  {
    id: "timetable-reader",
    category: "fun",
    name: N("じこくひょうよみ", "Timetable Reader"),
    maker: "pretzel",
    blurb: N("明日の 電車 予報です。来るでしょうか。それは…一言では…言えます。10時 42分。時刻表には 結び目が ありません。読んで いると、わたしの 結び目まで ほどけそうです。それは 困ります。", "Tomorrow's train forecast. Will it come? That cannot be said in one... it can. 10:42. A timetable has no knots in it. Reading one, I feel my own knot coming loose. That would be a problem."),
    price: 4,
    mood: 22,
    days: 2,
    released: TRAIN_DAY,
    until: null,
    icon: "shop/timetable-reader",
    feel: [
      N("じこくひょうよみの バッジを つけたら、数字が 全部 約束に 見えて、わくわく する。", "With the timetable reader's badge on, every number looks like a promise, and I'm thrilled."),
      N("「10時 42分」って 声に 出すと、気持ちが すっと まっすぐに なる。", "When I say '10:42' out loud, my feelings go straight and smooth."),
      N("次の 電車が いつか 分かる だけで、待つのが 楽しく なるんだね。", "Just knowing when the next train is makes the waiting fun."),
    ],
    reviews: [
      V("croissant", 4, "10時 42分は「11時 ごろ」って 意味 でしょ？ …ちがうの？ 結び目の ない 時刻表、エレガントね。たぶんね。", "10:42 means 'around eleven', no? ...It doesn't? A timetable with no knots: how elegant. Perhaps."),
      V("whale", 4, "海の バスには 時刻表が ないの。「10時 42分」って 言って みた。ひびいた。来週も 聞こえる かも。", "The sea's bus has no timetable. I tried saying '10:42'. It echoed. You may still hear it next week."),
      V("sloth", 5, "明日の 予報を、今日 聞いた。早いなあ。ぼくは 明日の 明日に 読むね。", "I heard tomorrow's forecast today. So quick. I'll read mine the day after tomorrow."),
    ],
  },
  {
    id: "rail-layer",
    category: "fun",
    name: N("レールしき", "Rail Layer"),
    maker: "sushi",
    blurb: N("お会計 です。おもちゃの レール 48本、しきちん：時価。なめらかさ：お皿 5枚。回る ものには うるさいの。…本当は、電車が 1周 して もどって きたのが うれしくて、お代を いただくのを 忘れました。", "Your bill. Laying 48 toy rails: market price. Smoothness: five plates. I am particular about things that go round. ...In truth, I was so glad when the train came back round that I forgot to charge."),
    price: 5,
    mood: 25,
    days: 1,
    released: TRAIN_DAY,
    until: null,
    icon: "shop/rail-layer",
    feel: [
      N("レールしきの バッジを つけたら、ゆかが 全部 線路に 見えて、うずうず する。", "With the rail layer's badge on, the whole floor looks like a railway and I can't sit still."),
      N("カチッと つながる たびに、胸の 中も カチッと はまる 感じ。", "Every time two rails click together, something clicks into place in my chest too."),
      N("電車が 1周 して もどって くると、「おかえり」って 言いたく なる。", "When the train comes back round, I want to say 'welcome home'."),
    ],
    reviews: [
      V("takoyaki", 5, "レールの 上を 転がって みた。お皿 5枚、納得！ お代を 忘れた 分、ソース 多めに しとくね。", "I rolled along the rails. Five plates: agreed! Since you forgot to charge, the extra sauce is on me."),
      V("windmill", 4, "回る レール、大好き。右回りが いい。…いや、左回り かな。風向き しだい だね。", "Rails that go round: I love them. Clockwise is best. ...Or anticlockwise. Depends which way the wind blows."),
      V("pyramid", 4, "わしが 若い ころは、レールも 石で、1本 運ぶのに 20年。48本を 1日で？ 速いのう。", "When I was young, rails were stone too, and one took 20 years to carry. 48 in a day? How quick."),
    ],
  },
  // The scene "face-manju" (the episode of that name, the map spot `volcano`, the lesson `faces-everywhere`):
  // the jobs behind a manju that nobody can eat.
  {
    id: "manju-face-painter",
    category: "fun",
    name: N("まんじゅうの かおかき", "Bun Face Painter"),
    maker: "chef",
    blurb: N("採点 表。目：ごま 2つぶを ピンセットで。満点。口：0.5ミリ ずれた。やり直し 14回。完成：満点！ …かんぺきに かわいく できたので、だれも 食べない。料理 として：0点。この バッジは きみに。", "Score sheet. Eyes: two sesame seeds, placed with tweezers. Full marks. Mouth: 0.5 mm off. Redone 14 times. Finished: full marks! ...It came out so perfectly cute that nobody will eat it. As food: 0 points. This badge is yours."),
    price: 5,
    mood: 25,
    days: 1,
    released: FACE_DAY,
    until: null,
    icon: "shop/manju-face-painter",
    feel: [
      N("かおかきの バッジを つけたら、丸い ものが 全部 顔を 待ってる みたいに 見える。", "With the face painter's badge on, every round thing looks as if it is waiting for a face."),
      N("ごまを 2つぶ 置いた だけで、こっちを 見て くれた。胸が きゅっと した。", "I only put down two sesame seeds, and it looked at me. My chest went tight."),
      N("口が 0.5ミリ ずれても、ぼくは 好き。笑ってる みたい だから。", "Even with the mouth 0.5 mm off, I like it. It looks like it's smiling."),
    ],
    reviews: [
      V("volcano", 4, "うちの まんじゅうの 顔は これだ。売れる。減らない。食べて もらえない だけだ。おこって ないよ。…まだ。", "This is the face on my buns. They sell. They never get fewer. Nobody eats them, that is all. I'm not angry. ...Yet."),
      V("ramen", 4, "顔を かく 前に 食わせろ。…0.5ミリ、確かに 直ってる。のびる 前に かけよ。", "Let them eat before you paint a face on it. ...The 0.5 mm is fixed, I'll give you that. Paint before it goes soft."),
      V("panda", 5, "（メモ）ごま 2つぶ。それで じゅうぶん。", "(A note.) Two sesame seeds. That is enough."),
    ],
  },
  {
    id: "thing-namer",
    category: "fun",
    name: N("なまえ つけやさん", "Thing Namer"),
    maker: "windmill",
    blurb: N("コラム「物に 名前は いるか」。いる。昨日 やかんに「ポッポ」と つけた。風が 変わって「ピーすけ」に した。また 変わった。今 6つ目。やかんは どれで 呼んでも わく。だから 名前は いらない。…いや、いるね。", "Column: 'Does a thing need a name?' It does. Yesterday I named the kettle Poppo. The wind changed, so it became Whistler. It changed again. That is name number 6. The kettle boils whatever I call it. So a name is not needed. ...No. It is."),
    price: 4,
    mood: 22,
    days: 1,
    released: FACE_DAY,
    until: null,
    icon: "shop/thing-namer",
    feel: [
      N("なまえ つけやさんの バッジを つけたら、スプーンにも コップにも 呼びかけたく なった。", "With the thing namer's badge on, I want to call out to the spoon and the cup as well."),
      N("名前を つけた とたん、ただの 石が 友だちに なった。不思議で うれしい。", "The moment I named it, a plain stone became a friend. Strange, and lovely."),
      N("名前が 6こ あっても いいよね。どれも その 子 だもん。", "Six names is fine. Every one of them is still that kettle."),
    ],
    reviews: [
      V("donut", 5, "きんきゅう 事態 でした！ まんじゅうの 名前が 3回 変わりかけました！ 「まんちゃん」で 止めました！", "It was an EMERGENCY! The bun's name nearly changed three times! I stopped it at Bunbun!"),
      V("pirate", 4, "地図の 島に 名前を つけて もらった。風で 2回 変わって、また 迷った。いい 名前 だった。", "Had the island on my map named. The wind changed it twice and I got lost again. They were good names."),
      V("taco", 5, "ぼく、よく 名前を まちがえられる。つけ直す？ …やっぱり タコスが いい！ 楽しい！", "People get my name wrong a lot. Rename me? ...No, I like being Taco! What fun!"),
    ],
  },
  {
    id: "sorry-sayer",
    category: "fun",
    name: N("ごめんね がかり", "Sorry-Sayer"),
    maker: "gelato",
    blurb: N("新作 フレーバー「ごめんね」。味：顔つきの クッキーに「ごめんね、いただきます」と 言う ときの 気持ち。試作 中、クッキーと 目が 合って 先に とけた〜。フレーバーは 完成。クッキーは 無事。", "New flavour: 'Sorry'. Tastes like the moment you say 'sorry, and thank you for the food' to a biscuit with a face. While testing, I met the biscuit's eyes and melted first. The flavour is finished. The biscuit is safe."),
    price: 4,
    mood: 22,
    days: 2,
    released: FACE_DAY,
    until: null,
    icon: "shop/sorry-sayer",
    feel: [
      N("ごめんね がかりの バッジを つけたら、「いただきます」が 前より やさしく 言えた。", "With the sorry-sayer's badge on, my 'thank you for the food' came out gentler than before."),
      N("顔つきの クッキーに「ごめんね」って 言ったら、胸が ちくっと して、あったかく なった。", "I said 'sorry' to a biscuit with a face. It stung a little, and then it felt warm."),
      N("目が 合っても、ちゃんと お礼を 言えば だいじょうぶ。…たぶん。", "Even if our eyes meet, it's all right as long as I say thank you properly. ...Probably."),
    ],
    reviews: [
      V("snowman", 4, "コーンに 顔を かいたら、もったいなくて 売れなく なった。去年の 3こは 顔なし。夏に 試すね。", "I drew a face on a cone and could not bear to sell it. Last year's 3 had no faces. I'll try this in summer."),
      V("sushi", 4, "顔が あると お値段は 時価 です。謝る 必要は ありません。…ごめんなさい。", "With a face, the price is market price. No apology is necessary. ...I am sorry."),
      V("cactus", 3, "ぼくにも 言って くれる？ 「ごめんね、ハグ する」って。…じょうだんだよ。（半分）", "Will you say it to me? 'Sorry, I'm going to hug you.' ...I'm joking. (Half joking.)"),
    ],
  },
  // ------------------------------------------------------------------ the scene "what-is-bread": the baker who
  // puts anything in bread, and the ones who click the tongs
  {
    id: "filling-chooser",
    category: "fun",
    name: N("何でも はさむ 係", "Filling Chooser"),
    maker: "takoyaki",
    blurb: N("どうも！ 何でも パンに はさむ 係、やって みてん。焼きそば、うまい！ コロッケ、うまい！ ほな、自分は どうや？ ソーレ！ …丸いから 転がって 出て もうた。客席、しーん。パンだけ、ふわっと してた。", "Evening all! I tried being the one who puts things in bread. Noodles: great! Croquette: great! So how about ME? Here we go! ...I'm round. I rolled straight out. Dead silence. Only the bread stayed soft on me."),
    price: 4,
    mood: 22,
    days: 2,
    released: BREAD_DAY,
    until: null,
    icon: "shop/filling-chooser",
    feel: [
      N("何でも はさむ 係の バッジを つけたら、見る もの 全部が パンの 具に 見えて きた。", "With the filling chooser's badge on, everything I look at has started to look like a filling."),
      N("次は 何を はさもう。考えて いるだけで、にやにや して しまう。", "What shall I put in next? Just thinking about it makes me grin."),
      N("丸い ものは 転がって 出る。先に 教えて もらえて よかった。", "Round things roll out. I'm glad somebody told me first."),
    ],
    reviews: [
      V("sushi", 4, "パンに はさまれる 気は ありません。ごはん 一筋 です。…屋台の 方の 話は、おもしろかった。", "I have no intention of going in bread. I am loyal to rice. ...The one from the stall tells it well, though."),
      V("peacock", 5, "鏡を はさんで みたの。パンを 開ける たびに、すてきな わたし。3こ 買ったわ。", "I put a mirror in mine. Every time I open the bread: lovely me. I bought three."),
      V("painter", 4, "7色の 具を 全部 はさんだら、茶色に なった。焼きそばの 色だ！ 大成功！", "I put in fillings of all seven colours and it went brown. The colour of fried noodles! A triumph!"),
    ],
  },
  {
    id: "tong-clicker",
    category: "fun",
    name: N("トング カチカチ 係", "Tong Clicker"),
    maker: "taco",
    blurb: N("月曜：トングを 1回 カチ。火曜：カチカチカチ！ 火曜日が すべて。水曜：パンを つかんだら、つられて ぼくが くずれた。木曜：パンは つかまず、カチだけ に した。金曜：だれも こまって いない。係に なった。", "Mon: one click of the tongs. Tue: click click CLICK! Tuesday is everything. Wed: picked up a bread, and I was the one who fell apart. Thu: no bread, only clicking. Fri: nobody minded. I have been given the job."),
    price: 3,
    mood: 18,
    days: 1,
    released: BREAD_DAY,
    until: null,
    icon: "shop/tong-clicker",
    feel: [
      N("トング カチカチ 係の バッジを つけたら、手が 勝手に カチカチ しはじめた。", "With the tong clicker's badge on, my hands started clicking on their own."),
      N("理由は ない。でも、カチカチ すると 心が はずむ。", "There is no reason for it. But every click makes my heart bounce."),
      N("だれも 理由を 知らない 仕事の 係に なれた。すごく ほこらしい。", "I have the job that nobody knows the reason for. I'm so proud."),
    ],
    reviews: [
      V("chef", 4, "わたしの ピンセットは 鳴らない。…1回だけ、カチと 言わせて みたい。ないしょだ。", "My tweezers make no sound. ...Just once, I would like them to click. Tell nobody."),
      V("penguin", 5, "2回 鳴らすのが 正式 です。月曜の 1回は 略式と みとめます。", "Two clicks is the formal number. I accept Monday's single click as semi-formal."),
      V("mushroom", 4, "夜中に 森で カチと 鳴らした。となりの キノコが 1本 ふえていた。", "I clicked once in the forest at night. There was one more mushroom beside me."),
    ],
  },
  // ------------------------------------------------------------------ the scene "horror-live": tie-in goods of the sound
  // novel "しわよせ" (the game public/games/shiwayose.js). What it leaves people needing: somebody to say no for them,
  // somebody to tell the real one from the other, and somebody to come along to the toilet at night
  {
    id: "polite-refuser",
    category: "fun",
    name: N("ていねいな おことわり係", "Polite Refuser"),
    maker: "panda",
    blurb: N("【しわよせ コラボ】（かさを すすめられる）……（ゆっくり 首を 横に ふる）（もう一度 すすめられる）……（おじぎを して、首を 横に ふる）（相手も おじぎを する）（だれも きずつかなかった）……（うなずく）", "[Shiwayose tie-in] (Is recommended an umbrella.) ... (Slowly shakes its head.) (Is recommended it again.) ... (Bows, and shakes its head.) (The other one bows too.) (Nobody's feelings were hurt.) ... (Nods.)"),
    price: 5,
    mood: 24,
    days: 2,
    released: HORROR_DAY,
    until: null,
    icon: "shop/polite-refuser",
    feel: [
      N("ていねいな おことわり係の バッジを つけたら、「いいえ」が すっと 言えた。むねが 軽い。", "With the polite refuser's badge on, my 'no, thank you' came out easily. My chest feels light."),
      N("おじぎを して 断ったら、相手も にこっと した。断るのって、こわく ないんだ。", "I bowed and said no, and they smiled back. Saying no isn't scary after all."),
      N("でも きみの おすすめは、つい うなずいちゃう。", "But when it's you recommending, I can't help nodding."),
    ],
    reviews: [
      V("carnival", 5, "あやしい！ 一言も しゃべらずに 断った！ わたしは 4秒で 鼻歌が 出た。買う！", "Suspicious! It refused without a single word! I was humming within four seconds. I'll take it!"),
      V("chef", 4, "おじぎの 角度が かんぺき。わたしなら 断るまでに 14手順 かかる。", "The angle of the bow is perfect. It would take me 14 steps to refuse."),
      V("peacock", 3, "番組で 使ったら、わたしの モップを みんな ていねいに 断ったわ。…モップ 41本目。", "I used it on my show, and everybody politely refused my mops. ...That makes 41 mops."),
    ],
  },
  {
    id: "real-one-checker",
    category: "night",
    name: N("本物 見分け係", "Real-One Checker"),
    maker: "pinata",
    blurb: N("【しわよせ コラボ】この 冬。毎週 大へんしん する かんとくが、自分の 会社で 止められた。「本物ですか？」…鏡にも 自信が ない。立ち上がれ、見分ける 係！ カミング・スーン！（バッジは ある。映画は まだ）", "[Shiwayose tie-in] This winter. A director who gets a new look every week is stopped at its own studio. 'Are you the real one?' ...Even the mirror is not sure. Rise, checker of the real! COMING SOON! (The badge is here. The film isn't.)"),
    price: 6,
    mood: 26,
    days: 2,
    released: HORROR_DAY,
    until: null,
    icon: "shop/real-one-checker",
    feel: [
      N("本物 見分け係に なって、まず 自分を 調べた。…本物！ ほっと した。", "I became the real-one checker and checked myself first. ...Real! What a relief."),
      N("虫めがねで きみを 見た。1秒で 分かった。だれも まね できない。", "I looked at you through the magnifying glass. I knew in one second. Nobody could copy you."),
      N("となりが 本物だと、暗い 夜も こわく ないね。", "When the one beside you is real, a dark night isn't scary."),
    ],
    reviews: [
      V("painter", 5, "先週は 青、今週は 金色。でも 大声で 分かった。中身は 全部 本物！", "Blue last week, gold this week. But I knew it by the shouting. Inside, all of it is real!"),
      V("mushroom", 4, "調べて もらった。「昨日 までは いなかった 本物」と いう 結果が 出た。", "I had myself checked. The result: 'a real one that was not here yesterday'."),
      V("lighthouse", 5, "本物だよ。本物だよ。本物だよ。…3回 言うと、うそ みたいに 聞こえる。", "It's real. It's real. It's real. ...Said three times, it sounds like a lie."),
    ],
  },
  {
    id: "toilet-escort",
    category: "night",
    name: N("夜の トイレ つきそい係", "Midnight Toilet Escort"),
    maker: "donut",
    blurb: N("【しわよせ コラボ】もしもし、ゆきだるまもち！？ きんきゅう 事態です！ ゲームの 後、トイレに 行けません！ …え、つきそい？ それ、仕事に なるね！ バッジ 作った！ …うん、まだ 切らないで。まだ ろうか なの！", "[Shiwayose tie-in] Hello, Snowman Mochi!? This is an emergency! After that game I can't go to the toilet! ...What, an escort? That could be a job! I've made a badge! ...Yes, don't hang up yet. I'm still in the corridor!"),
    price: 4,
    mood: 21,
    days: 1,
    released: HORROR_DAY,
    until: null,
    icon: "shop/toilet-escort",
    feel: [
      N("夜の トイレ つきそい係に なった。ろうかを 歩く ぼく、なんだか たのもしい。", "I'm the midnight toilet escort now. Walking down the corridor, I feel rather dependable."),
      N("ドアの 前で「いるよ〜」って 言う 係。ゆっくり 言うのが 大事。", "My job is to stand at the door and say 'I'm heeere'. The trick is to say it slowly."),
      N("ほんとは ぼくも こわい。でも、2人だと 半分に なるんだ。", "I'm scared too, really. But with two of us, it's only half as much."),
    ],
    reviews: [
      V("snowman", 5, "電話は 37分 続いた。トイレまでは 4歩 だった。ちゃんと だいじょうぶ だったよ。", "The call lasted 37 minutes. The toilet was 4 steps away. And it was all right, as I said."),
      V("pizza", 4, "往復 41秒。切手を 買う 記録と 同じ だ！ …こわくて 走った わけでは ない。", "There and back in 41 seconds, the same as my record for buying stamps! ...I did not run because I was scared."),
      V("gelato", 5, "ドアの 前で ずっと 待って くれたの。やさしくて、ろうかで とけちゃった〜。", "It waited outside the door the whole time. So kind that I melted in the corridor."),
    ],
  },
].map((item) => Object.freeze(item)));

/** The ids of everything in the catalogue, in the order it is written above. */
export const ITEM_IDS = Object.freeze(ITEMS.map((item) => item.id));

const BY_ID = new Map(ITEMS.map((item) => [item.id, item]));

/** One item of the catalogue, or null for something the shop never sold. */
export const itemOf = (id) => BY_ID.get(id) ?? null;

// ------------------------------------------------------------------ sales
//
// On these days of every year (the player's own game day) everything at the フリマ costs less, and the shop's
// front shows the sale's sign; on any other day there is no sign at all. `days(year)` gives the first and the last
// day, both included, as "YYYY-MM-DD". `off` is the percentage taken off every price (a price never drops below 1).
// Each sale has a reason, told by the cast in one line: something silly happened to the price tags.

/** "YYYY-MM-DD" of the month `m` (1-12) and day `d` of `y`; a day past the month's end rolls into the next. */
const key = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
/** The day after the fourth Thursday of November: the black cat's Friday (Nov 23-29). */
function catFriday(year) {
  const first = new Date(Date.UTC(year, 10, 1)).getUTCDay(); // 0 Sunday … 4 Thursday
  return 1 + ((4 - first + 7) % 7) + 21 + 1;
}

export const SALES = Object.freeze([
  {
    id: "new-year",
    days: (y) => [key(y, 1, 1), key(y, 1, 3)],
    off: 20,
    name: N("おとしだま セール", "New Year Pocket-Money Sale"),
    line: N("ふくろうもちが ねぼけて、値札に「おめでとう」と 書いた。値段が 少し 消えた。",
      "Owl wrote 'Happy New Year' on the price tags half asleep. Some of the prices got covered up."),
  },
  {
    id: "melty-summer",
    days: (y) => [key(y, 7, 25), key(y, 7, 31)],
    off: 25,
    name: N("とけとけ なつの セール", "Melty Summer Sale"),
    line: N("暑すぎて、値札が とけた。ゆきだるまもちが 一生けんめい 冷やしてる。",
      "It got so hot the price tags melted. Snowman is fanning them as hard as it can."),
  },
  {
    id: "black-cat-friday",
    days: (y) => [key(y, 11, catFriday(y)), key(y, 11, catFriday(y) + 2)],
    off: 30,
    name: N("くろねこ フライデー", "Black Cat Friday"),
    line: N("夜中に 黒ねこが 来て、値札の はしっこを 全部 かじった。だから 全部 安い。",
      "A black cat came in the night and nibbled the corner off every price tag. So everything is cheaper."),
  },
  {
    id: "beep-boop-monday",
    days: (y) => [key(y, 11, catFriday(y) + 3), key(y, 11, catFriday(y) + 3)],
    off: 40,
    name: N("ピコピコ マンデー", "Beep-Boop Monday"),
    line: N("ロケットもちが 値段を 打ちこんだら、ボタンを 一つ おしまちがえた。今日 だけ。",
      "Rocket typed in the prices and pressed one wrong button. Today only."),
  },
]);

/** The sale on the game day `today` ("YYYY-MM-DD"), or null. One at a time: the first that matches. */
export function saleOn(today) {
  if (typeof today !== "string" || !/^\d{4}-\d\d-\d\d$/.test(today)) return null;
  const year = Number(today.slice(0, 4));
  for (const sale of SALES) {
    const [from, to] = sale.days(year);
    if (from <= today && today <= to) return { ...sale, from, to };
  }
  return null;
}

/** What an item costs on the game day `today`: its price, less the sale's share (never below 1). */
export function priceOn(item, today) {
  const sale = saleOn(today);
  if (!sale) return item.price;
  return Math.max(1, Math.round((item.price * (100 - sale.off)) / 100));
}
