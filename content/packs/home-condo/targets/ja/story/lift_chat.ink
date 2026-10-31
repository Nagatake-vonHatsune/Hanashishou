// Hanashishou 話匠 — Home and Condo / Lift chat (Japanese version)
// Small talk with a neighbour you've met before, a circular diversion, then the real question: your missing parcel.

VAR band = 2
VAR rel_hassan = 0
VAR mem_neighbour = ""

=== lc1_in_the_lift ===
土曜日の午後。宅配便のアプリには「配達完了」と出ていて、ドアの写真があります。でも、あなたの部屋のドアではありません。写真のドアには「1202」と書いてあります。 #note: door=1202 #vocab: 宅配便
エレベーターに乗ると、となりの人がもう乗っていました。
{mem_neighbour != "":
  中島：あ、こんにちは！もう慣れましたか。ごみの日、わかりました？ #explain: callback_small_talk
- else:
  中島：こんにちは。1202の中島です。最近引っ越してこられた方ですよね。もう慣れましたか。 #explain: callback_small_talk
}
* {band <= 2} [はい、ありがとうございます。いいところですね。 #tone: neutral #lvl: 1 #ladder: settling_in #speak]
* {band <= 3} [はい、おかげさまで。みなさん、とても親切なんです。 #tone: warm #lvl: 2 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* {band >= 3} [少しずつ慣れてきました。前の家よりずっと静かで、助かっています。 #tone: warm #lvl: 3 #ladder: settling_in #speak #vocab: 慣れる]
  ~ rel_hassan += 1
* {band == 4} [おかげさまで、少しずつですが。以前の住まいよりはるかに静かで、本当にありがたいです。 #tone: warm #lvl: 4 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* [はい。 #tone: blunt #lvl: 1]
  中島：あ…そうですか。 #explain: one_word_answers
-
-> drift

= drift
{stopping:
- 中島：聞きました？管理組合が、建物を全部塗り直すそうですよ。ピンクに！信じられます？ #loop: steer #stretch #explain: diversions
- 中島：それに、先週の屋上の夏祭り！花火の音で、うちの犬が一晩中ほえてて。 #loop: steer #stretch
- 中島：あと、また駐輪場の電気が消えたんですよ。今月三回目！ #loop: steer #stretch
- 中島：…何の話でしたっけ？ああ、そうそう、ピンクのペンキ。 #loop: steer #stretch
}
* [へえ、そうなんですか。 #tone: neutral #lvl: 1]
  エレベーターは8階を過ぎました。まだ荷物のことを聞いていません。 #explain: steer_back_politely
  -> drift
* [大変ですね。 #tone: neutral #lvl: 1]
  エレベーターは6階を過ぎました。中島さんの話はまだ続きそうです。 #explain: steer_back_politely
  -> drift
* [ペンキの話はどうでもいいです。 #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  中島：あ…そうですか。 #explain: steer_back_politely
  -> drift
+ {band == 1} [そうですか！あの、私の荷物が中島さんの部屋に行きませんでしたか。 #tone: warm #lvl: 1 #ladder: steer_back #speak]
  -> asked
+ {band <= 2} [ピンクですか、すごいですね！ところで、私の荷物が間違って届いていないでしょうか。 #tone: warm #lvl: 2 #ladder: steer_back #speak #vocab: ところで]
  -> asked
+ {band >= 2} [ピンクはすごいですね！そういえば、荷物で思い出したんですが、私の宅配便が中島さんのお宅に間違って届いていませんか。 #tone: warm #lvl: 3 #ladder: steer_back #speak #vocab: そういえば]
  -> asked
+ {band >= 3} [それはぜひ見てみたいです！あ、それで思い出したんですが、私宛ての荷物がお宅の前に置かれてしまったようなんです。小さい茶色の箱、お見かけになりませんでしたか。 #tone: warm #lvl: 4 #ladder: steer_back #speak]
  -> asked

= asked
~ rel_hassan += 1
中島：箱？ありました、ありました！今朝ドアの前にあって、盗まれないように中に入れておいたんです。うちにありますよ、どうぞ。
相手の話に合わせてから、「ところで」でつないで本当の用件を聞きました。 #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== lc2_the_parcel ===
中島さんについて、廊下を歩きます。
-> door_check

= door_check
配達の写真のドアは、何号室でしたか。 #recall: door
* [1201]
  二つとなりの部屋です。メモを見てみましょう。 #explain: check_notes
  -> door_check
* [1203]
  それはあなたの部屋です。メモを見てみましょう。 #explain: check_notes
  -> door_check
+ [1202 #correct]
  1202、中島さんの部屋です。なぞが解けました。
  -> thanks

= thanks
中島さんが箱を渡してくれました。お礼の言葉を、言葉を並べて作りましょう。 #game: sentence_builder:parcel_thanks_front
* {band <= 2} [どうもありがとうございました。とても親切ですね。 #tone: warm #lvl: 1 #ladder: thank_neighbour #speak]
* {band <= 3} [預かっていただいて、本当にありがとうございました。あとでお菓子を持っていきますね。 #tone: warm #lvl: 2 #ladder: thank_neighbour #speak]
* {band >= 3} [中に入れておいてくださって助かりました。外に置いたままだったら、なくなっていたかもしれません。あとでお菓子をお持ちします。 #tone: warm #lvl: 3 #ladder: thank_neighbour #speak #vocab: 預かる]
* {band == 4} [わざわざ保管してくださり、本当にありがとうございました。あのままでは紛失していたかもしれません。ささやかですが、のちほどお礼にお菓子をお届けします。 #tone: warm #lvl: 4 #ladder: thank_neighbour #speak]
* [あ、どうも。 #tone: neutral #lvl: 1]
  中島：…いいえ。
-
{rel_hassan >= 2: 中島：いえいえ、お互いさまですよ！もしピンクになったら、一緒に管理組合の会議に行きましょうね。|中島：いいえ。}
何をしてもらったかを具体的に言ってお礼をし、お返しも申し出ました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
