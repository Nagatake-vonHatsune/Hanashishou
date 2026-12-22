// Hanashishou 話匠 — Social Life / Social Life / Mock interview (Japanese version; a demanding perfectionist)
// Your friend plays a tough interviewer: talk about yourself in order, then buy a moment and answer the weakness question.

VAR band = 2
VAR rel_chair = 0

=== iv1_tell_me ===
月曜日に昇進の面接があります。上司の高橋部長が「準備してあげる」と言ってくれました。クリップボードとタイマーを持っています。
高橋部長：本番は月曜日の10時。私は面接官よりずっと厳しいわよ。座りなさい。 #note: interview=10時
高橋部長：自己紹介をしてください。どうぞ。 #explain: tell_me_about_yourself
-> about_loop

= about_loop
{stopping:
- 高橋部長：…それだけ？もう一度。ちゃんと。 #loop: about #stretch
- 高橋部長：話が長い。やり直し。今、これまで、これから、の順で。 #loop: about #stretch
}
* [28歳です。コーヒーが好きです。 #tone: neutral #lvl: 1]
  高橋部長：コーヒーには興味ないわ。 #explain: tell_me_about_yourself
  -> about_loop
* [ええと、小さい町で生まれて、6歳のとき… #tone: neutral #lvl: 1]
  高橋部長：止めて。子どものころの話はいらないわ。 #explain: tell_me_about_yourself
  -> about_loop
+ {band == 1} [今、営業の仕事をしています。前は店で働いていました。これからチームリーダーになりたいです。 #tone: warm #lvl: 1 #ladder: about_me #speak]
  -> answered
+ {band <= 2} [今は営業をしています。その前は3年間、お店で働いていました。これからはチームをまとめる仕事がしたいです。 #tone: warm #lvl: 2 #ladder: about_me #speak]
  -> answered
+ {band >= 2} [現在は営業で、主に中小企業のお客様を担当しています。その前の3年間は小売業で働き、お客様の気持ちを読む力がつきました。今後はチームを率いる立場に挑戦したいと考えています。 #tone: warm #lvl: 3 #ladder: about_me #speak]
  -> answered
+ {band >= 3} [現在は営業職として、中小企業のお客様を担当しております。以前は3年間小売業に携わり、相手の要望をすばやくつかむ力を身につけました。今後はチームを率いる立場でさらに貢献したいと考え、御社を志望いたしました。 #tone: warm #lvl: 4 #ladder: about_me #speak #vocab: 携わる]
  -> answered

= answered
~ rel_chair += 1
高橋部長：今、これまで、これから。明確。簡潔。ほんの少しだけ感心したわ。
今していること、前にしていたこと、これからしたいことを話しました。 #pattern: description #framework: present_past_future
-> DONE

=== iv2_the_tough_one ===
高橋部長がペンをカチッと鳴らします。
高橋部長：あなたの短所は何ですか。 #explain: buy_time_story
-> stall

= stall
頭が真っ白になりました。高橋部長はじっと見ています。
* […… #tone: neutral #lvl: 1]
  高橋部長：沈黙。本番では、それが1年に感じられるわよ。 #explain: buy_time_story
  -> stall
* [わかりません。 #tone: neutral #lvl: 1]
  高橋部長：それなら準備不足ね。もう一度。 #explain: buy_time_story
  -> stall
+ [いい質問ですね。少し考えさせてください。 #tone: warm #lvl: 2 #speak]
  高橋部長：ふん。いいでしょう。どうぞ。
  -> weakness
+ [ええと、そうですね… #tone: neutral #lvl: 1 #speak]
  高橋部長：いいわ。でも、あまり待たせないで。
  -> weakness

= weakness
* {band <= 2} [ときどき、一人で仕事をしすぎます。今は早めにチームに相談しています。 #tone: warm #lvl: 1 #ladder: weakness #speak]
* {band <= 3} [何でも自分でやろうとしてしまうところです。今は、早めに助けを求めるようにしています。 #tone: warm #lvl: 2 #ladder: weakness #speak]
* {band >= 3} [仕事を一人で抱え込みがちなところです。最近はプロジェクトの早い段階で仕事を分担するようにしていて、締め切り前にあせることが減りました。 #tone: warm #lvl: 3 #ladder: weakness #speak #vocab: 抱え込む]
* {band == 4} [何でも自分で抱え込んでしまう傾向があります。改善のため、早い段階で業務を割り振り、こまめにチームと共有するよう心がけており、締め切り管理に大きな効果が出ております。 #tone: warm #lvl: 4 #ladder: weakness #speak #vocab: 傾向]
* [完璧主義なところです。 #tone: neutral #lvl: 1]
  高橋部長：みんなそう言うの。面接官はうんざりよ。 #explain: weakness_answer
-
-> time_check

= time_check
高橋部長：最後の質問。本番の面接は何時？ #recall: interview
* [9時]
  高橋部長：違う。1時間早く着くのは遅れるよりましだけど。 #explain: check_notes
  -> time_check
* [11時]
  高橋部長：違う。1時間の遅刻よ。許されないわ。 #explain: check_notes
  -> time_check
+ [10時 #correct]
  高橋部長：10時。9時45分には着いていなさい。
  -> finish

= finish
練習を、きちんと締めくくりましょう。言葉を並べてください。 #game: sentence_builder:interview_close_front
{rel_chair >= 2: 高橋部長：月曜日はうまくいくわ。当然よ。私が鍛えたんだから。|高橋部長：明日も練習しなさい。}
本当の短所を言い、それにどう取り組んでいるかを示しました。 #pattern: description #framework: weakness_action
-> DONE
