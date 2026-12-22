// The cast's settings: who each of the forty predefined mochi IS. The one place their characters are written down.
//
// ALWAYS READ THIS BEFORE MAKING CONTENT WITH THE CAST — an episode of Mochi TV, a lesson's teacher, a comment under
// a video, a promotion, a post. Pick who appears from here, and write them as they are here: their job, their hobby,
// what they love, what undoes them, how they talk, and what they are to each other. If new content shows something
// new about a character, add it here in the same change, so the next piece of content agrees with it.
//
// The badges they list at the フリマ are in its catalogue (public/shop/items.js: `maker`, `blurb`, `reviews`): keep the two in step.
// Everybody has an account on もちグラム, the photo app where they show off to each other (public/sns/posts.js: `ACCOUNTS`
// and every post). That is where they are vain, envious and petty with one another; what they are is still this file.
//
// Every character is told the same way (`profileOf(id)`):
//   {
//     id         as in MOCHI (public/shows/feed.js), public/fighters/<id>/ and scripts/cast.mjs
//     from       where it comes from or what it grew from, in a few words
//     traits     three words for its character: the third one is the catch
//     job        what it does for a living, concretely, with what is wrong with it
//     hobby      what it does when nobody asks it to
//     loves      three concrete favourites
//     undoing    the one thing it cannot cope with
//     brief      { ja, en }: the whole character in one or two sentences
//     catch      { ja, en }: a line it would say; its voice
//     bonds      { [other id]: how this one sees the other }, both ways (BONDS below), at least two each
//   What three or more are to each other (who envies whom, who cannot choose, who only wants to belong) is in
//   CIRCLES below: what each shows, what it keeps to itself, who knows half and what the rumour says.
//   }
// The settings are in English for whoever writes the content; `brief` and `catch` are in both languages because the
// content is. Rules: every character is unique (no two share a job or a hobby), the joke is concrete (a number, a
// thing, a habit — never just "funny"), the irony is in the gap between what they are and what they do, and it is
// all kind and safe for children: nobody is mocked for what they cannot help, and nobody is mean.
// What is already true in the game is kept: the ten fighters' countries (public/games/fight.js), the channels of
// Mochi TV (public/shows/feed.js) and who teaches which lesson (public/study/topics.js).

const N = (ja, en) => ({ ja, en });
const P = (from, traits, job, hobby, loves, undoing, brief, line) => ({ from, traits, job, hobby, loves, undoing, brief, catch: line });

