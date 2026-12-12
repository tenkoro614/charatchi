// フリマ (the page is still おかいもの in the code): what the cast sells to the pet, a flea market between the cast.
// Words only, no drawing, so the server reads this file too (to take an order, to put a delivery on the calendar
// and to tell the pet what arrived) and the tests check it. One catalogue for everyone: an item exists only because
// a release put it here (docs/shop-spec.md §3). Nothing the pet does adds one.
// Every item has ONE seller, a member of the cast, and everything written about it comes from that character's
// settings in public/cast.js: no two items could swap their words.
// Per item:
//   id         kebab-case, never reused
//   category   snack | toy | wear | decor | book (CATEGORIES, in the order the page shows them)
//   name       as the listing shows it: short (ja 12 characters at most), and it may carry the joke (a 14-step pudding)
//   maker      the seller: the cast id (a key of PROFILES in public/cast.js) of who made or found it and lists it
//   blurb      the seller's OWN little story, the only text of the listing: first person, in that character's voice
//              from public/cast.js (speech habits, catch line where natural, obsession and undoing). One small
//              moment with a beginning, a turn and an ending: how the thing came to be, or the day something
//              happened with it, ending on the ironic or the touching beat. Three to five short sentences, ja
//              130 characters at most. EVERY ITEM USES A DIFFERENT FORM, so no two read alike (a case file, a
//              recipe, a counter dialogue, a news bulletin, a notice, a spell that breaks off, a boast that
//              collapses, a poem, a match report, an old memory, a call from the DJ booth, a denied rumour, a
//              confession, a sales pitch, terms and conditions, a postcard, a repainted sign, a review that
//              dozes off, an apology, a list of tries, a countdown, a signal to all ships): a new item takes a
//              form nobody has used. It holds every concrete fact that the item's reviews and feel lines rely on
//   price      in はなまる, 1…8 (a snack costs 1 or 2)
//   days       how long the delivery takes: 1, 2 or 3 days (a snack 1, a big thing 3)
//   released   the day it came out: it wears NEW for a few days (public/news.js)
//   until      null, or the last day a seasonal item is in the shop (owned ones stay)
//   once       true: can be owned once. false only for snacks, which can be ordered again
//   icon       the drawing: public/assets/<icon>.svg (the box it arrives in is public/assets/shop/box.svg)
//   feel       three stock lines: how the pet feels about the thing, in the first person, like a line of its diary
//              (a feeling, not a fact): the cheer it brought, never a full tummy, touching the blurb's story
//              where that comes naturally
//   reviews    the buyers' reviews: exactly three, by three different members of the cast, written in character.
//              ALWAYS READ public/cast.js BEFORE WRITING ONE. The rule: a review is never by the item's seller, and
//              it reacts to a fact of THIS product (one its blurb states) in that character's own voice —
//              a line that would fit any other item is not a review. Prefer reviewers who have a bond with the
//              seller (BONDS) and let it show: Rocket on what Sloth knitted, Hedgehog on Cactus's cousin.
//              Nobody reviews more than three items in the whole catalogue
//   mood       what it adds to ごきげん, once, when its box is opened (a snack is eaten then; anything else is kept).
//              Things lift the mood; they do not feed: おなか is for ごはん only
//   place      everything but a snack: where it stands in the room: bedside | shelf | wall | floor (§8)
// Japanese is for young children: kana, with spaces between words, numbers as digits. No emoji, no real brands.

const N = (ja, en) => ({ ja, en });
const V = (by, stars, ja, en) => ({ by, stars, ja, en });

const RELEASED = "2026-12-12";

export const CATEGORIES = Object.freeze(["snack", "toy", "wear", "decor", "book"]);

