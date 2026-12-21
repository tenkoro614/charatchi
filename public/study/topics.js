// Study: what the pet and the player learn together. Words only, no drawing, so the server reads this file too
// (to mark an exam and to tell the diary what was studied) and the tests check it.
// Per topic:
//   title, summary   as the Study list shows them
//   released         the day it came out: it wears NEW for a few days, until it is studied (public/news.js)
//   teacher          whose class it is: a fighter of public/fighters/
//   lesson           the video: public/study/<id>.js exports `show`, made like an episode of Mochi TV
//   about            what the lesson teaches, in English, for the AI when the pet writes its diary
//   exam             the questions, in the order they are asked. Each has the choices, which of them is right
//                    (`answer`, counted from 0) and `why`: one line shown after the player has answered
//   passAt           how many right answers pass the exam
//   reactions        what the pet says beside the lesson, and the face it makes, at a second of the video

const N = (ja, en) => ({ ja, en });
const Q = (q, choices, answer, why) => ({ q, choices, answer, why });
const R = (at, face, ja, en) => ({ at, face, ja, en });

export const TOPICS = Object.freeze([
  {
    id: "edo-history",
    title: N("江戸（えど）じだい", "The Edo Period"),
    summary: N("しょうぐんの いた 260ねん。さむらい、さこく、くろふね！", "260 years of shoguns: samurai, a closed country, and the black ships!"),
    subject: N("日本の れきし", "Japanese history"),
    released: "2026-12-08",
    teacher: "pyramid",
    lesson: "edo-history",
    about: "the Edo period of Japan (1603-1868): Tokugawa Ieyasu's shogunate in Edo, the daimyo's alternate attendance, the closed country and Dejima, the townspeople's culture, Perry's black ships, and the return of power to the emperor",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "じゅぎょう はじまるよ！", "Class is starting!"),
      R(6.5, "curious", "しょうぐん… つよそう！", "A shogun... sounds strong!"),
      R(15, "surprised", "1ねん おきに おひっこし！？", "Moving house every other year!?"),
      R(23.5, "curious", "でじま… ちいさな しま だね", "Dejima... such a tiny island"),
      R(31, "happy", "おすし！ たべたい〜", "Sushi! I want some~"),
      R(40.5, "surprised", "く、くろい ふね！！", "B-black ships!!"),
      R(49, "excited", "江戸が 東京に なった！", "Edo turned into Tokyo!"),
      R(56, "proud", "ぜんぶ おぼえた…かも！", "I remember it all... maybe!"),
    ],
    exam: [
      Q(
        N("1603ねん、江戸（えど）に ばくふを ひらいた のは だれ？", "Who opened the shogunate in Edo in 1603?"),
        [N("織田 信長（おだ のぶなが）", "Oda Nobunaga"), N("徳川 家康（とくがわ いえやす）", "Tokugawa Ieyasu"), N("豊臣 秀吉（とよとみ ひでよし）", "Toyotomi Hideyoshi")],
        1,
        N("徳川 家康が しょうぐんに なって、江戸（いまの 東京）に ばくふを ひらいたよ。", "Tokugawa Ieyasu became shogun and set up his government in Edo, today's Tokyo."),
      ),
      Q(
        N("「参勤交代（さんきん こうたい）」って なに？", "What was sankin-kotai?"),
        [
          N("大名（だいみょう）が 1ねん おきに 江戸と じぶんの くにを 行き来する きまり", "A rule that each lord lived in Edo every other year"),
          N("おこめで ぜいきんを はらう きまり", "A rule to pay taxes in rice"),
          N("まいあさ けんの れんしゅうを する きまり", "A rule to practise the sword every morning"),
        ],
        0,
        N("大名は 1ねん おきに 江戸で くらした。行列に おかねが かかるから、ばくふに さからいにくく なったよ。", "Each lord spent every other year in Edo. The long trips cost so much that rising against the shogun was hard."),
      ),
      Q(
        N("「鎖国（さこく）」の あいだ、オランダと ぼうえきを した ばしょは？", "While the country was closed, where did Japan trade with the Dutch?"),
        [N("江戸城（えどじょう）", "Edo Castle"), N("京都（きょうと）の おてら", "A temple in Kyoto"), N("長崎（ながさき）の 出島（でじま）", "Dejima in Nagasaki")],
        2,
        N("長崎の 出島という 小さな 人工の しまで、オランダや 中国と だけ ぼうえきを したよ。", "On Dejima, a small man-made island in Nagasaki, Japan traded only with the Dutch and the Chinese."),
      ),
      Q(
        N("1853ねん、黒船（くろふね）で やって きた のは だれ？", "Who arrived with the black ships in 1853?"),
        [N("ペリー", "Commodore Perry"), N("ザビエル", "Francis Xavier"), N("コロンブス", "Columbus")],
        0,
        N("アメリカの ペリーが 黒船で 浦賀（うらが）に きて、日本は くにを ひらく ことに なったよ。", "Commodore Perry of the United States came to Uraga, and Japan agreed to open its ports."),
      ),
      Q(
        N("1868ねん、江戸は なんという 名前に かわった？", "In 1868, what was Edo renamed?"),
        [N("大阪（おおさか）", "Osaka"), N("京都（きょうと）", "Kyoto"), N("東京（とうきょう）", "Tokyo")],
        2,
        N("15だい しょうぐん 慶喜（よしのぶ）が せいけんを かえして、明治（めいじ）じだいへ。江戸は 東京に なったよ。", "The 15th shogun, Yoshinobu, handed power back, the Meiji era began, and Edo became Tokyo."),
      ),
    ],
  },
  {
    id: "space-edge",
    title: N("宇宙（うちゅう）の はしっこ", "The Edge of the Universe"),
    summary: N("ひかりの たび、ビッグバン、ふくらむ うちゅう。はしっこは あるの？", "Light's journey, the Big Bang, a growing universe. Is there an edge?"),
    subject: N("宇宙（うちゅう）", "Space"),
    released: "2026-12-08",
    teacher: "rocket",
    lesson: "space-edge",
    about: "how far we can see into the universe: a light-year (the distance light travels in a year, about 9.5 trillion km), looking far away is looking into the past, the Big Bang about 13.8 billion years ago, the cosmic microwave background as the oldest light we can see (from about 380,000 years after the Big Bang), the observable universe about 46.5 billion light-years in radius because space stretched while the light travelled, the expanding universe shown by Hubble in 1929, and that nobody yet knows whether the universe has an edge: it may be infinite, or finite with no edge like the surface of a ball, and what we cannot see past is a horizon, not a wall. Latest news: the James Webb Space Telescope (JWST) found MoM-z14, the farthest galaxy known so far, whose light left it about 280 million years after the Big Bang (redshift 14.44); it was first seen in 2025, the paper came out in January 2026, and it is still the record holder. New telescopes see closer and closer to the beginning, but still no edge",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "うちゅうの じゅぎょうだ！", "Space class!"),
      R(6, "surprised", "1びょうで 地球 7しゅうはん！？", "Seven and a half times round Earth in a second!?"),
      R(17, "curious", "星の むかしの すがたが 見えるんだ…", "We see what stars looked like long ago..."),
      R(21.5, "surprised", "ビッグバン！ うちゅうの はじまり！", "The Big Bang! Where it all began!"),
      R(29, "curious", "いちばん むかしの ひかり かぁ", "The oldest light there is..."),
      R(44, "happy", "ふうせん みたいに ふくらんでる！", "It grows like a balloon!"),
      R(54, "worried", "はしっこ… まだ だれも しらないんだ", "The edge... nobody knows yet!"),
      R(60.5, "surprised", "いちばん とおい ぎんが！ すごい ニュース！", "The farthest galaxy ever! Big news!"),
      R(65, "proud", "うちゅうの こと ちょっと わかった！", "I know a bit about space now!"),
    ],
    exam: [
      Q(
        N("「1こうねん（光年）」って なに？", "What is a light-year?"),
        [N("1ねんと おなじ ながさの じかん", "A length of time, the same as one year"), N("ひかりが 1ねんで すすむ きょり", "The distance light travels in one year"), N("ひかりの はやさ", "The speed of light")],
        1,
        N("1こうねんは ひかりが 1ねんで すすむ きょり。やく 9ちょう 5000おく km だよ。", "A light-year is how far light goes in a year: about 9.5 trillion km. It is a distance, not a time."),
      ),
      Q(
        N("とおくの 星を 見ると、なにが 見える？", "When we look at a faraway star, what do we see?"),
        [N("星の むかしの すがた", "The star as it was long ago"), N("星の いまの すがた", "The star exactly as it is now"), N("星の みらいの すがた", "The star as it will be in the future")],
        0,
        N("ひかりが とどくまで じかんが かかるから、見えるのは むかしの すがた。たいようでも 8ぷん まえだよ。", "Light takes time to reach us, so we see the past. Even the Sun we see is 8 minutes old."),
      ),
      Q(
        N("ビッグバンで うちゅうが はじまったのは、やく なんねん まえ？", "About how long ago did the universe begin with the Big Bang?"),
        [N("やく 46おくねん まえ", "About 4.6 billion years ago"), N("やく 1000ねん まえ", "About 1,000 years ago"), N("やく 138おくねん まえ", "About 13.8 billion years ago")],
        2,
        N("うちゅうは やく 138おくねん まえに、とても あつくて ぎゅっと つまった すがたで はじまったよ。", "The universe began about 13.8 billion years ago, very hot and squeezed tight."),
      ),
      Q(
        N("うちゅうに はしっこは ある？", "Does the universe have an edge?"),
        [N("まだ だれにも わからない", "Nobody knows yet"), N("ある。おおきな かべが ある", "Yes, there is a giant wall"), N("ある。138おく こうねん さきで おわる", "Yes, it ends 13.8 billion light-years away")],
        0,
        N("どこまでも つづくのか、ボールの おもての ように はしの ない かたちなのか、かがくでも まだ なぞ。見えない さかいは かべ じゃなくて 地平線だよ。", "It may go on for ever, or have no edge like a ball's surface. Science doesn't know yet. What we can't see past is a horizon, not a wall."),
      ),
      Q(
        N("ジェイムズ・ウェッブ うちゅう ぼうえんきょう（JWST）が 見つけた ものは？", "What did the James Webb Space Telescope (JWST) find?"),
        [N("うちゅうの はしっこに ある おおきな かべ", "A giant wall at the edge of the universe"), N("いちばん とおい ぎんが：ビッグバンから やく 2おく8000まんねん あとの もの", "The farthest galaxy known, from about 280 million years after the Big Bang"), N("ビッグバンより まえに できた 星", "A star made before the Big Bang")],
        1,
        N("JWSTが 見つけた MoM-z14は、いま しられている いちばん とおい ぎんが。その ひかりは ビッグバンから やく 2おく8000まんねん あとに 出たよ。それでも はしっこは まだ 見えない。", "JWST found MoM-z14, the farthest galaxy known so far. Its light left it about 280 million years after the Big Bang. Even so, no edge is in sight."),
      ),
    ],
  },
  {
    id: "abc-conjecture",
    title: N("ABC予想（よそう）", "The abc Conjecture"),
    summary: N("たし算と かけ算の ふしぎな なぞ。AIも てつだう さいしんの しょうめいは、まだ たしかめ中！", "A puzzle where adding meets multiplying. The newest proofs, even one made with AI, are still being checked!"),
    subject: N("算数・数学", "Math"),
    released: "2026-12-08",
    teacher: "cuckoo",
    lesson: "abc-conjecture",
    about: "the abc conjecture: whole numbers a + b = c with no common factor, primes as the building blocks of multiplication, the radical rad(abc) (each different prime once, e.g. rad(1·8·9) = 6), c is usually smaller than rad(abc) but rarely bigger (1 + 8 = 9 > 6), the conjecture by Oesterlé and Masser (1985) that c is almost never much bigger than rad(abc), and Shinichi Mochizuki's IUT proof (announced 2012, published in PRIMS in 2021) whose correctness is still debated (Scholze and Stix, 2018); latest news as of December 2026: computers have begun checking IUT with the Lean proof assistant (not finished), and on December 7, 2026 Levent Alpöge announced that he and a colleague proved the abc conjecture for number fields with heavy help from AI, but the full proof has not been released, so other mathematicians have not checked it; nothing is settled yet",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "さんすうの じかん だ！", "Math time!"),
      R(7, "curious", "1 たす 8 は 9… かんたん かも？", "1 plus 8 is 9... easy, maybe?"),
      R(15.5, "surprised", "8 って 2が 3こ なんだ！", "8 is just three 2s!"),
      R(24.5, "surprised", "72 が 6 に なっちゃった！", "72 turned into 6!"),
      R(31.5, "happy", "5 は 30 より ずっと 小さいね", "5 is way smaller than 30"),
      R(38.5, "surprised", "えっ、9 の ほうが 大きい！？", "Wait, 9 is bigger!?"),
      R(56, "curious", "まだ だれにも わからない なんて… ドキドキ", "Nobody is sure yet... my heart is racing"),
      R(69, "curious", "AIも しょうめいを てつだう んだ… でも まだ わからないね", "AI helped with a proof... but nobody knows yet"),
      R(74, "proud", "すうじの なぞ、すこし わかった 気がする！", "I think I get the mystery a little!"),
    ],
    exam: [
      Q(
        N("つぎの うち、素数（そすう）は どれ？", "Which of these is a prime number?"),
        [N("9", "9"), N("8", "8"), N("7", "7")],
        2,
        N("7 は 1と 7 でしか わりきれない 素数。8 は 2×2×2、9 は 3×3 だよ。", "7 can only be divided by 1 and 7. 8 is 2×2×2 and 9 is 3×3."),
      ),
      Q(
        N("1 + 8 = 9 の とき、rad(1×8×9) は いくつ？", "For 1 + 8 = 9, what is rad(1×8×9)?"),
        [N("6", "6"), N("72", "72"), N("9", "9")],
        0,
        N("1×8×9 = 2×2×2×3×3。ちがう 素数 2 と 3 を 1こずつ かけて 2×3 = 6。", "1×8×9 = 2×2×2×3×3. Take each different prime once: 2×3 = 6."),
      ),
      Q(
        N("2026ねん 12月、AIの 力を かりた 新しい しょうめいが はっぴょう された。ただしいのは どれ？", "In December 2026 a new proof was announced with the help of AI. What is true about it?"),
        [N("みんなが ただしいと みとめた", "Everyone agreed it is right"), N("ほかの 数学者は まだ たしかめて いない", "It hasn't been checked by other mathematicians yet"), N("ABC予想は まちがいだと わかった", "It proved that abc is false")],
        1,
        N("しょうめいの 中みは まだ 見せて いないので、ほかの 数学者は まだ たしかめられない。だから ABC予想は まだ きまって いないよ。", "The full proof hasn't been released, so other mathematicians can't check it yet. The abc conjecture is still not settled."),
      ),
      Q(
        N("ABC予想は かんたんに いうと どんな 予想？", "Put simply, what does the abc conjecture say?"),
        [
          N("c が rad より ずっと 大きく なる ことは ほとんど ない", "c almost never gets much bigger than rad"),
          N("c は いつも rad より 小さい", "c is always smaller than rad"),
          N("c は いつも rad より 大きい", "c is always bigger than rad"),
        ],
        0,
        N("1 + 8 = 9 の ように c が 大きい ことも たまに ある。でも ずっと 大きく なる ことは ほとんど ない、という 予想だよ。", "Sometimes c is bigger, like 1 + 8 = 9. The conjecture says it almost never gets much bigger."),
      ),
      Q(
        N("望月 新一（もちづき しんいち）さんの しょうめいは、いま どうなっている？", "What about Shinichi Mochizuki's proof today?"),
        [N("みんなが ただしいと みとめた", "Everyone agrees it is right"), N("まちがいだと きまった", "It was shown to be wrong"), N("ただしいか どうか いまも ぎろん中", "Mathematicians still debate whether it is right")],
        2,
        N("2012ねんに はっぴょうされ、2021ねんに ざっし PRIMS に のった。でも ショルツェさんと スティックスさんが うたがって いて、いまも ぎろん中 だよ。", "It was announced in 2012 and printed in PRIMS in 2021, but Scholze and Stix question one step, so it is still debated."),
      ),
    ],
  },
  {
    id: "oldest-civilization",
    title: N("古代（こだい） さいこの 文明（ぶんめい）", "The Oldest Civilization"),
    summary: N("5000ねん いじょう まえの メソポタミア。もじ、車輪、60ぷん！", "Mesopotamia, over 5,000 years ago: writing, the wheel, and 60 minutes!"),
    subject: N("世界の れきし", "World history"),
    released: "2026-12-08",
    teacher: "pyramid",
    lesson: "oldest-civilization",
    about: "Mesopotamia, the oldest civilization, between the Tigris and Euphrates rivers in today's Iraq: the Sumerians' first cities like Uruk (about 3500 BCE) fed by irrigation, cuneiform pressed into clay tablets (about 3200 BCE), the wheel for carts and pottery, ziggurat temple towers, counting in sixties (why an hour has 60 minutes), and King Hammurabi's code of laws in Babylon (about 1754 BCE); latest news (November 2026): at Larsa in southern Iraq a French-Iraqi team is digging up a 3,800-year-old brick bridge over a canal about 22 m wide, with King Sin-iddinam's name on a brick, and a February 2026 study found Sumerian craftsmen mixed bitumen glue by careful recipes; one of the four great river civilizations with Egypt, the Indus and the Yellow River",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "じゅぎょう はじまるよ！", "Class is starting!"),
      R(8.5, "curious", "四大文明で いちばん 古いんだ！", "The oldest of the four!"),
      R(15, "happy", "むぎが いっぱい！", "So much wheat!"),
      R(23, "surprised", "ねんどに 字を かくの！？", "Writing on clay!?"),
      R(31, "excited", "くるくる まわる〜", "Round and round it goes~"),
      R(43.5, "surprised", "だから 60ぷん なんだ！", "So that's why it's 60 minutes!"),
      R(51, "worried", "目には 目を…きびしい！", "An eye for an eye... strict!"),
      R(57.5, "surprised", "3800ねん まえの 橋が でてきた！", "A 3,800-year-old bridge!"),
      R(63, "proud", "テスト、がんばるぞ！", "I'll do my best on the exam!"),
    ],
    exam: [
      Q(
        N("メソポタミアは どの 川と 川の あいだに あった？", "Mesopotamia lay between which two rivers?"),
        [N("ナイル川", "The Nile"), N("チグリス川と ユーフラテス川", "The Tigris and the Euphrates"), N("黄河（こうが）と 長江（ちょうこう）", "The Yellow River and the Yangtze")],
        1,
        N("メソポタミアは「川の あいだの 土地」。チグリス川と ユーフラテス川の あいだ、いまの イラクの あたりだよ。", "Mesopotamia means \"the land between the rivers\": the Tigris and the Euphrates, where Iraq is today."),
      ),
      Q(
        N("シュメール人が ねんどの 板に かいた もじは？", "What writing did the Sumerians press into clay tablets?"),
        [N("ひらがな", "Hiragana"), N("アルファベット", "The alphabet"), N("くさび形文字（くさびがた もじ）", "Cuneiform")],
        2,
        N("あしの ペンで ねんどに おして かいた くさび形文字。せかいで いちばん 古い もじの ひとつだよ。", "Cuneiform was pressed into clay with a reed pen. It is some of the oldest writing in the world."),
      ),
      Q(
        N("1じかんが 60ぷん なのは どうして？", "Why does an hour have 60 minutes?"),
        [N("王さまが 60さい だったから", "Because the king was 60 years old"), N("メソポタミアの 人が 60で かぞえて いたから", "Because people in Mesopotamia counted in sixties"), N("1にちが 60じかん だったから", "Because a day had 60 hours")],
        1,
        N("メソポタミアでは 60で かぞえた。だから いまも 1じかんは 60ぷん、1ぷんは 60びょうだよ。", "Mesopotamia counted in sixties, so today an hour has 60 minutes and a minute 60 seconds."),
      ),
      Q(
        N("「目には 目を」で しられる きまりを つくった バビロンの 王は？", "Which king of Babylon made the laws known for \"an eye for an eye\"?"),
        [N("ナポレオン", "Napoleon"), N("ツタンカーメン", "Tutankhamun"), N("ハンムラビ王", "King Hammurabi")],
        2,
        N("きげんぜん 1754ねんごろ、ハンムラビ王が 282の きまりを 石に きざんだ。ハンムラビ法典だよ。", "About 1754 BCE, King Hammurabi had 282 laws carved in stone: the Code of Hammurabi."),
      ),
      Q(
        N("2026ねん、イラクの ラルサで みつかった ものは？", "In 2026, what was found at Larsa in Iraq?"),
        [N("れんがに 王の なまえが ある、3800ねん まえの 橋", "A 3,800-year-old bridge with a king's name on a brick"), N("きんで できた ピラミッド", "A pyramid made of gold"), N("100ねん まえの でんしゃ", "A 100-year-old train")],
        0,
        N("フランスと イラクの チームが、大きな 運河に かかる 3800ねん まえの れんがの 橋を ほりだして いるよ。れんがには シン・イディナム王の なまえ！", "A French-Iraqi team is digging up a 3,800-year-old brick bridge over a big canal. One brick has King Sin-iddinam's name on it!"),
      ),
    ],
  },
  {
    id: "dinosaur-extinction",
    title: N("きょうりゅうは なぜ いなくなった？", "Why Did the Dinosaurs Disappear?"),
    summary: N("6600まんねん まえ、そらから 小惑星が！ そして とりは いまも…", "66 million years ago, an asteroid fell. And the birds are still here..."),
    subject: N("地球と いきもの", "Earth & life"),
    released: "2026-12-08",
    teacher: "peacock",
    lesson: "dinosaur-extinction",
    about: "why the dinosaurs disappeared: they lived for about 165 million years until 66 million years ago, when an asteroid about 10 km wide hit near the Yucatan Peninsula in Mexico (the Chicxulub crater, about 180 km across); the clue was a thin iridium-rich layer of rock found worldwide (the Alvarez team, 1980); dust and soot caused an impact winter that broke the food chains; about three quarters of species vanished (volcanoes in India may have added stress); small mammals and birds survived, and birds are living dinosaurs; latest news (Science Advances, July 2026, a team from the University of British Columbia and others): nickel in the thin clay layer shows the asteroid was a rare, dry kind (a CO chondrite) with little sulfur, probably from the outer asteroid belt near Jupiter or beyond, so the long cold came mainly from dust blocking the sun rather than sulfur; the asteroid is still the main cause",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "きょうりゅうの じゅぎょうだ！", "A dinosaur class!"),
      R(9, "surprised", "1おく6500まんねん！？ ながーい！", "165 million years!? So long!"),
      R(16, "surprised", "うわっ、そらから 岩が！", "Whoa, a rock from the sky!"),
      R(23, "curious", "180kmの くぼみ… すごい", "A hole 180 km wide... wow"),
      R(30.5, "curious", "イリジウムが てがかり なんだね", "So iridium is the clue!"),
      R(40, "worried", "まっくらで さむそう…", "So dark and cold..."),
      R(52, "surprised", "えっ、とりって きょうりゅう なの！？", "Wait, birds are dinosaurs!?"),
      R(59, "curious", "ニッケルで そんな ことまで わかるんだ！", "Nickel can tell us all that!?"),
      R(65, "proud", "ぜんぶ おぼえた…かも！", "I remember it all... maybe!"),
    ],
    exam: [
      Q(
        N("6600まんねん まえ、地球に ぶつかった ものは？", "What hit the Earth 66 million years ago?"),
        [N("はば やく10kmの 小惑星（しょうわくせい）", "An asteroid about 10 km wide"), N("大きな 月", "A big moon"), N("たいようの かけら", "A piece of the sun")],
        0,
        N("はば やく10kmの 小惑星が、メキシコの ユカタン半島の ちかくに ぶつかったよ。", "An asteroid about 10 km wide hit near the Yucatan Peninsula in Mexico."),
      ),
      Q(
        N("小惑星が ぶつかった あとの クレーターの なまえは？", "What is the name of the crater the asteroid left?"),
        [N("ナイアガラ", "Niagara"), N("フジヤマ", "Fujiyama"), N("チクシュルーブ", "Chicxulub")],
        2,
        N("メキシコに ある チクシュルーブ・クレーター。さしわたしは やく180kmも あるよ。", "The Chicxulub crater in Mexico. It is about 180 km across."),
      ),
      Q(
        N("せかいじゅうの その ころの 地そうで 見つかった てがかりは？", "What clue was found in rock of that time all over the world?"),
        [N("きんかの やま", "A pile of gold coins"), N("イリジウムの おおい うすい そう", "A thin layer rich in iridium"), N("こおりの そう", "A layer of ice")],
        1,
        N("イリジウムは 小惑星に おおい 金ぞく。1980ねんに アルバレスたちが 見つけたよ。", "Iridium is a metal common in asteroids. The Alvarez team found the layer in 1980."),
      ),
      Q(
        N("2026ねんの あたらしい けんきゅう。ぶつかった あと 地球を くらく さむく した おもな ものは？", "New 2026 research: what mostly made Earth dark and cold after the impact?"),
        [N("日を さえぎった ほこり", "Dust blocking the sun"), N("小惑星の イオウ", "Sulfur from the asteroid"), N("月から ふった ゆき", "Snow from the Moon")],
        0,
        N("小惑星は イオウの すくない めずらしい しゅるい だった。だから ながい さむさは おもに ほこりの せい なんだ。", "The asteroid was a rare kind with little sulfur, so the long cold came mostly from dust."),
      ),
      Q(
        N("いまも いきている きょうりゅうの なかまは？", "Which animals today are living dinosaurs?"),
        [N("カエル", "Frogs"), N("ネコ", "Cats"), N("とり", "Birds")],
        2,
        N("とりは きょうりゅうの しそん。だから きょうりゅうは いまも いっしょに いるんだ！", "Birds come from dinosaurs, so dinosaurs are still with us!"),
      ),
    ],
  },
  {
    id: "blood-journey",
    title: N("血（ち）の からだ 一しゅう たび", "Blood's Trip Around the Body"),
    summary: N("ドクン ドクン！ しんぞうから でて、はいと からだを ぐるっと 一しゅう！", "Thump thump! From the heart, round the lungs and the whole body!"),
    subject: N("からだの しくみ", "The human body"),
    released: "2026-12-08",
    teacher: "balloon",
    lesson: "blood-journey",
    about: "how blood travels around the body: the heart is a fist-sized pump with four rooms that beats about 100,000 times a day (70 to 100 times a minute in a child, felt as the pulse at the wrist); arteries carry blood out, veins bring it back, and tiny capillaries join them; two loops, heart to lungs (pick up oxygen, drop carbon dioxide) and heart to the whole body; red cells carry oxygen and are red from iron-rich hemoglobin, white cells fight germs, platelets patch small cuts; all the vessels end to end reach about 100,000 km, two and a half times round the Earth, and one trip round the body takes about a minute; and the latest news: in 2026 Stanford scientists grew tiny bundles of blood vessels from human cells in the lab (vascular organoids) and put them as a patch on tired pig hearts, where they joined the heart's own tiny vessels and helped it pump better; it was tried in pigs, not yet in people",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "ドキドキ する じゅぎょう！", "A heart-pounding class!"),
      R(8.5, "curious", "しんぞうに へやが 4つも！？", "Four rooms inside the heart!?"),
      R(16, "surprised", "1日に 10まん回 も！？", "100,000 times a day!?"),
      R(24.5, "curious", "でる 道と もどる 道が あるんだ", "A way out and a way back..."),
      R(33, "happy", "はいで さんそ ゲット！", "Oxygen from the lungs, got it!"),
      R(42.5, "proud", "白血球 かっこいい！", "White cells are so cool!"),
      R(50, "surprised", "地球 2しゅう はん！？", "Two and a half times round the Earth!?"),
      R(57.5, "surprised", "ラボで 血かんを そだてたの！？", "They grew blood vessels in a lab!?"),
      R(63, "happy", "ありがとう、しんぞう！", "Thank you, heart!"),
    ],
    exam: [
      Q(
        N("しんぞうは 1日に だいたい なん回 ドクンと する？", "About how many times does the heart beat in a day?"),
        [N("100回 くらい", "About 100"), N("1000回 くらい", "About 1,000"), N("10まん回 くらい", "About 100,000")],
        2,
        N("1ぷんに 70〜100回 くらい。1日だと だいたい 10まん回に なるよ。", "About 70 to 100 times a minute adds up to about 100,000 times a day."),
      ),
      Q(
        N("しんぞうから 血を おくりだす 血かんは どれ？", "Which blood vessels carry blood out of the heart?"),
        [N("動脈（どうみゃく）", "Arteries"), N("静脈（じょうみゃく）", "Veins"), N("毛細血管（もうさいけっかん）", "Capillaries")],
        0,
        N("でる 道が 動脈、もどる 道が 静脈。あいだを ほそい 毛細血管が つないで いるよ。", "Arteries carry blood out, veins bring it back, and tiny capillaries join them."),
      ),
      Q(
        N("血が さんそを もらう ところは どこ？", "Where does blood pick up oxygen?"),
        [N("いぶくろ", "The stomach"), N("はい", "The lungs"), N("ほね", "The bones")],
        1,
        N("血は はいで さんそを もらって、にさんかたんそを おいてくる。それから からだ じゅうへ いくよ。", "In the lungs, blood picks up oxygen and drops carbon dioxide, then heads off round the body."),
      ),
      Q(
        N("さんそを はこぶ のは だれ？", "Which part of the blood carries oxygen?"),
        [N("白血球（はっけっきゅう）", "White blood cells"), N("血小板（けっしょうばん）", "Platelets"), N("赤血球（せっけっきゅう）", "Red blood cells")],
        2,
        N("赤血球が さんそを はこぶよ。白血球は ばいきんと たたかい、血小板は 小さな きずを ふさぐ。", "Red blood cells carry oxygen. White cells fight germs, and platelets patch small cuts."),
      ),
      Q(
        N("2026ねん、かがくしゃが ラボで 小さな 血かんを そだてたよ。それで なにを した？", "In 2026, scientists grew tiny blood vessels in a lab. What did they do?"),
        [N("人の 足を はやく した", "Made people run faster"), N("ブタの つかれた しんぞうを げんきに した", "Helped tired pig hearts pump better"), N("ブタの 血を 青く した", "Turned pigs' blood blue")],
        1,
        N("ミニ血かんを ブタの しんぞうに はったら、しんぞうの 血かんと つながって ポンプが げんきに なったよ。人で ためすのは まだ これから。", "Put as a patch on pig hearts, the mini vessels joined the heart's own tiny vessels and helped it pump better. People come later."),
      ),
    ],
  },
  {
    id: "matcha-history",
    title: N("抹茶（まっちゃ）の はじまりと れきし", "The Origin and History of Matcha"),
    summary: N("中国から 日本へ、1000ねんの おちゃの たび。そして いま せかいで 大人気！", "From China to Japan: tea's 1,000-year trip. And now the whole world wants it!"),
    subject: N("日本の ぶんか", "Japanese culture"),
    released: "2026-12-09",
    teacher: "panda",
    lesson: "matcha-history",
    about: "the origin and history of matcha: whole green-tea leaves ground to powder and whisked with a bamboo whisk (chasen), so you drink the whole leaf; in Song dynasty China (around 1000-1100) people whisked powdered tea in bowls, and Emperor Huizong wrote a book on tea (about 1107); in 1191 the monk Eisai brought tea seeds and the powdered-tea way from China back to Japan, and in 1211 wrote a book on tea and health (Kissa Yojoki); monks drank it to stay awake for meditation; the monk Myoe planted tea, and Uji near Kyoto became famous for it; from about the 1500s Uji shaded its tea fields before picking, so the leaves grew sweeter and greener (tencha), which a slowly turning stone mill grinds into matcha; Sen no Rikyu (1500s) shaped the tea ceremony around wabi, a small, quiet tea room with a tiny door where every guest is equal; today matcha lattes, ice cream and sweets are loved all over the world; latest news (2026): matcha is so popular worldwide that there is not enough of it: the 2026 first harvest was good but demand was even bigger, the best Uji tencha sold at record prices at the Kyoto tea markets, and much matcha sells out within weeks",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "おちゃの じゅぎょうだ！", "A tea class!"),
      R(9, "surprised", "はっぱ ごと のむの！？", "You drink the whole leaf!?"),
      R(14, "curious", "中国から はじまったんだ", "It started in China!"),
      R(23, "surprised", "ねむく ならない おちゃ！", "Tea that keeps you awake!"),
      R(28.5, "happy", "宇治… おいしそう！", "Uji... sounds yummy!"),
      R(34, "surprised", "日かげで あまく なるの！？", "Shade makes it sweeter!?"),
      R(44, "happy", "みんな おなじって いいね", "Everyone equal, how nice"),
      R(49, "excited", "抹茶アイス たべたい〜", "I want matcha ice cream~"),
      R(56, "worried", "たりなく なっちゃったの！？", "It's running short!?"),
      R(61.5, "proud", "ぜんぶ おぼえた…かも！", "I remember it all... maybe!"),
    ],
    exam: [
      Q(
        N("抹茶（まっちゃ）って どんな おちゃ？", "What is matcha?"),
        [N("みどりの やさいの ジュース", "Green vegetable juice"), N("おちゃの はっぱを まるごと こなに した もの", "Whole tea leaves ground to powder"), N("はっぱを にて、こした おちゃ", "Tea leaves boiled and strained out")],
        1,
        N("抹茶は はっぱを まるごと こなに して、茶せんで まぜる。だから はっぱを まるごと のむんだ。", "Matcha is whole tea leaves ground to powder and whisked with a chasen, so you drink the whole leaf."),
      ),
      Q(
        N("1191ねん、中国から おちゃの たねと のみかたを 日本へ もちかえった おぼうさんは？", "In 1191, which monk brought tea seeds and the powdered-tea way from China to Japan?"),
        [N("栄西（えいさい）", "Eisai"), N("千利休（せんの りきゅう）", "Sen no Rikyu"), N("徳川 家康（とくがわ いえやす）", "Tokugawa Ieyasu")],
        0,
        N("栄西は 1211ねんに おちゃと けんこうの 本も かいたよ。おぼうさんは ざぜんで ねむく ならないように のんだ。", "Eisai later wrote a book on tea and health (1211). Monks drank tea to stay awake for meditation."),
      ),
      Q(
        N("宇治（うじ）で つみとる まえに 茶ばたけに おおいを かけるのは なぜ？", "Why do Uji farmers cover the tea plants before picking?"),
        [N("とりに たべられない ように", "To hide the leaves from birds"), N("はっぱが のびない ように", "To stop the leaves from growing"), N("はっぱが あまく、みどりに なる ように", "To make the leaves sweeter and greener")],
        2,
        N("日かげで そだった はっぱは あまく、こい みどりに なる。それが てん茶で、石うすで ひくと 抹茶に なるよ。", "Leaves grown in the shade turn sweeter and greener. That is tencha, and a stone mill grinds it into matcha."),
      ),
      Q(
        N("千利休（せんの りきゅう）が たいせつに した「わび」の おちゃの へやは？", "What was Sen no Rikyu's \"wabi\" tea room like?"),
        [N("金ぴかで にぎやかな 大ひろま", "A big, shiny, noisy hall"), N("小さく しずかで、おきゃくが みんな おなじ", "Small and quiet, with every guest equal"), N("おかねもちほど いい せきに すわる へや", "A room where the richest guest sits best")],
        1,
        N("小さな 入り口から かがんで 入るので、だれでも おじぎを する。へやの 中では みんな おなじ なんだ。", "Everyone bows to crawl through the tiny door, and inside, every guest is equal."),
      ),
      Q(
        N("2026ねん、抹茶が たりなく なったのは なぜ？", "In 2026, why was there not enough matcha?"),
        [N("茶の木が みんな かれた から", "All the tea plants died"), N("日本が 抹茶を つくるのを やめた から", "Japan stopped making matcha"), N("せかいじゅうで ほしい 人が とても ふえた から", "So many people around the world want it")],
        2,
        N("2026ねんの 一番茶は よく できた。でも ほしい 人が もっと おおくて、宇治の てん茶は 京都の 市場で 最高の ねだんに なったよ。", "The 2026 first harvest was good, but demand was even bigger, and the best Uji tencha sold at record prices in Kyoto."),
      ),
    ],
  },
  // The lesson of the scene "somewhere-field": the episode (public/shows/somewhere-field.js) asks where the field was,
  // the spot is on the map (public/map/spots.js), and this is why nobody can say.
  {
    id: "fuzzy-memory",
    title: N("きおくの ふしぎ", "The Puzzle of Memory"),
    summary: N("あの はらっぱは どこ？ きおくは ろくが じゃない。おもいだす たびに つくりなおす！", "Where was that field? A memory is no recording: you rebuild it every time!"),
    subject: N("こころと からだ", "Mind and body"),
    released: "2026-12-18",
    teacher: "pyramid",
    lesson: "fuzzy-memory",
    about: "why childhood memories are fuzzy, told through a big field that Plain Mochi and Rocket Mochi went to as second graders and cannot find again: a memory is not a recording but is rebuilt every time it is recalled; each rebuild can change it as other people's words and other memories mix in, so two people can both be sure and still differ; a place feels bigger in memory because the child's own small body was the ruler; only what you paid attention to is kept (Mochi only followed Rocket, so the way is gone); the hippocampus, which stores places and events, is still growing in childhood, and almost nothing from before age 3 or 4 lasts; memories with strong feelings last best, so where it was fades but that it was fun stays",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "きおくの じゅぎょうだ！", "A class about memory!"),
      R(6, "surprised", "ろくが じゃないの！？", "It's NOT a recording!?"),
      R(10.5, "curious", "もういちど くみたてる…", "Put together again..."),
      R(15, "surprised", "かわが ふえた！", "A river turned up!"),
      R(19.5, "happy", "どっちも じしん まんまん", "Both of them are SO sure"),
      R(24, "curious", "くさ、おなじ たかさ だ", "The grass is the same height"),
      R(30, "worried", "みちが きえちゃった", "The road has gone"),
      R(35, "curious", "かいば… うみの うま？", "Hippocampus... a sea horse?"),
      R(40, "happy", "たのしかった ことは のこる！", "The fun part stays!"),
      R(45, "proud", "ぼくの きおくは かんぺき…たぶん", "My memory is perfect... probably"),
    ],
    exam: [
      Q(
        N("きおくは どんな しくみ？", "How does a memory work?"),
        [N("ビデオの ように そのまま しまって ある", "It is stored unchanged, like a video"), N("おもいだす たびに くみたてなおす", "It is put together again each time you recall it"), N("1かい おもいだすと きえる", "It disappears once you recall it")],
        1,
        N("きおくは ろくが じゃない。おもいだす たびに、あたまの 中で もういちど くみたてて いるよ。", "A memory is not a recording. Each time you remember, your mind puts it together again."),
      ),
      Q(
        N("もちと ロケットの きおくが ちがったのは なぜ？", "Why did Mochi's and Rocket's memories differ?"),
        [N("どちらかが うそを ついた から", "One of them was lying"), N("はらっぱが 2つ あった から", "There were two fields"), N("つくりなおす うちに すこしずつ かわった から", "They changed a little with every rebuild")],
        2,
        N("くみたてる たびに、人の はなしや ほかの きおくが まざる。じしんが あっても ちがう ことが あるよ。", "With every rebuild, other people's words and other memories mix in. You can be sure and still be wrong."),
      ),
      Q(
        N("小さい ころの ばしょが ひろく おもえるのは なぜ？", "Why does a place from when you were small seem so big?"),
        [N("じぶんの からだが 小さかった から", "Because your own body was small"), N("ばしょが あとで ちぢんだ から", "Because the place shrank later"), N("むかしは なんでも 大きかった から", "Because everything used to be bigger")],
        0,
        N("じぶんの からだを ものさしに するから、小さい ころに みた ばしょは ひろく おぼえて いるよ。", "Your own body is your ruler, so a place you saw when you were small is remembered as big."),
      ),
      Q(
        N("ばしょや できごとを おぼえる、のうの ぶぶんは？", "Which part of the brain stores places and events?"),
        [N("小脳（しょうのう）", "The cerebellum"), N("海馬（かいば）", "The hippocampus"), N("心臓（しんぞう）", "The heart")],
        1,
        N("海馬だよ。こどもの うちは まだ そだって いて、3〜4さい より まえの きおくは ほとんど のこらない。", "The hippocampus. In a child it is still growing, and almost nothing from before age 3 or 4 lasts."),
      ),
      Q(
        N("ずっと わすれにくいのは どんな きおく？", "Which memories are the hardest to forget?"),
        [N("なにも かんじなかった こと", "Things you felt nothing about"), N("ただ ついて いった みち", "A road you only followed"), N("きもちが 大きく うごいた こと", "Things that moved you strongly")],
        2,
        N("きもちが うごいた ことは のこりやすい。どこかは わすれても、たのしかった ことは のこるよ。", "What moves you is kept best. You may forget where it was, but that it was fun stays."),
      ),
    ],
  },
  // The lesson of the scene "train-watching" (でんしゃを みに いく ひ): in the episode (public/shows/train-watching.js)
  // Cuckoo Mochi and Koala Mochi wait three hours at the crossing fence, a spot on the map (`crossing-fence`,
  // public/map/spots.js), and when they ride at last Cuckoo, the child of the day, is asleep before the doors close.
  // This is why (in class it is Koala who sleeps for science, and Cuckoo holds the stopwatch). The scene
  // also has three badges (public/shop/items.js) and a game, `mochirail` (public/games/mochirail.js).
  // Every fact below was checked against its source before it was written: Bayer et al. 2011 and Perrault et al.
  // 2019 (Current Biology) for the rocking bed, Kompotis et al. 2019 (Current Biology) for the inner ear, Kimura et
  // al. 2010 (Journal of Environment and Engineering) for the trains, and Traffic News 2018 for the rail joints.
  {
    id: "train-sleep",
    title: N("電車（でんしゃ）で ねむく なる わけ", "Why Trains Make You Sleepy"),
    summary: N("ガタン ゴトン… ぐう。ゆっくりの ゆれは ゆりかご みたい。のうの なみが そろう！", "Clickety-clack... zzz. Slow rocking works like a cradle: your brain's waves fall in step!"),
    subject: N("こころと からだ", "Mind and body"),
    released: "2026-12-20",
    teacher: "dj",
    lesson: "train-sleep",
    about: "why a train makes you sleepy, taught by Disco Mochi (a DJ whose parties end at 20:00 so everyone sleeps enough) with Koala Mochi, its best sleeper, as the example and Cuckoo Mochi on the stopwatch (on the day the two went to watch trains it was Cuckoo who fell asleep before the doors closed): the train's clickety-clack (gatan-goton) is the wheels crossing the small gap at the joint between two rails, an even beat because standard rails are all one length (25 m in Japan); slow rocking helps people fall asleep: in a Swiss experiment twelve adults napped on a bed that swung over and back once every 4 seconds, and all of them fell asleep sooner than on the same bed kept still; the sleeping brain's slow waves fall in step with the rocking and sleep gets deeper; the sway is felt by the balance organs deep in the inner ear, which a study with mice showed are needed for rocking to help; and a university in Tokyo that counted sleeping passengers found the trains with the most sleepers were the ones that swayed slowly and gently, so a train may work like one big cradle",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "でんしゃの じゅぎょうだ！", "A class about trains!"),
      R(6.5, "curious", "つなぎめの おと だったんだ", "So it was the joints all along"),
      R(10, "happy", "ガタン ゴトン、すきな おと", "Clickety-clack. I love that sound"),
      R(15, "curious", "ゆれる ベッド… ぼくも のりたい", "A rocking bed... I want a go"),
      R(19.5, "surprised", "12人 みんな！？", "All twelve of them!?"),
      R(25, "curious", "ぼくの のうも ゆれるのかな", "Does my brain sway along too?"),
      R(32, "surprised", "みみの おくで かんじるの！？", "I feel it deep in my EARS!?"),
      R(38.5, "happy", "コアラもち、もう ねてる", "Koala Mochi is asleep already"),
      R(42, "sleepy", "ぼくも ねむく なって きた…", "Now I'm getting sleepy too..."),
      R(47.5, "proud", "こんやは はやく ねるぞ", "Tonight I'm going to bed early"),
    ],
    exam: [
      Q(
        N("でんしゃの「ガタン ゴトン」は なんの おと？", "What makes a train's clickety-clack?"),
        [N("しゃりんが レールの つなぎめを こえる おと", "The wheels crossing the joints between rails"), N("うんてんしさんが たたく たいこ", "A drum the driver beats"), N("えきの かねの おと", "A bell at the station")],
        0,
        N("レールと レールの つなぎめには 小さな すきまが あって、しゃりんが こえる たびに おとが するよ。", "There is a small gap where two rails meet, and the wheels click each time they cross it."),
      ),
      Q(
        N("スイスの じっけんで、ベッドを ゆっくり ゆらすと どう なった？", "In the Swiss experiment, what happened when the bed rocked slowly?"),
        [N("だれも ねむれなく なった", "Nobody could sleep"), N("みんな はやく ねむった", "Everyone fell asleep sooner"), N("なにも かわらなかった", "Nothing changed")],
        1,
        N("4びょうで 1おうふく ゆれる ベッドで ひるねを したら、おとな 12人 みんなが はやく ねむったよ。", "Napping on a bed that swung once every 4 seconds, all 12 grown-ups fell asleep sooner."),
      ),
      Q(
        N("ゆられて ねむる とき、のうの なみは どう なる？", "When you are rocked to sleep, what do your brain's waves do?"),
        [N("きえて しまう", "They disappear"), N("こまかく ばらばらに なる", "They break into tiny jitters"), N("ゆれに そろって ぐっすり ねむれる", "They fall in step with the rocking, and sleep gets deeper")],
        2,
        N("ねむりの ゆっくりした なみが ゆれに そろって、ふかい ねむりが ふえたよ。", "The slow waves of sleep fell in step with the rocking, and there was more deep sleep."),
      ),
      Q(
        N("からだの どこで ゆれを かんじる？", "Which part of your body feels the rocking?"),
        [N("耳（みみ）の おく", "Deep inside the ears"), N("はなの さき", "The tip of the nose"), N("かみの け", "The hair")],
        0,
        N("みみの おくに うごきを かんじる ところが あるよ。そこが はたらかない マウスは、ゆらしても ねむりが かわらなかった。", "Deep in the ear is a part that feels movement. Mice in which it does not work slept no differently when rocked."),
      ),
      Q(
        N("東京（とうきょう）の だいがくが しらべたら、ねて いる 人が おおかったのは どんな でんしゃ？", "A university in Tokyo checked: which trains had the most sleeping passengers?"),
        [N("ガタガタ はやく ゆれる でんしゃ", "Trains that shook fast"), N("いちばん あたらしい でんしゃ", "The newest trains"), N("ゆっくり なめらかに ゆれる でんしゃ", "Trains that swayed slowly and smoothly")],
        2,
        N("ねて いる 人の わりあいが 大きい でんしゃは、ゆれが ゆっくりで なめらか だったよ。", "The trains with the biggest share of sleeping passengers swayed slowly and smoothly."),
      ),
    ],
  },
  // "Why does everything get a face?" belongs to the scene of the manju that looks back: the episode "face-manju"
  // (public/shows/face-manju.js), in which Donut Mochi cannot eat a souvenir manju; the hot-spring inn where it is
  // sold, with the stone statue おおもちさま (public/map/spots.js, "volcano"); and three badges (public/shop/items.js:
  // manju-face-painter, thing-namer, sorry-sayer). Fox Mochi teaches, by the shrine.
  // Every fact below was checked before it was written: Frontiers for Young Minds 2017 and the newborn studies it
  // and MIT's McGovern Institute describe for faces in things; the National Diet Library's pages on the tsukumogami
  // scrolls; nippon.com and Web Japan for hari-kuyo; the Tokyo and Kyoto National Museums' descriptions of the
  // Choju-jinbutsu-giga; and Web Japan and the Japan Times for yuru-kyara (sources disagree on the year the word
  // was coined, so the lesson gives none).
  {
    id: "faces-everywhere",
    title: N("なんにでも 顔（かお）が つく わけ", "Why Everything Gets a Face"),
    summary: N("てんが 3つで もう かお。つくもがみ、はりくよう、ゆるキャラ。まんじゅうと めが あった！", "Three dots and it is a face. Tool spirits, thanked needles, town mascots. The manju looked back!"),
    subject: N("日本の ぶんか", "Japanese culture"),
    released: "2026-12-21",
    teacher: "fox",
    lesson: "faces-everywhere",
    about: "why everything in Japan seems to get a face, taught by Fox Mochi at the shrine where it writes the fortune slips (the question comes from the day Donut Mochi could not eat a souvenir manju because it looked back): the brain is quick to find faces, three dots are enough, and babies only two days old already turn towards face-like shapes; tsukumogami is an old story, found in picture scrolls about 500 years old, that a tool used for 100 years gains a spirit, which is a reason to look after your things; hari-kuyo is a custom of thanking broken sewing needles by laying them to rest in soft tofu or konnyaku, on 8 February or 8 December; the Choju-giga are scrolls over 800 years old, a national treasure handed down at a temple in Kyoto, in which rabbits and frogs wrestle like people; and yuru-kyara ('yurui', easy-going, plus 'character') are the mascots that towns all over Japan have so that people get to know them. Fox ends on: give a thing a face and you want to look after it",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "キツネもちの じゅぎょうだ！", "Fox Mochi's class!"),
      R(7, "surprised", "ほんとだ、かおに みえる！", "It's true, I see a face!"),
      R(10, "curious", "コンセントも こっち みてる", "The socket is looking at me too"),
      R(14.5, "surprised", "かさが めを あけた！？", "The umbrella opened its eyes!?"),
      R(17, "curious", "ぼくの おもちゃも 100ねん つかおう", "I'll use my toys for 100 years too"),
      R(22, "happy", "はりさん、おつかれさま", "Well done, needles. Rest now"),
      R(29, "excited", "かえる、つよい！", "The frog is strong!"),
      R(35, "happy", "コーンさん、かわいい", "Coney is cute"),
      R(38, "curious", "ぼくも たべられない かも…", "I might not be able to eat it either..."),
      R(43.5, "proud", "なんでも だいじに するぞ", "I'm going to look after everything"),
    ],
    exam: [
      Q(
        N("てんが 3つ ならぶと、のうは なにを みつけやすい？", "When three dots sit together, what is your brain quick to see?"),
        [N("すうじ", "A number"), N("かお", "A face"), N("ちず", "A map")],
        1,
        N("のうは かおを みつけるのが とくい。うまれて 2かの あかちゃんも かおっぽい かたちの ほうを みるよ。", "The brain is quick to find faces. Even babies two days old turn towards face-like shapes."),
      ),
      Q(
        N("「つくもがみ」は どんな おはなし？", "What kind of story is tsukumogami?"),
        [
          N("100ねん つかった どうぐに こころが やどる おはなし", "A tool used for 100 years gains a spirit"),
          N("100かい あらった どうぐが ひかる おはなし", "A tool washed 100 times starts to shine"),
          N("100こ あつめた どうぐが うれる おはなし", "A hundred tools collected sell for a lot"),
        ],
        0,
        N("ながく つかった どうぐは おばけに なる、という むかしの おはなし。500ねんほど まえの えまきに あるよ。", "An old tale says a long-used tool turns into a spirit. It is in picture scrolls about 500 years old."),
      ),
      Q(
        N("「はりくよう」では、おれた はりを なにに さす？", "At hari-kuyo, what are broken needles put into?"),
        [N("かたい いし", "A hard stone"), N("あつい おもち", "A hot rice cake"), N("やわらかい とうふや こんにゃく", "Soft tofu or konnyaku")],
        2,
        N("かたい ぬのを ぬって きた はりを、さいごは やわらかい ところで やすませて「ありがとう」を いうよ。", "After sewing through tough cloth, the needles rest somewhere soft at last, and are thanked."),
      ),
      Q(
        N("「鳥獣戯画（ちょうじゅうぎが）」に かかれて いるのは？", "What is drawn in the Choju-giga scrolls?"),
        [N("ひとの まねを する うさぎや かえる", "Rabbits and frogs acting like people"), N("そらを とぶ でんしゃ", "Trains flying in the sky"), N("うみの そこの おしろ", "A castle under the sea")],
        0,
        N("800ねん いじょう まえの えまきもの。うさぎと かえるが すもうを とるよ。にほんの こくほう。", "The scrolls are over 800 years old. A rabbit and a frog wrestle in them. They are a national treasure."),
      ),
      Q(
        N("「ゆるキャラ」は なんの ために いる？", "What are yuru-kyara for?"),
        [N("テストの てんを つける ため", "To mark exams"), N("まちや ちいきを しって もらう ため", "To help people get to know a town or region"), N("あめを ふらせる ため", "To make it rain")],
        1,
        N("「ゆるい」と「キャラクター」で ゆるキャラ。まちを しって もらう ために にほんじゅうに いるよ。", "\"Yurui\" (easy-going) plus \"character\". Towns all over Japan have one so people get to know them."),
      ),
    ],
  },
]);

export const TOPIC_IDS = Object.freeze(TOPICS.map((topic) => topic.id));
export const topicOf = (id) => TOPICS.find((topic) => topic.id === id) ?? null;

/** Marks an exam: `answers` is one choice (counted from 0) per question, in order. */
export function mark(topic, answers) {
  const right = topic.exam.map((question, i) => Number(answers?.[i]) === question.answer);
  const score = right.filter(Boolean).length;
  return { right, score, total: topic.exam.length, passed: score >= topic.passAt };
}
