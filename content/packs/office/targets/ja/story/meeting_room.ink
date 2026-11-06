// Hanashishou 話匠 — Office / Meetings / Someone's in my room (Japanese version, Starter)
// Your meeting room is still busy: say you booked it, agree to a few more minutes with one condition, then accept thanks.

VAR band = 2
VAR rel_daniel = 0

=== mr1_the_room ===
お客様との電話会議のために、2時から会議室3を予約しました。今は2時5分。会議室3はまだ「使用中」で、中村さんたちが話しています。ノックしました。 #vocab: 使用中 #vocab: 会議室
中村：あ、会議室、使う？
* {band <= 2} [はい、すみません。2時から予約しています。 #tone: warm #lvl: 1 #ladder: say_booked #speak]
* {band <= 3} [すみません、2時からこの会議室を予約しているんですが、もうすぐ終わりますか。 #tone: warm #lvl: 2 #ladder: say_booked #speak]
* {band >= 3} [お話し中すみません。2時からこちらを予約しているんですが、そろそろ終わりそうですか。 #tone: warm #lvl: 3 #ladder: say_booked #speak]
* {band == 4} [お話し中、失礼いたします。2時からこちらの会議室を予約しておりまして、そろそろお使い終わりになりますでしょうか。 #tone: warm #lvl: 4 #ladder: say_booked #speak #vocab: 会議室]
* [わたしの部屋です。出てください。 #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  中村：え…あ、うん…。 #explain: ask_for_your_room
-
-> minutes_loop

= minutes_loop
{stopping:
- 中村：ごめん！あと5分だけ延長してもいい？もうすぐ終わるから。 #loop: five_more #stretch #note: extra=あと5分 #explain: yes_with_a_time #vocab: 延長
- 中村：5分、大丈夫かな？ #loop: five_more #stretch
}
* [だめです。 #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  中村：5分もだめ？本当にもうすぐなんだけど…。
  -> minutes_loop
* [うーん…。 #tone: neutral #lvl: 1]
  中村：それって、いいってこと？
  -> minutes_loop
+ {band == 1} [はい、5分ですね。電話は2時15分です。 #tone: warm #lvl: 1 #ladder: agree_time #speak]
  -> deal
+ {band <= 2} [5分なら大丈夫です。電話会議が2時15分からなんです。 #tone: warm #lvl: 2 #ladder: agree_time #speak]
  -> deal
+ {band >= 2} [どうぞ、5分なら大丈夫です。ただ、2時15分からお客様と電話なので、それまでに準備したいんです。 #tone: warm #lvl: 3 #ladder: agree_time #speak]
  -> deal
+ {band >= 3} [5分くらいでしたら、どうぞ。ただ、お客様から2時15分にお電話をいただくので、少し準備の時間をいただけると助かります。 #tone: warm #lvl: 4 #ladder: agree_time #speak]
  -> deal

= deal
~ rel_daniel += 1
中村：了解！ありがとう！
「いいですよ」と言って、条件を一つ（会議室が必要な時間）はっきり伝えました。 #pattern: negotiation #framework: yes_with_condition
-> DONE

=== mr2_the_thanks ===
2時10分、中村さんたちが出ていきました。準備の時間は5分あります。
-> extra_check

= extra_check
中村さんは、あと何分と言いましたか。 #recall: extra
* [あと2分]
  もっと長かったです。メモを確認しましょう。 #explain: check_notes
  -> extra_check
* [あと10分]
  もっと短かったです。メモを確認しましょう。 #explain: check_notes
  -> extra_check
+ [あと5分 #correct]
  -> thanks

= thanks
中村さんが水筒を取りに戻ってきました。
中村：さっきはごめんね！待ってくれてありがとう。
* {band <= 2} [いいえ、大丈夫です。ありがとうございました。 #tone: warm #lvl: 1 #ladder: accept_thanks #speak]
* {band <= 3} [いえいえ、早く終わってくれて、ありがとうございます。 #tone: warm #lvl: 2 #ladder: accept_thanks #speak]
* {band >= 3} [いえいえ、こちらこそ。すぐに切り上げてもらって助かりました。 #tone: warm #lvl: 3 #ladder: accept_thanks #speak]
* {band == 4} [とんでもないです。すぐに切り上げていただいたおかげで、準備の時間が取れました。 #tone: warm #lvl: 4 #ladder: accept_thanks #speak]
* [次は時間を守ってください。 #tone: blunt #lvl: 1]
  中村：うっ…。はい、そうだね。
-
中村：電話、がんばってね！
電話の前に、会議の言葉を確認しましょう。 #game: vocab_quiz:meeting_room_words
お礼を気持ちよく受けて、同僚といい関係をたもちました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
