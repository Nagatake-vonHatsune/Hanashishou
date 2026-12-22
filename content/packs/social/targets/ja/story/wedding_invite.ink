// Hanashishou 話匠 — Social / Friends / The wedding invitation (Japanese version)
// Localised to Japan: you can only come to the evening after-party (二次会). Say yes with a clear condition, then make small talk with a stranger at the table.

VAR band = 2
VAR rel_aisyah = 0

=== wi1_the_rsvp ===
土曜日に、友だちの美咲が結婚します。挙式と披露宴はお昼の11時から、二次会は夜8時からです。あなたは夕方5時まで仕事の研修があるので、二次会しか行けません。 #note: wedding_dinner=夜8時 #vocab: 二次会
美咲：ねえ…来てくれるよね？お願い、来るって言って！ #explain: ja_wedding
* {band <= 2} [うん！でも、11時は行けない。研修があるの。夜は行けるよ。 #tone: warm #lvl: 1 #ladder: rsvp_partial #speak]
* {band <= 3} [もちろん！でも、5時まで研修があるから、二次会だけでもいい？ #tone: warm #lvl: 2 #ladder: rsvp_partial #speak]
* {band >= 3} [絶対行くよ！ただ、5時まで研修が入っていて、披露宴は無理なんだけど、二次会には行けるよ。それでもいい？ #tone: warm #lvl: 3 #ladder: rsvp_partial #speak]
* {band == 4} [何があっても行くよ！ただ、あいにく5時まで研修があって、挙式と披露宴は欠席させてもらうことになるんだけど、二次会には必ず行くね。 #tone: warm #lvl: 4 #ladder: rsvp_partial #speak]
* [無理。忙しい。 #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  美咲：えっ…二次会もだめ？ #explain: yes_with_condition_tip
-
-> sure_loop

= sure_loop
{stopping:
- 美咲：本当に、お昼は来られない？ちょっとだけでも？ #loop: sure #stretch #explain: yes_with_condition_tip
- 美咲：お母さんが、すごく会いたがってるんだけどな…。 #loop: sure #stretch
}
* [わかった、研修を休む。 #tone: neutral #lvl: 1]
  休めません。仕事の研修です。できないことを約束しないで。 #explain: dont_agree_if_you_cant
  -> sure_loop
* [たぶん…。 #tone: neutral #lvl: 1]
  「たぶん」だと、美咲は待ってしまいます。はっきり、やさしく。 #explain: yes_with_condition_tip
  -> sure_loop
+ {band == 1} [ごめん、無理なの。でも、二次会には行くよ。お母さんにも会うね！ #tone: warm #lvl: 1 #ladder: hold_kindly #speak]
  -> confirmed
+ {band <= 2} [本当にごめんね、行けないの。でも二次会には行くから、そのときにお母さんに会いたいな。 #tone: warm #lvl: 2 #ladder: hold_kindly #speak]
  -> confirmed
+ {band >= 2} [行けたらよかったんだけど、本当に。でも二次会にはまっすぐ行くし、お母さんにも絶対あいさつするね。 #tone: warm #lvl: 3 #ladder: hold_kindly #speak]
  -> confirmed
+ {band >= 3} [できることなら行きたいんだけど、どうしても抜けられない仕事でね。そのかわり、二次会には直行するし、お母さんには必ずごあいさつするから。 #tone: warm #lvl: 4 #ladder: hold_kindly #speak #vocab: 直行]
  -> confirmed

= confirmed
~ rel_aisyah += 1
美咲：やった！じゃあ、二次会でね。席、取っておくね。
行ける部分には「はい」と言い、条件を伝えて、温かい気持ちも伝えました。 #pattern: refusal #framework: yes_with_condition
-> DONE

=== wi2_the_table ===
土曜日の夜。会場は花でいっぱいです。となりの席は、知らない人です。バンドが有名なポップスを演奏していて、半分くらいの人がいっしょに歌っています。
-> dinner_check

= dinner_check
お客さん：こんばんは！今いらしたんですか。お昼はお見かけしませんでしたね。 #recall: wedding_dinner
* [11時に来ました]
  来ていません。研修でした。メモを確認しましょう。 #explain: check_notes
  -> dinner_check
* [5時に来ました]
  5時に研修が終わって、そのあと来ました。メモを確認しましょう。 #explain: check_notes
  -> dinner_check
+ [夜8時の二次会から来ました #correct]
  -> chat

= chat
* {band <= 2} [はい、二次会から来ました。美咲さんの友だちです。あなたは？ #tone: warm #lvl: 1 #ladder: table_chat #speak]
* {band <= 3} [はい、二次会からしか来られなかったんです。美咲さんとは大学の友だちで。どういうご関係ですか。 #tone: warm #lvl: 2 #ladder: table_chat #speak]
* {band >= 3} [ええ、残念ながら二次会からなんです。美咲さんとは大学からの付き合いで。新郎側と新婦側、どちらのお知り合いですか。 #tone: warm #lvl: 3 #ladder: table_chat #speak #vocab: 付き合い]
* {band == 4} [ええ、あいにく昼間は仕事でして。美咲さんとは大学時代からの長い付き合いなんです。そちらは新郎側ですか、それとも新婦側ですか。 #tone: warm #lvl: 4 #ladder: table_chat #speak #vocab: 付き合い]
-
お客さん：新郎側です！いとこなんです。すてきな会ですよね。
同意して、一言足しましょう。言葉を順番に並べてください。 #game: sentence_builder:wedding_lovely_front
お客さん：ですよね！それに、料理もおいしい。
答えて、自分のことを一言足し、聞き返しました。 #pattern: small_talk #framework: answer_detail_askback
-> DONE
