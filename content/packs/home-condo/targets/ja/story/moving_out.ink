// Hanashishou 話匠 — Home and Condo / Moving out (Japanese version)
// Localised to Japan: the move-out inspection (退去立ち会い). The landlord wants to deduct wallpaper costs for marks that were already there; show proof, then confirm the deposit (敷金) refund.

VAR band = 2
VAR rel_ong = 0

=== mo1_the_inspection ===
引っ越しの日。大家の岡田さんが、敷金15万円を返す前に、空っぽの部屋を確認します。あなたは入居した日に、全部の部屋の写真を撮っていました。 #note: deposit=15万円 #vocab: 敷金
岡田：うーん、この壁の汚れ。クロスの張り替えで、5万円引かせてもらいますね。 #explain: deposit_deductions
* {band <= 2} [すみません、その汚れは前からありました。 #tone: warm #lvl: 1 #ladder: dispute_marks #speak]
* {band <= 3} [すみません、岡田さん、その汚れは入居したときからあったんですが。 #tone: warm #lvl: 2 #ladder: dispute_marks #speak #vocab: 入居]
* {band >= 3} [おっしゃることはわかるんですが、その汚れは入居したときにはもうあったと思うんです。 #tone: warm #lvl: 3 #ladder: dispute_marks #speak]
* {band == 4} [そうお考えになるのもわかりますが、実はその汚れは入居時からございまして。お見せできるものがあると思います。 #tone: warm #lvl: 4 #ladder: dispute_marks #speak]
* [それはおかしいです！ #tone: blunt #lvl: 1]
  ~ rel_ong -= 1
  岡田：おかしい？うちの壁ですよ。 #explain: deposit_deductions
-
-> proof_loop

= proof_loop
{stopping:
- 岡田：本当ですか。汚れなんてあった覚えはないけどねえ。 #loop: proof #stretch
- 岡田：うーん。何か見せてもらえないと、ちょっとね。 #loop: proof #stretch
}
* [本当です。信じてください。 #tone: neutral #lvl: 1]
  岡田：信じてと言われても、何か見せてもらわないと。 #explain: deposit_deductions
  -> proof_loop
* [じゃあ、引いてください。 #tone: neutral #lvl: 1]
  待ってください。写真があります。5万円をそんなに簡単にあきらめないで。 #explain: deposit_deductions
  -> proof_loop
+ {band == 1} [入居した日の写真があります。見てください。ここに汚れがあります。 #tone: warm #lvl: 1 #ladder: show_photos #speak]
  -> agreed
+ {band <= 2} [入居した日に写真を撮ったんです。ほら、もう汚れがありますよね。 #tone: warm #lvl: 2 #ladder: show_photos #speak]
  -> agreed
+ {band >= 2} [入居日に撮った写真があるんです。こちらです。同じ汚れがあって、日付も入っています。 #tone: warm #lvl: 3 #ladder: show_photos #speak]
  -> agreed
+ {band >= 3} [実は入居日に写真を撮っておりまして。こちらをご覧ください。同じ汚れが写っていて、日付も入っております。ですので、この分のご負担はご容赦いただけないでしょうか。 #tone: warm #lvl: 4 #ladder: show_photos #speak]
  -> agreed

= agreed
~ rel_ong += 1
岡田：あら、本当だ。同じ壁ですね。じゃあ、張り替え代はなしで。クリーニング代の2万円だけ引きますね。
ていねいに反対して、あとは証拠に語らせました。 #pattern: negotiation #framework: problem_proof_request
-> DONE

=== mo2_the_refund ===
岡田：残りは、2週間以内に振り込みますね。 #note: refund=2週間以内 #vocab: 振り込む
-> refund_check

= refund_check
確認しましょう。敷金はいくらでしたか。 #recall: deposit
* [10万円]
  もう少し多かったはずです。メモを確認しましょう。 #explain: check_notes
  -> refund_check
* [51万円]
  数字がまざっています。メモを確認しましょう。 #explain: check_notes
  -> refund_check
+ [15万円 #correct]
  15万円からクリーニング代の2万円を引いて、13万円が戻ってくるはずです。
  -> confirm

= confirm
あとで行き違いがないように、内容をまとめましょう。正しい順番に並べてください。 #game: phrase_fit:refund_confirm
* {band <= 2} [ありがとうございます。メッセージで送ってもらえますか。 #tone: warm #lvl: 1 #ladder: confirm_refund #speak]
* {band <= 3} [ありがとうございます。念のため、今の内容をメッセージで送っていただけますか。 #tone: warm #lvl: 2 #ladder: confirm_refund #speak]
* {band >= 3} [ありがとうございます。お互いに記録が残るように、今の内容をメッセージでいただけますか。 #tone: warm #lvl: 3 #ladder: confirm_refund #speak]
* {band == 4} [ありがとうございます。お手数ですが、双方の記録として、今の内容をメッセージでお送りいただけますでしょうか。 #tone: warm #lvl: 4 #ladder: confirm_refund #speak]
-
岡田：もちろんです。新しいおうちでもお元気でね！
金額と期限をまとめて、文字で残してもらうよう頼みました。 #pattern: negotiation #framework: summarise_and_check
-> DONE
