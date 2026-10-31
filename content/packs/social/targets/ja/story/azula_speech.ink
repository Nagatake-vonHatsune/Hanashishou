// Hanashishou 話匠 — Social Life / Special guests / アズーラ：スピーチ (Japanese version)

VAR band = 2
VAR rel_azula = 0

=== a1_rehearsal ===
会長のアズーラは明日、リーダーシップフォーラムでスピーチをします。広報担当のあなたは、リハーサルを見てほしいと頼まれました。内容はすばらしいのですが、話すのがとても速く、一度も間を取りません。どんなフィードバックがいいでしょう？ #predict: feedback_style #explain: about_azula
* [よい点を言ってから、変えるとよい点をひとつ、理由と一緒に言う。 #correct]
* [傷つけないように、完璧だと言う。]
* [問題点を全部言う。]
-
アズーラ：それで？的確に言いなさい。あいまいなほめ言葉を聞いている暇はないわ。 #vocab: 的確
* {band <= 2} [とてもいいです。もっとゆっくり話してください。 #tone: neutral #lvl: 1 #ladder: give_feedback #speak]
* {band <= 3} [内容はすごくいいです。でも、少し話すのが速いと思います。 #tone: warm #lvl: 2 #ladder: give_feedback #speak]
  ~ rel_azula += 1
* {band >= 3} [構成がすばらしくて、出だしも力強いです。ひとつだけ言うと、話すのがかなり速いので、少しゆっくりにすると聞き手がついていきやすいと思います。 #tone: warm #lvl: 3 #ladder: give_feedback #speak #vocab: 構成]
  ~ rel_azula += 1
* {band == 4} [これまで聞いた中でいちばん説得力のある主張だと思います。特に出だしです。ひとつ提案するなら、要点のあとで少しゆっくり、間を取ってみてはどうでしょう。聞き手が内容をのみこむ時間ができますから。 #tone: warm #lvl: 4 #ladder: give_feedback #speak #vocab: 間を取る]
  ~ rel_azula += 1
* [完璧です！ #tone: neutral #lvl: 1]
  アズーラ：完璧なものなど存在しないわ。お世辞ね。ちゃんと言い直しなさい。 #explain: empty_praise
  考え直して、話すのが速すぎると伝えました。
-
-> pushback_loop

= pushback_loop
{stopping:
- アズーラ：ゆっくり？速さは自信の表れよ。なぜ遅くする必要があるの？ #loop: pushback #stretch
- アズーラ：ふん。使える理由を言ってちょうだい。 #loop: pushback #stretch
}
* [そうですね。すみません。 #tone: neutral #lvl: 1]
  アズーラ：つまり理由はなかったということ？がっかりね。 #explain: hold_your_point
  -> pushback_loop
* [私がそう言っているからです。 #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  アズーラ：それは理由ではないわ。もっとよく考えなさい。 #explain: hold_your_point
  -> pushback_loop
+ {band == 1} [みんな、わかるまで時間がいります。 #tone: neutral #lvl: 1 #ladder: hold_point #speak]
  -> accepted
+ {band <= 2} [わかります。でも、聞く人には考える時間が必要なんです。 #tone: warm #lvl: 2 #ladder: hold_point #speak]
  ~ rel_azula += 1
  -> accepted
+ {band >= 2} [速さが自信に見えるのは確かです。でも、いちばん大事な点を聞き逃したら、聞き手は賛成もできません。 #tone: warm #lvl: 3 #ladder: hold_point #speak]
  ~ rel_azula += 1
  -> accepted
+ {band >= 3} [おっしゃることはわかります。自信は大事です。ただ、どんなに強い主張も、聞き手がついてこられなければ届きません。それに、落ち着いた間も自信があるように見えるものです。 #tone: warm #lvl: 4 #ladder: hold_point #speak #vocab: 届く]
  ~ rel_azula += 1
  -> accepted

= accepted
アズーラ：…いいでしょう。間ね。やってみるわ。明日の10時、大ホールよ。来なかったら許さないから。 #note: speech=10時 #note: hall=大ホール
フィードバックの言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:azula_feedback
具体的にほめ、変えるとよい点をひとつ提案し、理由を言い、ていねいに意見を通しました。 #pattern: feedback #framework: praise_suggest_reason
-> DONE

=== a2_the_day ===
翌朝。電車に乗っています。
-> time_check

= time_check
アズーラのスピーチは何時からでしたか？ #recall: speech
* [11時]
  メモを見直しました。もっと早い時間です。 #explain: check_notes
  -> time_check
* [9時]
  メモを見直しました。もっと遅い時間です。 #explain: check_notes
  -> time_check
+ [10時 #correct]
  そうです、10時。5分前に着きました。
  -> after_speech

= after_speech
アズーラが話し始めました。要点のあとで、彼女は間を取ります。会場が静まり返り、それから大きな拍手。終わったあと、アズーラがあなたを見つけました。
アズーラ：間を取ったわ。2回。…うまくいった。調子に乗らないことね。
* {band <= 2} [よかったです、アズーラ。 #tone: warm #lvl: 1 #ladder: praise_specific #speak]
* {band <= 3} [すばらしいスピーチでした！間がすごく効いていました。 #tone: warm #lvl: 2 #ladder: praise_specific #speak]
  ~ rel_azula += 1
* {band >= 3} [本当にすばらしかったです。いちばん大事な点のあとの間が、とても力強かったです。 #tone: warm #lvl: 3 #ladder: praise_specific #speak]
  ~ rel_azula += 1
* {band == 4} [見事でした。要点のあとの間で、言葉がしっかり届いていました。会場全体が引き込まれていたのがわかりました。 #tone: warm #lvl: 4 #ladder: praise_specific #speak]
  ~ rel_azula += 1
-
{rel_azula >= 2: アズーラ：…ありがとう。本当に。あなたの助言は役に立ったわ。めったに言わないから、覚えておきなさい。|アズーラ：ふん。ありがとう。}
具体的な点をひとつほめたので、本心だと伝わりました。 #pattern: feedback #framework: praise_suggest_reason
-> DONE
