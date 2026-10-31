// Hanashishou 話匠 — Health / Seeing a doctor / At the pharmacy (Japanese version)
// Localised to Japan: describing a cold at a drugstore pharmacy counter, asking for medicine that won't make you sleepy, then reading the dose back.

VAR band = 2
VAR rel_pharm = 0

=== ph1_the_counter ===
3日前から、鼻がつまって、せきが出ます。仕事で車を運転するので、眠くなるわけにはいきません。ドラッグストアの薬のカウンターに行きます。
薬剤師：こんにちは。どうされましたか。
* {band <= 2} [せきと鼻づまりがあります。3日前からです。 #tone: neutral #lvl: 1 #vocab: 鼻づまり #ladder: describe_cold #speak]
* {band <= 3} [3日前から、せきと鼻づまりがあるんですが、何かいい薬はありますか。 #tone: warm #lvl: 2 #ladder: describe_cold #speak]
* {band >= 3} [3日ほど前から鼻がつまっていて、から咳も続いているんです。何かおすすめの薬はありますか。 #tone: warm #lvl: 3 #ladder: describe_cold #speak]
* {band == 4} [ここ3日ほど鼻づまりと、しつこいから咳が続いておりまして。特に夜がひどいのですが、何かおすすめはございますか。 #tone: warm #lvl: 4 #ladder: describe_cold #speak]
* [薬。 #tone: blunt #lvl: 1]
  薬剤師：どのような症状でしょうか。 #explain: one_word_answers
-
薬剤師：こちらがよく効きますよ。1回1錠、1日3回、食後に飲んでください。 #note: dose=1日3回
-> drowsy_loop

= drowsy_loop
{stopping:
- 薬剤師：あ、それから、少し眠くなることがあります。大丈夫ですか。 #loop: drowsy #stretch #explain: drowsy_medicine
- 薬剤師：夜に飲む方が多いですね。では、お会計しましょうか。 #loop: drowsy #stretch
}
* [はい、大丈夫です。 #tone: neutral #lvl: 1]
  思い出してください。今日の午後、仕事で運転します。眠くなっては困ります。 #explain: drowsy_medicine
  -> drowsy_loop
* [はい、お願いします。 #tone: neutral #lvl: 1]
  薬剤師：飲んだあとは、運転しないでくださいね。 #explain: dont_fake_understanding
  -> drowsy_loop
+ {band == 1} [すみません、仕事で運転します。眠くならない薬はありますか。 #tone: warm #lvl: 1 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band <= 2} [実は、仕事で車を運転するんです。眠くならない薬はありませんか。 #tone: warm #lvl: 2 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band >= 2} [あ、仕事で運転するので、眠くなるのはちょっと困るんです。眠くなりにくいタイプはありますか。 #tone: warm #lvl: 3 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band >= 3} [教えていただいてありがとうございます。運転の仕事をしておりますので、眠気が出るものは避けたいのですが、ほかに何かございますか。 #tone: warm #lvl: 4 #ladder: ask_non_drowsy #speak #vocab: 眠気]
  -> swapped

= swapped
~ rel_pharm += 1
薬剤師：それは大事ですね。こちらは眠くなりにくいお薬です。飲み方は同じで、1日3回、食後です。
症状、いつからか、そして大事なこと（運転すること）を伝えました。 #pattern: request #framework: symptom_since_detail
-> DONE

=== ph2_reading_back ===
薬剤師：ほかに何かご質問はありますか。
-> dose_check

= dose_check
飲み方を確認しましょう。1日に何回飲みますか。 #recall: dose
* [1日2回]
  ちょっと違います。メモを確認しましょう。 #explain: check_notes
  -> dose_check
* [寝る前に1回]
  それは眠くなる薬の話です。メモを確認しましょう。 #explain: check_notes
  -> dose_check
+ [1日3回 #correct]
  そうです。1日3回です。
  -> read_back

= read_back
* {band <= 2} [1回1錠、1日3回、食後ですね。 #tone: warm #lvl: 1 #ladder: read_back_dose #speak]
* {band <= 3} [確認ですが、1回1錠を1日3回、ごはんのあとに飲めばいいんですよね。 #tone: warm #lvl: 2 #ladder: read_back_dose #speak]
* {band >= 3} [念のため確認させてください。1回1錠を1日3回、食後に。それから、これは眠くなりにくいほうですね。 #tone: warm #lvl: 3 #ladder: read_back_dose #speak]
* {band == 4} [確認させていただきます。1回1錠を1日3回食後に服用し、1週間たってもよくならなければ、病院を受診すればよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: read_back_dose #speak #vocab: 服用]
-
薬剤師：そのとおりです。1週間たってもよくならなければ、病院に行ってくださいね。
箱に書いてもらいましょう。言葉を順番に並べてください。 #game: sentence_builder:pharmacy_write_front
薬剤師：はい、箱に書いておきますね。お大事に！
飲み方を自分の言葉でくり返して、聞きもらしがないように確認しました。 #pattern: clarification #framework: summarise_and_check
-> DONE
