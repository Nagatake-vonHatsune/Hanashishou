// Hanashishou 話匠 — Daily Life / Eating out / At the ramen shop (Japanese version of "At the mamak")
// Localised to Japan: ordering at a busy ramen shop, answering the staff's noodle question, fixing a wrong bowl.

VAR band = 2
VAR rel_waiter = 0
VAR firm = false

=== m1_order ===
夜の10時。友だちと、混んでいるラーメン屋のカウンターに座りました。席の番号は12番です（カウンターに番号が書いてあります）。
店員が何を聞くか考えてみましょう。 #predict: mamak_first #explain: ramen_shop #vocab: 混む #vocab: 店員
* [何を注文するか #correct]
* [何人で来たか]
* [予約があるか]
-
店員：いらっしゃいませ！ご注文はお決まりですか？ #explain: ja_okimari
* {band <= 2} [醤油ラーメンと餃子、ください。 #tone: neutral #lvl: 1 #ladder: order_food #speak #vocab: 注文]
* {band <= 3} [すみません、醤油ラーメンを一つと、餃子を一つお願いします。 #tone: warm #lvl: 2 #ladder: order_food #speak #vocab: 注文]
* {band >= 3} [醤油ラーメンを一つと、餃子を一つお願いします。麺はかためにできますか。 #tone: warm #lvl: 3 #ladder: order_food #speak #vocab: かため]
* {band == 4} [醤油ラーメンを麺かためで一つと、餃子を一つお願いします。あ、ネギは少なめにしてもらえますか。 #tone: warm #lvl: 4 #ladder: order_food #speak #vocab: 少なめ]
* [ラーメン。早く。 #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
-
-> noodle_loop

= noodle_loop
{stopping:
- 店員：麺の硬さはどうされますか？ #loop: noodles #explain: ramen_words
- 店員：麺は、かためとやわらかめ、どちらにしますか？ #loop: noodles
- 店員：かため、ふつう、やわらかめがありますが…。 #loop: noodles
}
* [はい。 #tone: neutral]
  店員：はい…ええと、かためですか？やわらかめですか？ #explain: dont_fake_understanding
  -> noodle_loop
* [え？ #tone: blunt]
  -> noodle_loop
+ [かためでお願いします。 #tone: warm]
  ~ firm = true
  -> confirmed
+ [ふつうでお願いします。 #tone: warm]
  -> confirmed

= confirmed
店員：かしこまりました！醤油ラーメン、麺{firm: かため|ふつう}でお一つですね。お席は12番ですね。 #note: table=12番
注文して、店員の質問にもはっきり答えられました。 #pattern: request #framework: order_item_detail
-> DONE

=== m2_wrong_drink ===
5分後、店員がラーメンを持ってきました。でも、スープの色が違います。これは味噌ラーメンで、醤油ラーメンではありません。 #explain: ramen_words
* {band <= 2} [これ、違います。醤油ラーメンを頼みました。 #tone: neutral #lvl: 1 #ladder: fix_order #speak]
  店員：あ、失礼しました！
* {band <= 3} [すみません、これは味噌ラーメンだと思います。醤油ラーメンを頼みました。 #tone: warm #lvl: 2 #ladder: fix_order #speak]
  ~ rel_waiter += 1
  店員：あっ、大変失礼しました！
* {band >= 3} [すみません、注文が違うみたいなんですが。醤油ラーメンを頼んだんです。 #tone: warm #lvl: 3 #ladder: fix_order #speak]
  ~ rel_waiter += 1
  店員：申し訳ございません、すぐにお取り替えします！ #vocab: 取り替える
* {band == 4} [お忙しいところすみません。こちら、ほかのお客さんのかもしれません。醤油ラーメンを頼んでいたんですが…。 #tone: warm #lvl: 4 #ladder: fix_order #speak #vocab: お忙しいところ]
  ~ rel_waiter += 1
  店員：あっ、こちらお隣のお客様のでした。申し訳ございません！
* [違う！早く替えて。 #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  店員：…はい。
-
-> table_check

= table_check
店員：お席は何番でしたっけ？ #recall: table
* [21番]
  店員：21番は奥のテーブル席ですが…。 #explain: check_notes
  -> table_check
* [2番]
  店員：2番ですか？そちらは入口の近くですが…。 #explain: check_notes
  -> table_check
+ [12番 #correct]
  店員：12番ですね。すぐにお持ちします！
  -> bill

= bill
醤油ラーメンが来ました。食べ終わったら、お会計をお願いしましょう。 #game: sentence_builder:mamak_bill_front #vocab: お会計
店員：ありがとうございます。合計で1,280円です。お会計はレジでお願いします。 #note: bill=1,280円
間違いを、ていねいに、感じよく直せました。 #pattern: complaint #framework: polite_correction
-> DONE