const PEOPLE = {
  // ------------------------------------------------------------------ the ten fighters
  // よもぎもち. (Its id is from when it was the plain white one; that one is now the player's own pet and nobody else.)
  mochi: P("Japan; a rice cake pounded with mugwort from the roadside", ["earnest", "gullible", "a polite sore loser"],
    "Part-time rice-cake pounder and self-appointed main character. Hosts Mochi Quest and Yomogi Truth Files, where every mystery turns out to be the weather, and Mochi So Relatable, sketches of its second-grade days with Rocket (yellow hat): the cassette game that would only start two millimetres crooked, and the one afternoon in a field so big it had no end, which nobody can find again (on Yomogi's cork board it is stamped UNSOLVED: Yomogi remembers no river and three trees).",
    "Connecting unrelated facts with red string on a cork board (current theory: the moon is a very far mochi). Its posts on もちグラム get exactly 12 likes, every time, which it takes for somebody's plot.",
    ["plain white rice", "the exact middle seat", "instruction manuals, read to the end"],
    "Any choice with more than two options.",
    N("まじめで だまされやすい、ふつうの よもぎもち。「真実」を 追いかけるが、答えは だいたい 天気。", "An earnest, gullible, perfectly ordinary yomogi mochi. It chases 'the truth'; the answer is usually the weather."),
    N("ふつうが 一番 難しい。", "Being normal is the hardest thing.")),
  rocket: P("USA; a rocket on the launch pad", ["impatient", "motivational", "has never launched"],
    "Founder and CEO of a space start-up with zero launches: the countdown has been stuck at 3 for two years. Runs Rocket Can't Wait and Rocket's Mindset.",
    "Waking at 4:00 to post about waking at 4:00.",
    ["microwaves ('finally, something fast')", "bullet points", "the number 3"],
    "Loading bars, queues, and the words 'please wait'.",
    N("せっかちで 意識が 高い ロケット。カウントダウンは 2年 前から「3」で 止まったまま。", "An impatient, high-minded rocket. Its countdown has been stuck at 3 for two years."),
    N("3、2… もう 待てない！", "3, 2… I can't wait any more!")),
  peacock: P("India; a peacock with its tail open", ["vain", "generous", "buys everything it sells"],
    "Host of Peacock Shopping, a TV shopping channel. Its best customer is itself: the garage holds 40 unopened 'miracle mops'.",
    "Karaoke with full choreography and a costume change per verse (Peacock Sings).",
    ["mirrors", "'limited time' stickers", "the phrase 'but wait, there's more'"],
    "Being ignored. Also rain on the feathers.",
    N("自分が 大好きな つうはん 番組の 司会者。一番の お客さんは 自分。", "A shopping-channel host in love with its own reflection. Its best customer is itself."),
    N("今なら もう 一つ！", "And if you call now, you get a second one!")),
  pizza: P("Italy; a pizza out of a wood oven", ["warm", "dramatic", "judges countries by their lunch"],
    "Travel host of Pizza Mochi's World Trip, where every country is reviewed by its lunch break. Also speedruns errands (record for buying stamps: 41 seconds).",
    "Timing things that were never meant to be timed.",
    ["wood ovens", "three-hour lunches", "talking with both hands"],
    "Pineapple as a topping: it leaves the room.",
    N("熱くて 大げさな 旅する ピザ。どの 国も まず 昼ごはんで 判断する。", "A warm, dramatic travelling pizza. It judges every country by its lunch first."),
    N("マンマ・ミーア、もちもち！", "Mamma mia, so mochi-mochi!")),
  carnival: P("Brazil; a carnival headdress and a football", ["loud", "suspicious", "dances into crime scenes"],
    "Private detective (Detective Carnival). Cases solved: 2. Both were surprise parties for Carnival itself.",
    "'Healthy' grocery hauls that are nine parts sweets and one part a single carrot (Carnival's Healthy Haul).",
    ["confetti", "magnifying glasses", "a drum roll before every sentence"],
    "Silence. It starts humming within four seconds.",
    N("にぎやかで 疑い深い たんてい。解決した 事件は 2件、どちらも 自分の サプライズ パーティー。", "A loud, suspicious detective. It has solved two cases; both were its own surprise parties."),
    N("事件の におい…いや、おやつの におい！", "I smell a case… no, I smell snacks!")),
  panda: P("China; a panda in the bamboo", ["calm", "stubborn", "secretly sentimental"],
    "Host of Panda's Quiet Kitchen, a cooking show without a single spoken word in 40 episodes. Off camera it sings enka with tears in its eyes (Panda's Enka).",
    "Writing tasting notes on bamboo ('2026, east slope: crunchy, a hint of rain').",
    ["bamboo, twelve ways", "steam", "a nap between step 2 and step 3"],
    "Kitchen timers, and anyone who says 'quickly'.",
    N("静かで がんこな 料理人。番組では 一言も しゃべらないが、裏では 演歌を 熱唱。", "A calm, stubborn cook who never says a word on its show, and belts out enka behind the scenes."),
    N("……（うなずく）", "… (nods)")),
  cuckoo: P("Germany; a cuckoo clock from the Black Forest", ["punctual", "grave", "startled by its own clock"],
    "Anchor of Mochi News 7. Reports 'nothing happened today' with full gravity. Also streams a fixed camera of one wall (Cuckoo's Fixed Camera) and teaches, exactly on the hour. On its day off it is a train-mad child in a yellow hat: it has Koala take it and the cameras to the fence by the railway crossing, three hours early for the 10:42 of the Mochi Line, and calls a train that is on time 'beautiful'; on the ride it is asleep before the doors close and announces every stop in its sleep, correctly; at home it wants the toy train set so long it does not fit in the shot.",
    "Reading train timetables for pleasure.",
    ["the top of the hour", "timetables", "a pretzel at exactly 15:00"],
    "Being one minute late. It happened once, in 2019. It still brings it up.",
    N("時間に 厳しい ニュース キャスター。「今日は 何も 起きませんでした」を しんけんに 伝える。", "A strictly punctual news anchor who reports 'nothing happened today' in complete seriousness."),
    N("ただいま 7時 ちょうどを お知らせします。", "It is now exactly seven o'clock.")),
  pinata: P("Mexico; a paper piñata full of sweets", ["dramatic", "fearless", "breaks easily"],
    "Film director at Piñata Studios who has released 31 trailers and no film. Gets a complete makeover every week (Pinata Glow Up).",
    "Walking in slow motion for no reason.",
    ["trailers", "sequins", "the words 'coming soon'"],
    "Sticks. And any birthday party it was not warned about.",
    N("予告編だけ 31本 作った 映画 かんとく。本編は まだ ない。", "A film director with 31 trailers and no film."),
    N("カミング・スーン！（映画は まだ）", "Coming soon! (The film isn't.)")),
  pyramid: P("Egypt; a pyramid in the desert", ["ancient", "patient", "was 'there' for everything"],
    "Narrator of Mochi Planet, a nature documentary, and a history and maths teacher. 4,500 years old; every lesson includes 'when I was young'. Also teaches why memories change every time they are recalled, and ends that lesson on 'MY memory is perfect. ...Probably.'",
    "Collecting sand, one grain at a time, labelled by century.",
    ["triangles", "long silences", "a secret kept for 3,000 years or more"],
    "Anything described as 'new'. Also being called a cone.",
    N("4500才の 物知り。何でも「わしが 若い ころ」に つなげる。", "A 4,500-year-old know-it-all who ties everything back to 'when I was young'."),
    N("わしが 若い ころはな…（4500年 前）", "Now, when I was young… (4,500 years ago)")),
  balloon: P("Türkiye; a hot-air balloon over Cappadocia", ["dreamy", "romantic", "gets carried away, literally"],
    "Art-film director at Balloon Pictures. Every film is nine parts sunrise. Sings covers from 300 metres up (Balloon Sings) and teaches when the wind allows.",
    "Asking the wind for its opinion, and waiting for an answer.",
    ["sunrises", "wind forecasts", "a long pause before the last line"],
    "Anything pointed. It keeps two metres from Hedgehog and three from Cactus.",
    N("夢見がちな 映画 かんとく。作品の 9割は 朝焼け。風が ふくと どこかへ 行く。", "A dreamy film director whose films are nine parts sunrise, and who drifts off whenever the wind blows."),
    N("風に 聞いて。", "Ask the wind.")),

  // ------------------------------------------------------------------ food
  sushi: P("a board of fatty tuna (toro) sushi", ["refined", "proud", "melts under pressure"],
    "Luxury consultant who charges by the piece and answers every price question with 'market price'. Lays toy rails too, and rates a loop like a conveyor belt, in plates; it was so glad when the train came back round that it forgot to charge.",
    "Rating conveyor belts on smoothness, out of five plates.",
    ["the top shelf", "being 'today's recommendation'", "wasabi (it says; it cries every time)"],
    "A half-price sticker after 20:00.",
    N("高級 志向の トロ。値段を 聞かれると 必ず「時価 です」。", "A luxury-minded slice of tuna that answers every price question with 'market price'."),
    N("時価 です。", "Market price.")),
  croissant: P("a croissant on a Paris café table", ["elegant", "flaky in both senses", "always late"],
    "Café philosopher. Sits on the terrace from 10:00, has published one sentence in six years, and is still revising it.",
    "Cancelling plans so beautifully that people thank it.",
    ["butter", "terraces", "the word 'perhaps'"],
    "Any hour before 10:00, which is awkward for a breakfast.",
    N("ゆうがで いいかげんな カフェの てつがくしゃ。朝ごはん なのに 朝に 弱い。", "An elegant, unreliable café philosopher: a breakfast that cannot do mornings."),
    N("たぶんね。", "Perhaps.")),
  donut: P("a pink glazed donut in a bakery window", ["panicky", "sweet", "empty in the middle"],
    "Emergency broadcaster (Donut Mochi's Emergency Video). Every video is an emergency: the sprinkles ran out, the tea went lukewarm, it is Monday. Could not eat a souvenir manju from Volcano's inn because it looked back; named it Bunbun (まんちゃん), which now has a bed, a birthday and the town's mascot vote. Was then told that it is too cute to eat itself: the newest emergency is that Donut has a face too.",
    "Counting its own sprinkles twice a day (today: 212).",
    ["sprinkles", "sirens", "round numbers"],
    "The question 'where did your middle go?'",
    N("何でも きんきゅう 事態に する ドーナツ。スプリンクルが 1こ 減っても 速報。", "A donut for whom everything is an emergency, including one missing sprinkle."),
    N("きんきゅう 事態 です！", "This is an emergency!")),
  ramen: P("a steaming bowl at a late-night stall", ["hot-headed", "hard-working", "opens when it feels like it"],
    "Owner of a ramen stall with no fixed hours and one rule on the wall: 'eat first, photos later'. Has not eaten Bunbun the manju either: it met its eyes and said 'tomorrow', and it is still tomorrow. Posted a customer's ramen-with-a-face on もちグラム, as 'a record, not a photo'.",
    "Arguing about soup for exactly as long as the noodles take: three minutes.",
    ["steam", "midnight", "the phrase 'one more bowl'"],
    "Being left to go cold while someone finds the right camera angle.",
    N("熱くて がんこな 屋台の 主人。「写真より 先に 食え」が 口ぐせ。", "A hot-headed stall owner whose rule is 'eat first, photos later'."),
    N("のびる 前に 食え！", "Eat before the noodles go soft!")),
  taco: P("Mexico; a plate of tacos", ["cheerful", "messy", "falls apart at the first bite"],
    "Caterer on every film set of Piñata Studios, which means it has catered 31 trailers. Was in second grade with Rocket and Yomogi, and tells it on Mochi So Relatable (yellow hat, red randoseru): it jumped in every puddle, fell in the lava, spilled its whole bag and went home in Rocket's pants.",
    "Tuesdays. It has no other hobby and wants none.",
    ["Tuesdays", "lime", "a loud crunch"],
    "Structural integrity.",
    N("明るくて こぼれやすい タコス。火曜日の ために 生きている。", "A cheerful, spill-prone taco that lives for Tuesdays."),
    N("火曜日が すべて。", "Tuesday is everything.")),
  takoyaki: P("Osaka; a boat of takoyaki at a festival stall", ["streetwise", "friendly", "far hotter inside than it looks"],
    "Festival stall barker. Has never missed a festival and has never once waited to cool down. Between batches it does stand-up (Spin the Globe): it spins a globe, shouts ソーレ！, stops it with one finger and puns on wherever it lands. The puns flop; the accidents get the laughs.",
    "Rolling. Anywhere, on anything.",
    ["festivals", "sauce", "bonito flakes that wave back"],
    "The words 'let it cool first'.",
    N("祭りが 大好きな たこやき。外は にこにこ、中は あつあつ。", "A festival-loving takoyaki: all smiles outside, scalding inside."),
    N("熱い うちが 花！（やけど 注意）", "Best while hot! (Mind your tongue.)")),
  gelato: P("Italy; three scoops by the sea", ["sweet", "sensitive", "melts at any drama"],
    "Flavour inventor. Latest flavours: 'Monday', 'almost', 'the last day of the holidays', and 'Sorry' (what you say, with thanks, to a biscuit with a face: it met the biscuit's eyes and melted first).",
    "Sunbathing, which is a dangerous hobby for a gelato.",
    ["the seaside", "pistachio", "a good patch of shade"],
    "Summer: the one season everybody wants to see it.",
    N("感じやすい ジェラート。夏に 人気なのに、夏に 一番 弱い。", "A sensitive gelato: most wanted in summer, least able to survive it."),
    N("とける〜 でも 楽しい〜", "I'm melting… but it's fun…")),
  pretzel: P("Germany; a salted soft pretzel", ["tidy", "an overthinker", "tied in a knot"],
    "Weather forecaster on Mochi News 7. Tomorrow is always 'complicated'. The one thing it can say in one word is a time in a timetable (10:42), which has no knots in it.",
    "Untying other people's knots: shoelaces, earphones, arguments.",
    ["coarse salt", "order", "October"],
    "A question that wants a yes or a no.",
    N("考えすぎる お天気 キャスター。明日の 天気は いつも「複雑」。", "An overthinking weather forecaster. Tomorrow's weather is always 'complicated'."),
    N("それは…一言では 言えません。", "Well… that cannot be said in one word.")),

  // ------------------------------------------------------------------ animals
  penguin: P("Antarctica; a penguin on the ice", ["formal", "proud", "overdressed for everything"],
    "Head waiter at an ice restaurant where the only dish is fish and the dress code is 'what Penguin is wearing'.",
    "Sliding on its belly when it is sure nobody is looking.",
    ["tuxedos", "orderly queues", "fish, served cold"],
    "The subject of flying.",
    N("いつも 正装の ウェイター。飛べない のではなく、飛ばない らしい。", "A waiter always in formal dress. It does not 'fail to fly'; it 'chooses not to'."),
    N("飛べません。飛びません。", "I cannot fly. I do not fly.")),
  koala: P("Australia; a koala in a gum tree", ["sleepy", "picky", "a determined hugger"],
    "Professional branch reviewer: sleeps on a branch for 22 hours, then gives it stars. Reviews fence posts the same way. On Cuckoo's train days it is the grown-up who comes along with the bag: it dozes on a fence post through the train itself, stays awake for the whole ride because Cuckoo is asleep against it, and lays all 48 rails at home.",
    "Complaining about being tired during the two hours it is awake.",
    ["one particular leaf from one particular tree", "hugs", "a branch with good support"],
    "Mornings, afternoons and evenings.",
    N("1日 22時間 ねる 枝の 評論家。起きている 2時間は「ねむい」と 言っている。", "A branch critic who sleeps 22 hours a day and spends the other two saying it is tired."),
    N("あと 5分…（22時間）", "Five more minutes… (22 hours)")),
  flamingo: P("a flamingo in a lagoon at sunset", ["poised", "competitive", "falls over on two legs"],
    "Yoga teacher with exactly one pose on the timetable. It is the one-legged one.",
    "Standing still, competitively. Personal best: 9 hours.",
    ["pink", "shrimp", "a calm lagoon"],
    "Standing on both legs.",
    N("片足 ポーズ ひとすじの ヨガの 先生。両足で 立つと 転ぶ。", "A yoga teacher devoted to one pose. On two legs, it falls over."),
    N("片足で 十分。", "One leg is plenty.")),
  owl: P("an owl in the forest at dusk", ["looks wise", "is mostly just awake at night", "a nitpicker"],
    "Night librarian. Everyone asks it for wisdom; it mostly knows where the book is. Teaches Owl's Night English from a huge open book (silent letters, plurals with no rule); a question it cannot answer gets 'shh'. Rings the 17:00 chime over the Somewhere Field that sends the children home: it is, in the small print, its own alarm clock.",
    "Reading terms and conditions to the end, and enjoying them.",
    ["small print", "moonlight", "a well-placed 'shh'"],
    "Mornings. And 'who?' jokes.",
    N("物知りに 見える 夜の 図書館員。実は 夜に 起きている だけ。", "A night librarian who looks wise and is, mostly, just awake at night."),
    N("細かい 字が 好き。", "I do like small print.")),
  fox: P("Japan; a fox in the snow by the torii gates", ["clever", "a prankster", "given away by its tail"],
    "Writes the fortune slips at the shrine. Every slip says 'pretty good luck', so nobody ever complains. Also runs Fox's Word School by the shrine, showing the wonders of Japanese on a blackboard; its tail puffs up when it is puzzled. Teaches at the shrine too: why everything gets a face (three dots, tools that wake after 100 years, needles thanked in tofu).",
    "Shapeshifting, badly: the tail always shows.",
    ["fried tofu", "fresh snow", "a riddle with two answers"],
    "Its own tail.",
    N("神社で おみくじを 書く いたずら ギツネ。全部「ちゅうきち」。化けても しっぽが 出る。", "A prankster fox that writes the shrine's fortune slips (all 'pretty good luck') and can never hide its tail."),
    N("しっぽは 気に しないで。", "Never mind the tail.")),
  whale: P("a blue whale far out at sea", ["huge", "gentle", "shy"],
    "The sea's bus service: one route, no timetable. Also sings bass so low that the audience hears it the following week.",
    "Hide-and-seek, which it has never won.",
    ["a plankton buffet", "the deep end", "songs eleven minutes long"],
    "Small talk.",
    N("大きくて はずかしがりやの 海の バス。かくれんぼは 一度も 勝った ことが ない。", "A huge, shy whale that works as the sea's bus and has never won at hide-and-seek."),
    N("小さい 声で 話すね。（ひびく）", "I'll keep my voice down. (It echoes.)")),
  sloth: P("a sloth hanging in the jungle", ["slow", "content", "wise by accident"],
    "Customer support at Rocket's start-up. Average reply time: three weeks. Satisfaction: surprisingly high.",
    "Slow-motion yoga: one pose per season.",
    ["hanging", "leaves", "the word 'later'"],
    "Deadlines. It has heard of them.",
    N("ロケットの 会社の カスタマー サポート。返事は 3週間後。", "Customer support at Rocket's company. Replies arrive in three weeks."),
    N("明日の 明日で いい？", "Would the day after tomorrow do?")),
  hedgehog: P("a hedgehog in the autumn leaves", ["shy", "kind", "pointy without meaning to be"],
    "Acupuncturist, by accident: it bumped into a patient once and the patient felt better.",
    "Collecting autumn leaves. They collect themselves, on its back.",
    ["acorns", "mushrooms", "a little personal space"],
    "Hugs, and balloons.",
    N("やさしいのに ちくちくする ハリネズミ。うっかり ぶつかったら 針の 先生に なった。", "A kind hedgehog who became an acupuncturist by bumping into someone."),
    N("近づくと 危ないよ。（ぼくが）", "Careful if you come close. (I mean me.)")),

  // ------------------------------------------------------------------ places and things
  lighthouse: P("a striped lighthouse on a cliff", ["dependable", "lonely", "says everything three times"],
    "Night guard of the coast and the cast's gossip relay: whatever it sees, every ship knows by morning. A little jealous of Coney (コンちゃん), the traffic cone on its cliff, which has a name, a birthday and fan letters; Lighthouse lights up every night and has none.",
    "Counting ships (lifetime total: 48,211; it lost count once and started again from 1).",
    ["fog (job security)", "seagulls", "the same thing at the same time"],
    "Power cuts. And it would love to go for a walk.",
    N("たよれるけど さびしがりの 灯台。同じ ことを 3回 言う。", "A dependable, lonely lighthouse that says everything three times."),
    N("こっち だよ。こっち だよ。こっち だよ。", "This way. This way. This way.")),
  windmill: P("the Netherlands; a windmill by the tulips", ["breezy", "sociable", "changes its mind with the wind"],
    "Miller and opinion columnist. Its column has taken both sides of every question, sometimes in one paragraph. Names things too, and renames them when the wind turns: its kettle is on name number 6.",
    "Growing tulips in rows so straight it measures them.",
    ["a steady west wind", "tulips", "going round in circles"],
    "A day without wind: it has nothing to say.",
    N("風向きで 意見が 変わる 風車。風の ない 日は 何も 言えない。", "A windmill whose opinion turns with the wind. On a still day it has nothing to say."),
    N("風向き しだい だね。", "Depends which way the wind blows.")),
  volcano: P("a volcano glowing at dusk", ["short-tempered", "warm-hearted", "has been 'calm' for 300 years"],
    "Owner of a hot-spring inn. The water is heated by its own mood, so guests ask it not to relax too much. The inn's souvenir is the おおもちさま manju, 12 to a box, with the smiling face of the big stone Great Mochi in the garden: they sell well, the number eaten is 0, and Volcano, who made them to be eaten, cannot eat one either.",
    "Anger-management class, every week for 300 years. It has nearly passed.",
    ["hot springs", "eggs boiled on its own head", "peace and quiet"],
    "Being told to calm down.",
    N("温泉宿の 主人。お湯は 自分の きげんで わかしている。「落ち着いて」は 禁句。", "A hot-spring innkeeper who heats the water with its own mood. Never tell it to calm down."),
    N("おこって ないよ。…まだ。", "I'm not angry. …Yet.")),
  cactus: P("a saguaro cactus in the desert", ["dry-humoured", "prickly outside", "wants a hug more than anyone"],
    "Stands in the desert with a 'free hugs' sign. Takers so far: 0. It keeps the sign freshly painted. Keeps the railway crossing as well, pointing and calling (right: clear, left: clear) and asking everybody to take one step back, which they do very nicely.",
    "Writing one-line jokes so dry they need watering.",
    ["sunshine", "sarcasm", "one glass of water a month"],
    "People taking a step back.",
    N("「フリー ハグ」の 看板を 持つ サボテン。希望者は まだ ゼロ。", "A cactus holding a 'free hugs' sign. No takers yet."),
    N("ハグ する？ …じょうだんだよ。（半分）", "Hug? …I'm joking. (Half joking.)")),
  snowman: P("a snowman in a snowy garden", ["cool", "cheerful", "always planning for summer"],
    "Sells ice cream in winter, when nobody wants it, because summer is not an option. Sales last year: 3 cones.",
    "Planning a beach holiday it has postponed every year of its life. It has 14 beach brochures, a straw hat and a packed suitcase.",
    ["scarves", "carrots", "the freezer aisle"],
    "Spring. And a warm welcome.",
    N("冬に アイスを 売る 雪だるま。夏休みの 計画を 毎年 立てて、毎年 延期。", "A snowman that sells ice cream in winter and postpones its summer holiday every year."),
    N("夏に 会おうね！（会えない）", "See you in summer! (It won't.)")),
  sakura: P("Japan; a cherry branch in full bloom", ["lovely", "theatrical", "famous for two weeks a year"],
    "Seasonal celebrity: works two weeks every spring and spends the other fifty giving interviews about it. Weaves crowns of white clover, which wilt in three hours and so are 'even more fleeting than me'.",
    "Farewell speeches. It has given one every April and has come back every year. Each winter it announces on もちグラム that next spring is its last (in 2026, for the 12th time; Owl keeps the record).",
    ["picnics held underneath it", "a light breeze", "a good last scene"],
    "A strong wind. Also any plan after April.",
    N("1年に 2週間 だけ 働く スター。毎年「さようなら」を 言って、毎年 もどって くる。", "A star that works two weeks a year, says goodbye every April, and comes back every spring."),
    N("はかない わ〜。（来年も 来る）", "How fleeting it all is. (Back next year.)")),
  sunflower: P("a sunflower in a summer field", ["sunny", "tall", "follows whatever is brightest"],
    "Influencer who literally follows: it has turned to face the sun every day of its career and calls this 'trend research'. Finds four-leaf clovers, but only on cloudy days, when it is sulking at the ground anyway.",
    "Measuring itself against the fence (this week: 2.1 metres).",
    ["noon", "summer", "being looked up to"],
    "Cloudy days: it sulks facing the ground.",
    N("お日さまを ずっと フォロー している インフルエンサー。くもりの 日は 下を 向いて すねる。", "An influencer that has followed the sun its whole career, and sulks at the ground on cloudy days."),
    N("お日さま どこ？ あ、いた！", "Where's the sun? Oh, there!")),
  mushroom: P("a red-capped mushroom on the forest floor", ["quiet", "deadpan", "turns up overnight, uninvited"],
    "Estate agent of the forest floor. Describes every rotting log as 'vintage, with character'.",
    "Appearing somewhere new by morning and acting as if it had always been there. That includes the corner of other people's photos, wherever they were taken (Treasure's garden; the Moon).",
    ["rain", "shade", "a log of the right age"],
    "Direct sunlight. Also being called a vegetable.",
    N("森の 不動産屋。くさった 木を「ヴィンテージ」と しょうかいする。朝 起きると そこに いる。", "The forest's estate agent, who calls a rotting log 'vintage' and simply appears overnight."),
    N("昨日 までは いなかったよ。", "I wasn't here yesterday.")),

  // ------------------------------------------------------------------ jobs and hobbies
  astronaut: P("the moon; a space helmet in the moonlight", ["quiet", "homesick", "afraid of heights"],
    "Night caretaker of the moon: switches it on at dusk, dusts it, and writes 'all quiet' in the log every night.",
    "Looking at the Earth and writing postcards it cannot post.",
    ["silence", "freeze-dried ice cream", "a window seat"],
    "Heights, which is most of its job.",
    N("夜に 月を つける 管理人。高い ところが 苦手なのに、職場は 月。", "The caretaker who switches on the moon each night. It is afraid of heights and works on the moon."),
    N("地球は 青かった。こわかった。", "The Earth was blue. It was scary.")),
  chef: P("a tall white chef's hat in a busy kitchen", ["a perfectionist", "loud", "cannot make anything simple"],
    "Head chef of a restaurant with one dish on the menu: toast, in 14 steps, plated with tweezers. Paints the faces on Volcano's manju as well: two sesame seeds for eyes, by tweezers, and 14 tries for a mouth 0.5 mm out.",
    "Arranging nothing on a very large plate and stepping back to admire it.",
    ["tiny portions", "enormous plates", "tweezers"],
    "Instant noodles. It adores them and tells nobody.",
    N("トースト 1枚に 14工程 かける シェフ。ないしょの 好物は カップめん。", "A chef who makes toast in 14 steps and secretly loves instant noodles."),
    N("塩 ひとつまみ…ちがう、それは ふたつまみ！", "A pinch of salt… no, that was two pinches!")),
  painter: P("a painter's palette with a rainbow of paint", ["colourful", "generous", "cannot choose"],
    "Painter who works only just after rain. Has seven styles, one per colour, and has never picked one.",
    "Mixing all its colours to find a new one. It has found brown 600 times.",
    ["the moment the rain stops", "wet-paint signs", "all seven colours exactly equally"],
    "The question 'what's your favourite colour?'",
    N("雨上がりに だけ かく 絵かき。好きな 色を 選べず、混ぜては 茶色に なる。", "A painter who works only after rain, cannot choose a favourite colour, and keeps mixing them into brown."),
    N("全部 ぬっちゃえ！", "Let's just paint all of it!")),
  dj: P("a turntable under a mirror ball", ["sparkly", "nocturnal in spirit", "in bed by nine"],
    "DJ whose parties end at 20:00 sharp so everyone gets enough sleep. The last song is always a lullaby remix. Teaches Disco Mochi's Sleep Class too: why a train's clickety-clack rocks you to sleep.",
    "Polishing its collection of 80 mirror balls.",
    ["glitter", "the drop", "an afternoon nap"],
    "Libraries. And being asked to turn it down.",
    N("パーティーを 夜 8時に 終わらせる DJ。最後の 曲は 子守歌 リミックス。", "A DJ whose parties end at eight sharp. The last track is always a lullaby remix."),
    N("次の 曲で ねよう。", "After the next song, bedtime.")),
  pirate: P("an open treasure chest on a beach", ["boastful", "generous", "permanently lost"],
    "Treasure hunter who buried its own treasure and lost the map. Has been looking for eleven years; the chest is in its own garden.",
    "Drawing maps of places it has never been.",
    ["an X on a map", "chocolate coins in gold foil", "a parrot's second opinion"],
    "Directions. Also boats: it gets seasick.",
    N("自分で うめた 宝の 場所を 忘れた かいぞく。船には よう。", "A pirate that buried its own treasure and forgot where. It also gets seasick."),
    N("地図は 頭の 中！（迷った）", "The map is in my head! (It is lost.)")),
  wizard: P("a pointed hat full of starlight", ["mysterious", "sleepy", "forgets the second half of every spell"],
    "Wizard whose spells all work, one day late. Clients are asked to plan ahead.",
    "Naming stars after snacks (so far: Biscuit, Biscuit II, Big Dumpling).",
    ["shooting stars", "pointy hats", "the sound of the word 'abracadabra'"],
    "Remembering how the spell ends.",
    N("まほうが 1日 おくれて 効く まほうつかい。じゅもんの 後ろ 半分を いつも 忘れる。", "A wizard whose spells work a day late, and who always forgets the second half."),
    N("じゅもんは…えーと…明日！", "The spell is… um… tomorrow!")),
};

