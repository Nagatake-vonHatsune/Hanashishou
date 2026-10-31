// Hanashishou 話匠 — Social Life / Jinx moments / House rules (Japanese version; a chaotic inventor friend)
// A friend keeps adding her own rules to a game of sugoroku: sum them up and check, then suggest a rematch time.

VAR band = 2
VAR rel_jinx = 0

=== gn1_house_rules ===
ボードゲームカフェでゲームナイト。店員のジンクスがテーブルに来て、すごろくの遊び方を教えてくれます。ルールを3秒読んで、紙を肩の後ろに放り投げました。 #explain: about_jinx
ジンクス：つまんない！新ルール。私のルールね。その1、6が出たらもう一回。その2、私のマスに止まったら紙吹雪。その3、負けた人はポップコーンを作る。 #note: loser=ポップコーン #explain: house_rules
-> rules_loop

= rules_loop
{stopping:
- ジンクス：あ、その4！だれかが「進む」って言ったら、みんなで拍手。わかった？ #loop: rules #stretch
- ジンクス：その5！…やっぱりその5はなし。で、わかったの？ #loop: rules #stretch
- ジンクス：で？準備OK？ちゃんと聞いてたか、ルールを言ってみて！ #loop: rules #stretch
}
* [はい、わかりました。 #tone: neutral #lvl: 1]
  ジンクス：本当に？証明して！ #explain: sum_up_rules
  -> rules_loop
* [ルールが多すぎます。 #tone: neutral #lvl: 1]
  ジンクス：ルールは多すぎることなんてないの。足りないのは爆発だけ。 #explain: sum_up_rules
  -> rules_loop
+ {band == 1} [6はもう一回、ジンクスのマスは紙吹雪、負けた人はポップコーンですね。 #tone: warm #lvl: 1 #ladder: sum_up_rules #speak]
  -> agreed
+ {band <= 2} [じゃあ、6が出たらもう一回で、ジンクスのマスに止まったら紙吹雪。負けた人はポップコーンを作る。合ってる？ #tone: warm #lvl: 2 #ladder: sum_up_rules #speak]
  -> agreed
+ {band >= 2} [確認ね。6ならもう一回振れて、ジンクスのマスに止まると紙吹雪、負けた人がポップコーン係。これで全部？ #tone: warm #lvl: 3 #ladder: sum_up_rules #speak]
  -> agreed
+ {band >= 3} [まとめると、6はボーナスでもう一回、ジンクスのマスに止まったら紙吹雪、負けたらポップコーン係。抜けてるルールはない？ #tone: warm #lvl: 4 #ladder: sum_up_rules #speak #vocab: まとめる]
  -> agreed

= agreed
~ rel_jinx += 1
ジンクス：満点！私のルールをちゃんと聞いてくれるの、あなただけだよ。
相手のルールを自分の言葉で繰り返して、確認しました。 #pattern: clarification #framework: summarise_and_check
-> DONE

=== gn2_the_rematch ===
2時間後。まさかの、あなたの勝ち。部屋じゅう紙吹雪だらけです。
ジンクス：リベンジ！今すぐ！絶対！
-> loser_check

= loser_check
約束を思い出させましょう。負けた人は何をするんでしたか。 #recall: loser
* [皿洗い]
  ジンクス：皿洗い？そんなルールなかったよ！ずるい。 #explain: check_notes
  -> loser_check
* [歌を歌う]
  ジンクス：お、いいルール。でも私のルールじゃない。 #explain: check_notes
  -> loser_check
+ [ポップコーンを作る #correct]
  ジンクス：うー。わかった。ポップコーン。でも、そのあとリベンジ。
  -> rematch

= rematch
もうすぐ夜の12時。明日は仕事です。
* {band <= 2} [もう遅いです。明日またしましょう。 #tone: warm #lvl: 1 #ladder: rematch_offer #speak]
* {band <= 3} [もう遅いから、明日の夜にリベンジしない？ #tone: warm #lvl: 2 #ladder: rematch_offer #speak]
* {band >= 3} [もう遅いけど、リベンジはぜひやりたい。明日の同じ時間はどう？ #tone: warm #lvl: 3 #ladder: rematch_offer #speak #vocab: リベンジ]
* {band == 4} [リベンジ、受けて立つよ。ただ、もう夜中の12時だから、明日の同じ時間にしない？負けたらまたポップコーン係ね。 #tone: warm #lvl: 4 #ladder: rematch_offer #speak #vocab: 受けて立つ]
* [だめ。帰って。 #tone: blunt #lvl: 1]
  ~ rel_jinx -= 1
  ジンクス：うわ。わかったよ。 #explain: soften_no_friends
-
ジンクス：うーん。明日ね。いいよ。約束だってわかるように、ちゃんと言って！
約束にしましょう。言葉を並べてください。 #game: sentence_builder:rematch_front
{rel_jinx >= 1: ジンクス：明日、8時。紙吹雪、もっと持ってきてね。🎉|ジンクス：はいはい。明日ね。}
「今すぐ」は断り、理由を言って、代わりにはっきりした時間を提案しました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE
