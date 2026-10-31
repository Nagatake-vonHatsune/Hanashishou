// Hanashishou 話匠 — Daily Life / Getting around / The lost wallet (Japanese version)
// Localised to Japan: reporting a wallet left on the train at the station's lost-property counter, then identifying yours when they call back.

VAR band = 2
VAR rel_staff = 0

=== lw1_the_report ===
今朝8時15分ごろ、渋谷行きの電車に財布を忘れてしまいました。茶色い革の財布で、中にはマイナンバーカードと、猫の写真が入っています。駅の窓口に行きます。 #note: colour=茶色 #vocab: 革
駅員：おはようございます。どうされましたか。 #explain: ja_wasuremono
* {band <= 2} [今朝、電車に財布を忘れました。 #tone: neutral #lvl: 1 #ladder: report_lost #speak]
* {band <= 3} [すみません、今朝8時15分ごろの電車に、財布を忘れてしまったんですが。 #tone: warm #lvl: 2 #ladder: report_lost #speak]
* {band >= 3} [すみません、今朝8時15分ごろの渋谷行きの電車に財布を忘れてしまって。届いていないでしょうか。 #tone: warm #lvl: 3 #ladder: report_lost #speak]
* {band == 4} [恐れ入ります。今朝8時15分ごろの渋谷行きの電車に、財布を置き忘れてしまいまして。もしかして届いていないかと思いまして。 #tone: warm #lvl: 4 #ladder: report_lost #speak]
* [財布がない！ #tone: blunt #lvl: 1]
  駅員：落ち着いてください。どちらでなくされましたか。 #explain: one_word_answers
-
-> describe_loop

= describe_loop
{stopping:
- 駅員：わかりました。どんな財布ですか。 #loop: describe #stretch #explain: describe_lost_item
- 駅員：財布の届け物はたくさんあるんです。何か特徴はありますか。 #loop: describe #stretch
}
* [ふつうの財布です。 #tone: neutral #lvl: 1]
  駅員：うーん、財布はたいていふつうなんですよ。色や、中身は？ #explain: describe_lost_item
  -> describe_loop
* [わたしのです！ #tone: neutral #lvl: 1]
  駅員：ええ、でも、どれがあなたのか、どうやってわかりますか。 #explain: describe_lost_item
  -> describe_loop
+ {band == 1} [茶色です。マイナンバーカードと猫の写真が入っています。 #tone: warm #lvl: 1 #ladder: describe_wallet #speak]
  -> logged
+ {band <= 2} [茶色い財布です。中にマイナンバーカードと、猫の写真が入っています。 #tone: warm #lvl: 2 #ladder: describe_wallet #speak]
  -> logged
+ {band >= 2} [小さめの茶色い革の財布です。中にはマイナンバーカードとキャッシュカードが2枚、それから猫の写真が入っています。 #tone: warm #lvl: 3 #ladder: describe_wallet #speak]
  -> logged
+ {band >= 3} [小ぶりの茶色い革の財布で、角が少しすり切れています。マイナンバーカードとキャッシュカードが2枚、それから…お恥ずかしいんですが、猫の写真が入っております。 #tone: warm #lvl: 4 #ladder: describe_wallet #speak #vocab: すり切れる]
  -> logged

= logged
~ rel_staff += 1
駅員：猫の写真ですね。それは助かります！見つかったらお電話します。
何を、どこで、いつなくしたかを言い、見分けがつくように説明しました。 #pattern: description #framework: problem_place_time
-> DONE

=== lw2_the_call ===
夕方5時。電話が鳴ります。
駅員：もしもし、駅の忘れ物係です。今日、財布が二つ届いています。黒いのと、茶色いのです。 #explain: describe_lost_item
-> colour_check

= colour_check
駅員：あなたのは何色ですか。 #recall: colour
* [黒]
  気をつけて。それはほかの人のです。メモを確認しましょう。 #explain: check_notes
  -> colour_check
* [赤]
  赤い財布はありません。メモを確認しましょう。 #explain: check_notes
  -> colour_check
+ [茶色 #correct]
  駅員：茶色いほうに、猫の写真が入っています。あなたのだと思います！
  -> pickup

= pickup
* {band <= 2} [ありがとうございます！いつ行ってもいいですか。 #tone: warm #lvl: 1 #ladder: arrange_pickup #speak]
* {band <= 3} [本当にありがとうございます！いつ取りに行けばいいですか。 #tone: warm #lvl: 2 #ladder: arrange_pickup #speak]
* {band >= 3} [よかった、ありがとうございます！窓口は何時まで開いていますか。仕事のあとに寄りたいんですが。 #tone: warm #lvl: 3 #ladder: arrange_pickup #speak #vocab: 寄る]
* {band == 4} [ああ、ほっとしました。お電話いただき、ありがとうございます。仕事のあとに受け取りに伺ってもよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: arrange_pickup #speak]
-
駅員：夜10時まで開いています。身分証を…あ、財布の中でしたね。お名前のわかるものを何か持ってきてください。
いつ行くか伝えましょう。言葉を順番に並べてください。 #game: sentence_builder:pickup_time_front
お礼を言い、受け入れて、必要なことを一つ聞きました。 #pattern: thanks #framework: thank_accept_ask
-> DONE
