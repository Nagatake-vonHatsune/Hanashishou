// Hanashishou 話匠 — Daily Life / Travel / Airport check-in (Japanese version)
// Localised to Japan: a budget airline at Narita. The bag is over the limit: propose moving things to your hand luggage, then find your gate after a change.

VAR band = 2
VAR rel_agent = 0

=== ac1_the_bag ===
成田空港。格安航空会社の預け荷物は20キロまでです。あなたのスーツケースは23キロ。中には、いとこにあげる本が3キロ入っています。 #note: limit=20キロ #vocab: 預け荷物
チェックイン：お荷物が23キロございます。上限は20キロですので、超過料金が6,000円かかります。 #explain: baggage_options
* {band <= 2} [6,000円は高いです。少し出してもいいですか。 #tone: neutral #lvl: 1 #ladder: propose_move #speak]
* {band <= 3} [すみません。代わりに、少し手荷物に移してもいいですか。 #tone: warm #lvl: 2 #ladder: propose_move #speak #vocab: 手荷物]
* {band >= 3} [すみません。料金を払う代わりに、本を何冊か手荷物に移してもよろしいでしょうか。 #tone: warm #lvl: 3 #ladder: propose_move #speak #vocab: 手荷物]
* {band == 4} [申し訳ございません、重さを読み違えておりました。超過料金をお支払いする代わりに、本を何冊か機内持ち込みの荷物に移させていただけますでしょうか。 #tone: warm #lvl: 4 #ladder: propose_move #speak #vocab: 機内持ち込み]
* [高すぎます！ #tone: blunt #lvl: 1]
  ~ rel_agent -= 1
  チェックイン：規定の料金でございますので…。 #explain: baggage_options
-
-> weight_loop

= weight_loop
{stopping:
- チェックイン：移していただいても結構ですが、手荷物は7キロまでです。今、何キロですか。 #loop: weight #stretch #explain: baggage_options
- チェックイン：恐れ入りますが、お急ぎください。後ろに列ができております。 #loop: weight #stretch
}
* [わかりません。 #tone: neutral #lvl: 1]
  チェックイン：では、はかりに載せてください。 #explain: baggage_options
  -> weight_loop
* [今回だけ、見逃してもらえませんか。 #tone: neutral #lvl: 1]
  チェックイン：申し訳ございません、システム上できないんです。 #explain: baggage_options
  -> weight_loop
+ {band == 1} [4キロです。本を3キロ入れます。7キロです。いいですか。 #tone: warm #lvl: 1 #ladder: check_weight #speak]
  -> sorted
+ {band <= 2} [今4キロなので、本を3キロ移したら7キロになります。それでいいですか。 #tone: warm #lvl: 2 #ladder: check_weight #speak]
  -> sorted
+ {band >= 2} [だいたい4キロなので、本を3キロ移せば、どちらもちょうど上限になります。それで大丈夫でしょうか。 #tone: warm #lvl: 3 #ladder: check_weight #speak]
  -> sorted
+ {band >= 3} [現在4キロほどですので、本を3キロ移しますと、両方ともちょうど上限に収まります。それでよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: check_weight #speak]
  -> sorted

= sorted
~ rel_agent += 1
チェックイン：ちょうど20キロです。こちらが搭乗券です。12番ゲート、9時40分から搭乗開始です。 #note: gate=12番ゲート
解決策を提案し、数字を伝えて、それでいいか確認しました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== ac2_the_gate ===
40分後、12番ゲート。画面に「ゲート変更」と出ています。アナウンスが流れますが、よく聞き取れません。
-> gate_check

= gate_check
搭乗券に書いてあったゲートは何番でしたか。 #recall: gate
* [2番ゲート]
  ちょっと違います。メモを確認しましょう。 #explain: check_notes
  -> gate_check
* [21番ゲート]
  数字が入れかわっています。メモを確認しましょう。 #explain: check_notes
  -> gate_check
+ [12番ゲート #correct]
  そうです、12番ゲート。それが変わったのです。係員に聞きましょう。
  -> ask

= ask
* {band <= 2} [すみません。12番ゲートの飛行機です。今、どこですか。 #tone: warm #lvl: 1 #ladder: ask_gate #speak]
* {band <= 3} [すみません、12番ゲートの便なんですが、ゲートが変わったみたいで。新しいゲートはどこですか。 #tone: warm #lvl: 2 #ladder: ask_gate #speak]
* {band >= 3} [お忙しいところすみません。12番ゲートから出発する予定の便なんですが、ゲート変更と出ていて。どこに変わったか教えていただけますか。 #tone: warm #lvl: 3 #ladder: ask_gate #speak]
* {band == 4} [恐れ入ります。12番ゲートから搭乗予定の便なのですが、ゲートが変更になったようでして。変更先をご存じでしたら、教えていただけますでしょうか。 #tone: warm #lvl: 4 #ladder: ask_gate #speak]
-
空港スタッフ：確認しますね…31番ゲートです。歩いて10分かかるので、お急ぎください！
急いでお礼を言いましょう。言葉を順番に並べてください。 #game: sentence_builder:gate_thanks_front
声をかけ、質問を一つはっきりして、お礼を言いました。 #pattern: thanks #framework: excuse_ask_thank
-> DONE
