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
//              a timetable, a point-and-call check, a forecast, a bill, a score sheet, a newspaper column, a flavour card): a new item takes a form
//              nobody has used. It holds every concrete fact that the item's reviews and feel lines rely on
//   price      in はなまる, 2…8
//   days       how long the delivery takes: 1, 2 or 3 days
//   mood       what it adds to ごきげん, once, when its box is opened: 14…30, a little more for a pricier badge.
//              Badges lift the mood; they do not feed: おなか is for ごはん only
//   released   the day it came out: it wears NEW for a few days (public/news.js)
//   until      null, or the last day a seasonal badge is in the shop (owned ones stay)
//   icon       the drawing, a badge: public/assets/<icon>.svg (the box it arrives in is public/assets/shop/box.svg)
//   feel       three stock lines: how the pet feels now that it wears the badge and gets to be this job, in the
//              first person, like a line of its diary (a feeling, not a fact): cheerful, never a full tummy,
//              touching the blurb's story where that comes naturally
//   reviews    the buyers' reviews: exactly three, by three different members of the cast, written in character.
//              ALWAYS READ public/cast.js BEFORE WRITING ONE. The rule: a review is never by the item's seller, and
//              it reacts to a fact of THIS badge (one its blurb states) in that character's own voice —
//              a line that would fit any other item is not a review. Prefer reviewers who have a bond with the
//              seller (BONDS) and let it show: Owl on Moonlight's 02:00 wave, Cuckoo filing Mochi's tip.
//              Nobody reviews more than three items in the whole catalogue
// Every badge is owned once and worn, so there is no `once` and no `place`.
// Japanese is for young children: kana, with spaces between words, numbers as digits. No emoji, no real brands.
// Kind and safe: nobody is mocked for what they cannot help, nobody is mean, nothing is scary (the ghosts are cosy).

const N = (ja, en) => ({ ja, en });
const V = (by, stars, ja, en) => ({ by, stars, ja, en });

const RELEASED = "2026-12-12";
const FIELD_DAY = "2026-12-18"; // the day of the scene "somewhere-field"
const TRAIN_DAY = "2026-12-20"; // the day of the scene "train-watching"
const FACE_DAY = "2026-12-21"; // the day of the scene "face-manju"

export const CATEGORIES = Object.freeze(["sky", "night", "creature", "water", "fun"]);

