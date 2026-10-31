// Hanashishou 話匠 — Health / Staying well / The physio session (Japanese version)
// Localised to Japan: rehabilitation at an orthopaedic clinic (整形外科のリハビリ). Describe back pain clearly, then check the exercise instructions.

VAR band = 2
VAR rel_physio = 0

=== ps1_the_pain ===
3週間前から、長い時間デスクワークをしたあとに腰が痛みます。夕方がいちばんひどいです。整形外科の先生にリハビリを勧められました。 #vocab: 腰
理学療法士：こんにちは。では、痛みについて教えてください。
* {band <= 2} [腰が痛いです。3週間です。夕方が痛いです。 #tone: neutral #lvl: 1 #ladder: describe_pain #speak]
* {band <= 3} [3週間前から腰が痛くて、仕事のあとの夕方になると、ひどくなるんです。 #tone: warm #lvl: 2 #ladder: describe_pain #speak]
* {band >= 3} [3週間ほど前から、腰に鈍い痛みがあります。一日中デスクに座ったあとの夕方が、いちばんつらいです。 #tone: warm #lvl: 3 #ladder: describe_pain #speak #vocab: 鈍い]
* {band == 4} [ここ3週間ほど、腰全体に鈍い痛みが続いておりまして。一日の中で少しずつ強くなり、長時間デスクワークをした夕方にピークになります。 #tone: warm #lvl: 4 #ladder: describe_pain #speak #vocab: 鈍い]
* [腰。 #tone: blunt #lvl: 1]
  理学療法士：腰のどのあたりですか。いつからですか。 #explain: describe_pain_well
-
-> scale_loop

= scale_loop
{stopping:
- 理学療法士：0から10で言うと、どのくらいの痛みですか。0は痛みなし、10は想像できる最悪の痛みです。 #loop: scale #stretch #explain: pain_scale
- 理学療法士：数字だけで大丈夫ですよ。何かすると楽になりますか。 #loop: scale #stretch
}
* [すごく痛いです。 #tone: neutral #lvl: 1]
  理学療法士：「すごく」だと、4かもしれないし、9かもしれません。数字があると助かります。 #explain: pain_scale
  -> scale_loop
* [わかりません。 #tone: neutral #lvl: 1]
  理学療法士：だいたいで大丈夫です。2に近いですか、8に近いですか。 #explain: pain_scale
  -> scale_loop
+ {band == 1} [5ぐらいです。歩くと楽になります。 #tone: warm #lvl: 1 #ladder: rate_pain #speak]
  -> examined
+ {band <= 2} [夕方は5ぐらいです。歩き回ると楽になります。 #tone: warm #lvl: 2 #ladder: rate_pain #speak]
  -> examined
+ {band >= 2} [夕方で5ぐらい、朝は2ぐらいです。歩くと少し和らぐ気がします。 #tone: warm #lvl: 3 #ladder: rate_pain #speak #vocab: 和らぐ]
  -> examined
+ {band >= 3} [夕方には5ほど、朝一番は2程度です。立ち上がって歩くと、多少和らぐように感じます。 #tone: warm #lvl: 4 #ladder: rate_pain #speak #vocab: 和らぐ]
  -> examined

= examined
~ rel_physio += 1
理学療法士：ありがとうございます。とても参考になります。座りすぎによる筋肉の緊張ですね。このストレッチを1日2回、10回ずつやってください。 #note: reps=1日2回、10回ずつ
どこが、いつから、いつひどくなるかを言い、数字でも伝えました。 #pattern: description #framework: symptom_since_detail
-> DONE

=== ps2_the_exercises ===
理学療法士：帰る前に、何か質問はありますか。
-> reps_check

= reps_check
ストレッチはどのくらいしますか。 #recall: reps
* [1日1回、10回ずつ]
  1回ではなく2回です。メモを確認しましょう。 #explain: check_notes
  -> reps_check
* [1日2回、20回ずつ]
  多すぎます。メモを確認しましょう。 #explain: check_notes
  -> reps_check
+ [1日2回、10回ずつ #correct]
  -> check_how

= check_how
* {band <= 2} [やるとき、痛くてもいいですか。 #tone: warm #lvl: 1 #ladder: check_exercise #speak]
* {band <= 3} [確認ですが、1日2回、10回ずつですね。少し痛くても大丈夫ですか。 #tone: warm #lvl: 2 #ladder: check_exercise #speak]
* {band >= 3} [1日2回、10回ずつですね。伸びている感じがすればいいのか、痛くなったらやめたほうがいいのか、教えていただけますか。 #tone: warm #lvl: 3 #ladder: check_exercise #speak]
* {band == 4} [1日2回、10回ずつ、承知しました。軽く伸びる感覚があれば適切なのか、痛みが出た場合は中止すべきなのか、伺ってもよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: check_exercise #speak]
-
理学療法士：軽く伸びるくらいがちょうどいいです。鋭い痛みが出たら、やめて連絡してください。それから、仕事中は1時間ごとに立ち上がってくださいね！
次の予約をお願いしましょう。言葉を順番に並べてください。 #game: sentence_builder:physio_return_front
指示をくり返して確認し、大事な質問を一つしました。 #pattern: clarification #framework: summarise_and_check
-> DONE
