// Hanashishou 話匠 — Social Life / Friends / Weekend plans (Japanese version)
// Localised to Japan: hiking Mt Takao with a friend; suggest another day, agree a time; then the train is late.

VAR band = 2
VAR rel_aisyah = 0

=== w1_invite ===
木曜日の夜。友だちの美咲さんからメッセージが届きました。 #vocab: 週末
美咲：ねえ、日曜の朝、高尾山にハイキングに行かない？何人かで行くんだ。 #explain: ja_casual_friends #vocab: ハイキング
行きたいのですが、日曜の朝はマレーシアの家族とビデオ通話の予定があります。
* {band <= 2} [すみません、日曜日はだめです。土曜日はいいです。 #tone: neutral #lvl: 1 #ladder: counter_offer #speak]
* {band <= 3} [楽しそう！でも日曜日は用事があるんです。土曜日はどうですか。 #tone: warm #lvl: 2 #ladder: counter_offer #speak #vocab: 用事]
  ~ rel_aisyah += 1
* {band >= 3} [行きたいんだけど、日曜の朝は家族と電話する約束があって。土曜日じゃだめかな？ #tone: warm #lvl: 3 #ladder: counter_offer #speak]
  ~ rel_aisyah += 1
* {band == 4} [いいね、行きたい！ただ、あいにく日曜の朝は家族とビデオ通話の予定が入ってて。もしよかったら、土曜日にできないかな？一日空いてるから。 #tone: warm #lvl: 4 #ladder: counter_offer #speak]
  ~ rel_aisyah += 1
* [無理。日曜はだめ。 #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  美咲：あ…そっか。 #explain: soften_no_friends
-
-> time_loop

= time_loop
{stopping:
- 美咲：土曜日ならいけるよ！何時がいい？ #loop: time #stretch
- 美咲：うーん、で、何時にする？混む前に行きたいな。 #loop: time #stretch
}
* [何時でもいいです。 #tone: neutral #lvl: 1]
  美咲：何時でも？お昼は混むよ〜。 #explain: vague_friends
  -> time_loop
* [遅いほうがいい。寝たいから。 #tone: neutral #lvl: 1]
  美咲：あはは、わかる。でもお昼はすごく混むんだよね。 #explain: vague_friends
  -> time_loop
+ {band == 1} [7時半はどうですか。 #tone: neutral #lvl: 1 #ladder: suggest_time #speak]
  -> agreed
+ {band <= 2} [7時半はどう？混む前に登れるから。 #tone: warm #lvl: 2 #ladder: suggest_time #speak]
  -> agreed
+ {band >= 2} [7時半はどうかな？混む前に登れるし、下りたらお昼にそばも食べられるよ。 #tone: warm #lvl: 3 #ladder: suggest_time #speak]
  -> agreed
+ {band >= 3} [じゃあ、7時半に待ち合わせるのはどう？それなら混雑を避けられるし、下山したらふもとでそばでも食べようよ。 #tone: warm #lvl: 4 #ladder: suggest_time #speak #vocab: 混雑]
  -> agreed

= agreed
美咲：決まり！土曜日の7時半、高尾山口駅の改札ね。水を忘れずに！ #note: plan=7時半 #note: place=高尾山口駅の改札 #remember: hike_place=高尾山 #vocab: 改札
確認の返事をしましょう。言葉を順番に並べてください。 #game: sentence_builder:weekend_confirm_front
都合の悪い日には理由を言って別の日を提案し、時間と場所をはっきり決めました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== w2_late ===
土曜日の7時20分。電車が遅れています。 #vocab: 遅れる
-> plan_check

= plan_check
待ち合わせは何時でしたか？ #recall: plan
* [7時]
  メモを見直しました。もう少し遅い時間です。 #explain: check_notes
  -> plan_check
* [8時]
  メモを見直しました。もっと早い時間です。 #explain: check_notes
  -> plan_check
+ [7時半 #correct]
  そうです、7時半。10分ぐらい遅れそうです。
  -> sorry

= sorry
* {band <= 2} [すみません、遅れます。10分ぐらいです。 #tone: neutral #lvl: 1 #ladder: sorry_late #speak]
* {band <= 3} [ごめん、電車が遅れてて。10分ぐらいで着くよ。 #tone: warm #lvl: 2 #ladder: sorry_late #speak]
  ~ rel_aisyah += 1
* {band >= 3} [本当にごめん、電車が遅れてるんだ。10分ぐらいで着くから、先に行っててもいいよ！ #tone: warm #lvl: 3 #ladder: sorry_late #speak]
  ~ rel_aisyah += 1
* {band == 4} [ごめん、信号トラブルで電車が止まってて。7時40分ごろには着けると思う。準備ができてたら待たずに先に行ってて、すぐ追いつくから。 #tone: warm #lvl: 4 #ladder: sorry_late #speak #vocab: 追いつく]
  ~ rel_aisyah += 1
* [今行く。 #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  美咲：今って、何時ごろ？もうみんな来てるよ。 #explain: give_a_time
-
{rel_aisyah >= 2: 美咲：大丈夫！登山口で待ってるね。気をつけて来てね！|美咲：わかった。じゃあね。}
一度謝って、着く時間を伝え、相手が困らないようにしました。 #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