export const ITEMS = Object.freeze([
  // ------------------------------------------------------------------ sky
  {
    id: "star-polisher",
    category: "sky",
    name: N("ほしみがき", "Star Polisher"),
    maker: "astronaut",
    blurb: N("つきの にっし。よる 8じ、つきを つけて ふいた。ほしもちに「ほしも みがいて」と バッジを もらった。ほしは つきより たかい。きろく：「いじょう なし。こわかった」。この バッジは きみへ。ちきゅうから みがいて ね。", "Moon log. 20:00: switched the moon on and dusted it. Starlight Mochi gave me a badge: 'polish the stars too.' The stars are higher than the moon. Entry: 'All quiet. Scary.' This badge is for you. Polish them from the Earth."),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/star-polisher",
    feel: [
      N("ほしみがきの バッジを つけたら、よぞらが ぼくの しごとばに なった。", "With the star polisher's badge on, the night sky became my workplace."),
      N("まどから ほしに ふーって いきを かけた。ぴかって した きが する。", "I huffed on a star from my window. I think it twinkled."),
      N("つきあかりさん、たかい ところは ぼくに まかせて。じめんから だけど。", "Leave the high places to me, Moonlight. From the ground, that is."),
    ],
    reviews: [
      V("wizard", 5, "いちばん いい しごとに ほしみがきまで ついた！ なのに にっしには「こわかった」。なぜ ためいきなのか、まだ わからない。", "The best job there is, and now star polishing too! Yet the log says 'Scary.' I still don't understand the sighing."),
      V("owl", 4, "2じに つきから てを ふって くれた。きょうは ぞうきんも ふって いた。としょかんの にっしに かきました。", "At 02:00 it waved to me from the moon. Tonight it waved a duster too. I wrote it in the library log."),
      V("rocket", 4, "ほしまで のせて いって あげる！ らいしゅう！ …と 3ねん いってる。それまでに ぜんぶ みがいて おいて！", "I'll fly you to the stars! Next week! ...I've said so for three years. Have them all polished by then!"),
    ],
  },
  {
    id: "cloud-shepherd",
    category: "sky",
    name: N("くもの ひつじかい", "Cloud Shepherd"),
    maker: "balloon",
    blurb: N("くもの うた。あさやけ、ひつじの くもが 12ひき。つえは とがって いるから もたない。「どっちへ？」と かぜに きいた。……（ながい ま）……ひつじも わたしも、かぜの いく ほうへ。かえったのは よる だった。", "Cloud song. Sunrise: twelve cloud sheep. I carry no crook; crooks are pointed. 'Which way?' I asked the wind. ...(a long pause)... The sheep and I went where the wind went. We came home at night."),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/cloud-shepherd",
    feel: [
      N("くもを みあげて 1ぴき、2ひきって かぞえた。ぜんぶ ぼくの ひつじ。", "I looked up and counted the clouds, one, two. Every one is my sheep."),
      N("かぜに まかせて いいんだって。こころが ふわっと かるく なった。", "It's all right to let the wind decide. My heart went light and fluffy."),
      N("12ひき ちゃんと よるには かえって きた。ほっと した。", "All twelve came home by night. What a relief."),
    ],
    reviews: [
      V("hedgehog", 5, "とがった つえは もたない、って。ぼくの はりは ぬけないから、2メートル はなれて じっと みおくったよ。", "It carries no crook because crooks are pointed. My spines don't come off, so I waved it off from two metres, very still."),
      V("windmill", 3, "つよい かぜなら ひつじは もっと はやく かえる。でも よるに かえれたなら いい かぜ。…かぜむき しだい だね。", "In a strong wind the sheep would be home sooner. But home by night means a good wind. ...Depends which way it blows."),
      V("cactus", 4, "ひつじは とがって ない ものが すき。だから ぼくは 13ひきめに なれない。…じょうだんだよ。（はんぶん）", "Sheep like things that aren't pointed. So I can't be the thirteenth. ...I'm joking. (Half joking.)"),
    ],
  },
  {
    id: "rainbow-painter",
    category: "sky",
    name: N("にじの いろぬりや", "Rainbow Painter"),
    maker: "painter",
    blurb: N("あめあがりの しごと、1かいめ：あかを ぬったら、だいだいが さびしそう。2かいめ：だいだいも。3かいめから 7かいめ：きいろ、みどり、あお、あい、むらさき。ぜんぶ おなじ ぶんだけ！ えらばなくて いい しごとが あった！", "After-the-rain job, try 1: I painted red, and orange looked lonely. Try 2: orange too. Tries 3 to 7: yellow, green, blue, indigo, violet. All exactly equal! There is a job where you don't have to choose!"),
    price: 6,
    mood: 27,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/rainbow-painter",
    feel: [
      N("すきな いろを 1つに しなくて いいんだ。ぜんぶ すき で いいんだ。", "I don't have to pick one favourite colour. I'm allowed to love them all."),
      N("あめが やむのが たのしみに なった。こんどは ぼくの ばん。", "Now I look forward to the rain stopping. It'll be my turn."),
      N("そらに 7しょくの はしを かける きぶん。わくわく する。", "It feels like building a seven-colour bridge across the sky. So exciting."),
    ],
    reviews: [
      V("pinata", 5, "まいしゅう「ぜんぶ！」と いう にじもちに ぴったりの しごと。こんしゅうの おめかしも 7しょく。カミング・スーン！", "The perfect job for Rainbow, who says 'all of them!' every week. This week's makeover: seven colours too. Coming soon!"),
      V("balloon", 4, "あさやけの そらに にじが かかった。つぎの えいがの ポスターに する。…9わりは やっぱり あさやけ だけど。", "A rainbow over the sunrise. It goes on my next film's poster. ...Nine parts sunrise, all the same."),
      V("sunflower", 5, "あめあがり、いちばん あかるい ほうを むいたら にじ だった！ おひさま どこ？ あ、にじの となりに いた！", "After the rain I turned to the brightest thing, and it was the rainbow! Where's the sun? Oh, right next to it!"),
    ],
  },
  {
    id: "star-catcher",
    category: "sky",
    name: N("ながれぼしの キャッチャー", "Shooting-Star Catcher"),
    maker: "rocket",
    blurb: N("10、9、ながれぼしを とりに いく！ 8、7、グローブ よし！ 6、5、4、きた！ 3… 3… 3… はっしゃだいで とまった ままの グローブに、ほしが ぽすっと はいった。まつのも わるく ない。…いや、もう まてない！", "10, 9: off to catch a shooting star! 8, 7: glove ready! 6, 5, 4: here it comes! 3... 3... 3... It dropped right into my glove, still stuck on the launch pad. Waiting isn't so bad. ...No, I can't wait any more!"),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/star-catcher",
    feel: [
      N("ねがいごとを いう まえに キャッチ しちゃった。ねがいは あした いう。", "I caught it before I could make a wish. I'll make the wish tomorrow."),
      N("まつのが にがてな ロケットさんが、まって つかまえた ほし なんだね。", "Rocket, who hates waiting, waited and caught a star. I like that."),
      N("グローブを ひろげて よぞらを みてる。どきどき が とまらない。", "I hold my glove open and watch the night sky. My heart won't stop thumping."),
    ],
    reviews: [
      V("sloth", 5, "ロケットが まって ほしを とった。まつのは いいよ。…ロケットが すきだよ、と いうのは 3しゅうかんごに する。", "Rocket waited and caught a star. Waiting is nice. ...I'll tell Rocket I like it in about three weeks."),
      V("astronaut", 4, "とんで いない ロケットの グローブに ほしが はいるのが、つきから みえた。にちようの よる、また かばんを つめた。", "From the moon I saw a star land in the glove of a rocket that never took off. On Sunday night I packed my bag again."),
      V("pizza", 4, "ほしが グローブに はいるまで 0.4びょう！ きってを かう きろくより はやい。ロケットに「もっと はやく」と いい かえした。", "Star to glove in 0.4 seconds! Faster than my stamp record. I told Rocket 'could be faster', for once."),
    ],
  },
  {
    id: "thunder-tuner",
    category: "sky",
    name: N("かみなりの ちょうりつし", "Thunder Tuner"),
    maker: "dj",
    blurb: N("イェー、くもの みんな、のってる？ ゴロゴロ、いい ドロップ！ …もうすぐ 8じ。かみなりさん、おとを さげ… いま ぼく「さげて」って いった？ きょくを かえよう。こもりうた リミックス、ゴロ… ゴロ… おやすみ。", "Yeah, clouds, are you dancing? Rumble rumble, great drop! ...It's nearly eight. Thunder, turn it dow... wait, did I just say 'turn it down'? Change of track: the lullaby remix. Rum... ble... good night."),
    price: 6,
    mood: 27,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/thunder-tuner",
    feel: [
      N("かみなりが こもりうたに なった。もう ゴロゴロも こわく ないよ。", "Thunder turned into a lullaby. Rumbles don't scare me any more."),
      N("ゴロゴロの リズムで、ちょっと だけ おどっちゃった。", "I danced a little to the rumble rhythm."),
      N("8じに なったら、そらも ぼくも おやすみ。", "At eight o'clock the sky and I both say good night."),
    ],
    reviews: [
      V("owl", 4, "こんしゅうの くじょう：8じから かみなりが ちいさく なりすぎ。ゴロゴロに あわせて あしは うごいて いません。", "This week's complaint: after eight the thunder is too quiet. My foot was not moving to the rumble."),
      V("carnival", 3, "ドラムロール！ …かみなりの ほうが おおきい。くやしい。8じに やさしく くもから おろされた。あやしい。", "Drum roll! ...The thunder was louder. Unfair. At eight I was gently lifted off the cloud. Suspicious."),
      V("pretzel", 4, "あしたの てんき：かみなり。ただし 8じ までは ノリノリ、8じからは こもりうた。…ひとことでは いえません。", "Tomorrow's weather: thunder. Lively until eight, a lullaby after eight. ...It cannot be said in one word."),
    ],
  },
  {
    id: "sun-waker",
    category: "sky",
    name: N("たいようの おこしやさん", "Sun Waker"),
    maker: "cuckoo",
    blurb: N("ニュース です。けさ 6じ ちょうど、たいようを おこしました。「ポッポー」と なきました。たいようは ぶじ のぼり、とびあがったのは わたくし でした。なお 2019ねんの 1ぷんの ちこくは、まだ わすれて おりません。", "The news. At exactly six this morning, I woke the sun. I called 'cuckoo'. The sun rose safely; the one who jumped was me. Note: I have still not forgotten my one minute late in 2019."),
    price: 8,
    mood: 30,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/sun-waker",
    feel: [
      N("あさ、ぼくが たいようを おこす ばん。「ポッポー」って いって みた。", "In the morning it's my turn to wake the sun. I tried saying 'cuckoo'."),
      N("おひさまが のぼったら、ぼくも びっくりして とびおきた。えへへ。", "When the sun came up, I jumped out of bed in surprise too. Hee hee."),
      N("1ぷん くらい おくれても、おひさまは きっと おこらないよ。", "Even a minute late, I'm sure the sun wouldn't mind."),
    ],
    reviews: [
      V("croissant", 3, "6じ ちょうど？ たいようは まじめね。わたしの ところへは 10じに おこしに きて。それも めやす だけど。たぶんね。", "Exactly six? How earnest the sun is. Come and wake me at ten. Even that is more of a suggestion. Perhaps."),
      V("mochi", 4, "ネタを おくった。「たいようが のぼるのは、はとどけいさんが なくから？」 また「てんき」の ファイルに はいった。", "I sent a tip: 'Does the sun rise because Cuckoo calls?' It was filed under 'weather' again."),
      V("sunflower", 5, "おひさまを おこして くれて ありがとう！ 6じから ずっと そっちを むいてる。おひさま どこ？ あ、いた！", "Thank you for waking the sun! I've faced it since six. Where's the sun? Oh, there!"),
    ],
  },

  // ------------------------------------------------------------------ night
  {
    id: "dream-courier",
    category: "night",
    name: N("ゆめの はいたつにん", "Dream Courier"),
    maker: "koala",
    blurb: N("ゆめの はいたつ、ほし 5つの しごと です。ねむって いる あいだに ゆめを くばる。つまり、ねて いれば いい。こんやの おとどけは 40こ、ぜんぶ えだの ゆめ。くわしい ことは あと 5ふん… （22じかん）", "Dream delivery: a five-star job. You hand out dreams while you are asleep. In other words, you just sleep. Tonight's deliveries: 40, all of them dreams about branches. The details in five more minutes... (22 hours)"),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/dream-courier",
    feel: [
      N("ゆうべ えだの ゆめを みた。コアラさんから とどいたんだ。", "Last night I dreamt about a branch. It came from Koala."),
      N("ねるのが しごと なんて すてき。きょうは はやく ねるね。", "Sleeping as a job! How lovely. I'm going to bed early tonight."),
      N("ぼくも だれかに いい ゆめを とどけたいな。", "I want to deliver a good dream to somebody too."),
    ],
    reviews: [
      V("sloth", 4, "ぼくにも えだの ゆめが とどいた。ゆめの なかでも コアラと レース して、ぼくが まえに いた らしい。しらなかった。", "A branch dream came to me too. We were racing in it, and it seems I was ahead. I hadn't noticed."),
      V("owl", 5, "とどいた ゆめに メモ。「えだ、ほし 5つ」。じを 1つ なおして、だいじに しまいました。おきて いる じかんが ちがうので。", "A note came with the dream: 'Branch, five stars.' I corrected one letter and put it away safely. We are never awake at the same time."),
      V("panda", 5, "……（うなずく）……（メモ：「えだの ゆめ、つぎは たけで」）", "... (nods) ... (a note: 'Branch dream. Next time, bamboo.')"),
    ],
  },
  {
    id: "pillow-inspector",
    category: "night",
    name: N("まくらの けんさかん", "Pillow Inspector"),
    maker: "sloth",
    blurb: N("おといあわせ ありがとう。「まくらの けんさは まだ？」との こと。へんじが 3しゅうかん おくれて ごめんね。1こめの まくらで ためしに ねたら、そのまま だった。けっか：ごうかく。のこり 99こは、あしたの あしたで いい？", "Thank you for your enquiry: 'Is the pillow inspection done yet?' Sorry this reply is three weeks late. I tried out the first pillow and stayed there. Result: pass. Would the day after tomorrow do for the other 99?"),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/pillow-inspector",
    feel: [
      N("ぼくの まくらも ごうかく かな。まいばん けんさ しよう。", "I wonder if my pillow passes. I'll inspect it every night."),
      N("いそがなくて いい しごとって あるんだね。ほっと した。", "There are jobs you don't have to hurry. That makes me feel calm."),
      N("まくらに ほっぺを つけたら、もう ねむい。けんさ ちゅう です。", "Cheek on the pillow, and I'm sleepy already. Inspection in progress."),
    ],
    reviews: [
      V("rocket", 3, "ぼくは まくらを 3びょうで けんさ した。ねむれなかった。ナマケモノが 3しゅうかん かけた りゆうが わかった！", "I inspected a pillow in 3 seconds. Couldn't sleep. Now I see why Sloth took three weeks!"),
      V("koala", 4, "1こめで ねた ナマケモノに ほし 5つ。ぼくなら ねる まえに ほしを つける。…と おもったら ねてた。ほし 4つ。", "Five stars to Sloth for sleeping on pillow number 1. I'd give my stars before sleeping. ...Then I fell asleep. Four stars."),
      V("flamingo", 4, "1つの ポーズを ずっと つづけるのは とくい ですね。まくらの うえでも。せんせいより ながく ねないで ください。", "You are good at holding one pose. Even on a pillow. Please do not sleep longer than your teacher."),
    ],
  },
  {
    id: "moon-baker",
    category: "night",
    name: N("おつきさまの パンやさん", "Moon Baker"),
    maker: "croissant",
    blurb: N("おつきさまの つくりかた。1、バターを たっぷり。2、よる 10じから やく。あさ では ないから まにあう。3、まるく なる まで やく。4、20ぷん ちこく して、できたのは みかづき。わたしに にて いる。たぶんね。", "How to make the moon. 1: plenty of butter. 2: bake from ten at night; it isn't morning, so I can manage. 3: bake until it is round. 4: I was twenty minutes late, and out came a crescent. It looks like me. Perhaps."),
    price: 7,
    mood: 29,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/moon-baker",
    feel: [
      N("みかづきの よるは クロワッサンさんの つきかも。にこっと した。", "On crescent nights, maybe the moon is Croissant's. It made me smile."),
      N("よるに パンを やく しごと。ねむく なるまで わくわく。", "A job baking bread at night. Exciting all the way to sleepy time."),
      N("おつきさまから バターの においが する きが する。", "I think the moon smells a little of butter."),
    ],
    reviews: [
      V("cuckoo", 3, "やきはじめは よる 10じ ちょうどの はず でした。じっさいは 10じ 20ぷん。みかづきの りゆうは それ です。", "Baking was to start at exactly ten. It started at 10:20. That is the reason for the crescent."),
      V("pretzel", 4, "わたしは むすびめ、あちらは みかづき。どちらが つきに むいて いるかは… ひとことでは いえません。", "I am a knot; it is a crescent. Which of us is better suited to the moon... cannot be said in one word."),
      V("astronaut", 5, "こんや つきを つけたら、バターの においが した。いつもより ほそかった。しずかで いい よる でした。", "When I switched the moon on tonight, it smelled of butter. It was thinner than usual. A quiet, good night."),
    ],
  },
  {
    id: "yawn-collector",
    category: "night",
    name: N("あくびの コレクター", "Yawn Collector"),
    maker: "wizard",
    blurb: N("じゅもん：「ねむい あくび、とおくの あくび、ふわっと あつまれ、この びんに… ふぁあ…」。じぶんの あくびで つづきが きえた。びんには まだ 1こ、ぼくの だけ。みんなの ぶんは、たぶん あした とどく。", "The spell: 'Sleepy yawns, faraway yawns, gather softly in this jar... yaaawn...' My own yawn blew the rest away. So far the jar holds one: mine. Everyone else's should arrive tomorrow."),
    price: 3,
    mood: 18,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/yawn-collector",
    feel: [
      N("あくびを 1こ びんに いれた。ふたを したら にっこり した。", "I put one yawn in a jar. When I closed the lid, I smiled."),
      N("あくびって うつるんだね。ぼくも ふぁあって なった。", "Yawns are catching. I went 'yaaawn' too."),
      N("あした みんなの あくびが とどくの、たのしみ。", "I can't wait for everyone's yawns to arrive tomorrow."),
    ],
    reviews: [
      V("fox", 4, "ぼくの あくびは きょう でた。ほしもちの びんに はいるのは あした。きょうは ぼくの かち？ …ふぁあ。", "My yawn came out today. It gets into Starlight's jar tomorrow. So today I win? ...Yaaawn."),
      V("astronaut", 3, "いつもは「ほしを おさえて」。こんどは「びんを おさえて」と たのまれた。つきで 1こ でた。とどくのは あした らしい。", "Usually it's 'hold that star still'. This time: 'hold the jar.' One yawn came out on the moon. It arrives tomorrow, apparently."),
      V("koala", 5, "あくびなら まかせて。おきて いる 2じかん、ずっと でて いる。びんが たりない と おもう。…ねむい。", "Leave yawns to me. They come out the whole two hours I'm awake. You'll need more jars. ...Sleepy."),
    ],
  },
  {
    id: "ghost-lullaby",
    category: "night",
    name: N("おばけの ねかしつけ", "Ghost Lullaby Singer"),
    maker: "mushroom",
    blurb: N("ぶっけん しょうかい。もりの おくの きの うろ、ヴィンテージ、ひかげ あり。ちいさい おばけ 3びき つき。よるに でて くるが、こもりうたで すぐ ねる。うたうのは わたし。おばけと わたしは きが あう。どちらも、きのう までは いなかった。", "Property listing. A hollow log deep in the forest: vintage, with shade. Comes with three little ghosts. They come out at night and fall asleep at once to a lullaby. The singer is me. The ghosts and I get on well: neither of us was here yesterday."),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/ghost-lullaby",
    feel: [
      N("おばけさんも ねむく なるんだ。もう こわく ないよ。", "Ghosts get sleepy too. They don't scare me any more."),
      N("ちいさな こえで うたったら、ぼくも ねむく なっちゃった。", "I sang in a tiny voice, and I got sleepy too."),
      N("おばけさんに「おやすみ」って いえるの、ちょっと うれしい。", "Saying 'good night' to a ghost makes me a little happy."),
    ],
    reviews: [
      V("hedgehog", 5, "おなじ もりの ゆかに すんで いる。よる、うたが きこえて ぼくも ねた。おばけ 3びきと はっぱ つき。", "We live on the same forest floor. At night I heard the song and fell asleep too. Three ghosts, leaves included."),
      V("sunflower", 3, "ひかげの いえは ちょっと くらい。でも こもりうたは あかるかった！ おばけさんたちも にこにこ だったよ。", "A shady house is a bit dark for me. But the lullaby was bright! The ghosts were all smiles."),
      V("dj", 4, "こもりうたなら ぼくの とくい、と おもってた。キノコもちの うたで 3びき すぐ ねた。8じ まえに！ まけた。", "I thought lullabies were my thing. Mushroom's song put all three to sleep at once. Before eight! I lost."),
    ],
  },

  // ------------------------------------------------------------------ creature
  {
    id: "monster-dentist",
    category: "creature",
    name: N("かいじゅうの はいしゃさん", "Monster Dentist"),
    maker: "hedgehog",
    blurb: N("じつは、わざと じゃ なかったんだ。かいじゅうが あくびを した とき、ぼくが ころんで くちの なかへ。はりが はぶらしに なって、はが ぴかぴかに。かいじゅうは おれいに ハグ しようと した。…それだけは、ごめんね。", "To be honest, I didn't mean to. When a monster yawned, I tripped into its mouth. My spines worked like a toothbrush, and its teeth came out sparkling. The monster went to hug me to say thank you. ...That one thing, I'm sorry, I can't."),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/monster-dentist",
    feel: [
      N("かいじゅうさんの はも ぴかぴか。ぼくも はみがき がんばる。", "The monster's teeth are sparkling. I'll brush mine extra well too."),
      N("おおきな かいじゅうさんにも、はいしゃさんは こわく ないよって いいたい。", "I want to tell even big monsters that the dentist isn't scary."),
      N("ハグの かわりに ハイタッチ したい きぶん。", "I feel like giving a high five instead of a hug."),
    ],
    reviews: [
      V("balloon", 5, "はりで はみがき… うつくしい。2メートル はなれて はくしゅ した。かぜも ほめて いたよ。", "Brushing teeth with spines... beautiful. I applauded from two metres away. The wind approved too."),
      V("cactus", 4, "かいじゅうの ハグを ことわった？ ぼくなら うける。…ハリネズミとは 1ねんに 1かい。「いたい」「ありがとう」。", "It turned down a monster's hug? I'd take it. ...Hedgehog and I hug once a year. 'Ow.' 'Thank you.'"),
      V("fox", 3, "ぼくの いたずらは いつも はりで ふせがれる。かいじゅうの むしばまで ふせいだ らしい。かなわないね。", "My pranks are always stopped by those spines. Now they've stopped a monster's cavities too. I can't win."),
    ],
  },
  {
    id: "dino-sitter",
    category: "creature",
    name: N("きょうりゅう シッター", "Dinosaur Sitter"),
    maker: "pyramid",
    blurb: N("すなを 1つぶずつ あつめて おったら、たまごが でて きた。ラベルは「6600まんねん まえ」。かえった きょうりゅうの こは、わしより としうえ じゃった。「あたらしい」は きらい じゃが、この こは べつ。はじめて「わしが わかい ころ」が つかえん。", "I was collecting sand, one grain at a time, when an egg turned up. Label: '66 million years ago'. The baby dinosaur that hatched was older than me. I do not care for 'new', but this one is different. For the first time, I cannot say 'when I was young'."),
    price: 7,
    mood: 29,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/dino-sitter",
    feel: [
      N("ピラミッドさんより としうえの あかちゃん！ ふしぎで わらっちゃった。", "A baby older than Pyramid! So strange, it made me laugh."),
      N("きょうりゅうの こと いっしょに おひるね する きぶん。", "It feels like napping next to a little dinosaur."),
      N("ちいさい こを まもる バッジ。むねを はって あるいたよ。", "A badge for looking after little ones. I walked tall with my chest out."),
    ],
    reviews: [
      V("volcano", 4, "どっちが としうえか、ずっと きめずに いた。きょうりゅうの こが ぜんぶ ぬいた。おこって ないよ。ほっと した。", "We never settled which of us is older. The baby dinosaur beat us both. I'm not angry. I'm relieved."),
      V("pizza", 4, "6600まんねん まえの ひるごはんは なに？ たまごに きいたら だまってた。ひるごはんで くにを きめる ぼく、こまった！", "What was lunch 66 million years ago? I asked the egg; it said nothing. I judge everywhere by lunch, so I'm stuck!"),
      V("taco", 5, "きょうりゅうの こ、たべこぼしが ぼくより すごい！ なかま だね。かようびに あそびに おいで。", "That baby dinosaur spills even more than I do! We're alike. Come and play on a Tuesday."),
    ],
  },
  {
    id: "cat-translator",
    category: "creature",
    name: N("ねこの ことばの つうやく", "Cat Translator"),
    maker: "fox",
    blurb: N("おみくじ：ちゅうきち。ねがいごと：ねこの ことばが わかる。まちびと：ねこに ばけて ききに いく きみ。ちゅうい：しっぽ。…ねこたちは すぐ きづいた。でも ないしょ ばなしを して くれた。「しっぽは きに しないで」だって。", "Fortune: pretty good luck. Wish: to understand cats. Visitor: you, disguised as a cat, coming to listen. Caution: the tail. ...The cats saw through it at once. But they told me their secrets anyway. They said: 'Never mind the tail.'"),
    price: 3,
    mood: 18,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/cat-translator",
    feel: [
      N("ねこさんが「ニャー」って いった。「ちゅうきち」って いみ かな。", "A cat said 'meow'. Maybe it means 'pretty good luck'."),
      N("ばれても なかよく なれるんだね。むねが ぽかぽか した。", "You can make friends even when they see through you. My heart went warm."),
      N("ないしょ ばなしを きかせて もらえる なんて、とくべつな きぶん。", "Being told secrets makes me feel so special."),
    ],
    reviews: [
      V("pirate", 4, "ねこに たからの ばしょを きいた。つうやくは「ちゅうきち。にわを みよ」。いちばん いい てがかり だ！", "I asked a cat where my treasure is. Translation: 'Pretty good luck. Look in the garden.' The best lead I've had!"),
      V("sakura", 5, "ねこさんたちは わたしの したで おひるね するの。つうやく して もらったら「らいねんも きてね」。はかない わ〜。", "Cats nap underneath me. Translated, they said: 'Come back next year.' How fleeting it all is."),
      V("wizard", 3, "ねこの ことばの まほうは ぼくも ある。でも わかるのは あした。キツネは きょう わかる。きょうは キツネの かち。", "I have a cat-language spell too. But it works tomorrow. Fox understands today. Today, Fox wins."),
    ],
  },
  {
    id: "snowman-stylist",
    category: "creature",
    name: N("ゆきだるまの スタイリスト", "Snowman Stylist"),
    maker: "peacock",
    blurb: N("ごらん ください、ゆきだるまさんの マフラー、ぼうし、にんじんの はな！ いまなら もう ひとつ！ …ちゅうもんは 12こ、ぜんぶ わたし でした。あまった ぶんを ぜんぶ ゆきだるまさんに きせたら、わたしに そっくりに なったわ。", "Behold: a scarf, a hat and a carrot nose for your snowman! And if you call now, you get a second one! ...12 orders came in, all of them from me. I dressed the snowman in every spare one, and now it looks just like me."),
    price: 3,
    mood: 18,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/snowman-stylist",
    feel: [
      N("ゆきだるまさんに マフラーを まいて あげた。にあうよって いったら てれてた きが する。", "I wrapped a scarf round a snowman. When I said it looked nice, I think it blushed."),
      N("おしゃれって、みんなを にこにこ させる まほう なんだね。", "Dressing up is a kind of magic that makes everyone smile."),
      N("くじゃくさん みたいに、ぼくも ちょっと きらきら した きぶん。", "Like Peacock, I feel a little bit sparkly."),
    ],
    reviews: [
      V("flamingo", 4, "くじゃくそっくりの ゆきだるまと しゃしんを とりました。わたしの ほうが すこし にあって いました。", "I had my photo taken with the snowman that looks just like Peacock. I looked slightly better."),
      V("snowman", 5, "マフラー だいすき！ 12こ ぜんぶ まいたら くじゃくみたいに なった。この かっこうで なつに あおうね！（あえない）", "I love scarves! I put on all 12 and turned into a peacock. See you in summer in this outfit! (It won't.)"),
      V("pinata", 5, "まいしゅう おめかし してる ぼくより はでな ゆきだるま！ よこくへんに した。カミング・スーン！（とける まえに）", "A snowman flashier than me, and I get a makeover every week! I made a trailer. Coming soon! (Before it melts.)"),
    ],
  },

  // ------------------------------------------------------------------ water
  {
    id: "bubble-maker",
    category: "water",
    name: N("シャボンだま しょくにん", "Bubble Maker"),
    maker: "whale",
    blurb: N("つぎは、シャボンだま まえ。…ちいさい こえで いうね。（ひびく）しおを ふくと、1000この あわが でる。おはなしは にがて だから、あわが「こんにちは」の かわり。いちばん おおきい あわの うしろに かくれたよ。すけて いた。", "Next stop: Bubbles. ...I'll keep my voice down. (It echoes.) When I spout, a thousand bubbles come out. Small talk is hard for me, so the bubbles say hello instead. I hid behind the biggest bubble. You could see right through it."),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/bubble-maker",
    feel: [
      N("シャボンだまを ふーって したら、「こんにちは」って いえた きが した。", "I blew a bubble, and it felt like I'd said hello."),
      N("おおきな クジラさんが ちいさい あわを つくるの、すてきだな。", "A huge whale making tiny bubbles. How lovely."),
      N("すけて みえても、かくれんぼ たのしかったね。", "Even if we could see you, hide-and-seek was fun."),
    ],
    reviews: [
      V("sushi", 4, "……あわの むこうに クジラさんが いた。だまって みて いた。りゆうは いいません。あわは こうきゅうひん です。", "...Whale was behind the bubbles. I watched in silence. I will not say why. Bubbles are a luxury item."),
      V("penguin", 4, "バスの なかで あわが 1000こ。おれいの さかなを あわに いれて おわたし しました。…いらない そう です。", "A thousand bubbles on the bus. I handed over my tip, a fish, in a bubble. ...It seems it is not wanted."),
      V("lighthouse", 5, "まいばん しおふきが みえる。こんやは あわ だった。あわ だった。あわ だった。いみは わからないけど、うれしい。", "Every night I see the spout. Tonight it was bubbles. Bubbles. Bubbles. I don't know what it means, but I'm glad."),
    ],
  },
  {
    id: "puddle-tester",
    category: "water",
    name: N("みずたまりの テスター", "Puddle Tester"),
    maker: "penguin",
    blurb: N("ほんじつの メニュー。まえさい：ちいさな みずたまり、ひんやり。メイン：おおきな みずたまり、はらばいで すべって ごはいけん。デザート：とびこむ… いいえ、とびません。テストは すべて ごうかく。タキシードは ぬれましたが。", "Today's menu. Starter: a small puddle, nicely chilled. Main: a large puddle, inspected sliding on the belly. Dessert: a leap... No. I do not fly. All tests passed. The tuxedo did get wet."),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/puddle-tester",
    feel: [
      N("みずたまりを みると、ぴょんって したく なる。テスター だもん。", "When I see a puddle I want to hop in. I'm a tester, after all."),
      N("ぬれても いいんだ。それも しごとの うち。", "It's all right to get wet. That's part of the job."),
      N("ペンギンさん、ほんとうは すべるの すき なんだね。ないしょに しとく。", "Penguin really loves sliding. I'll keep it a secret."),
    ],
    reviews: [
      V("flamingo", 3, "みずたまりは かたあしで たつ ばしょ です。はらばいは しせいが… でも ごうかく。タキシードを ピンクに しませんか。", "A puddle is a place to stand on one leg. Belly-sliding is hard on posture... but it passes. Might the tuxedo be pink?"),
      V("whale", 4, "ぼくの すむ うみも テスト して くれる かな。おおきすぎる みずたまり だけど。どきどき。", "I wonder if it would test my sea too. It's an awfully big puddle. I'm nervous."),
      V("gelato", 5, "わたしが とけた あとも みずたまり。テスト したら「あまい、ごうかく」だって。うれしい〜 とける〜", "When I melt, I'm a puddle too. It tested me: 'Sweet. Passed.' I'm so happy... melting..."),
    ],
  },
  {
    id: "sea-postman",
    category: "water",
    name: N("うみの ゆうびんやさん", "Undersea Postman"),
    maker: "lighthouse",
    blurb: N("ぜんぶの ふねへ。ぜんぶの ふねへ。ぜんぶの ふねへ。うわさは あさには とどくのに、うみの そこへは てがみが とどかない。とうだいは あるけない から。この バッジは あるける きみへ。とどいたら、ひかりで 3かい しらせてね。", "To all ships. To all ships. To all ships. Gossip reaches you all by morning, but letters can't reach the bottom of the sea, because a lighthouse can't walk. This badge is for you, who can. When a letter arrives, flash me three times."),
    price: 5,
    mood: 25,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/sea-postman",
    feel: [
      N("とうだいさんの かわりに、ぼくが てがみを もって あるくよ。", "I'll walk the letters for Lighthouse."),
      N("うみの そこにも ともだちが いるかも。どきどき する。", "Maybe I have friends at the bottom of the sea. My heart is pounding."),
      N("とどいたら ライトを ぴか、ぴか、ぴかって 3かい するね。", "When it arrives I'll flash a light three times: blink, blink, blink."),
    ],
    reviews: [
      V("whale", 5, "うみの そこへは ぼくの バスで いける よ。とうだいさんの ひかりの いみは わからないけど、てがみなら わかる。", "My bus goes to the bottom of the sea. I never understand Lighthouse's flashes, but a letter I can understand."),
      V("pirate", 4, "てがみを かいた。「まいばん てらして くれて ありがとう。でも まよって ない」。ふねに よう から はまで まってる。", "I wrote a letter: 'Thanks for lighting my way every night. But I'm not lost.' I get seasick, so I'll wait on the beach."),
      V("mochi", 3, "うわさが あさには ぜんぶの ふねへ。あかい ひもで しらべた。はやい りゆうは… しおかぜ。つまり てんき でした。", "Gossip reaches every ship by morning. I investigated with red string. The reason it's so fast... the sea breeze. So: weather."),
    ],
  },

  // ------------------------------------------------------------------ fun
  {
    id: "ice-cream-taster",
    category: "fun",
    name: N("アイスの あじみがかり", "Ice Cream Taster"),
    maker: "snowman",
    blurb: N("なつさんへ。ことしも あいに いけません。かわりに アイスの あじみを して います。きょねん うれたのは 3こ。のこりは ぜんぶ あじみ しました。あじは さいこう。つめたい まま まって います。なつに あおうね！（あえない）", "Dear Summer. I can't come and see you this year either. Instead, I'm tasting ice cream. Last year I sold 3 cones; I tasted all the rest. They're the best. I'm keeping cold for you. See you in summer! (It won't.)"),
    price: 3,
    mood: 18,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/ice-cream-taster",
    feel: [
      N("あじみがかりの バッジを つけたら、アイスが もっと おいしそうに みえた。", "With the taster's badge on, ice cream looks even yummier."),
      N("ふゆに たべる アイスも わるく ないね。ゆきだるまさんの おかげ。", "Ice cream in winter isn't bad at all. Thanks to Snowman."),
      N("ゆきだるまさんが いつか なつに あえます ように。", "I hope Snowman gets to meet summer one day."),
    ],
    reviews: [
      V("gelato", 5, "れいとう コーナーで まちあわせ。わたしの「げつようび あじ」を あじみ して くれたの。ほし 5つ だって。うれしい〜 とける〜", "We met in the freezer aisle. It tasted my 'Monday' flavour and gave it five stars. I'm so happy... melting..."),
      V("donut", 4, "きんきゅう じたい です！ アイスが 3こ しか うれて いません！ でんわ したら「なんとか なりそう だね」。あじみ ちゅう でした。", "This is an emergency! Only 3 cones sold! I called. 'That sounds manageable.' It was busy tasting."),
      V("volcano", 4, "アイスの あじみ？ ぼくが やると すぐ ゆげに なる。おこって ないよ。…かわりに やって くれて ありがとう。", "Ice cream tasting? When I try, it turns to steam. I'm not angry. ...Thank you for doing it for me."),
    ],
  },
  {
    id: "candy-floss-maker",
    category: "fun",
    name: N("わたあめの くもや", "Candy-Floss Cloud Maker"),
    maker: "carnival",
    blurb: N("じけん ファイル 3：わたあめの くもが きえた！ ドドドド…（ドラムロール）むしめがねで しらべた。くちの まわりが べたべたの ひとが いた。かがみの なかに。はんにんは わたし。また じぶんの じけん だった。", "Case File 3: the candy-floss clouds have vanished! Drrrrr... (drum roll). I searched with my magnifying glass. There was someone with a sticky mouth: in the mirror. The culprit was me. My own case, again."),
    price: 4,
    mood: 22,
    days: 2,
    released: RELEASED,
    until: null,
    icon: "shop/candy-floss-maker",
    feel: [
      N("わたあめの くもを ちぎって ぱくっ。…ぼくも はんにん だ！", "I tore off a bit of candy-floss cloud and ate it. ...I'm a culprit too!"),
      N("ふわふわを くるくる まくと、こころも くるくる おどる。", "When I twirl the fluff, my heart twirls and dances too."),
      N("あまい におい の じけん なら、いつでも しらべるよ。", "Any case that smells sweet, I'll investigate any time."),
    ],
    reviews: [
      V("panda", 4, "……（うなずく）……（メモ：「ドラムロール、しーっ。わたあめは しずかに たべる」）", "... (nods) ... (a note: 'Drum roll: shh. Candy floss is eaten quietly.')"),
      V("dj", 5, "わたあめの くもで パーティー！ ドラムロール さいこう。…でも 8じ だから、のこりの くもは あした ね。", "A candy-floss cloud party! Great drum roll. ...But it's eight, so the rest of the clouds wait till tomorrow."),
      V("pinata", 4, "いつも ぼくの なかの おかしを うたがう たんていが、わたあめを こっそり たべてた！ よこくへんに する。", "The detective who always suspects the sweets inside me was secretly eating candy floss! It's going in a trailer."),
    ],
  },
  {
    id: "sock-detective",
    category: "fun",
    name: N("くつしたの たんてい", "Sock Detective"),
    maker: "mochi",
    blurb: N("とりあつかい せつめいしょ。1、のこった くつしたの かたほうを みる。2、あかい ひもで てがかりを つなぐ。3、きのうは かぜ。ものほしは そと。4、さいごの ページ：はんにんは てんき。…なんと、こんどは ほんとうに てんき でした。", "Instruction manual. 1: look at the sock that is left. 2: connect the clues with red string. 3: yesterday was windy; the washing line is outside. 4, last page: the culprit is the weather. ...And this time it really was the weather."),
    price: 2,
    mood: 14,
    days: 1,
    released: RELEASED,
    until: null,
    icon: "shop/sock-detective",
    feel: [
      N("かたほうの くつしたを みつけたら、ぼくも めいたんてい！", "When I find the other sock, I'll be a great detective!"),
      N("あかい ひもで つなぐと、なんでも わかる きが する。", "Joining things with red string makes me feel I can work anything out."),
      N("こたえが てんきでも、しろもちさんは まじめに さがすんだね。すき。", "Even when the answer is the weather, Plain Mochi searches so seriously. I love that."),
    ],
    reviews: [
      V("rocket", 3, "せつめいしょを さいごまで よむ ひまが あったら、くつしたを 3びょうで はけば いい！ …てんき だったのか。くやしい。", "If you've got time to read a manual to the end, just put on socks in 3 seconds! ...It was the weather? Annoying."),
      V("cuckoo", 4, "しろもちさんの ネタ「くつしたの はんにんは てんき」。いつもどおり「てんき」の ファイルへ。こんかいは ただしい ばしょ でした。", "Mochi's tip: 'the sock culprit is the weather.' Filed under 'weather' as usual. This time, it was the right file."),
      V("carnival", 4, "ドドドド… はんにんは てんき！ ぼくの すいりより あたってる。ぼくの 2けんは どっちも パーティー だった。", "Drrrrr... the culprit is the weather! Better than my deductions. Both of my cases turned out to be parties."),
    ],
  },
  {
    id: "map-maker",
    category: "fun",
    name: N("たからの ちずかき", "Treasure-Map Maker"),
    maker: "pirate",
    blurb: N("きけ、ちずを かかせたら せかいいち だ！ いった ことの ない しまも 50こ かいた。ばつじるしも ぜんぶ かいた。ただ、じぶんの たからの ちずだけ どこかへ いった。11ねん さがして いる。オウムは「にわを みろ」と いう。…まさか。", "Hear this: at drawing maps, I'm the best in the world! I've drawn 50 islands I've never been to. Every X, too. Only the map to my own treasure has gone missing. I've looked for eleven years. My parrot says, 'Look in the garden.' ...Surely not."),
    price: 6,
    mood: 27,
    days: 3,
    released: RELEASED,
    until: null,
    icon: "shop/map-maker",
    feel: [
      N("ぼくの へやの ちずを かいた。ばつじるしは ベッドの した。", "I drew a map of my room. The X is under the bed."),
      N("いった ことの ない ばしょも、ちずの なかなら いけるんだ。", "Even places I've never been, I can go to inside a map."),
      N("たからもちさんの たから、きっと すぐ ちかくに あるよ。", "Treasure's treasure must be very close by. I just know it."),
    ],
    reviews: [
      V("fox", 4, "50この しまの ちずに、ぼくの おみくじが 1まい まざってた。「ちゅうきち」。にわを みろ、とは かいて ないよ。", "Among the 50 island maps was one of my fortune slips: 'pretty good luck'. It doesn't say 'look in the garden'."),
      V("lighthouse", 5, "まいばん いえまで てらして いる。にわも てらして いる。にわも。にわも。…きづいて くれると いいな。", "Every night I light the way home. I light the garden too. The garden. The garden. ...I hope it notices."),
      V("takoyaki", 4, "まつりの ちずを たのんだら、いった ことの ない まつりが 50こ のってた！ ぜんぶ いく。あつい うちに！", "I asked for a festival map, and it had 50 festivals I've never been to! I'm going to all of them. While they're hot!"),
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
    blurb: N("インタビュー。「なぜ かんむりを？」「はらっぱの シロツメクサは、あんで 3じかんで しおれるの。わたしより はかない わ〜」「それで バッジを？」「ええ。かんむりは しおれても、バッジは のこる もの」（らいねんも あむ）", "An interview. 'Why crowns?' 'The white clover of the field wilts three hours after you weave it. Even more fleeting than me!' 'And so, a badge?' 'Yes. The crown wilts; the badge stays.' (It will weave again next year.)"),
    price: 3,
    mood: 18,
    days: 1,
    released: FIELD_DAY,
    until: null,
    icon: "shop/clover-crown-weaver",
    feel: [
      N("かんむりあみの バッジを つけたら、ゆびが むずむず。はやく シロツメクサを あみたい。", "With the crown weaver's badge on, my fingers itch. I want to weave some clover right now."),
      N("ぼくの かんむりは ゆがんでる。でも だれかに あげたく なる かたち なんだ。", "My crowns come out wonky. But it's the kind of shape you want to give to somebody."),
      N("しおれても いいんだ。あんだ ことは、ぼくが おぼえてる から。", "It's all right if it wilts. I'll remember that I made it."),
    ],
    reviews: [
      V("mochi", 5, "2ねんせいの とき、3びょうで あんだ かんむりを もらった。3じかんで しおれた。いまも つくえに ある。", "In second grade I was given a crown woven in three seconds. It wilted in three hours. It is still on my desk."),
      V("hedgehog", 4, "かぶったら とげに ささって とれない。3じかん たっても とれない。しおれても にあうって いわれた。", "I put one on and it stuck on my spines. Three hours later, still stuck. I'm told it suits me wilted."),
      V("painter", 4, "しろと みどり だけ。ぜんぶ ぬりたいのを 3じかん がまん した。しおれた ちゃいろも、すき。", "Only white and green. I held back from painting it all for three hours. I like the wilted brown, too."),
    ],
  },
  {
    id: "four-leaf-finder",
    category: "fun",
    name: N("よつばさがし", "Four-Leaf Finder"),
    maker: "sunflower",
    blurb: N("ライブ はいしん ちゅう！ きょうは くもり。おひさま いない。したを むいて すねてたら…あ、よつば！ はらっぱの よつばは、うえを むいてると みつからない。はれの ひは ぼく、さがせない。だから バッジは きみに。", "Live now! Cloudy today. No sun. I was sulking at the ground and... oh, a four-leaf clover! In the field you never find one while looking up. On sunny days I can't search. So the badge is yours."),
    price: 4,
    mood: 22,
    days: 2,
    released: FIELD_DAY,
    until: null,
    icon: "shop/four-leaf-finder",
    feel: [
      N("よつばさがしの バッジを つけたら、したを むくのが たのしく なった。", "With the four-leaf finder's badge on, looking down became fun."),
      N("みつからない ひも すき。さがしてる あいだ、ずっと わくわく してる から。", "I like the days I find none, too. The whole time I'm looking, I'm excited."),
      N("くもりの ひが たのしみに なった。ひまわりもちさんと いっしょに さがすんだ。", "Now I look forward to cloudy days. I'm going to search with Sunflower."),
    ],
    reviews: [
      V("windmill", 5, "したを むいた ひまわりの かおを はじめて ちゃんと みた。くもりの ひ だった。よつばより めずらしい。", "I saw Sunflower's face properly for the first time, looking down. It was a cloudy day. Rarer than a four-leaf clover."),
      V("mushroom", 4, "くもりの ひは ぼくの ひ。その よつば、きのう までは なかったよ。", "Cloudy days are my days. That four-leaf clover wasn't there yesterday."),
      V("sakura", 3, "くもりの ひ だけ はたらくの？ わたしは 1ねんに 2しゅうかん。いい しょうぶ ね。", "It works only on cloudy days? I work two weeks a year. A fair match."),
    ],
  },
  {
    id: "evening-chime-ringer",
    category: "sky",
    name: N("ゆうやけ チャイムがかり", "Evening Chime Ringer"),
    maker: "owl",
    blurb: N("じこくひょう。17じ00ふん：はらっぱの チャイムを ならす。17じ01ぷん：こどもが かえる。17じ02ふん：しずかに なる（シー）。17じ03ぷん：わたしの あさが はじまる。こまかい じで かくと、じぶんの めざまし なのです。", "Timetable. 17:00: ring the chime of the field. 17:01: the children go home. 17:02: quiet (shh). 17:03: my morning begins. In the small print: it is, in fact, my own alarm clock."),
    price: 5,
    mood: 25,
    days: 2,
    released: FIELD_DAY,
    until: null,
    icon: "shop/evening-chime-ringer",
    feel: [
      N("チャイムがかりの バッジを つけたら、ゆうがたが ぼくの でばんに なった。", "With the chime ringer's badge on, the evening became my turn."),
      N("「また あした」って きこえると、むねが あったかく なる。ならして よかった。", "When I hear 'see you tomorrow', my chest goes warm. I'm glad I rang it."),
      N("ゆうやけを みると、どこかの はらっぱの おとが する きが するんだ。", "When I see a sunset, I think I can hear a field somewhere."),
    ],
    reviews: [
      V("cuckoo", 5, "17じ00ふん ちょうど。1ぷんも おくれない。2019ねんの わたしに きかせたい。", "17:00 exactly. Not one minute late. I wish my 2019 self could hear it."),
      V("dj", 4, "まいしゅう「おとが おおきい」と てがみを くれる ひとが、まいにち チャイムを ならしてる。リミックス して いい？", "The one who writes me a noise complaint every week rings a chime every day. May I remix it?"),
      V("pyramid", 3, "わしが わかい ころは、ゆうやけが チャイム だった。17じ という ものも なかった。", "When I was young, the sunset WAS the chime. There was no such thing as 17:00."),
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
    blurb: N("ゆびさし かくにん。みぎ、よし。ひだり、よし。でんしゃが くるよ、みんな 1ぽ さがって。……みんな、じょうずに さがるね。ぼくの ときは いわなくても さがるのに。でんしゃが いったら、ハグ する？ …じょうだんだよ。（はんぶん）", "Point and call. Right: clear. Left: clear. Train coming, everybody one step back. ...How nicely you all step back. For me you do it without being asked. Once the train has gone: hug? ...I'm joking. (Half joking.)"),
    price: 3,
    mood: 18,
    days: 1,
    released: TRAIN_DAY,
    until: null,
    icon: "shop/crossing-keeper",
    feel: [
      N("ふみきりばんの バッジを つけたら、せすじが ぴん。みぎ、よし！ ひだり、よし！", "With the crossing keeper's badge on, my back goes straight. Right: clear! Left: clear!"),
      N("「1ぽ さがって」って いうと、みんなを まもってる きが して、むねが あつく なる。", "When I say 'one step back', I feel I'm keeping everyone safe, and my chest goes warm."),
      N("でんしゃが いったら、だれかと ぎゅっと したく なる。いっしょに まってた から。", "Once the train has gone, I want to hug somebody. We did wait together."),
    ],
    reviews: [
      V("balloon", 5, "「1ぽ さがって」が、はじめて うれしかった。3メートル さがったよ。ジョークは かぜに のって きこえた。", "For once, 'one step back' was welcome. I took three metres. The joke reached me on the wind."),
      V("koala", 3, "「ひだり、よし」で ねた。おきたら、でんしゃも ハグの おさそいも おわってた。ほし 3つ。", "Fell asleep at 'Left: clear'. When I woke, the train and the offer of a hug were both over. Three stars."),
      V("ramen", 4, "でまえの とちゅうで 1ぽ さがった。でんしゃは すぐ いった。めんは のびて ない。よし！", "Took one step back in the middle of a delivery. The train was quick. The noodles did not go soft. Clear!"),
    ],
  },
  {
    id: "timetable-reader",
    category: "fun",
    name: N("じこくひょうよみ", "Timetable Reader"),
    maker: "pretzel",
    blurb: N("あしたの でんしゃ よほうです。くるでしょうか。それは…ひとことでは…いえます。10じ 42ふん。じこくひょうには むすびめが ありません。よんで いると、わたしの むすびめまで ほどけそうです。それは こまります。", "Tomorrow's train forecast. Will it come? That cannot be said in one... it can. 10:42. A timetable has no knots in it. Reading one, I feel my own knot coming loose. That would be a problem."),
    price: 4,
    mood: 22,
    days: 2,
    released: TRAIN_DAY,
    until: null,
    icon: "shop/timetable-reader",
    feel: [
      N("じこくひょうよみの バッジを つけたら、すうじが ぜんぶ やくそくに みえて、わくわく する。", "With the timetable reader's badge on, every number looks like a promise, and I'm thrilled."),
      N("「10じ 42ふん」って こえに だすと、きもちが すっと まっすぐに なる。", "When I say '10:42' out loud, my feelings go straight and smooth."),
      N("つぎの でんしゃが いつか わかる だけで、まつのが たのしく なるんだね。", "Just knowing when the next train is makes the waiting fun."),
    ],
    reviews: [
      V("croissant", 4, "10じ 42ふんは「11じ ごろ」って いみ でしょ？ …ちがうの？ むすびめの ない じこくひょう、エレガントね。たぶんね。", "10:42 means 'around eleven', no? ...It doesn't? A timetable with no knots: how elegant. Perhaps."),
      V("whale", 4, "うみの バスには じこくひょうが ないの。「10じ 42ふん」って いって みた。ひびいた。らいしゅうも きこえる かも。", "The sea's bus has no timetable. I tried saying '10:42'. It echoed. You may still hear it next week."),
      V("sloth", 5, "あしたの よほうを、きょう きいた。はやいなあ。ぼくは あしたの あしたに よむね。", "I heard tomorrow's forecast today. So quick. I'll read mine the day after tomorrow."),
    ],
  },
  {
    id: "rail-layer",
    category: "fun",
    name: N("レールしき", "Rail Layer"),
    maker: "sushi",
    blurb: N("おかいけい です。おもちゃの レール 48ほん、しきちん：じか。なめらかさ：おさら 5まい。まわる ものには うるさいの。…ほんとうは、でんしゃが 1しゅう して もどって きたのが うれしくて、おだいを いただくのを わすれました。", "Your bill. Laying 48 toy rails: market price. Smoothness: five plates. I am particular about things that go round. ...In truth, I was so glad when the train came back round that I forgot to charge."),
    price: 5,
    mood: 25,
    days: 1,
    released: TRAIN_DAY,
    until: null,
    icon: "shop/rail-layer",
    feel: [
      N("レールしきの バッジを つけたら、ゆかが ぜんぶ せんろに みえて、うずうず する。", "With the rail layer's badge on, the whole floor looks like a railway and I can't sit still."),
      N("カチッと つながる たびに、むねの なかも カチッと はまる かんじ。", "Every time two rails click together, something clicks into place in my chest too."),
      N("でんしゃが 1しゅう して もどって くると、「おかえり」って いいたく なる。", "When the train comes back round, I want to say 'welcome home'."),
    ],
    reviews: [
      V("takoyaki", 5, "レールの うえを ころがって みた。おさら 5まい、なっとく！ おだいを わすれた ぶん、ソース おおめに しとくね。", "I rolled along the rails. Five plates: agreed! Since you forgot to charge, the extra sauce is on me."),
      V("windmill", 4, "まわる レール、だいすき。みぎまわりが いい。…いや、ひだりまわり かな。かぜむき しだい だね。", "Rails that go round: I love them. Clockwise is best. ...Or anticlockwise. Depends which way the wind blows."),
      V("pyramid", 4, "わしが わかい ころは、レールも いしで、1ぽん はこぶのに 20ねん。48ほんを 1にちで？ はやいのう。", "When I was young, rails were stone too, and one took 20 years to carry. 48 in a day? How quick."),
    ],
  },
  // The scene "face-manju" (the episode of that name, the map spot `volcano`, the lesson `faces-everywhere`):
  // the jobs behind a manju that nobody can eat.
  {
    id: "manju-face-painter",
    category: "fun",
    name: N("まんじゅうの かおかき", "Bun Face Painter"),
    maker: "chef",
    blurb: N("さいてん ひょう。め：ごま 2つぶを ピンセットで。まんてん。くち：0.5ミリ ずれた。やりなおし 14かい。かんせい：まんてん！ …かんぺきに かわいく できたので、だれも たべない。りょうり として：0てん。この バッジは きみに。", "Score sheet. Eyes: two sesame seeds, placed with tweezers. Full marks. Mouth: 0.5 mm off. Redone 14 times. Finished: full marks! ...It came out so perfectly cute that nobody will eat it. As food: 0 points. This badge is yours."),
    price: 5,
    mood: 25,
    days: 1,
    released: FACE_DAY,
    until: null,
    icon: "shop/manju-face-painter",
    feel: [
      N("かおかきの バッジを つけたら、まるい ものが ぜんぶ かおを まってる みたいに みえる。", "With the face painter's badge on, every round thing looks as if it is waiting for a face."),
      N("ごまを 2つぶ おいた だけで、こっちを みて くれた。むねが きゅっと した。", "I only put down two sesame seeds, and it looked at me. My chest went tight."),
      N("くちが 0.5ミリ ずれても、ぼくは すき。わらってる みたい だから。", "Even with the mouth 0.5 mm off, I like it. It looks like it's smiling."),
    ],
    reviews: [
      V("volcano", 4, "うちの まんじゅうの かおは これだ。うれる。へらない。たべて もらえない だけだ。おこって ないよ。…まだ。", "This is the face on my buns. They sell. They never get fewer. Nobody eats them, that is all. I'm not angry. ...Yet."),
      V("ramen", 4, "かおを かく まえに くわせろ。…0.5ミリ、たしかに なおってる。のびる まえに かけよ。", "Let them eat before you paint a face on it. ...The 0.5 mm is fixed, I'll give you that. Paint before it goes soft."),
      V("panda", 5, "（メモ）ごま 2つぶ。それで じゅうぶん。", "(A note.) Two sesame seeds. That is enough."),
    ],
  },
  {
    id: "thing-namer",
    category: "fun",
    name: N("なまえ つけやさん", "Thing Namer"),
    maker: "windmill",
    blurb: N("コラム「ものに なまえは いるか」。いる。きのう やかんに「ポッポ」と つけた。かぜが かわって「ピーすけ」に した。また かわった。いま 6つめ。やかんは どれで よんでも わく。だから なまえは いらない。…いや、いるね。", "Column: 'Does a thing need a name?' It does. Yesterday I named the kettle Poppo. The wind changed, so it became Whistler. It changed again. That is name number 6. The kettle boils whatever I call it. So a name is not needed. ...No. It is."),
    price: 4,
    mood: 22,
    days: 1,
    released: FACE_DAY,
    until: null,
    icon: "shop/thing-namer",
    feel: [
      N("なまえ つけやさんの バッジを つけたら、スプーンにも コップにも よびかけたく なった。", "With the thing namer's badge on, I want to call out to the spoon and the cup as well."),
      N("なまえを つけた とたん、ただの いしが ともだちに なった。ふしぎで うれしい。", "The moment I named it, a plain stone became a friend. Strange, and lovely."),
      N("なまえが 6こ あっても いいよね。どれも その こ だもん。", "Six names is fine. Every one of them is still that kettle."),
    ],
    reviews: [
      V("donut", 5, "きんきゅう じたい でした！ まんじゅうの なまえが 3かい かわりかけました！ 「まんちゃん」で とめました！", "It was an EMERGENCY! The bun's name nearly changed three times! I stopped it at Bunbun!"),
      V("pirate", 4, "ちずの しまに なまえを つけて もらった。かぜで 2かい かわって、また まよった。いい なまえ だった。", "Had the island on my map named. The wind changed it twice and I got lost again. They were good names."),
      V("taco", 5, "ぼく、よく なまえを まちがえられる。つけなおす？ …やっぱり タコスが いい！ たのしい！", "People get my name wrong a lot. Rename me? ...No, I like being Taco! What fun!"),
    ],
  },
  {
    id: "sorry-sayer",
    category: "fun",
    name: N("ごめんね がかり", "Sorry-Sayer"),
    maker: "gelato",
    blurb: N("しんさく フレーバー「ごめんね」。あじ：かおつきの クッキーに「ごめんね、いただきます」と いう ときの きもち。しさく ちゅう、クッキーと めが あって さきに とけた〜。フレーバーは かんせい。クッキーは ぶじ。", "New flavour: 'Sorry'. Tastes like the moment you say 'sorry, and thank you for the food' to a biscuit with a face. While testing, I met the biscuit's eyes and melted first. The flavour is finished. The biscuit is safe."),
    price: 4,
    mood: 22,
    days: 2,
    released: FACE_DAY,
    until: null,
    icon: "shop/sorry-sayer",
    feel: [
      N("ごめんね がかりの バッジを つけたら、「いただきます」が まえより やさしく いえた。", "With the sorry-sayer's badge on, my 'thank you for the food' came out gentler than before."),
      N("かおつきの クッキーに「ごめんね」って いったら、むねが ちくっと して、あったかく なった。", "I said 'sorry' to a biscuit with a face. It stung a little, and then it felt warm."),
      N("めが あっても、ちゃんと おれいを いえば だいじょうぶ。…たぶん。", "Even if our eyes meet, it's all right as long as I say thank you properly. ...Probably."),
    ],
    reviews: [
      V("snowman", 4, "コーンに かおを かいたら、もったいなくて うれなく なった。きょねんの 3こは かおなし。なつに ためすね。", "I drew a face on a cone and could not bear to sell it. Last year's 3 had no faces. I'll try this in summer."),
      V("sushi", 4, "かおが あると おねだんは じか です。あやまる ひつようは ありません。…ごめんなさい。", "With a face, the price is market price. No apology is necessary. ...I am sorry."),
      V("cactus", 3, "ぼくにも いって くれる？ 「ごめんね、ハグ する」って。…じょうだんだよ。（はんぶん）", "Will you say it to me? 'Sorry, I'm going to hug you.' ...I'm joking. (Half joking.)"),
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
    line: N("ふくろうもちが ねぼけて、ねふだに「おめでとう」と かいた。ねだんが すこし きえた。",
      "Owl wrote 'Happy New Year' on the price tags half asleep. Some of the prices got covered up."),
  },
  {
    id: "melty-summer",
    days: (y) => [key(y, 7, 25), key(y, 7, 31)],
    off: 25,
    name: N("とけとけ なつの セール", "Melty Summer Sale"),
    line: N("あつすぎて、ねふだが とけた。ゆきだるまもちが いっしょうけんめい ひやしてる。",
      "It got so hot the price tags melted. Snowman is fanning them as hard as it can."),
  },
  {
    id: "black-cat-friday",
    days: (y) => [key(y, 11, catFriday(y)), key(y, 11, catFriday(y) + 2)],
    off: 30,
    name: N("くろねこ フライデー", "Black Cat Friday"),
    line: N("よなかに くろねこが きて、ねふだの はしっこを ぜんぶ かじった。だから ぜんぶ やすい。",
      "A black cat came in the night and nibbled the corner off every price tag. So everything is cheaper."),
  },
  {
    id: "beep-boop-monday",
    days: (y) => [key(y, 11, catFriday(y) + 3), key(y, 11, catFriday(y) + 3)],
    off: 40,
    name: N("ピコピコ マンデー", "Beep-Boop Monday"),
    line: N("ロケットもちが ねだんを うちこんだら、ボタンを ひとつ おしまちがえた。きょう だけ。",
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
