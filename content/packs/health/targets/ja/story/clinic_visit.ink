// Hanashishou 話匠 — Health / Seeing a doctor / At the clinic (Japanese version)
// Localised to Japan: a 内科 clinic (保険証, 問診票), the doctor, then the pharmacy next door.

VAR band = 2
VAR rel_clinic = 0

=== c1_registration ===
具合が悪いので、会社の近くの内科クリニックに行きました。受付で最初に何を聞かれるか考えてみましょう。 #predict: id_first #vocab: 受付
* [保険証 #correct]
* [症状]
* [支払い方法]
-
受付：こんにちは。初めてですか？保険証をお願いします。 #explain: ja_hokensho #vocab: 保険証
保険証を渡しました。
受付：では、こちらの問診票にご記入をお願いします。 #vocab: 問診票 #vocab: 記入
-> form_loop

= form_loop
{stopping:
- 「問診票」が何のことか、よくわかりません。 #loop: panel #stretch
- 受付：問診票です。こちらにご記入いただけますか？ #loop: panel #stretch
- 受付：今日の症状などを書いていただく紙なんですが…。 #loop: panel #stretch
}
* [はい。 #tone: neutral #lvl: 1]
  受付：はい…あの、書き方はわかりますか？ #explain: dont_fake_understanding
  -> form_loop
* [え？ #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  受付：問診票、です。
  -> form_loop
+ {band == 1} [すみません。もう一度お願いします。 #tone: neutral #lvl: 1 #ladder: ask_clarify #speak]
  -> explained
+ {band <= 2} [すみません、もう一度言っていただけますか。 #tone: warm #lvl: 2 #ladder: ask_clarify #speak]
  ~ rel_clinic += 1
  -> explained
+ {band >= 2} [すみません、よく聞き取れませんでした。症状を書く紙、ということですか。 #tone: warm #lvl: 3 #ladder: ask_clarify #speak]
  ~ rel_clinic += 1
  -> explained
+ {band >= 3} [すみません、「問診票」という言葉になじみがなくて。症状やアレルギーを書く用紙のことでしょうか。 #tone: warm #lvl: 4 #ladder: ask_clarify #speak]
  ~ rel_clinic += 1
  -> explained

= explained
受付：はい。今日の症状や、飲んでいるお薬、アレルギーなどを書く用紙です。 #explain: monshinhyou
問診票を書いて、受付に出しました。
受付：ありがとうございます。番号は15番です。2番の診察室の前でお待ちください。 #note: number=15番 #note: room=2番の診察室
わかったふりをしないで、聞き返して、自分の理解を確かめました。 #pattern: clarification #framework: pause_ask_check
-> DONE

=== c2_the_doctor ===
「15番の方、2番の診察室へどうぞ！」中に入りました。
渡辺先生：こんにちは。どうぞおかけください。今日はどうされましたか？ #explain: ja_dousaremashita
* {band <= 2} [熱があります。 #tone: neutral #lvl: 1 #ladder: describe_symptoms #speak #vocab: 熱]
  渡辺先生：熱ですね。いつからですか？ほかには？
  昨日からで、のども痛いと伝えました。
* {band <= 3} [昨日から熱があって、のどが痛いです。 #tone: neutral #lvl: 2 #ladder: describe_symptoms #speak #vocab: のど]
  渡辺先生：昨日からですね。
* {band >= 3} [昨日から熱があって、特に飲み込むときに、のどがかなり痛いです。 #tone: neutral #lvl: 3 #ladder: describe_symptoms #speak #vocab: 飲み込む]
  渡辺先生：飲み込むときに痛いんですね。
* {band == 4} [昨日から熱が続いていて、飲み込むときにのどがとても痛みます。それに、体がだるいです。 #tone: neutral #lvl: 4 #ladder: describe_symptoms #speak #vocab: だるい]
  渡辺先生：とてもわかりやすいです。ありがとうございます。
* [具合が悪い。 #tone: blunt #lvl: 1]
  渡辺先生：どんなふうにですか？熱ですか？せきですか？もう少し教えてください。
  熱とのどの痛みについて伝えました。
-
渡辺先生：せきは出ますか？お薬のアレルギーはありますか？ #vocab: せき #vocab: アレルギー
* [せきは出ません。アレルギーも、たぶんないと思います。 #tone: neutral]
* [夜に少しせきが出ます。アレルギーはありません。 #tone: neutral]
-
渡辺先生：では、診てみましょう…。のどがかなり赤いですね。のどの炎症のようです。抗生物質を出しておきますね。 #vocab: 炎症
症状を伝える練習をしましょう。文の終わりから作ってください。 #game: sentence_builder:clinic_symptom_back
症状と、いつからかを伝えて、詳しいことも加えました。 #pattern: description #framework: symptom_since_detail #vocab: 症状
-> DONE

=== c3_your_medicine ===
渡辺先生：お仕事を休むための診断書は必要ですか？ #explain: ja_shindansho #vocab: 診断書
* {band <= 2} [はい。診断書、お願いします。 #tone: neutral #lvl: 1 #ladder: ask_mc #speak]
* {band <= 3} [はい、今日の分の診断書をお願いできますか。 #tone: warm #lvl: 2 #ladder: ask_mc #speak]
* {band >= 3} [はい、お願いします。今日の分の診断書をいただけますか。この状態では仕事ができそうにないので。 #tone: warm #lvl: 3 #ladder: ask_mc #speak]
* {band == 4} [もし可能でしたら、今日と明日の分の診断書をお願いできますか。同僚にうつしたくないので。 #tone: warm #lvl: 4 #ladder: ask_mc #speak #vocab: うつす]
* [大丈夫です、仕事に戻ります。 #tone: neutral #lvl: 1]
  渡辺先生：熱があるなら、休んだほうがいいですよ。念のため書いておきますね。 #vocab: 休む
-
渡辺先生：では、今日と明日の分の診断書を出しておきます。よく休んで、水分をしっかりとってください。 #note: mc=今日と明日 #vocab: 水分
会計のあと、隣の薬局で薬剤師さんが薬の説明をします。 #explain: ja_yakkyoku
薬剤師：こちらは抗生物質です。1回1錠、1日3回、食後に飲んでください。 #note: dose=1日3回 #note: when=食後 #vocab: 抗生物質 #vocab: 錠 #vocab: 食後
薬剤師：よくなっても、最後まで全部飲みきってくださいね。 #note: course=全部飲みきって #explain: finish_all #vocab: 飲みきる
薬剤師：こちらは解熱剤です。つらいときに2錠、1日4回までにしてください。 #vocab: 解熱剤
-> dose_check

= dose_check
薬剤師：では、抗生物質は1日何回でしたか？ #recall: dose
* [1日4回]
  薬剤師：いいえ、4回までというのは解熱剤のほうです。抗生物質は違いますよ。 #explain: two_medicines
  -> dose_check
* [1日2回]
  薬剤師：2回ではありません。もう一度確かめてみてください。 #explain: check_notes
  -> dose_check
+ [1日3回 #correct]
  薬剤師：そのとおりです。食後ですね。
  -> check_back

= check_back
* {band <= 2} [はい。1日3回、食後、全部飲みます。 #tone: neutral #lvl: 1 #ladder: confirm_instructions #speak]
* {band <= 3} [1回1錠を1日3回、食後に飲んで、全部飲みきるんですね。 #tone: warm #lvl: 2 #ladder: confirm_instructions #speak]
* {band >= 3} [確認ですが、抗生物質は1日3回食後に1錠ずつで、最後まで飲みきる、ということですね。 #tone: warm #lvl: 3 #ladder: confirm_instructions #speak]
* {band == 4} [念のため確認させてください。抗生物質は1日3回、食後に1錠ずつ、最後まで飲みきる。解熱剤はつらいときだけ、1日4回まで、ということでよろしいですか。 #tone: warm #lvl: 4 #ladder: confirm_instructions #speak]
-
薬剤師：はい、そのとおりです。お大事に！ #vocab: お大事に
指示を繰り返して、正しく理解できたか確かめました。 #pattern: clarification #framework: summarise_and_check
-> DONE
