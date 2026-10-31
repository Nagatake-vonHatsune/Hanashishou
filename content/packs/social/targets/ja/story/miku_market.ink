// Hanashishou 話匠 — Social Life / Miku moments / Negi for the hotpot (Japanese version; a cheerful singer)
// Buy vegetables at a greengrocer for a friend's hotpot, then politely fix a mix-up (長ねぎ vs 青ねぎ).

VAR band = 2
VAR rel_miku = 0

=== mk1_the_stall ===
日曜日。あなたは今夜のライブのケータリング係です。歌手のミクがスタッフみんなの鍋をリクエストしたので、買い物リストを持って八百屋に来ました。いちばん上に三重線で「長ねぎ」と書いてあります。 #explain: leek_nod
八百屋：いらっしゃい！何にしましょう？
* {band <= 2} [ねぎを三本ください。いくらですか。 #tone: neutral #lvl: 1 #ladder: buy_veg #speak]
* {band <= 3} [ねぎを三本ください。おいくらですか。 #tone: warm #lvl: 2 #ladder: buy_veg #speak]
* {band >= 3} [こんにちは。ねぎを三本お願いします。できれば太いのを。おいくらですか。 #tone: warm #lvl: 3 #ladder: buy_veg #speak]
* {band == 4} [こんにちは。鍋に使うので、ねぎを三本いただけますか。立派なのがあればそれで。おいくらになりますか。 #tone: warm #lvl: 4 #ladder: buy_veg #speak]
* [ねぎ。 #tone: blunt #lvl: 1]
  八百屋：何本？ #explain: one_word_answers
-
八百屋：はい、ねぎ三束で300円ね。ほかには？ #note: price=300円 #explain: market_bunches
-> more_loop

= more_loop
{stopping:
- 八百屋：鍋なら、しいたけもどう？今日のは新鮮だよ。 #loop: more #stretch
- 八百屋：で、しいたけは？豆腐もあるよ。 #loop: more #stretch
}
* [うーん。 #tone: neutral #lvl: 1]
  八百屋：うーん？いるの、いらないの？ #explain: one_word_answers
  -> more_loop
* [わかりません。 #tone: neutral #lvl: 1]
  リストを見ると、「しいたけ（1パック）」と書いてあります。 #explain: one_word_answers
  -> more_loop
+ {band == 1} [はい、しいたけを一パックください。 #tone: warm #lvl: 1 #ladder: add_item #speak]
  -> paid
+ {band <= 2} [じゃあ、しいたけも一パックお願いします。 #tone: warm #lvl: 2 #ladder: add_item #speak]
  -> paid
+ {band >= 2} [ちょうどよかった。しいたけも一パックお願いします。それで全部です。 #tone: warm #lvl: 3 #ladder: add_item #speak]
  -> paid
+ {band >= 3} [ちょうどリストに入っていました。しいたけも一パックいただけますか。以上でお願いします。 #tone: warm #lvl: 4 #ladder: add_item #speak #vocab: 以上]
  -> paid

= paid
八百屋：ねぎとしいたけで、全部で500円ね。毎度！
ほしいもの、数を言って、ていねいに終わりました。 #pattern: request #framework: order_item_detail
-> DONE

=== mk2_the_mix_up ===
買ったものの写真をミクに送ると、すぐに返事が来ました。
ミク：待って！！それ、青ねぎだよ！長ねぎは白くて太いほう！😭 #explain: leek_nod
あなたは八百屋に戻ります。
-> price_check

= price_check
「ねぎ」はいくらでしたか。 #recall: price
* [500円]
  それはしいたけも入れた合計です。メモを見ましょう。 #explain: check_notes
  -> price_check
* [150円]
  ちょっと違います。メモを見ましょう。 #explain: check_notes
  -> price_check
+ [300円 #correct]
  300円。でも、それは青ねぎでした。
  -> exchange

= exchange
八百屋：あれ、また来たの？どうかした？
* {band <= 2} [すみません、これは青ねぎです。長ねぎがほしいです。替えてもいいですか。 #tone: warm #lvl: 1 #ladder: exchange_item #speak]
* {band <= 3} [すみません、これ、青ねぎみたいなんです。長ねぎがほしかったんですが、替えていただけませんか。 #tone: warm #lvl: 2 #ladder: exchange_item #speak]
* {band >= 3} [何度もすみません。ちょっと行き違いがあったみたいで、長ねぎをお願いしたつもりが青ねぎだったんです。取り替えていただけますか。 #tone: warm #lvl: 3 #ladder: exchange_item #speak]
* {band == 4} [お手数をおかけしてすみません。私の伝え方が悪かったのですが、長ねぎのつもりでした。もし可能でしたら、取り替えていただけないでしょうか。 #tone: warm #lvl: 4 #ladder: exchange_item #speak #vocab: お手数をおかけする]
* [間違ったものをくれましたね。 #tone: blunt #lvl: 1]
  八百屋：え、そう？ #explain: blame_free
-
八百屋：ああ、ごめんごめん！はい、長ねぎ。太いのね。差額はいいよ。
お礼を言いましょう。言葉を並べてください。 #game: sentence_builder:market_thanks_front
ミク：長ねぎ！完璧！7時に楽屋に来てね、スタッフみんなで鍋だよ！🥬
やわらかく切り出し、相手を責めずに何が違うかを言って、ほしかったものを伝えました。 #pattern: complaint #framework: polite_correction
-> DONE
