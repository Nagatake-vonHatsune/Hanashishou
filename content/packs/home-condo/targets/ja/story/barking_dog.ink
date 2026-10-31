// Hanashishou 話匠 — Home and Condo / The barking dog (Japanese version)
// Localised to Japan: a neighbour's dog in the next flat barks all day. Raise it gently, listen, and agree on something that works for both.

VAR band = 2
VAR rel_lee = 0

=== bd1_the_knock ===
あなたは在宅勤務をしています。毎日9時から6時まで、となりの犬がほえています。土曜日の朝、高橋さんの部屋のドアをノックします。 #vocab: ほえる
高橋：あら、こんにちは。どうかなさいました？
* {band <= 2} [こんにちは、高橋さん。すみません。昼間、犬がよくほえています。 #tone: warm #lvl: 1 #ladder: raise_dog #speak]
* {band <= 3} [こんにちは、高橋さん。お休みのところすみません。在宅で仕事をしているんですが、昼間、ワンちゃんがよくほえていて。 #tone: warm #lvl: 2 #ladder: raise_dog #speak]
* {band >= 3} [おはようございます、高橋さん。土曜日にすみません。在宅勤務をしているんですが、お留守の間、ワンちゃんがかなりほえているようでして。 #tone: warm #lvl: 3 #ladder: raise_dog #speak #vocab: 留守]
* {band == 4} [おはようございます。お休みのところ申し訳ありません。在宅で仕事をしておりまして、ご存じないかもしれませんが、お留守の間、ワンちゃんがかなりほえているようなんです。 #tone: warm #lvl: 4 #ladder: raise_dog #speak #vocab: 留守]
* [犬がうるさいです。 #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  高橋：…はい？ #explain: complain_softly
-
高橋：まあ、本当に？私、8時から6時まで仕事なんです。夫が新しい仕事を始めてから、モチは一日中ひとりで…。 #note: alone=8時から6時まで #explain: complain_softly
-> side_loop

= side_loop
{stopping:
- 高橋：どうしたらいいのかしら。会社には連れて行けないし…。 #loop: side #stretch #explain: complain_softly
- 高橋：さびしいだけなのよ、きっと。 #loop: side #stretch
}
* [それはそちらの問題です。 #tone: neutral #lvl: 1]
  高橋さんは傷ついたようです。まず、相手の気持ちをわかっていると伝えましょう。 #explain: complain_softly
  -> side_loop
* [じゃあ、いいです。 #tone: neutral #lvl: 1]
  それでは、ほえるのは続きます。相手を理解しながら、変えてほしいことを頼めますよ。 #explain: complain_softly
  -> side_loop
+ {band == 1} [そうですね。さびしいですね。お昼に散歩はどうですか。 #tone: warm #lvl: 1 #ladder: suggest_fix #speak]
  -> agreed
+ {band <= 2} [わかります。さびしいんですね。お昼にだれかが散歩に連れて行くのはどうでしょう。 #tone: warm #lvl: 2 #ladder: suggest_fix #speak]
  -> agreed
+ {band >= 2} [それは仕方ないですね。きっとさびしいんだと思います。お昼にペットシッターさんを頼むのはどうでしょう。週に一度なら、わたしが散歩に連れて行ってもいいですよ。 #tone: warm #lvl: 3 #ladder: suggest_fix #speak #vocab: ペットシッター]
  -> agreed
+ {band >= 3} [ごもっともです。一日中ひとりでは、さびしいですよね。お昼にどなたかに散歩をお願いするのはいかがでしょう。週に一度でしたら、わたしがお連れしてもかまいません。 #tone: warm #lvl: 4 #ladder: suggest_fix #speak]
  -> agreed

= agreed
~ rel_lee += 1
高橋：本当に？なんてご親切に。ほかの日はペットシッターさんを頼みますね。
自分への影響を伝え、相手の話を聞いて、お互いに助かる案を出しました。 #pattern: complaint #framework: soften_effect_request
-> DONE

=== bd2_wednesday ===
水曜日。お昼にモチを散歩に連れて行きます。その夜、高橋さんからメッセージが来ます。
高橋：本当にありがとう！モチはどうでした？今日は静かでしたか。
-> alone_check

= alone_check
まず確認です。モチは毎日、何時から何時までひとりですか。 #recall: alone
* [9時から5時まで]
  近いですが、違います。メモを確認しましょう。 #explain: check_notes
  -> alone_check
* [午前中だけ]
  一日中ひとりです。メモを確認しましょう。 #explain: check_notes
  -> alone_check
+ [8時から6時まで #correct]
  8時から6時まで。犬にとっては長い一日です。お昼の散歩がいい区切りになります。
  -> reply

= reply
* {band <= 2} [とてもうれしそうでした！散歩のあとは静かでした。ありがとうございます。 #tone: warm #lvl: 1 #ladder: report_back #speak]
* {band <= 3} [すごく喜んでいましたよ！午後はずっと静かでした。ペットシッターさんを頼んでくださって、ありがとうございます。 #tone: warm #lvl: 2 #ladder: report_back #speak]
* {band >= 3} [とても楽しそうでした！午後はずいぶん静かだったので、効果があったみたいです。すぐに対応してくださって、ありがとうございます。 #tone: warm #lvl: 3 #ladder: report_back #speak]
* {band == 4} [大はしゃぎでしたよ。午後は見違えるほど静かで、ペットシッターさんの効果は大きかったと思います。早速ご対応いただき、本当にありがとうございました。 #tone: warm #lvl: 4 #ladder: report_back #speak]
-
次の約束のメッセージを送りましょう。言葉を順番に並べてください。 #game: sentence_builder:dog_next_front
高橋：じゃあ、また来週の水曜日に！モチもありがとうって言ってます。🐶
様子を伝え、すぐ対応してくれたことにお礼を言い、次につなげました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
