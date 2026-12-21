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
//   gives     optional: { happiness, fullness } the visit gives; else the category's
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
// Japanese is for young children: kana, with spaces between words, numbers as digits. No emoji, no real brands.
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
    blurb: N("ブランコと すべりだいの ある こうえん。", "A park with swings and a slide."),
    about: N("まちの こうえん。ブランコは 2つ、すべりだいは 1つ。すなばの やまは だれかが まいにち つくりなおしている。", "The town park: two swings, one slide, and a sand hill that somebody rebuilds every day."),
    hours: N("いつでも あそべるよ", "Always open for play"),
    reviews: [
      V("rocket", 2, "すべりだいで 3びょうも まった。ながい。", "Waited 3 whole seconds for the slide. Too long."),
      V("sloth", 5, "ブランコを 1かい こいだ。まだ ゆれてる。", "Pushed the swing once. It is still swinging."),
      V("flamingo", 4, "かたあしで たつのに ちょうど いい しばふ。", "The lawn is just right for standing on one leg."),
    ],
    leave: [
      N("こうえんで ブランコに のってくるね。まっててね！", "Off to ride the swings at the park. Wait for me!"),
      N("すべりだい、きょうは なんかい すべれるかな。", "I wonder how many times I can slide today."),
    ],
    events: [
      E("swing", N("ブランコに のった。", "Rode the swing."), N("そらに とどきそう だったのに、ブランコが まいかい つれもどす。くやしくて わらった。", "I nearly touched the sky, but the swing fetched me back every time. So annoying I laughed."), N("ブランコで そらまで とんだ きぶん！", "On the swing I felt like I flew to the sky!"), 5),
      E("slide", N("すべりだいを 11かい すべった。", "Went down the slide 11 times."), N("11かいめが いちばん はやかった。12かいめは かいだんに まけた。あしが ぷるぷるで ほこらしい。", "The 11th was the fastest. The 12th was won by the stairs. My legs are wobbly and proud."), N("すべりだい、11かいも すべっちゃった！", "I went down the slide 11 times!"), 5),
      E("sand", N("すなばで やまを つくって なまえを つけた。", "Built a hill in the sandpit and gave it a name."), N("やまに なまえを つけたら、おわかれが ちょっと さみしく なっちゃった。", "Once the hill had a name, saying goodbye made me a little sad."), N("すなの やまに なまえを つけたよ。ひみつ！", "I named a sand hill. The name's a secret!"), 4),
    ],
  }),
  S("fountain", "play", "town", [520, 470], "center", 2, {
    name: N("ぴゅーっと ひろば", "Whoosh Square"),
    blurb: N("みずが ぴゅーっと あがる ひろば。", "A square where the water shoots up."),
    about: N("まちの まんなかの ひろば。ふんすいは 10ぷんに 1かい たかく あがる。ベンチは いつも だれかの ひるねで うまっている。", "The square at the heart of town. Every 10 minutes the fountain jumps high. The bench is always taken by somebody's nap."),
    hours: N("10ぷんに 1かい、ぴゅー", "A big splash every 10 min"),
    reviews: [
      V("cuckoo", 5, "10ぷん ちょうどに あがる。じかんに せいかくで よろしい。", "It rises every 10 minutes exactly. Punctual. Good."),
      V("donut", 3, "みずが かかった！ きんきゅう じたい です！", "I got splashed! This is an emergency!"),
      V("koala", 4, "ベンチの ねごこちが いい。22じかん ねた。", "The bench is good for sleeping. I slept 22 hours."),
    ],
    leave: [
      N("ふんすい ひろばまで おさんぽ してくるね。", "Just a little walk to Fountain Square."),
      N("ふんすいが あがる ところ、みてくる！", "I'm going to watch the fountain jump!"),
    ],
    events: [
      E("splash", N("ふんすいが あがるのを まって、みずを あびた。", "Waited for the fountain and got splashed."), N("10ぷん まって、3びょうで びしょびしょ。まった かいが あった。もう 10ぷん まつ。", "Ten minutes of waiting, three seconds of soaking. Worth it. I'm waiting ten more."), N("ふんすいで びしょびしょ！ たのしかった〜", "Soaked by the fountain! So much fun!"), 5),
      E("wish", N("ふんすいに ねがいごとを した。", "Made a wish at the fountain."), N("ねがいごとは ないしょ。でも きみの ことだよ。あと、おやつの ことも ちょっと。", "My wish is a secret. But it's about you. And a little bit about snacks."), N("ねがいごと してきたよ。ないしょ！", "I made a wish. It's a secret!"), 4),
      E("bench", N("ベンチで ひなたぼっこを した。", "Sat in the sun on the bench."), N("ベンチは だれかの ひるねで まんいん。はしっこ 10センチの ひなたで、かった きぶん。", "The bench was full of somebody's nap. I got the last 10 centimetres of sun and felt like a winner."), N("ベンチで ぽかぽか してきたよ。", "I got all warm on the bench."), 4, "feather"),
    ],
  }),

  // ---------------------------------------------------------------- shops
  S("mall", "shop", "town", [610, 450], "east1", 1, {
    name: N("もちもちモール", "Mochi Mall"),
    blurb: N("まちで いちばん おおきな おみせ。", "The biggest shop in town."),
    about: N("2かいだての ショッピング センター。エスカレーターは 1だい だけで、のぼりと くだりを こうたいで やっている。ししょくが にんき。", "A two-storey shopping centre. Its one escalator takes turns going up and down. The free tastings are famous."),
    hours: N("エスカレーターの きぶんしだい", "Depends on the escalator"),
    reviews: [
      V("peacock", 5, "ぜんぶ かった。おなじ ものを もう 1つ かった。", "I bought everything. Then I bought it all again."),
      V("sushi", 2, "ねふだが ついている。じかでは ないのね。", "There are price tags. Not market price, then."),
      V("pizza", 4, "かいものは 41びょうで おわった。ひるごはんは 3じかん。", "Shopping took 41 seconds. Lunch took three hours."),
    ],
    leave: [
      N("モールで ししょく してくるね。たのしみ！", "Off to the mall for the tastings. Can't wait!"),
      N("エスカレーター、きょうは のぼりかな、くだりかな。", "Will the escalator be going up or down today?"),
    ],
    events: [
      E("escalator", N("エスカレーターで 3かい のぼって おりた。", "Rode the escalator up and down 3 times."), N("うごく かいだんって すごい。あるいて ないのに ついた。えらく なった きが した。", "Moving stairs are amazing. I arrived without walking. I felt very important."), N("エスカレーター、3かいも のっちゃった！", "I rode the escalator 3 times!"), 5),
      E("hat", N("おおきすぎる ぼうしを かぶってみた。", "Tried on a hat far too big."), N("まえが まっくらで、かがみも みえなかった。にあってたと おもう ことに した。", "It went so dark I couldn't even see the mirror. I have decided it suited me."), N("ぼうしが おおきすぎて まっくら だったよ！", "The hat was so big it went all dark!"), 4),
      E("sample", N("ししょくを たべて、もう 1しゅう した。", "Had a free taste, then went round again."), N("2かいめも「はじめて です」って かおを した。どきどき した。", "The second time I made an 'it's my first time' face too. My heart was pounding."), N("ししょく、おいしかった〜。2かい たべたの ないしょね。", "The tasting was yummy. Don't tell: I had it twice."), 5, "sticker"),
    ],
  }, { fee: 2, gives: { happiness: 14, fullness: 10 } }),
  S("bakery", "shop", "town", [428, 632], "home", 2, {
    name: N("もちふわ ベーカリー", "The Mochi-Soft Bakery"),
    blurb: N("やきたての においが する パンやさん。", "A bakery that smells of fresh bread."),
    about: N("あさ いちばんに あく パンやさん。まどには パンが 24こ ならんでいて、ひるには 0こに なる。ドアの ベルが いい おと。", "The first shop to open in the morning. 24 loaves sit in the window, and by noon there are none. The door bell has a lovely ring."),
    hours: N("ひるには うりきれ", "Sold out by noon"),
    reviews: [
      V("croissant", 3, "あさ 10じ まえに あくのは はやすぎる。たぶんね。", "Opening before 10:00 is too early. Perhaps."),
      V("pretzel", 4, "むすびめが きれい。おいしいか どうかは…ふくざつ。", "Lovely knots. Whether it tastes good is… complicated."),
      V("chef", 5, "トーストに 14こうてい いらないと しった。ないしょだ。", "I learned toast does not need 14 steps. Tell nobody."),
    ],
    leave: [
      N("パンやさんで やきたてを たべてくるね！", "Off to the bakery for something fresh from the oven!"),
      N("いい においが するから、ちょっと いってくる。", "It smells so good that I have to go and look."),
    ],
    events: [
      E("bun", N("やきたての まるい パンを たべた。", "Ate a round bun fresh from the oven."), N("あつあつ ふわふわで、じぶんに にてた。たべる まえに ちょっと あやまった。おいしかった。", "Hot, fluffy, and a lot like me. I said a little sorry before I ate it. Delicious."), N("やきたての パン、ふわふわ だったよ〜", "The fresh bun was so fluffy!"), 5),
      E("bell", N("ドアの ベルを ならして はいった。", "Rang the door bell on the way in."), N("ちりんが うれしくて、いちど でて もう 1かい はいった。みられてた。てれた。", "The 'ting' made me so happy I went out and came in again. Somebody saw. I went all shy."), N("ちりんって ベルが なったよ！", "The bell went 'ting'!"), 4),
      E("window", N("まどの パンを かぞえたら 24こ あった。", "Counted the loaves in the window: 24."), N("かぞえて いる あいだに 1こ うれて、さいしょから かぞえなおした。", "One sold while I was counting, so I started again from one."), N("パンを かぞえてきたよ。23こ だった！", "I counted the bread. There were 23!"), 4),
    ],
  }, { fee: 1, gives: { happiness: 10, fullness: 12 } }),

  // ---------------------------------------------------------------- scenery
  S("pond", "nature", "town", [560, 612], "southeast", 2, {
    name: N("ケロケロ いけ", "Ribbit Pond"),
    blurb: N("はすの はっぱが うかぶ しずかな いけ。", "A quiet pond with floating lily pads."),
    about: N("まちの はずれの ちいさな いけ。はすの はっぱは 7まい。カエルが 1ぴき いて、あいさつ すると 3びょう あとに へんじを する。", "A small pond at the edge of town with 7 lily pads and one frog, who answers a hello 3 seconds later."),
    hours: N("カエルが おきて いれば", "When the frog is awake"),
    reviews: [
      V("whale", 4, "ちいさい うみ。はいろうと して、やめた。", "A small sea. I thought about getting in. I did not."),
      V("mushroom", 5, "しめりけが ちょうど いい。きのうから ここに いる。", "The damp is just right. I have been here since yesterday."),
      V("gelato", 4, "みずべの ひかげは たすかる。とけずに すんだ。", "A shady bank is a lifesaver. I did not melt."),
    ],
    leave: [
      N("いけの カエルに あいさつ してくるね。", "Off to say hello to the frog at the pond."),
      N("はすの はっぱ、きょうは なんまい かな。", "How many lily pads will there be today?"),
    ],
    events: [
      E("frog", N("カエルに あいさつ した。", "Said hello to the frog."), N("3びょう あとに「ケロ」。まってる 3びょうが どきどき した。ともだちって まつ ことかも。", "Three seconds later: 'ribbit'. Those three seconds were thrilling. Maybe friendship is waiting."), N("カエルと ともだちに なったよ。ケロ！", "I made friends with the frog. Ribbit!"), 5),
      E("face", N("みずに うつった じぶんの かおを みた。", "Looked at my own face in the water."), N("へんな かおを 9こ した。みずの なかの じぶんの ほうが じょうずで、ちょっと くやしい。", "I pulled 9 silly faces. The me in the water did them better, which stings a little."), N("いけに うつった かお、ぷるぷる だった！", "My face in the pond was all wobbly!"), 4),
      E("float", N("はっぱの よこで ぷかぷか うかんだ。", "Floated beside the lily pads."), N("なんにも しないで うかぶの、さいこうに ぜいたく だった。", "Floating and doing nothing at all felt like the greatest luxury."), N("ぷかぷか してきたよ。なんにも してない！", "I floated about. I did nothing at all!"), 4, "petal"),
    ],
  }),
  S("meadow", "nature", "fields", [300, 740], "fields1", 2, {
    name: N("ごろごろ はらっぱ", "Roly-Poly Meadow"),
    blurb: N("ごろごろ ころがれる ひろい はらっぱ。", "A wide meadow made for rolling."),
    about: N("みなみの ひろい はらっぱ。さかは ゆるくて、ころがると 12かい まわって とまる。よつばの クローバーが どこかに ある らしい。", "A wide meadow to the south. Roll down its gentle slope and you turn 12 times before you stop. A four-leaf clover is said to be in here somewhere."),
    hours: N("いつでも ひらいてるよ", "Always open"),
    reviews: [
      V("rocket", 3, "はっしゃには ひろさが たりる。カウントは まだ 3。", "Wide enough for a launch. The count is still at 3."),
      V("sunflower", 5, "おひさまが よく みえる。いちにち ずっと みてた。", "You can see the sun so well. I watched it all day."),
      V("hedgehog", 4, "ころがったら はっぱが いっぱい ついた。あつめる てまが ない。", "I rolled and got covered in leaves. Saves collecting them."),
    ],
    leave: [
      N("はらっぱで ごろごろ してくるね！", "Off to roll around in the meadow!"),
      N("よつばの クローバー、さがしてくる。", "I'm going to look for a four-leaf clover."),
    ],
    events: [
      E("roll", N("さかを ごろごろ ころがった。", "Rolled down the slope."), N("12かいで とまったのに、そらは まだ まわってた。まけた きが して わらっちゃった。", "I stopped after 12 turns, but the sky kept going. I felt beaten, and laughed."), N("ごろごろ 12かいてん してきた！", "I rolled over 12 times!"), 5),
      E("butterfly", N("ちょうちょを おいかけて、まけた。", "Chased a butterfly and lost."), N("まけたのに、ちょうちょが あたまに とまった。どっちの かちか わからなくて うれしい。", "I lost, and then it landed on my head. I no longer know who won, and I love that."), N("ちょうちょと かけっこ したよ。まけた！", "I raced a butterfly. I lost!"), 4),
      E("clouds", N("ねころんで くもを みた。", "Lay down and watched the clouds."), N("おにぎりの くもを みつけたら おなかが なった。くもが にげた きが する。ごめんね。", "I found a rice-ball cloud and my tummy rumbled. I think the cloud ran away. Sorry."), N("おにぎりの くもを みつけたよ。", "I found a rice-ball cloud."), 4, "clover"),
    ],
  }),
  S("flower-field", "nature", "fields", [200, 880], "fields2", 2, {
    name: N("しましま はなばたけ", "The Stripy Flower Field"),
    blurb: N("ピンクと きいろの はなが いっぱい。", "Pink and yellow flowers everywhere."),
    about: N("ピンクと きいろの はなが ならぶ はたけ。ハチは 9ひき はたらいていて、みんな いそがしいので だれも さされない。", "A field of pink and yellow flowers. Nine bees work here, all far too busy to sting anyone."),
    hours: N("ハチの しごとちゅう", "While the bees are at work"),
    reviews: [
      V("sakura", 3, "きれい。でも 2しゅうかん いじょう さくのは ずるい わ。", "Pretty. But blooming for more than two weeks is cheating."),
      V("windmill", 5, "れつが まっすぐ。はかった。まっすぐ だった。", "The rows are straight. I measured. They were straight."),
      V("painter", 4, "いろが おおすぎて えらべない。ぜんぶ ぬった。", "Too many colours to choose from. I painted them all."),
    ],
    leave: [
      N("はなばたけで いい におい かいでくるね。", "Off to the flower field for a good sniff."),
      N("きょうは はなの かんむり つくれるかな。", "Maybe I can make a flower crown today."),
    ],
    events: [
      E("sneeze", N("はなの においを かいで、くしゃみを した。", "Sniffed a flower and sneezed."), N("くしゃみで はなびらが まった。きれいで もう 1かい したかったのに、でなかった。", "My sneeze made the petals fly. So pretty I wanted another go, but no sneeze would come."), N("はくしょん！って はなびらが とんだよ。", "Achoo! And the petals flew."), 4, "petal"),
      E("crown", N("はなの かんむりを つくった。", "Made a flower crown."), N("かぶったら えらく なった きが して、しずかに あるいた。", "Wearing it made me feel grand, so I walked very quietly."), N("はなの かんむり、つくってきたよ！", "I made a flower crown!"), 5),
      E("bee", N("ハチと ていねいに すれちがった。", "Passed a bee, very politely."), N("おたがい おじぎを した きが する。どきどき したけど うれしい。", "I think we bowed to each other. Scary, but nice."), N("ハチに「どうぞ」って みちを ゆずったよ。", "I said 'after you' to a bee."), 4),
    ],
  }),
  // The field of the episode "somewhere-field" (public/shows/): the same grass, clover and evening chime. The lesson
  // "fuzzy-memory" (public/study/) is about why nobody remembers the way, and three badges at the フリマ come from it.
  S("somewhere-field", "nature", "fields", [52, 940], "far2", 2, {
    name: N("どこかの はらっぱ", "The Somewhere Field"),
    blurb: N("みちを おぼえられない、ひろい はらっぱ。", "A wide field whose way nobody can remember."),
    about: N("はたけの ずっと さき。くさは せより たかく、はしっこは みえない。かえると なぜか みちを わすれる。かわが あるか、きが なんぼんかは、きく ひとで ちがう。", "Far past the fields. The grass is taller than you and no edge is in sight. Once home, you somehow forget the way. Whether there is a river, and how many trees, depends on who you ask."),
    hours: N("ゆうがたの チャイムまで", "Until the evening chime"),
    reviews: [
      V("mochi", 4, "たしかに いった。しょうこは かんむり 1こ。ちょうさは つづく。", "I was definitely there. Evidence: one crown. The investigation continues."),
      V("rocket", 3, "かわは ある。きは 1ぽん。しろもちは みとめない。", "There IS a river. ONE tree. Mochi will not admit it."),
      V("mushroom", 5, "ひろびろ ワンルーム、かべ なし。ばしょは ごあんない できません。", "A spacious single room, no walls. I am unable to show you where it is."),
    ],
    leave: [
      N("あの はらっぱ、きょうは みつかる きが する。いってくる！", "I think I can find that field today. Off I go!"),
      N("みぎ、ひだり、みぎ…の はず。はらっぱに いってくるね。", "Right, left, right... I think. Off to the field."),
    ],
    events: [
      E("tall", N("せより たかい くさを かきわけて、はらっぱに でた。", "Pushed through grass taller than me and came out into the field."), N("ぱっと ひらけて、こえが でなかった。ひろすぎて ぼくが ちいさく なった みたいで、うれしかった。", "It opened up all at once and I had no voice. It was so wide I felt tiny, and I was glad."), N("はらっぱ、あったよ！ ほんとに ひろかった！", "The field was there! It really was huge!"), 5),
      E("crown", N("シロツメクサで かんむりを つくった。", "Made a crown out of white clover."), N("3びょうでは むりだった。でも ぼくが つくったから、ゆがんでても すき。", "Three seconds was impossible. But I made it myself, so I love it, wonky and all."), N("かんむり、つくれたよ。ちょっと ゆがんでる。", "I made a crown. It's a bit wonky."), 5, "clover"),
      E("chime", N("ねころんで くもを みてたら、チャイムが なった。", "Was on my back watching clouds when the chime rang."), N("かえりたく なかった。でも かえる うちが あるのも うれしくて、むねが きゅっと した。", "I didn't want to leave. But having a home to go back to felt good too, and my chest went tight."), N("チャイムが なったから かえって きたよ。ただいま。", "The chime rang, so I came home. I'm back."), 4),
      E("way", N("かえりみちで ふりかえったら、もう みちが わからなかった。", "Looked back on the way home and could no longer tell the road."), N("また いけるか わからなくて すこし こわい。でも きょう いった ことは、ぼくが おぼえてる。", "I'm a little scared I can't go again. But I will remember that I went today."), N("どうやって いったか、もう わすれちゃった。", "I've already forgotten how I got there."), 4, "leaf"),
    ],
  }, { since: "2026-12-18" }),
  // The fence of the episode "train-watching" (public/shows/): the crossing where Cuckoo and Koala waited three
  // hours for 4 seconds of train. The lesson "train-sleep" (public/study/) is why the clickety-clack makes you
  // sleepy, three badges at the フリマ come from it, and the toy rails they laid afterwards are the game レールつなぎ.
  S("crossing-fence", "nature", "seaside", [764, 424], "coastnorth", 2, {
    name: N("ふみきりの フェンス", "The Crossing Fence"),
    blurb: N("でんしゃを まつ、ふみきりの フェンス。", "The fence at the crossing, for train-watching."),
    about: N("うみべを はしる もちもち せんの ふみきり。フェンスの うしろで まつと、カンカン なって、みどりの でんしゃが 4びょうで とおる。フェンスには カタツムリが すんでいる。", "The crossing of the Mochi Line, which runs along the coast. Wait behind the fence: the bell rings and the green train goes by in 4 seconds. A snail lives on the fence."),
    hours: N("つぎは 10じ 42ふん", "Next train: 10:42"),
    reviews: [
      V("cuckoo", 5, "10じ 42ふんの でんしゃが 10じ 42ふんに くる。かんぺき です。", "The 10:42 train comes at 10:42. Perfect."),
      V("koala", 4, "フェンスの くい、もたれごこち よし。でんしゃは まだ みてない。", "The fence post is good to lean on. I have not seen the train yet."),
      V("sloth", 5, "フェンスの カタツムリと かけっこ した。いい しょうぶ だった。", "Raced the snail on the fence. It was close."),
    ],
    leave: [
      N("ふみきりで でんしゃを みてくるね。カンカン なるかな。", "Off to watch the train at the crossing. Will the bell ring?"),
      N("でんしゃ、きょうは なんびょう みられるかな。いってきます！", "How many seconds of train today? Off I go!"),
    ],
    events: [
      E("pass", N("カンカン なって、でんしゃが めの まえを とおった。", "The bell rang and the train went by right in front of me."), N("かぜが ぶわっと きて、4びょうで いっちゃった。みじかいのに、むねが まだ どきどき してる。", "A whoosh of wind, and in 4 seconds it was gone. So short, and my heart is still thumping."), N("でんしゃ みたよ！ 4びょう だった！", "I saw the train! It was 4 seconds!"), 5),
      E("wait", N("フェンスに つかまって、でんしゃを ずっと まった。", "Held on to the fence and waited and waited for the train."), N("くもと カタツムリを みてた。なにも こないのに、わくわくが ちっとも へらなかった。", "I watched the clouds and the snail. Nothing came, and I never got one bit less excited."), N("いっぱい まったよ。まつのも たのしかった。", "I waited a long time. Waiting was fun too."), 4, "feather"),
      E("wave", N("でんしゃに てを ふったら、うんてんしさんが ふりかえした。", "Waved at the train, and the driver waved back."), N("ぼくに ふって くれた！ いっしゅん だったけど、ともだちに なれた きが して うれしい。", "That wave was for ME! It was only a moment, but I feel we became friends, and I'm glad."), N("うんてんしさんが てを ふって くれたよ！", "The driver waved at me!"), 5),
      E("doze", N("ガタン ゴトンを きいて いたら、うとうと した。", "Listened to the clickety-clack and nodded off."), N("おとが きもちよくて、まぶたが おもく なった。でんしゃの おとって、こもりうた みたい。", "The sound felt so nice that my eyelids went heavy. A train sounds like a lullaby."), N("ガタン ゴトンで ねむく なっちゃった。", "The clickety-clack made me sleepy."), 4, "note"),
    ],
  }, { since: "2026-12-20" }),
  S("big-tree", "nature", "forest", [215, 400], "forest1", 1, {
    name: N("のっぽの どんぐりの き", "The Tall Acorn Tree"),
    blurb: N("もりで いちばん おおきな き。", "The biggest tree in the forest."),
    about: N("もりの いりぐちに たつ おおきな き。うでを ひろげて かこむと 14にんぶん。どんぐりは まいとし かぞえきれない ほど おちる。", "The big tree at the forest's edge. It takes 14 of us, arms out, to hug it. More acorns fall every year than anyone can count."),
    hours: N("300ねん まえから", "Since 300 years ago"),
    reviews: [
      V("koala", 5, "えだの ささえが よい。ほし 5つ。22じかん ねた。", "Good branch support. Five stars. Slept 22 hours."),
      V("pyramid", 3, "300さい？ わかいのう。わしが わかい ころはな…", "Three hundred years old? A youngster. Now, when I was young…"),
      V("owl", 4, "どんぐりの かずを しらべた。ちゅうしゃくは 2ページ。", "I looked up the number of acorns. The footnotes run to 2 pages."),
    ],
    leave: [
      N("おおきな きに あいに いってくるね。", "Off to visit the big tree."),
      N("どんぐり、きょうは いくつ おちてるかな。", "How many acorns will have fallen today?"),
    ],
    events: [
      E("hug", N("おおきな きに だきついた。", "Hugged the big tree."), N("うでが 13にんぶん たりなかった。きが わらった きが して、こっちも わらった。", "I was 13 huggers short. I think the tree laughed, so I laughed too."), N("おおきな きを ぎゅーって してきたよ。", "I gave the big tree a squeeze."), 5),
      E("bird", N("とりの こえを きいて、へんじを した。", "Heard a bird and answered it."), N("とりから へんじが きた。なにを やくそく したのか わからなくて、どきどき してる。", "The bird answered back. I have no idea what I just agreed to, and it's thrilling."), N("とりと おはなし してきたよ。ぴぴ！", "I had a chat with a bird. Tweet!"), 4),
      E("acorns", N("どんぐりを かぞえて、とちゅうで わからなく なった。", "Counted acorns and lost count."), N("37こ までは おぼえてる。そのあとは どんぐりが かった。", "I remember up to 37. After that the acorns won."), N("どんぐり 37こ… それとも 38こ？", "37 acorns… or was it 38?"), 4, "acorn"),
    ],
  }),
  S("lookout", "nature", "hills", [560, 330], "hill1", 1, {
    name: N("まめつぶ てんぼうだい", "The Tiny-Town Lookout"),
    blurb: N("まちが ぜんぶ みえる おか。", "A hill with a view of the whole town."),
    about: N("まちと うみが ぜんぶ みえる おか。ぼうえんきょうは 1だい。のぞくと じぶんの おうちが まめつぶ くらいに みえる。", "A hill where you can see the whole town and the sea. Through its one telescope your own house looks the size of a bean."),
    hours: N("はれた ひが おすすめ", "Best on a clear day"),
    reviews: [
      V("balloon", 5, "あさやけが よく みえる。9わりは あさやけで いい。", "A fine view of the sunrise. Nine parts sunrise is enough."),
      V("astronaut", 2, "たかい。こわい。ちきゅうは あおかった。", "It is high. It is scary. The Earth was blue."),
      V("pirate", 4, "たからの ばしょが みえた きが する。ちずは あたまの なか！", "I think I saw where the treasure is. The map is in my head!"),
    ],
    leave: [
      N("おかの うえから おうちを さがしてくるね。", "I'm going to look for our house from the hilltop."),
      N("たかい ところから てを ふるよ。みえるかな？", "I'll wave from up high. Will you see me?"),
    ],
    events: [
      E("house", N("ぼうえんきょうで じぶんの おうちを みつけた。", "Found my own house through the telescope."), N("おうちが まめつぶ みたいで、きみも なかに いるんだって おもった。", "The house was as small as a bean, and I thought: you're in there."), N("おうちが ちいさく みえたよ。てを ふったの みえた？", "Our house looked tiny. Did you see me wave?"), 5),
      E("shout", N("「やっほー」って さけんだ。", "Shouted 'yoo-hoo!'"), N("やっほーが かえって きた。じぶんの こえなのに ちょっと えらそうで、わらっちゃった。", "My yoo-hoo came back. It was my own voice, yet it sounded a bit bossy, and I laughed."), N("やっほーって いったら、やっほーって かえって きた！", "I shouted yoo-hoo and yoo-hoo came back!"), 4),
      E("wind", N("かぜに とばされそうに なった。", "Was nearly blown away by the wind."), N("ふわって ういた。こわかったけど、3センチは とんだと おもう。じまん したい。", "I lifted off. Scary, but I'm sure I flew 3 centimetres. I want to brag."), N("かぜで ふわって ういたよ！ ほんとだよ！", "The wind lifted me up! It really did!"), 4, "pebble"),
    ],
  }),
  S("waterfall", "nature", "hills", [660, 180], "hill2", 2, {
    name: N("にじの たき", "Rainbow Falls"),
    blurb: N("にじが かかる やまの たき。", "A mountain waterfall with a rainbow."),
    about: N("やまの なかの たき。たかさは おもち 40こぶん。しぶきに にじが かかる。おとが おおきいので、ないしょばなしは できない。", "A waterfall in the hills, as tall as 40 rice cakes stacked up. A rainbow hangs in the spray. It is too loud for secrets."),
    hours: N("ずっと ながれてるよ", "Always running"),
    reviews: [
      V("volcano", 4, "すずしい。おこって ないよ。…まだ。", "Nice and cool. I'm not angry. …Yet."),
      V("dj", 5, "ずっと おなじ リズム。さいこうの ドロップ。", "The same beat for ever. The best drop there is."),
      V("cuckoo", 3, "いつ はじまり、いつ おわるのか。じこくひょうが ない。", "When does it start and when does it end? There is no timetable."),
    ],
    leave: [
      N("たきの にじを みてくるね。ちょっと とおいよ。", "Off to see the rainbow at the waterfall. It's a bit far."),
      N("しぶきで すずしく なってくる！", "I'm going to cool off in the spray!"),
    ],
    events: [
      E("rainbow", N("たきの にじを みた。", "Saw the rainbow at the waterfall."), N("にじを つかもうと したら てが ぬれた だけ だった。でも きれい。", "I tried to catch the rainbow and only got a wet hand. Still beautiful."), N("にじ、さわれなかった。でも みたよ！", "I couldn't touch the rainbow. But I saw it!"), 5),
      E("spray", N("しぶきを あびた。", "Stood in the spray."), N("つめたくて「ひゃー」って こえが でた。たきには きこえて ない。", "It was so cold I squeaked. The waterfall didn't hear."), N("しぶきで ひゃーって なったよ。", "The spray made me squeak."), 4, "pebble"),
      E("sing", N("たきに むかって おおごえで うたった。", "Sang at the top of my voice at the waterfall."), N("たきの おとで じぶんにも きこえなかった。たぶん じょうず だった。すっきり した。", "The falls were so loud that even I couldn't hear me. I was probably very good. I feel wonderful."), N("たきの まえで うたってきたよ。ないしょの うた。", "I sang by the waterfall. A secret song."), 5),
    ],
  }),
  S("beach", "nature", "seaside", [790, 600], "shore", 1, {
    name: N("おいかけっこ ビーチ", "Chase-Me Beach"),
    blurb: N("なみが おいかけてくる すなはま。", "A beach where the waves chase you."),
    about: N("ひがしの ひろい すなはま。なみは 8びょうに 1かい くる。かいがらは みぎの ほうに おおい。", "The wide beach to the east. A wave comes every 8 seconds, and the shells are mostly on the right."),
    hours: N("なみは 8びょうに 1かい", "A wave every 8 seconds"),
    reviews: [
      V("gelato", 3, "ひなたぼっこ した。とけた。でも たのしい〜", "I sunbathed. I melted. But it was fun…"),
      V("pirate", 5, "すなを ほった。たからは なかった。きっと となり。", "I dug in the sand. No treasure. It must be next door."),
      V("snowman", 4, "ゆめの ビーチ。らいねんこそ いく。", "The beach of my dreams. Next year, for sure."),
    ],
    leave: [
      N("すなはまで なみと おにごっこ してくるね。", "Off to play tag with the waves on the beach."),
      N("かいがら、みつけたら みせるね。", "If I find a shell, I'll show you."),
    ],
    events: [
      E("wave", N("なみに おいかけられた。", "Was chased by a wave."), N("8びょうに 1かい おいかけられて、ぜんぶ まけた。なみは つかれないのが ずるくて たのしい。", "Chased once every 8 seconds, and I lost every time. Waves never get tired: unfair, and fun."), N("なみと おにごっこ して、まけた！", "I played tag with the waves and lost!"), 5),
      E("castle", N("おもちの かたちの すなの おしろを つくった。", "Built a sandcastle shaped like a rice cake."), N("じぶんに そっくりに できて、なみに こわされる まえに おじぎ した。", "It looked just like me, so I bowed to it before the waves took it."), N("すなで じぶんを つくったよ。そっくり！", "I made myself out of sand. Spitting image!"), 5),
      E("shell", N("かいがらを みみに あてた。", "Held a shell to my ear."), N("かいがらから うみの おと。となりに ほんものが あるのに、こっちの うみが すきに なった。", "I heard the sea in a shell. The real one was right there, and I still liked the shell's better."), N("かいがらから うみの おとが したよ。", "I heard the sea inside a shell."), 4, "shell"),
    ],
  }),
  S("pier", "nature", "seaside", [900, 480], "pier", 2, {
    name: N("52まいの さんばし", "The 52-Plank Pier"),
    blurb: N("うみの うえを あるける さんばし。", "A pier for walking out over the sea."),
    about: N("うみに つきでた きの さんばし。いたは 52まい。さきっぽに たつと、うみの まんなかに いる きぶんに なれる。", "A wooden pier out over the sea, 52 planks long. At the very end you feel you are standing in the middle of the sea."),
    hours: N("かぜの ひは ゆれるよ", "Wobbly on windy days"),
    reviews: [
      V("whale", 5, "さんばしの さきで かくれんぼ した。すぐ みつかった。", "I played hide-and-seek off the end of the pier. I was found at once."),
      V("penguin", 4, "まっすぐな さんばし。しせいが よい。はらすべりは して いない。", "A straight pier. Good posture. I did not slide on my belly."),
      V("lighthouse", 5, "ふねが みえる。ふねが みえる。ふねが みえる。", "You can see ships. You can see ships. You can see ships."),
    ],
    leave: [
      N("さんばしの さきっぽまで いってくるね。", "Off to the very end of the pier."),
      N("うみの うえを あるいてくる！ おちないよ。", "I'm going to walk out over the sea! I won't fall in."),
    ],
    events: [
      E("planks", N("いたを かぞえながら さきっぽまで あるいた。", "Walked to the end, counting the planks."), N("52まいめで うみが ぜんぶ じぶんの ものに なった きが した。かえりに 52まい かえした。", "At plank 52 the whole sea felt like mine. On the way back I returned it, plank by plank."), N("さんばしの いた、52まい あったよ！", "The pier has 52 planks!"), 4),
      E("fish", N("いたの すきまから さかなを みた。", "Watched a fish through a gap in the planks."), N("さかなも こっちを みてた。さきに めを そらして まけた。いい しょうぶ だった。", "The fish stared back. I looked away first and lost. It was a good match."), N("さかなと めが あったよ。", "A fish and I locked eyes."), 4),
      E("boat", N("とおくの ふねに てを ふった。", "Waved at a boat far away."), N("ふねが ぼーって ならして くれて、へんじだと おもう ことに した。", "The boat hooted, and I decided that was its answer."), N("ふねに てを ふったら、ぼーって いったよ！", "I waved at a boat and it went 'hoot'!"), 5, "feather"),
    ],
  }),

  // ---------------------------------------------------------------- friends' places (public/cast.js)
  S("owl", "friend", "forest", [120, 340], "forest2", 1, {
    name: N("よるの としょかん", "The Night Library"),
    blurb: N("ふくろうの いる もりの としょかん。", "Owl's library in the forest."),
    about: N("おおきな きの なかの としょかん。ほんは 2000さつ。ひるは ふくろうが ねむいので、しつもんは ちいさい こえで。", "A library inside a great tree, with 2,000 books. By day Owl is sleepy, so ask your questions quietly."),
    hours: N("よるが ほんばん", "Really a night place"),
    reviews: [
      V("astronaut", 5, "よる 2じに てを ふると、ふりかえして くれる。", "Wave at 02:00 and it waves back."),
      V("dj", 3, "しずかすぎる。でも まいしゅう てがみが くるよ。", "Far too quiet. But I do get a letter every week."),
      V("koala", 4, "おきてる じかんが あわない。メモを おいてきた。", "We are never awake at the same time. I left a note."),
    ],
    leave: [
      N("ふくろうの としょかんで ほんを よんでくるね。", "Off to read a book at Owl's library."),
      N("しずかに してくるから、しんぱい しないでね。", "I'll be quiet in there, so don't worry."),
    ],
    events: [
      E("smallprint", N("ふくろうと さいごの ページの ちいさい じを よんだ。", "Read the small print on the last page with Owl."), N("ちいさい じを さいごまで よんだ。おちは なかった。ふくろうが まんぞく そうで、こっちも まんぞく。", "We read the small print to the very end. There was no twist. Owl was satisfied, so I was too."), N("ちいさい じ、ぜんぶ よんできたよ！", "I read all the small print!"), 4),
      E("find", N("ねむそうな ふくろうに ほんの ばしょを きいた。", "Asked a sleepy Owl where a book was."), N("はんぶん ねてるのに、すぐ ばしょが わかって かっこよかった。", "Half asleep, and it still knew at once. So cool."), N("ふくろう、ねながら ほんを みつけて くれたよ。", "Owl found the book in its sleep."), 5, "feather"),
      E("shh", N("むずかしい しつもんを したら「しーっ」と いわれた。", "Asked a hard question and got a 'shh'."), N("こたえの かわりの「しーっ」が、なんだか かっこよく きこえた。", "A 'shh' instead of an answer somehow sounded very wise."), N("「しーっ」って いわれちゃった！", "I got shushed!"), 4),
    ],
  }),
  S("hedgehog", "friend", "forest", [110, 470], "forest2", 2, {
    name: N("まるたの おうち", "The Log House"),
    blurb: N("ハリネズミと キノコの まるたの いえ。", "Hedgehog and Mushroom's home in a log."),
    about: N("たおれた まるたの なかの おうち。ハリネズミと キノコが すんでいる。おちばは かってに あつまる。げんかんは まるい。", "A home inside a fallen log, shared by Hedgehog and Mushroom. The leaves collect themselves. The front door is round."),
    hours: N("ちかづく ときは ゆっくり", "Approach slowly"),
    reviews: [
      V("cactus", 5, "ハグ できる ともだちの いえ。1ねんに 1かい。いたい。", "Home of the friend I can hug. Once a year. Ow."),
      V("fox", 2, "いたずらが ぜんぶ はりに ささった。しっぽは きに しないで。", "Every prank got stuck on the spines. Never mind the tail."),
      V("balloon", 4, "すてきな いえ。2メートル はなれて みた。", "A lovely home. I admired it from two metres away."),
    ],
    leave: [
      N("ハリネズミの おうちに あそびに いってくるね。", "Off to visit Hedgehog's house."),
      N("おちばあつめ、てつだってくる！", "I'm going to help collect leaves!"),
    ],
    events: [
      E("leaves", N("おちばあつめを てつだった。", "Helped collect leaves."), N("はっぱが かってに ハリネズミの せなかに あつまって、わらっちゃった。", "The leaves collected themselves on Hedgehog's back, and I giggled."), N("おちばは ハリネズミの せなかに あつまったよ。", "The leaves all gathered on Hedgehog's back."), 5, "leaf"),
      E("highfive", N("うでを のばして そーっと ハイタッチ した。", "A careful high-five at arm's length."), N("ちくって しなかった。ふたりで「やった」って ちいさく いった。", "No prickle. We both whispered 'yes!'"), N("ハリネズミと そーっと ハイタッチ したよ。", "I high-fived Hedgehog, very gently."), 5),
      E("mushroom", N("キノコが きのうと ちがう すみに いた。", "Mushroom was in a different corner from yesterday."), N("「まえから ここだよ」って いわれて、そうかもって おもっちゃった。", "It said 'I've always been here', and I nearly believed it."), N("キノコが うごいてた。でも「うごいてない」って。", "Mushroom had moved. It says it hadn't."), 4),
    ],
  }),
  S("panda", "friend", "forest", [260, 560], "forest3", 2, {
    name: N("しずかな キッチン", "The Quiet Kitchen"),
    blurb: N("ひとことも しゃべらない パンダの だいどころ。", "The kitchen of a panda who never says a word."),
    about: N("たけばやしの なかの キッチン。パンダは ひとことも しゃべらない。てじゅん 2と 3の あいだに おひるねが ある。", "A kitchen in the bamboo grove. Panda never says a word. Between step 2 and step 3 there is a nap."),
    hours: N("「はやく」は きんし", "No saying 'quickly'"),
    reviews: [
      V("chef", 4, "しずかに して みた。9びょう もった。", "I tried being quiet. I lasted nine seconds."),
      V("rocket", 3, "11ぷん じっと した。じんせいで いちばん ながい。", "I sat still for 11 minutes. The longest of my life."),
      V("carnival", 2, "しずかすぎる。なにか かくして いる。…おやつの におい！", "Too quiet. It is hiding something. …I smell snacks!"),
    ],
    leave: [
      N("パンダの キッチンに いってくるね。しずかに するよ。", "Off to Panda's kitchen. I'll be quiet."),
      N("パンダの りょうり、みせて もらってくる。", "I'm going to watch Panda cook."),
    ],
    events: [
      E("note", N("だまって りょうりを みて、メモを もらった。", "Watched the cooking in silence and was handed a note."), N("メモには「ひとつまみ」って かいて あって、たからものに したい。", "The note said 'one pinch'. I want to keep it for ever."), N("パンダから メモを もらったよ。「ひとつまみ」！", "Panda gave me a note. 'One pinch'!"), 5, "note"),
      E("nap", N("てじゅん 2と 3の あいだで いっしょに ひるねを した。", "Napped together between step 2 and step 3."), N("ゆげの においで ねた。おきたら てじゅん 3だった。ひるねも りょうりの うち みたい。しあわせ。", "I fell asleep in the smell of steam and woke at step 3. Napping is part of the recipe, it seems. Bliss."), N("りょうりの とちゅうで おひるね してきた。", "I had a nap in the middle of the cooking."), 5),
      E("nod", N("できた りょうりを たべたら、パンダが 1かい うなずいた。", "Ate what Panda made, and Panda nodded once."), N("うなずいて もらえて、むねが ぽかぽか した。おいしかった。", "That one nod made my chest go warm. It was delicious."), N("パンダが うなずいて くれたよ。1かい！", "Panda nodded at me. Once!"), 5),
    ],
  }, { gives: { happiness: 10, fullness: 10 } }),
  S("lighthouse", "friend", "seaside", [860, 150], "cliff", 1, {
    name: N("3かい とうだい", "The Three-Times Lighthouse"),
    blurb: N("おなじ ことを 3かい いう とうだい。", "The lighthouse that says everything three times."),
    about: N("がけの うえの しましまの とうだい。かいだんは 99だん。とうだいは ふねを かぞえるのが すきで、いまは 48211そう。", "The striped lighthouse on the cliff. 99 steps up. It loves counting ships: 48,211 so far."),
    hours: N("きりの ひは おおいそがし", "Very busy on foggy days"),
    reviews: [
      V("whale", 5, "まいばん おはなし する。ちいさい こえで。（ひびく）", "We chat every night. Quietly. (It echoes.)"),
      V("pirate", 4, "まよって ない。でも まいばん たすかってる。", "I was not lost. But it helps, every night."),
      V("cuckoo", 3, "おなじ ニュースを 3かい つたえる。1かいで よろしい。", "It reports the same news three times. Once will do."),
    ],
    leave: [
      N("とうだいまで いってくるね。とおいけど がんばる！", "Off to the lighthouse. It's far, but I'll make it!"),
      N("とうだいと ふねを かぞえてくるよ。", "I'm going to count ships with the lighthouse."),
    ],
    events: [
      E("welcome", N("「いらっしゃい」を 3かい いって もらった。", "Was told 'welcome' three times."), N("3かい かんげい されて、3ばい うれしかった。おじぎも 3かい した。くびが つかれた。", "Welcomed three times, I was three times as happy. I bowed three times as well. My neck is tired."), N("いらっしゃい、いらっしゃい、いらっしゃいって！", "Welcome, welcome, welcome, it said!"), 5),
      E("ships", N("いっしょに ふねを かぞえた。", "Counted ships together."), N("4そう かぞえたら「ありがとう」も 3かい いわれて、てれちゃった。", "I counted 4, got thanked three times, and went all shy."), N("ふねを 4そう かぞえたよ。48215そうめ！", "I counted 4 ships. That makes 48,215!"), 5, "shell"),
      E("walk", N("ここまでの さんぽの はなしを した。", "Told Lighthouse all about the walk here."), N("とうだいは あるけないから、さんぽの はなしを 3かい した。3かいめは じぶんでも かんどう した。", "Lighthouse can't go for walks, so I told it about mine three times. By the third, even I was moved."), N("さんぽの はなしを したら、3かい きかれたよ。", "I told it about my walk. It asked three times."), 5),
    ],
  }),
  S("windmill", "friend", "fields", [120, 800], "fields3", 2, {
    name: N("かぜまかせ ふうしゃ", "The Whichever-Way Windmill"),
    blurb: N("かぜむきで いけんが かわる ふうしゃ。", "The windmill whose opinion turns with the wind."),
    about: N("チューリップばたけの よこの ふうしゃ。チューリップの れつは ものさしで はかって ある。かぜの ない ひは とても しずか。", "The windmill beside the tulip field. The tulip rows have been measured with a ruler. On a day without wind it is very quiet."),
    hours: N("かぜむき しだい だね", "Depends on the wind"),
    reviews: [
      V("balloon", 4, "まいあさ かぜの よほうを こうかん する。あしたも きく。", "We swap wind forecasts every morning. We'll check again tomorrow."),
      V("sunflower", 3, "かおを みたのは 2かい だけ。どっちも おひる。", "I have seen its face twice. Both times at noon."),
      V("pretzel", 4, "いけんが…ひとことでは いえません。", "Its opinions… cannot be put in one word."),
    ],
    leave: [
      N("ふうしゃの ところまで いってくるね。", "Off to see the windmill."),
      N("チューリップ、まっすぐか どうか みてくる。", "I'm going to check whether the tulips are straight."),
    ],
    events: [
      E("way", N("かえりみちを きいたら、こたえが 2つ あった。", "Asked the best way home and got two answers."), N("みぎも ひだりも「ぜったい こっち」って いわれて、たのしく まよった。", "Both right and left were 'definitely this way'. It was a fun kind of lost."), N("ふうしゃに みちを きいたら 2つ おしえて くれたよ。", "I asked Windmill the way and it told me two."), 4),
      E("tulips", N("チューリップの れつを いっしょに はかった。", "Measured a row of tulips together."), N("ぴったり まっすぐで、ふうしゃが くるって 1かい まわった。うれしそう。", "Perfectly straight, and Windmill did one happy turn."), N("チューリップ、ぴったり まっすぐ だったよ！", "The tulips were perfectly straight!"), 5, "petal"),
      E("still", N("かぜが なくて、ふたりで しずかに すわった。", "No wind today, so we sat quietly together."), N("なんにも はなさなくても、となりに いるだけで ほっと した。", "We said nothing at all, and just sitting side by side felt safe."), N("きょうは かぜが なくて、しずかに してきたよ。", "No wind today, so we had a quiet time."), 4),
    ],
  }),
  S("sloth", "friend", "forest", [150, 650], "forest3", 2, {
    name: N("あしたの あしたの き", "The Day-After-Tomorrow Tree"),
    blurb: N("ゆっくりが いちばんの ナマケモノの き。", "The tree of a sloth who takes its time."),
    about: N("ナマケモノが ぶらさがって いる おおきな き。ヨガの ポーズは 1きせつに 1つ。へんじは あしたの あした。", "The big tree Sloth hangs in. One yoga pose per season. Answers come the day after tomorrow."),
    hours: N("あしたの あしたで いい？", "Would the day after tomorrow do?"),
    reviews: [
      V("flamingo", 4, "いちばんの せいと。わたしより ながく たつのが くやしい。", "My best student. It holds the pose longer than I do, which stings."),
      V("rocket", 5, "せかせない ただ ひとりの あいて。そんけい してる。", "The only one I cannot hurry. Respect."),
      V("koala", 3, "かけっこの とちゅう。はるから。もうすぐ つく。", "We are in the middle of a race. Since spring. Nearly there."),
    ],
    leave: [
      N("ナマケモノの きに いってくるね。ゆっくり してくる。", "Off to Sloth's tree. I'll take it slow."),
      N("ヨガの ポーズ、ならってくるよ。", "I'm going to learn a yoga pose."),
    ],
    events: [
      E("pose", N("ヨガの ポーズを 1つ、ずっと やった。", "Did one yoga pose, the whole visit."), N("1つ だけなのに、おわった ころには こころが しーんと した。", "Only one pose, and by the end my heart was perfectly still."), N("ヨガ してきたよ。ポーズは 1こ だけ！", "I did yoga. Just the one pose!"), 4),
      E("later", N("しつもんを したら「あしたの あしたね」と いわれた。", "Asked a question and was told 'the day after tomorrow'."), N("こたえを まつ たのしみが できて、とくした きぶん。", "Now I have an answer to look forward to. I feel I came out ahead."), N("しつもんの こたえは あさって くるって。", "The answer is coming the day after tomorrow."), 4),
      E("hang", N("いっしょに えだから ぶらさがった。", "Hung from the branch together."), N("さかさまの もりは あたらしい もり みたいで、ずっと みて いたかった。", "The forest upside down was like a brand-new forest. I could have looked for ever."), N("さかさまに ぶらさがってきたよ〜", "I hung upside down!"), 5, "leaf"),
    ],
  }),
  S("ramen", "friend", "town", [650, 565], "east1", 2, {
    name: N("きぶんの やたい", "The Whenever Stall"),
    blurb: N("きぶんで あく ラーメンの やたい。", "A ramen stall that opens when it likes."),
    about: N("ラーメンの やたい。あく じかんは きまって いない。かべの きまりは 1つ:「しゃしんより さきに くえ」。", "Ramen's stall. No fixed hours. One rule on the wall: 'eat first, photos later'."),
    hours: N("きぶんで あくよ", "Open when it feels like it"),
    reviews: [
      V("chef", 5, "うらぐちから かよって いる。だれにも いうな。", "I come in by the back door. Tell nobody."),
      V("pizza", 4, "かまの あつさに けいい。てんすうは つけて いる。", "Respect for the heat. I am keeping score."),
      V("donut", 3, "めんが のびる！ きんきゅう じたい です！", "The noodles are going soft! This is an emergency!"),
    ],
    leave: [
      N("ラーメンの やたいに いってくるね。あいてると いいな。", "Off to the ramen stall. I hope it's open."),
      N("いい においが するから、たべてくる！", "Something smells good, so I'm off to eat!"),
    ],
    events: [
      E("open", N("しまって いたのに、きぶんで あけて くれた。", "It was closed, then it opened because it felt like it."), N("じぶんの ために あけて くれた きが した。「きぶんだ」って いわれた。それでも とくべつ。", "It felt as if it had opened just for me. 'I just felt like it,' it said. Still special."), N("やたい、きぶんで あけて くれたよ！", "The stall opened because it felt like it!"), 5),
      E("eatfirst", N("しゃしんを とる まえに たべた。", "Ate before taking any photo."), N("「のびる まえに くえ！」って いわれて いそいだら、あつあつで おいしかった。", "'Eat before the noodles go soft!' it said, so I hurried. Piping hot and delicious."), N("のびる まえに たべたよ。ほめられた！", "I ate before the noodles went soft. I got praised!"), 5),
      E("soup", N("スープの はなしを 3ぷん きいた。", "Listened to 3 minutes about soup."), N("3ぷん きっかりで はなしが おわって、めんも ちょうど できた。すごい。", "The talk ended at exactly 3 minutes, just as the noodles were done. Amazing."), N("スープの はなしは 3ぷん ちょうど だったよ。", "The soup talk took exactly 3 minutes."), 4),
    ],
  }, { fee: 1, gives: { happiness: 10, fullness: 15 } }),
  S("takoyaki", "friend", "town", [345, 568], "west1", 2, {
    name: N("まいにち おまつり やたい", "The Everyday Festival Stall"),
    blurb: N("あつあつ たこやきの おまつり やたい。", "A festival stall of piping-hot takoyaki."),
    about: N("おまつりの たこやき やたい。そとは にこにこ、なかは あつあつ。やきあがる あいだに ちきゅうぎを まわして だじゃれを いう。", "The takoyaki stall of every festival. All smiles outside, scalding inside. Between batches it spins a globe and makes a pun."),
    hours: N("あつい うちが はな！", "Best while hot!"),
    reviews: [
      V("sushi", 4, "やたいは ちょっと…。ぼうしを かぶって ならんだわ。", "Street food, really… I queued in a hat."),
      V("taco", 5, "タコと タコス、にてるね！ なんかい きいても おもしろい。", "Tako and taco, so alike! Funny every single time."),
      V("carnival", 5, "じけんの におい…いや、ソースの におい！", "I smell a case… no, I smell sauce!"),
    ],
    leave: [
      N("たこやきの やたいに いってくるね。やけど しないよ！", "Off to the takoyaki stall. I won't burn my tongue!"),
      N("おまつりの におい、してきた。いってくる！", "I can smell a festival. I'm off!"),
    ],
    events: [
      E("hot", N("さめる まえに たべて「あつっ」と なった。", "Ate one before it cooled and went 'hot!'"), N("あつくて はふはふ したけど、それが おいしいんだって わかった。", "It was so hot I huffed and puffed, and I learned that is the tasty part."), N("あつあつ はふはふ！ でも おいしかった〜", "Hot, hot, huff, puff! But so tasty!"), 5),
      E("globe", N("ちきゅうぎを まわすのを みた。「ソーレ！」", "Watched the globe spin. 'Sore!'"), N("だじゃれは すべったけど、ちきゅうぎが おちたのが おもしろかった。", "The pun flopped, but the globe falling off was so funny."), N("ソーレ！って ちきゅうぎを まわしてたよ。", "'Sore!' it shouted, and spun the globe."), 4),
      E("flakes", N("かつおぶしが ゆらゆら てを ふって いた。", "The bonito flakes were waving."), N("てを ふりかえしたら、もっと ゆれた きが して うれしかった。", "I waved back, and I think they waved harder. That made me happy."), N("かつおぶしに てを ふってきたよ。", "I waved at the bonito flakes."), 5),
    ],
  }, { fee: 1, gives: { happiness: 10, fullness: 12 } }),
  // ---------------------------------------------------------------- the desert
  S("oasis", "nature", "desert", [775, 860], "desert2", 1, {
    name: N("ほんものの オアシス", "The Real Oasis"),
    blurb: N("すなの まんなかの ちいさな みずべ。", "A small pool in the middle of the sand."),
    about: N("さばくで ただ ひとつの みずべ。ヤシの きは 2ほん。とおくから みると ちかく、ちかづくと とおい。でも ほんとうに ある。", "The only water in the desert, with 2 palm trees. It looks near from far and far from near, but it is really there."),
    hours: N("かげが ある あいだ", "While there is shade"),
    reviews: [
      V("gelato", 5, "ひかげと みず。さばくで とけずに すんだ。きせき。", "Shade and water. I did not melt in a desert. A miracle."),
      V("whale", 3, "うみだと きいて きた。あしゆ だった。", "I was told it was the sea. It was a foot bath."),
      V("sunflower", 4, "おひさまが ちかい。まぶしくて さいこう。みずも ある。", "The sun is close. Dazzling, wonderful. Water, too."),
    ],
    leave: [
      N("さばくの オアシスまで いってくるね。みず、あるかな。", "Off to the desert oasis. I hope the water is there."),
      N("ヤシの きの かげで ひとやすみ してくる。", "I'm going to rest in the shade of the palms."),
    ],
    events: [
      E("mirage", N("オアシスが 3つ みえた。ほんものは 1つ だった。", "Saw three oases. Only one was real."), N("にせものに 2かい とびこんで、すなだらけで わらっちゃった。", "I jumped into two fake ones and laughed, covered in sand."), N("オアシス、3つ あったよ。2つは すな だった！", "There were three oases. Two were sand!"), 4),
      E("shade", N("ヤシの かげで みずに あしを つけた。", "Dipped my feet in the water in the palm shade."), N("あつい ところの つめたい みずって すごい。あしが さきに よろこんで、あたまは あとから きた。", "Cold water in a hot place! My feet were delighted first. My head caught up a moment later."), N("あし、ひんやり してきたよ〜", "My feet are all cool now!"), 5, "pebble"),
      E("footprints", N("すなに あしあとを つけて あるいた。", "Walked along leaving footprints in the sand."), N("ふりかえると ぜんぶ かぜで きえて いて、ちょっと さみしくて おもしろかった。", "When I looked back the wind had taken them all. A bit sad, and funny."), N("あしあと、ぜんぶ きえちゃった。", "All my footprints blew away."), 4),
    ],
  }),
  S("cactus", "friend", "desert", [605, 870], "desert2", 2, {
    name: N("フリーハグ うけつけ", "The Free Hugs Stand"),
    blurb: N("ハグは むりょう。きぼうしゃは まだ ゼロ。", "Hugs are free. Takers so far: zero."),
    about: N("サボテンが「フリー ハグ」の かんばんを もって たって いる。かんばんは まいにち ぬりなおす。じょうだんは からからに かわいて いる。", "Cactus stands here with a 'free hugs' sign, repainted every day. The jokes are bone dry."),
    hours: N("みずやりは つきに 1ぱい", "Watered once a month"),
    reviews: [
      V("hedgehog", 5, "ねんに 1かい ハグ する。「いたっ」「ありがとう」。", "We hug once a year. 'Ow.' 'Thank you.'"),
      V("balloon", 4, "じょうだんが すき。3メートル はなれて きいた。", "I love the jokes. I listened from three metres away."),
      V("donut", 3, "きんきゅう！ ハグの れつが ゼロにん！ だれか！", "Emergency! The hug queue is zero people! Somebody!"),
    ],
    leave: [
      N("サボテンの ところに いってくる。ハグ できるかな。", "Off to see Cactus. I wonder if we can hug."),
      N("かわいた じょうだん、ききに いってくるね。", "I'm going to hear some dry jokes."),
    ],
    events: [
      E("hug", N("そーっと ハグ した。ちょっと ちくっと した。", "Hugged very gently. It prickled a little."), N("ちくっと したけど、サボテンが うれしそうで、こっちまで うれしく なった。", "It prickled, but Cactus looked so happy that I was happy too."), N("ハグ してきたよ。ちくっ！ でも にこにこ。", "I got a hug. Prickle! But all smiles."), 5),
      E("joke", N("かわいた じょうだんを 5こ きいた。", "Heard five dry jokes."), N("ぜんぶ よく わからなかったけど、いっしょに わらえて たのしかった。", "I didn't get any of them, but laughing together was fun."), N("じょうだん、からからで みずが ほしく なった。", "The jokes were so dry I needed water."), 4),
      E("sign", N("かんばんを ぬりなおすのを てつだった。", "Helped repaint the sign."), N("ハートを 1こ かかせて もらえて、とくいな きもちに なった。", "I got to paint one heart, and felt very proud."), N("かんばんに ハート かいてきたよ！", "I painted a heart on the sign!"), 5, "sticker"),
    ],
  }),
  S("pyramid", "friend", "desert", [700, 935], "desert2", 2, {
    name: N("むかしばなし ピラミッド", "The Story Pyramid"),
    blurb: N("4500さいの ピラミッドの ながい おはなし。", "Long stories from a 4,500-year-old pyramid."),
    about: N("ピラミッドは 4500さい。どの おはなしも「わしが わかい ころ」で はじまる。すなを 1つぶずつ あつめて いる。「あたらしい」は きんく。", "Pyramid is 4,500 years old. Every story starts 'when I was young'. It collects sand one grain at a time. Never say 'new'."),
    hours: N("4500ねん まえから", "Since 4,500 years ago"),
    reviews: [
      V("owl", 4, "さいごまで きいた。よる だったから おきて いた だけ。", "I listened to the end. It was night, so I was awake anyway."),
      V("volcano", 3, "どっちが としうえか、また きまらなかった。おちついて いる。", "We failed again to settle who is older. I am calm."),
      V("pinata", 4, "よこくへんに したい。ほんぺんは 4500ねん かかる。", "I want to make the trailer. The film would take 4,500 years."),
    ],
    leave: [
      N("ピラミッドの むかしばなしを ききに いくね。ながいよ。", "Off to hear Pyramid's old stories. They are long."),
      N("さばくの さんかくまで いってくる！", "I'm off to the big triangle in the desert!"),
    ],
    events: [
      E("story", N("「わしが わかい ころ」の おはなしを きいた。", "Listened to a 'when I was young' story."), N("ながくて とちゅうで ねちゃったけど、おきても まだ つづいてて あんしん した。", "It was so long I fell asleep, and it was still going when I woke. Comforting."), N("おはなし、まだ おわって ないって。", "The story still isn't finished, apparently."), 4),
      E("grain", N("すなを 1つぶ ひろって わたした。", "Picked up one grain of sand and handed it over."), N("「これは いい つぶ じゃ」って ほめられて、すごく ほこらしかった。", "'A fine grain, this,' it said, and I felt so proud."), N("すなつぶを ほめられたよ。1つぶ！", "My grain of sand got praised. One grain!"), 5, "pebble"),
      E("triangle", N("さんかくの かげで すずんだ。", "Cooled off in the triangle's shadow."), N("かげまで さんかくで、なんだか まもられてる きが した。", "Even the shadow was a triangle. I felt somehow protected."), N("さんかくの かげ、ひんやり だったよ。", "The triangle's shadow was nice and cool."), 4),
    ],
  }),
  // ---------------------------------------------------------------- the snow village
  S("snowman", "friend", "snow", [105, 190], "snow2", 2, {
    name: N("ふゆの アイスやさん", "The Winter Ice-Cream Stand"),
    blurb: N("ふゆに アイスを うる ゆきだるまの みせ。", "A snowman's shop that sells ice cream in winter."),
    about: N("ゆきの さとの アイスやさん。きょねん うれたのは 3こ。なつやすみの けいかくは まいとし たてて、まいとし えんき。", "The ice-cream stand of the snow village. Last year it sold 3 cones. The summer holiday is planned every year and postponed every year."),
    hours: N("はるは おやすみ", "Closed in spring"),
    reviews: [
      V("gelato", 5, "れいとうこの そとで あえた。ここは ぜんぶ れいとうこ。", "We met outside a freezer. This whole place is a freezer."),
      V("donut", 4, "「きんきゅう！」と でんわ した。「だいじょうぶ」。だいじょうぶ だった。", "I rang: 'Emergency!' 'That sounds manageable.' It was."),
      V("volcano", 3, "てがみは だす。あいには いけない。とける から。", "I send letters. I cannot visit. It would melt."),
    ],
    leave: [
      N("ゆきの さとの アイスやさんに いってくる。さむそう！", "Off to the ice-cream stand in the snow. Brr!"),
      N("ふゆの アイス、たべて みたいんだ。", "I want to try ice cream in winter."),
    ],
    events: [
      E("cone", N("ゆきの なかで アイスを たべた。ことし 1こめ だって。", "Ate ice cream in the snow. The first sold this year."), N("さむいのに おいしくて、ふるえながら にこにこ しちゃった。", "It was cold and delicious, and I grinned while shivering."), N("ア、アイス、お、おいしかった…ぶるぶる。", "The i-ice cream was g-good… brr."), 5),
      E("plan", N("なつやすみの けいかくを いっしょに かんがえた。", "Helped plan the summer holiday."), N("うみの えを かいて わたした。「らいねん つかう」って。まいとし らいねん みたいで、すき。", "I drew the sea for it. 'I'll use it next year,' it said. With Snowman it is always next year. I like that."), N("なつやすみの けいかく、ことしも えんき だって。", "The summer holiday is postponed again this year."), 4, "note"),
      E("scarf", N("マフラーを まきなおして あげた。", "Re-tied its scarf for it."), N("「あったかい かんげいは にがて」って いわれて、そっと てを ふった。", "'I'm not good with warm welcomes,' it said, so I waved gently."), N("マフラー、きれいに まいて あげたよ。", "I tied the scarf nice and neat."), 4),
    ],
  }, { fee: 1, gives: { happiness: 12, fullness: 8 } }),
  // The scene "face-manju" (the episode of that name, the lesson `faces-everywhere`, the badges manju-face-painter /
  // thing-namer / sorry-sayer): where the manju that nobody can eat comes from.
  S("volcano", "friend", "hills", [450, 180], "hotspring", 2, {
    name: N("まだ おこってない ゆ", "The Not-Angry-Yet Hot Spring"),
    blurb: N("きげんで おゆが わく おんせん やど。", "A hot-spring inn heated by its owner's mood."),
    about: N("やまの ふもとの おんせん やど。おゆは かざんもちの きげんで わく。にわに いしの おおもちさま。おみやげは かおつきの まんじゅう 12こ。たべられた ひとは まだ いない。", "The inn at the foot of the mountains. Volcano Mochi's mood heats the water. A stone Great Mochi sits in the garden. The souvenir: 12 buns with faces. Nobody has eaten one yet."),
    hours: N("きげんが いい あいだ", "While the mood holds"),
    reviews: [
      V("ramen", 5, "ゆげが いい。まんじゅうは…あした くう。あしたな。", "Good steam. The bun... I'll eat it tomorrow. Tomorrow."),
      V("donut", 4, "きんきゅう じたい：おみやげと めが あった。おゆは さいこう。", "EMERGENCY: the souvenir looked at me. The water is superb."),
      V("pyramid", 4, "おゆは みとめる。にわの おおもちさまは、わしより だいぶ わかいのう。", "I grant it the water. That Great Mochi in the garden is a good deal younger than I am."),
    ],
    leave: [
      N("かざんもちの おんせんに いってくる。おこって ないと いいな。", "Off to Volcano Mochi's hot spring. I hope it isn't angry."),
      N("おんせん まんじゅう、たべられるかな。いってきます！", "Will I manage to eat a hot-spring bun? Off I go!"),
    ],
    events: [
      E("bath", N("おんせんに かたまで つかった。", "Soaked in the hot spring up to my shoulders."), N("ぽかぽかで とけそう だった。「のんびり しすぎないで」って いわれたのに、うとうと しちゃった。", "So toasty I nearly melted. I was told not to relax too much, and I nodded off anyway."), N("おんせん、ぽかぽか だったよ〜。", "The hot spring was so toasty."), 5),
      E("manju", N("おみやげの まんじゅうと めが あった。", "Met the eyes of a souvenir bun."), N("にこって してて、どうしても かじれなかった。つれて かえって、なまえを かんがえてる。", "It was smiling and I just couldn't bite it. I brought it home and I'm thinking of a name."), N("まんじゅう、たべられなかった…。", "I couldn't eat the bun..."), 4, "sticker"),
      E("statue", N("にわの おおもちさまに あいさつ した。", "Said hello to the Great Mochi in the garden."), N("いしなのに にこにこ してて、ぼくも にこにこ かえした。みまもられてる きが して、ほっと した。", "It is stone and it was smiling, so I smiled back. I felt looked after, and it was a relief."), N("おおもちさまに あいさつ してきたよ。", "I said hello to the Great Mochi."), 4, "pebble"),
      E("egg", N("かざんもちの あたまで ゆでた たまごを もらった。", "Was given an egg boiled on Volcano Mochi's head."), N("あつあつで おいしかった。「おこって ないよ」って いってたけど、たまごは かたゆで だった。", "Piping hot and delicious. 'I'm not angry,' it said, but the egg was hard-boiled."), N("ゆでたまご もらったよ。あつあつ！", "I got a boiled egg. Piping hot!"), 5),
    ],
  }, { since: "2026-12-21", fee: 1, gives: { happiness: 12, fullness: 8 } }),
  S("rink", "play", "snow", [255, 150], "snow2", 1, {
    name: N("つるつる リンク", "Slippy-Slidey Rink"),
    blurb: N("つるつる すべる まんまるの こおり。", "A round sheet of ice to slide on."),
    about: N("ゆきの さとの まんなかの スケートじょう。すべりかたは じゆう。おなかで すべる ひとも いる（みて いない ことに する）。", "The rink in the middle of the snow village. Slide any way you like. Someone slides on their belly (we pretend not to see)."),
    hours: N("こおりが ある あいだ", "While there is ice"),
    reviews: [
      V("penguin", 5, "すべって など いない。こおりの てんけん です。おなかで。", "I was not sliding. I was inspecting the ice. With my belly."),
      V("flamingo", 4, "かたあしで 9じかん たった。りょうあしだと ころぶ。", "Stood on one leg for 9 hours. On two, I fall over."),
      V("fox", 4, "しんせつは すき。ばけて すべったら しっぽで ばれた。", "I love fresh snow. I skated in disguise. My tail gave me away."),
    ],
    leave: [
      N("スケートじょうに いってくる。ころばないぞ！", "Off to the ice rink. I will not fall over!"),
      N("こおりの うえで つるつる してくるね。", "I'm going to go slip-sliding on the ice."),
    ],
    events: [
      E("spin", N("くるくる まわって、とまれなく なった。", "Spun round and round and could not stop."), N("とまれなく なった。とまりかたは きいて なかった。くるくるの まま かえろうかと おもって わらった。", "I couldn't stop. Nobody had mentioned stopping. I thought about going home still spinning, and laughed."), N("くるくる…まだ まわってる〜", "Round and round… I'm still spinning."), 5),
      E("fall", N("3かい ころんで、4かいめで すべれた。", "Fell over three times and slid on the fourth go."), N("おしりは つめたかったけど、すべれた ときは とびあがるほど うれしかった。", "My bottom was cold, but when I finally slid I could have jumped for joy."), N("すべれたよ！ 4かいめで！", "I did it! On the fourth go!"), 5),
      E("belly", N("おなかで すべって みた。", "Tried sliding on my tummy."), N("すーっと どこまでも いけて、もちで よかったって おもった。", "I glided on and on, and felt glad to be a mochi."), N("おなかで すーっ！ て してきた。", "I went whoosh on my tummy!"), 5),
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
