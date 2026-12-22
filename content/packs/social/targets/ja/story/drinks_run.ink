// Hanashishou 話匠 — Social / On stage / The drinks run (Japanese version, Starter)
// After rehearsal, your friend the singer asks you to buy tapioca milk tea. Repeat her order, order it clearly at the shop, then hand it over.

VAR band = 2
VAR rel_singer = 0

=== dr1_the_order ===
歌手をしている友だちは、明日コンサートがあります。長いリハーサルのあと、みんなのどがかわいています。 #vocab: リハーサル
歌手：飲み物、買ってきてくれる？わたしは黒糖ミルクティー、甘さ控えめで、氷なし。冷たいのは声によくないの！ #note: singer_drink=甘さ控えめで、氷なし
* {band <= 2} [うん！黒糖ミルクティー、甘さ控えめ、氷なしね。 #tone: warm #lvl: 1 #ladder: repeat_order #speak #vocab: 甘さ控えめ]
* {band <= 3} [いいよ！黒糖ミルクティーで、甘さ控えめ、氷なしだよね？ #tone: warm #lvl: 2 #ladder: repeat_order #speak #vocab: 氷なし]
* {band >= 3} [任せて！黒糖ミルクティーの甘さ控えめで、氷なし、で合ってる？ #tone: warm #lvl: 3 #ladder: repeat_order #speak #vocab: 甘さ控えめ]
* {band == 4} [喜んで！黒糖ミルクティーを一つ、甘さ控えめの氷抜きね。のどのためにも、常温がいいもんね。 #tone: warm #lvl: 4 #ladder: repeat_order #speak]
* [わかった。 #tone: blunt #lvl: 1]
  ~ rel_singer -= 1
  歌手：えっと…ちゃんと覚えてる？ #explain: repeat_an_order
-
タピオカ屋さんは長い列です。やっと、あなたの番になりました。
-> shop_loop

= shop_loop
{stopping:
- 店員：お待たせしました！ご注文は？甘さはどうなさいますか。 #loop: order #stretch #explain: sugar_and_ice
- 店員：すみません、甘さと氷は？ #loop: order #stretch
}
* [おいしくしてください。 #tone: neutral #lvl: 1]
  店員：おいしく…ですか。甘さは0、25、50、100%から選べます。
  -> shop_loop
* [なんでもいいです。 #tone: blunt #lvl: 1]
  店員：なんでも…では、ふつうの甘さで氷ありでよろしいですか。
  -> shop_loop
+ {band == 1} [黒糖ミルクティーを一つ。甘さ控えめ、氷なしです。 #tone: warm #lvl: 1 #ladder: order_drink #speak]
  -> ordered
+ {band <= 2} [黒糖ミルクティーを一つください。甘さ控えめで、氷なしでお願いします。 #tone: warm #lvl: 2 #ladder: order_drink #speak]
  -> ordered
+ {band >= 2} [黒糖ミルクティーを一つお願いします。甘さは控えめ、氷なしにしてもらえますか。 #tone: warm #lvl: 3 #ladder: order_drink #speak]
  -> ordered
+ {band >= 3} [黒糖ミルクティーを一つお願いいたします。甘さは25%で、氷はなしでお願いできますか。 #tone: warm #lvl: 4 #ladder: order_drink #speak]
  -> ordered

= ordered
店員：かしこまりました。5分ほどお待ちください！
何がほしいか、どうしてほしいかを言って、「お願いします」をつけました。 #pattern: request #framework: order_item_detail
-> DONE

=== dr2_the_handover ===
飲み物を持って戻りました。友だちが立ち上がります。
歌手：ヒーロー！わたしのはどれ？
-> drink_check

= drink_check
友だちは何を頼みましたか。 #recall: singer_drink
* [甘さ控えめで、氷多め]
  氷は声によくありません。メモを確認しましょう。 #explain: check_notes
  -> drink_check
* [ふつうの甘さで、氷なし]
  ふつうの甘さではありません。メモを確認しましょう。 #explain: check_notes
  -> drink_check
+ [甘さ控えめで、氷なし #correct]
  -> give

= give
~ rel_singer += 1
* {band <= 2} [これだよ！甘さ控えめ、氷なし。 #tone: warm #lvl: 1 #ladder: hand_over #speak]
* {band <= 3} [これがあなたの。甘さ控えめで、氷なしだよ。 #tone: warm #lvl: 2 #ladder: hand_over #speak]
* {band >= 3} [はい、どうぞ。甘さ控えめ、氷なし。好きなとおりにしたよ。 #tone: warm #lvl: 3 #ladder: hand_over #speak]
* {band == 4} [ご注文どおり、甘さ控えめの氷なしです。これで明日の声もばっちりだね！ #tone: warm #lvl: 4 #ladder: hand_over #speak]
* [はい。 #tone: blunt #lvl: 1]
  歌手：あ…ありがとう？
-
歌手：完璧！これで一晩中歌えるよ！
買い物で使った言葉を確認しましょう。 #game: vocab_quiz:drinks_words
注文をくり返し、お店ではっきり頼んで、まちがえずに届けました。 #pattern: request #framework: order_item_detail
-> DONE
