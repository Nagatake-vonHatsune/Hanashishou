// Hanashishou 話匠 — Health / Staying well / The blood test (Japanese version)
// Localised to Japan: the yearly company health check (健康診断). Be honest about breaking your fast, rebook, then ask the right questions about the results.

VAR band = 2
VAR rel_nurse = 0

=== bt1_the_fast ===
会社の健康診断の日です。案内には「採血の10時間前から、水以外は飲食しないでください」と書いてありました。でも今朝、うっかり砂糖入りのコーヒーを飲んでしまいました。 #note: fast=10時間 #vocab: 健康診断
看護師：おはようございます。昨夜から何も召し上がっていませんよね。 #explain: be_honest_with_staff
* {band <= 2} [すみません。今朝、砂糖入りのコーヒーを飲みました。 #tone: warm #lvl: 1 #ladder: admit_coffee #speak]
* {band <= 3} [実は、すみません、今朝砂糖入りのコーヒーを飲んでしまったんです。忘れていて。 #tone: warm #lvl: 2 #ladder: admit_coffee #speak]
* {band >= 3} [申し訳ありません、実は今朝、うっかり砂糖入りのコーヒーを飲んでしまいまして。問題ありますか。 #tone: warm #lvl: 3 #ladder: admit_coffee #speak #vocab: うっかり]
* {band == 4} [正直に申し上げますと、今朝、無意識に甘いコーヒーを飲んでしまいました。検査結果に影響はございますか。 #tone: warm #lvl: 4 #ladder: admit_coffee #speak]
* [はい。 #tone: blunt #lvl: 1]
  「はい」と言いましたが、本当ではありません。結果がまちがってしまうかもしれません。 #explain: be_honest_with_staff
-
看護師：教えてくださって、ありがとうございます。砂糖で血糖値の結果が変わってしまいますね。
-> rebook_loop

= rebook_loop
{stopping:
- 看護師：このまま検査することもできますが、数値が高く出るかもしれません。 #loop: rebook #stretch #explain: be_honest_with_staff
- 看護師：どうなさいますか。今日にしますか、別の日にしますか。 #loop: rebook #stretch
}
* [じゃあ、今日やってください。 #tone: neutral #lvl: 1]
  それでは血糖値がまちがって出て、心配しなくていいことで心配するかもしれません。 #explain: be_honest_with_staff
  -> rebook_loop
* [わかりません。 #tone: neutral #lvl: 1]
  看護師：うーん、どちらがよろしいですか。 #explain: one_word_answers
  -> rebook_loop
+ {band == 1} [正しい結果がほしいです。明日来てもいいですか。 #tone: warm #lvl: 1 #ladder: ask_rebook #speak]
  -> rebooked
+ {band <= 2} [正しい結果を知りたいので、明日の朝、もう一度来てもいいですか。 #tone: warm #lvl: 2 #ladder: ask_rebook #speak]
  -> rebooked
+ {band >= 2} [正確な結果のほうがいいので、明日の朝に変更していただくことはできますか。 #tone: warm #lvl: 3 #ladder: ask_rebook #speak]
  -> rebooked
+ {band >= 3} [結果に影響が出るのは避けたいので、恐れ入りますが、明日の朝一番に予約を取り直していただけますでしょうか。 #tone: warm #lvl: 4 #ladder: ask_rebook #speak]
  -> rebooked

= rebooked
~ rel_nurse += 1
看護師：かしこまりました。明日の8時ですね。今夜10時以降は、お水だけにしてください。
本当のことを言い、それがどういう意味か聞いて、はっきりした次の一歩を選びました。 #pattern: clarification #framework: pause_ask_check
-> DONE

=== bt2_the_results ===
1週間後、クリニックから電話が来ます。
看護師：結果はおおむね問題ありません。ただ、コレステロールが少し高めです。先生からは、揚げ物を控えて運動を増やし、半年後にもう一度検査を、とのことです。
-> fast_check

= fast_check
看護師：それから、次回は検査の何時間前から食事をしないでいただくんでしたっけ。 #recall: fast
* [6時間]
  それでは短すぎます。メモを確認しましょう。 #explain: check_notes
  -> fast_check
* [24時間]
  長すぎます！メモを確認しましょう。 #explain: check_notes
  -> fast_check
+ [10時間 #correct]
  看護師：10時間です。そのとおりです。
  -> questions

= questions
* {band <= 2} [ありがとうございます。悪いですか。何をしたらいいですか。 #tone: warm #lvl: 1 #ladder: ask_results #speak]
* {band <= 3} [お電話ありがとうございます。何か重い病気ですか。薬は必要ですか。 #tone: warm #lvl: 2 #ladder: ask_results #speak]
* {band >= 3} [ご連絡ありがとうございます。薬が必要なほど高いのでしょうか。それとも、今は食事に気をつければいいということですか。 #tone: warm #lvl: 3 #ladder: ask_results #speak]
* {band == 4} [ご連絡ありがとうございます。確認させていただきたいのですが、境界域ということでしょうか、それとも注意が必要な数値でしょうか。また、現段階で服薬は必要でしょうか。 #tone: warm #lvl: 4 #ladder: ask_results #speak #vocab: 境界域]
-
看護師：心配いりませんよ。今はお薬なしで大丈夫です。まずは食事と運動からですね。
結果をメールで送ってもらいましょう。言葉を順番に並べてください。 #game: sentence_builder:results_email_front
看護師：はい、今日中にメールでお送りしますね。
お礼を言い、アドバイスを受け入れ、大事な質問をしました。 #pattern: thanks #framework: thank_accept_ask
-> DONE
