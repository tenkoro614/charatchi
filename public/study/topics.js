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
]);

export const TOPIC_IDS = Object.freeze(TOPICS.map((topic) => topic.id));
export const topicOf = (id) => TOPICS.find((topic) => topic.id === id) ?? null;

/** Marks an exam: `answers` is one choice (counted from 0) per question, in order. */
export function mark(topic, answers) {
  const right = topic.exam.map((question, i) => Number(answers?.[i]) === question.answer);
  const score = right.filter(Boolean).length;
  return { right, score, total: topic.exam.length, passed: score >= topic.passAt };
}