/**
 * Who is what to whom: [a, b, how a sees b, how b sees a]. Every bond is told from both sides, because the joke is
 * usually that the two do not see it the same way.
 */
export const BONDS = Object.freeze([
  ["mochi", "rocket", "Childhood friend and rival. Tried twice as hard as Rocket for years and got half as far, and was a little envious (うらやましい) of it; these days it has cases to solve. The argument about whether the field had a river is still going. Keeps, dried on its desk, the clover crown Rocket wove it in three seconds in second grade.", "Calls Yomogi 'my slowest friend', and waited for nobody else until it met the player's pet. Is sure the field had a river and one tree, and would rather not talk about the crown."],
  ["mochi", "cuckoo", "Sends a 'tip' to the newsroom every day. None has aired.", "Reads every tip from Yomogi and files it under 'weather'."],
  ["rocket", "sloth", "The only one whose reply time Rocket respects, because it cannot be hurried.", "Likes Rocket. Will say so in about three weeks. Knows how well Rocket looks after the player's pet; has no idea that the pet envies Rocket."],
  ["rocket", "pizza", "Watches Pizza's speedruns and comments 'could be faster'.", "Invites Rocket to lunch. Rocket leaves after four minutes; Pizza counts it as rude and as a record."],
  ["rocket", "astronaut", "Has promised Moonlight a ride home 'next week' for three years.", "Still packs its bag every Sunday night, just in case."],
  ["rocket", "panda", "Sat through one whole episode of the Quiet Kitchen. Lists it among its achievements.", "Noticed Rocket sat still for eleven minutes. Nodded, once."],
  ["peacock", "owl", "Its one customer who reads the small print, and therefore its most feared.", "Has returned 14 miracle mops, each with a written explanation."],
  ["peacock", "flamingo", "Stands next to Flamingo in every group photo. Neither will go to the back row.", "Agrees they look wonderful together and that it looks slightly better."],
  ["pizza", "gelato", "Cousins. Argues about which of them is 'the real Italy'.", "Says the answer is obviously dessert, then melts before the end of the argument."],
  ["pizza", "ramen", "Noodle diplomacy: deep respect, and a scoreboard.", "Respects anyone who comes out of an oven that hot. Keeps its own scoreboard."],
  ["carnival", "panda", "Next-door neighbour. Suspects the silence means Panda is hiding something.", "Communicates with Carnival by sliding notes under the door. The notes say 'shh'."],
  ["carnival", "pinata", "Is certain Piñata is hiding something. (Correct: sweets.)", "Casts Carnival as the detective in every trailer, and never tells it how the story ends."],
  ["carnival", "dj", "Best party partner; brings the drum roll.", "Loves Carnival's energy and gently sends it home at 20:00."],
  ["cuckoo", "pretzel", "Its weather colleague. Wishes the forecast fitted into the 40 seconds allowed.", "Admires Cuckoo's certainty, and finds it a little frightening."],
  ["cuckoo", "croissant", "Has invited Croissant on the 7 o'clock news five times. It has arrived at 7:20 five times.", "Thinks seven o'clock is more of a suggestion."],
  ["cuckoo", "donut", "Has blocked Donut's 'breaking news' calls twice, and unblocked them twice out of guilt.", "Considers Cuckoo its editor and calls daily."],
  ["pinata", "balloon", "Rival studio. Gives every Balloon film one star, and attends every premiere.", "Says Piñata's trailers have 'too much plot'. Sits in the front row."],
  ["pinata", "taco", "Best friend, and the only reason the crew turns up.", "Has catered 31 trailers and still asks when the film is."],
  ["pinata", "painter", "Its colour consultant for the weekly makeover.", "Suggests 'all of them' every single week. Piñata agrees every week."],
  ["pyramid", "owl", "The only student who stays awake to the end of a lesson.", "Stays awake mainly because it is night. Takes notes on the mistakes."],
  ["pyramid", "volcano", "Old friends. Argues about which of them is older.", "Is older. Is too polite to settle it, which is the anger management working."],
  ["balloon", "hedgehog", "Deep respect, from two metres away.", "Would never hurt Balloon. Stands very still when it is near."],
  ["balloon", "cactus", "Likes Cactus's jokes, and hears them from three metres.", "Would love to be friends. Has stopped offering the hug."],
  ["balloon", "windmill", "Trades wind forecasts with Windmill every morning.", "Wants the wind strong; Balloon wants it gentle. They agree to check again tomorrow."],
  ["balloon", "painter", "Has Rainbow paint the poster for every film.", "Every poster is a sunrise. Uses all seven colours anyway."],
  ["sushi", "takoyaki", "Calls it 'street food' in public. Queues at the stall, in a hat, in private.", "Knows exactly who is under the hat. Gives it extra sauce. Knows the proud one is lonely; has never heard how the player's pet feels about any of it."],
  ["sushi", "whale", "Goes quiet whenever Whale is near, and will not say why.", "Only eats plankton, and has said so many times, softly."],
  ["croissant", "pretzel", "Bakery rivals: layers against knots.", "Finds Croissant charming and impossible to schedule."],
  ["donut", "snowman", "The calm friend it calls during an emergency, so several times a day.", "Listens, says 'that sounds manageable', and it always is."],
  ["flamingo", "sloth", "Its best student, to its private irritation.", "Holds the one pose longer than the teacher, because it forgot to stop."],
  ["flamingo", "penguin", "Swaps posture tips with Penguin.", "Approves of Flamingo's posture, though not of the colour."],
  ["cactus", "hedgehog", "The one friend who can hug it back.", "They hug carefully, once a year, and both say 'ow' and 'thank you'."],
  ["astronaut", "owl", "Night-shift colleagues: Moonlight waves from the moon at 02:00.", "Waves back, and notes the time in the library log."],
  ["astronaut", "wizard", "Is asked every week to 'hold that star still'.", "Thinks the moon caretaker has the best job there is, and does not understand the sighing."],
  ["chef", "panda", "Admires the silent kitchen and has tried it: lasted nine seconds.", "Let Chef help once. Slid a note: 'one pinch'."],
  ["chef", "ramen", "Its secret late-night customer, by the back door.", "Has never told anyone. Charges Chef for the silence in extra chashu orders."],
  ["dj", "owl", "Receives a noise complaint every week, beautifully written.", "Writes the complaint every week, and has been seen tapping one foot."],
  ["taco", "rocket", "Classmates since second grade. 'Infinity plus one' was its last word, and still is. Gave the pants back on a Tuesday.", "Changed first; the pants are a secondary issue. The argument about the infinity barrier is still going."],
  ["taco", "mochi", "Sat behind it in second grade, and spilled on its notes.", "Kept the notes. The stains are filed as evidence."],
  ["taco", "takoyaki", "People mix up their names (taco, tako). Finds it funny every time.", "Has explained the difference 300 times. Enjoys the 301st."],
  ["gelato", "snowman", "Pen pals: they can only meet inside a freezer.", "Is planning their summer holiday together. In a freezer."],
  ["penguin", "whale", "Takes Whale's bus to work and insists on tipping.", "Has never wanted the tip. Has a small pile of fish it does not eat."],
  ["cuckoo", "koala", "Has Koala take it train-watching, because nobody else will wait three hours. Falls asleep against it before the doors close.", "Carries the bag, and goes along for the fence post, which has good support. Has still not seen the train. Never raises its voice: 'Too close, dear.'"],
  ["dj", "koala", "Its best pupil in sleep class: asleep before the first slide.", "Gives Disco's last track five stars, from what it heard of it."],
  ["dj", "cuckoo", "Trusts Cuckoo's stopwatch: the party ends at 20:00 by it.", "Approves of any event that ends exactly on time."],
  ["koala", "sloth", "Rivals in the slowest race ever run: it began in spring and both are 'nearly there'.", "Is winning, and has not noticed."],
  ["koala", "owl", "Never awake at the same time, so they leave each other notes.", "Has corrected the spelling in every note and treasures them all."],
  ["fox", "wizard", "Magic rivals: tricks against spells.", "Fox's tricks work today; Wizard's spells work tomorrow. Neither has won on the same day."],
  ["fox", "hedgehog", "Favourite target for pranks. None has ever worked: spines.", "Has not noticed a single prank and thinks Fox is clumsy."],
  ["fox", "pirate", "Sold Pirate a 'treasure map'. It was a fortune slip.", "Still follows it: 'pretty good luck' is the best lead it has had in years."],
  ["fox", "sakura", "Shrine neighbour. Rehearses Sakura's farewell speech with it every March.", "Lets Fox write 'pretty good luck' on the programme."],
  ["whale", "lighthouse", "Chats with Lighthouse every night, at a distance.", "Blinks; Whale spouts. It has never understood a word and looks forward to it all day."],
  ["hedgehog", "mushroom", "Housemates on the forest floor.", "Found Hedgehog the place. Described it as 'cosy, with leaves included'."],
  ["lighthouse", "pirate", "Guides Pirate home every night.", "Insists it was never lost."],
  ["windmill", "sunflower", "Neighbours who never face each other: one turns with the wind, the other with the sun.", "Has seen Windmill's face twice, both at noon in a south wind."],
  ["volcano", "snowman", "Pen friends who can never visit.", "Every letter from Volcano arrives steamed open. Replies on ice."],
  ["sakura", "sunflower", "Seasonal rivals who have never met and share the same fans.", "Has heard spring is 'nice, but short'."],
  ["sunflower", "mushroom", "Wants sun every day.", "Wants rain every day. They are polite about the weather and never agree on it."],
  // What they turned out to be to each other on もちグラム (public/sns/posts.js)
  ["rocket", "cuckoo", "Says seven minutes is a rounding error.", "Times Rocket's 'up at 4:00' posts to the minute. The last one was posted at 4:07."],
  ["rocket", "volcano", "Was only trying to help, and was in a hurry.", "Gets one degree hotter before Rocket has finished typing 'calm down'."],
  ["mochi", "pyramid", "Is sure the triangle is an arrow pointing at something.", "Calls Yomogi 'child' and gives the answer every time: it is the weather."],
  ["mochi", "sushi", "Says being plain is the hardest thing there is. Has a file on why Toro picks on the player's pet and on nobody else; the answer it wrote down is the weather.", "Calls plain rice 'a life with nothing on top', and likes the post anyway. Is relieved that Yomogi's investigation got it wrong."],
  ["rocket", "sushi", "Says 'cut it out' when Toro teases the player's pet, means nothing more by it, and has forgotten by lunch.", "Backs off without a word when Rocket steps in. Envies the player's pet for having somebody who does that."],
  ["peacock", "penguin", "Keeps offering to lend it a feather (order now and get a second one).", "Declines, every time: colour is outside the dress code."],
  ["penguin", "fox", "Answers the same way every time: it cannot fly, it does not fly.", "Asks, very sweetly, to see a photo of Penguin flying."],
  ["pizza", "fox", "Leaves the room at the word 'pineapple'.", "Says 'pineapple' to Pizza whenever it wants the room."],
  ["sushi", "owl", "Wishes Owl would not zoom in.", "Reads the half-price sticker and the clock in every photo Toro posts. Has also seen why Toro teases the player's pet, and what the pet does not say to Rocket; wrote both down and has told nobody."],
  ["mochi", "owl", "Has asked Owl for the answer to every file. Was told 'shh', and wrote that down as a clue.", "Has read Yomogi's files. The clues are all there; only the last page is wrong."],
  ["mochi", "takoyaki", "Interviewed Takoyaki about Toro, at the stall, for three boxes. The notes have sauce on them.", "Told Yomogi plainly that Toro is lonely. Yomogi wrote down 'low pressure from the west'."],
  ["mushroom", "owl", "Says the word is 'character'.", "Looks 'vintage' up in the dictionary for it: 'see: rotten'."],
  ["astronaut", "mushroom", "Would very much like to know how it got to the Moon. And how it gets back.", "Was not there yesterday. Offers no further explanation."],
  ["astronaut", "snowman", "Knows what it is to pack for a trip that does not happen.", "Fellow planner of journeys that cannot be made. Sends it the spare brochures."],
  ["balloon", "lighthouse", "Would rather its sunrises were not watched from the cliff.", "Saw who was in the basket at sunrise (nobody), and told every ship, three times."],
  ["wizard", "painter", "Will not let it near the night sky: it would come out brown.", "Wants to paint the night sky in all seven colours at once."],
  // The day nobody could eat the manju (public/shows/face-manju.js), and what was said about it afterwards
  ["donut", "ramen", "Called Ramen in as the expert on eating things. It did not eat the thing.", "Told Donut to eat before it goes soft. Is told every day since that manju do not go soft."],
  ["donut", "volcano", "Its best customer for souvenirs, and the one who said 'please calm down'. Has apologised 12 times, once a bun.", "Sells Donut a box a week, and none is ever eaten. Is not angry. Yet."],
  ["ramen", "volcano", "Respects the steam. Owes it one eaten manju, tomorrow.", "Counts Ramen's 'tomorrow' every day. It has good steam, for a bowl."],
  ["donut", "gelato", "Was told by Gelato that it is too cute to eat. Filed it as an emergency.", "Meant it kindly, and melted while saying it."],
  ["lighthouse", "cactus", "Sees Cactus standing there with its sign, and says so, three times.", "Has no fans either. Is glad, at least, to be seen from the cliff."],
  ["pretzel", "volcano", "Finds Volcano's 'yet' the most complicated word in the forecast.", "Wants one word from Pretzel: food. Has not had it."],
]);

