// Hanashishou 話匠 — Social Life / Social Life / Karaoke night (Japanese version; a cheerful singer)
// Book a karaoke room for two, then say no to singing solo, with a counter-offer.

VAR band = 2
VAR rel_miku = 0

=== ka1_the_booking ===
金曜日の夜。会社のイベントで毎回歌う同僚のミウに連れられて、チームでカラオケ店に来ました。受付にいます。店員は最初に何を聞くと思いますか。 #predict: karaoke_first
* [何人で、何時間か #correct]
* [何の歌を歌うか]
* [何歳か]
-
店員：いらっしゃいませ！何名様で、何時間のご利用ですか。 #explain: karaoke_booking
* {band <= 2} [二人です。二時間お願いします。 #tone: neutral #lvl: 1 #ladder: book_room #speak]
* {band <= 3} [二人で二時間お願いします。小さい部屋はありますか。 #tone: warm #lvl: 2 #ladder: book_room #speak]
* {band >= 3} [二人で、二時間お願いできますか。部屋は小さめでかまいません。 #tone: warm #lvl: 3 #ladder: book_room #speak #vocab: 小さめ]
* {band == 4} [二名で二時間、空いているお部屋はありますか。狭いお部屋で十分です。 #tone: warm #lvl: 4 #ladder: book_room #speak]
* [部屋。二人。 #tone: blunt #lvl: 1]
  店員：…お二人様ですね。 #explain: karaoke_booking
-
店員：7号室、2階です。ソフトドリンクは21時まで飲み放題です。 #note: room=7号室 #note: drinks=21時
ミウ：7号室！もう50曲リスト作ってあるんだ。50曲だよ！
-> drinks_loop

= drinks_loop
{stopping:
- ミウ：飲み物のこと、聞いてくれる？のどのために、温かいのがほしいの。 #loop: drinks #stretch
- ミウ：ねえ、温かい飲み物…お願い！ #loop: drinks #stretch
}
* [飲み物？ #tone: neutral #lvl: 1]
  店員：お飲み物ですか。どちらにしますか。 #explain: karaoke_booking
  -> drinks_loop
* [この人、飲み物です。 #tone: neutral #lvl: 1]
  店員：はい、どのお飲み物でしょうか。 #explain: karaoke_booking
  -> drinks_loop
+ {band == 1} [温かいお茶はありますか。 #tone: warm #lvl: 1 #ladder: ask_drink #speak]
  -> booked
+ {band <= 2} [すみません、温かい飲み物はありますか。お茶とか。 #tone: warm #lvl: 2 #ladder: ask_drink #speak]
  -> booked
+ {band >= 2} [すみません、もう一つ。温かい飲み物はありますか。同僚がのどのために温かいものを飲みたいそうで。 #tone: warm #lvl: 3 #ladder: ask_drink #speak]
  -> booked
+ {band >= 3} [すみません、もう一点だけ。飲み放題に温かいものも含まれていますか。連れが大事な曲のためにのどを温めておきたいそうで。 #tone: warm #lvl: 4 #ladder: ask_drink #speak #vocab: 含まれる]
  -> booked

= booked
~ rel_miku += 1
店員：はい、温かい緑茶とココアがございます。ごゆっくりどうぞ！
ほしいものを言い、詳しいことを足して、一つはっきり質問しました。 #pattern: request #framework: order_item_detail
-> DONE

=== ka2_your_turn ===
飲み物を取りに行きました。さて、部屋は何号室でしたか。
-> room_check

= room_check
あなたたちの部屋は何号室ですか。 #recall: room
* [5号室]
  ドアを開けると、知らない人たちがバラードを歌いながらこちらを見ました。メモを見ましょう！ #explain: check_notes
  -> room_check
* [9号室]
  そこは誕生日パーティーでした。部屋が違います。メモを見ましょう！ #explain: check_notes
  -> room_check
+ [7号室 #correct]
  7号室。ミウはもう3曲目の途中です。もちろん、人気のミクの新曲。サビはみんな知っています。
  -> mic_loop

= mic_loop
{stopping:
- ミウ：次はあなたの番！はい、マイク。何か歌って！ #loop: mic #stretch #explain: shy_singer
- ミウ：ねえ、一曲だけ！ #loop: mic #stretch
- ミウ：お願い！聞いてるの、私だけだよ！ #loop: mic #stretch
}
* [いやです。 #tone: blunt #lvl: 1]
  ~ rel_miku -= 1
  ミウ：あ…そっか。 #explain: shy_singer
  -> mic_loop
* [あとで… #tone: neutral #lvl: 1]
  ミウ：「あとで」は「今」だよ！ #explain: shy_singer
  -> mic_loop
+ {band == 1} [恥ずかしいです。一緒に歌いませんか。 #tone: warm #lvl: 1 #ladder: duet_offer #speak]
  -> duet
+ {band <= 2} [ちょっと恥ずかしいんです。デュエットしませんか。 #tone: warm #lvl: 2 #ladder: duet_offer #speak]
  -> duet
+ {band >= 2} [一人で歌うのは緊張するけど、ミウとデュエットならぜひ歌いたいな。 #tone: warm #lvl: 3 #ladder: duet_offer #speak #vocab: デュエット]
  -> duet
+ {band >= 3} [ソロはさすがに緊張しちゃうけど、デュエットなら喜んで。高いパートはミウにお任せするね！ #tone: warm #lvl: 4 #ladder: duet_offer #speak #vocab: お任せする]
  -> duet

= duet
~ rel_miku += 1
ミウ：デュエット！やった！ぴったりの曲があるよ。
準備ができたと伝えましょう。言葉を並べてください。 #game: sentence_builder:karaoke_duet_front
{rel_miku >= 2: ミウ：上手だったよ！ほら、一緒に歌うと怖くないでしょ。|ミウ：楽しかった！次はソロね！}
一人で歌うのは断り、理由を言って、自分にできることを提案しました。 #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
