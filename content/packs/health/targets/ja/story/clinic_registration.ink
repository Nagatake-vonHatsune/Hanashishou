// Hanashishou 話匠 — Health / Seeing a doctor / First visit at the clinic (Japanese version, Starter)
// Localised to Japan: first visit (初診) with your health insurance card and a questionnaire. Remember your number, then tell the nurse what's wrong.

VAR band = 2
VAR rel_clinic = 0

=== cr1_the_counter ===
のどが痛いので、新しい家の近くのクリニックに来ました。ここは初めてです。 #vocab: のど
受付：おはようございます。初診ですか。
* {band <= 2} [はい。初診です。 #tone: neutral #lvl: 1 #ladder: say_first_visit #speak #vocab: 初診]
* {band <= 3} [はい、初めてです。何か書く紙はありますか。 #tone: warm #lvl: 2 #ladder: say_first_visit #speak]
* {band >= 3} [はい、初診です。問診票に記入したほうがいいですか。 #tone: warm #lvl: 3 #ladder: say_first_visit #speak #vocab: 記入]
* {band == 4} [はい、初めて伺いました。先に問診票などに記入する必要はございますか。 #tone: warm #lvl: 4 #ladder: say_first_visit #speak #vocab: 記入]
* [はい。先生。 #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  受付：はい、先生に診ていただけますよ。でも、その前に受付をお願いします。 #explain: register_first
-
-> id_loop

= id_loop
{stopping:
- 受付：保険証をお願いします。 #loop: id #stretch #explain: register_first
- 受付：受付に保険証が必要なんです。 #loop: id #stretch
}
* [ありません。 #tone: neutral #lvl: 1]
  受付：保険証がないと、全額自己負担になってしまいますが…。お財布の中はいかがですか。
  -> id_loop
* [なぜですか。 #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  受付：初めての方は、みなさんに見せていただいているんです。
  -> id_loop
+ {band == 1} [はい、保険証です。 #tone: warm #lvl: 1 #ladder: hand_id #speak #vocab: 保険証]
  -> numbered
+ {band <= 2} [はい、どうぞ。保険証です。これでいいですか。 #tone: warm #lvl: 2 #ladder: hand_id #speak #vocab: 保険証]
  -> numbered
+ {band >= 2} [はい、保険証です。在留カードも必要ですか。 #tone: warm #lvl: 3 #ladder: hand_id #speak #vocab: 保険証]
  -> numbered
+ {band >= 3} [こちら、保険証でございます。在留カードもお見せしたほうがよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: hand_id #speak #vocab: 保険証]
  -> numbered

= numbered
~ rel_clinic += 1
受付：はい、大丈夫です。27番です。20分ぐらいお待ちください。 #note: queue=27番
受付の人にお礼を言いましょう。後ろから順番に並べてください。 #game: sentence_builder:clinic_wait_back
答えて、必要なことをつけ加えて、それでいいか確認しました。 #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== cr2_the_nurse ===
20分後、看護師さんが番号を呼びました。
-> number_check

= number_check
あなたは何番ですか。 #recall: queue
* [21番]
  21番ではありません。メモを確認しましょう。 #explain: check_notes
  -> number_check
* [72番]
  数字が反対です。メモを確認しましょう。 #explain: check_notes
  -> number_check
+ [27番 #correct]
  -> nurse

= nurse
看護師：27番の方？こんにちは。今日はどうされましたか。
* {band <= 2} [のどが痛いです。二日前からです。 #tone: neutral #lvl: 1 #ladder: describe_symptom #speak #vocab: のど]
* {band <= 3} [のどが痛いんです。おとといから痛くなりました。 #tone: warm #lvl: 2 #ladder: describe_symptom #speak #vocab: のど]
* {band >= 3} [二日前からのどが痛くて、朝起きたときが特にひどいんです。 #tone: warm #lvl: 3 #ladder: describe_symptom #speak #vocab: のど]
* {band == 4} [二日ほど前からのどの痛みが続いておりまして、特に朝起きたときがいちばんつらいです。 #tone: warm #lvl: 4 #ladder: describe_symptom #speak #vocab: のど]
* [病気です。 #tone: blunt #lvl: 1]
  看護師：病気…どこが痛いですか。
-
看護師：わかりました。薬のアレルギーはありますか。ない？はい、では先生がお呼びしますね。 #vocab: アレルギー
診察室に入る前に、クリニックの言葉を確認しましょう。 #game: vocab_quiz:clinic_words
何が、いつから、くわしく一つ、を伝えました。 #pattern: description #framework: symptom_since_detail
-> DONE