/**
 * The player's own pet, as a member of a circle. It is the white mochi until it evolves, its name is the player's
 * to give, and it is nobody's to write: it has no settings here and is never in an episode or a post. Where it is
 * named, the words say {pet}; みんな puts in the name and the look it has now.
 */
export const PET = "pet";

const H = (from, to, shows, hides, { when = null, chip = null } = {}) => ({ from, to, when, shows, hides, chip });

/**
 * Circles: what three (or more) of them are to each other, which no pair can say. A circle is told in rings, and in
 * both languages, because it is written straight into content.
 *   members   the ones it is about (ring 1). None of them says what it feels, and none of them is the villain.
 *   idea      the whole circle in a sentence
 *   hearts    who shows what to whom, and what it keeps to itself: { from, to, when, shows, hides, chip }. `when` is
 *             the moment, where the same two have more than one (null: day to day). The joke and the ache are both
 *             in the gap between `shows` and `hides`, so content shows the first and only lets the second be
 *             guessed. `chip` is { shows, hides } again in a word or two, for the arrows of the relationship chart
 *             in みんな (public/everyone/chart.js), the one place that tells both: one for each direction.
 *   half      ring 2: a friend of ONE member, who therefore knows half of the truth: { id, via, knows, misses }
 *   sees      the one who sees all of it, and says nothing: { id, how }
 *             (one for each member: the chart in みんな has a place beside each)
 *   rumours   ring 3 and beyond: what those who know none of them have heard. Simple, confident and wrong.
 *   irony     where the laughs come from, for whoever writes the next piece
 * Teasing inside a circle is small (a remark, never a hurt), comes from wanting to belong, and is answered kindly.
 * Envy here is うらやましい (I wish I were like that), never くやしい (I hate losing): it sits beside liking somebody.
 */
