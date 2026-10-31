// Hanashishou 話匠 — Home and Condo / Visitor parking (Japanese version)
// Localised to Japan: registering your parents' car for the visitors' car park; reading a Japanese plate clearly (さくらの「さ」).

VAR band = 2
VAR rel_guard = 0

=== v1_at_the_gate ===
土曜日に両親が車で遊びに来ます。父から車のナンバーが届きました。「品川 500 さ 12-34」です。管理人室に行きます。 #note: plate=品川 500 さ 12-34 #vocab: 管理人室
管理人：はい、どうされましたか。
* {band <= 2} [土曜日に両親が来ます。車をとめてもいいですか。 #tone: neutral #lvl: 1 #ladder: register_visitor #speak]
* {band <= 3} [土曜日に両親が来るんですが、来客用の駐車場を使えますか。 #tone: warm #lvl: 2 #ladder: register_visitor #speak #vocab: 来客用]
* {band >= 3} [土曜日に両親が車で来るので、来客用駐車場の登録をお願いしたいんですが。 #tone: warm #lvl: 3 #ladder: register_visitor #speak #vocab: 登録]
* {band == 4} [今週の土曜日に両親が車で参りますので、来客用駐車場を事前に登録させていただけますか。 #tone: warm #lvl: 4 #ladder: register_visitor #speak]
* [駐車場。土曜日。 #tone: blunt #lvl: 1]
  管理人：ええと、どなたの車ですか。 #explain: one_word_answers
-
-> plate_loop

= plate_loop
{stopping:
- 管理人：はい。では、車のナンバーをお願いします。 #loop: plate #stretch #explain: ja_plate_reading
- 管理人：すみません、品川の…「た」ですか？もう一度お願いします。 #loop: plate #stretch
- 管理人：ゆっくり、一つずつお願いできますか。 #loop: plate #stretch
}
* [しながわごひゃくさいちにさんよん！ #tone: neutral #lvl: 1]
  管理人：品川…「た」の…ええと、早すぎて聞き取れませんでした。 #explain: ja_plate_reading
  -> plate_loop
* [スマホに書いてあります。 #tone: neutral #lvl: 1]
  管理人：ここからは見えないので、口で言っていただけますか。 #explain: ja_plate_reading
  -> plate_loop
+ {band == 1} [品川、500、「さ」、12-34です。 #tone: warm #lvl: 1 #ladder: spell_plate #speak]
  -> written
+ {band <= 2} [品川の500、ひらがなは「さ」、番号は12-34です。 #tone: warm #lvl: 2 #ladder: spell_plate #speak]
  -> written
+ {band >= 2} [品川500、「さくら」の「さ」、いち・にの、さん・よんです。 #tone: warm #lvl: 3 #ladder: spell_plate #speak]
  -> written
+ {band >= 3} [はい、品川の500、ひらがなは「さくら」の「さ」で、番号はいち・に、さん・よんです。 #tone: warm #lvl: 4 #ladder: spell_plate #speak]
  -> written

= written
~ rel_guard += 1
管理人：品川500、さ、12-34。はい、登録しました！
聞き間違えやすい字は、例の言葉を使って、一つずつ伝えました。 #pattern: clarification #framework: spell_it_out
-> DONE

=== v2_the_rules ===
管理人：来客用はV1からV10です。最大4時間までです。それを過ぎると、1時間500円かかります。 #note: hours=4時間 #explain: condo_visitors
-> rules_check

= rules_check
土曜日。父が車から電話をかけてきます。父：何時間とめられる？ #recall: hours
* [2時間]
  ちょっと短くないですか。答える前に、メモを確認しましょう。 #explain: check_notes
  -> rules_check
* [一日中]
  それだとお金がかかってしまいます。メモを確認しましょう。 #explain: check_notes
  -> rules_check
+ [4時間 #correct]
  4時間です。お昼ごはんにはじゅうぶんですね。
  -> thanks

= thanks
帰り道、管理人室の前を通ります。
* {band <= 2} [土曜日はありがとうございました。 #tone: warm #lvl: 1 #ladder: thank_guard #speak]
* {band <= 3} [車の登録、ありがとうございました。両親もすぐ駐車場がわかりました。 #tone: warm #lvl: 2 #ladder: thank_guard #speak]
* {band >= 3} [駐車場の件、ありがとうございました。両親も来客用の場所がすぐわかって、助かりました。 #tone: warm #lvl: 3 #ladder: thank_guard #speak]
* {band == 4} [土曜日は駐車場の件でお世話になりました。おかげさまで、両親もすぐに場所がわかり、とても助かりました。 #tone: warm #lvl: 4 #ladder: thank_guard #speak]
-
あいさつしましょう。言葉を順番に並べてください。 #game: sentence_builder:guard_thanks_front
{rel_guard >= 1: 管理人：いえいえ、いつでもどうぞ！|管理人：はい。}
何をしてもらったか、それでどう助かったかを具体的に伝えました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
