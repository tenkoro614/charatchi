// マップ: the catalogue of spots (docs/map-spec.md §4). Shared by the page and the server.
//
// EVERY spot has the same shape, whatever it is (scenery, a shop, a place to play, a friend's place), so the app
// never asks "which spot is this?": it only reads these fields.
//
//   id        never changes: memories and the visit count point at it. A friend's place has the friend's id
//   cat       "nature" | "shop" | "play" | "friend" (CATEGORIES)
//   area      where on the map (AREAS): only a label, no rule depends on it
//   at        [x, y]: where its pin stands (public/map/roads.js WORLD)
//   road      the road point it hangs on ("home" for one just outside the door)
//   rank      1 | 2 | 3: from which zoom its name shows (1: always)
//   since     "YYYY-MM-DD": the day it opens. Before that it does not exist on the map
//   name, blurb (one line), about (the description on its card), hours (a joke line shown like opening hours:
//             nothing checks it)
//   photo     its picture: /assets/map/spots/<id>.svg, 4:3, with nobody in the middle (the pet is stood there, at
//             `stand` [% from the left, % from the top]: where its feet are, for the snapshot that becomes the memory)
//   friend    the member of the cast who lives or works there, for cat "friend"; else null
//   fee       optional: はなまる paid to go; else the category's (public/map/trip.js MAP_RULES.terms)
//   gives     optional: { happiness } the visit gives; else the category's
//   reviews   exactly three, by three different members of the cast, in character.
//             ALWAYS READ public/cast.js BEFORE WRITING ONE. A review reacts to a fact of THIS spot in that
//             character's own voice; nobody reviews its own place; nobody writes more than nine in the whole map.
//             Stars are 2…5, and a low score is the reviewer's own quirk, never unkind
//   leave     two or more: the note the pet leaves at home, in its own hand
//   events    three or more: what can happen there. They come in order, one per visit, then round again:
//             did (what happened, plainly), feel (how it felt, in the first person, like a line of its diary: this is
//             the pet's own review and the memory's note), back (what it says walking in), stars (3…5: what the pet
//             gives the spot that day), found (a small thing it brings home: a symbol of /assets/map/icons.svg, or null)
//
// Adding a spot is one entry here and one picture (and one entry in roads.js if no road passes near it).
// Once the map is out, a spot is never removed, renamed by id, or moved.
// Japanese is easy to read: everyday kanji (those taught in elementary school), a space between words, numbers as digits. Names stay as they are. No emoji, no real brands.
// Kind and safe: nobody is mocked for what they cannot help, and nobody is mean.

const N = (ja, en) => ({ ja, en });
const V = (by, stars, ja, en) => ({ by, stars, ja, en });
const E = (id, did, feel, back, stars, found = null) => ({ id, did, feel, back, stars, found });

const OPENED = "2026-12-16";

export const CATEGORIES = Object.freeze({
  nature: { name: N("けしき", "Scenery"), color: "#59b36b", icon: "leaf" },
  shop: { name: N("おみせ", "Shops"), color: "#f2994a", icon: "bag" },
  play: { name: N("あそびば", "Fun"), color: "#4a9be8", icon: "ball" },
  friend: { name: N("ともだち", "Friends"), color: "#ee6fa0", icon: "house" },
});

export const AREAS = Object.freeze({
  town: N("まち", "Town"),
  forest: N("もり", "Forest"),
  hills: N("おか", "Hills"),
  snow: N("ゆきの さと", "Snow Village"),
  seaside: N("うみべ", "Seaside"),
  fields: N("はたけ", "Fields"),
  desert: N("さばく", "Desert"),
  sky: N("そら", "Sky"),
});

/** Where the area's name is written on the map. */
export const AREA_LABELS = Object.freeze({
  town: [500, 392], forest: [150, 540], hills: [470, 250], snow: [170, 170], seaside: [925, 330], fields: [260, 925], desert: [680, 880], sky: [330, 28],
});

const S = (id, cat, area, at, road, rank, text, extra = {}) => ({
  id, cat, area, at, road, rank, since: OPENED, photo: `/assets/map/spots/${id}.svg`, stand: [50, 88], friend: cat === "friend" ? id : null, ...text, ...extra,
});

