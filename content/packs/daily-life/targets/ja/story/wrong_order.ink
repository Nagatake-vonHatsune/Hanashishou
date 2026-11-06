// Hanashishou 話匠 — Daily Life / Eating out / The wrong order (Japanese version)
// Localised to Japan: a busy ramen shop at lunchtime. Point out the wrong dish without blame, choose a fix, then sort out the bill.

VAR band = 2
VAR rel_waiter = 0

=== wo1_the_plate ===
お昼のラーメン屋さんは、とても混んでいます。あなたは辛いものが食べられないので、注意して注文しました。
店員：塩ラーメンですね。辛いのは入れません。少々お待ちください！ #note: my_order=塩ラーメン
10分後、ラーメンが来ました。でも、真っ赤な辛味噌ラーメンです。 #vocab: 取り違え
店員：お待たせしました！
* {band <= 2} [すみません、塩ラーメンを頼みました。 #tone: neutral #lvl: 1 #ladder: point_out_mistake #speak]
* {band <= 3} [すみません、これ、わたしのじゃないと思います。塩ラーメンを頼んだんですが。 #tone: warm #lvl: 2 #ladder: point_out_mistake #speak]
* {band >= 3} [すみません、取り違えがあったみたいです。わたしが頼んだのは塩ラーメンなんです。 #tone: warm #lvl: 3 #ladder: point_out_mistake #speak #vocab: 取り違え]
* {band == 4} [お忙しいところ申し訳ありません。どうやら取り違えがあったようで、わたしは塩ラーメンをお願いしておりました。ほかのお席のものかもしれません。 #tone: warm #lvl: 4 #ladder: point_out_mistake #speak #vocab: 取り違え]
* [ちがいます！これ、ちがう！ #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  店員：あっ、す、すみません… #explain: point_out_politely
-
-> fix_loop

= fix_loop
{stopping:
- 店員：大変申し訳ありません！今日は混んでおりまして…。こちらを召し上がりますか。それとも、15分ほどお待ちいただけますか。 #loop: fix #stretch #note: kitchen_wait=15分 #explain: two_fixes_choose_one
- 店員：どちらになさいますか。こちらか、新しいものか…。 #loop: fix #stretch
}
* [どっちでもいいです。 #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  店員：どちらでも…ですか。では、どうしましょう…。
  -> fix_loop
* [わかりません。 #tone: neutral #lvl: 1]
  店員：お客様のお好きなほうで大丈夫です。厨房に伝えないといけないので…。
  -> fix_loop
+ {band == 1} [待ちます。辛くしないでください。 #tone: warm #lvl: 1 #ladder: pick_fix #speak]
  -> fixed
+ {band <= 2} [大丈夫です、15分待ちます。でも、辛くしないでください。 #tone: warm #lvl: 2 #ladder: pick_fix #speak]
  -> fixed
+ {band >= 2} [大丈夫です、塩ラーメンを待ちます。辛いものが食べられないので、辛くないか確認してもらえますか。 #tone: warm #lvl: 3 #ladder: pick_fix #speak]
  -> fixed
+ {band >= 3} [お気になさらないでください、待ちますので。ただ、辛いものがまったく食べられないので、念のため辛味が入っていないか確認していただけますか。 #tone: warm #lvl: 4 #ladder: pick_fix #speak]
  -> fixed

= fixed
~ rel_waiter += 1
店員：かしこまりました。辛くないように、わたしから厨房に伝えます。申し訳ありません！
相手を責めずに何がちがうかを言い、注文したものを伝えて、解決方法を一つ選びました。 #pattern: complaint #framework: polite_correction
-> DONE

=== wo2_the_bill ===
塩ラーメンはとてもおいしかったです。伝票を見ると、塩ラーメンと辛味噌ラーメンの二つが書いてあります。 #vocab: 伝票
-> order_check

= order_check
あなたは何を注文しましたか。 #recall: my_order
* [辛味噌ラーメン]
  それはまちがって来たラーメンです。メモを確認しましょう。 #explain: check_notes
  -> order_check
* [醤油ラーメン]
  醤油ではありません。メモを確認しましょう。 #explain: check_notes
  -> order_check
+ [塩ラーメン #correct]
  -> bill

= bill
* {band <= 2} [すみません、ラーメンが二つあります。わたしは一つです。 #tone: warm #lvl: 1 #ladder: check_bill #speak]
* {band <= 3} [すみません、伝票に辛味噌ラーメンも入っていると思います。わたしは塩ラーメンだけです。 #tone: warm #lvl: 2 #ladder: check_bill #speak #vocab: 伝票]
* {band >= 3} [すみません、さっきの辛味噌ラーメンが、まちがって伝票に入っているみたいなんですが。食べたのは塩ラーメンだけです。 #tone: warm #lvl: 3 #ladder: check_bill #speak #vocab: 伝票]
* {band == 4} [恐れ入ります、一点だけ。先ほどの辛味噌ラーメンが、誤って伝票に含まれているようでして。いただいたのは塩ラーメンのみです。 #tone: warm #lvl: 4 #ladder: check_bill #speak #vocab: 伝票]
* [この伝票、まちがってます。直して。 #tone: blunt #lvl: 1]
  店員：は、はい…確認します。 #explain: check_the_bill
-
店員：あっ、本当ですね、失礼しました！すぐ直します。それから、おわびに杏仁豆腐をどうぞ。
お礼を言いましょう。言葉を順番に並べてください。 #game: sentence_builder:wrong_order_thanks_front
ていねいに2回訂正して、笑顔でお店を出ました（杏仁豆腐つきで）。 #pattern: complaint #framework: problem_proof_request
-> DONE