export const ITEMS = Object.freeze([
  // ------------------------------------------------------------------ snack: eaten at once
  {
    id: "rice-ball",
    category: "snack",
    name: N("ぐなし おにぎり", "No-Filling Rice Ball"),
    maker: "mochi",
    blurb: N("しんじつ ファイル：おにぎりの ぐは なぜ ないのか。アルバイトの 日、ぐは 3しゅるい あった。あかい ひもで つないで しらべた。はんにんは、えらべなかった わたし。こたえが てんき じゃ ないのは はじめて です。", "Truth File: why is there no filling in this rice ball? On the day of my part-time job, there were three fillings. I joined them up with red string and investigated. The culprit: me, who could not choose. It is the first time the answer was not the weather."),
    price: 1,
    mood: 12,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/rice-ball",
    feel: [
      N("なかに なにも なくて びっくり。でも ほっと する あじ だった。", "Nothing inside! I was surprised. But it tasted warm and safe."),
      N("しろもちさんも まよったんだね。ぼくも よく まよう。なかま みたいで うれしい。", "So Plain Mochi couldn't decide. I often can't either. I'm glad we're alike."),
      N("はんにんが しろもちさん だって わかって、わらっちゃった。", "When I found out the culprit was Plain Mochi itself, I burst out laughing."),
    ],
    reviews: [
      V("rocket", 3, "いちばん おそい ともだちの おにぎり。ぐを えらぶ より 3びょうで たべる ほうが はやい。うまい！", "From my slowest friend. Eating it in 3 seconds is faster than choosing a filling. It's good!"),
      V("cuckoo", 4, "ほんじつの ニュース です。おにぎりの なかでは なにも おきませんでした。あじは たしか です。", "Today's news: nothing happened inside the rice ball. The taste is confirmed."),
      V("ramen", 4, "ぐが なくても うまいのは こめが いいからだ。まよう ひまが あったら さきに くえ！", "Good with no filling means good rice. If you have time to dither, eat first!"),
    ],
  },
  {
    id: "pudding",
    category: "snack",
    name: N("14こうてい プリン", "14-Step Pudding"),
    maker: "chef",
    blurb: N("こうてい 1、プリンの たまごを わる。こうてい 2から 13は、こまかすぎて ここに かけない。こうてい 14、ピンセットで さくらんぼを のせる。かんぺきな はず なのに、おさらの うえで まだ ゆれて いる。…なぜだ！", "Step 1: crack the egg for the pudding. Steps 2 to 13 are too fine to write down here. Step 14: place the cherry with tweezers. It ought to be perfect, and on its plate it is still wobbling. ...Why!"),
    price: 2,
    mood: 16,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/pudding",
    feel: [
      N("ぷるぷる ゆれるのを みてたら わらっちゃった。コックさんは こまってる かな。", "I watched it wobble and got the giggles. I wonder if Chef is upset."),
      N("さくらんぼは そっと のせて あったから、ぼくも そっと たべた。", "The cherry was put on so gently that I ate it gently too."),
      N("14も がんばって くれたんだ。あまくて、うれしくて、にこにこが とまらない。", "Fourteen steps, just for me. So sweet. I can't stop smiling."),
    ],
    reviews: [
      V("panda", 5, "……（うなずく）……（メモ：「こうていは 3つで いい。2と 3の あいだに ひるね」）", "... (nods) ... (a note: 'Three steps will do. Nap between 2 and 3.')"),
      V("ramen", 3, "14こうていの あいだに めんなら 4かい ゆだる。ゆれて ないで さきに くえ！ …うまい。", "In the time 14 steps take, I boil noodles four times. Stop wobbling and eat! ...It's good."),
      V("donut", 4, "きんきゅう じたい です！ 14こうていも したのに まだ ゆれて います！ …おいしいので かいじょ します。", "This is an emergency! Fourteen steps and it is still wobbling! ...It is delicious, so the emergency is over."),
    ],
  },
  {
    id: "strawberry-daifuku",
    category: "snack",
    name: N("じかの いちごだいふく", "Market-Price Daifuku"),
    maker: "sushi",
    blurb: N("おきゃくさまに きかれました。「おいくら？」「じか です」「きのうは？」「はなまる 2こ」「あしたは？」「…2こ です」。いちばん うえの たなの だいふく、なかに いちごが まるごと 1こ。ねびきは いたしません。", "A customer asked me. 'How much?' 'Market price.' 'And yesterday?' 'Two hanamaru.' 'And tomorrow?' '...Two.' A daifuku from my top shelf, with one whole strawberry inside. I do not do discounts."),
    price: 2,
    mood: 16,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/strawberry-daifuku",
    feel: [
      N("なかから いちごが でて きて びっくり！ うれしい びっくり。", "A strawberry popped out from inside! A happy surprise."),
      N("うえの たなの おやつ だから、せすじを のばして たべたよ。", "It came from the top shelf, so I sat up very straight to eat it."),
      N("もちもちで あまずっぱくて むねが きゅんと した。", "Soft and chewy, sweet and a little sour. My heart went squeeze."),
    ],
    reviews: [
      V("takoyaki", 4, "うえの たなから ごくろうさま。あつく ないのに うまい！ つぎ ぼうしで きたら ソース おおめに するね。", "All the way from the top shelf! Good, and it isn't even hot! Next time you come in your hat: extra sauce."),
      V("whale", 5, "ぼくは プランクトン しか たべないよ。みて いる だけで しあわせ。トロもちは また しずかに なった。", "I only eat plankton. Just looking at it makes me happy. Toro Mochi went quiet again."),
      V("sakura", 4, "はるの いろ ね。まるごと 1この いちごが ひとくちで きえたの。はかない わ〜。（じかでも また たのむ）", "The colour of spring. One whole strawberry, gone in a bite. How fleeting. (Ordering again, market price or not.)"),
    ],
  },
  {
    id: "cookie",
    category: "snack",
    name: N("きんきゅう クッキー", "Emergency Cookie"),
    maker: "donut",
    blurb: N("そくほう、きんきゅう じたい です！ けさ、スプリンクルが きれました！ かわりに チョコの つぶを いれて クッキーを やきました。つぶは 12こ、2かい かぞえました。いじょう、オーブンの まえから でした。", "Breaking news: this is an emergency! This morning the sprinkles ran out! I have baked a cookie with chocolate chips in instead. There are 12 chips; I counted twice. That was the report, live from in front of the oven."),
    price: 1,
    mood: 12,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/cookie",
    feel: [
      N("さくっと いう おとが すき。もう いっかい ききたい。", "I love the crunch sound. I want to hear it again."),
      N("チョコを かぞえながら たべた。12こ ぜんぶ みつけて えっへん。", "I counted the chips as I ate. I found all 12 and felt so proud."),
      N("たいへんな ときに やいて くれたんだね。ありがとうの きもち。", "It was baked in the middle of an emergency. I feel so thankful."),
    ],
    reviews: [
      V("snowman", 5, "でんわが きた。「スプリンクルが ない！」「なんとか なりそう だね」。なんとか なった。12こ、おいしい。", "The phone rang. 'No sprinkles!' 'That sounds manageable.' It was. All 12 chips are delicious."),
      V("cuckoo", 3, "そくほうの でんわが 2かい ありました。ないようは「つぶは 12こ」。2かいとも おなじ でした。", "I received two breaking-news calls. Both said: 'There are 12 chips.' The two reports agreed."),
      V("carnival", 4, "じけんの におい！ つぶが 11こ しか ない！ …はんにんは わたし。1こ たべて から かぞえた。", "I smell a case! Only 11 chips! ...The culprit was me. I ate one before I counted."),
    ],
  },
  {
    id: "melon-slice",
    category: "snack",
    name: N("なつやすみ メロン", "Summer-Holiday Melon"),
    maker: "snowman",
    blurb: N("おしらせ：ことしの なつやすみも えんきに なりました。りゆうは、いくと とけるから です。うみで たべる つもりで そだてた メロン だけ、りっぱに できました。れいとう コーナーで ひやして あるから、ひときれ どうぞ。なつに あおうね！", "Notice: this year's summer holiday has been postponed again. Reason: I would melt if I went. Only the melon I grew to eat on the beach turned out splendidly. It is keeping cold in the freezer aisle, so do have a slice. See you in summer!"),
    price: 2,
    mood: 16,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/melon-slice",
    feel: [
      N("つめたくて あまくて なつやすみの きぶん。そとは ふゆ なのにね。", "Cold and sweet. It feels like the summer holidays, though it's winter outside."),
      N("じゅわっと して おもわず めを つぶっちゃった。", "So juicy that I shut my eyes without meaning to."),
      N("ゆきだるまさんの なつやすみを ひときれ もらった みたい。だいじに たべた。", "It felt like being given a slice of Snowman's summer holiday. I ate it carefully."),
    ],
    reviews: [
      V("gelato", 5, "れいとう コーナーの おくは わたしたちの まちあわせ ばしょ。メロンの となりで まってるね〜 とけない〜", "The back of the freezer aisle is where we meet. I'll wait next to the melon... not melting..."),
      V("volcano", 3, "てがみで すすめられて たのんだ。とどいたら あたたかい メロンに なった。おこって ないよ。じぶんの せい。", "Ordered it because the letter said to. It arrived and turned into warm melon. I'm not angry. It was my own doing."),
      V("donut", 4, "きんきゅう じたい です！ なつやすみが また えんき！ …メロンは ぶじ です。つめたくて おちつきました。", "This is an emergency! The summer holiday is postponed again! ...The melon is safe. It was cold and I calmed down."),
    ],
  },

  // ------------------------------------------------------------------ toy
  {
    id: "star-net",
    category: "toy",
    name: N("あしたの ほしの あみ", "Tomorrow's Star Net"),
    maker: "wizard",
    blurb: N("アブラカダブラ、ながれぼしよ、この あみに… えーと… つづきを わすれた。あみは からっぽ だった。ごめんね、と いって ねた。つぎの 日の よる、ほしが 1こ はいって いたよ。まほうは 1日 おくれて きくんだった。", "Abracadabra, shooting star, into this net... um... I forgot the rest. The net stayed empty. I said sorry and went to bed. The next night, there was one star in it. I had forgotten: my spells work a day late."),
    price: 3,
    mood: 20,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/star-net",
    feel: [
      N("あみを ふった。なにも はいって ない。でも あしたが すごく たのしみに なった。", "I swung the net. Nothing in it. But now I can't wait for tomorrow."),
      N("ほしが くる までの 1日、ずっと そわそわ してる。", "For the whole day until the star comes, I can't sit still."),
      N("いつか ほしを つかまえて きみに みせたいな。", "One day I want to catch a star and show it to you."),
    ],
    reviews: [
      V("fox", 3, "ぼくの いたずらは きょう きく。この あみは あした きく。きょうは ぼくの かち。あしたは しらない。", "My tricks work today. This net works tomorrow. Today I win. About tomorrow, I couldn't say."),
      V("astronaut", 4, "「その ほしを おさえて いて」と こんしゅうも たのまれた。あみが あるなら もう いいよね。…はあ。", "'Hold that star still,' it asked me again this week. It has a net now, so I needn't. ...Sigh."),
      V("cuckoo", 2, "ほしの とうちゃくは 1日 おくれ。1ぷんの おくれでも じゅうだい です。あみは じょうぶ でした。", "The star arrives one day late. Even one minute late is a serious matter. The net itself is sturdy."),
    ],
    place: "floor",
  },
  {
    id: "beach-ball",
    category: "toy",
    name: N("ほりだし ビーチボール", "Dug-Up Beach Ball"),
    maker: "pirate",
    blurb: N("きけ、ついに たからを ほりあてたぞ！ ちずの ばつじるしの ました、すなの なかから… 3しょくの ボールが でて きた。たから では なかった。でも たから より まるいし、よく はずむ。11ねん さがして、なにか でて きたのは はじめてだ。", "Hear this: I have dug up the treasure at last! Right under the X on my map, out of the sand came... a ball in three colours. It was not the treasure. But it is rounder than treasure, and it bounces well. Eleven years of looking, and it is the first thing that ever turned up."),
    price: 2,
    mood: 16,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/beach-ball",
    feel: [
      N("ぽーんと とぶと ぼくの きもちも ぽーんと とぶ。", "When it goes boing, my heart goes boing too."),
      N("すなの なかで ずっと まって たんだね。みつかって よかったね。", "You waited under the sand for so long. I'm glad you were found."),
      N("たから じゃ なくても、ぼくには たからもの だよ。", "Even if it isn't the treasure, it's a treasure to me."),
    ],
    reviews: [
      V("fox", 3, "あの ちず、ほんとうは おみくじ なんだ。「ちゅうきち」。ボールが でたなら あたってるよね。", "That map is really one of my fortune slips: 'pretty good luck'. A ball came out, so it was right."),
      V("lighthouse", 4, "ボールを かかえて まよって いた。まよって いた。まよって いた。こんやも いえまで てらしたよ。", "It was lost, carrying a ball. It was lost. It was lost. I lit the way home again tonight."),
      V("hedgehog", 4, "すなから でて きた ボール なんだね。ぼくは はりが あるから 2ほ はなれて みてる。よく はずむ！", "So this ball came out of the sand. I have spines, so I watch from two steps away. It bounces so well!"),
    ],
    place: "floor",
  },
  {
    id: "kite",
    category: "toy",
    name: N("かぜまかせ たこ", "Ask-the-Wind Kite"),
    maker: "balloon",
    blurb: N("あさやけの うた。あさやけ、しっぽの ついた たこが あがる。あさやけ、「どこへ いく？」と かぜに きいた。あさやけ、かぜは いちど だけ こたえた。……（ながい ま）……2かいめは、きいて いない。", "Sunrise song. Sunrise: a kite with a tail goes up. Sunrise: I asked the wind, 'Where to?' Sunrise: the wind answered, just once. ...(a long pause)... I did not ask twice."),
    price: 3,
    mood: 20,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/kite",
    feel: [
      N("たこが あがると ぼくも とんでる きぶん。", "When the kite goes up, I feel as if I'm flying too."),
      N("どこへ いくか わからなくて どきどき。かぜさん、よろしくね。", "I don't know where it will go, and my heart is thumping. Be nice, wind."),
      N("あさやけの そらを とんだ たこ なんだ。ぼくも あさ はやく おきて みたい。", "This kite flew in a sunrise sky. I want to try getting up early too."),
    ],
    reviews: [
      V("windmill", 3, "つよい かぜなら ほし 5つ。ききゅうもちは「よわい かぜで」と いう。あいだの 3つ。あした また きめる。", "In a strong wind, five stars. Balloon Mochi says 'a gentle one'. So, three. We'll decide again tomorrow."),
      V("pinata", 1, "ほし 1つ。あさやけ ばかりで すじが ない。…しっぽの ゆれかたは よかった。いちばん まえで みた。", "One star. All sunrise and no plot. ...The way the tail waved was good. I watched from the front row."),
      V("cactus", 4, "たこは たかく あがる。ぼくから 3メートル いじょう。みんな そう する。…じょうだんだよ。（はんぶん）", "The kite goes up high. More than three metres from me. Everyone does that. ...I'm joking. (Half joking.)"),
    ],
    place: "wall",
  },
  {
    id: "spinning-top",
    category: "toy",
    name: N("かたあし こま", "One-Leg Spinning Top"),
    maker: "flamingo",
    blurb: N("しあいの けっか です。わたし たい こま、かたあしで ながく たつ しょうぶ。こまは いっぽん あしで くるくる まわって、やがて ころびました。わたしは 9じかん。…りょうあしの しょうぶ なら、わたしの まけ でした。", "The result of the match. Me against the top: who can stand longest on one leg. The top twirled on its one leg and, in time, fell over. I stood for 9 hours. ...Had it been a two-legged match, I would have lost."),
    price: 2,
    mood: 16,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/spinning-top",
    feel: [
      N("じっと みてたら ぼくまで めが まわった。えへへ。", "I stared at it until I got dizzy too. Hee hee."),
      N("ぼくも かたあしで たって みた。3びょうで ころんだ。こまは すごい。", "I tried standing on one leg too. I fell over in 3 seconds. The top is amazing."),
      N("とまりそうに なると がんばれって おうえん しちゃう。", "When it starts to wobble, I cheer for it."),
    ],
    reviews: [
      V("sloth", 5, "こまが とまっても ぼくは まだ かたあし だった。やめるのを わすれてた。いい こま。", "The top stopped and I was still on one leg. I forgot to stop. A good top."),
      V("penguin", 4, "しせいは せんせい ゆずりで よろしい。まわると いろが はでに なる ところも せんせい ゆずり です。", "Its posture takes after its teacher: very good. The loud colours when it spins take after the teacher too."),
      V("peacock", 4, "いっぽん あしで くるくる、うつくしいわ。しゃしんでは わたしの となりに おくわ。うしろ では なく。", "Twirling on one leg: beautiful. In photos it goes next to me. Not behind."),
    ],
    place: "floor",
  },
  {
    id: "blocks",
    category: "toy",
    name: N("ピラミッド つみき", "Pyramid Blocks"),
    maker: "pyramid",
    blurb: N("わしが わかい ころの はなし じゃ。4500ねん まえ、しかくい いしを つんで おった。さいごに さんかくを のせたら、みんなが そらを みあげた。あれは よい 日 じゃった。おなじ かたちの ちいさい つみき じゃ、うえは さんかくに するのじゃぞ。", "A story from when I was young. 4,500 years ago, I was stacking square stones. When the triangle went on last, everybody looked up at the sky. That was a good day. These are small blocks of the same shapes; mind you put a triangle on top."),
    price: 4,
    mood: 24,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/blocks",
    feel: [
      N("たかく つめると えっへん って なる。", "When I stack them high I feel so proud."),
      N("いちばん うえに さんかくを のせる とき、いきが とまりそう だった。", "When I put the triangle on the very top, I nearly forgot to breathe."),
      N("くずれても だいじょうぶ。4500ねんも つづいてる あそび だもん。また つむよ。", "It's all right if they fall. This game has lasted 4,500 years. I'll stack again."),
    ],
    reviews: [
      V("volcano", 4, "4500ねん？ まだ わかいね。どっちが としうえかは… いわないよ。おこって ないし。いい さんかく。", "4,500 years? Still young. Which of us is older... I won't say. I'm not angry, either. A fine triangle."),
      V("mochi", 3, "つみかたが 3つ いじょう あって えらべない。「うえは さんかく」だけ まもった。あとは まだ はこの なか。", "There are more than two ways to stack them, so I cannot choose. I kept the rule 'triangle on top'. The rest are still in the box."),
      V("painter", 5, "しかくも さんかくも いろが ちがう！ えらべないから ぜんぶ つんじゃえ！ うえの さんかくも ぜんぶ！", "The squares and the triangles are all different colours! I can't choose, so stack them all! All the triangles on top, too!"),
    ],
    place: "floor",
  },
  {
    id: "music-box",
    category: "toy",
    name: N("8じの オルゴール", "Eight O'Clock Music Box"),
    maker: "dj",
    blurb: N("イェー、のってる？ …しーっ、ここからは ちいさい おとでね。さいごの きょくは こもりうた リミックス、はこの ハンドルを まわして。はい、よる 8じ、ぴったり とまったよ。アンコールは あした、おやすみ！", "Yeah, is everybody dancing? ...Shh, quietly from here on. The last song is the lullaby remix: turn the handle on the box. There: eight in the evening, and it has stopped, right on time. Encores are tomorrow. Good night!"),
    price: 5,
    mood: 28,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/music-box",
    feel: [
      N("この おとを きくと こころが ふんわり する。", "When I hear this tune my heart goes soft and fluffy."),
      N("8じに ぴたっと とまった。もっと ききたい。でも あくびが でた。", "It stopped right at eight. I wanted more. But then I yawned."),
      N("ちいさい パーティーが ぼくの まくらもとに きた みたい。", "It's like a tiny party came to my bedside."),
    ],
    reviews: [
      V("owl", 4, "こんしゅうの くじょうは かきません。おとが ちいさく、8じに とまるため。あしで リズムは とって いません。", "No complaint this week: it is quiet and it stops at eight. I was not tapping my foot."),
      V("carnival", 3, "ドラムロールを いれたら もっと いい！ …と おもったら 8じ。やさしく いえに かえされた。あやしい。", "A drum roll would make it better! ...And then it was eight. I was gently sent home. Suspicious."),
      V("panda", 5, "……（うなずく）……（なみだ）……（メモ：「タイマーの おとが しない。よい」）", "... (nods) ... (a tear) ... (a note: 'No timer noise. Good.')"),
    ],
    place: "bedside",
  },

  // ------------------------------------------------------------------ wear
  {
    id: "woolly-hat",
    category: "wear",
    name: N("せいそうの ぼうし", "Formal Woolly Hat"),
    maker: "penguin",
    blurb: N("うわさが あります。「ペンギンもちが ぽんぽんの ぼうしを かぶって、こおりの うえを すべって いた」。そのような じじつは ございません。こおりの レストランの ドレスコードに ごうかく した、せいしきな ぼうし です。…よく すべりますが。", "There is a rumour: 'Penguin Mochi was seen sliding across the ice in a hat with a pompom.' There is no truth in it. This is a formal hat, and it has passed the dress code of my ice restaurant. ...It does slide well, though."),
    price: 3,
    mood: 20,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/woolly-hat",
    feel: [
      N("かぶると あたまが ぽかぽか。こころも ぽかぽか。", "My head feels toasty in it. So does my heart."),
      N("せいしきな ぼうし だから、ちょっと えらく なった きぶん。", "It's a formal hat, so I feel a little bit important."),
      N("ぽんぽんが ゆれると うれしい。ぼくも こおりを すべって みたく なった。", "I'm happy when the pompom wiggles. It made me want to go sliding on the ice too."),
    ],
    reviews: [
      V("flamingo", 3, "かぶっても かたあしで たてました。しせいは ごうかく。いろが ピンクで ない ところ だけ おしい です。", "I could still stand on one leg in it. The posture passes. A pity it is not pink."),
      V("whale", 4, "バスで ペンギンさんが かぶって いたよ。おれいの さかなは いらないのに、ぼうしを とって おじぎ された。", "Penguin wore it on my bus. I don't need the fish it tips me, but it took the hat off and bowed."),
      V("chef", 4, "しろく ない。たかく ない。だが ぽんぽんの いちは かんぺきだ。ピンセットで のせたな？", "It is not white. It is not tall. But the pompom is placed perfectly. Tweezers, was it?"),
    ],
    place: "shelf",
  },
  {
    id: "red-scarf",
    category: "wear",
    name: N("ながすぎる マフラー", "The Very Long Scarf"),
    maker: "sloth",
    blurb: N("じつは、やめどきが わからなかったんだ。はるに あかい マフラーを あみはじめた。なつが きて、あきが きても、だれも「もう いいよ」と いわなかった。きせつ 3つ ぶんの ながさ だよ。きみが かって くれたら、やっと やめられる。", "To tell the truth, I did not know when to stop. In spring I began knitting a red scarf. Summer came, autumn came, and still nobody said 'that will do'. It is three seasons long. If you buy it, I can finally stop."),
    price: 3,
    mood: 20,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/red-scarf",
    feel: [
      N("まいても まいても まだ ある。わらっちゃった。", "I wrapped and wrapped and there was still more. It made me laugh."),
      N("ぎゅっと されてる みたいで あんしん する。ゆっくり あんで くれたんだね。", "It feels like a hug, and I feel safe. Somebody took their time over this."),
      N("あまった ぶんは きみにも まいて あげたいな。", "I want to wrap the extra bit around you too."),
    ],
    reviews: [
      V("rocket", 5, "3きせつ！？ …ナマケモノは いそがせられない。だから しんじてる。ぼくは 3びょうで まいた。3しゅう した。", "Three seasons!? ...Sloth cannot be hurried. That is why I trust it. I put it on in 3 seconds. It went round 3 times."),
      V("koala", 4, "あむのも おそい。レースも おそい。…ライバル ながら いい でき。まいたら ねた。22じかん。", "Slow at knitting. Slow at our race. ...A fine job, for a rival. I put it on and slept. For 22 hours."),
      V("snowman", 5, "マフラーは だいすき！ ながいから ゆきだるま 3にんで まける。これを まいて なつに あおうね！（あえない）", "I love scarves! It is long enough for three snowmen. I'll wear it when I see you in summer! (It won't.)"),
    ],
    place: "wall",
  },
  {
    id: "ribbon",
    category: "wear",
    name: N("つうはんの リボン", "As-Seen-on-TV Ribbon"),
    maker: "peacock",
    blurb: N("ごらん ください、この ピンクの リボン！ いまなら もう ひとつ！ …と テレビの ばんぐみで いったら、ちゅうもんが 40こ きたの。ぜんぶ わたし だったわ、これは その のこり。「もう ひとつ」は、もう ないの。", "Behold, this pink ribbon! And if you call now, you get a second one! ...I said so on my television show, and 40 orders came in. Every one of them was me; this is one of the rest. The 'second one' is all gone."),
    price: 2,
    mood: 16,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/ribbon",
    feel: [
      N("つけると ちょっと おしゃれに なった きぶん。", "With it on, I feel a little bit fancy."),
      N("テレビに でた リボン なんだって。ぼくも テレビに でてる きぶん。", "This ribbon was on television. I feel as if I'm on television too."),
      N("くじゃくさんは 40こ。ぼくは 1こ。でも 1こで じゅうぶん うれしい。", "Peacock has 40. I have 1. One is plenty to make me happy."),
    ],
    reviews: [
      V("owl", 3, "「もう ひとつは もう ない」まで よんだ。しょうじきで よい。モップ 14ほん とは ちがい、へんぴん しない。", "I read as far as 'the second one is all gone'. Honest. Unlike the 14 mops, I shall not return it."),
      V("flamingo", 5, "ピンク。ごうかく です。くじゃくもちと しゃしんに うつると、わたしの ほうが すこし にあいます。", "Pink. It passes. In a photo with Peacock Mochi, it looks slightly better on me."),
      V("pinata", 4, "こんしゅうの おめかしは これ。じぶんで 40こ かう しかいしゃ？ よこくへんに する。カミング・スーン！", "This week's makeover is settled. A host who buys 40 itself? That's a trailer. Coming soon!"),
    ],
    place: "shelf",
  },
  {
    id: "round-glasses",
    category: "wear",
    name: N("こまかい じの めがね", "Small-Print Glasses"),
    maker: "owl",
    blurb: N("きやく だい1じょう、これは よるの としょかんで つかった まるい めがね である。だい2じょう、きやくは 12ページ ある。だい3じょう、じは とても ちいさい。だい4じょう、よむには この めがねが いる。だい5じょう、しーっ。", "Terms, Article 1: these are the round glasses I used in the night library. Article 2: the terms are 12 pages long. Article 3: the print is very small. Article 4: to read it, you need these glasses. Article 5: shh."),
    price: 4,
    mood: 24,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/round-glasses",
    feel: [
      N("かけると かしこく なった きが する。きが する だけ。", "With them on I feel clever. I only feel it."),
      N("きやくを 1ページ よんだ。ねむく なった。ふくろうさんは すごい。", "I read one page of the terms. I got sleepy. Owl is amazing."),
      N("せかいが まるく みえて おもしろい。", "The world looks round through them. It's funny."),
    ],
    reviews: [
      V("peacock", 2, "こわいわ。この めがねで うちの ちいさい じを よむ おきゃくさまが ふえるのね。…かがみは よく みえたわ。", "How frightening. More customers will read my small print with these. ...The mirror did look very clear."),
      V("koala", 4, "きやくを よんだ。1ぎょうめで ねた。メモを おいて おく。「めがね、いい ねごこち」", "I read the terms. I fell asleep on line 1. I'm leaving a note: 'Glasses: nice to sleep in.'"),
      V("pyramid", 4, "わしの じゅぎょうで さいごまで おきて いるのは ふくろう だけ。これを かけて まちがいを メモ する。…まちがい？", "Owl is the only student awake to the end of my lessons. It wears these to note down the mistakes. ...Mistakes?"),
    ],
    place: "shelf",
  },

  // ------------------------------------------------------------------ decor
  {
    id: "moon-lamp",
    category: "decor",
    name: N("よびの おつきさま", "Spare Moon Lamp"),
    maker: "astronaut",
    blurb: N("ちきゅうの あなたへ。だせない はがきの かわりに、よびの つきを おくります。ゆうがたに なったら、まくらもとで つけて ください。こちらの つきは たかくて、まいばん こわい です。そちらは ひくくて いいな、と つきの かんりにんは おもいます。", "To you, on the Earth. In place of a postcard I cannot post, I am sending my spare moon. When dusk comes, switch it on at your bedside. The moon up here is high, and it scares me every night. Yours is nice and low, thinks the moon's caretaker."),
    price: 6,
    mood: 30,
    days: 3,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/moon-lamp",
    feel: [
      N("この あかりが あると よるが こわく ないよ。", "With this light, the night isn't scary."),
      N("ゆうがたに ぼくが つける。つきの かんりにんに なった きぶん。", "At dusk I switch it on myself. I feel like the moon's caretaker."),
      N("つきあかりさんも こわく ないと いいな。おやすみって てを ふった。", "I hope Moonlight isn't scared up there. I waved good night."),
    ],
    reviews: [
      V("wizard", 5, "つきの かんりにんは いちばん いい しごと。よびの つきまで ある！ なまえは「おおきな おだんご 2ごう」。", "Moon caretaker is the best job there is. It even has a spare moon! I name it Big Dumpling II."),
      V("rocket", 3, "つきが さきに うちへ きた。むかえに いくのは らいしゅう… と 3ねん いってる。あかりは いい。", "The moon got to my house first. I'll go and fetch Moonlight next week... I have said so for three years. The light is nice."),
      V("mochi", 4, "つきは とおくの もち、という せつ。よびが ある なら もちは 2こ。あかい ひもで つないだ。", "My theory: the moon is a very far mochi. If there is a spare, that makes two mochi. I joined them with red string."),
    ],
    place: "bedside",
  },
  {
    id: "potted-plant",
    category: "decor",
    name: N("サボテンの いとこ", "Cactus's Cousin"),
    maker: "cactus",
    blurb: N("かんばんを ぬりなおした。「フリー ハグ、きぼうしゃ 0にん」。そこへ ちくちく しない いとこが きたら、みんなが ぎゅっと した。だから かきたした。「ハグは いとこへ。みずは 1かげつに コップ 1ぱい」。…ぼくも まってるよ。（はんぶん じょうだん）", "I repainted my sign: 'Free hugs. Takers so far: 0.' Then my cousin came, the one that does not prick, and everybody hugged it. So I added a line: 'For hugs, see my cousin. One glass of water a month.' ...I am still waiting too. (Half joking.)"),
    price: 3,
    mood: 20,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/potted-plant",
    feel: [
      N("へやに みどりが あると ほっと する。", "A bit of green in the room makes me feel calm."),
      N("そっと ぎゅっと した。いたく なかった。サボテンさんにも おしえて あげたい。", "I gave it a careful hug. It didn't hurt. I want to tell Cactus."),
      N("はっぱに おはようって いうのが たのしみ。", "I look forward to saying good morning to the leaves."),
    ],
    reviews: [
      V("hedgehog", 5, "サボテンとは 1ねんに 1かい ハグ する。「いたい」「ありがとう」。いとこには ぼくが ちくっと した。ごめんね。", "Cactus and I hug once a year. 'Ow.' 'Thank you.' With the cousin, I was the prickly one. Sorry."),
      V("balloon", 5, "サボテンとは 3メートル。この いとこ とは 0メートル。かぜに きいたら「いいよ」って。", "From Cactus I keep three metres. From this cousin, zero. I asked the wind. It said yes."),
      V("mushroom", 4, "はちの すみ、ひかげ あり。みずは つきに コップ 1ぱいで かわきぎみ。…きのう までは いなかったよ。", "A corner of the pot, with shade. One glass of water a month: on the dry side. ...I wasn't here yesterday."),
    ],
    place: "floor",
  },
  {
    id: "small-rug",
    category: "decor",
    name: N("22じかん ラグ", "22-Hour Rug"),
    maker: "koala",
    blurb: N("えだの ひょうろんか です。きょうは めずらしく、ゆかの ラグを しらべます。ハートの まんなかに のった。ふかふかで、これは… （22じかんご）ほし 5つ。くわしい ことは あと 5ふん… （また ねた）", "Branch critic here. Today, unusually, I am reviewing a rug on the floor. I climbed onto the middle of the heart. It is fluffy, and this is... (22 hours later) Five stars. The details in five more minutes... (Asleep again.)"),
    price: 5,
    mood: 28,
    days: 3,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/small-rug",
    feel: [
      N("ごろんと すると ふかふかで しあわせ。", "I flop down on it and it's so fluffy. Bliss."),
      N("ちょっと だけの つもりが、おきたら ゆうがた だった。コアラさんの いう とおり。", "I only meant to lie down for a bit. I woke up at dusk. Koala was right."),
      N("きみも となりに すわって ほしいな。", "I wish you'd sit here next to me."),
    ],
    reviews: [
      V("sloth", 4, "コアラが 22じかん？ ぼくは まだ のろうと して いる ところ。つくのは 3しゅうかんご。たのしみ。", "Koala did 22 hours? I am still on my way onto it. I'll arrive in three weeks. Looking forward to it."),
      V("owl", 4, "コアラの メモ：「ほし 5つ。ねる」。じを 2つ なおして ラグの うえに かえした。たいせつに とって ある。", "Koala's note: 'Five stars. Sleeping.' I corrected two letters and left it on the rug. I am keeping the note."),
      V("hedgehog", 4, "ハートの まんなかに のった。あなは あかなかったよ。よかった。おちば みたいに やわらかい。", "I sat right in the middle of the heart. I made no holes. Phew. Soft as autumn leaves."),
    ],
    place: "floor",
  },
  {
    id: "wall-clock",
    category: "decor",
    name: N("おくれない とけい", "Never-Late Clock"),
    maker: "cuckoo",
    blurb: N("おわびを もうしあげます。2019ねんに 1ぷん おくれた ことを、いまも まいにち おもいだします。そこで この かべどけいを じぶんで あわせました。みどりの ふちで、1ぷんも おくれません。おくれたのは わたくしで、とけい では ありません。", "My apologies. I was one minute late in 2019, and I still think of it every day. So I set this wall clock myself. It has a green rim and is never a minute late. The one who was late was me, not the clock."),
    price: 4,
    mood: 24,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/wall-clock",
    feel: [
      N("ちくたくの おとを きくと おちつく。", "The tick-tock sound makes me feel calm."),
      N("おやつの じかんが ぴったり わかる。3じ ちょうどに たべたよ。うれしい！", "Now I know snack time exactly. I ate at three on the dot. Hooray!"),
      N("ぜったい おくれないって すごいな。ぼくは ときどき ねぼう するのに。", "Never late, ever. That's amazing. I oversleep sometimes."),
    ],
    reviews: [
      V("croissant", 2, "7じを ぴったり さすの。わたしが つくのは 7じ 20ぷん。とけいが せっかち。…ふちは うつくしい。たぶんね。", "It points at exactly seven. I arrive at 7:20. The clock is in a hurry. ...The rim is beautiful. Perhaps."),
      V("pretzel", 4, "1ぷんも おくれない… すこし こわい です。いい とけいか どうかは ひとことでは いえません。", "Never a minute late... that is a little frightening. Whether it is a good clock cannot be said in one word."),
      V("donut", 5, "そくほう です！ とけいが 1ぷんも おくれません！ はとどけいさんに でんわ したら「しって います」。", "Breaking news! The clock is not one minute late! I called Cuckoo. It said: 'I know.'"),
    ],
    place: "wall",
  },
  {
    id: "star-picture",
    category: "decor",
    name: N("きいろい ほしの え", "Yellow Star Picture"),
    maker: "painter",
    blurb: N("1かいめ、7しょく ぜんぶ まぜたら ちゃいろに なった。2かいめも ちゃいろ。600かいめ、やっぱり ちゃいろ！ そのとき あめが あがって、きいろい ほしが 1つ みえた。だから きいろ 1しょくで かいたよ。", "First try: I mixed all seven colours and got brown. Second try: brown. 600th try: brown again! Just then the rain stopped and I saw one yellow star. So I painted it in yellow, and only yellow."),
    price: 4,
    mood: 24,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/star-picture",
    feel: [
      N("へやに ほしが ひとつ あると ゆめが ふくらむ。", "One star in my room, and my dreams grow bigger."),
      N("600かいも がんばった あとの きいろ なんだ。だから きらきら してるんだね。", "This yellow came after 600 tries. That's why it sparkles so."),
      N("ひるまでも ほしが みられて うれしい。", "I'm glad I can see a star even in the daytime."),
    ],
    reviews: [
      V("pinata", 4, "「なにいろ？」と きくと いつも「ぜんぶ！」なのに、きいろ 1しょく！？ どんでんがえし。えいがに する。", "Every week I ask 'which colour?' and it says 'all of them!'. And now: yellow alone!? What a twist. I'm making the film."),
      V("balloon", 3, "ポスターは いつも あさやけ。こんどは ほし。…あさやけに のこった ほし、と いう ことに する。", "My posters are always a sunrise. This time, a star. ...I shall call it a star left over at sunrise."),
      V("wizard", 5, "この ほしの なまえは「ビスケット 3ごう」。きいろい から。じゅもんで ひからせる。…ひかるのは あした。", "This star's name is Biscuit III, because it is yellow. My spell will make it shine. ...It shines tomorrow."),
    ],
    place: "wall",
  },

  // ------------------------------------------------------------------ book
  {
    id: "star-book",
    category: "book",
    name: N("ロケットの ほしの ほん", "Rocket's Book of Stars"),
    maker: "rocket",
    blurb: N("10、9、8、ほしの えほんを かいたぞ！ 7、6、いく よていの ほしが ぜんぶ のってる。5、4、どの ページにも カウントダウンが ある。3… 3… 3。2ねん まえから ここで とまる、もう まてない！", "10, 9, 8: I have written a picture book of stars! 7, 6: every star I am going to visit is in it. 5, 4: there is a countdown on every page. 3... 3... 3. It has stopped here for two years, and I can't wait any more!"),
    price: 3,
    mood: 20,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/star-book",
    feel: [
      N("ページを めくる たびに わくわく する。", "Every page I turn makes me more excited."),
      N("3の つぎを ぼくが かわりに いって あげた。2、1、ゼロ！ きもち よかった。", "I said what comes after 3 for it. 2, 1, zero! That felt so good."),
      N("ロケットさんが いつか ほんとうに いけます ように。", "I hope Rocket really gets there one day."),
    ],
    reviews: [
      V("sloth", 5, "いい ほん。カウントダウンが 3で とまるのが いい。いそがなくて いい。つづきの かんそうは 3しゅうかんご。", "A good book. I like that the countdown stops at 3. No hurry. The rest of my review follows in three weeks."),
      V("astronaut", 3, "いく よていの ほしに つきも はいって いた。「らいしゅう」だって。にちようの よる、また かばんを つめた。", "The moon is among the stars it plans to visit. 'Next week,' it says. On Sunday night I packed my bag again."),
      V("pizza", 4, "よみおわるまで 41びょう。きってを かう きろくと おなじ！ 3の つづきは ひるごはんの あとで いいよ。", "Read in 41 seconds: the same as my stamp-buying record! What comes after 3 can wait until after lunch."),
    ],
    place: "shelf",
  },
  {
    id: "sea-book",
    category: "book",
    name: N("うみの ふねの えほん", "Picture Book of Ships at Sea"),
    maker: "lighthouse",
    blurb: N("ぜんぶの ふねへ、ぜんぶの ふねへ、ぜんぶの ふねへ。かぞえた 48211せきを えほんに かいたよ。なんでも 3かい かくから ぶあついよ。とおくの クジラの しおふきも かいた。よんで くれたら、こんやは さびしく ないよ。", "To all ships, to all ships, to all ships. I have put the 48,211 of you I counted into a picture book. I write everything three times, so it is thick. I drew a whale's spout too, far out. If you read it, I shall not be lonely tonight."),
    price: 3,
    mood: 20,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/sea-book",
    feel: [
      N("よんでると なみの おとが きこえる きが する。", "When I read it, I think I can hear the waves."),
      N("おなじ ふねが 3かい でて くる。3かいめには ともだちに なった きぶん。", "The same ship turns up three times. By the third, it feels like a friend."),
      N("とうだいさん、ひとりで かぞえたんだね。ぼくも いっしょに かぞえるよ。", "Lighthouse counted them all alone. I'll count along with you."),
    ],
    reviews: [
      V("whale", 5, "とおくに ぼくの しおふきが かいて あった。はずかしい。でも まいばん みて くれて たんだ。うれしい。", "My spout is in it, far out. I'm shy. But it has been watching for me every night. I'm glad."),
      V("pirate", 3, "ぼくの ふねは のって いない。ふなよい するから もって いない。でも まよって ない！（ちずは あたまの なか）", "My ship is not in it. I get seasick, so I have none. But I am not lost! (The map is in my head.)"),
      V("sushi", 4, "ぶあつい ほんは こうきゅうひん です。クジラの ページは しずかに めくりました。りゆうは いいません。", "A thick book is a luxury item. I turned the whale's page in silence. I will not say why."),
    ],
    place: "shelf",
  },
].map((item) => Object.freeze(item)));

/** The ids of everything in the catalogue, in the order it is written above. */
export const ITEM_IDS = Object.freeze(ITEMS.map((item) => item.id));

const BY_ID = new Map(ITEMS.map((item) => [item.id, item]));

/** One item of the catalogue, or null for something the shop never sold. */
export const itemOf = (id) => BY_ID.get(id) ?? null;