export const SPOTS = Object.freeze([
  // ---------------------------------------------------------------- places to play
  S("park", "play", "town", [430, 450], "west1", 1, {
    name: N("ぶらぶら こうえん", "Dilly-Dally Park"),
    blurb: N("ブランコと すべり台の ある 公園。", "A park with swings and a slide."),
    about: N("町の 公園。ブランコは 2つ、すべり台は 1つ。砂場の 山は だれかが 毎日 作り直している。", "The town park: two swings, one slide, and a sand hill that somebody rebuilds every day."),
    hours: N("いつでも 遊べるよ", "Always open for play"),
    reviews: [
      V("rocket", 2, "すべり台で 3秒も 待った。長い。", "Waited 3 whole seconds for the slide. Too long."),
      V("sloth", 5, "ブランコを 1回 こいだ。まだ ゆれてる。", "Pushed the swing once. It is still swinging."),
      V("flamingo", 4, "片足で 立つのに ちょうど いい しばふ。", "The lawn is just right for standing on one leg."),
    ],
    leave: [
      N("公園で ブランコに 乗ってくるね。待っててね！", "Off to ride the swings at the park. Wait for me!"),
      N("すべり台、今日は 何回 すべれるかな。", "I wonder how many times I can slide today."),
    ],
    events: [
      E("swing", N("ブランコに 乗った。", "Rode the swing."), N("空に 届きそう だったのに、ブランコが 毎回 連れもどす。くやしくて 笑った。", "I nearly touched the sky, but the swing fetched me back every time. So annoying I laughed."), N("ブランコで 空まで 飛んだ 気分！", "On the swing I felt like I flew to the sky!"), 5),
      E("slide", N("すべり台を 11回 すべった。", "Went down the slide 11 times."), N("11回目が 一番 速かった。12回目は 階段に 負けた。足が ぷるぷるで ほこらしい。", "The 11th was the fastest. The 12th was won by the stairs. My legs are wobbly and proud."), N("すべり台、11回も すべっちゃった！", "I went down the slide 11 times!"), 5),
      E("sand", N("砂場で 山を 作って 名前を つけた。", "Built a hill in the sandpit and gave it a name."), N("山に 名前を つけたら、お別れが ちょっと さみしく なっちゃった。", "Once the hill had a name, saying goodbye made me a little sad."), N("砂の 山に 名前を つけたよ。秘密！", "I named a sand hill. The name's a secret!"), 4),
    ],
  }),
  S("fountain", "play", "town", [520, 470], "center", 2, {
    name: N("ぴゅーっと ひろば", "Whoosh Square"),
    blurb: N("水が ぴゅーっと 上がる 広場。", "A square where the water shoots up."),
    about: N("町の 真ん中の 広場。ふんすいは 10分に 1回 高く 上がる。ベンチは いつも だれかの 昼ねで うまっている。", "The square at the heart of town. Every 10 minutes the fountain jumps high. The bench is always taken by somebody's nap."),
    hours: N("10分に 1回、ぴゅー", "A big splash every 10 min"),
    reviews: [
      V("cuckoo", 5, "10分 ちょうどに 上がる。時間に 正確で よろしい。", "It rises every 10 minutes exactly. Punctual. Good."),
      V("donut", 3, "水が かかった！ きんきゅう じたい です！", "I got splashed! This is an emergency!"),
      V("koala", 4, "ベンチの ねごこちが いい。22時間 ねた。", "The bench is good for sleeping. I slept 22 hours."),
    ],
    leave: [
      N("ふんすい 広場まで お散歩 してくるね。", "Just a little walk to Fountain Square."),
      N("ふんすいが 上がる ところ、見てくる！", "I'm going to watch the fountain jump!"),
    ],
    events: [
      E("splash", N("ふんすいが 上がるのを 待って、水を 浴びた。", "Waited for the fountain and got splashed."), N("10分 待って、3秒で びしょびしょ。待った かいが あった。もう 10分 待つ。", "Ten minutes of waiting, three seconds of soaking. Worth it. I'm waiting ten more."), N("ふんすいで びしょびしょ！ 楽しかった〜", "Soaked by the fountain! So much fun!"), 5),
      E("wish", N("ふんすいに 願いごとを した。", "Made a wish at the fountain."), N("願いごとは ないしょ。でも きみの ことだよ。あと、おやつの ことも ちょっと。", "My wish is a secret. But it's about you. And a little bit about snacks."), N("願いごと してきたよ。ないしょ！", "I made a wish. It's a secret!"), 4),
      E("bench", N("ベンチで 日なたぼっこを した。", "Sat in the sun on the bench."), N("ベンチは だれかの 昼ねで 満員。はしっこ 10センチの 日なたで、勝った 気分。", "The bench was full of somebody's nap. I got the last 10 centimetres of sun and felt like a winner."), N("ベンチで ぽかぽか してきたよ。", "I got all warm on the bench."), 4, "feather"),
    ],
  }),

  // ---------------------------------------------------------------- shops
  S("mall", "shop", "town", [610, 450], "east1", 1, {
    name: N("もちもちモール", "Mochi Mall"),
    blurb: N("町で 一番 大きな お店。", "The biggest shop in town."),
    about: N("2階建ての ショッピング センター。エスカレーターは 1台 だけで、上りと 下りを 交代で やっている。試食が 人気。", "A two-storey shopping centre. Its one escalator takes turns going up and down. The free tastings are famous."),
    hours: N("エスカレーターの 気分しだい", "Depends on the escalator"),
    reviews: [
      V("peacock", 5, "全部 買った。同じ ものを もう 1つ 買った。", "I bought everything. Then I bought it all again."),
      V("sushi", 2, "値札が ついている。時価では ないのね。", "There are price tags. Not market price, then."),
      V("pizza", 4, "買い物は 41秒で 終わった。昼ごはんは 3時間。", "Shopping took 41 seconds. Lunch took three hours."),
    ],
    leave: [
      N("モールで 試食 してくるね。楽しみ！", "Off to the mall for the tastings. Can't wait!"),
      N("エスカレーター、今日は 上りかな、下りかな。", "Will the escalator be going up or down today?"),
    ],
    events: [
      E("escalator", N("エスカレーターで 3回 上って 下りた。", "Rode the escalator up and down 3 times."), N("動く 階段って すごい。歩いて ないのに 着いた。えらく なった 気が した。", "Moving stairs are amazing. I arrived without walking. I felt very important."), N("エスカレーター、3回も 乗っちゃった！", "I rode the escalator 3 times!"), 5),
      E("hat", N("大きすぎる ぼうしを かぶってみた。", "Tried on a hat far too big."), N("前が 真っ暗で、鏡も 見えなかった。似合ってたと 思う ことに した。", "It went so dark I couldn't even see the mirror. I have decided it suited me."), N("ぼうしが 大きすぎて 真っ暗 だったよ！", "The hat was so big it went all dark!"), 4),
      E("sample", N("試食を 食べて、もう 1周 した。", "Had a free taste, then went round again."), N("2回目も「初めて です」って 顔を した。どきどき した。", "The second time I made an 'it's my first time' face too. My heart was pounding."), N("試食、おいしかった〜。2回 食べたの ないしょね。", "The tasting was yummy. Don't tell: I had it twice."), 5, "sticker"),
    ],
  }, { fee: 2, gives: { happiness: 14 } }),
  S("bakery", "shop", "town", [428, 632], "home", 2, {
    name: N("もちふわ ベーカリー", "The Mochi-Soft Bakery"),
    blurb: N("焼きたての においが する パン屋さん。", "A bakery that smells of fresh bread."),
    about: N("朝 一番に 開く パン屋さん。窓には パンが 24こ 並んでいて、昼には 0こに なる。ドアの ベルが いい 音。", "The first shop to open in the morning. 24 loaves sit in the window, and by noon there are none. The door bell has a lovely ring."),
    hours: N("昼には 売り切れ", "Sold out by noon"),
    reviews: [
      V("croissant", 3, "朝 10時 前に 開くのは 早すぎる。たぶんね。", "Opening before 10:00 is too early. Perhaps."),
      V("pretzel", 4, "結び目が きれい。おいしいか どうかは…複雑。", "Lovely knots. Whether it tastes good is… complicated."),
      V("chef", 5, "トーストに 14工程 いらないと 知った。ないしょだ。", "I learned toast does not need 14 steps. Tell nobody."),
    ],
    leave: [
      N("パン屋さんで 焼きたてを 食べてくるね！", "Off to the bakery for something fresh from the oven!"),
      N("いい においが するから、ちょっと 行ってくる。", "It smells so good that I have to go and look."),
    ],
    events: [
      E("bun", N("焼きたての 丸い パンを 食べた。", "Ate a round bun fresh from the oven."), N("あつあつ ふわふわで、自分に 似てた。食べる 前に ちょっと 謝った。おいしかった。", "Hot, fluffy, and a lot like me. I said a little sorry before I ate it. Delicious."), N("焼きたての パン、ふわふわ だったよ〜", "The fresh bun was so fluffy!"), 5),
      E("bell", N("ドアの ベルを 鳴らして 入った。", "Rang the door bell on the way in."), N("ちりんが うれしくて、一度 出て もう 1回 入った。見られてた。てれた。", "The 'ting' made me so happy I went out and came in again. Somebody saw. I went all shy."), N("ちりんって ベルが 鳴ったよ！", "The bell went 'ting'!"), 4),
      E("window", N("窓の パンを 数えたら 24こ あった。", "Counted the loaves in the window: 24."), N("数えて いる 間に 1こ 売れて、最初から 数え直した。", "One sold while I was counting, so I started again from one."), N("パンを 数えてきたよ。23こ だった！", "I counted the bread. There were 23!"), 4),
      // two from the scene "what-is-bread" (the episode of that name)
      E("tongs", N("おぼんと トングを 持って、おそうざいパンを 選んだ。", "Took a tray and tongs and chose a savoury bread."), N("つい カチカチ しちゃった。となりの 人も カチカチ してて、友だちに なれた 気が した。", "Nobody told me to, but I clicked the tongs. The one next to me was clicking too, and it felt a bit like making a friend."), N("カチカチ！ 焼きそばパンに したよ！", "Click click! I picked the noodle bread!"), 5),
      E("melon", N("メロンパンの 中の メロンを さがした。", "Searched a melon bread for its melon."), N("半分に しても、その 半分に しても、いなかった。最後の 一口まで 信じて いた 自分が、ちょっと 好き。", "Not in half of it, not in half of that. I believed right up to the last bite, and I rather like me for it."), N("メロン、いなかった…。でも おいしかった！", "No melon in there... But it was yummy!"), 4),
    ],
  }, { fee: 1 }),

  // ---------------------------------------------------------------- scenery
  S("pond", "nature", "town", [560, 612], "southeast", 2, {
    name: N("ケロケロ いけ", "Ribbit Pond"),
    blurb: N("はすの 葉っぱが うかぶ 静かな 池。", "A quiet pond with floating lily pads."),
    about: N("町の はずれの 小さな 池。はすの 葉っぱは 7枚。カエルが 1ぴき いて、あいさつ すると 3秒 あとに 返事を する。", "A small pond at the edge of town with 7 lily pads and one frog, who answers a hello 3 seconds later."),
    hours: N("カエルが 起きて いれば", "When the frog is awake"),
    reviews: [
      V("whale", 4, "小さい 海。入ろうと して、やめた。", "A small sea. I thought about getting in. I did not."),
      V("mushroom", 5, "しめり気が ちょうど いい。昨日から ここに いる。", "The damp is just right. I have been here since yesterday."),
      V("gelato", 4, "水辺の 日かげは 助かる。とけずに すんだ。", "A shady bank is a lifesaver. I did not melt."),
    ],
    leave: [
      N("池の カエルに あいさつ してくるね。", "Off to say hello to the frog at the pond."),
      N("はすの 葉っぱ、今日は 何枚 かな。", "How many lily pads will there be today?"),
    ],
    events: [
      E("frog", N("カエルに あいさつ した。", "Said hello to the frog."), N("3秒 あとに「ケロ」。待ってる 3秒が どきどき した。友だちって 待つ ことかも。", "Three seconds later: 'ribbit'. Those three seconds were thrilling. Maybe friendship is waiting."), N("カエルと 友だちに なったよ。ケロ！", "I made friends with the frog. Ribbit!"), 5),
      E("face", N("水に 映った 自分の 顔を 見た。", "Looked at my own face in the water."), N("変な 顔を 9こ した。水の 中の 自分の ほうが 上手で、ちょっと くやしい。", "I pulled 9 silly faces. The me in the water did them better, which stings a little."), N("池に 映った 顔、ぷるぷる だった！", "My face in the pond was all wobbly!"), 4),
      E("float", N("葉っぱの 横で ぷかぷか うかんだ。", "Floated beside the lily pads."), N("何にも しないで うかぶの、最高に ぜいたく だった。", "Floating and doing nothing at all felt like the greatest luxury."), N("ぷかぷか してきたよ。何にも してない！", "I floated about. I did nothing at all!"), 4, "petal"),
    ],
  }),
  S("meadow", "nature", "fields", [300, 740], "fields1", 2, {
    name: N("ごろごろ はらっぱ", "Roly-Poly Meadow"),
    blurb: N("ごろごろ 転がれる 広い 原っぱ。", "A wide meadow made for rolling."),
    about: N("南の 広い 原っぱ。坂は ゆるくて、転がると 12回 回って 止まる。四つ葉の クローバーが どこかに ある らしい。", "A wide meadow to the south. Roll down its gentle slope and you turn 12 times before you stop. A four-leaf clover is said to be in here somewhere."),
    hours: N("いつでも 開いてるよ", "Always open"),
    reviews: [
      V("rocket", 3, "発射には 広さが 足りる。カウントは まだ 3。", "Wide enough for a launch. The count is still at 3."),
      V("sunflower", 5, "お日さまが よく 見える。一日 ずっと 見てた。", "You can see the sun so well. I watched it all day."),
      V("hedgehog", 4, "転がったら 葉っぱが いっぱい ついた。集める 手間が ない。", "I rolled and got covered in leaves. Saves collecting them."),
    ],
    leave: [
      N("原っぱで ごろごろ してくるね！", "Off to roll around in the meadow!"),
      N("四つ葉の クローバー、探してくる。", "I'm going to look for a four-leaf clover."),
    ],
    events: [
      E("roll", N("坂を ごろごろ 転がった。", "Rolled down the slope."), N("12回で 止まったのに、空は まだ 回ってた。負けた 気が して 笑っちゃった。", "I stopped after 12 turns, but the sky kept going. I felt beaten, and laughed."), N("ごろごろ 12回転 してきた！", "I rolled over 12 times!"), 5),
      E("butterfly", N("ちょうちょを 追いかけて、負けた。", "Chased a butterfly and lost."), N("負けたのに、ちょうちょが 頭に 止まった。どっちの 勝ちか 分からなくて うれしい。", "I lost, and then it landed on my head. I no longer know who won, and I love that."), N("ちょうちょと かけっこ したよ。負けた！", "I raced a butterfly. I lost!"), 4),
      E("clouds", N("ねころんで 雲を 見た。", "Lay down and watched the clouds."), N("おにぎりの 雲を 見つけたら おなかが 鳴った。雲が にげた 気が する。ごめんね。", "I found a rice-ball cloud and my tummy rumbled. I think the cloud ran away. Sorry."), N("おにぎりの 雲を 見つけたよ。", "I found a rice-ball cloud."), 4, "clover"),
    ],
  }),
  S("flower-field", "nature", "fields", [200, 880], "fields2", 2, {
    name: N("しましま はなばたけ", "The Stripy Flower Field"),
    blurb: N("ピンクと 黄色の 花が いっぱい。", "Pink and yellow flowers everywhere."),
    about: N("ピンクと 黄色の 花が 並ぶ 畑。ハチは 9ひき 働いていて、みんな いそがしいので だれも さされない。", "A field of pink and yellow flowers. Nine bees work here, all far too busy to sting anyone."),
    hours: N("ハチの 仕事中", "While the bees are at work"),
    reviews: [
      V("sakura", 3, "きれい。でも 2週間 以上 さくのは ずるい わ。", "Pretty. But blooming for more than two weeks is cheating."),
      V("windmill", 5, "列が まっすぐ。測った。まっすぐ だった。", "The rows are straight. I measured. They were straight."),
      V("painter", 4, "色が 多すぎて 選べない。全部 ぬった。", "Too many colours to choose from. I painted them all."),
    ],
    leave: [
      N("花畑で いい におい かいでくるね。", "Off to the flower field for a good sniff."),
      N("今日は 花の かんむり 作れるかな。", "Maybe I can make a flower crown today."),
    ],
    events: [
      E("sneeze", N("花の においを かいで、くしゃみを した。", "Sniffed a flower and sneezed."), N("くしゃみで 花びらが まった。きれいで もう 1回 したかったのに、出なかった。", "My sneeze made the petals fly. So pretty I wanted another go, but no sneeze would come."), N("はくしょん！って 花びらが 飛んだよ。", "Achoo! And the petals flew."), 4, "petal"),
      E("crown", N("花の かんむりを 作った。", "Made a flower crown."), N("かぶったら えらく なった 気が して、静かに 歩いた。", "Wearing it made me feel grand, so I walked very quietly."), N("花の かんむり、作ってきたよ！", "I made a flower crown!"), 5),
      E("bee", N("ハチと ていねいに すれちがった。", "Passed a bee, very politely."), N("おたがい おじぎを した 気が する。どきどき したけど うれしい。", "I think we bowed to each other. Scary, but nice."), N("ハチに「どうぞ」って 道を ゆずったよ。", "I said 'after you' to a bee."), 4),
    ],
  }),
  // The field of the episode "somewhere-field" (public/shows/): the same grass, clover and evening chime. The lesson
  // "fuzzy-memory" (public/study/) is about why nobody remembers the way, and three badges at the フリマ come from it.
  S("somewhere-field", "nature", "fields", [52, 940], "far2", 2, {
    name: N("どこかの はらっぱ", "The Somewhere Field"),
    blurb: N("道を 覚えられない、広い 原っぱ。", "A wide field whose way nobody can remember."),
    about: N("畑の ずっと 先。草は 背より 高く、はしっこは 見えない。帰ると なぜか 道を 忘れる。川が あるか、木が 何本かは、聞く 人で ちがう。", "Far past the fields. The grass is taller than you and no edge is in sight. Once home, you somehow forget the way. Whether there is a river, and how many trees, depends on who you ask."),
    hours: N("夕方の チャイムまで", "Until the evening chime"),
    reviews: [
      V("mochi", 4, "確かに 行った。しょうこは かんむり 1こ。調査は 続く。", "I was definitely there. Evidence: one crown. The investigation continues."),
      V("rocket", 3, "川は ある。木は 1本。よもぎもちは 認めない。", "There IS a river. ONE tree. Yomogi will not admit it."),
      V("mushroom", 5, "広々 ワンルーム、かべ なし。場所は ご案内 できません。", "A spacious single room, no walls. I am unable to show you where it is."),
    ],
    leave: [
      N("あの 原っぱ、今日は 見つかる 気が する。行ってくる！", "I think I can find that field today. Off I go!"),
      N("右、左、右…の はず。原っぱに 行ってくるね。", "Right, left, right... I think. Off to the field."),
    ],
    events: [
      E("tall", N("背より 高い 草を かき分けて、原っぱに 出た。", "Pushed through grass taller than me and came out into the field."), N("ぱっと 開けて、声が 出なかった。広すぎて ぼくが 小さく なった みたいで、うれしかった。", "It opened up all at once and I had no voice. It was so wide I felt tiny, and I was glad."), N("原っぱ、あったよ！ ほんとに 広かった！", "The field was there! It really was huge!"), 5),
      E("crown", N("シロツメクサで かんむりを 作った。", "Made a crown out of white clover."), N("3秒では 無理だった。でも ぼくが 作ったから、ゆがんでても 好き。", "Three seconds was impossible. But I made it myself, so I love it, wonky and all."), N("かんむり、作れたよ。ちょっと ゆがんでる。", "I made a crown. It's a bit wonky."), 5, "clover"),
      E("chime", N("ねころんで 雲を 見てたら、チャイムが 鳴った。", "Was on my back watching clouds when the chime rang."), N("帰りたく なかった。でも 帰る うちが あるのも うれしくて、胸が きゅっと した。", "I didn't want to leave. But having a home to go back to felt good too, and my chest went tight."), N("チャイムが 鳴ったから 帰って きたよ。ただいま。", "The chime rang, so I came home. I'm back."), 4),
      E("way", N("帰り道で ふり返ったら、もう 道が 分からなかった。", "Looked back on the way home and could no longer tell the road."), N("また 行けるか 分からなくて 少し こわい。でも 今日 行った ことは、ぼくが 覚えてる。", "I'm a little scared I can't go again. But I will remember that I went today."), N("どうやって 行ったか、もう 忘れちゃった。", "I've already forgotten how I got there."), 4, "leaf"),
    ],
  }, { since: "2026-12-18" }),
  // The fence of the episode "train-watching" (public/shows/): the crossing where Cuckoo and Koala waited three
  // hours for 4 seconds of train. The lesson "train-sleep" (public/study/) is why the clickety-clack makes you
  // sleepy, three badges at the フリマ come from it, and the toy rails they laid afterwards are the game レールつなぎ.
  S("crossing-fence", "nature", "seaside", [764, 424], "coastnorth", 2, {
    name: N("ふみきりの フェンス", "The Crossing Fence"),
    blurb: N("電車を 待つ、ふみきりの フェンス。", "The fence at the crossing, for train-watching."),
    about: N("海辺を 走る もちもち せんの ふみきり。フェンスの 後ろで 待つと、カンカン 鳴って、緑の 電車が 4秒で 通る。フェンスには カタツムリが 住んでいる。", "The crossing of the Mochi Line, which runs along the coast. Wait behind the fence: the bell rings and the green train goes by in 4 seconds. A snail lives on the fence."),
    hours: N("次は 10時 42分", "Next train: 10:42"),
    reviews: [
      V("cuckoo", 5, "10時 42分の 電車が 10時 42分に 来る。かんぺき です。", "The 10:42 train comes at 10:42. Perfect."),
      V("koala", 4, "フェンスの くい、もたれごこち よし。電車は まだ 見てない。", "The fence post is good to lean on. I have not seen the train yet."),
      V("sloth", 5, "フェンスの カタツムリと かけっこ した。いい 勝負 だった。", "Raced the snail on the fence. It was close."),
    ],
    leave: [
      N("ふみきりで 電車を 見てくるね。カンカン 鳴るかな。", "Off to watch the train at the crossing. Will the bell ring?"),
      N("電車、今日は 何秒 見られるかな。いってきます！", "How many seconds of train today? Off I go!"),
    ],
    events: [
      E("pass", N("カンカン 鳴って、電車が 目の 前を 通った。", "The bell rang and the train went by right in front of me."), N("風が ぶわっと 来て、4秒で 行っちゃった。短いのに、胸が まだ どきどき してる。", "A whoosh of wind, and in 4 seconds it was gone. So short, and my heart is still thumping."), N("電車 見たよ！ 4秒 だった！", "I saw the train! It was 4 seconds!"), 5),
      E("wait", N("フェンスに つかまって、電車を ずっと 待った。", "Held on to the fence and waited and waited for the train."), N("雲と カタツムリを 見てた。何も 来ないのに、わくわくが ちっとも 減らなかった。", "I watched the clouds and the snail. Nothing came, and I never got one bit less excited."), N("いっぱい 待ったよ。待つのも 楽しかった。", "I waited a long time. Waiting was fun too."), 4, "feather"),
      E("wave", N("電車に 手を ふったら、運転士さんが ふり返した。", "Waved at the train, and the driver waved back."), N("ぼくに ふって くれた！ いっしゅん だったけど、友だちに なれた 気が して うれしい。", "That wave was for ME! It was only a moment, but I feel we became friends, and I'm glad."), N("運転士さんが 手を ふって くれたよ！", "The driver waved at me!"), 5),
      E("doze", N("ガタン ゴトンを 聞いて いたら、うとうと した。", "Listened to the clickety-clack and nodded off."), N("音が 気持ちよくて、まぶたが 重く なった。電車の 音って、子守歌 みたい。", "The sound felt so nice that my eyelids went heavy. A train sounds like a lullaby."), N("ガタン ゴトンで ねむく なっちゃった。", "The clickety-clack made me sleepy."), 4, "note"),
    ],
  }, { since: "2026-12-20" }),
  S("big-tree", "nature", "forest", [215, 400], "forest1", 1, {
    name: N("のっぽの どんぐりの き", "The Tall Acorn Tree"),
    blurb: N("森で 一番 大きな 木。", "The biggest tree in the forest."),
    about: N("森の 入り口に 立つ 大きな 木。うでを 広げて 囲むと 14人分。どんぐりは 毎年 数えきれない ほど 落ちる。", "The big tree at the forest's edge. It takes 14 of us, arms out, to hug it. More acorns fall every year than anyone can count."),
    hours: N("300年 前から", "Since 300 years ago"),
    reviews: [
      V("koala", 5, "枝の 支えが よい。星 5つ。22時間 ねた。", "Good branch support. Five stars. Slept 22 hours."),
      V("pyramid", 3, "300さい？ 若いのう。わしが 若い ころはな…", "Three hundred years old? A youngster. Now, when I was young…"),
      V("owl", 4, "どんぐりの 数を 調べた。ちゅうしゃくは 2ページ。", "I looked up the number of acorns. The footnotes run to 2 pages."),
    ],
    leave: [
      N("大きな 木に 会いに 行ってくるね。", "Off to visit the big tree."),
      N("どんぐり、今日は いくつ 落ちてるかな。", "How many acorns will have fallen today?"),
    ],
    events: [
      E("hug", N("大きな 木に だきついた。", "Hugged the big tree."), N("うでが 13人分 足りなかった。木が 笑った 気が して、こっちも 笑った。", "I was 13 huggers short. I think the tree laughed, so I laughed too."), N("大きな 木を ぎゅーって してきたよ。", "I gave the big tree a squeeze."), 5),
      E("bird", N("鳥の 声を 聞いて、返事を した。", "Heard a bird and answered it."), N("鳥から 返事が 来た。何を 約束 したのか 分からなくて、どきどき してる。", "The bird answered back. I have no idea what I just agreed to, and it's thrilling."), N("鳥と おはなし してきたよ。ぴぴ！", "I had a chat with a bird. Tweet!"), 4),
      E("acorns", N("どんぐりを 数えて、とちゅうで 分からなく なった。", "Counted acorns and lost count."), N("37こ までは 覚えてる。そのあとは どんぐりが 勝った。", "I remember up to 37. After that the acorns won."), N("どんぐり 37こ… それとも 38こ？", "37 acorns… or was it 38?"), 4, "acorn"),
    ],
  }),
  S("lookout", "nature", "hills", [560, 330], "hill1", 1, {
    name: N("まめつぶ てんぼうだい", "The Tiny-Town Lookout"),
    blurb: N("町が 全部 見える おか。", "A hill with a view of the whole town."),
    about: N("町と 海が 全部 見える おか。望遠鏡は 1台。のぞくと 自分の おうちが 豆つぶ くらいに 見える。", "A hill where you can see the whole town and the sea. Through its one telescope your own house looks the size of a bean."),
    hours: N("晴れた 日が おすすめ", "Best on a clear day"),
    reviews: [
      V("balloon", 5, "朝やけが よく 見える。9割は 朝やけで いい。", "A fine view of the sunrise. Nine parts sunrise is enough."),
      V("astronaut", 2, "高い。こわい。地球は 青かった。", "It is high. It is scary. The Earth was blue."),
      V("pirate", 4, "宝の 場所が 見えた 気が する。地図は 頭の 中！", "I think I saw where the treasure is. The map is in my head!"),
    ],
    leave: [
      N("おかの 上から おうちを 探してくるね。", "I'm going to look for our house from the hilltop."),
      N("高い ところから 手を ふるよ。見えるかな？", "I'll wave from up high. Will you see me?"),
    ],
    events: [
      E("house", N("望遠鏡で 自分の おうちを 見つけた。", "Found my own house through the telescope."), N("おうちが 豆つぶ みたいで、きみも 中に いるんだって 思った。", "The house was as small as a bean, and I thought: you're in there."), N("おうちが 小さく 見えたよ。手を ふったの 見えた？", "Our house looked tiny. Did you see me wave?"), 5),
      E("shout", N("「やっほー」って さけんだ。", "Shouted 'yoo-hoo!'"), N("やっほーが 返って きた。自分の 声なのに ちょっと えらそうで、笑っちゃった。", "My yoo-hoo came back. It was my own voice, yet it sounded a bit bossy, and I laughed."), N("やっほーって 言ったら、やっほーって 返って きた！", "I shouted yoo-hoo and yoo-hoo came back!"), 4),
      E("wind", N("風に 飛ばされそうに なった。", "Was nearly blown away by the wind."), N("ふわって ういた。こわかったけど、3センチは 飛んだと 思う。じまん したい。", "I lifted off. Scary, but I'm sure I flew 3 centimetres. I want to brag."), N("風で ふわって ういたよ！ ほんとだよ！", "The wind lifted me up! It really did!"), 4, "pebble"),
    ],
  }),
  S("waterfall", "nature", "hills", [660, 180], "hill2", 2, {
    name: N("にじの たき", "Rainbow Falls"),
    blurb: N("にじが かかる 山の たき。", "A mountain waterfall with a rainbow."),
    about: N("山の 中の たき。高さは おもち 40こ分。しぶきに にじが かかる。音が 大きいので、ないしょ話は できない。", "A waterfall in the hills, as tall as 40 rice cakes stacked up. A rainbow hangs in the spray. It is too loud for secrets."),
    hours: N("ずっと 流れてるよ", "Always running"),
    reviews: [
      V("volcano", 4, "すずしい。おこって ないよ。…まだ。", "Nice and cool. I'm not angry. …Yet."),
      V("dj", 5, "ずっと 同じ リズム。最高の ドロップ。", "The same beat for ever. The best drop there is."),
      V("cuckoo", 3, "いつ 始まり、いつ 終わるのか。時刻表が ない。", "When does it start and when does it end? There is no timetable."),
    ],
    leave: [
      N("たきの にじを 見てくるね。ちょっと 遠いよ。", "Off to see the rainbow at the waterfall. It's a bit far."),
      N("しぶきで すずしく なってくる！", "I'm going to cool off in the spray!"),
    ],
    events: [
      E("rainbow", N("たきの にじを 見た。", "Saw the rainbow at the waterfall."), N("にじを つかもうと したら 手が ぬれた だけ だった。でも きれい。", "I tried to catch the rainbow and only got a wet hand. Still beautiful."), N("にじ、さわれなかった。でも 見たよ！", "I couldn't touch the rainbow. But I saw it!"), 5),
      E("spray", N("しぶきを 浴びた。", "Stood in the spray."), N("冷たくて「ひゃー」って 声が 出た。たきには 聞こえて ない。", "It was so cold I squeaked. The waterfall didn't hear."), N("しぶきで ひゃーって なったよ。", "The spray made me squeak."), 4, "pebble"),
      E("sing", N("たきに 向かって 大声で 歌った。", "Sang at the top of my voice at the waterfall."), N("たきの 音で 自分にも 聞こえなかった。たぶん 上手 だった。すっきり した。", "The falls were so loud that even I couldn't hear me. I was probably very good. I feel wonderful."), N("たきの 前で 歌ってきたよ。ないしょの 歌。", "I sang by the waterfall. A secret song."), 5),
    ],
  }),
  S("beach", "nature", "seaside", [790, 600], "shore", 1, {
    name: N("おいかけっこ ビーチ", "Chase-Me Beach"),
    blurb: N("波が 追いかけてくる 砂はま。", "A beach where the waves chase you."),
    about: N("東の 広い 砂はま。波は 8秒に 1回 来る。貝がらは 右の ほうに 多い。", "The wide beach to the east. A wave comes every 8 seconds, and the shells are mostly on the right."),
    hours: N("波は 8秒に 1回", "A wave every 8 seconds"),
    reviews: [
      V("gelato", 3, "日なたぼっこ した。とけた。でも 楽しい〜", "I sunbathed. I melted. But it was fun…"),
      V("pirate", 5, "砂を ほった。宝は なかった。きっと となり。", "I dug in the sand. No treasure. It must be next door."),
      V("snowman", 4, "夢の ビーチ。来年こそ 行く。", "The beach of my dreams. Next year, for sure."),
    ],
    leave: [
      N("砂はまで 波と おにごっこ してくるね。", "Off to play tag with the waves on the beach."),
      N("貝がら、見つけたら 見せるね。", "If I find a shell, I'll show you."),
    ],
    events: [
      E("wave", N("波に 追いかけられた。", "Was chased by a wave."), N("8秒に 1回 追いかけられて、全部 負けた。波は つかれないのが ずるくて 楽しい。", "Chased once every 8 seconds, and I lost every time. Waves never get tired: unfair, and fun."), N("波と おにごっこ して、負けた！", "I played tag with the waves and lost!"), 5),
      E("castle", N("おもちの 形の 砂の お城を 作った。", "Built a sandcastle shaped like a rice cake."), N("自分に そっくりに できて、波に こわされる 前に おじぎ した。", "It looked just like me, so I bowed to it before the waves took it."), N("砂で 自分を 作ったよ。そっくり！", "I made myself out of sand. Spitting image!"), 5),
      E("shell", N("貝がらを 耳に 当てた。", "Held a shell to my ear."), N("貝がらから 海の 音。となりに 本物が あるのに、こっちの 海が 好きに なった。", "I heard the sea in a shell. The real one was right there, and I still liked the shell's better."), N("貝がらから 海の 音が したよ。", "I heard the sea inside a shell."), 4, "shell"),
    ],
  }),
  S("pier", "nature", "seaside", [900, 480], "pier", 2, {
    name: N("52まいの さんばし", "The 52-Plank Pier"),
    blurb: N("海の 上を 歩ける さんばし。", "A pier for walking out over the sea."),
    about: N("海に つき出た 木の さんばし。板は 52枚。先っぽに 立つと、海の 真ん中に いる 気分に なれる。", "A wooden pier out over the sea, 52 planks long. At the very end you feel you are standing in the middle of the sea."),
    hours: N("風の 日は ゆれるよ", "Wobbly on windy days"),
    reviews: [
      V("whale", 5, "さんばしの 先で かくれんぼ した。すぐ 見つかった。", "I played hide-and-seek off the end of the pier. I was found at once."),
      V("penguin", 4, "まっすぐな さんばし。姿勢が よい。腹すべりは して いない。", "A straight pier. Good posture. I did not slide on my belly."),
      V("lighthouse", 5, "船が 見える。船が 見える。船が 見える。", "You can see ships. You can see ships. You can see ships."),
    ],
    leave: [
      N("さんばしの 先っぽまで 行ってくるね。", "Off to the very end of the pier."),
      N("海の 上を 歩いてくる！ 落ちないよ。", "I'm going to walk out over the sea! I won't fall in."),
    ],
    events: [
      E("planks", N("板を 数えながら 先っぽまで 歩いた。", "Walked to the end, counting the planks."), N("52枚目で 海が 全部 自分の ものに なった 気が した。帰りに 52枚 返した。", "At plank 52 the whole sea felt like mine. On the way back I returned it, plank by plank."), N("さんばしの 板、52枚 あったよ！", "The pier has 52 planks!"), 4),
      E("fish", N("板の すき間から 魚を 見た。", "Watched a fish through a gap in the planks."), N("魚も こっちを 見てた。先に 目を そらして 負けた。いい 勝負 だった。", "The fish stared back. I looked away first and lost. It was a good match."), N("魚と 目が 合ったよ。", "A fish and I locked eyes."), 4),
      E("boat", N("遠くの 船に 手を ふった。", "Waved at a boat far away."), N("船が ぼーって 鳴らして くれて、返事だと 思う ことに した。", "The boat hooted, and I decided that was its answer."), N("船に 手を ふったら、ぼーって 言ったよ！", "I waved at a boat and it went 'hoot'!"), 5, "feather"),
    ],
  }),

  // ---------------------------------------------------------------- friends' places (public/cast.js)
  S("owl", "friend", "forest", [120, 340], "forest2", 1, {
    name: N("よるの としょかん", "The Night Library"),
    blurb: N("ふくろうの いる 森の 図書館。", "Owl's library in the forest."),
    about: N("大きな 木の 中の 図書館。本は 2000冊。昼は ふくろうが ねむいので、質問は 小さい 声で。", "A library inside a great tree, with 2,000 books. By day Owl is sleepy, so ask your questions quietly."),
    hours: N("夜が 本番", "Really a night place"),
    reviews: [
      V("astronaut", 5, "夜 2時に 手を ふると、ふり返して くれる。", "Wave at 02:00 and it waves back."),
      V("dj", 3, "静かすぎる。でも 毎週 手紙が 来るよ。", "Far too quiet. But I do get a letter every week."),
      V("koala", 4, "起きてる 時間が 合わない。メモを 置いてきた。", "We are never awake at the same time. I left a note."),
    ],
    leave: [
      N("ふくろうの 図書館で 本を 読んでくるね。", "Off to read a book at Owl's library."),
      N("静かに してくるから、心配 しないでね。", "I'll be quiet in there, so don't worry."),
    ],
    events: [
      E("smallprint", N("ふくろうと 最後の ページの 小さい 字を 読んだ。", "Read the small print on the last page with Owl."), N("小さい 字を 最後まで 読んだ。おちは なかった。ふくろうが 満足 そうで、こっちも 満足。", "We read the small print to the very end. There was no twist. Owl was satisfied, so I was too."), N("小さい 字、全部 読んできたよ！", "I read all the small print!"), 4),
      E("find", N("ねむそうな ふくろうに 本の 場所を 聞いた。", "Asked a sleepy Owl where a book was."), N("半分 ねてるのに、すぐ 場所が 分かって かっこよかった。", "Half asleep, and it still knew at once. So cool."), N("ふくろう、ねながら 本を 見つけて くれたよ。", "Owl found the book in its sleep."), 5, "feather"),
      E("shh", N("難しい 質問を したら「しーっ」と 言われた。", "Asked a hard question and got a 'shh'."), N("答えの 代わりの「しーっ」が、なんだか かっこよく 聞こえた。", "A 'shh' instead of an answer somehow sounded very wise."), N("「しーっ」って 言われちゃった！", "I got shushed!"), 4),
    ],
  }),
  S("hedgehog", "friend", "forest", [110, 470], "forest2", 2, {
    name: N("まるたの おうち", "The Log House"),
    blurb: N("ハリネズミと キノコの 丸太の 家。", "Hedgehog and Mushroom's home in a log."),
    about: N("たおれた 丸太の 中の おうち。ハリネズミと キノコが 住んでいる。落ち葉は 勝手に 集まる。げんかんは 丸い。", "A home inside a fallen log, shared by Hedgehog and Mushroom. The leaves collect themselves. The front door is round."),
    hours: N("近づく ときは ゆっくり", "Approach slowly"),
    reviews: [
      V("cactus", 5, "ハグ できる 友だちの 家。1年に 1回。痛い。", "Home of the friend I can hug. Once a year. Ow."),
      V("fox", 2, "いたずらが 全部 針に ささった。しっぽは 気に しないで。", "Every prank got stuck on the spines. Never mind the tail."),
      V("balloon", 4, "すてきな 家。2メートル はなれて 見た。", "A lovely home. I admired it from two metres away."),
    ],
    leave: [
      N("ハリネズミの おうちに 遊びに 行ってくるね。", "Off to visit Hedgehog's house."),
      N("落ち葉集め、手伝ってくる！", "I'm going to help collect leaves!"),
    ],
    events: [
      E("leaves", N("落ち葉集めを 手伝った。", "Helped collect leaves."), N("葉っぱが 勝手に ハリネズミの 背中に 集まって、笑っちゃった。", "The leaves collected themselves on Hedgehog's back, and I giggled."), N("落ち葉は ハリネズミの 背中に 集まったよ。", "The leaves all gathered on Hedgehog's back."), 5, "leaf"),
      E("highfive", N("うでを のばして そーっと ハイタッチ した。", "A careful high-five at arm's length."), N("ちくって しなかった。二人で「やった」って 小さく 言った。", "No prickle. We both whispered 'yes!'"), N("ハリネズミと そーっと ハイタッチ したよ。", "I high-fived Hedgehog, very gently."), 5),
      E("mushroom", N("キノコが 昨日と ちがう すみに いた。", "Mushroom was in a different corner from yesterday."), N("「前から ここだよ」って 言われて、そうかもって 思っちゃった。", "It said 'I've always been here', and I nearly believed it."), N("キノコが 動いてた。でも「動いてない」って。", "Mushroom had moved. It says it hadn't."), 4),
    ],
  }),
  S("panda", "friend", "forest", [260, 560], "forest3", 2, {
    name: N("しずかな キッチン", "The Quiet Kitchen"),
    blurb: N("一言も しゃべらない パンダの 台所。", "The kitchen of a panda who never says a word."),
    about: N("竹林の 中の キッチン。パンダは 一言も しゃべらない。手順 2と 3の 間に お昼ねが ある。", "A kitchen in the bamboo grove. Panda never says a word. Between step 2 and step 3 there is a nap."),
    hours: N("「早く」は 禁止", "No saying 'quickly'"),
    reviews: [
      V("chef", 4, "静かに して みた。9秒 もった。", "I tried being quiet. I lasted nine seconds."),
      V("rocket", 3, "11分 じっと した。人生で 一番 長い。", "I sat still for 11 minutes. The longest of my life."),
      V("carnival", 2, "静かすぎる。何か かくして いる。…おやつの におい！", "Too quiet. It is hiding something. …I smell snacks!"),
    ],
    leave: [
      N("パンダの キッチンに 行ってくるね。静かに するよ。", "Off to Panda's kitchen. I'll be quiet."),
      N("パンダの 料理、見せて もらってくる。", "I'm going to watch Panda cook."),
    ],
    events: [
      E("note", N("だまって 料理を 見て、メモを もらった。", "Watched the cooking in silence and was handed a note."), N("メモには「ひとつまみ」って 書いて あって、宝物に したい。", "The note said 'one pinch'. I want to keep it for ever."), N("パンダから メモを もらったよ。「ひとつまみ」！", "Panda gave me a note. 'One pinch'!"), 5, "note"),
      E("nap", N("手順 2と 3の 間で いっしょに 昼ねを した。", "Napped together between step 2 and step 3."), N("湯気の においで ねた。起きたら 手順 3だった。昼ねも 料理の うち みたい。幸せ。", "I fell asleep in the smell of steam and woke at step 3. Napping is part of the recipe, it seems. Bliss."), N("料理の とちゅうで お昼ね してきた。", "I had a nap in the middle of the cooking."), 5),
      E("nod", N("できた 料理を 食べたら、パンダが 1回 うなずいた。", "Ate what Panda made, and Panda nodded once."), N("うなずいて もらえて、胸が ぽかぽか した。おいしかった。", "That one nod made my chest go warm. It was delicious."), N("パンダが うなずいて くれたよ。1回！", "Panda nodded at me. Once!"), 5),
    ],
  }),
  S("lighthouse", "friend", "seaside", [860, 150], "cliff", 1, {
    name: N("3かい とうだい", "The Three-Times Lighthouse"),
    blurb: N("同じ ことを 3回 言う 灯台。", "The lighthouse that says everything three times."),
    about: N("がけの 上の しましまの 灯台。階段は 99段。灯台は 船を 数えるのが 好きで、今は 48211そう。", "The striped lighthouse on the cliff. 99 steps up. It loves counting ships: 48,211 so far."),
    hours: N("きりの 日は 大いそがし", "Very busy on foggy days"),
    reviews: [
      V("whale", 5, "毎晩 おはなし する。小さい 声で。（ひびく）", "We chat every night. Quietly. (It echoes.)"),
      V("pirate", 4, "迷って ない。でも 毎晩 助かってる。", "I was not lost. But it helps, every night."),
      V("cuckoo", 3, "同じ ニュースを 3回 伝える。1回で よろしい。", "It reports the same news three times. Once will do."),
    ],
    leave: [
      N("灯台まで 行ってくるね。遠いけど がんばる！", "Off to the lighthouse. It's far, but I'll make it!"),
      N("灯台と 船を 数えてくるよ。", "I'm going to count ships with the lighthouse."),
    ],
    events: [
      E("welcome", N("「いらっしゃい」を 3回 言って もらった。", "Was told 'welcome' three times."), N("3回 かんげい されて、3倍 うれしかった。おじぎも 3回 した。首が つかれた。", "Welcomed three times, I was three times as happy. I bowed three times as well. My neck is tired."), N("いらっしゃい、いらっしゃい、いらっしゃいって！", "Welcome, welcome, welcome, it said!"), 5),
      E("ships", N("いっしょに 船を 数えた。", "Counted ships together."), N("4そう 数えたら「ありがとう」も 3回 言われて、てれちゃった。", "I counted 4, got thanked three times, and went all shy."), N("船を 4そう 数えたよ。48215そうめ！", "I counted 4 ships. That makes 48,215!"), 5, "shell"),
      E("walk", N("ここまでの 散歩の 話を した。", "Told Lighthouse all about the walk here."), N("灯台は 歩けないから、散歩の 話を 3回 した。3回目は 自分でも 感動 した。", "Lighthouse can't go for walks, so I told it about mine three times. By the third, even I was moved."), N("散歩の 話を したら、3回 聞かれたよ。", "I told it about my walk. It asked three times."), 5),
    ],
  }),
  S("windmill", "friend", "fields", [120, 800], "fields3", 2, {
    name: N("かぜまかせ ふうしゃ", "The Whichever-Way Windmill"),
    blurb: N("風向きで 意見が 変わる 風車。", "The windmill whose opinion turns with the wind."),
    about: N("チューリップ畑の 横の 風車。チューリップの 列は ものさしで 測って ある。風の ない 日は とても 静か。", "The windmill beside the tulip field. The tulip rows have been measured with a ruler. On a day without wind it is very quiet."),
    hours: N("風向き しだい だね", "Depends on the wind"),
    reviews: [
      V("balloon", 4, "毎朝 風の 予報を こうかん する。明日も 聞く。", "We swap wind forecasts every morning. We'll check again tomorrow."),
      V("sunflower", 3, "顔を 見たのは 2回 だけ。どっちも お昼。", "I have seen its face twice. Both times at noon."),
      V("pretzel", 4, "意見が…一言では 言えません。", "Its opinions… cannot be put in one word."),
    ],
    leave: [
      N("風車の ところまで 行ってくるね。", "Off to see the windmill."),
      N("チューリップ、まっすぐか どうか 見てくる。", "I'm going to check whether the tulips are straight."),
    ],
    events: [
      E("way", N("帰り道を 聞いたら、答えが 2つ あった。", "Asked the best way home and got two answers."), N("右も 左も「絶対 こっち」って 言われて、楽しく 迷った。", "Both right and left were 'definitely this way'. It was a fun kind of lost."), N("風車に 道を 聞いたら 2つ 教えて くれたよ。", "I asked Windmill the way and it told me two."), 4),
      E("tulips", N("チューリップの 列を いっしょに 測った。", "Measured a row of tulips together."), N("ぴったり まっすぐで、風車が くるって 1回 回った。うれしそう。", "Perfectly straight, and Windmill did one happy turn."), N("チューリップ、ぴったり まっすぐ だったよ！", "The tulips were perfectly straight!"), 5, "petal"),
      E("still", N("風が なくて、二人で 静かに 座った。", "No wind today, so we sat quietly together."), N("何にも 話さなくても、となりに いるだけで ほっと した。", "We said nothing at all, and just sitting side by side felt safe."), N("今日は 風が なくて、静かに してきたよ。", "No wind today, so we had a quiet time."), 4),
    ],
  }),
  // Amari House, from the sound novel "しわよせ" (public/games/shiwayose/): the house at the end of the road on the left,
  // for everything and everybody that did not divide evenly. Here it is a cosy place, a little crooked. The episode is
  // "horror-live" (public/shows/).
  S("amari", "play", "forest", [58, 545], "forest4", 2, {
    name: N("余りの 館", "Amari House"),
    blurb: N("だれも えらばなかった 物が 集まる、かたむいた 館。", "A crooked house for all the things nobody chose."),
    about: N("だれにも すすめられない、左の 道の 先。断られた かさ、片方だけの くつ下、半分の パンが 住んで いる。食堂では 火曜日から ずっと、カレーか 冷やし中華かを 相談 中。", "At the end of the road nobody recommends. Refused umbrellas, odd socks and half loaves live here. Since Tuesday, the dining room has been deciding: curry or cold noodles?"),
    hours: N("4時 44分は、ちょっと しずか", "A little quiet at 4:44"),
    reviews: [
      V("mushroom", 5, "かたむき、味が あります。ヴィンテージ。昨日 までは ありました。今日も あります。", "The tilt has character. Vintage. It was here yesterday. It is here today."),
      V("pirate", 5, "行き先を 断り つづけたら 着いた。人生で 初めて、迷わず 着いた！", "I refused every direction and arrived. The first time in my life I did not get lost!"),
      V("wizard", 4, "館が まっすぐに なる じゅ文を かけた。明日 まっすぐに なる。…後半は 忘れた。", "I cast a spell to straighten the house. It will be straight tomorrow. ...I forgot the second half."),
    ],
    leave: [
      N("左の 道が 気に なるんだ。ちょっと 行ってくる。…こわく ないよ。", "I keep thinking about the road on the left. Back soon. ...I'm not scared."),
      N("余りの 館に 行ってくるね。夕飯までに 決まると いいな。", "Off to Amari House. I hope they decide by supper."),
    ],
    events: [
      E("supper", N("カレーか 冷やし中華か、ぼくが 決める ことに なった。", "It fell to me to decide: curry or cold noodles."), N("みんなが ぼくを 見て、頭が 真っ白に なった。「半分ずつ」って 言ったら はくしゅが 起きて、むねが 熱く なった。", "Everybody looked at me and my mind went blank. I said 'half of each', and they clapped, and my chest went warm."), N("カレー 冷やし中華を 食べて きたよ。…おいしかった。", "I had curry cold noodles. ...They were good."), 5),
      E("umbrella", N("かさ立ての かさを、1本ずつ 開いて みた。", "Opened the umbrellas in the stand, one by one."), N("だれにも えらばれなかった かさが、ぱっと 開いて うれしそう だった。ぼくまで うれしかった。", "The umbrellas nobody chose popped open, and they looked glad. It made me glad too."), N("かさ、48本 開いて きた！ うでが ぷるぷる する。", "I opened 48 umbrellas! My arms are wobbling."), 4, "note"),
      E("door", N("2階の ろうかで、だれも いない 部屋の ドアが 開いた。", "Upstairs, the door of an empty room came open."), N("中に いたのは 風 だった。でも、手を つなげる だれかが いたら よかったな。", "It was only the wind in there. Still, I wished I'd had a hand to hold."), N("ただいま！ …ねえ、ちょっと 手 つないで。", "I'm home! ...Hey, hold my hand for a bit?"), 3, "feather"),
      E("stars", N("石だんに すわって、星を 見た。", "Sat on the stone steps and looked at the stars."), N("だれにも すすめられて ないのに、きれいだった。自分で 見つけた 気が して、うれしかった。", "Nobody had recommended them, and they were lovely. It felt as if I'd found them myself."), N("すごい 星だったよ。きみにも 見せたかった。", "There were so many stars. I wanted to show you."), 5, "leaf"),
    ],
  }, { since: "2026-12-24" }),
  S("sloth", "friend", "forest", [150, 650], "forest3", 2, {
    name: N("あしたの あしたの き", "The Day-After-Tomorrow Tree"),
    blurb: N("ゆっくりが 一番の ナマケモノの 木。", "The tree of a sloth who takes its time."),
    about: N("ナマケモノが ぶら下がって いる 大きな 木。ヨガの ポーズは 1季節に 1つ。返事は 明日の 明日。", "The big tree Sloth hangs in. One yoga pose per season. Answers come the day after tomorrow."),
    hours: N("明日の 明日で いい？", "Would the day after tomorrow do?"),
    reviews: [
      V("flamingo", 4, "一番の 生徒。わたしより 長く 立つのが くやしい。", "My best student. It holds the pose longer than I do, which stings."),
      V("rocket", 5, "せかせない ただ 一人の 相手。尊敬 してる。", "The only one I cannot hurry. Respect."),
      V("koala", 3, "かけっこの とちゅう。春から。もうすぐ 着く。", "We are in the middle of a race. Since spring. Nearly there."),
    ],
    leave: [
      N("ナマケモノの 木に 行ってくるね。ゆっくり してくる。", "Off to Sloth's tree. I'll take it slow."),
      N("ヨガの ポーズ、習ってくるよ。", "I'm going to learn a yoga pose."),
    ],
    events: [
      E("pose", N("ヨガの ポーズを 1つ、ずっと やった。", "Did one yoga pose, the whole visit."), N("1つ だけなのに、終わった ころには 心が しーんと した。", "Only one pose, and by the end my heart was perfectly still."), N("ヨガ してきたよ。ポーズは 1こ だけ！", "I did yoga. Just the one pose!"), 4),
      E("later", N("質問を したら「明日の 明日ね」と 言われた。", "Asked a question and was told 'the day after tomorrow'."), N("答えを 待つ 楽しみが できて、得した 気分。", "Now I have an answer to look forward to. I feel I came out ahead."), N("質問の 答えは あさって 来るって。", "The answer is coming the day after tomorrow."), 4),
      E("hang", N("いっしょに 枝から ぶら下がった。", "Hung from the branch together."), N("さかさまの 森は 新しい 森 みたいで、ずっと 見て いたかった。", "The forest upside down was like a brand-new forest. I could have looked for ever."), N("さかさまに ぶら下がってきたよ〜", "I hung upside down!"), 5, "leaf"),
    ],
  }),
  S("ramen", "friend", "town", [650, 565], "east1", 2, {
    name: N("きぶんの やたい", "The Whenever Stall"),
    blurb: N("気分で 開く ラーメンの 屋台。", "A ramen stall that opens when it likes."),
    about: N("ラーメンの 屋台。開く 時間は 決まって いない。かべの 決まりは 1つ:「写真より 先に 食え」。", "Ramen's stall. No fixed hours. One rule on the wall: 'eat first, photos later'."),
    hours: N("気分で 開くよ", "Open when it feels like it"),
    reviews: [
      V("chef", 5, "裏口から 通って いる。だれにも 言うな。", "I come in by the back door. Tell nobody."),
      V("pizza", 4, "かまの 熱さに 敬意。点数は つけて いる。", "Respect for the heat. I am keeping score."),
      V("donut", 3, "めんが のびる！ きんきゅう じたい です！", "The noodles are going soft! This is an emergency!"),
    ],
    leave: [
      N("ラーメンの 屋台に 行ってくるね。開いてると いいな。", "Off to the ramen stall. I hope it's open."),
      N("いい においが するから、食べてくる！", "Something smells good, so I'm off to eat!"),
    ],
    events: [
      E("open", N("閉まって いたのに、気分で 開けて くれた。", "It was closed, then it opened because it felt like it."), N("自分の ために 開けて くれた 気が した。「気分だ」って 言われた。それでも 特別。", "It felt as if it had opened just for me. 'I just felt like it,' it said. Still special."), N("屋台、気分で 開けて くれたよ！", "The stall opened because it felt like it!"), 5),
      E("eatfirst", N("写真を とる 前に 食べた。", "Ate before taking any photo."), N("「のびる 前に 食え！」って 言われて 急いだら、あつあつで おいしかった。", "'Eat before the noodles go soft!' it said, so I hurried. Piping hot and delicious."), N("のびる 前に 食べたよ。ほめられた！", "I ate before the noodles went soft. I got praised!"), 5),
      E("soup", N("スープの 話を 3分 聞いた。", "Listened to 3 minutes about soup."), N("3分 きっかりで 話が 終わって、めんも ちょうど できた。すごい。", "The talk ended at exactly 3 minutes, just as the noodles were done. Amazing."), N("スープの 話は 3分 ちょうど だったよ。", "The soup talk took exactly 3 minutes."), 4),
    ],
  }, { fee: 1, gives: { happiness: 12 } }),
  S("takoyaki", "friend", "town", [345, 568], "west1", 2, {
    name: N("まいにち おまつり やたい", "The Everyday Festival Stall"),
    blurb: N("あつあつ たこやきの お祭り 屋台。", "A festival stall of piping-hot takoyaki."),
    about: N("お祭りの たこやき 屋台。外は にこにこ、中は あつあつ。焼き上がる 間に 地球ぎを 回して だじゃれを 言う。", "The takoyaki stall of every festival. All smiles outside, scalding inside. Between batches it spins a globe and makes a pun."),
    hours: N("熱い うちが 花！", "Best while hot!"),
    reviews: [
      V("sushi", 4, "屋台は ちょっと…。ぼうしを かぶって 並んだわ。", "Street food, really… I queued in a hat."),
      V("taco", 5, "タコと タコス、似てるね！ 何回 聞いても おもしろい。", "Tako and taco, so alike! Funny every single time."),
      V("carnival", 5, "事件の におい…いや、ソースの におい！", "I smell a case… no, I smell sauce!"),
    ],
    leave: [
      N("たこやきの 屋台に 行ってくるね。やけど しないよ！", "Off to the takoyaki stall. I won't burn my tongue!"),
      N("お祭りの におい、してきた。行ってくる！", "I can smell a festival. I'm off!"),
    ],
    events: [
      E("hot", N("冷める 前に 食べて「あつっ」と なった。", "Ate one before it cooled and went 'hot!'"), N("熱くて はふはふ したけど、それが おいしいんだって 分かった。", "It was so hot I huffed and puffed, and I learned that is the tasty part."), N("あつあつ はふはふ！ でも おいしかった〜", "Hot, hot, huff, puff! But so tasty!"), 5),
      E("globe", N("地球ぎを 回すのを 見た。「ソーレ！」", "Watched the globe spin. 'Sore!'"), N("だじゃれは すべったけど、地球ぎが 落ちたのが おもしろかった。", "The pun flopped, but the globe falling off was so funny."), N("ソーレ！って 地球ぎを 回してたよ。", "'Sore!' it shouted, and spun the globe."), 4),
      E("flakes", N("かつおぶしが ゆらゆら 手を ふって いた。", "The bonito flakes were waving."), N("手を ふり返したら、もっと ゆれた 気が して うれしかった。", "I waved back, and I think they waved harder. That made me happy."), N("かつおぶしに 手を ふってきたよ。", "I waved at the bonito flakes."), 5),
    ],
  }, { fee: 1, gives: { happiness: 12 } }),
  // ---------------------------------------------------------------- the desert
  S("oasis", "nature", "desert", [775, 860], "desert2", 1, {
    name: N("ほんものの オアシス", "The Real Oasis"),
    blurb: N("砂の 真ん中の 小さな 水辺。", "A small pool in the middle of the sand."),
    about: N("さばくで ただ 一つの 水辺。ヤシの 木は 2本。遠くから 見ると 近く、近づくと 遠い。でも 本当に ある。", "The only water in the desert, with 2 palm trees. It looks near from far and far from near, but it is really there."),
    hours: N("かげが ある 間", "While there is shade"),
    reviews: [
      V("gelato", 5, "日かげと 水。さばくで とけずに すんだ。きせき。", "Shade and water. I did not melt in a desert. A miracle."),
      V("whale", 3, "海だと 聞いて 来た。足湯 だった。", "I was told it was the sea. It was a foot bath."),
      V("sunflower", 4, "お日さまが 近い。まぶしくて 最高。水も ある。", "The sun is close. Dazzling, wonderful. Water, too."),
    ],
    leave: [
      N("さばくの オアシスまで 行ってくるね。水、あるかな。", "Off to the desert oasis. I hope the water is there."),
      N("ヤシの 木の かげで ひと休み してくる。", "I'm going to rest in the shade of the palms."),
    ],
    events: [
      E("mirage", N("オアシスが 3つ 見えた。本物は 1つ だった。", "Saw three oases. Only one was real."), N("にせ物に 2回 飛びこんで、砂だらけで 笑っちゃった。", "I jumped into two fake ones and laughed, covered in sand."), N("オアシス、3つ あったよ。2つは 砂 だった！", "There were three oases. Two were sand!"), 4),
      E("shade", N("ヤシの かげで 水に 足を つけた。", "Dipped my feet in the water in the palm shade."), N("暑い ところの 冷たい 水って すごい。足が 先に 喜んで、頭は あとから 来た。", "Cold water in a hot place! My feet were delighted first. My head caught up a moment later."), N("足、ひんやり してきたよ〜", "My feet are all cool now!"), 5, "pebble"),
      E("footprints", N("砂に 足あとを つけて 歩いた。", "Walked along leaving footprints in the sand."), N("ふり返ると 全部 風で 消えて いて、ちょっと さみしくて おもしろかった。", "When I looked back the wind had taken them all. A bit sad, and funny."), N("足あと、全部 消えちゃった。", "All my footprints blew away."), 4),
    ],
  }),
  S("cactus", "friend", "desert", [605, 870], "desert2", 2, {
    name: N("フリーハグ うけつけ", "The Free Hugs Stand"),
    blurb: N("ハグは 無料。希望者は まだ ゼロ。", "Hugs are free. Takers so far: zero."),
    about: N("サボテンが「フリー ハグ」の 看板を 持って 立って いる。看板は 毎日 ぬりなおす。じょうだんは からからに かわいて いる。", "Cactus stands here with a 'free hugs' sign, repainted every day. The jokes are bone dry."),
    hours: N("水やりは 月に 1ぱい", "Watered once a month"),
    reviews: [
      V("hedgehog", 5, "年に 1回 ハグ する。「いたっ」「ありがとう」。", "We hug once a year. 'Ow.' 'Thank you.'"),
      V("balloon", 4, "じょうだんが 好き。3メートル はなれて 聞いた。", "I love the jokes. I listened from three metres away."),
      V("donut", 3, "きんきゅう！ ハグの 列が ゼロ人！ だれか！", "Emergency! The hug queue is zero people! Somebody!"),
    ],
    leave: [
      N("サボテンの ところに 行ってくる。ハグ できるかな。", "Off to see Cactus. I wonder if we can hug."),
      N("かわいた じょうだん、聞きに 行ってくるね。", "I'm going to hear some dry jokes."),
    ],
    events: [
      E("hug", N("そーっと ハグ した。ちょっと ちくっと した。", "Hugged very gently. It prickled a little."), N("ちくっと したけど、サボテンが うれしそうで、こっちまで うれしく なった。", "It prickled, but Cactus looked so happy that I was happy too."), N("ハグ してきたよ。ちくっ！ でも にこにこ。", "I got a hug. Prickle! But all smiles."), 5),
      E("joke", N("かわいた じょうだんを 5こ 聞いた。", "Heard five dry jokes."), N("全部 よく 分からなかったけど、いっしょに 笑えて 楽しかった。", "I didn't get any of them, but laughing together was fun."), N("じょうだん、からからで 水が ほしく なった。", "The jokes were so dry I needed water."), 4),
      E("sign", N("看板を ぬりなおすのを 手伝った。", "Helped repaint the sign."), N("ハートを 1こ かかせて もらえて、得意な 気持ちに なった。", "I got to paint one heart, and felt very proud."), N("看板に ハート かいてきたよ！", "I painted a heart on the sign!"), 5, "sticker"),
    ],
  }),
  S("pyramid", "friend", "desert", [700, 935], "desert2", 2, {
    name: N("むかしばなし ピラミッド", "The Story Pyramid"),
    blurb: N("4500さいの ピラミッドの 長い おはなし。", "Long stories from a 4,500-year-old pyramid."),
    about: N("ピラミッドは 4500さい。どの おはなしも「わしが 若い ころ」で 始まる。砂を 1つぶずつ 集めて いる。「新しい」は 禁句。", "Pyramid is 4,500 years old. Every story starts 'when I was young'. It collects sand one grain at a time. Never say 'new'."),
    hours: N("4500年 前から", "Since 4,500 years ago"),
    reviews: [
      V("owl", 4, "最後まで 聞いた。夜 だったから 起きて いた だけ。", "I listened to the end. It was night, so I was awake anyway."),
      V("volcano", 3, "どっちが 年上か、また 決まらなかった。落ち着いて いる。", "We failed again to settle who is older. I am calm."),
      V("pinata", 4, "予告編に したい。本編は 4500年 かかる。", "I want to make the trailer. The film would take 4,500 years."),
    ],
    leave: [
      N("ピラミッドの 昔話を 聞きに 行くね。長いよ。", "Off to hear Pyramid's old stories. They are long."),
      N("さばくの 三角まで 行ってくる！", "I'm off to the big triangle in the desert!"),
    ],
    events: [
      E("story", N("「わしが 若い ころ」の おはなしを 聞いた。", "Listened to a 'when I was young' story."), N("長くて とちゅうで ねちゃったけど、起きても まだ 続いてて 安心 した。", "It was so long I fell asleep, and it was still going when I woke. Comforting."), N("おはなし、まだ 終わって ないって。", "The story still isn't finished, apparently."), 4),
      E("grain", N("砂を 1つぶ 拾って わたした。", "Picked up one grain of sand and handed it over."), N("「これは いい つぶ じゃ」って ほめられて、すごく ほこらしかった。", "'A fine grain, this,' it said, and I felt so proud."), N("砂つぶを ほめられたよ。1つぶ！", "My grain of sand got praised. One grain!"), 5, "pebble"),
      E("triangle", N("三角の かげで すずんだ。", "Cooled off in the triangle's shadow."), N("かげまで 三角で、なんだか 守られてる 気が した。", "Even the shadow was a triangle. I felt somehow protected."), N("三角の かげ、ひんやり だったよ。", "The triangle's shadow was nice and cool."), 4),
    ],
  }),
  // ---------------------------------------------------------------- the snow village
  S("snowman", "friend", "snow", [105, 190], "snow2", 2, {
    name: N("ふゆの アイスやさん", "The Winter Ice-Cream Stand"),
    blurb: N("冬に アイスを 売る 雪だるまの 店。", "A snowman's shop that sells ice cream in winter."),
    about: N("ゆきの さとの アイス屋さん。去年 売れたのは 3こ。夏休みの 計画は 毎年 立てて、毎年 延期。", "The ice-cream stand of the snow village. Last year it sold 3 cones. The summer holiday is planned every year and postponed every year."),
    hours: N("春は お休み", "Closed in spring"),
    reviews: [
      V("gelato", 5, "れいとうこの 外で 会えた。ここは 全部 れいとうこ。", "We met outside a freezer. This whole place is a freezer."),
      V("donut", 4, "「きんきゅう！」と 電話 した。「だいじょうぶ」。だいじょうぶ だった。", "I rang: 'Emergency!' 'That sounds manageable.' It was."),
      V("volcano", 3, "手紙は 出す。会いには 行けない。とける から。", "I send letters. I cannot visit. It would melt."),
    ],
    leave: [
      N("ゆきの さとの アイス屋さんに 行ってくる。寒そう！", "Off to the ice-cream stand in the snow. Brr!"),
      N("冬の アイス、食べて みたいんだ。", "I want to try ice cream in winter."),
    ],
    events: [
      E("cone", N("雪の 中で アイスを 食べた。今年 1こ目 だって。", "Ate ice cream in the snow. The first sold this year."), N("寒いのに おいしくて、ふるえながら にこにこ しちゃった。", "It was cold and delicious, and I grinned while shivering."), N("ア、アイス、お、おいしかった…ぶるぶる。", "The i-ice cream was g-good… brr."), 5),
      E("plan", N("夏休みの 計画を いっしょに 考えた。", "Helped plan the summer holiday."), N("海の 絵を かいて わたした。「来年 使う」って。毎年 来年 みたいで、好き。", "I drew the sea for it. 'I'll use it next year,' it said. With Snowman it is always next year. I like that."), N("夏休みの 計画、今年も 延期 だって。", "The summer holiday is postponed again this year."), 4, "note"),
      E("scarf", N("マフラーを 巻き直して あげた。", "Re-tied its scarf for it."), N("「あったかい かんげいは 苦手」って 言われて、そっと 手を ふった。", "'I'm not good with warm welcomes,' it said, so I waved gently."), N("マフラー、きれいに 巻いて あげたよ。", "I tied the scarf nice and neat."), 4),
    ],
  }, { fee: 1, gives: { happiness: 12 } }),
  // The scene "face-manju" (the episode of that name, the lesson `faces-everywhere`, the badges manju-face-painter /
  // thing-namer / sorry-sayer): where the manju that nobody can eat comes from.
  S("volcano", "friend", "hills", [450, 180], "hotspring", 2, {
    name: N("まだ おこってない ゆ", "The Not-Angry-Yet Hot Spring"),
    blurb: N("きげんで お湯が わく 温泉 宿。", "A hot-spring inn heated by its owner's mood."),
    about: N("山の ふもとの 温泉 宿。お湯は かざんもちの きげんで わく。庭に 石の おおもちさま。おみやげは 顔つきの まんじゅう 12こ。食べられた 人は まだ いない。", "The inn at the foot of the mountains. Volcano Mochi's mood heats the water. A stone Great Mochi sits in the garden. The souvenir: 12 buns with faces. Nobody has eaten one yet."),
    hours: N("きげんが いい 間", "While the mood holds"),
    reviews: [
      V("ramen", 5, "湯気が いい。まんじゅうは…明日 食う。明日な。", "Good steam. The bun... I'll eat it tomorrow. Tomorrow."),
      V("donut", 4, "きんきゅう じたい：おみやげと 目が 合った。お湯は 最高。", "EMERGENCY: the souvenir looked at me. The water is superb."),
      V("pyramid", 4, "お湯は 認める。庭の おおもちさまは、わしより だいぶ 若いのう。", "I grant it the water. That Great Mochi in the garden is a good deal younger than I am."),
    ],
    leave: [
      N("かざんもちの 温泉に 行ってくる。おこって ないと いいな。", "Off to Volcano Mochi's hot spring. I hope it isn't angry."),
      N("温泉 まんじゅう、食べられるかな。いってきます！", "Will I manage to eat a hot-spring bun? Off I go!"),
    ],
    events: [
      E("bath", N("温泉に かたまで つかった。", "Soaked in the hot spring up to my shoulders."), N("ぽかぽかで とけそう だった。「のんびり しすぎないで」って 言われたのに、うとうと しちゃった。", "So toasty I nearly melted. I was told not to relax too much, and I nodded off anyway."), N("温泉、ぽかぽか だったよ〜。", "The hot spring was so toasty."), 5),
      E("manju", N("おみやげの まんじゅうと 目が 合った。", "Met the eyes of a souvenir bun."), N("にこって してて、どうしても かじれなかった。連れて 帰って、名前を 考えてる。", "It was smiling and I just couldn't bite it. I brought it home and I'm thinking of a name."), N("まんじゅう、食べられなかった…。", "I couldn't eat the bun..."), 4, "sticker"),
      E("statue", N("庭の おおもちさまに あいさつ した。", "Said hello to the Great Mochi in the garden."), N("石なのに にこにこ してて、ぼくも にこにこ 返した。見守られてる 気が して、ほっと した。", "It is stone and it was smiling, so I smiled back. I felt looked after, and it was a relief."), N("おおもちさまに あいさつ してきたよ。", "I said hello to the Great Mochi."), 4, "pebble"),
      E("egg", N("かざんもちの 頭で ゆでた 卵を もらった。", "Was given an egg boiled on Volcano Mochi's head."), N("あつあつで おいしかった。「おこって ないよ」って 言ってたけど、卵は かたゆで だった。", "Piping hot and delicious. 'I'm not angry,' it said, but the egg was hard-boiled."), N("ゆで卵 もらったよ。あつあつ！", "I got a boiled egg. Piping hot!"), 5),
    ],
  }, { since: "2026-12-21", fee: 1, gives: { happiness: 12 } }),
  S("rink", "play", "snow", [255, 150], "snow2", 1, {
    name: N("つるつる リンク", "Slippy-Slidey Rink"),
    blurb: N("つるつる すべる まん丸の 氷。", "A round sheet of ice to slide on."),
    about: N("ゆきの さとの 真ん中の スケート場。すべり方は 自由。おなかで すべる 人も いる（見て いない ことに する）。", "The rink in the middle of the snow village. Slide any way you like. Someone slides on their belly (we pretend not to see)."),
    hours: N("氷が ある 間", "While there is ice"),
    reviews: [
      V("penguin", 5, "すべって など いない。氷の 点検 です。おなかで。", "I was not sliding. I was inspecting the ice. With my belly."),
      V("flamingo", 4, "片足で 9時間 立った。両足だと 転ぶ。", "Stood on one leg for 9 hours. On two, I fall over."),
      V("fox", 4, "新雪は 好き。化けて すべったら しっぽで ばれた。", "I love fresh snow. I skated in disguise. My tail gave me away."),
    ],
    leave: [
      N("スケート場に 行ってくる。転ばないぞ！", "Off to the ice rink. I will not fall over!"),
      N("氷の 上で つるつる してくるね。", "I'm going to go slip-sliding on the ice."),
    ],
    events: [
      E("spin", N("くるくる 回って、止まれなく なった。", "Spun round and round and could not stop."), N("止まれなく なった。止まり方は 聞いて なかった。くるくるの まま 帰ろうかと 思って 笑った。", "I couldn't stop. Nobody had mentioned stopping. I thought about going home still spinning, and laughed."), N("くるくる…まだ 回ってる〜", "Round and round… I'm still spinning."), 5),
      E("fall", N("3回 転んで、4回目で すべれた。", "Fell over three times and slid on the fourth go."), N("おしりは 冷たかったけど、すべれた ときは 飛び上がるほど うれしかった。", "My bottom was cold, but when I finally slid I could have jumped for joy."), N("すべれたよ！ 4回目で！", "I did it! On the fourth go!"), 5),
      E("belly", N("おなかで すべって みた。", "Tried sliding on my tummy."), N("すーっと どこまでも 行けて、もちで よかったって 思った。", "I glided on and on, and felt glad to be a mochi."), N("おなかで すーっ！ て してきた。", "I went whoosh on my tummy!"), 5),
    ],
  }),
].map((spot) => Object.freeze(spot)));

const BY_ID = new Map(SPOTS.map((spot) => [spot.id, spot]));

/** One spot, or null for an id that is not in the catalogue. */
export const spotOf = (id) => BY_ID.get(String(id)) ?? null;

/** Whether a spot is on the map on the day `today` ("YYYY-MM-DD"). */
export const openOn = (spot, today) => !spot.since || spot.since <= today;

/** The spots that are on the map on the day `today`. */
export const spotsOn = (today) => SPOTS.filter((spot) => openOn(spot, today));
