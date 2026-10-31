// Hanashishou 話匠 — Daily Life / Shopping / Haggling at the flea market (Japanese version)
// Localised to Japan: haggling is rare in shops but normal at flea markets (フリーマーケット). Show interest, make a polite offer with a reason, meet in the middle, and confirm.

VAR band = 2
VAR rel_seller = 0

=== ph1_the_stall ===
代々木公園のフリーマーケット。帆布のバッグが気に入りました。値札はありません。予算は2,000円くらいです。 #vocab: 値札
* {band <= 2} [こんにちは！このバッグ、かわいいですね。いくらですか。 #tone: warm #lvl: 1 #ladder: ask_price #speak]
* {band <= 3} [こんにちは。このバッグ、すごく気に入ったんですが、おいくらですか。 #tone: warm #lvl: 2 #ladder: ask_price #speak]
* {band >= 3} [こんにちは！すてきなバッグですね。おいくらでお考えですか。 #tone: warm #lvl: 3 #ladder: ask_price #speak]
* {band == 4} [こんにちは。先ほどから、こちらのバッグが気になっておりまして。おいくらでお譲りいただけますか。 #tone: warm #lvl: 4 #ladder: ask_price #speak #vocab: 譲る]
* [いくら？ #tone: blunt #lvl: 1]
  出店者：えっと、どれのことですか。 #explain: one_word_answers
-
出店者：いいの選びましたね！手作りなんです。3,000円です。 #note: first=3,000円 #explain: ja_flea_market
-> offer_loop

= offer_loop
{stopping:
- 出店者：3,000円でも、けっこう安いんですよ。手作りですし。 #loop: offer #stretch #explain: ja_flea_market
- 出店者：うーん、おいくらならいいですか。 #loop: offer #stretch
}
* [じゃあ、3,000円で。 #tone: neutral #lvl: 1]
  フリマでは、最初の値段は交渉の出発点のことが多いです。ていねいに聞いてみましょう。 #explain: ja_flea_market
  -> offer_loop
* [500円！ #tone: neutral #lvl: 1]
  出店者：500円⁉ それはちょっと…。 #explain: ja_flea_market
  -> offer_loop
+ {band == 1} [かわいいですけど、3,000円はちょっと高いです。1,800円はどうですか。 #tone: warm #lvl: 1 #ladder: make_offer #speak]
  -> counter
+ {band <= 2} [すごく気に入ったんですが、3,000円は少し高くて…。1,800円になりませんか。 #tone: warm #lvl: 2 #ladder: make_offer #speak]
  -> counter
+ {band >= 2} [とてもすてきなんですが、予算を少しオーバーしていて。今すぐ現金で払うので、1,800円にしていただけませんか。 #tone: warm #lvl: 3 #ladder: make_offer #speak #vocab: 現金]
  -> counter
+ {band >= 3} [とても気に入ったのですが、少々予算を超えておりまして。今この場で現金でお支払いしますので、1,800円でいかがでしょうか。 #tone: warm #lvl: 4 #ladder: make_offer #speak #vocab: 現金]
  -> counter

= counter
~ rel_seller += 1
出店者：1,800円はきびしいなあ。じゃあ、特別に2,500円で。
気に入ったことを伝え、理由をそえて、無理のない金額を言いました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== ph2_the_deal ===
-> first_check

= first_check
友だちからメッセージ：「バッグ買えた？最初はいくらって言われた？」 #recall: first
* [2,000円]
  それはあなたの予算です。最初の値段ではありません。メモを確認しましょう。 #explain: check_notes
  -> first_check
* [5,000円]
  そんなに高くありませんでした。メモを確認しましょう。 #explain: check_notes
  -> first_check
+ [3,000円 #correct]
  最初は3,000円。今は2,500円です。間を取れるでしょうか。
  -> middle

= middle
* {band <= 2} [2,000円はどうですか。今払います。 #tone: warm #lvl: 1 #ladder: meet_middle #speak]
* {band <= 3} [2,000円になりませんか。今すぐ払えるので。 #tone: warm #lvl: 2 #ladder: meet_middle #speak]
* {band >= 3} [間を取って、2,000円でいかがですか。今、現金でお支払いします。 #tone: warm #lvl: 3 #ladder: meet_middle #speak]
* {band == 4} [間を取りまして、2,000円でお願いできませんでしょうか。現金ですぐにお支払いしますし、友人にもこちらのお店を紹介しますので。 #tone: warm #lvl: 4 #ladder: meet_middle #speak]
-
出店者：うーん…わかりました！2,000円で。
決まった値段を確認しましょう。言葉を順番に並べてください。 #game: sentence_builder:haggle_deal_front
出店者：ありがとうございます！大事に使ってくださいね。
間を取り、値段を確認して、気持ちよく終わらせました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE
