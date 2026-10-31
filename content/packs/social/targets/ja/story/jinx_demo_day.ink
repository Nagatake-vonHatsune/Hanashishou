// Hanashishou 話匠 — Social / Special guests: Jinx / Demo day (Japanese version)
// Localised to Japan: a startup demo event in Shibuya. Your friend Jinx runs a tiny, chaotic startup; help at her booth by explaining her invention simply, handling a tough question, and closing politely.

VAR band = 2
VAR rel_jinx = 0

=== jd1_the_booth ===
渋谷の大きなホールで、スタートアップの展示会が開かれています。友だちのジンクスが作った配達ドローン「スカイボックス」のブースを手伝っています。何かがピーピー鳴っています。ジンクスはドライバーを持って、テーブルの下にもぐっています。
ジンクス：お客さん来た！話してて！2分だけ。いや、5分かも。バッテリーは40分って言っといて！ #note: battery=40分
来場者：こんにちは。これは何ですか。
* {band <= 2} [こんにちは！これはドローンです。小さい荷物を家に届けます。 #tone: warm #lvl: 1 #ladder: explain_gadget #speak]
* {band <= 3} [こんにちは！小さい荷物を、ベランダまで届けてくれるドローンです。 #tone: warm #lvl: 2 #ladder: explain_gadget #speak]
* {band >= 3} [こんにちは！小さな荷物用の配達ドローンです。ベランダに直接届けるので、宅配ボックスまで取りに行かなくていいんです。 #tone: warm #lvl: 3 #ladder: explain_gadget #speak #vocab: 宅配ボックス]
* {band == 4} [こんにちは。ひと言で申しますと、小さな荷物をベランダまで直接お届けする配達ドローンです。宅配ボックスまで下りる手間がなくなります。 #tone: warm #lvl: 4 #ladder: explain_gadget #speak]
* [あの人に聞いて。 #tone: blunt #lvl: 1]
  来場者：あの人…って、テーブルですか。 #explain: explain_simply
-
-> safe_loop

= safe_loop
{stopping:
- 来場者：おもしろいですね。でも、安全ですか。人の上をドローンが飛ぶのはちょっとこわくて。 #loop: safe #stretch #explain: explain_simply
- 来場者：うーん、安全面がまだ気になります。 #loop: safe #stretch
}
* [はい、とても安全です。信じてください。 #tone: neutral #lvl: 1]
  「信じて」は理由になりません。事実を一つ伝えましょう。 #explain: explain_simply
  -> safe_loop
* [わかりません。ジンクス？ #tone: neutral #lvl: 1]
  ジンクス：今むり！いけるいける！ #explain: explain_simply
  -> safe_loop
+ {band == 1} [いい質問ですね。建物の上だけを飛びます。人を見つけたら止まります。 #tone: warm #lvl: 1 #ladder: answer_safety #speak]
  -> answered
+ {band <= 2} [いい質問ですね。建物の上しか飛ばないし、下に人がいたら止まるんです。 #tone: warm #lvl: 2 #ladder: answer_safety #speak]
  -> answered
+ {band >= 2} [ごもっともな心配です。決まったルートで建物の上だけを飛んで、下に人を感知すると空中で止まります。 #tone: warm #lvl: 3 #ladder: answer_safety #speak #vocab: 感知]
  -> answered
+ {band >= 3} [ごもっともなご懸念です。建物の上空の決まったルートのみを飛行し、センサーが下に人を感知した場合は、その人が離れるまで空中で待機いたします。 #tone: warm #lvl: 4 #ladder: answer_safety #speak #vocab: 感知]
  -> answered

= answered
~ rel_jinx += 1
来場者：なるほど、よく考えられていますね。実は投資家なんです。もう少し聞いてもいいですか。
一言で説明し、心配には事実で答えました。 #pattern: description #framework: what_where_how
-> DONE

=== jd2_the_investor ===
ジンクスが、髪をほこりだらけにして、テーブルの下から出てきます。
ジンクス：直った！たぶん。あ！こんにちは！
-> battery_check

= battery_check
来場者：バッテリーはどのくらいもちますか。 #recall: battery
* [4時間]
  ジンクスは喜びそうですが、違います。メモを確認しましょう。 #explain: check_notes
  -> battery_check
* [10分]
  それでは、すごく短い旅になってしまいます！メモを確認しましょう。 #explain: check_notes
  -> battery_check
+ [40分 #correct]
  来場者：40分。建物一つ分ならじゅうぶんですね。
  -> close

= close
来場者：もう少しお話ししたいです。名刺はありますか。
* {band <= 2} [はい！ジンクスの名刺です。来てくれて、ありがとうございます！ #tone: warm #lvl: 1 #ladder: close_politely #speak]
* {band <= 3} [もちろんです！ジンクスの名刺をどうぞ。立ち寄っていただいて、ありがとうございます！ #tone: warm #lvl: 2 #ladder: close_politely #speak]
* {band >= 3} [ぜひ。こちらがジンクスの名刺です。開発したのは彼女なので、くわしいことは何でも聞いてください。お立ち寄りありがとうございました！ #tone: warm #lvl: 3 #ladder: close_politely #speak #vocab: 立ち寄る]
* {band == 4} [もちろんでございます。こちらがジンクスの名刺です。開発の中心は彼女ですので、今後のご連絡は彼女にお願いできれば幸いです。本日はお立ち寄りいただき、ありがとうございました。 #tone: warm #lvl: 4 #ladder: close_politely #speak #vocab: 立ち寄る]
-
ジンクス：最高のブース係！
ジンクスにいい知らせを伝えましょう。言葉を順番に並べてください。 #game: sentence_builder:investor_news_front
来場者にお礼を言い、次の一歩を伝え、話すべき人につなぎました。 #pattern: thanks #framework: thank_accept_ask
-> DONE
