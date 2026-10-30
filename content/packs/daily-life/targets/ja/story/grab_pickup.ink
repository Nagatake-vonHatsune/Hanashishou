// Hanashishou 話匠 — Daily Life / Getting around / Taxi pickup (Japanese version)
// Localised to Japan: a taxi-app pickup at a station; the driver is at the north exit, you are at the south exit.
// Same scenes, tags and band rules as the English version (docs/AUTHORING.md).
//   normal exchange:  L1 {band <= 2}  L2 {band <= 3}  L3 {band >= 3}  L4 {band == 4}
//   stretch exchange: L1 {band == 1}  L2 {band <= 2}  L3 {band >= 2}  L4 {band >= 3}

VAR band = 2
VAR rel_driver = 0

=== s1_where_are_you ===
スマホが鳴りました。迎えのタクシーが着いたようです。チャットを開く前に、運転手が最初に何を聞くか考えてみましょう。 #predict: first_question #vocab: 到着 #vocab: 迎え
* [今どこにいるか #correct]
* [どうやって払うか]
* [どの道を通るか]
-
運転手：お待たせしました。北口ロータリーに到着しました。今どちらにいらっしゃいますか？ #note: pickup=北口 #explain: ja_irassharu
運転手：黄色のタクシーで、ナンバーは12-34です。 #note: car=黄色のタクシー #note: plate=12-34 #vocab: ナンバー
上を見ると、看板には「南口」と書いてあります。 #explain: two_exits #vocab: 看板
* {band <= 2} [南口にいます。 #tone: neutral #lvl: 1 #ladder: tell_location #speak]
  運転手：南口ですね。少々お待ちください。
* {band <= 3} [すみません、南口にいます。北口じゃないです。 #tone: warm #lvl: 2 #ladder: tell_location #speak]
  ~ rel_driver += 1
  運転手：あ、南口ですね。大丈夫ですよ、少々お待ちください。
* {band >= 3} [あ、反対側の南口にいると思います。銀行の前です。 #tone: warm #lvl: 3 #ladder: tell_location #speak #vocab: 反対側]
  ~ rel_driver += 1
  運転手：銀行の前ですね。わかりました。
* {band == 4} [申し訳ありません、出口を間違えてしまったようです。南口の、銀行のすぐ前におります。 #tone: warm #lvl: 4 #ladder: tell_location #speak #vocab: 出口 #vocab: 間違える]
  ~ rel_driver += 1
  運転手：いえいえ、よくあることですから。銀行の前ですね。
* [南口。こっちに来て。 #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  運転手：…はい。
-
運転手の返事が少し止まりました。あなたは自分のいる場所を、短くはっきり伝えました。 #vocab: 伝える #pattern: clarification #framework: location_landmark_time
-> DONE

=== s2_meeting_point ===
新しいメッセージが届きました。
運転手：申し訳ございません。南口は工事中で、車が停められないんです。 #explain: ja_n_desu #vocab: 工事中 #vocab: 停める
-> meeting_loop

= meeting_loop
{stopping:
- 運転手：北口まで来ていただくことはできますか？ #loop: meeting_point #explain: ja_itadaku #stretch
- 運転手：どちらでお待ちすればよろしいでしょうか？ #loop: meeting_point #stretch
- 運転手：すみません、どこでお待ちすればいいか、まだわからないんですが…。 #loop: meeting_point #explain: ja_open_ending #stretch
}
* [どこでもいいです。 #tone: neutral #lvl: 1]
  運転手：どこでも、ですか…。駅のまわりは広いので…。 #explain: vague_answers
  -> meeting_loop
* [とにかく待ってて。 #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  運転手：ええと、どこで待てばいいでしょうか…。
  -> meeting_loop
* [私が探します。 #tone: neutral #lvl: 1]
  運転手：タクシーがたくさん停まっているので、わかりにくいかもしれません。
  -> meeting_loop
+ {band == 1} [北口に行きます。 #tone: neutral #lvl: 1 #ladder: meeting_point #speak]
  -> agreed
+ {band <= 2} [大丈夫です。北口まで歩きます。そこで待ってもらえますか？ #tone: warm #lvl: 2 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed
+ {band >= 2} [わかりました。北口まで歩いて行きます。タクシー乗り場の近くで待っていただけますか？ #tone: warm #lvl: 3 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed
+ {band >= 3} [承知しました。北口へ向かいます。恐れ入りますが、タクシー乗り場の前でお待ちいただけますか。3分ほどで着きます。 #tone: warm #lvl: 4 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed

= agreed
運転手：かしこまりました。北口のタクシー乗り場の前でお待ちしております。ゆっくりで大丈夫ですよ。 #note: meet=タクシー乗り場 #explain: ja_kashikomarimashita #vocab: ゆっくり
確認のメッセージを送りましょう。言葉を順番に並べて、文を作ってください。 #game: sentence_builder:grab_wait_front #vocab: 確認
歩き始めました。あいまいな話を、はっきりした待ち合わせ場所一つにまとめました。 #vocab: あいまい #vocab: はっきり #vocab: 待ち合わせ #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== s3_which_car ===
北口に着きました。タクシー乗り場の前に、黄色のタクシーが3台停まっています。
運転手：着きました。黄色の車です。見えますか？
-> plate_check

= plate_check
運転手が教えてくれたナンバーは何番でしたか？ #recall: plate
* [21-34]
  窓をノックすると、中の運転手が首を横に振りました。あなたの車ではありません。 #explain: check_plate #vocab: ノックする
  -> plate_check
* [12-43]
  手を振ると、運転手は不思議そうな顔をしています。違う車です。 #explain: check_plate #vocab: 手を振る #vocab: 不思議
  -> plate_check
+ [12-34 #correct]
  ナンバーを確かめました。12-34。あなたの車です。
  -> in_the_car

= in_the_car
運転手：すみませんね、あちらは停められなくて。たくさん歩かせてしまいました。
* {band <= 2} [すみません。ありがとうございます。 #tone: neutral #lvl: 1 #ladder: apologise_thank #speak]
  運転手：いえいえ。
* {band <= 3} [お待たせしてすみません。来てくださって、ありがとうございます。 #tone: warm #lvl: 2 #ladder: apologise_thank #speak]
  ~ rel_driver += 1
  運転手：とんでもないです。
* {band >= 3} [行き違いになってしまって、すみません。待っていただいて、ありがとうございます。 #tone: warm #lvl: 3 #ladder: apologise_thank #speak #vocab: 行き違い]
  ~ rel_driver += 1
  運転手：いえいえ、ここではよくあるんですよ。
* {band == 4} [出口を間違えてしまい、申し訳ありませんでした。待っていただいて、本当に助かりました。 #tone: warm #lvl: 4 #ladder: apologise_thank #speak #vocab: 助かる]
  ~ rel_driver += 1
  運転手：とんでもないです。よくあることですから、お気になさらず。
* [ごめんごめん、ありがと！ #tone: neutral #lvl: 1]
  運転手：あ、はい…。 #explain: ja_too_casual
* [あなたが場所を間違えたんですよ。 #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  運転手：…失礼しました。
-
降りたあと、アプリでお礼のメッセージを送ります。今度は文の終わりから作ってください。 #game: sentence_builder:grab_thanks_back #vocab: 乗車
{rel_driver >= 2: 運転手：ご乗車ありがとうございました！またのご利用をお待ちしております。|{rel_driver >= 0: 運転手：ありがとうございました。お気をつけて。|運転手：ありがとうございました。}}
無事に乗れました。問題を認めて、一度謝って、お礼を言いました。 #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
