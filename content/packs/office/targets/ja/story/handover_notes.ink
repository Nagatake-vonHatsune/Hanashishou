// Hanashishou 話匠 — Office / Working with colleagues / The handover (Japanese version)
// Localised to Japan: covering a colleague's clients during her leave. Confirm the one priority, find out who to ask, then handle a client without promising what you don't know.

VAR band = 2
VAR rel_farah = 0

=== hn1_the_list ===
小川さんは明日から2週間の休暇です。そのあいだ、あなたが小川さんのお客様を担当します。小川さんが長いメモを渡してくれました。 #vocab: 担当
小川：えっと、いちばん大事なのは、田中商事さんの請求書です。木曜日までに必ず送ってください。ほかは、わたしが戻ってからで大丈夫です。 #note: invoice_due=木曜日
* {band <= 2} [わかりました。請求書が先ですね。木曜日までですね。 #tone: neutral #lvl: 1 #ladder: confirm_priority #speak]
* {band <= 3} [わかりました。請求書がいちばん大事なんですね。木曜日までに送ればいいですか。 #tone: warm #lvl: 2 #ladder: confirm_priority #speak]
* {band >= 3} [了解です。田中商事さんの請求書が最優先で、木曜日までに送る、ということですね。 #tone: warm #lvl: 3 #ladder: confirm_priority #speak #vocab: 最優先]
* {band == 4} [念のため確認させてください。田中商事様の請求書を最優先とし、木曜日までに送付、そのほかは小川さんが戻られてからで差し支えないでしょうか。 #tone: warm #lvl: 4 #ladder: confirm_priority #speak #vocab: 最優先]
* [はい。ほかには？ #tone: blunt #lvl: 1]
  ~ rel_farah -= 1
  小川：えっと…はい。日付をくり返してもらえると、安心なんですけど。 #explain: handover_questions
-
-> backup_loop

= backup_loop
{stopping:
- 小川：行く前に、何か質問はありますか。休暇中は連絡がつかないので、今のうちに聞いてください。 #loop: backup #stretch #explain: handover_questions
- 小川：本当に何もないですか。2週間って長いですよ。 #loop: backup #stretch
}
* [いいえ、大丈夫です。 #tone: neutral #lvl: 1]
  小川：本当ですか。メモにないことをお客様に聞かれたら、どうしますか。
  -> backup_loop
* [小川さんに電話します。 #tone: neutral #lvl: 1]
  小川：北海道の山の中なので、電話がつながらないんです！ほかにだれに聞けますか。
  -> backup_loop
+ {band == 1} [問題があったら、だれに聞けばいいですか。 #tone: warm #lvl: 1 #ladder: ask_backup #speak]
  -> answered
+ {band <= 2} [請求書のことで問題があったら、だれに聞いたらいいですか。 #tone: warm #lvl: 2 #ladder: ask_backup #speak]
  -> answered
+ {band >= 2} [お休みのあいだに請求書のことで何かあったら、どなたに相談すればいいでしょうか。 #tone: warm #lvl: 3 #ladder: ask_backup #speak #vocab: 相談]
  -> answered
+ {band >= 3} [ご不在のあいだに請求書の件で何か起きた場合、どなたにご相談するのがよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: ask_backup #speak #vocab: 相談]
  -> answered

= answered
~ rel_farah += 1
小川：いい質問ですね。経理の中村さんに聞いてください。田中商事さんのことをよく知っています。 #note: backup=経理の中村さん
いちばん大事なことを確認して、だれに聞けばいいかもわかりました。これで小川さんも安心して休めます。 #pattern: clarification #framework: summarise_and_check
-> DONE

=== hn2_the_call ===
木曜日の朝。電話が鳴りました。田中商事の和田さんからです。
和田：もしもし、田中商事の和田です。今日、請求書が届くと小川さんから聞いています。10%の割引を入れていただけますか。小川さんに約束していただいたんです。 #explain: dont_promise_unknown
-> backup_check

= backup_check
小川さんのメモに割引のことは書いてありません。だれに確認しますか。 #recall: backup
* [林課長]
  小川さんは別の人の名前を言っていました。メモを確認しましょう。 #explain: check_notes
  -> backup_check
* [営業の佐々木さん]
  佐々木さんではありません。メモを確認しましょう。 #explain: check_notes
  -> backup_check
+ [経理の中村さん #correct]
  -> promise

= promise
* {band <= 2} [すみません、わかりません。中村さんに聞いて、電話します。 #tone: warm #lvl: 1 #ladder: promise_callback #speak]
* {band <= 3} [割引のことは、ちょっとわからないんです。中村さんに確認して、今日中にお電話します。 #tone: warm #lvl: 2 #ladder: promise_callback #speak]
* {band >= 3} [申し訳ないのですが、割引についてはメモがないんです。経理の中村に確認して、3時までに折り返しお電話します。 #tone: warm #lvl: 3 #ladder: promise_callback #speak #vocab: 折り返し]
* {band == 4} [ご連絡ありがとうございます。あいにく小川のメモに割引の記載がございませんので、経理の中村に確認のうえ、請求書の送付前、3時までに折り返しお電話いたします。 #tone: warm #lvl: 4 #ladder: promise_callback #speak #vocab: 折り返し]
* [いいえ。小川さんから聞いていません。 #tone: blunt #lvl: 1]
  和田：え…そうですか。それは困りましたね。 #explain: dont_promise_unknown
-
和田：では、3時までにお電話をお願いします。よろしくお願いします。
中村さんに短いメッセージを送りましょう。言葉を順番に並べてください。 #game: sentence_builder:handover_daniel_front
知らないことは約束しませんでした。だれに確認するか、いつ電話するかを伝えました。 #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
