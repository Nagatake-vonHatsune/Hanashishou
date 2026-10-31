// Hanashishou 話匠 — Office / Working with colleagues / The leave request (Japanese version)
// Localised to Japan: asking your section chief for paid leave (有給休暇) in a busy month, in polite Japanese: propose dates, give a reason, offer a handover, confirm.

VAR band = 2
VAR rel_lim = 0

=== al1_the_request ===
いとこがメルボルンで結婚式を挙げます。来月14日から18日まで有給休暇を取りたいです。でも来月はチームがいちばん忙しい月で、大きな新製品の発売が10日です。 #note: launch=10日 #vocab: 有給休暇
林課長：うん？話があるって？
* {band <= 2} [はい。来月14日から18日まで、休んでもいいですか。 #tone: neutral #lvl: 1 #ladder: ask_leave #speak]
* {band <= 3} [はい、林課長。いとこの結婚式があるので、来月14日から18日までお休みをいただきたいんですが。 #tone: warm #lvl: 2 #ladder: ask_leave #speak]
* {band >= 3} [はい、お時間ありがとうございます。来月14日から18日まで、有給休暇を取らせていただけないかと思いまして。いとこがメルボルンで結婚するんです。 #tone: warm #lvl: 3 #ladder: ask_leave #speak]
* {band == 4} [お忙しいところお時間をいただき、ありがとうございます。実は、来月14日から18日まで有給休暇を頂戴できればと考えております。いとこがメルボルンで挙式するものでして。 #tone: warm #lvl: 4 #ladder: ask_leave #speak]
* [来月、旅行に行きます。 #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  林課長：それは…報告？相談？ #explain: ask_dont_announce
-
-> busy_loop

= busy_loop
{stopping:
- 林課長：うーん。来月はすごく忙しいよね。発売、覚えてる？ #loop: busy #stretch #explain: ask_dont_announce
- 林課長：発売の週がちょっと心配なんだよね。 #loop: busy #stretch
}
* [わかりました、やめます。 #tone: neutral #lvl: 1]
  いとこの結婚式です。まだあきらめないで。仕事をどうカバーするか見せましょう。 #explain: ask_dont_announce
  -> busy_loop
* [でも、もうチケットを買いました。 #tone: neutral #lvl: 1]
  林課長：もう？相談する前に？ #explain: ask_dont_announce
  -> busy_loop
+ {band == 1} [わかります。発売は10日です。そのあとに休みます。中村さんが手伝ってくれます。 #tone: warm #lvl: 1 #ladder: propose_cover #speak]
  -> approved
+ {band <= 2} [わかっています。でも発売は10日なので、そのあとに休みます。わたしの仕事は中村さんにお願いできます。 #tone: warm #lvl: 2 #ladder: propose_cover #speak]
  -> approved
+ {band >= 2} [承知しています。発売が10日なので、休みはその後になります。休む前に、中村さんにしっかり引き継ぎをしておきます。 #tone: warm #lvl: 3 #ladder: propose_cover #speak #vocab: 引き継ぎ]
  -> approved
+ {band >= 3} [ごもっともです。日程は10日の発売後ですので、山場は越えているかと存じます。出発前に、中村さんへ漏れなく引き継ぎを行います。 #tone: warm #lvl: 4 #ladder: propose_cover #speak]
  -> approved

= approved
~ rel_lim += 1
林課長：発売のあとならいいよ。システムで申請して、引き継ぎのメールはぼくにもCCで。
日程を提案し、理由を伝え、仕事のカバーの仕方も示しました。 #pattern: request #framework: propose_reason_confirm
-> DONE

=== al2_the_system ===
休暇申請のシステムを開きます。中村さんが席に来ます。
中村：林課長から、来月休むって聞きました。発売の前ですか、あとですか。発売っていつでしたっけ。
-> launch_check

= launch_check
発売はいつですか。 #recall: launch
* [14日]
  それは休みが始まる日です。メモを確認しましょう。 #explain: check_notes
  -> launch_check
* [18日]
  それは休みが終わる日です。メモを確認しましょう。 #explain: check_notes
  -> launch_check
+ [10日 #correct]
  中村：10日ですね。じゃあ、発売のときはいるんですね。よかった。
  -> confirm

= confirm
システムに入れる申請メモを、正しい順番に並べましょう。 #game: phrase_fit:leave_note
* {band <= 2} [中村さん、ありがとうございます。休む前にメモを渡します。 #tone: warm #lvl: 1 #ladder: thank_daniel #speak]
* {band <= 3} [中村さん、ありがとうございます。休む前に、メモを全部送りますね。 #tone: warm #lvl: 2 #ladder: thank_daniel #speak]
* {band >= 3} [ありがとうございます。前の週に全部説明しますね。抜けがないようにしておきます。 #tone: warm #lvl: 3 #ladder: thank_daniel #speak #vocab: 抜け]
* {band == 4} [中村さん、ありがとうございます。助かります。前の週にすべてご説明して、抜け漏れがないようにしておきますね。 #tone: warm #lvl: 4 #ladder: thank_daniel #speak #vocab: 抜け]
-
中村：了解です。メルボルン、楽しんできてください！
日程を確認し、引き継ぎの予定を伝え、同僚にお礼を言いました。 #pattern: request #framework: summarise_propose_check
-> DONE
