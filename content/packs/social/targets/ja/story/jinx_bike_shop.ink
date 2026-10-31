// Hanashishou 話匠 — Social Life / Jinx moments / The bike shop (Japanese version; Jinx: the mechanic, a chaotic inventor)
// Describe a fault to a mechanic who keeps suggesting "upgrades"; then agree to an extra cost with a condition.

VAR band = 2
VAR rel_jinx = 0

=== bk1_the_fault ===
自転車を小さな自転車屋に持ってきました。先週、自分で直そうとしたら、ギアを変えるたびに大きなカチカチという音がするようになりました。 #explain: about_jinx
店長のジンクスは、プレゼントをもらったような顔で自転車を見ています。
ジンクス：おっ、いじりがいがありそう！どうしました？
-> fault_loop

= fault_loop
{stopping:
- ジンクス：待って、その前に。音楽が鳴るベル、つけない？あとロケット。小さいやつ。 #loop: fault #stretch #explain: stay_on_topic
- ジンクス：あ、ライトも！いっぱい！青いの！…で、どこが悪いんでしたっけ？ #loop: fault #stretch
}
* [ライト？いいですね。 #tone: neutral #lvl: 1]
  ジンクス：でしょ！ライト！…で、どこが悪いの？ #explain: stay_on_topic
  -> fault_loop
* [壊れています。 #tone: neutral #lvl: 1]
  ジンクス：どんなふうに？「壊れてる」は大好きな言葉だけど、詳しく教えて。 #explain: stay_on_topic
  -> fault_loop
+ {band == 1} [ギアを変えると、音がします。聞いてください。直してください。 #tone: warm #lvl: 1 #ladder: describe_fault #speak]
  -> quote
+ {band <= 2} [ギアを変えると、カチカチ音がするんです。聞いてください。直していただけませんか。 #tone: warm #lvl: 2 #ladder: describe_fault #speak]
  -> quote
+ {band >= 2} [ギアを変えるたびに、大きなカチカチという音がするんです。ほら、こんな感じです。見ていただけますか。 #tone: warm #lvl: 3 #ladder: describe_fault #speak #vocab: たびに]
  -> quote
+ {band >= 3} [ギアを切り替えるたびに大きな音がするんです。お聞かせしますね。自分で直そうとしてしまったので、一度しっかり点検していただけないでしょうか。 #tone: warm #lvl: 4 #ladder: describe_fault #speak #vocab: 点検]
  -> quote

= quote
~ rel_jinx += 1
ジンクス：うん、ギアだね。木曜日の17時以降にできます。4500円です。 #note: ready=木曜日 #note: price=4500円 #vocab: ギア
ジンクス：…で、ロケットは？だめ？そっか。覚えとくね。
何が悪いかを言い、実際に見せて、一つはっきりお願いしました。 #pattern: complaint #framework: problem_proof_request
-> DONE

=== bk2_the_call ===
水曜日。自転車屋のジンクスから電話です。
ジンクス：自転車屋のジンクスです！悪いニュースといいニュース。悪いほう：部品を一つ替えないといけなくて、あと2000円、できあがりは木曜じゃなくて土曜日。いいほう：原因がわかったよ。爆発しかけてた。うそうそ！たぶん。
-> price_check

= price_check
部品の追加の前は、いくらでしたか。 #recall: price
* [2000円]
  それは追加の部品の分です。メモを見ましょう。 #explain: check_notes
  -> price_check
* [6500円]
  それは部品を入れた合計です。メモを見ましょう。 #explain: check_notes
  -> price_check
+ [4500円 #correct]
  4500円に2000円で、合計6500円です。
  -> agree

= agree
あなたは日曜日の朝、自転車で出かける予定があります。
* {band <= 2} [わかりました。でも、土曜日に終わらせてください。日曜日に使います。 #tone: warm #lvl: 1 #ladder: agree_extra #speak]
* {band <= 3} [わかりました、大丈夫です。土曜日までにできますか。日曜日の朝に使うんです。 #tone: warm #lvl: 2 #ladder: agree_extra #speak]
* {band >= 3} [大丈夫です、お願いします。ただ、日曜の朝一番に使うので、土曜日の午後までに仕上げていただけますか。 #tone: warm #lvl: 3 #ladder: agree_extra #speak #vocab: 仕上げる]
* {band == 4} [承知しました、その部品でお願いします。一点だけ、日曜の朝一番に使う予定なので、土曜日の午後までに必ず仕上げていただけると助かります。 #tone: warm #lvl: 4 #ladder: agree_extra #speak #vocab: 朝一番]
* [なんでそんなに高いんですか。 #tone: blunt #lvl: 1]
  ジンクス：部品代だってば、私のせいじゃないよ！注文する？しない？ #explain: yes_with_a_condition
-
ジンクス：土曜日の15時までに。約束。指切りしてもいいよ。
確認しましょう。言葉を並べてください。 #game: sentence_builder:bike_confirm_front
{rel_jinx >= 1: ジンクス：じゃあ土曜日に！ベルをおまけでつけとくね。ふつうのやつ。たぶん。🔔|ジンクス：はーい、じゃあね！}
引き受けて、条件を一つはっきり伝えました。 #pattern: negotiation #framework: yes_with_condition
-> DONE
