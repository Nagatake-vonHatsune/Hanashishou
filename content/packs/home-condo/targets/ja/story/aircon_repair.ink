// Hanashishou 話匠 — Home and Condo / The aircon repair (Japanese version)
// Localised to Japan: an air-conditioner leak. The repairer quotes a high price; ask for the breakdown (内訳), then agree on a smaller first step.

VAR band = 2
VAR rel_raju = 0

=== ar1_the_quote ===
寝室のエアコンから、床に水がたれています。修理業者の小林さんが見に来ました。 #vocab: 修理
小林：ええと、分解クリーニングと、ガスの補充と、部品の交換で、合計2万5千円ですね。 #note: quote=2万5千円
* {band <= 2} [2万5千円は高いです。何の料金ですか。 #tone: neutral #lvl: 1 #ladder: ask_breakdown #speak]
* {band <= 3} [うーん、ちょっと高いですね。2万5千円には何が入っているんですか。 #tone: warm #lvl: 2 #ladder: ask_breakdown #speak]
* {band >= 3} [思っていたより少し高いですね。2万5千円の内訳を教えていただけますか。 #tone: warm #lvl: 3 #ladder: ask_breakdown #speak #vocab: 内訳]
* {band == 4} [予算より少々高めでして。恐れ入りますが、2万5千円の内訳をお聞かせいただけますでしょうか。 #tone: warm #lvl: 4 #ladder: ask_breakdown #speak #vocab: 内訳]
* [高すぎます！ #tone: blunt #lvl: 1]
  ~ rel_raju -= 1
  小林：高い？これが相場ですよ。 #explain: ask_whats_included
-
-> standard_loop

= standard_loop
{stopping:
- 小林：これが普通の料金ですよ。皆さん同じです。 #loop: standard #stretch #explain: ask_whats_included
- 小林：じゃあ、全部やっちゃいますか。 #loop: standard #stretch
}
* [はい、全部お願いします。 #tone: neutral #lvl: 1]
  まだ何にお金を払うのか、わかっていません。先に聞きましょう。 #explain: ask_whats_included
  -> standard_loop
* [じゃあ、ほかの人に頼みます。 #tone: neutral #lvl: 1]
  小林さんはもう来ています。あきらめる前に、何が入っているか聞きましょう。 #explain: ask_whats_included
  -> standard_loop
+ {band == 1} [わかりました。でも、一つずついくらですか。 #tone: warm #lvl: 1 #ladder: ask_each #speak]
  -> broken_down
+ {band <= 2} [わかりました。それぞれの料金を教えてもらえますか。 #tone: warm #lvl: 2 #ladder: ask_each #speak]
  -> broken_down
+ {band >= 2} [はい、わかります。ただ、決める前に、それぞれいくらかかるのか知りたいんです。 #tone: warm #lvl: 3 #ladder: ask_each #speak]
  -> broken_down
+ {band >= 3} [適正な金額だとは思います。ただ、お願いする前に、内訳を確認させていただければと思いまして。 #tone: warm #lvl: 4 #ladder: ask_each #speak]
  -> broken_down

= broken_down
~ rel_raju += 1
小林：はい。クリーニングが8千円、ガスが1万円、排水の部品が7千円です。実は、水漏れの原因は排水のほうなので、ガスはいらないかもしれません。
「はい」と言う前に、何にお金を払うのか、ていねいに聞きました。 #pattern: negotiation #framework: what_where_how
-> DONE

=== ar2_the_deal ===
-> quote_check

= quote_check
小林：で、やっぱり全部で2万5千円にしますか。 #recall: quote
* [2万円]
  小林さんが言った金額ではありません。メモを確認しましょう。 #explain: check_notes
  -> quote_check
* [5万2千円]
  数字が入れかわっています。メモを確認しましょう。 #explain: check_notes
  -> quote_check
+ [2万5千円 #correct]
  全部で2万5千円です。でも、ガスはいらないかもしれません。
  -> propose

= propose
最初にすることを提案しましょう。言葉を順番に並べてください。 #game: sentence_builder:aircon_first_front
* {band <= 2} [じゃあ、クリーニングと部品を先にお願いします。1万5千円ですね。 #tone: warm #lvl: 1 #ladder: propose_step #speak]
* {band <= 3} [じゃあ、先にクリーニングと部品の交換をお願いします。1万5千円ですよね。ガスは必要なときだけで。 #tone: warm #lvl: 2 #ladder: propose_step #speak]
* {band >= 3} [では、まずクリーニングと排水の部品だけで1万5千円にして、それでも冷えなければガスを補充する、というのはどうでしょう。 #tone: warm #lvl: 3 #ladder: propose_step #speak]
* {band == 4} [それでは、まずクリーニングと排水部品の交換、計1万5千円でお願いし、それでも冷えが悪いようでしたら、改めてガスの補充をお願いするという形でいかがでしょうか。 #tone: warm #lvl: 4 #ladder: propose_step #speak]
-
小林：いいですね、そうしましょう。じゃあ始めます。
金額をまとめ、小さい最初の一歩を提案して、相手が納得しているか確かめました。 #pattern: negotiation #framework: summarise_propose_check
-> DONE
