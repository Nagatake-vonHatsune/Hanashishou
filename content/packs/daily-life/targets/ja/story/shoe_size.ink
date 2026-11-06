// Hanashishou 話匠 — Daily Life / Shopping / Another size, please (Japanese version, Starter)
// Localised to Japan: shoe sizes in centimetres. Ask for a bigger size, accept a different colour, then say they fit and thank the assistant.

VAR band = 2
VAR rel_assistant = 0

=== ss1_the_shoes ===
白いスニーカーが気に入りました。25.5センチをはいてみましたが、小さいです。
スタッフ：いかがですか。
* {band <= 2} [小さいです。26.5センチはありますか。 #tone: neutral #lvl: 1 #ladder: ask_size #speak]
* {band <= 3} [ちょっと小さいです。26.5センチのサイズはありますか。 #tone: warm #lvl: 2 #ladder: ask_size #speak #vocab: サイズ]
* {band >= 3} [少しきついので、26.5センチがあるか見てもらえますか。 #tone: warm #lvl: 3 #ladder: ask_size #speak]
* {band == 4} [少々きつく感じまして。恐れ入りますが、26.5センチがあるかどうか、確認していただけますか。 #tone: warm #lvl: 4 #ladder: ask_size #speak]
* [小さい。大きいの。 #tone: blunt #lvl: 1]
  ~ rel_assistant -= 1
  スタッフ：大きいの…何センチでしょうか。 #explain: ask_for_a_size
-
スタッフ：確認しますね…。申し訳ありません、26.5センチは黒だけ在庫があります。白はありません。 #note: shoe_colour=黒だけ #vocab: 在庫
-> colour_loop

= colour_loop
{stopping:
- スタッフ：黒でもよろしいですか。 #loop: colour #stretch #explain: decide_clearly
- スタッフ：では、黒をはいてみますか。 #loop: colour #stretch
}
* [うーん、たぶん。 #tone: neutral #lvl: 1]
  スタッフ：「たぶん」は…はい、ということでしょうか。
  -> colour_loop
* [なんでもいいです。 #tone: blunt #lvl: 1]
  ~ rel_assistant -= 1
  スタッフ：ええと…では、お持ちしますね？
  -> colour_loop
+ {band == 1} [はい。黒をはいてみます。 #tone: warm #lvl: 1 #ladder: decide_colour #speak]
  -> bring
+ {band <= 2} [はい、黒でいいです。はいてみてもいいですか。 #tone: warm #lvl: 2 #ladder: decide_colour #speak]
  -> bring
+ {band >= 2} [大丈夫です。黒の26.5センチを、はいてみたいです。 #tone: warm #lvl: 3 #ladder: decide_colour #speak]
  -> bring
+ {band >= 3} [黒でも構いません。26.5センチを試着させていただけますか。 #tone: warm #lvl: 4 #ladder: decide_colour #speak #vocab: 試着]
  -> bring

= bring
~ rel_assistant += 1
スタッフ：かしこまりました。少々お待ちください！
サイズを一つ伝えて、ちがう色でもいいとはっきり答えました。 #pattern: request #framework: order_item_detail
-> DONE

=== ss2_the_fit ===
スタッフが箱を持って戻ってきました。
-> colour_check

= colour_check
26.5センチは何色がありますか。 #recall: shoe_colour
* [白だけ]
  白はありませんでした。メモを確認しましょう。 #explain: check_notes
  -> colour_check
* [茶色だけ]
  茶色ではありません。メモを確認しましょう。 #explain: check_notes
  -> colour_check
+ [黒だけ #correct]
  -> fit

= fit
はいて、少し歩いてみました。とてもはきやすいです。
スタッフ：いかがですか。
* {band <= 2} [いいです！これをください。ありがとうございます。 #tone: warm #lvl: 1 #ladder: say_fit #speak]
* {band <= 3} [ちょうどいいです。これをください。ありがとうございます！ #tone: warm #lvl: 2 #ladder: say_fit #speak]
* {band >= 3} [ぴったりです。これにします。探してくださって、ありがとうございます！ #tone: warm #lvl: 3 #ladder: say_fit #speak #vocab: ぴったり]
* {band == 4} [サイズもぴったりです。こちらをいただきます。わざわざ在庫を確認していただき、ありがとうございました。 #tone: warm #lvl: 4 #ladder: say_fit #speak #vocab: ぴったり]
* [はい。払います。 #tone: blunt #lvl: 1]
  スタッフ：あ…レジはあちらです。
-
スタッフ：ありがとうございます！レジはこちらです。
頼んだことを言ってみましょう。順番に並べてください。 #game: phrase_fit:shoe_request
はき心地を伝えて、してもらったことにお礼を言いました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
