// Hanashishou 話匠 — Office / Meetings / Too early to launch (Japanese version)
// Localised to a Japanese office: disagree with the 課長 in a meeting, with a plan; then summarise for a colleague.

VAR band = 2
VAR rel_lim = 0

=== m1_the_proposal ===
月曜日の定例会議。林課長は、新しいアプリのリリースを2週間早めて3月1日にしたいと考えています。会長のアズーラが、創立記念日に発表したいそうです。でも、テストはまだ半分しか終わっていません。どう反対するのがいいでしょう？ #predict: disagree_style #vocab: リリース
* [目的には賛成して、懸念を伝え、別の案を出す。 #correct]
* [黙っていて、あとで文句を言う。]
* [「無理です」と言う。]
-
林課長：というわけで、リリースを3月1日に前倒ししたいと思う。何か懸念はある？ #vocab: 前倒し
* {band <= 2} [早すぎると思います。テストがまだ終わっていません。 #tone: neutral #lvl: 1 #ladder: raise_concern #speak]
* {band <= 3} [お気持ちはわかりますが、3月1日は早すぎると思います。テストがまだ終わっていないんです。 #tone: warm #lvl: 2 #ladder: raise_concern #speak]
  ~ rel_lim += 1
* {band >= 3} [早めるメリットはよくわかるのですが、テストが気になります。まだ半分しか終わっていないので。 #tone: warm #lvl: 3 #ladder: raise_concern #speak #vocab: 半分]
  ~ rel_lim += 1
* {band == 4} [早くリリースすれば売上につながるというのは、おっしゃるとおりだと思います。ただ、懸念はテストです。まだ半分しか終わっておらず、リリース後に不具合が出ると、かえってコストがかかるかと。 #tone: warm #lvl: 4 #ladder: raise_concern #speak #vocab: 懸念]
  ~ rel_lim += 1
* [無理です。 #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  林課長：無理？うーん、どうして？ #explain: too_direct_meeting
-
-> plan_loop

= plan_loop
{stopping:
- 林課長：じゃあ、どうしたらいいと思う？ #loop: plan #stretch
- 林課長：営業のためにも、早く出したいんだよ。何か案はある？ #loop: plan #stretch
- 林課長：実際にできる案を出してくれるかな。 #loop: plan #stretch
}
* [待ちましょう。 #tone: neutral #lvl: 1]
  林課長：いつまで？営業は3月に何か必要なんだ。 #explain: vague_meeting
  -> plan_loop
* [何でもいいです。 #tone: neutral #lvl: 1]
  林課長：じゃあ、どうして懸念を出したの？ #explain: vague_meeting
  -> plan_loop
+ {band == 1} [3月1日は社員だけで使います。お客様は3月15日です。 #tone: neutral #lvl: 1 #ladder: propose_plan #speak]
  -> agreed
+ {band <= 2} [3月1日に社員だけで先に使って、お客様には15日に出すのはどうですか。テストのあとで。 #tone: warm #lvl: 2 #ladder: propose_plan #speak]
  ~ rel_lim += 1
  -> agreed
+ {band >= 2} [3月1日に社内向けに先行リリースして、一般公開は3月15日にするのはいかがでしょうか。 #tone: warm #lvl: 3 #ladder: propose_plan #speak #vocab: 先行リリース]
  ~ rel_lim += 1
  -> agreed
+ {band >= 3} [ひとつの案ですが、3月1日に社内向けに先行リリースして早めにフィードバックを集め、テストが終わってから3月15日に一般公開する、というのはいかがでしょうか。 #tone: warm #lvl: 4 #ladder: propose_plan #speak #vocab: 先行リリース]
  ~ rel_lim += 1
  -> agreed

= agreed
林課長：いいね。社内は3月1日、一般公開は3月15日。佐々木さん、マーケティングに伝えておいて。 #note: staff=3月1日 #note: public=3月15日
ていねいな反対の言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:meeting_proposal
目的に賛成し、懸念を説明し、別の方法を提案しました。 #pattern: negotiation #framework: acknowledge_reason_alternative
-> DONE

=== m2_summary ===
会議のあと、佐々木さんからメッセージが届きました。
佐々木：すみません、途中で抜けてしまって。結局どうなりました？
-> date_check

= date_check
まず確認です。一般公開はいつでしたか？ #recall: public
* [3月1日]
  メモを見直しました。3月1日は社内向けです。 #explain: check_notes
  -> date_check
* [3月5日]
  メモを見直しました。違います。 #explain: check_notes
  -> date_check
+ [3月15日 #correct]
  そうです。一般公開は3月15日です。
  -> reply

= reply
* {band <= 2} [社内は3月1日です。一般公開は3月15日です。 #tone: neutral #lvl: 1 #ladder: summarise_actions #speak]
* {band <= 3} [社内向けは3月1日、一般公開は3月15日に決まりました。 #tone: warm #lvl: 2 #ladder: summarise_actions #speak]
* {band >= 3} [簡単にまとめると、3月1日に社内で先行リリース、3月15日に一般公開です。林課長から、マーケティングへの連絡をお願いしたいとのことでした。 #tone: warm #lvl: 3 #ladder: summarise_actions #speak]
* {band == 4} [結論から申しますと、3月1日に社内向けの先行リリース、テスト完了後の3月15日に一般公開となりました。佐々木さんには、マーケティングへの共有をお願いしたいとのことです。 #tone: warm #lvl: 4 #ladder: summarise_actions #speak #vocab: 共有]
-
佐々木：助かります！すぐマーケティングに伝えますね。
最後に、会議で使う言葉を確かめましょう。 #game: vocab_quiz:meeting_words
日付と、誰が何をするかを、短くはっきりまとめました。 #pattern: clarification #framework: summarise_and_check
-> DONE
