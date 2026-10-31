// Hanashishou 話匠 — Office / Meetings / The stand-up update (Japanese version)
// Localised to Japan: the morning meeting (朝会). A done-now-next update to your section chief in polite Japanese, admitting what you don't know, then following up.

VAR band = 2
VAR rel_lim = 0

=== su1_the_standup ===
月曜日の朝会です。一人1分ずつ報告します。あなたの担当は、お客様アンケートです。金曜日に回答の受付を終え、今は分析中です。報告書の締め切りは金曜日です。 #note: next=金曜日 #vocab: 朝会
林課長：じゃあ、次。アンケートはどうなってる？ #explain: done_now_next
* {band <= 2} [アンケートは終わりました。今、答えを見ています。報告書は金曜日にできます。 #tone: neutral #lvl: 1 #ladder: give_update #speak]
* {band <= 3} [アンケートは先週終わりました。今は回答を見ていて、報告書は金曜日にできる予定です。 #tone: warm #lvl: 2 #ladder: give_update #speak]
* {band >= 3} [アンケートは金曜日に締め切りました。現在は回答を分析していて、報告書は予定どおり今週の金曜日に提出できる見込みです。 #tone: warm #lvl: 3 #ladder: give_update #speak #vocab: 予定どおり]
* {band == 4} [簡単にご報告いたします。アンケートは金曜日に締め切り、現在は回答の分析を進めております。報告書は予定どおり、今週金曜日に提出いたします。 #tone: warm #lvl: 4 #ladder: give_update #speak #vocab: 予定どおり]
* [アンケートは大丈夫です。 #tone: blunt #lvl: 1]
  林課長：大丈夫って、終わったってこと？ #explain: done_now_next
-
-> rate_loop

= rate_loop
{stopping:
- 林課長：わかった。回答率はどのくらい？ #loop: rate #stretch #explain: dont_fake_understanding
- 林課長：だいたいでいいよ。数字だけ。 #loop: rate #stretch
}
* [たぶん90%くらいです。 #tone: neutral #lvl: 1]
  あてずっぽうです。数字がまちがっていたら、そのまま資料に載ってしまうかもしれません。 #explain: dont_fake_understanding
  -> rate_loop
* [ええと…あの…。 #tone: neutral #lvl: 1]
  朝会での沈黙は長く感じます。「確認します」と言っていいんですよ。 #explain: dont_fake_understanding
  -> rate_loop
+ {band == 1} [すみません、今はわかりません。確認して、今日お知らせします。 #tone: warm #lvl: 1 #ladder: admit_check #speak]
  -> noted
+ {band <= 2} [すみません、今すぐにはわからないので、確認して、会議のあとにお送りします。 #tone: warm #lvl: 2 #ladder: admit_check #speak]
  -> noted
+ {band >= 2} [正確な数字が手元にないので、確認して、このあとすぐメールでお送りします。 #tone: warm #lvl: 3 #ladder: admit_check #speak]
  -> noted
+ {band >= 3} [うろ覚えで不正確な数字をお伝えするのは避けたいので、確認のうえ、会議後すぐにメールでご報告いたします。 #tone: warm #lvl: 4 #ladder: admit_check #speak #vocab: うろ覚え]
  -> noted

= noted
~ rel_lim += 1
林課長：了解、よろしく。じゃあ次！
終わったこと、今していること、次にすることを伝え、あてずっぽうは言いませんでした。 #pattern: description #framework: present_past_future
-> DONE

=== su2_the_follow_up ===
会議のあとで確認すると、回答率は64%でした。経理の佐々木さんが来ます。
佐々木：林課長が、役員会用に報告書がほしいって。締め切りはいつだっけ？
-> next_check

= next_check
報告書の締め切りはいつですか。 #recall: next
* [水曜日]
  それでは早すぎます。メモを確認しましょう。 #explain: check_notes
  -> next_check
* [来週の月曜日]
  それでは締め切りを過ぎています。メモを確認しましょう。 #explain: check_notes
  -> next_check
+ [金曜日 #correct]
  佐々木：金曜日ね。了解、伝えておく。
  -> email

= email
林課長へのフォローのメールを書きましょう。正しい順番に並べてください。 #game: phrase_fit:followup_email
* {band <= 2} [林課長に数字を送りました。ありがとうございます、佐々木さん。 #tone: warm #lvl: 1 #ladder: close_loop #speak]
* {band <= 3} [林課長には、さっき数字をメールしたので、もう届いていると思います。ありがとうございます。 #tone: warm #lvl: 2 #ladder: close_loop #speak]
* {band >= 3} [先ほど林課長に回答率をお送りして、佐々木さんにもCCを入れておきました。これで情報がそろいますね。 #tone: warm #lvl: 3 #ladder: close_loop #speak]
* {band == 4} [先ほど林課長に数字をお送りし、佐々木さんもCCに入れておきました。金曜日の前に、皆さんと認識をそろえておければと思います。 #tone: warm #lvl: 4 #ladder: close_loop #speak]
-
佐々木：さすが、早いね！
言ったとおりにフォローし、事実と次の日にちを伝えました。 #pattern: description #framework: summarise_propose_check
-> DONE