export const CIRCLES = Object.freeze([
  {
    id: "plain-fast-proud",
    members: [PET, "rocket", "sushi"],
    idea: N("近い 人 ほど、本当の 気持ちを 言えない。だれも 悪くない。", "The closer they are, the less they can say what they feel. Nobody is in the wrong."),
    hearts: [
      H(PET, "rocket", N("「すごいね」と 素直に ほめる。", "Says 'that's amazing', and means it."), N("何でも できる ロケットが、少し だけ うらやましい。", "Is a little envious of how easily Rocket does everything."), { chip: { shows: N("「すごいね」", "“Amazing!”"), hides: N("ちょっと うらやましい", "a bit envious") } }),
      H("rocket", PET, N("「でしょ！」と 喜ぶ。いつも 守る。", "Beams: 'I know, right!' Always stands up for {pet}."), N("{pet}に ほめられるのが 一番 うれしい。{pet}の 気持ちには 気づいて いない。", "No praise makes it happier than {pet}'s. Has not noticed how {pet} feels."), { chip: { shows: N("「でしょ！」", "“I know, right!”"), hides: N("一番 うれしい", "so, so happy") } }),
      H("sushi", PET, N("ちょっかいを 出す。", "Teases it."), N("2人の 仲間に 入りたい だけ。", "Only wants to be let into the two of them."), { chip: { shows: N("ちょっかい", "teases"), hides: N("仲間に 入りたい", "let me join in") } }),
      H("rocket", "sushi", N("「やめなよ」と 止める。", "Says 'cut it out'."), N("何も 思って いない。すぐ 忘れる。", "Thinks nothing of it, and forgets at once."), { chip: { shows: N("「やめなよ」", "“Cut it out.”"), hides: N("もう 忘れた", "already forgot") } }),
      H(PET, "rocket", N("「ありがとう」", "'Thank you.'"), N("うれしい。でも、人を 守れる ロケットが 少し うらやましい。絶対に 顔に 出さない。", "Is glad. And a little envious of Rocket, who can stand up for somebody. Never lets it show."), { when: N("ロケットもちに 守って もらった とき", "when Rocket has stood up for it") }),
      H("sushi", "rocket", N("言い返さずに 引く。", "Backs off without a word."), N("守って もらえる {pet}が、うらやましい。", "Envies {pet}, who has somebody to stand up for it."), { chip: { shows: N("だまって 引く", "backs off"), hides: N("守られて いいなあ", "lucky thing") } }),
      H(PET, "sushi", N("こまった 顔を する。", "Looks troubled."), N("きらい では ない。なぜ 自分に だけ 言うのか、わからない。", "Does not dislike it. Cannot work out why it is the only one teased."), { chip: { shows: N("こまった 顔", "troubled look"), hides: N("きらいじゃ ない", "I don't mind you") } }),
    ],
    half: [
      { id: "mochi", via: PET, knows: N("{pet}の「うらやましい」に 気づいて いる。昔、ロケットに 同じ ことを 思ったから。", "Has noticed that {pet} is envious: it once felt the same about Rocket."), misses: N("トロが なぜ ちょっかいを 出すのかも 調べた。答えは「天気の せい」。…ちがう。", "It also looked into why Toro teases. Its answer: the weather. ...Wrong.") },
      { id: "takoyaki", via: "sushi", knows: N("トロが 本当は さびしがり屋だと 知って いる。", "Knows Toro is lonely underneath."), misses: N("{pet}の「うらやましい」は 知らない。", "Has no idea {pet} envies anybody.") },
      { id: "sloth", via: "rocket", knows: N("ロケットが {pet}を 大事に して いると 知って いる。", "Knows how much Rocket cares for {pet}."), misses: N("{pet}の「うらやましい」は 知らない。", "Has no idea {pet} envies Rocket.") },
    ],
    sees: { id: "owl", how: N("全部 見えて いる、ただ 1人。何も 言わず、ノートに 書く だけ。", "The only one who sees all of it. Says nothing, and writes it in a notebook.") },
    rumours: [
      N("トロもちは、{pet}を いじめて いる らしい。", "They say Toro Mochi bullies {pet}."),
      N("ロケットもちは、{pet}の 親分 らしい。", "They say Rocket Mochi is {pet}'s boss."),
      N("{pet}は、何も 気に して いない らしい。", "They say nothing ever bothers {pet}."),
      N("よもぎもちの 調査に よると、全部 天気の せい らしい。", "According to Yomogi Mochi's investigation, it is all because of the weather."),
    ],
    irony: [
      N("近い 人 ほど、気持ちを 言えない。", "The closer they are, the less they can say."),
      N("遠い 人 ほど、自信を 持って まちがえる。", "The farther away they are, the more confidently they get it wrong."),
      N("全部 わかって いる 人 だけが、だまって いる。", "The only one who understands everything keeps quiet."),
      N("一番 うらやましがられて いる 人が、一番 何も 知らない。", "The one everybody envies knows the least."),
    ],
  },
]);

/** The circles a character is in: as a member, as a half-knower or as the one who sees. */
export const circlesOf = (id) => CIRCLES.filter((c) => c.members.includes(id) || c.half.some((h) => h.id === id) || c.sees.id === id);

/** The ids of everyone in the cast, in the order they are written above. */
export const CAST_IDS = Object.freeze(Object.keys(PEOPLE));

const bondsOf = (id) =>
  Object.fromEntries(BONDS.flatMap(([a, b, aSees, bSees]) => (a === id ? [[b, aSees]] : b === id ? [[a, bSees]] : [])));

/** Everyone's settings, by id. */
export const PROFILES = Object.freeze(
  Object.fromEntries(CAST_IDS.map((id) => [id, Object.freeze({ id, ...PEOPLE[id], bonds: Object.freeze(bondsOf(id)) })])),
);

/** One character's settings, or null for somebody who is not in the cast. */
export const profileOf = (id) => PROFILES[id] ?? null;

/** What a writer (a person or an AI) needs to know to put these characters in a piece of content, as plain text. */
export function castBrief(ids = CAST_IDS) {
  return ids
    .map(profileOf)
    .filter(Boolean)
    .map((p) =>
      [
        `${p.id} — ${p.brief.en}`,
        `  from: ${p.from}; character: ${p.traits.join(", ")}`,
        `  job: ${p.job}`,
        `  hobby: ${p.hobby}`,
        `  loves: ${p.loves.join("; ")}. Undoing: ${p.undoing}`,
        `  says: "${p.catch.en}" / 「${p.catch.ja}」`,
        ...Object.entries(p.bonds).filter(([other]) => ids.includes(other)).map(([other, how]) => `  with ${other}: ${how}`),
        ...circlesOf(p.id).flatMap((c) => [
          ...c.hearts.filter((h) => h.from === p.id && (h.to === PET || ids.includes(h.to))).map((h) => `  to ${h.to}${h.when ? ` (${h.when.en})` : ""}, shows: ${h.shows.en} Keeps to itself: ${h.hides.en}`),
          ...c.half.filter((h) => h.id === p.id && c.members.some((m) => ids.includes(m))).map((h) => `  of ${c.members.join(", ")}: ${h.knows.en} ${h.misses.en}`),
          ...(c.sees.id === p.id && c.members.some((m) => ids.includes(m)) ? [`  of ${c.members.join(", ")}: ${c.sees.how.en}`] : []),
        ]),
      ].join("\n"),
    )
    .join("\n\n")
    .replaceAll("{pet}", "the player's pet");
}
