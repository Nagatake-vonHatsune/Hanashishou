// Hanashishou 話匠 — Office / Working with colleagues / Feedback on the slides (Japanese version)
// Localised to Japan: giving a junior colleague (後輩) useful feedback on her slides: praise something real, suggest one change with a reason, and keep her confidence.

VAR band = 2
VAR rel_farah = 0
VAR mem_farah_from = ""

=== fb1_the_slides ===
新人の小川さんが、お客様との打ち合わせ用に初めて資料を作りました。見てほしいと頼まれます。データはいいのですが、スライドが14枚あって、どれも文字でいっぱいです。 #vocab: 資料
{mem_farah_from != "":
小川：初日はいろいろ助けていただいて、ありがとうございました。資料も見ていただけますか。
- else:
小川：あの、送る前に資料を見ていただけますか。
}
* {band <= 2} [いいですよ！データはとてもいいです。でも、文字が多いですね。 #tone: warm #lvl: 1 #ladder: give_feedback #speak]
* {band <= 3} [もちろん！データはすごくいいですね。スライドの文字を少し減らしてみたらどうですか。 #tone: warm #lvl: 2 #ladder: give_feedback #speak]
* {band >= 3} [もちろん。データはしっかりしていますね。お客様が数字に集中できるように、文字を絞ってみるといいと思います。 #tone: warm #lvl: 3 #ladder: give_feedback #speak #vocab: 絞る]
* {band == 4} [喜んで。分析は本当によくできていますね。あとは文字を絞れば、数字そのものが語ってくれると思いますよ。 #tone: warm #lvl: 4 #ladder: give_feedback #speak #vocab: 絞る]
* [文字が多すぎ。 #tone: blunt #lvl: 1]
  ~ rel_farah -= 1
  小川：あ…すみません。 #explain: feedback_sandwich
-
-> confidence_loop

= confidence_loop
{stopping:
- 小川：あの…だめですか。最初から作り直したほうがいいですか。 #loop: confidence #stretch #explain: feedback_sandwich
- 小川：やっぱり、まだまだですよね…。 #loop: confidence #stretch
}
* [うん、作り直して。 #tone: neutral #lvl: 1]
  小川さんは不安そうです。作り直す必要はありません。安心させましょう。 #explain: feedback_sandwich
  -> confidence_loop
* [うーん、どうかな。 #tone: neutral #lvl: 1]
  「どうかな」だと、もっと悪く聞こえます。小さな変更だと、はっきり言いましょう。 #explain: feedback_sandwich
  -> confidence_loop
+ {band == 1} [いいえ、いいですよ！1枚に一つのことだけ書いてください。 #tone: warm #lvl: 1 #ladder: reassure_junior #speak]
  -> reassured
+ {band <= 2} [ううん、全然！よくできていますよ。1枚に大事なことを一つだけにすればいいんです。 #tone: warm #lvl: 2 #ladder: reassure_junior #speak]
  -> reassured
+ {band >= 2} [全然そんなことないですよ。いちばん大変なところはもう終わっています。1枚に要点を一つにして、細かいことはメモに回すだけです。 #tone: warm #lvl: 3 #ladder: reassure_junior #speak #vocab: 要点]
  -> reassured
+ {band >= 3} [そんなことはまったくありません。大変な部分はもうできていますから。1枚につき要点を一つに絞って、詳細はノートに移すだけです。20分もあれば直せると思いますよ。 #tone: warm #lvl: 4 #ladder: reassure_junior #speak #vocab: 要点]
  -> reassured

= reassured
~ rel_farah += 1
小川：それならできそうです！お客様との打ち合わせは、木曜日の10時です。 #note: meeting=木曜日の10時
本当にいいところをほめ、変える点を一つ提案して、理由も伝えました。 #pattern: feedback #framework: praise_suggest_reason
-> DONE

=== fb2_the_new_version ===
1時間後、小川さんから新しい資料が届きます。8枚で、見出しがわかりやすく、数字が大きくなっています。
-> meeting_check

= meeting_check
小川：打ち合わせの前に、林課長にも見ていただく時間はありますか。いつでしたっけ。 #recall: meeting
* [火曜日の10時]
  それはもう過ぎています！メモを確認しましょう。 #explain: check_notes
  -> meeting_check
* [木曜日の2時]
  曜日は合っていますが、時間が違います。メモを確認しましょう。 #explain: check_notes
  -> meeting_check
+ [木曜日の10時 #correct]
  木曜日の10時。時間はじゅうぶんあります。
  -> praise

= praise
* {band <= 2} [とてもよくなりました！数字がわかりやすいです。 #tone: warm #lvl: 1 #ladder: praise_result #speak]
* {band <= 3} [すごくよくなりましたね！数字がぱっと目に入ります。 #tone: warm #lvl: 2 #ladder: praise_result #speak #vocab: 目に入る]
* {band >= 3} [ぐっとよくなりましたね。数字が目に入りやすいし、見出しだけで話の流れがわかります。 #tone: warm #lvl: 3 #ladder: praise_result #speak #vocab: 目に入る]
* {band == 4} [見違えるほどよくなりましたね。数字が一目で伝わりますし、見出しを追うだけでストーリーが理解できます。 #tone: warm #lvl: 4 #ladder: praise_result #speak]
-
小川：ありがとうございます！すごく緊張していました。
林課長に見せるよう勧めましょう。言葉を順番に並べてください。 #game: sentence_builder:show_lim_front
何がよくなったかを具体的にほめたので、小川さんは何を続ければいいかわかりました。 #pattern: feedback #framework: praise_suggest_reason
-> DONE
