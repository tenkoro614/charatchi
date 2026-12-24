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
    summary: N("将軍の いた 260年。さむらい、さこく、黒船！", "260 years of shoguns: samurai, a closed country, and the black ships!"),
    subject: N("日本の 歴史", "Japanese history"),
    released: "2026-12-08",
    teacher: "pyramid",
    lesson: "edo-history",
    about: "the Edo period of Japan (1603-1868): Tokugawa Ieyasu's shogunate in Edo, the daimyo's alternate attendance, the closed country and Dejima, the townspeople's culture, Perry's black ships, and the return of power to the emperor",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "授業 始まるよ！", "Class is starting!"),
      R(6.5, "curious", "将軍… 強そう！", "A shogun... sounds strong!"),
      R(15, "surprised", "1年 おきに お引っこし！？", "Moving house every other year!?"),
      R(23.5, "curious", "出島… 小さな 島 だね", "Dejima... such a tiny island"),
      R(31, "happy", "おすし！ 食べたい〜", "Sushi! I want some~"),
      R(40.5, "surprised", "く、黒い 船！！", "B-black ships!!"),
      R(49, "excited", "江戸が 東京に なった！", "Edo turned into Tokyo!"),
      R(56, "proud", "全部 覚えた…かも！", "I remember it all... maybe!"),
    ],
    exam: [
      Q(
        N("1603年、江戸（えど）に 幕府を 開いた のは だれ？", "Who opened the shogunate in Edo in 1603?"),
        [N("織田 信長（おだ のぶなが）", "Oda Nobunaga"), N("徳川 家康（とくがわ いえやす）", "Tokugawa Ieyasu"), N("豊臣 秀吉（とよとみ ひでよし）", "Toyotomi Hideyoshi")],
        1,
        N("徳川 家康が 将軍に なって、江戸（今の 東京）に 幕府を 開いたよ。", "Tokugawa Ieyasu became shogun and set up his government in Edo, today's Tokyo."),
      ),
      Q(
        N("「参勤交代（さんきん こうたい）」って 何？", "What was sankin-kotai?"),
        [
          N("大名（だいみょう）が 1年 おきに 江戸と 自分の 国を 行き来する 決まり", "A rule that each lord lived in Edo every other year"),
          N("お米で 税金を はらう 決まり", "A rule to pay taxes in rice"),
          N("毎朝 けんの 練習を する 決まり", "A rule to practise the sword every morning"),
        ],
        0,
        N("大名は 1年 おきに 江戸で 暮らした。行列に お金が かかるから、幕府に 逆らいにくく なったよ。", "Each lord spent every other year in Edo. The long trips cost so much that rising against the shogun was hard."),
      ),
      Q(
        N("「鎖国（さこく）」の 間、オランダと 貿易を した 場所は？", "While the country was closed, where did Japan trade with the Dutch?"),
        [N("江戸城（えどじょう）", "Edo Castle"), N("京都（きょうと）の お寺", "A temple in Kyoto"), N("長崎（ながさき）の 出島（でじま）", "Dejima in Nagasaki")],
        2,
        N("長崎の 出島という 小さな 人工の 島で、オランダや 中国と だけ 貿易を したよ。", "On Dejima, a small man-made island in Nagasaki, Japan traded only with the Dutch and the Chinese."),
      ),
      Q(
        N("1853年、黒船（くろふね）で やって 来た のは だれ？", "Who arrived with the black ships in 1853?"),
        [N("ペリー", "Commodore Perry"), N("ザビエル", "Francis Xavier"), N("コロンブス", "Columbus")],
        0,
        N("アメリカの ペリーが 黒船で 浦賀（うらが）に 来て、日本は 国を 開く ことに なったよ。", "Commodore Perry of the United States came to Uraga, and Japan agreed to open its ports."),
      ),
      Q(
        N("1868年、江戸は 何という 名前に 変わった？", "In 1868, what was Edo renamed?"),
        [N("大阪（おおさか）", "Osaka"), N("京都（きょうと）", "Kyoto"), N("東京（とうきょう）", "Tokyo")],
        2,
        N("15代 将軍 慶喜（よしのぶ）が 政権を 返して、明治（めいじ）時代へ。江戸は 東京に なったよ。", "The 15th shogun, Yoshinobu, handed power back, the Meiji era began, and Edo became Tokyo."),
      ),
    ],
  },
  {
    id: "space-edge",
    title: N("宇宙（うちゅう）の はしっこ", "The Edge of the Universe"),
    summary: N("光の 旅、ビッグバン、ふくらむ 宇宙。はしっこは あるの？", "Light's journey, the Big Bang, a growing universe. Is there an edge?"),
    subject: N("宇宙（うちゅう）", "Space"),
    released: "2026-12-08",
    teacher: "rocket",
    lesson: "space-edge",
    about: "how far we can see into the universe: a light-year (the distance light travels in a year, about 9.5 trillion km), looking far away is looking into the past, the Big Bang about 13.8 billion years ago, the cosmic microwave background as the oldest light we can see (from about 380,000 years after the Big Bang), the observable universe about 46.5 billion light-years in radius because space stretched while the light travelled, the expanding universe shown by Hubble in 1929, and that nobody yet knows whether the universe has an edge: it may be infinite, or finite with no edge like the surface of a ball, and what we cannot see past is a horizon, not a wall. Latest news: the James Webb Space Telescope (JWST) found MoM-z14, the farthest galaxy known so far, whose light left it about 280 million years after the Big Bang (redshift 14.44); it was first seen in 2025, the paper came out in January 2026, and it is still the record holder. New telescopes see closer and closer to the beginning, but still no edge",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "宇宙の 授業だ！", "Space class!"),
      R(6, "surprised", "1秒で 地球 7周半！？", "Seven and a half times round Earth in a second!?"),
      R(17, "curious", "星の 昔の 姿が 見えるんだ…", "We see what stars looked like long ago..."),
      R(21.5, "surprised", "ビッグバン！ 宇宙の 始まり！", "The Big Bang! Where it all began!"),
      R(29, "curious", "一番 昔の 光 かぁ", "The oldest light there is..."),
      R(44, "happy", "風船 みたいに ふくらんでる！", "It grows like a balloon!"),
      R(54, "worried", "はしっこ… まだ だれも 知らないんだ", "The edge... nobody knows yet!"),
      R(60.5, "surprised", "一番 遠い 銀河！ すごい ニュース！", "The farthest galaxy ever! Big news!"),
      R(65, "proud", "宇宙の こと ちょっと 分かった！", "I know a bit about space now!"),
    ],
    exam: [
      Q(
        N("「1こうねん（光年）」って 何？", "What is a light-year?"),
        [N("1年と 同じ 長さの 時間", "A length of time, the same as one year"), N("光が 1年で 進む きょり", "The distance light travels in one year"), N("光の 速さ", "The speed of light")],
        1,
        N("1光年は 光が 1年で 進む きょり。約 9兆 5000億 km だよ。", "A light-year is how far light goes in a year: about 9.5 trillion km. It is a distance, not a time."),
      ),
      Q(
        N("遠くの 星を 見ると、何が 見える？", "When we look at a faraway star, what do we see?"),
        [N("星の 昔の 姿", "The star as it was long ago"), N("星の 今の 姿", "The star exactly as it is now"), N("星の 未来の 姿", "The star as it will be in the future")],
        0,
        N("光が 届くまで 時間が かかるから、見えるのは 昔の 姿。太陽でも 8分 前だよ。", "Light takes time to reach us, so we see the past. Even the Sun we see is 8 minutes old."),
      ),
      Q(
        N("ビッグバンで 宇宙が 始まったのは、約 何年 前？", "About how long ago did the universe begin with the Big Bang?"),
        [N("約 46億年 前", "About 4.6 billion years ago"), N("約 1000年 前", "About 1,000 years ago"), N("約 138億年 前", "About 13.8 billion years ago")],
        2,
        N("宇宙は 約 138億年 前に、とても 熱くて ぎゅっと つまった 姿で 始まったよ。", "The universe began about 13.8 billion years ago, very hot and squeezed tight."),
      ),
      Q(
        N("宇宙に はしっこは ある？", "Does the universe have an edge?"),
        [N("まだ だれにも 分からない", "Nobody knows yet"), N("ある。大きな かべが ある", "Yes, there is a giant wall"), N("ある。138億 光年 先で 終わる", "Yes, it ends 13.8 billion light-years away")],
        0,
        N("どこまでも 続くのか、ボールの 表の ように はしの ない 形なのか、科学でも まだ なぞ。見えない 境は かべ じゃなくて 地平線だよ。", "It may go on for ever, or have no edge like a ball's surface. Science doesn't know yet. What we can't see past is a horizon, not a wall."),
      ),
      Q(
        N("ジェイムズ・ウェッブ 宇宙 望遠鏡（JWST）が 見つけた ものは？", "What did the James Webb Space Telescope (JWST) find?"),
        [N("宇宙の はしっこに ある 大きな かべ", "A giant wall at the edge of the universe"), N("一番 遠い 銀河：ビッグバンから 約 2億8000万年 あとの もの", "The farthest galaxy known, from about 280 million years after the Big Bang"), N("ビッグバンより 前に できた 星", "A star made before the Big Bang")],
        1,
        N("JWSTが 見つけた MoM-z14は、今 知られている 一番 遠い 銀河。その 光は ビッグバンから 約 2億8000万年 あとに 出たよ。それでも はしっこは まだ 見えない。", "JWST found MoM-z14, the farthest galaxy known so far. Its light left it about 280 million years after the Big Bang. Even so, no edge is in sight."),
      ),
    ],
  },
  {
    id: "abc-conjecture",
    title: N("ABC予想（よそう）", "The abc Conjecture"),
    summary: N("たし算と かけ算の ふしぎな なぞ。AIも 手伝う 最新の 証明は、まだ 確かめ中！", "A puzzle where adding meets multiplying. The newest proofs, even one made with AI, are still being checked!"),
    subject: N("算数・数学", "Math"),
    released: "2026-12-08",
    teacher: "cuckoo",
    lesson: "abc-conjecture",
    about: "the abc conjecture: whole numbers a + b = c with no common factor, primes as the building blocks of multiplication, the radical rad(abc) (each different prime once, e.g. rad(1·8·9) = 6), c is usually smaller than rad(abc) but rarely bigger (1 + 8 = 9 > 6), the conjecture by Oesterlé and Masser (1985) that c is almost never much bigger than rad(abc), and Shinichi Mochizuki's IUT proof (announced 2012, published in PRIMS in 2021) whose correctness is still debated (Scholze and Stix, 2018); latest news as of December 2026: computers have begun checking IUT with the Lean proof assistant (not finished), and on December 7, 2026 Levent Alpöge announced that he and a colleague proved the abc conjecture for number fields with heavy help from AI, but the full proof has not been released, so other mathematicians have not checked it; nothing is settled yet",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "算数の 時間 だ！", "Math time!"),
      R(7, "curious", "1 たす 8 は 9… 簡単 かも？", "1 plus 8 is 9... easy, maybe?"),
      R(15.5, "surprised", "8 って 2が 3こ なんだ！", "8 is just three 2s!"),
      R(24.5, "surprised", "72 が 6 に なっちゃった！", "72 turned into 6!"),
      R(31.5, "happy", "5 は 30 より ずっと 小さいね", "5 is way smaller than 30"),
      R(38.5, "surprised", "えっ、9 の ほうが 大きい！？", "Wait, 9 is bigger!?"),
      R(56, "curious", "まだ だれにも 分からない なんて… ドキドキ", "Nobody is sure yet... my heart is racing"),
      R(69, "curious", "AIも 証明を 手伝う んだ… でも まだ 分からないね", "AI helped with a proof... but nobody knows yet"),
      R(74, "proud", "数字の なぞ、少し 分かった 気がする！", "I think I get the mystery a little!"),
    ],
    exam: [
      Q(
        N("次の うち、素数（そすう）は どれ？", "Which of these is a prime number?"),
        [N("9", "9"), N("8", "8"), N("7", "7")],
        2,
        N("7 は 1と 7 でしか 割り切れない 素数。8 は 2×2×2、9 は 3×3 だよ。", "7 can only be divided by 1 and 7. 8 is 2×2×2 and 9 is 3×3."),
      ),
      Q(
        N("1 + 8 = 9 の とき、rad(1×8×9) は いくつ？", "For 1 + 8 = 9, what is rad(1×8×9)?"),
        [N("6", "6"), N("72", "72"), N("9", "9")],
        0,
        N("1×8×9 = 2×2×2×3×3。ちがう 素数 2 と 3 を 1こずつ かけて 2×3 = 6。", "1×8×9 = 2×2×2×3×3. Take each different prime once: 2×3 = 6."),
      ),
      Q(
        N("2026年 12月、AIの 力を 借りた 新しい 証明が 発表 された。正しいのは どれ？", "In December 2026 a new proof was announced with the help of AI. What is true about it?"),
        [N("みんなが 正しいと 認めた", "Everyone agreed it is right"), N("ほかの 数学者は まだ 確かめて いない", "It hasn't been checked by other mathematicians yet"), N("ABC予想は まちがいだと 分かった", "It proved that abc is false")],
        1,
        N("証明の 中身は まだ 見せて いないので、ほかの 数学者は まだ 確かめられない。だから ABC予想は まだ 決まって いないよ。", "The full proof hasn't been released, so other mathematicians can't check it yet. The abc conjecture is still not settled."),
      ),
      Q(
        N("ABC予想は 簡単に 言うと どんな 予想？", "Put simply, what does the abc conjecture say?"),
        [
          N("c が rad より ずっと 大きく なる ことは ほとんど ない", "c almost never gets much bigger than rad"),
          N("c は いつも rad より 小さい", "c is always smaller than rad"),
          N("c は いつも rad より 大きい", "c is always bigger than rad"),
        ],
        0,
        N("1 + 8 = 9 の ように c が 大きい ことも たまに ある。でも ずっと 大きく なる ことは ほとんど ない、という 予想だよ。", "Sometimes c is bigger, like 1 + 8 = 9. The conjecture says it almost never gets much bigger."),
      ),
      Q(
        N("望月 新一（もちづき しんいち）さんの 証明は、今 どうなっている？", "What about Shinichi Mochizuki's proof today?"),
        [N("みんなが 正しいと 認めた", "Everyone agrees it is right"), N("まちがいだと 決まった", "It was shown to be wrong"), N("正しいか どうか 今も 議論中", "Mathematicians still debate whether it is right")],
        2,
        N("2012年に 発表され、2021年に 雑誌 PRIMS に のった。でも ショルツェさんと スティックスさんが 疑って いて、今も 議論中 だよ。", "It was announced in 2012 and printed in PRIMS in 2021, but Scholze and Stix question one step, so it is still debated."),
      ),
    ],
  },
  {
    id: "oldest-civilization",
    title: N("古代（こだい） さいこの 文明（ぶんめい）", "The Oldest Civilization"),
    summary: N("5000年 以上 前の メソポタミア。文字、車輪、60分！", "Mesopotamia, over 5,000 years ago: writing, the wheel, and 60 minutes!"),
    subject: N("世界の 歴史", "World history"),
    released: "2026-12-08",
    teacher: "pyramid",
    lesson: "oldest-civilization",
    about: "Mesopotamia, the oldest civilization, between the Tigris and Euphrates rivers in today's Iraq: the Sumerians' first cities like Uruk (about 3500 BCE) fed by irrigation, cuneiform pressed into clay tablets (about 3200 BCE), the wheel for carts and pottery, ziggurat temple towers, counting in sixties (why an hour has 60 minutes), and King Hammurabi's code of laws in Babylon (about 1754 BCE); latest news (November 2026): at Larsa in southern Iraq a French-Iraqi team is digging up a 3,800-year-old brick bridge over a canal about 22 m wide, with King Sin-iddinam's name on a brick, and a February 2026 study found Sumerian craftsmen mixed bitumen glue by careful recipes; one of the four great river civilizations with Egypt, the Indus and the Yellow River",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "授業 始まるよ！", "Class is starting!"),
      R(8.5, "curious", "四大文明で 一番 古いんだ！", "The oldest of the four!"),
      R(15, "happy", "麦が いっぱい！", "So much wheat!"),
      R(23, "surprised", "ねんどに 字を 書くの！？", "Writing on clay!?"),
      R(31, "excited", "くるくる 回る〜", "Round and round it goes~"),
      R(43.5, "surprised", "だから 60分 なんだ！", "So that's why it's 60 minutes!"),
      R(51, "worried", "目には 目を…きびしい！", "An eye for an eye... strict!"),
      R(57.5, "surprised", "3800年 前の 橋が 出てきた！", "A 3,800-year-old bridge!"),
      R(63, "proud", "テスト、がんばるぞ！", "I'll do my best on the exam!"),
    ],
    exam: [
      Q(
        N("メソポタミアは どの 川と 川の 間に あった？", "Mesopotamia lay between which two rivers?"),
        [N("ナイル川", "The Nile"), N("チグリス川と ユーフラテス川", "The Tigris and the Euphrates"), N("黄河（こうが）と 長江（ちょうこう）", "The Yellow River and the Yangtze")],
        1,
        N("メソポタミアは「川の 間の 土地」。チグリス川と ユーフラテス川の 間、今の イラクの あたりだよ。", "Mesopotamia means \"the land between the rivers\": the Tigris and the Euphrates, where Iraq is today."),
      ),
      Q(
        N("シュメール人が ねんどの 板に 書いた 文字は？", "What writing did the Sumerians press into clay tablets?"),
        [N("ひらがな", "Hiragana"), N("アルファベット", "The alphabet"), N("くさび形文字（くさびがた もじ）", "Cuneiform")],
        2,
        N("あしの ペンで ねんどに おして 書いた くさび形文字。世界で 一番 古い 文字の 一つだよ。", "Cuneiform was pressed into clay with a reed pen. It is some of the oldest writing in the world."),
      ),
      Q(
        N("1時間が 60分 なのは どうして？", "Why does an hour have 60 minutes?"),
        [N("王さまが 60才 だったから", "Because the king was 60 years old"), N("メソポタミアの 人が 60で 数えて いたから", "Because people in Mesopotamia counted in sixties"), N("1日が 60時間 だったから", "Because a day had 60 hours")],
        1,
        N("メソポタミアでは 60で 数えた。だから 今も 1時間は 60分、1分は 60秒だよ。", "Mesopotamia counted in sixties, so today an hour has 60 minutes and a minute 60 seconds."),
      ),
      Q(
        N("「目には 目を」で 知られる 決まりを 作った バビロンの 王は？", "Which king of Babylon made the laws known for \"an eye for an eye\"?"),
        [N("ナポレオン", "Napoleon"), N("ツタンカーメン", "Tutankhamun"), N("ハンムラビ王", "King Hammurabi")],
        2,
        N("紀元前 1754年ごろ、ハンムラビ王が 282の 決まりを 石に 刻んだ。ハンムラビ法典だよ。", "About 1754 BCE, King Hammurabi had 282 laws carved in stone: the Code of Hammurabi."),
      ),
      Q(
        N("2026年、イラクの ラルサで 見つかった ものは？", "In 2026, what was found at Larsa in Iraq?"),
        [N("れんがに 王の 名前が ある、3800年 前の 橋", "A 3,800-year-old bridge with a king's name on a brick"), N("金で できた ピラミッド", "A pyramid made of gold"), N("100年 前の 電車", "A 100-year-old train")],
        0,
        N("フランスと イラクの チームが、大きな 運河に かかる 3800年 前の れんがの 橋を ほりだして いるよ。れんがには シン・イディナム王の 名前！", "A French-Iraqi team is digging up a 3,800-year-old brick bridge over a big canal. One brick has King Sin-iddinam's name on it!"),
      ),
    ],
  },
  {
    id: "dinosaur-extinction",
    title: N("きょうりゅうは なぜ いなくなった？", "Why Did the Dinosaurs Disappear?"),
    summary: N("6600万年 前、空から 小惑星が！ そして 鳥は 今も…", "66 million years ago, an asteroid fell. And the birds are still here..."),
    subject: N("地球と 生き物", "Earth & life"),
    released: "2026-12-08",
    teacher: "peacock",
    lesson: "dinosaur-extinction",
    about: "why the dinosaurs disappeared: they lived for about 165 million years until 66 million years ago, when an asteroid about 10 km wide hit near the Yucatan Peninsula in Mexico (the Chicxulub crater, about 180 km across); the clue was a thin iridium-rich layer of rock found worldwide (the Alvarez team, 1980); dust and soot caused an impact winter that broke the food chains; about three quarters of species vanished (volcanoes in India may have added stress); small mammals and birds survived, and birds are living dinosaurs; latest news (Science Advances, July 2026, a team from the University of British Columbia and others): nickel in the thin clay layer shows the asteroid was a rare, dry kind (a CO chondrite) with little sulfur, probably from the outer asteroid belt near Jupiter or beyond, so the long cold came mainly from dust blocking the sun rather than sulfur; the asteroid is still the main cause",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "きょうりゅうの 授業だ！", "A dinosaur class!"),
      R(9, "surprised", "1億6500万年！？ ながーい！", "165 million years!? So long!"),
      R(16, "surprised", "うわっ、空から 岩が！", "Whoa, a rock from the sky!"),
      R(23, "curious", "180kmの くぼみ… すごい", "A hole 180 km wide... wow"),
      R(30.5, "curious", "イリジウムが 手がかり なんだね", "So iridium is the clue!"),
      R(40, "worried", "真っ暗で 寒そう…", "So dark and cold..."),
      R(52, "surprised", "えっ、鳥って きょうりゅう なの！？", "Wait, birds are dinosaurs!?"),
      R(59, "curious", "ニッケルで そんな ことまで 分かるんだ！", "Nickel can tell us all that!?"),
      R(65, "proud", "全部 覚えた…かも！", "I remember it all... maybe!"),
    ],
    exam: [
      Q(
        N("6600万年 前、地球に ぶつかった ものは？", "What hit the Earth 66 million years ago?"),
        [N("はば 約10kmの 小惑星（しょうわくせい）", "An asteroid about 10 km wide"), N("大きな 月", "A big moon"), N("太陽の かけら", "A piece of the sun")],
        0,
        N("はば 約10kmの 小惑星が、メキシコの ユカタン半島の 近くに ぶつかったよ。", "An asteroid about 10 km wide hit near the Yucatan Peninsula in Mexico."),
      ),
      Q(
        N("小惑星が ぶつかった あとの クレーターの 名前は？", "What is the name of the crater the asteroid left?"),
        [N("ナイアガラ", "Niagara"), N("フジヤマ", "Fujiyama"), N("チクシュルーブ", "Chicxulub")],
        2,
        N("メキシコに ある チクシュルーブ・クレーター。さしわたしは 約180kmも あるよ。", "The Chicxulub crater in Mexico. It is about 180 km across."),
      ),
      Q(
        N("世界中の その ころの 地層で 見つかった 手がかりは？", "What clue was found in rock of that time all over the world?"),
        [N("金貨の 山", "A pile of gold coins"), N("イリジウムの 多い うすい 層", "A thin layer rich in iridium"), N("氷の 層", "A layer of ice")],
        1,
        N("イリジウムは 小惑星に 多い 金属。1980年に アルバレスたちが 見つけたよ。", "Iridium is a metal common in asteroids. The Alvarez team found the layer in 1980."),
      ),
      Q(
        N("2026年の 新しい 研究。ぶつかった あと 地球を 暗く 寒く した 主な ものは？", "New 2026 research: what mostly made Earth dark and cold after the impact?"),
        [N("日を さえぎった ほこり", "Dust blocking the sun"), N("小惑星の イオウ", "Sulfur from the asteroid"), N("月から 降った 雪", "Snow from the Moon")],
        0,
        N("小惑星は イオウの 少ない めずらしい 種類 だった。だから 長い 寒さは 主に ほこりの せい なんだ。", "The asteroid was a rare kind with little sulfur, so the long cold came mostly from dust."),
      ),
      Q(
        N("今も 生きている きょうりゅうの 仲間は？", "Which animals today are living dinosaurs?"),
        [N("カエル", "Frogs"), N("ネコ", "Cats"), N("鳥", "Birds")],
        2,
        N("鳥は きょうりゅうの 子孫。だから きょうりゅうは 今も いっしょに いるんだ！", "Birds come from dinosaurs, so dinosaurs are still with us!"),
      ),
    ],
  },
  {
    id: "blood-journey",
    title: N("血（ち）の からだ 一しゅう たび", "Blood's Trip Around the Body"),
    summary: N("ドクン ドクン！ 心臓から 出て、肺と 体を ぐるっと 一周！", "Thump thump! From the heart, round the lungs and the whole body!"),
    subject: N("体の しくみ", "The human body"),
    released: "2026-12-08",
    teacher: "balloon",
    lesson: "blood-journey",
    about: "how blood travels around the body: the heart is a fist-sized pump with four rooms that beats about 100,000 times a day (70 to 100 times a minute in a child, felt as the pulse at the wrist); arteries carry blood out, veins bring it back, and tiny capillaries join them; two loops, heart to lungs (pick up oxygen, drop carbon dioxide) and heart to the whole body; red cells carry oxygen and are red from iron-rich hemoglobin, white cells fight germs, platelets patch small cuts; all the vessels end to end reach about 100,000 km, two and a half times round the Earth, and one trip round the body takes about a minute; and the latest news: in 2026 Stanford scientists grew tiny bundles of blood vessels from human cells in the lab (vascular organoids) and put them as a patch on tired pig hearts, where they joined the heart's own tiny vessels and helped it pump better; it was tried in pigs, not yet in people",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "ドキドキ する 授業！", "A heart-pounding class!"),
      R(8.5, "curious", "心臓に 部屋が 4つも！？", "Four rooms inside the heart!?"),
      R(16, "surprised", "1日に 10万回 も！？", "100,000 times a day!?"),
      R(24.5, "curious", "出る 道と もどる 道が あるんだ", "A way out and a way back..."),
      R(33, "happy", "肺で 酸素 ゲット！", "Oxygen from the lungs, got it!"),
      R(42.5, "proud", "白血球 かっこいい！", "White cells are so cool!"),
      R(50, "surprised", "地球 2周 半！？", "Two and a half times round the Earth!?"),
      R(57.5, "surprised", "ラボで 血管を 育てたの！？", "They grew blood vessels in a lab!?"),
      R(63, "happy", "ありがとう、心臓！", "Thank you, heart!"),
    ],
    exam: [
      Q(
        N("心臓は 1日に だいたい 何回 ドクンと する？", "About how many times does the heart beat in a day?"),
        [N("100回 くらい", "About 100"), N("1000回 くらい", "About 1,000"), N("10万回 くらい", "About 100,000")],
        2,
        N("1分に 70〜100回 くらい。1日だと だいたい 10万回に なるよ。", "About 70 to 100 times a minute adds up to about 100,000 times a day."),
      ),
      Q(
        N("心臓から 血を 送り出す 血管は どれ？", "Which blood vessels carry blood out of the heart?"),
        [N("動脈（どうみゃく）", "Arteries"), N("静脈（じょうみゃく）", "Veins"), N("毛細血管（もうさいけっかん）", "Capillaries")],
        0,
        N("出る 道が 動脈、もどる 道が 静脈。間を 細い 毛細血管が つないで いるよ。", "Arteries carry blood out, veins bring it back, and tiny capillaries join them."),
      ),
      Q(
        N("血が 酸素を もらう ところは どこ？", "Where does blood pick up oxygen?"),
        [N("胃ぶくろ", "The stomach"), N("肺", "The lungs"), N("骨", "The bones")],
        1,
        N("血は 肺で 酸素を もらって、二酸化炭素を おいてくる。それから 体 じゅうへ 行くよ。", "In the lungs, blood picks up oxygen and drops carbon dioxide, then heads off round the body."),
      ),
      Q(
        N("酸素を 運ぶ のは だれ？", "Which part of the blood carries oxygen?"),
        [N("白血球（はっけっきゅう）", "White blood cells"), N("血小板（けっしょうばん）", "Platelets"), N("赤血球（せっけっきゅう）", "Red blood cells")],
        2,
        N("赤血球が 酸素を 運ぶよ。白血球は ばいきんと 戦い、血小板は 小さな 傷を ふさぐ。", "Red blood cells carry oxygen. White cells fight germs, and platelets patch small cuts."),
      ),
      Q(
        N("2026年、科学者が ラボで 小さな 血管を 育てたよ。それで 何を した？", "In 2026, scientists grew tiny blood vessels in a lab. What did they do?"),
        [N("人の 足を 速く した", "Made people run faster"), N("ブタの つかれた 心臓を 元気に した", "Helped tired pig hearts pump better"), N("ブタの 血を 青く した", "Turned pigs' blood blue")],
        1,
        N("ミニ血管を ブタの 心臓に はったら、心臓の 血管と つながって ポンプが 元気に なったよ。人で 試すのは まだ これから。", "Put as a patch on pig hearts, the mini vessels joined the heart's own tiny vessels and helped it pump better. People come later."),
      ),
    ],
  },
  {
    id: "matcha-history",
    title: N("抹茶（まっちゃ）の はじまりと れきし", "The Origin and History of Matcha"),
    summary: N("中国から 日本へ、1000年の お茶の 旅。そして 今 世界で 大人気！", "From China to Japan: tea's 1,000-year trip. And now the whole world wants it!"),
    subject: N("日本の 文化", "Japanese culture"),
    released: "2026-12-09",
    teacher: "panda",
    lesson: "matcha-history",
    about: "the origin and history of matcha: whole green-tea leaves ground to powder and whisked with a bamboo whisk (chasen), so you drink the whole leaf; in Song dynasty China (around 1000-1100) people whisked powdered tea in bowls, and Emperor Huizong wrote a book on tea (about 1107); in 1191 the monk Eisai brought tea seeds and the powdered-tea way from China back to Japan, and in 1211 wrote a book on tea and health (Kissa Yojoki); monks drank it to stay awake for meditation; the monk Myoe planted tea, and Uji near Kyoto became famous for it; from about the 1500s Uji shaded its tea fields before picking, so the leaves grew sweeter and greener (tencha), which a slowly turning stone mill grinds into matcha; Sen no Rikyu (1500s) shaped the tea ceremony around wabi, a small, quiet tea room with a tiny door where every guest is equal; today matcha lattes, ice cream and sweets are loved all over the world; latest news (2026): matcha is so popular worldwide that there is not enough of it: the 2026 first harvest was good but demand was even bigger, the best Uji tencha sold at record prices at the Kyoto tea markets, and much matcha sells out within weeks",
    passAt: 4,
    reactions: [
      R(1.2, "excited", "お茶の 授業だ！", "A tea class!"),
      R(9, "surprised", "葉っぱ ごと 飲むの！？", "You drink the whole leaf!?"),
      R(14, "curious", "中国から 始まったんだ", "It started in China!"),
      R(23, "surprised", "ねむく ならない お茶！", "Tea that keeps you awake!"),
      R(28.5, "happy", "宇治… おいしそう！", "Uji... sounds yummy!"),
      R(34, "surprised", "日かげで あまく なるの！？", "Shade makes it sweeter!?"),
      R(44, "happy", "みんな 同じって いいね", "Everyone equal, how nice"),
      R(49, "excited", "抹茶アイス 食べたい〜", "I want matcha ice cream~"),
      R(56, "worried", "足りなく なっちゃったの！？", "It's running short!?"),
      R(61.5, "proud", "全部 覚えた…かも！", "I remember it all... maybe!"),
    ],
    exam: [
      Q(
        N("抹茶（まっちゃ）って どんな お茶？", "What is matcha?"),
        [N("緑の 野菜の ジュース", "Green vegetable juice"), N("お茶の 葉っぱを 丸ごと 粉に した もの", "Whole tea leaves ground to powder"), N("葉っぱを にて、こした お茶", "Tea leaves boiled and strained out")],
        1,
        N("抹茶は 葉っぱを 丸ごと 粉に して、茶せんで 混ぜる。だから 葉っぱを 丸ごと 飲むんだ。", "Matcha is whole tea leaves ground to powder and whisked with a chasen, so you drink the whole leaf."),
      ),
      Q(
        N("1191年、中国から お茶の 種と 飲み方を 日本へ 持ち帰った おぼうさんは？", "In 1191, which monk brought tea seeds and the powdered-tea way from China to Japan?"),
        [N("栄西（えいさい）", "Eisai"), N("千利休（せんの りきゅう）", "Sen no Rikyu"), N("徳川 家康（とくがわ いえやす）", "Tokugawa Ieyasu")],
        0,
        N("栄西は 1211年に お茶と 健康の 本も 書いたよ。おぼうさんは ざぜんで ねむく ならないように 飲んだ。", "Eisai later wrote a book on tea and health (1211). Monks drank tea to stay awake for meditation."),
      ),
      Q(
        N("宇治（うじ）で つみとる 前に 茶畑に おおいを かけるのは なぜ？", "Why do Uji farmers cover the tea plants before picking?"),
        [N("鳥に 食べられない ように", "To hide the leaves from birds"), N("葉っぱが のびない ように", "To stop the leaves from growing"), N("葉っぱが あまく、緑に なる ように", "To make the leaves sweeter and greener")],
        2,
        N("日かげで 育った 葉っぱは あまく、こい 緑に なる。それが てん茶で、石うすで ひくと 抹茶に なるよ。", "Leaves grown in the shade turn sweeter and greener. That is tencha, and a stone mill grinds it into matcha."),
      ),
      Q(
        N("千利休（せんの りきゅう）が 大切に した「わび」の お茶の 部屋は？", "What was Sen no Rikyu's \"wabi\" tea room like?"),
        [N("金ぴかで にぎやかな 大広間", "A big, shiny, noisy hall"), N("小さく 静かで、お客が みんな 同じ", "Small and quiet, with every guest equal"), N("お金持ちほど いい 席に 座る 部屋", "A room where the richest guest sits best")],
        1,
        N("小さな 入り口から かがんで 入るので、だれでも おじぎを する。部屋の 中では みんな 同じ なんだ。", "Everyone bows to crawl through the tiny door, and inside, every guest is equal."),
      ),
      Q(
        N("2026年、抹茶が 足りなく なったのは なぜ？", "In 2026, why was there not enough matcha?"),
        [N("茶の木が みんな かれた から", "All the tea plants died"), N("日本が 抹茶を 作るのを やめた から", "Japan stopped making matcha"), N("世界中で ほしい 人が とても 増えた から", "So many people around the world want it")],
        2,
        N("2026年の 一番茶は よく できた。でも ほしい 人が もっと 多くて、宇治の てん茶は 京都の 市場で 最高の 値段に なったよ。", "The 2026 first harvest was good, but demand was even bigger, and the best Uji tencha sold at record prices in Kyoto."),
      ),
    ],
  },
  // The lesson of the scene "somewhere-field": the episode (public/shows/somewhere-field.js) asks where the field was,
  // the spot is on the map (public/map/spots.js), and this is why nobody can say.
  {
    id: "fuzzy-memory",
    title: N("きおくの ふしぎ", "The Puzzle of Memory"),
    summary: N("あの 原っぱは どこ？ きおくは 録画 じゃない。思い出す たびに 作り直す！", "Where was that field? A memory is no recording: you rebuild it every time!"),
    subject: N("心と 体", "Mind and body"),
    released: "2026-12-18",
    teacher: "pyramid",
    lesson: "fuzzy-memory",
    about: "why childhood memories are fuzzy, told through a big field that Yomogi Mochi and Rocket Mochi went to as second graders and cannot find again: a memory is not a recording but is rebuilt every time it is recalled; each rebuild can change it as other people's words and other memories mix in, so two people can both be sure and still differ; a place feels bigger in memory because the child's own small body was the ruler; only what you paid attention to is kept (Mochi only followed Rocket, so the way is gone); the hippocampus, which stores places and events, is still growing in childhood, and almost nothing from before age 3 or 4 lasts; memories with strong feelings last best, so where it was fades but that it was fun stays",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "きおくの 授業だ！", "A class about memory!"),
      R(6, "surprised", "録画 じゃないの！？", "It's NOT a recording!?"),
      R(10.5, "curious", "もう一度 組み立てる…", "Put together again..."),
      R(15, "surprised", "川が 増えた！", "A river turned up!"),
      R(19.5, "happy", "どっちも 自信 まんまん", "Both of them are SO sure"),
      R(24, "curious", "草、同じ 高さ だ", "The grass is the same height"),
      R(30, "worried", "道が 消えちゃった", "The road has gone"),
      R(35, "curious", "かいば… 海の 馬？", "Hippocampus... a sea horse?"),
      R(40, "happy", "楽しかった ことは 残る！", "The fun part stays!"),
      R(45, "proud", "ぼくの きおくは かんぺき…たぶん", "My memory is perfect... probably"),
    ],
    exam: [
      Q(
        N("きおくは どんな しくみ？", "How does a memory work?"),
        [N("ビデオの ように そのまま しまって ある", "It is stored unchanged, like a video"), N("思い出す たびに 組み立て直す", "It is put together again each time you recall it"), N("1回 思い出すと 消える", "It disappears once you recall it")],
        1,
        N("きおくは 録画 じゃない。思い出す たびに、頭の 中で もう一度 組み立てて いるよ。", "A memory is not a recording. Each time you remember, your mind puts it together again."),
      ),
      Q(
        N("もちと ロケットの きおくが ちがったのは なぜ？", "Why did Mochi's and Rocket's memories differ?"),
        [N("どちらかが うそを ついた から", "One of them was lying"), N("原っぱが 2つ あった から", "There were two fields"), N("作り直す うちに 少しずつ 変わった から", "They changed a little with every rebuild")],
        2,
        N("組み立てる たびに、人の 話や ほかの きおくが 混ざる。自信が あっても ちがう ことが あるよ。", "With every rebuild, other people's words and other memories mix in. You can be sure and still be wrong."),
      ),
      Q(
        N("小さい ころの 場所が 広く 思えるのは なぜ？", "Why does a place from when you were small seem so big?"),
        [N("自分の 体が 小さかった から", "Because your own body was small"), N("場所が あとで 縮んだ から", "Because the place shrank later"), N("昔は なんでも 大きかった から", "Because everything used to be bigger")],
        0,
        N("自分の 体を ものさしに するから、小さい ころに 見た 場所は 広く 覚えて いるよ。", "Your own body is your ruler, so a place you saw when you were small is remembered as big."),
      ),
      Q(
        N("場所や 出来事を 覚える、脳の 部分は？", "Which part of the brain stores places and events?"),
        [N("小脳（しょうのう）", "The cerebellum"), N("海馬（かいば）", "The hippocampus"), N("心臓（しんぞう）", "The heart")],
        1,
        N("海馬だよ。子どもの うちは まだ 育って いて、3〜4才 より 前の きおくは ほとんど 残らない。", "The hippocampus. In a child it is still growing, and almost nothing from before age 3 or 4 lasts."),
      ),
      Q(
        N("ずっと 忘れにくいのは どんな きおく？", "Which memories are the hardest to forget?"),
        [N("何も 感じなかった こと", "Things you felt nothing about"), N("ただ ついて 行った 道", "A road you only followed"), N("気持ちが 大きく 動いた こと", "Things that moved you strongly")],
        2,
        N("気持ちが 動いた ことは 残りやすい。どこかは 忘れても、楽しかった ことは 残るよ。", "What moves you is kept best. You may forget where it was, but that it was fun stays."),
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
    summary: N("ガタン ゴトン… ぐう。ゆっくりの ゆれは ゆりかご みたい。脳の 波が そろう！", "Clickety-clack... zzz. Slow rocking works like a cradle: your brain's waves fall in step!"),
    subject: N("心と 体", "Mind and body"),
    released: "2026-12-20",
    teacher: "dj",
    lesson: "train-sleep",
    about: "why a train makes you sleepy, taught by Disco Mochi (a DJ whose parties end at 20:00 so everyone sleeps enough) with Koala Mochi, its best sleeper, as the example and Cuckoo Mochi on the stopwatch (on the day the two went to watch trains it was Cuckoo who fell asleep before the doors closed): the train's clickety-clack (gatan-goton) is the wheels crossing the small gap at the joint between two rails, an even beat because standard rails are all one length (25 m in Japan); slow rocking helps people fall asleep: in a Swiss experiment twelve adults napped on a bed that swung over and back once every 4 seconds, and all of them fell asleep sooner than on the same bed kept still; the sleeping brain's slow waves fall in step with the rocking and sleep gets deeper; the sway is felt by the balance organs deep in the inner ear, which a study with mice showed are needed for rocking to help; and a university in Tokyo that counted sleeping passengers found the trains with the most sleepers were the ones that swayed slowly and gently, so a train may work like one big cradle",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "電車の 授業だ！", "A class about trains!"),
      R(6.5, "curious", "つなぎ目の 音 だったんだ", "So it was the joints all along"),
      R(10, "happy", "ガタン ゴトン、好きな 音", "Clickety-clack. I love that sound"),
      R(15, "curious", "ゆれる ベッド… ぼくも 乗りたい", "A rocking bed... I want a go"),
      R(19.5, "surprised", "12人 みんな！？", "All twelve of them!?"),
      R(25, "curious", "ぼくの 脳も ゆれるのかな", "Does my brain sway along too?"),
      R(32, "surprised", "耳の おくで 感じるの！？", "I feel it deep in my EARS!?"),
      R(38.5, "happy", "コアラもち、もう ねてる", "Koala Mochi is asleep already"),
      R(42, "sleepy", "ぼくも ねむく なって きた…", "Now I'm getting sleepy too..."),
      R(47.5, "proud", "今夜は 早く ねるぞ", "Tonight I'm going to bed early"),
    ],
    exam: [
      Q(
        N("電車の「ガタン ゴトン」は 何の 音？", "What makes a train's clickety-clack?"),
        [N("車輪が レールの つなぎ目を こえる 音", "The wheels crossing the joints between rails"), N("運転士さんが たたく たいこ", "A drum the driver beats"), N("駅の かねの 音", "A bell at the station")],
        0,
        N("レールと レールの つなぎ目には 小さな すきまが あって、車輪が こえる たびに 音が するよ。", "There is a small gap where two rails meet, and the wheels click each time they cross it."),
      ),
      Q(
        N("スイスの 実験で、ベッドを ゆっくり ゆらすと どう なった？", "In the Swiss experiment, what happened when the bed rocked slowly?"),
        [N("だれも ねむれなく なった", "Nobody could sleep"), N("みんな 早く ねむった", "Everyone fell asleep sooner"), N("何も 変わらなかった", "Nothing changed")],
        1,
        N("4秒で 1往復 ゆれる ベッドで 昼ねを したら、大人 12人 みんなが 早く ねむったよ。", "Napping on a bed that swung once every 4 seconds, all 12 grown-ups fell asleep sooner."),
      ),
      Q(
        N("ゆられて ねむる とき、脳の 波は どう なる？", "When you are rocked to sleep, what do your brain's waves do?"),
        [N("消えて しまう", "They disappear"), N("細かく ばらばらに なる", "They break into tiny jitters"), N("ゆれに そろって ぐっすり ねむれる", "They fall in step with the rocking, and sleep gets deeper")],
        2,
        N("ねむりの ゆっくりした 波が ゆれに そろって、深い ねむりが 増えたよ。", "The slow waves of sleep fell in step with the rocking, and there was more deep sleep."),
      ),
      Q(
        N("体の どこで ゆれを 感じる？", "Which part of your body feels the rocking?"),
        [N("耳（みみ）の おく", "Deep inside the ears"), N("鼻の 先", "The tip of the nose"), N("かみの 毛", "The hair")],
        0,
        N("耳の おくに 動きを 感じる ところが あるよ。そこが 働かない マウスは、ゆらしても ねむりが 変わらなかった。", "Deep in the ear is a part that feels movement. Mice in which it does not work slept no differently when rocked."),
      ),
      Q(
        N("東京（とうきょう）の 大学が 調べたら、ねて いる 人が 多かったのは どんな 電車？", "A university in Tokyo checked: which trains had the most sleeping passengers?"),
        [N("ガタガタ 速く ゆれる 電車", "Trains that shook fast"), N("一番 新しい 電車", "The newest trains"), N("ゆっくり なめらかに ゆれる 電車", "Trains that swayed slowly and smoothly")],
        2,
        N("ねて いる 人の 割合が 大きい 電車は、ゆれが ゆっくりで なめらか だったよ。", "The trains with the biggest share of sleeping passengers swayed slowly and smoothly."),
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
    summary: N("点が 3つで もう 顔。つくもがみ、はりくよう、ゆるキャラ。まんじゅうと 目が 合った！", "Three dots and it is a face. Tool spirits, thanked needles, town mascots. The manju looked back!"),
    subject: N("日本の 文化", "Japanese culture"),
    released: "2026-12-21",
    teacher: "fox",
    lesson: "faces-everywhere",
    about: "why everything in Japan seems to get a face, taught by Fox Mochi at the shrine where it writes the fortune slips (the question comes from the day Donut Mochi could not eat a souvenir manju because it looked back): the brain is quick to find faces, three dots are enough, and babies only two days old already turn towards face-like shapes; tsukumogami is an old story, found in picture scrolls about 500 years old, that a tool used for 100 years gains a spirit, which is a reason to look after your things; hari-kuyo is a custom of thanking broken sewing needles by laying them to rest in soft tofu or konnyaku, on 8 February or 8 December; the Choju-giga are scrolls over 800 years old, a national treasure handed down at a temple in Kyoto, in which rabbits and frogs wrestle like people; and yuru-kyara ('yurui', easy-going, plus 'character') are the mascots that towns all over Japan have so that people get to know them. Fox ends on: give a thing a face and you want to look after it",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "キツネもちの 授業だ！", "Fox Mochi's class!"),
      R(7, "surprised", "ほんとだ、顔に 見える！", "It's true, I see a face!"),
      R(10, "curious", "コンセントも こっち 見てる", "The socket is looking at me too"),
      R(14.5, "surprised", "かさが 目を 開けた！？", "The umbrella opened its eyes!?"),
      R(17, "curious", "ぼくの おもちゃも 100年 使おう", "I'll use my toys for 100 years too"),
      R(22, "happy", "はりさん、おつかれさま", "Well done, needles. Rest now"),
      R(29, "excited", "かえる、強い！", "The frog is strong!"),
      R(35, "happy", "コーンさん、かわいい", "Coney is cute"),
      R(38, "curious", "ぼくも 食べられない かも…", "I might not be able to eat it either..."),
      R(43.5, "proud", "なんでも 大事に するぞ", "I'm going to look after everything"),
    ],
    exam: [
      Q(
        N("点が 3つ 並ぶと、脳は 何を 見つけやすい？", "When three dots sit together, what is your brain quick to see?"),
        [N("数字", "A number"), N("顔", "A face"), N("地図", "A map")],
        1,
        N("脳は 顔を 見つけるのが 得意。生まれて 2日の 赤ちゃんも 顔っぽい 形の ほうを 見るよ。", "The brain is quick to find faces. Even babies two days old turn towards face-like shapes."),
      ),
      Q(
        N("「つくもがみ」は どんな おはなし？", "What kind of story is tsukumogami?"),
        [
          N("100年 使った 道具に 心が 宿る おはなし", "A tool used for 100 years gains a spirit"),
          N("100回 洗った 道具が 光る おはなし", "A tool washed 100 times starts to shine"),
          N("100こ 集めた 道具が 売れる おはなし", "A hundred tools collected sell for a lot"),
        ],
        0,
        N("長く 使った 道具は おばけに なる、という 昔の おはなし。500年ほど 前の 絵巻に あるよ。", "An old tale says a long-used tool turns into a spirit. It is in picture scrolls about 500 years old."),
      ),
      Q(
        N("「はりくよう」では、折れた 針を 何に さす？", "At hari-kuyo, what are broken needles put into?"),
        [N("かたい 石", "A hard stone"), N("熱い おもち", "A hot rice cake"), N("やわらかい とうふや こんにゃく", "Soft tofu or konnyaku")],
        2,
        N("かたい 布を ぬって きた 針を、最後は やわらかい ところで 休ませて「ありがとう」を 言うよ。", "After sewing through tough cloth, the needles rest somewhere soft at last, and are thanked."),
      ),
      Q(
        N("「鳥獣戯画（ちょうじゅうぎが）」に かかれて いるのは？", "What is drawn in the Choju-giga scrolls?"),
        [N("人の まねを する うさぎや かえる", "Rabbits and frogs acting like people"), N("空を 飛ぶ 電車", "Trains flying in the sky"), N("海の 底の お城", "A castle under the sea")],
        0,
        N("800年 以上 前の 絵巻物。うさぎと かえるが すもうを とるよ。日本の 国宝。", "The scrolls are over 800 years old. A rabbit and a frog wrestle in them. They are a national treasure."),
      ),
      Q(
        N("「ゆるキャラ」は 何の ために いる？", "What are yuru-kyara for?"),
        [N("テストの 点を つける ため", "To mark exams"), N("町や 地域を 知って もらう ため", "To help people get to know a town or region"), N("雨を 降らせる ため", "To make it rain")],
        1,
        N("「ゆるい」と「キャラクター」で ゆるキャラ。町を 知って もらう ために 日本中に いるよ。", "\"Yurui\" (easy-going) plus \"character\". Towns all over Japan have one so people get to know them."),
      ),
    ],
  },
  // Every fact below was checked before it was written: the Exploratorium and BBC Science Focus on yeast and gluten;
  // Yale's teachers' unit and BCcampus "Understanding Ingredients" on baking powder and beaten egg; Wikipedia "Quick
  // bread" (a North American name); the dictionaries on pan/pão; the Government of Japan's "Highlighting Japan"
  // (August 2025), nippon.com and Japan Travel on anpan (1874) and curry bread (1927). Where the name of melon bread
  // comes from is not settled, so the lesson says "is said to". No date is given for noodle bread: none was found.
  {
    id: "bread-or-cake",
    title: N("パンって、そもそも 何？", "What Is Bread, Anyway?"),
    summary: N("ケーキとの ちがいは「ふくらみ方」。あんパンや カレーパンが 生まれた 話も。", "The difference from cake is how it rises. Plus: how bean buns and curry bread were born."),
    subject: N("食べ物の 科学と 歴史", "Food: science and history"),
    released: "2026-12-22",
    teacher: "chef",
    lesson: "bread-or-cake",
    about: "what bread is and how it is not a cake, taught by Chef Mochi, whose restaurant serves only toast in 14 steps (the question comes from the day Croissant Mochi was told in an American supermarket that banana bread is bread, and then met noodle bread in Japan): bread rises because yeast, a living thing too small to see, lets out gas and the stretchy dough keeps it in; cake rises on beaten egg or baking powder, and so does banana bread, which in America is called a 'quick bread' because there is no waiting; the Japanese word for bread, pan, came from Portuguese about 500 years ago and is a different word from the English one; anpan, bread with sweet bean paste inside, was born in 1874 and is said to be the start of Japan's breads with a filling baked in; curry bread went on sale in Tokyo in 1927, and melon bread is said to be named for how it looks, with no melon in it. Chef ends by finishing its toast: that was step 14",
    passAt: 4,
    reactions: [
      R(1.5, "excited", "コックもちの 授業だ！", "Chef Mochi's class!"),
      R(6.5, "curious", "小さい 子が いっぱい いる", "There are lots of little ones in there"),
      R(8.6, "surprised", "ふくらんで きた！ ぼくみたい！", "It's puffing up! Like me!"),
      R(14, "surprised", "バナナブレッド、そっちなの！？", "Banana bread goes over THERE!?"),
      R(20.4, "excited", "パンが 船で 来た！", "Bread came by ship!"),
      R(26.6, "happy", "あんこ！ 仲間の においが する", "Bean paste! It smells like family"),
      R(33, "curious", "メロン、どこ… どこ…", "Where's the melon... where..."),
      R(38, "proud", "14番目の 工程、見たぞ", "I saw step 14"),
    ],
    exam: [
      Q(
        N("パンの 生地を ふくらませる、小さな 生き物は？", "What tiny living thing makes bread dough rise?"),
        [N("イースト", "Yeast"), N("アリ", "Ants"), N("プランクトン", "Plankton")],
        0,
        N("イーストが 出す ガスを、のびる 生地が とじこめて ふくらむよ。", "Yeast lets out gas, and the stretchy dough keeps it in."),
      ),
      Q(
        N("アメリカの「クイック ブレッド」は、なぜ「クイック（早い）」？", "Why is America's \"quick bread\" quick?"),
        [N("走りながら 食べるから", "You eat it while running"), N("トースターが 速いから", "The toaster is fast"), N("ふくらし粉なので、ふくらむのを 待たなくて いいから", "Baking powder means no waiting for it to rise")],
        2,
        N("バナナブレッドも その なかま。ふくらみ方は ケーキと 同じ だよ。", "Banana bread is one of them. It rises the way a cake does."),
      ),
      Q(
        N("日本語の「パン」は、どこの 国の 言葉から 来た？", "Which language did the Japanese word \"pan\" come from?"),
        [N("英語", "English"), N("ポルトガル語", "Portuguese"), N("中国語", "Chinese")],
        1,
        N("500年ほど 前、船で 来た ポルトガルの 人が 伝えたよ。", "Portuguese ships brought it to Japan about 500 years ago."),
      ),
      Q(
        N("1874年に 生まれた、中に あまい ものが 入った パンは？", "Which bread with something sweet inside was born in 1874?"),
        [N("メロンパン", "Melon bread"), N("あんパン", "Anpan"), N("食パン", "A plain loaf")],
        1,
        N("中に 具を 入れて 焼く 日本の パンの 始まりと いわれて いるよ。", "It is said to have started Japan's breads with a filling baked inside."),
      ),
      Q(
        N("メロンパンの 名前は、何から ついたと いわれて いる？", "What is melon bread said to be named after?"),
        [N("見た目", "How it looks"), N("ねだん", "What it costs"), N("作った 人の 名前", "The name of its maker")],
        0,
        N("メロンに 見えるから、と いわれて いるよ。ほかの 説も ある。メロンは 入って いない ことが 多い。", "Because it looks like a melon, they say, though there are other stories. Most have no melon in them."),
      ),
    ],
  },
  // "Why is being scared fun?" belongs to the scene of the horror sound novel everybody is talking about: the episode
  // "horror-live" (public/shows/horror-live.js), the game しわよせ (public/games/shiwayose.js), the map spot `amari`,
  // three tie-in badges (polite-refuser, real-one-checker, toilet-escort) and four posts on もちグラム.
  // Every fact below was checked before it was written: Harvard Health ("Understanding the stress response", and its
  // page for young people "Fight, Flight, or Freeze") for the alarm, adrenaline, heart and breath; Andersen et al. 2020
  // (Psychological Science, "Playing With Fear") for the 110 visitors in Denmark and the upside-down U; Kerr et al. 2019
  // (Emotion), as told by the Greater Good Science Center and the BPS Research Digest, for the 262 visitors in America
  // (about half felt better, 33% the same, 17% worse) and for safety and control.
  {
    id: "why-scary-fun",
    title: N("こわいのに 楽しい わけ", "Why Being Scared Is Fun"),
    summary: N("ドキドキは 体の 警報（けいほう）。でも 安全だと 分かると、ワクワクに 変わる！", "A pounding heart is your body's alarm. But once you know you're safe, it can turn into fun!"),
    subject: N("心と 体", "Mind and body"),
    released: "2026-12-24",
    teacher: "astronaut",
    lesson: "why-scary-fun",
    about: "why people enjoy being scared, taught by Moonlight Mochi (afraid of heights, and works on the moon) with Penguin Mochi as the pupil who says it is not frightened: when something is scary the brain sounds an alarm, adrenaline makes the heart pound and the breath quicken, and the body is ready to run; it can be fun when you know you are safe, chose it yourself and can stop at any time, as with a story; at a haunted house in Denmark 110 visitors wore heart monitors, and the most fun came with a medium amount of fear, while too little or too much was less fun (an upside-down U); at a haunted house in America 262 visitors were asked, and about half felt better afterwards than before they went in, a third felt the same and 17% felt worse; so when something is too scary it is fine to stop",
    passAt: 4,
    reactions: [
      R(1.5, "curious", "こわいのに 楽しい…？", "Scary, but fun...?"),
      R(6.8, "surprised", "わっ！ びっくり した！", "Eek! That made me jump!"),
      R(10, "worried", "ぼくの 胸も ドキドキ", "My heart is pounding too"),
      R(14.6, "happy", "なんだ、テレビ だった", "Oh, it was on a screen"),
      R(18, "happy", "やめられるなら 安心", "If I can stop, I feel safe"),
      R(24, "curious", "逆さまの 山 みたい", "It makes a hill"),
      R(28, "excited", "中くらいが いい！", "Medium scary, please!"),
      R(33.6, "curious", "すっきり する 人も いる", "Some people feel better"),
      R(40, "proud", "こわすぎたら やめる！", "Too scary? I'll stop!"),
    ],
    exam: [
      Q(
        N("こわい とき、心臓（しんぞう）が ドキドキ するのは なぜ？", "Why does your heart pound when you are scared?"),
        [N("おなかが すいたから", "Because you are hungry"), N("すぐ 走れる ように、体が 準備を するから", "Because your body gets ready to run"), N("ねむく なったから", "Because you are sleepy")],
        1,
        N("脳が 警報を 出すと、心臓と 息が 速く なって、すぐ 動ける 体に なるよ。", "When the brain sounds its alarm, heart and breath speed up, and your body is ready to move."),
      ),
      Q(
        N("こわい お話を 楽しめるのは、どんな とき？", "When can a scary story be fun?"),
        [N("安全だと 分かって いる とき", "When you know you are safe"), N("むりに 見せられた とき", "When you are made to watch it"), N("本当に 危ない とき", "When you are in real danger")],
        0,
        N("自分で えらんで、いつでも やめられる。そう 分かって いるのが 大事だよ。", "You chose it, and you can stop any time. Knowing that is what matters."),
      ),
      Q(
        N("デンマークの お化けやしきで 調べたら、一番 楽しかったのは？", "At the haunted house in Denmark, when was it the most fun?"),
        [N("全然 こわく ない とき", "When it was not scary at all"), N("ものすごく こわい とき", "When it was terribly scary"), N("こわさが 中くらいの とき", "When it was medium scary")],
        2,
        N("110人を 調べると、弱すぎても 強すぎても 楽しさは へったよ。", "Among 110 visitors, the fun went down when it was too mild and when it was too scary."),
      ),
      Q(
        N("アメリカの お化けやしきを 出た 後、入る 前より いい 気分に なった 人は？", "In America, how many felt better after the haunted house than before?"),
        [N("約 半分", "About half"), N("全員", "Everyone"), N("だれも いない", "Nobody")],
        0,
        N("262人の うち 約 半分。同じ 人も、いやな 気分に なった 人も いたよ。感じ方は 人それぞれ。", "About half of 262. Some felt the same and some felt worse. Everybody is different."),
      ),
      Q(
        N("見て いて こわすぎたら、どう する？", "What should you do if it gets too scary?"),
        [N("最後まで がまん する", "Put up with it to the end"), N("目を 開けた まま 息を 止める", "Hold your breath with your eyes open"), N("やめて いい", "It's fine to stop")],
        2,
        N("やめるのも、自分で えらべる こと。楽しく ない こわさは、がまん しなくて いいよ。", "Stopping is yours to choose as well. You never have to put up with a scare that isn't fun."),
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
