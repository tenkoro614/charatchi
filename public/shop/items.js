// おかいもの: what the shop sells. Words only, no drawing, so the server reads this file too (to take an order,
// to put a delivery on the calendar and to tell the pet what arrived) and the tests check it. One catalogue for
// everyone: an item exists only because a release put it here (docs/shop-spec.md §3). Nothing the pet does adds one.
// Per item:
//   id         kebab-case, never reused
//   category   snack | toy | wear | decor | book (CATEGORIES, in the order the shop shows them)
//   name       as the shop shows it
//   blurb      one or two sentences: what it is
//   price      in はなまる, 1…8 (a snack costs 1 or 2)
//   days       how long the delivery takes: 1, 2 or 3 days (a snack 1, a big thing 3)
//   released   the day it came out: it wears NEW for a few days (public/news.js)
//   until      null, or the last day a seasonal item is in the shop (owned ones stay)
//   once       true: can be owned once. false only for snacks, which can be ordered again
//   icon       the drawing: public/assets/<icon>.svg (the box it arrives in is public/assets/shop/box.svg)
//   feel       two or three stock lines: how the pet feels about the thing, in the first person, like its diary
//   reviews    two or three, by members of the cast, each at most once per item and written in character.
//              ALWAYS READ public/cast.js BEFORE WRITING ONE: Rocket cannot wait for the delivery, Owl reads the
//              small print, Sushi asks the price, for Donut it is an emergency
//   snack      only for snacks: { fullness } is what it adds to おなか, once, when it is eaten
//   place      everything but a snack: where it stands in the room: bedside | shelf | wall | floor (§8)
// Japanese is for young children: kana, with spaces between words. No emoji, no real brands.

const N = (ja, en) => ({ ja, en });
const V = (by, stars, ja, en) => ({ by, stars, ja, en });

const RELEASED = "2026-12-12";

export const CATEGORIES = Object.freeze(["snack", "toy", "wear", "decor", "book"]);

