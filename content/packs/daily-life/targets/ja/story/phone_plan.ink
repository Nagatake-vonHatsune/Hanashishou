// Hanashishou 話匠 — Daily Life / Errands / The phone plan (Japanese version)
// Localised to Japan: choosing a budget SIM plan at a phone shop by stating needs and budget, then reporting a data problem with proof.

VAR band = 2
VAR rel_staff = 0

=== pp1_the_plan ===
駅ビルの携帯ショップ。店内では、同じポップスがこの10分で3回目の再生中です。新しいプランを探しています。電車でよく動画を見るので、データがたくさん必要です。予算は月3,000円です。 #vocab: 予算
ショップ店員：いらっしゃいませ！プランのご相談ですか。
* {band <= 2} [はい。データがたくさんほしいです。予算は3,000円です。 #tone: neutral #lvl: 1 #ladder: state_needs #speak]
* {band <= 3} [はい。電車で動画をよく見るので、データが多いプランがいいんですが。予算は3,000円くらいです。 #tone: warm #lvl: 2 #ladder: state_needs #speak]
* {band >= 3} [はい。通勤中に動画をよく見るので、データ量を重視したいです。できれば月3,000円以内で。 #tone: warm #lvl: 3 #ladder: state_needs #speak #vocab: 通勤]
* {band == 4} [はい、データ容量の多いプランを探しておりまして。通勤中に動画を見ることが多いので。予算は月3,000円以内で考えております。 #tone: warm #lvl: 4 #ladder: state_needs #speak]
* [安いの。 #tone: blunt #lvl: 1]
  ショップ店員：安い…通話とデータ、どちらを重視されますか。 #explain: say_your_needs
-
-> upsell_loop

= upsell_loop
{stopping:
- ショップ店員：今なら無制限プランがおすすめです！月7,000円で、ワイヤレスイヤホンが無料でついてきますよ！ #loop: upsell #stretch #explain: say_your_needs
- ショップ店員：イヤホン、本当に無料なんですよ！音もいいですよ！ #loop: upsell #stretch
}
* [わあ、イヤホン無料！ #tone: neutral #lvl: 1]
  予算を思い出してください。3,000円です。7,000円ではありません。 #explain: say_your_needs
  -> upsell_loop
* [うーん、どうしようかな。 #tone: neutral #lvl: 1]
  ショップ店員：では、お手続きしましょうか。 #explain: say_your_needs
  -> upsell_loop
+ {band == 1} [いいえ、けっこうです。7,000円は高いです。3,000円までのプランはありますか。 #tone: warm #lvl: 1 #ladder: decline_upsell #speak]
  -> chosen
+ {band <= 2} [ありがとうございます。でも、ちょっと高いので、3,000円以下のプランはありませんか。 #tone: warm #lvl: 2 #ladder: decline_upsell #speak]
  -> chosen
+ {band >= 2} [イヤホンは魅力的ですけど、予算の倍以上なので。3,000円以内でいちばんデータが多いのはどれですか。 #tone: warm #lvl: 3 #ladder: decline_upsell #speak]
  -> chosen
+ {band >= 3} [ありがたいお話ですが、予算を大きく超えてしまうので。3,000円以内で、データ容量がいちばん多いプランを教えていただけますか。 #tone: warm #lvl: 4 #ladder: decline_upsell #speak]
  -> chosen

= chosen
~ rel_staff += 1
ショップ店員：では、月2,900円で30GBのプランですね。毎月1日に更新されます。 #note: renew=1日
必要なものと予算を伝えて、おすすめはていねいに断りました。 #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== pp2_the_problem ===
10日後、急にデータ通信が使えなくなりました。アプリでは、まだ20GB残っています。スクリーンショットを撮って、お店に戻ります。
ショップ店員：いらっしゃいませ。あ、先日の！どうされましたか。
* {band <= 2} [データが使えません。でも、20GB残っています。見てください。 #tone: neutral #lvl: 1 #ladder: report_data #speak]
* {band <= 3} [今朝からデータが使えないんですが、まだ20GB残っているんです。これがスクリーンショットです。 #tone: warm #lvl: 2 #ladder: report_data #speak #vocab: スクリーンショット]
* {band >= 3} [今朝からデータ通信ができなくなってしまって。アプリでは20GB残っているのに、です。スクショを撮ってきたので、確認していただけますか。 #tone: warm #lvl: 3 #ladder: report_data #speak]
* {band == 4} [今朝から急にデータ通信が使えなくなりまして。アプリ上ではまだ20GB残っております。こちらが画面のスクリーンショットですので、お調べいただけますでしょうか。 #tone: warm #lvl: 4 #ladder: report_data #speak]
* [このプラン、壊れてます。 #tone: blunt #lvl: 1]
  ショップ店員：壊れている…と言いますと？画面を見せていただけますか。 #explain: problem_with_proof
-
ショップ店員：確認しますね…あ、システム上、プランの期限が切れたことになっています。更新日はいつでしたか。
-> renew_check

= renew_check
プランの更新日はいつですか。 #recall: renew
* [15日]
  店員さんが言った日ではありません。メモを確認しましょう。 #explain: check_notes
  -> renew_check
* [30日]
  月末に近いですが、違います。メモを確認しましょう。 #explain: check_notes
  -> renew_check
+ [1日 #correct]
  ショップ店員：はい、毎月1日です。それなら期限切れはおかしいですね。すぐに直します。
  -> fixed

= fixed
記録のために、何があったか伝えましょう。言葉を順番に並べてください。 #game: sentence_builder:data_problem_front
ショップ店員：直りました！ご迷惑をおかけしたので、5GB追加しておきました。
何が問題か伝え、証拠を見せて、してほしいことをはっきり頼みました。 #pattern: complaint #framework: problem_proof_request
-> DONE
