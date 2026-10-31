// Hanashishou 話匠 — Daily Life / Shopping / Returning a shirt (Japanese version)
// Localised to Japan: a department-store clothes shop, レシート, 返金不可・交換のみ.

VAR band = 2
VAR rel_shop = 0

=== r1_the_problem ===
昨日、デパートでシャツを買いました。家で着てみたら、小さすぎました。今日、お店に持っていきます。店員は最初に何を聞くでしょう？ #predict: receipt_first
* [レシート #correct]
* [電話番号]
* [その色を選んだ理由]
-
スタッフ：いらっしゃいませ。
* {band <= 2} [このシャツ、小さいです。 #tone: neutral #lvl: 1 #ladder: explain_return #speak]
* {band <= 3} [すみません、昨日このシャツを買ったんですが、小さすぎました。 #tone: warm #lvl: 2 #ladder: explain_return #speak]
  ~ rel_shop += 1
* {band >= 3} [すみません、昨日こちらで買ったんですが、サイズが少し小さかったんです。大きいサイズに交換していただけますか。 #tone: warm #lvl: 3 #ladder: explain_return #speak #vocab: 交換]
  ~ rel_shop += 1
* {band == 4} [恐れ入ります。昨日こちらで購入したシャツなんですが、着てみたらサイズが合わなくて。交換していただくことは可能でしょうか。レシートはこちらです。 #tone: warm #lvl: 4 #ladder: explain_return #speak #vocab: 購入]
  ~ rel_shop += 1
* [このシャツ、だめです。お金を返してください。 #tone: blunt #lvl: 1]
  ~ rel_shop -= 1
  スタッフ：あの…どうかなさいましたか。
  サイズが小さいと説明しました。
-
スタッフ：レシートを拝見してもよろしいですか。…昨日のお買い上げで、Sサイズですね。 #note: size=Sサイズ #explain: ja_haiken #vocab: レシート
-> refund_loop

= refund_loop
{stopping:
- スタッフ：申し訳ございません。返金はいたしかねますが、交換でしたら承ります。 #loop: policy #stretch #explain: ja_kaneru #vocab: 返金
- スタッフ：どちらのサイズになさいますか。 #loop: policy #stretch
- スタッフ：恐れ入りますが、ご希望のサイズを教えていただけますか。 #loop: policy #stretch
}
* [でも、お金を返してほしいです。 #tone: blunt #lvl: 1]
  ~ rel_shop -= 1
  スタッフ：申し訳ございません。レシートにも書いてありますとおり、交換のみとなっております。 #explain: shop_policy
  -> refund_loop
* [何でもいいです。 #tone: neutral #lvl: 1]
  スタッフ：何でも…ですか。MとL、どちらがよろしいでしょうか。 #explain: vague_shop
  -> refund_loop
+ {band == 1} [じゃあ、Mサイズをお願いします。 #tone: neutral #lvl: 1 #ladder: choose_exchange #speak]
  -> exchanged
+ {band <= 2} [わかりました。Mサイズに交換してもらえますか。 #tone: warm #lvl: 2 #ladder: choose_exchange #speak]
  ~ rel_shop += 1
  -> exchanged
+ {band >= 2} [大丈夫です。Mサイズに交換していただけますか。Mがなければ、Lでもかまいません。 #tone: warm #lvl: 3 #ladder: choose_exchange #speak #vocab: かまわない]
  ~ rel_shop += 1
  -> exchanged
+ {band >= 3} [承知しました。では、Mサイズと交換していただけますか。もしMの在庫がなければ、Lでも結構です。 #tone: warm #lvl: 4 #ladder: choose_exchange #speak #vocab: 在庫]
  ~ rel_shop += 1
  -> exchanged

= exchanged
スタッフ：Mサイズでございます。レシートは大切に保管してください。 #note: new_size=Mサイズ
お願いの言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:return_request
何が問題かを言い、証拠を見せて、してほしいことをはっきり頼みました。 #pattern: complaint #framework: problem_proof_request
-> DONE

=== r2_next_time ===
1週間後、同じシャツの青を買いに行きました。同じ店員がいます。
-> size_check

= size_check
スタッフ：先週いらっしゃった方ですよね。どのサイズに交換されましたっけ？ #recall: new_size
* [Sサイズ]
  スタッフ：Sは小さかったサイズですよね。 #explain: check_notes
  -> size_check
* [Lサイズ]
  スタッフ：うーん、違ったような…。 #explain: check_notes
  -> size_check
+ [Mサイズ #correct]
  スタッフ：そうでした、Mですね。青もMでよろしいですか。
  -> buy

= buy
* {band <= 2} [はい。青のMをください。 #tone: neutral #lvl: 1 #ladder: buy_again #speak]
* {band <= 3} [はい、お願いします。同じシャツの青で、Mサイズです。 #tone: warm #lvl: 2 #ladder: buy_again #speak]
* {band >= 3} [はい、同じものの青で、Mをお願いします。先に試着してもいいですか。 #tone: warm #lvl: 3 #ladder: buy_again #speak #vocab: 試着]
* {band == 4} [はい、同じデザインの青で、Mサイズをお願いします。念のため、先に試着させていただいてもよろしいですか。 #tone: warm #lvl: 4 #ladder: buy_again #speak #vocab: 試着]
-
スタッフ：もちろんです。試着室は奥にございます。 #vocab: 試着室
ほしいものを正確に伝え、先に確かめたので、もう交換はいりません。 #pattern: request #framework: order_item_detail
-> DONE
