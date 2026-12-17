// AppError + bilingual error messages (shown to the player as-is).

export const ERRORS = Object.freeze({
  invalid: [400, "リクエストの内容が正しくありません。", "The request was not valid."],
  origin: [403, "このアプリからの操作だけを受け付けます。", "Only requests from this app are accepted."],
  host: [403, "このアドレスからは利用できません。", "This address is not allowed."],
  auth: [401, "ログインしてね。", "Please sign in."],
  forbiddenUser: [403, "このアカウントでは あそべません。", "This account isn't allowed to play here."],
  guestLimit: [429, "いまは ログインなしで はじめられないみたい。Google で ログインしてね。", "Playing without signing in isn't available right now. Please sign in with Google."],
  guestChat: [429, "きょうは たくさん おはなし したね！ つづきは Google で ほぞんしてからね。", "We talked a lot today! Save with Google to keep chatting."],
  saveConflict: [409, "この Google アカウントには もう キャラクターが います。", "This Google account already has a character."],
  moving: [409, "いま しんかの とちゅう みたい。すこし まってから もういちど ためしてね。", "Your pet is in the middle of something. Please try again in a moment."],
  notFound: [404, "見つかりませんでした。", "Not found."],
  planPast: [400, "もう すぎた じかんだよ。", "That time has already passed."],
  planFull: [409, "よていが いっぱいだよ。おわった よていを けしてね。", "Your calendar is full. Delete a plan you no longer need."],
  planDayFull: [409, "この日は よていが いっぱいだよ。", "That day is full."],
  planGone: [404, "その よていは もう ないよ。", "That plan is gone."],
  planLocked: [409, "この よていは かえられないよ。", "That plan can't be changed."],
  shopGone: [404, "その しょうひんは もう ないよ。", "That item is gone."],
  shopShort: [409, "はなまるが たりないよ。", "Not enough hanamaru."],
  shopOwned: [409, "それは もう もっているよ。", "You already have that."],
  shopOnTheWay: [409, "それは いま とどく とちゅうだよ。", "That one is already on its way."],
  shopFull: [409, "にもつが いっぱい。とどいて あけてから また ちゅうもんしてね。", "Too many parcels. Order again once one has arrived and been opened."],
  shopTooLate: [409, "もう はこんでいるから、キャンセルできないよ。", "It is already on its way, so it can't be cancelled."],
  shopNotHere: [409, "まだ とどいていないよ。", "It hasn't arrived yet."],
  shopNoRoom: [409, "へやが いっぱい。なにかを しまってね。", "The room is full. Put something away first."],
  mapNoSpot: [404, "その ばしょは まだ ないよ。", "That place isn't on the map yet."],
  mapAsleep: [409, "ねているよ。あした いこうね。", "It's asleep. Let's go tomorrow."],
  mapOut: [409, "いまは おでかけちゅうだよ。", "It's already out."],
  mapHome: [409, "もう おうちに いるよ。", "It's already home."],
  mapHungry: [409, "そこまで あるくには おなかが たりないよ… さきに ごはん たべたいな。", "I'm too hungry to walk that far… I'd like to eat first."],
  mapShort: [409, "はなまるが たりないよ。また こんど いこうね。", "Not enough hanamaru. Let's go another time."],
  mapLate: [409, "いまから いくと ねる じかんに まにあわないよ。あした いこう！", "If I went now I wouldn't be back by bedtime. Let's go tomorrow!"],
  mapTingly: [409, "いま からだが むずむず してるんだ… おでかけは もうすこし まってね。", "I feel all tingly right now… let's go out a little later."],
  mapTired: [409, "きょうは もう たくさん あるいたよ。あしが ぱんぱん！", "I've walked a lot today. My legs are done!"],
  away: [409, "おでかけちゅうだよ。かえってくるまで まってね。", "It's out. Wait until it comes home."],
  tooLarge: [413, "データが大きすぎます。", "The request is too large."],
  noPet: [409, "まだキャラクターがいません。", "There is no character yet."],
  petExists: [409, "すでにキャラクターがいます。", "A character already exists."],
  image: [400, "JPEG・PNG・WebP の写真を選んでね。", "Please choose a JPEG, PNG, or WebP photo."],
  imageSize: [413, "写真が大きすぎます（8MBまで）。", "That photo is too large (8 MB max)."],
  full: [409, "おなかいっぱい！ またあとでね。", "I'm full! Maybe later."],
  cooldown: [429, "ちょっと待ってね。", "Just a moment."],
  sleeping: [409, "ねているよ… 7時に おきるまで まってね。", "It's sleeping… wait until it wakes up at 7:00."],
  noLlm: [
    503,
    "ANTHROPIC_API_KEY が設定されていないので、おしゃべりや食事ができません。",
    "ANTHROPIC_API_KEY is not set, so chatting and feeding are unavailable.",
  ],
  noFal: [503, "FAL_KEY が設定されていないので、進化の絵を描けません。", "FAL_KEY is not set, so evolution art can't be drawn."],
  busy: [429, "AIが混みあっています。少し待ってもう一度ためしてね。", "The AI service is busy. Please try again shortly."],
  blocked: [
    422,
    "その内容はうまく受けとれなかったみたい。別の写真やことばでためしてね。",
    "That content couldn't be used. Try a different photo or message.",
  ],
  provider: [502, "AIサービスでエラーが起きました。もう一度ためしてね。", "The AI service returned an error. Please try again."],
  network: [502, "AIサービスにつながりませんでした。", "Couldn't reach the AI service."],
  timeout: [504, "時間がかかりすぎたので中断しました。", "The request took too long and was stopped."],
  billing: [502, "fal の残高や支払い設定を確認してください。", "Please check your fal balance or billing settings."],
  access: [502, "APIキーが無効か、権限がありません。", "The API key is invalid or lacks access."],
  sheet: [502, "進化の絵がうまく描けませんでした。", "The evolution artwork came out incomplete."],
  output: [502, "AIの返答を読みとれませんでした。", "The AI response couldn't be read."],
  jobState: [409, "いまはやり直せません。", "That can't be retried right now."],
  speed: [400, "その速さは選べません。", "That speed isn't available."],
  generic: [500, "うまくいきませんでした。", "Something went wrong."],
});

export class AppError extends Error {
  constructor(code, { status, detail, extra } = {}) {
    const def = ERRORS[code] ?? ERRORS.generic;
    super(detail ? `${code}: ${detail}` : code);
    this.code = ERRORS[code] ? code : "generic";
    this.status = status ?? def[0];
    this.detail = detail;
    this.extra = extra ?? null;
  }

  get body() {
    const def = ERRORS[this.code];
    return { ...(this.extra ?? {}), error: this.code, message: { ja: def[1], en: def[2] } };
  }
}

export function errorCode(error) {
  return error instanceof AppError ? error.code : "generic";
}
