// Hanashishou 話匠 — Social Life / Catch-ups / Monday catch-up (Japanese version)
// Localised to Japan: Monday morning coffee; calls back to the Mt Takao hike, then a follow-up question loop.

VAR band = 2
VAR rel_aisyah = 0
VAR mem_hike_place = ""

=== mc1_how_was_it ===
月曜日の朝。会社の近くのカフェで並んでいると、だれかが肩をたたきました。友だちの美咲さんです。
{mem_hike_place != "":
  美咲：おはよう！{mem_hike_place}、おつかれさま！足、大丈夫？ #explain: callback_small_talk
- else:
  美咲：おはよう！久しぶり。週末、どうだった？ #explain: callback_small_talk
}
* {band <= 2} [楽しかったです。でも、疲れました。美咲さんは？ #tone: neutral #lvl: 1 #ladder: share_weekend #speak]
* {band <= 3} [すごく楽しかったです。でも、今日は足が痛いんです。美咲さんの週末はどうでしたか。 #tone: warm #lvl: 2 #ladder: share_weekend #speak]
  ~ rel_aisyah += 1
* {band >= 3} [すごくよかったよ！景色が最高だった。足はちょっと筋肉痛だけどね。美咲は？ #tone: warm #lvl: 3 #ladder: share_weekend #speak #vocab: 筋肉痛]
  ~ rel_aisyah += 1
* {band == 4} [最高だったよ。登りはさすがにきつかったけど、あの景色を見たら疲れも吹き飛んだ。美咲は？何か楽しいことあった？ #tone: warm #lvl: 4 #ladder: share_weekend #speak]
  ~ rel_aisyah += 1
* [ふつう。 #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  美咲：「ふつう」だけ？もうちょっと聞かせてよ！ #explain: one_word_answers
-
美咲：私はね、金沢でいとこの結婚式だったの。和菓子がいっぱい出て、食べすぎちゃった！ #note: wedding=金沢 #explain: ja_wagashi #vocab: いとこ
-> follow_loop

= follow_loop
{stopping:
- 美咲：まあ、そんな感じ… #loop: follow_up #stretch #explain: follow_up_questions
- 美咲：うん、それが私の週末。 #loop: follow_up #stretch
}
* [そうですか。 #tone: neutral #lvl: 1]
  美咲：…うん。あはは。 #explain: follow_up_questions
  -> follow_loop
* [結婚式は好きじゃないです。 #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  美咲：あ、そう…。まあ、料理はおいしかったよ。 #explain: follow_up_questions
  -> follow_loop
+ {band == 1} [いいですね！どんな和菓子を食べましたか。 #tone: warm #lvl: 1 #ladder: follow_up_q #speak]
  -> warm_up
+ {band <= 2} [楽しそうですね！大きい結婚式だったんですか。 #tone: warm #lvl: 2 #ladder: follow_up_q #speak]
  -> warm_up
+ {band >= 2} [いいなあ！どの和菓子がいちばんおいしかった？私、まだ大福しか食べたことないんだ。 #tone: warm #lvl: 3 #ladder: follow_up_q #speak]
  -> warm_up
+ {band >= 3} [最高の結婚式じゃない！で、優勝した和菓子はどれ？私、和菓子はまだ勉強中なんだよね。 #tone: warm #lvl: 4 #ladder: follow_up_q #speak]
  -> warm_up

= warm_up
~ rel_aisyah += 1
美咲：きんつば！絶対きんつば。あ、コーヒーできた。一緒に歩こう？
答えに一言足して、聞き返し、相手の話にもう一つ質問しました。こうすると雑談が続きます。 #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== mc2_photos ===
二人で会社まで歩きます。美咲さんはスマホで写真をさがしています。
-> wedding_check

= wedding_check
美咲：あれ、結婚式どこだって言ったっけ？今年三回も行ったから！ #recall: wedding
* [仙台]
  美咲：仙台じゃないよ。それは6月！ #explain: check_notes
  -> wedding_check
* [広島]
  美咲：広島？ううん… #explain: check_notes
  -> wedding_check
+ [金沢 #correct]
  美咲：そう、金沢！ちゃんと聞いてたね。
  -> next_time

= next_time
美咲：また近いうちに何かしようよ。何かアイデアある？
まず、言葉を並べて提案を作ってみましょう。 #game: sentence_builder:catchup_next_front
* {band <= 2} [来月、一緒に金沢へ行きませんか。 #tone: warm #lvl: 1 #ladder: next_plan #speak]
* {band <= 3} [来月、金沢に行きませんか。おいしい和菓子のお店を教えてください。 #tone: warm #lvl: 2 #ladder: next_plan #speak]
* {band >= 3} [来月、金沢に日帰りで行かない？美咲に和菓子ガイドをお願いしたいな。 #tone: warm #lvl: 3 #ladder: next_plan #speak #vocab: 日帰り]
* {band == 4} [来月あたり、金沢まで足を延ばさない？美咲なら最高の和菓子ガイドになりそうだし、新幹線の予約は私がするから。 #tone: warm #lvl: 4 #ladder: next_plan #speak #vocab: 足を延ばす]
* [たぶん。 #tone: neutral #lvl: 1]
  美咲：たぶん？予定、決めにくいなあ！ #explain: one_word_answers
-
{rel_aisyah >= 2: 美咲：いいね！リスト作っとく。じゃあ、またお昼にね！|美咲：うん、また連絡して。じゃあね！}
雑談を続けて、それを予定につなげました。答える、一言足す、聞き返す、です。 #pattern: small_talk #framework: answer_detail_askback
-> DONE
