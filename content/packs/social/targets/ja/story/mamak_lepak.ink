// Hanashishou 話匠 — Social / Friends / A late bite after futsal (Japanese version, Starter)
// Localised to Japan: a 24-hour family restaurant (ファミレス) instead of a mamak, おごり and 割り勘,
// and お持ち帰り for your housemate. Join in, answer with a detail and ask back, accept a treat graciously.

VAR band = 2
VAR rel_kenta = 0

=== ml1_jom_lepak ===
木曜日、夜9時45分。フットサルが終わりました。ルームメイトのユウキからメッセージです。「ファミレス行くなら、ギョーザ一つ、持ち帰りでお願い🙏」 #note: tapau=ギョーザ一つ #explain: takeaway #vocab: 持ち帰り
健太：おつかれ！ちょっとファミレス寄っていかない？ #explain: hangout
翔：行く？
* {band <= 2} [うん、行く！ #tone: warm #lvl: 1 #ladder: join_in #speak]
* {band <= 3} [行く行く！おなかがすいた。 #tone: warm #lvl: 2 #ladder: join_in #speak]
* {band >= 3} [もちろん！あれだけ走ったら、ハンバーグ二つはいけそう。 #tone: warm #lvl: 3 #ladder: join_in #speak]
* {band == 4} [行かないわけないでしょ。二人にあれだけ走らされたんだから、何か食べないと帰れないよ。 #tone: warm #lvl: 4 #ladder: join_in #speak]
* [うーん、どうしよう。 #tone: neutral #lvl: 1]
  翔：迷うなら行こう！ほら、行こう。
-
十分後、三人はファミレスのテーブルにいます。ドリンクバーのコーラが三つ。
-> catch_up

= catch_up
{stopping:
- 健太：そういえば、新しい仕事はどう？ #loop: chat #stretch
- 健太：もうちょっと教えてよ。仕事、どう？ #loop: chat #stretch #explain: one_word_answers
- 翔：秘密主義だなあ！一個ぐらい話してよ。 #loop: chat #stretch
}
* [うん、まあ。 #tone: neutral #lvl: 1]
  健太は待っています。翔はストローでコーラをかき混ぜています。一言だけでは、話が続きません。 #explain: one_word_answers
  -> catch_up
* [ふつう。 #tone: neutral #lvl: 1]
  翔：「ふつう」だけ？🙄
  -> catch_up
* [なんで聞くの？ #tone: blunt #lvl: 1]
  ~ rel_kenta -= 1
  健太：あ、ごめん。聞いただけ。
  -> catch_up
+ {band == 1} [いいよ！みんな優しい。健太は？忙しい？ #tone: warm #lvl: 1 #ladder: answer_askback #speak]
  -> stories
+ {band <= 2} [けっこういいよ！チームの人がすごく優しいんだ。健太は？まだ新しいプロジェクトで忙しい？ #tone: warm #lvl: 2 #ladder: answer_askback #speak]
  -> stories
+ {band >= 2} [悪くないよ。チームはいいんだけど、締め切りがきつくて。健太のほうは？あの大きいプロジェクト、もう始まった？ #tone: warm #lvl: 3 #ladder: answer_askback #speak]
  -> stories
+ {band >= 3} [おかげさまで、なんとかやってるよ。チームは最高、締め切りはちょっと怖いけどね。それより、健太のプロジェクト、結局リリースできたの？ #tone: warm #lvl: 4 #ladder: answer_askback #speak]
  -> stories

= stories
~ rel_kenta += 1
健太がプロジェクトのおもしろい話を長々とします。翔はポテトを追加で頼みました。
一言くわえて答えてから、相手のことを聞きました。それで話が盛り上がりました。 #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== ml2_the_bill ===
夜11時。店員が伝票を持ってきました。4,280円です。あなたは財布を出します。
健太：あ、しまって、しまって！今日はおれがおごるよ。ボーナスが出たから！ #explain: treat #vocab: おごる
-> pay_loop

= pay_loop
{stopping:
- 健太：いいって、今日はおごり。 #loop: bill #stretch #explain: bill_ping_pong
- 健太：いいから、いいから。ボーナスなんだし。 #loop: bill #stretch
- 健太：最後にもう一回言うよ。おごり！😄 #loop: bill #stretch
}
* [いや、払うよ。私が払う。 #tone: neutral #lvl: 1]
  健太は笑いながら、あなたの手を押し戻します。 #explain: bill_ping_pong
  -> pay_loop
* [割り勘にしよう。 #tone: neutral #lvl: 2 #vocab: 割り勘]
  健太：割り勘？ボーナスは使わないと！
  -> pay_loop
* [あ、そう。 #tone: blunt #lvl: 1]
  ~ rel_kenta -= 1
  健太：え…「あ、そう」だけ？😅
  -> pay_loop
+ {band == 1} [ありがとう、健太！次は私が払うね。 #tone: warm #lvl: 1 #ladder: accept_treat #speak]
  -> takeaway
+ {band <= 2} [ごちそうさま！ボーナスおめでとう。次はおごらせてね。 #tone: warm #lvl: 2 #ladder: accept_treat #speak #vocab: ごちそうさま]
  -> takeaway
+ {band >= 2} [本当にいいの？じゃあ、お言葉に甘えて。ごちそうさま！次は絶対おごるからね。 #tone: warm #lvl: 3 #ladder: accept_treat #speak]
  -> takeaway
+ {band >= 3} [ボーナスにそこまで言われたら断れないね。じゃあ、お言葉に甘えて、ごちそうさまです。次は私の番だから、それは譲らないよ。 #tone: warm #lvl: 4 #ladder: accept_treat #speak]
  -> takeaway

= takeaway
~ rel_kenta += 1
健太：了解！
立ち上がったとき、ユウキのメッセージを思い出しました。
-> tapau_check

= tapau_check
ユウキは何を持ち帰りで頼みましたか。 #recall: tapau
* [ハンバーグ一つ]
  ちがいます。メモを見ましょう。 #explain: check_notes
  -> tapau_check
* [ポテト二つ]
  それはテーブルで食べたものです。メモを見ましょう。 #explain: check_notes
  -> tapau_check
+ [ギョーザ一つ #correct]
  -> order

= order
レジで頼みましょう。順番に並べてください。 #game: phrase_fit:tapau_order
ファミレス店員：ギョーザ一つ、お持ち帰りですね。5分ほどお待ちください！
お礼を言っておごりを受けて、次は自分が出すと伝えました。これでだれも気まずくなりません。 #pattern: thanks #framework: thank_specific_impact
-> DONE
