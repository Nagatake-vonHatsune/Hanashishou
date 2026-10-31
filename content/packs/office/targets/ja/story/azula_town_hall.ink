// Hanashishou 話匠 — Office / Meetings / The town hall (Japanese version; cameo: Azula, company chairperson)
// Localised to Japan: the all-company meeting (全社集会). Ask the chairperson a clear question in keigo, narrow it down when she pushes, then sum up her answer.

VAR band = 2
VAR rel_azula = 0

=== th1_the_question ===
年に一度の全社集会。ホールには300人。壇上では、アズーラ会長があいさつを終えたところです。あなたのチームは、新しいリモートワークの制度について知りたがっています。 #vocab: 全社集会
アズーラ会長：質問を受け付けます。遠慮はいりません。かみついたりしませんから。たぶん。 #explain: town_hall_questions
* {band <= 2} [おはようございます。在宅勤務について、質問があります。 #tone: neutral #lvl: 1 #ladder: ask_chair #speak]
* {band <= 3} [おはようございます。マーケティング部の者です。リモートワークの制度について伺ってもよろしいですか。 #tone: warm #lvl: 2 #ladder: ask_chair #speak]
* {band >= 3} [おはようございます。マーケティング部の者です。新しいリモートワーク制度について、もう少し詳しくお聞かせいただけますか。 #tone: warm #lvl: 3 #ladder: ask_chair #speak]
* {band == 4} [アズーラ会長、ご説明ありがとうございました。マーケティング部の者でございます。リモートワーク制度につきまして、もう少し詳しくお伺いできればと存じます。 #tone: warm #lvl: 4 #ladder: ask_chair #speak]
* [在宅勤務はどうなるんですか。 #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  アズーラ会長：まず、あなたはどなた？ #explain: town_hall_questions
-
-> narrow_loop

= narrow_loop
{stopping:
- アズーラ会長：「詳しく」では広すぎます。具体的に、何が知りたいのですか。 #loop: narrow #stretch #explain: narrow_your_question
- アズーラ会長：あと299人が待っています。質問は一つにしてください。 #loop: narrow #stretch
}
* [全部です。 #tone: neutral #lvl: 1]
  ホールが静まり返ります。「全部」は、答えられる質問ではありません。 #explain: narrow_your_question
  -> narrow_loop
* [あ…いえ、大丈夫です。 #tone: neutral #lvl: 1]
  大事な質問がありましたよね。あきらめずに、小さく絞りましょう。 #explain: narrow_your_question
  -> narrow_loop
+ {band == 1} [いつ始まりますか。全部のチームですか。 #tone: warm #lvl: 1 #ladder: narrow_question #speak]
  -> answered
+ {band <= 2} [すみません。いつから始まるのか、全部のチームが対象なのかを知りたいです。 #tone: warm #lvl: 2 #ladder: narrow_question #speak]
  -> answered
+ {band >= 2} [失礼しました。具体的には、いつから始まるのか、そして全部署が対象なのか一部なのか、という点です。 #tone: warm #lvl: 3 #ladder: narrow_question #speak]
  -> answered
+ {band >= 3} [ごもっともです。では二点に絞らせていただきます。開始時期と、全社一律での導入か一部の部署のみか、という点でございます。 #tone: warm #lvl: 4 #ladder: narrow_question #speak #vocab: 一律]
  -> answered

= answered
~ rel_azula += 1
アズーラ会長：よろしい。1月1日から、経理部と情報システム部の二つで試行します。うまくいけば、6月にほかの部署も続きます。 #note: start=1月1日
ていねいに質問し、答えられる大きさまで質問を絞りました。 #pattern: clarification #framework: pause_ask_check
-> DONE

=== th2_the_summary ===
アズーラ会長：これで答えになりましたか。 #explain: town_hall_questions
-> start_check

= start_check
まとめる前に確認しましょう。試行はいつ始まりますか。 #recall: start
* [6月1日]
  それはほかの部署が続く時期です。メモを確認しましょう。 #explain: check_notes
  -> start_check
* [来月]
  そんなに早くありません。メモを確認しましょう。 #explain: check_notes
  -> start_check
+ [1月1日 #correct]
  -> sum_up

= sum_up
* {band <= 2} [はい、ありがとうございます。1月1日から経理部と情報システム部で、ほかのチームは6月からですね。 #tone: warm #lvl: 1 #ladder: sum_up_chair #speak]
* {band <= 3} [はい、ありがとうございます。1月1日に経理部と情報システム部から始まって、うまくいけば6月にほかの部署も、ということですね。 #tone: warm #lvl: 2 #ladder: sum_up_chair #speak]
* {band >= 3} [はい、よくわかりました。確認させてください。1月1日から経理部と情報システム部で試行し、結果がよければ6月からほかの部署にも導入される、ということですね。 #tone: warm #lvl: 3 #ladder: sum_up_chair #speak]
* {band == 4} [ありがとうございます。要約いたしますと、1月1日より経理部と情報システム部で試行し、成果が確認できれば6月に全社展開される、という理解でよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: sum_up_chair #speak #vocab: 展開]
-
{rel_azula >= 1: アズーラ会長：そのとおり。明確な質問に、明確なまとめ。そういうのをもっとお願いします。|アズーラ会長：そのとおり。次の質問。}
会長室へのお礼のメールを、正しい順番に並べましょう。 #game: phrase_fit:town_hall_email
事実を確認してまとめ、相手に確かめてもらいました。 #pattern: clarification #framework: summarise_and_check
-> DONE