export const ITEMS = Object.freeze([
  // ------------------------------------------------------------------ snack: eaten at once
  {
    id: "rice-ball",
    category: "snack",
    name: N("おにぎり", "Rice Ball"),
    blurb: N("ふっくら にぎった しろい おにぎり。のりが ぱりっと しているよ。", "A soft white rice ball with a crisp piece of seaweed."),
    price: 1,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/rice-ball",
    feel: [
      N("ひとくち たべたら ほっと したよ。", "One bite and I felt all warm and safe."),
      N("おにぎりを もつと えんそく みたいで わくわく する。", "Holding a rice ball feels like a picnic. So exciting."),
      N("のりの ぱりっが うれしくて にこにこ しちゃった。", "The crunch of the seaweed made me grin."),
    ],
    reviews: [
      V("mochi", 5, "しろくて ふつう。ふつうが いちばん むずかしい。そんけい します。", "White and plain. Being normal is the hardest thing. Respect."),
      V("ramen", 4, "しゃしんより さきに くえ。さめても うまいのは ずるいぞ。", "Eat first, photos later. Still good when it's cold, which is not fair."),
      V("rocket", 2, "とどくまで 1にち。たべるのは 3びょう。はいたつも 3びょうに して ほしい！", "One day to arrive. Three seconds to eat. Make the delivery three seconds too!"),
    ],
    snack: { fullness: 25 },
  },
  {
    id: "pudding",
    category: "snack",
    name: N("ぷるぷる プリン", "Wobbly Pudding"),
    blurb: N("カラメルと さくらんぼが のった プリン。おさらの うえで ぷるぷる ゆれるよ。", "A pudding with caramel and a cherry on top. It wobbles on its plate."),
    price: 2,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/pudding",
    feel: [
      N("ぷるぷる ゆれるのを みてたら わらっちゃった。", "I watched it wobble and couldn't stop giggling."),
      N("さくらんぼは さいごまで とって おきたい きもち。", "I want to save the cherry for the very end."),
      N("あまくて しあわせ。もう ゆめ みたい。", "So sweet, so happy. It feels like a dream."),
    ],
    reviews: [
      V("donut", 5, "きんきゅう じたい です！ ぷるぷるが とまりません！ …とまりました。おいしかった です。", "This is an emergency! It won't stop wobbling! ...It stopped. It was delicious."),
      V("chef", 3, "スプーン ひとつで たべられる。こうていが 1つ しか ない。…くやしいが うまい！", "You eat it with one spoon. That is only one step. ...Annoyingly, it is good!"),
      V("gelato", 4, "とけない デザート… うらやましい〜", "A dessert that doesn't melt... I'm so jealous..."),
    ],
    snack: { fullness: 20 },
  },
  {
    id: "strawberry-daifuku",
    category: "snack",
    name: N("いちご だいふく", "Strawberry Daifuku"),
    blurb: N("やわらかい おもちの なかに いちごが まるごと ひとつ。", "A soft rice cake with one whole strawberry hiding inside."),
    price: 2,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/strawberry-daifuku",
    feel: [
      N("なかから いちごが でて きて びっくり！ うれしい びっくり。", "A strawberry popped out from inside! A happy surprise."),
      N("もちもちで ほっぺが おちそう。", "So soft and chewy, I thought my cheeks would fall off."),
      N("あまずっぱくて むねが きゅんと した。", "Sweet and a little sour. My heart went squeeze."),
    ],
    reviews: [
      V("sushi", 4, "ねだんを きいたら「はなまる 2こ」。じか では ないの ですね。おあじは じょうひん です。", "I asked the price. 'Two hanamaru.' Not market price, then. The taste is refined."),
      V("mochi", 5, "もちの なかに ひみつが あった。やっぱり つきも とおくの もち かも しれない。", "There was a secret inside the mochi. So the moon may be a far-away mochi after all."),
      V("sakura", 4, "はるの いろ ね。ひとくちで きえたの。はかない わ〜。（また たのむ）", "The colour of spring. Gone in one bite. How fleeting. (Ordering again.)"),
    ],
    snack: { fullness: 25 },
  },
  {
    id: "cookie",
    category: "snack",
    name: N("さくさく クッキー", "Crunchy Cookie"),
    blurb: N("チョコの つぶが はいった おおきな クッキー。", "A big cookie dotted with chocolate chips."),
    price: 1,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/cookie",
    feel: [
      N("さくっと いう おとが すき。もう いっかい ききたい。", "I love the crunch sound. I want to hear it again."),
      N("チョコを みつける たびに やった！って おもう。", "Every time I find a chocolate chip I think, yes!"),
    ],
    reviews: [
      V("carnival", 4, "じけんの におい…いや、クッキーの におい！ きえた クッキーの はんにんは わたし でした。", "I smell a case... no, a cookie! The culprit behind the missing cookie was me."),
      V("pinata", 4, "たべる とき ぱきっと われた。きもちは よく わかる。", "It snapped when I bit it. I know exactly how it feels."),
      V("koala", 5, "たべながら ねた。おきたら なかった。たぶん おいしかった。あと 5ふん…", "I fell asleep eating it. When I woke up it was gone. Probably delicious. Five more minutes..."),
    ],
    snack: { fullness: 15 },
  },
  {
    id: "melon-slice",
    category: "snack",
    name: N("メロン ひときれ", "Slice of Melon"),
    blurb: N("よく ひえた みずみずしい メロンを ひときれ。", "One cool, juicy slice of melon."),
    price: 2,
    days: 1,
    released: RELEASED,
    until: null,
    once: false,
    icon: "shop/melon-slice",
    feel: [
      N("つめたくて あまくて なつやすみの きぶん。", "Cold and sweet. It feels like the summer holidays."),
      N("じゅわっと して おもわず めを つぶっちゃった。", "So juicy that I shut my eyes without meaning to."),
      N("ひときれ だけ だから だいじに たべたく なる。", "It's only one slice, so I want to eat it slowly."),
    ],
    reviews: [
      V("pizza", 5, "マンマ・ミーア！ ひるごはんの さいごに ぴったり。たべおわるまで 12びょう。きろく です！", "Mamma mia! The perfect end to lunch. Finished in 12 seconds. A record!"),
      V("penguin", 4, "ひやして、せいそうで いただきました。さかな では ありませんが、みとめます。", "Served cold, and eaten in formal dress. It is not fish, but I approve."),
      V("snowman", 4, "なつの あじが する！ なつに あおうね！（あえない）", "It tastes of summer! See you in summer! (It won't.)"),
    ],
    snack: { fullness: 20 },
  },

  // ------------------------------------------------------------------ toy
  {
    id: "star-net",
    category: "toy",
    name: N("ほしの あみ", "Star Net"),
    blurb: N("ながれぼしを つかまえる ための あみ。まだ だれも つかまえた ことは ないよ。", "A net for catching shooting stars. Nobody has caught one yet."),
    price: 3,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/star-net",
    feel: [
      N("これが あれば ほしに てが とどきそうで どきどき する。", "With this I might reach a star. My heart is thumping."),
      N("つかまえられなくても そらを みあげるのが たのしい。", "Even if I catch nothing, looking up at the sky is fun."),
      N("いつか ほしを つかまえて きみに みせたいな。", "One day I want to catch a star and show it to you."),
    ],
    reviews: [
      V("rocket", 1, "とどくまで 2か！ 2かも まてない！ …あみは いい。ほしは まだ とれない。", "Two days to arrive! I can't wait two days! ...The net is fine. No stars yet."),
      V("wizard", 5, "つかまえたら なまえを つける。「ビスケット 3ごう」。つかまえる じゅもんは…えーと…あした！", "When I catch one I'll name it Biscuit III. The catching spell is... um... tomorrow!"),
      V("astronaut", 4, "つきから ちいさな あみが みえたよ。てを ふった。こっちは たかくて こわい。", "I saw a tiny net from the moon. I waved. It is high up here, and scary."),
    ],
    place: "floor",
  },
  {
    id: "beach-ball",
    category: "toy",
    name: N("ビーチ ボール", "Beach Ball"),
    blurb: N("ぽーんと はずむ 3しょくの ボール。かるくて ふわふわ。", "A bouncy ball in three colours. Light as air."),
    price: 2,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/beach-ball",
    feel: [
      N("ぽーんと とぶと ぼくの きもちも ぽーんと とぶ。", "When it goes boing, my heart goes boing too."),
      N("いっしょに あそぶと もっと たのしいよ。", "It's even more fun when we play together."),
      N("うみに いった みたいで うきうき する。", "I feel bubbly, as if I'd gone to the sea."),
    ],
    reviews: [
      V("snowman", 5, "なつやすみの ために かったよ。ことしも えんき。へやで ぽんぽん してる。", "I bought it for my summer holiday. Postponed again this year. I bounce it indoors."),
      V("hedgehog", 3, "やさしく さわった つもり。…ぷしゅー。ごめんね。ボールは わるくないよ。", "I thought I touched it gently. ...Pssss. Sorry. It wasn't the ball's fault."),
      V("gelato", 4, "すなはまで あそんだ〜 とけた〜 でも たのしい〜", "I played with it on the beach... I melted... but it was fun..."),
    ],
    place: "floor",
  },
  {
    id: "kite",
    category: "toy",
    name: N("そらとぶ たこ", "Sky Kite"),
    blurb: N("かぜに のって そらへ あがる ひしがたの たこ。しっぽ つき。", "A diamond kite that rides the wind up into the sky. Comes with a tail."),
    price: 3,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/kite",
    feel: [
      N("たこが あがると ぼくも とんでる きぶん。", "When the kite goes up, I feel as if I'm flying too."),
      N("ひもが ぴんと すると むねが どきどき する。", "When the string pulls tight, my heart beats fast."),
      N("かぜの ひが まちどおしいな。", "I can't wait for a windy day."),
    ],
    reviews: [
      V("balloon", 5, "かぜに きいて。…「いいよ」って。そらで となりを とんだよ。", "Ask the wind. ...It said yes. We flew side by side."),
      V("windmill", 3, "かぜの ある ひは ほし 5つ。ない ひは ほし 1つ。あいだを とって 3つ。かぜむき しだい だね。", "Five stars on a windy day. One star on a still day. So, three. Depends which way the wind blows."),
      V("rocket", 2, "ひもを もったら 3びょうで あがった。こっちは 2ねん まってるのに。くやしい！", "It went up in three seconds. I have been waiting two years. Not fair!"),
    ],
    place: "wall",
  },
  {
    id: "spinning-top",
    category: "toy",
    name: N("くるくる こま", "Spinning Top"),
    blurb: N("ひねると くるくる まわる こま。いろが まざって みえるよ。", "Give it a twist and it spins and spins. The colours blur together."),
    price: 2,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/spinning-top",
    feel: [
      N("じっと みてたら ぼくまで めが まわった。えへへ。", "I stared at it until I got dizzy too. Hee hee."),
      N("ながく まわると やった！って うれしく なる。", "When it spins for a long time I feel so proud."),
      N("とまりそうに なると がんばれって おうえん しちゃう。", "When it starts to wobble, I cheer for it."),
    ],
    reviews: [
      V("flamingo", 5, "いっぽん あしで たつ。すばらしい しせい。でも わたしの きろくは 9じかん です。", "It stands on one leg. Wonderful posture. My own record, however, is nine hours."),
      V("dj", 4, "まわる ものは みんな ともだち。8じに なったら とめて ねよう。", "Anything that spins is a friend of mine. At eight o'clock, stop it and go to bed."),
      V("takoyaki", 4, "ころころ まわるの だいすき！ いっしょに ころがったら めが まわった！", "I love things that roll and spin! I rolled along with it and got dizzy!"),
    ],
    place: "floor",
  },
  {
    id: "blocks",
    category: "toy",
    name: N("つみき", "Building Blocks"),
    blurb: N("しかくと さんかくの つみき。つんで、くずして、また つめるよ。", "Square and triangle blocks. Stack them, knock them down, stack them again."),
    price: 4,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/blocks",
    feel: [
      N("たかく つめると えっへん って なる。", "When I stack them high I feel so proud."),
      N("くずれても だいじょうぶ。また つむのが たのしいから。", "It's all right if they fall. Stacking again is the fun part."),
      N("おしろを つくって きみを しょうたい したい。", "I want to build a castle and invite you."),
    ],
    reviews: [
      V("pyramid", 4, "さんかくに つむと よい。わしが わかい ころはな… 4500ねん まえに おなじ ことを した。", "Stack them in a triangle. Now, when I was young... I did the same, 4,500 years ago."),
      V("painter", 5, "いろが ぜんぶ ちがう！ えらべないから ぜんぶ つんじゃえ！", "Every one is a different colour! I can't choose, so let's just stack all of them!"),
      V("mochi", 3, "つみかたが 3つ いじょう あって えらべない。せつめいしょは さいごまで よんだ。", "There are more than two ways to stack them, so I cannot choose. I did read the manual to the end."),
    ],
    place: "floor",
  },
  {
    id: "music-box",
    category: "toy",
    name: N("オルゴール", "Music Box"),
    blurb: N("ハンドルを まわすと やさしい おとが ながれる ちいさな はこ。", "A little box that plays a gentle tune when you turn the handle."),
    price: 5,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/music-box",
    feel: [
      N("この おとを きくと こころが ふんわり する。", "When I hear this tune my heart goes soft and fluffy."),
      N("ねる まえに きくと いい ゆめが みられそう。", "If I listen before bed, I think I'll have good dreams."),
      N("なんだか なつかしくて ちょっと なきそうに なった。", "It felt like an old memory, and I nearly cried a little."),
    ],
    reviews: [
      V("panda", 5, "……（うなずく）……（なみだ）", "... (nods) ... (a tear)"),
      V("whale", 4, "ちいさい おとで いい きょく。いっしょに うたったよ。みんなには らいしゅう きこえる。", "A lovely tune, and so quiet. I sang along. Everyone will hear it next week."),
      V("dj", 4, "こもりうた リミックスに ぴったり。つぎの きょくで ねよう。", "Perfect for my lullaby remix. After the next song, bedtime."),
    ],
    place: "bedside",
  },

  // ------------------------------------------------------------------ wear
  {
    id: "woolly-hat",
    category: "wear",
    name: N("けいとの ぼうし", "Woolly Hat"),
    blurb: N("ぽんぽんが ついた あたたかい けいとの ぼうし。", "A warm knitted hat with a pompom on top."),
    price: 3,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/woolly-hat",
    feel: [
      N("かぶると あたまが ぽかぽか。こころも ぽかぽか。", "My head feels toasty in it. So does my heart."),
      N("ぽんぽんが ゆれると なんだか うれしい。", "When the pompom wiggles, I feel happy somehow."),
      N("さむい ひが たのしみに なったよ。", "Now I look forward to cold days."),
    ],
    reviews: [
      V("koala", 5, "かぶったら ねむく なった。かぶらなくても ねむい。", "I put it on and got sleepy. I am also sleepy without it."),
      V("chef", 4, "しろく ない。たかく ない。…だが ふわふわ だ。ごうかく！", "It is not white. It is not tall. ...But it is fluffy. It passes!"),
      V("wizard", 3, "とんがって いない。でも ねる ときに ちょうど いい。", "It is not pointy. But it is just right for sleeping in."),
    ],
    place: "shelf",
  },
  {
    id: "red-scarf",
    category: "wear",
    name: N("あかい マフラー", "Red Scarf"),
    blurb: N("くるっと まける あかい マフラー。しろい しまが 2ほん。", "A red scarf to wrap around you, with two white stripes."),
    price: 3,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/red-scarf",
    feel: [
      N("まくと ぎゅっと されてる みたいで あんしん する。", "Wearing it feels like a hug. I feel safe."),
      N("あかい いろで げんきが でるよ。", "The red makes me feel full of energy."),
      N("かぜが ふいても へっちゃらな きぶん。", "Even if the wind blows, I feel brave."),
    ],
    reviews: [
      V("snowman", 5, "マフラーは だいすき！ あたたかすぎない ところが いい。これを まいて なつに あおうね！（あえない）", "I love scarves! Best of all, it is not too warm. I'll wear it when I see you in summer! (It won't.)"),
      V("penguin", 3, "せいそうには すこし はでな あか です。…いえでは まいて います。", "A little bright for formal dress. ...I wear it at home."),
      V("volcano", 4, "まいたら あつく なった。おこって ないよ。あつい だけ。", "I put it on and got hot. I'm not angry. Just hot."),
    ],
    place: "wall",
  },
  {
    id: "ribbon",
    category: "wear",
    name: N("ピンクの リボン", "Pink Ribbon"),
    blurb: N("ふんわり むすんだ おおきな ピンクの リボン。", "A big pink ribbon tied in a soft bow."),
    price: 2,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/ribbon",
    feel: [
      N("つけると ちょっと おしゃれに なった きぶん。", "With it on, I feel a little bit fancy."),
      N("かがみを みて にこっと しちゃった。", "I looked in the mirror and smiled."),
      N("きみが えらんで くれたから たからもの だよ。", "You chose it for me, so it's my treasure."),
    ],
    reviews: [
      V("peacock", 5, "いまなら もう ひとつ！ …と おもったら ひとり 1こ まで。かがみの まえで 1じかん みとれたわ。", "And you get a second one! ...Except it's one each. I admired myself in the mirror for an hour."),
      V("pinata", 4, "こんしゅうの おめかしは これで きまり。カミング・スーン！", "This week's makeover is settled. Coming soon!"),
      V("flamingo", 4, "ピンク。ごうかく です。", "Pink. It passes."),
    ],
    place: "shelf",
  },
  {
    id: "round-glasses",
    category: "wear",
    name: N("まるい めがね", "Round Glasses"),
    blurb: N("まんまるの レンズの めがね。かけると ものしりに みえる…かも。", "Glasses with perfectly round lenses. They make you look clever. Maybe."),
    price: 4,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/round-glasses",
    feel: [
      N("かけると かしこく なった きが する。きが する だけ。", "With them on I feel clever. I only feel it."),
      N("せかいが まるく みえて おもしろい。", "The world looks round through them. It's funny."),
      N("はかせ みたいで ちょっと てれる。", "I look like a professor. I'm a bit shy about it."),
    ],
    reviews: [
      V("owl", 5, "こまかい じが よく みえる。おみせの きまりも さいごまで よんだ。「とりけすと はなまるは ぜんぶ もどる」。よい きまり。", "Small print is so clear now. I read the shop's rules to the end: 'cancel and every hanamaru comes back'. A good rule."),
      V("fox", 3, "かけて ばけたら だれにも ばれなかった。しっぽ いがいは。", "I wore them as a disguise and nobody knew it was me. Apart from the tail."),
      V("croissant", 4, "かけると かしこく みえる。たぶんね。", "They make one look wise. Perhaps."),
    ],
    place: "shelf",
  },

  // ------------------------------------------------------------------ decor
  {
    id: "moon-lamp",
    category: "decor",
    name: N("おつきさま ランプ", "Moon Lamp"),
    blurb: N("まんげつ みたいに やさしく ひかる まるい ランプ。", "A round lamp that glows softly, like a full moon."),
    price: 6,
    days: 3,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/moon-lamp",
    feel: [
      N("この あかりが あると よるが こわく ないよ。", "With this light, the night isn't scary."),
      N("おつきさまと いっしょに ねてる みたいで うれしい。", "It's like sleeping next to the moon. I love it."),
      N("ぼんやり ひかるのを みてると ねむく なって くる。", "Watching it glow makes me sleepy."),
    ],
    reviews: [
      V("astronaut", 5, "まいばん つきを つけるのが しごと。この つきは たかく ないから こわく ない。", "Switching on the moon every night is my job. This moon is not high up, so it is not scary."),
      V("owl", 4, "ほんを よむのに ちょうど いい あかるさ。せつめいしょの じは もっと ちいさくて いい。", "Just the right light for reading. The print in the manual could be smaller."),
      V("rocket", 2, "とどくまで 3か！？ 3、2… もう まてない！ …ついたら きれい だった。", "Three days to arrive!? 3, 2... I can't wait any more! ...It was pretty when it came."),
    ],
    place: "bedside",
  },
  {
    id: "potted-plant",
    category: "decor",
    name: N("はちうえ", "Potted Plant"),
    blurb: N("みどりの はっぱが 3まい のびた ちいさな はちうえ。", "A little plant in a pot, with three green leaves."),
    price: 3,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/potted-plant",
    feel: [
      N("へやに みどりが あると ほっと する。", "A bit of green in the room makes me feel calm."),
      N("はっぱに おはようって いうのが たのしみ。", "I look forward to saying good morning to the leaves."),
      N("おおきく なあれって おうえん したく なる。", "I want to cheer for it: grow big!"),
    ],
    reviews: [
      V("cactus", 4, "ちくちく しない はっぱ。うらやましい。ハグ する？ …じょうだんだよ。（はんぶん）", "Leaves with no prickles. I'm jealous. Hug? ...I'm joking. (Half joking.)"),
      V("mushroom", 5, "はちの すみ、ひかげ、しめりけ あり。いい おへや。きのう までは いなかったよ。", "A corner of the pot: shady, nicely damp. A fine home. I wasn't here yesterday."),
      V("sunflower", 3, "まどべに おいたら おひさまの ほうを むいた。なかま だね。せは わたしの かち。", "By the window it turned to face the sun. One of us. I am taller, though."),
    ],
    place: "floor",
  },
  {
    id: "small-rug",
    category: "decor",
    name: N("ふかふか ラグ", "Fluffy Rug"),
    blurb: N("ごろんと できる ちいさな ラグ。まんなかに ハートの もよう。", "A small rug to flop down on, with a heart in the middle."),
    price: 5,
    days: 3,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/small-rug",
    feel: [
      N("ごろんと すると ふかふかで しあわせ。", "I flop down on it and it's so fluffy. Bliss."),
      N("ここが ぼくの おきにいりの ばしょに なったよ。", "This is my favourite spot now."),
      N("きみも となりに すわって ほしいな。", "I wish you'd sit here next to me."),
    ],
    reviews: [
      V("koala", 5, "ねごこちを しらべた。22じかん。ほし 5つ。", "I tested how it sleeps. For 22 hours. Five stars."),
      V("sloth", 4, "いい ラグ。くわしい かんそうは 3しゅうかんごに。", "A good rug. My full review will follow in three weeks."),
      V("hedgehog", 4, "おちば みたいに やわらかい。ぼくが のっても あなは あかなかったよ。よかった。", "Soft as autumn leaves. I sat on it and made no holes. Phew."),
    ],
    place: "floor",
  },
  {
    id: "wall-clock",
    category: "decor",
    name: N("かべの とけい", "Wall Clock"),
    blurb: N("ちくたく うごく まるい とけい。みどりの ふちが かわいいよ。", "A round clock that goes tick-tock, with a pretty green rim."),
    price: 4,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/wall-clock",
    feel: [
      N("ちくたくの おとを きくと おちつく。", "The tick-tock sound makes me feel calm."),
      N("おやつの じかんが わかるから うれしい！", "Now I know when it's snack time. Hooray!"),
      N("はりが うごくのを ずっと みて いたく なる。", "I could watch the hands move all day."),
    ],
    reviews: [
      V("cuckoo", 5, "1ぷんも くるわない。すばらしい。ただいま 3じ ちょうどを おしらせします。", "Not one minute out. Excellent. It is now exactly three o'clock."),
      V("croissant", 2, "とけいは にがて。10じ より まえを さすから。…かたちは うつくしい。たぶんね。", "I don't get on with clocks. They point to hours before ten. ...A beautiful shape, though. Perhaps."),
      V("pretzel", 3, "いい とけいか どうか…それは ひとことでは いえません。はりは きちんと しています。", "Is it a good clock? Well... that cannot be said in one word. The hands are very tidy."),
    ],
    place: "wall",
  },
  {
    id: "star-picture",
    category: "decor",
    name: N("ほしの え", "Star Picture"),
    blurb: N("きの がくぶちに はいった きいろい ほしの え。", "A picture of a yellow star in a wooden frame."),
    price: 4,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/star-picture",
    feel: [
      N("へやに ほしが ひとつ あると ゆめが ふくらむ。", "One star in my room, and my dreams grow bigger."),
      N("みる たびに きらきらした きもちに なるよ。", "Every time I look at it I feel sparkly inside."),
      N("ひるまでも ほしが みられて うれしい。", "I'm glad I can see a star even in the daytime."),
    ],
    reviews: [
      V("painter", 4, "きいろ だけで かいて ある。えらべて すごい。わたしなら 7しょく ぬって ちゃいろに なる。", "Painted in yellow alone. To choose like that! I would have used all seven and got brown."),
      V("pyramid", 3, "「あたらしい」と かいて あったが、この ほしは わしが わかい ころから ある。", "It said 'new'. This star has been there since I was young."),
      V("wizard", 5, "この ほしの なまえは「おおきな おだんご」。まちがい ない。", "This star is called Big Dumpling. No doubt about it."),
    ],
    place: "wall",
  },

  // ------------------------------------------------------------------ book
  {
    id: "star-book",
    category: "book",
    name: N("ほしの えほん", "Picture Book of Stars"),
    blurb: N("よぞらの ほしや つきの おはなしが のった えほん。", "A picture book full of stories about the stars and the moon."),
    price: 3,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/star-book",
    feel: [
      N("ページを めくる たびに わくわく する。", "Every page I turn makes me more excited."),
      N("よんだ あと そらを みあげたく なったよ。", "After reading it, I wanted to look up at the sky."),
      N("きみに よんで もらえたら もっと うれしいな。", "I'd be even happier if you read it to me."),
    ],
    reviews: [
      V("owl", 5, "さいごの ページの ちいさい じ まで よんだ。まちがいは なかった。めずらしい。", "I read down to the small print on the last page. No mistakes. That is rare."),
      V("mochi", 4, "「つきは もち では ない」と かいて あった。まだ うたがって いる。", "It says the moon is not a mochi. I still have my doubts."),
      V("astronaut", 4, "ちきゅうの えが あった。はがきに して おくりたい。（おくれない）", "There was a picture of the Earth. I'd like to send it as a postcard. (I can't.)"),
    ],
    place: "shelf",
  },
  {
    id: "sea-book",
    category: "book",
    name: N("うみの えほん", "Picture Book of the Sea"),
    blurb: N("なみの したの さかなたちに あえる えほん。", "A picture book where you meet the fish under the waves."),
    price: 3,
    days: 2,
    released: RELEASED,
    until: null,
    once: true,
    icon: "shop/sea-book",
    feel: [
      N("よんでると なみの おとが きこえる きが する。", "When I read it, I think I can hear the waves."),
      N("うみの なかを およいでる みたいで たのしい。", "It's fun, like swimming under the sea."),
      N("いつか ほんとうの うみを いっしょに みたいな。", "One day I want to see the real sea with you."),
    ],
    reviews: [
      V("whale", 5, "12ページに ぼくに にた こが いる。はずかしいから そこは そっと めくってね。", "There is someone like me on page 12. I'm shy, so turn that page gently."),
      V("pirate", 4, "うみの ちずが のって いる！ これで まよわない！（よんで いたら ふなよい した）", "It has a map of the sea! I'll never be lost again! (Reading it made me seasick.)"),
      V("lighthouse", 4, "ふねが 9せき。ふねが 9せき。ふねが 9せき。かぞえたよ。", "Nine ships. Nine ships. Nine ships. I counted."),
    ],
    place: "shelf",
  },
].map((item) => Object.freeze(item)));

/** The ids of everything in the catalogue, in the order it is written above. */
export const ITEM_IDS = Object.freeze(ITEMS.map((item) => item.id));

const BY_ID = new Map(ITEMS.map((item) => [item.id, item]));

/** One item of the catalogue, or null for something the shop never sold. */
export const itemOf = (id) => BY_ID.get(id) ?? null;
