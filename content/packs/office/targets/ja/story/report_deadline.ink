// Hanashishou 話匠 — Office / Working with colleagues / The figures by Thursday (Japanese version)
// Localised to a Japanese office: month-end closing in accounting, a 課長, polite requests between colleagues.

VAR band = 2
VAR rel_priya = 0

=== o1_the_request ===
木曜日の会議の前に、経理の佐々木さんから第3四半期の売上データをもらう必要があります。メッセージを送る前に、考えてみましょう。 #predict: office_tone #vocab: 会議 #vocab: 売上
* [ていねいで具体的に。何を、なぜ、いつまでに。 #correct]
* [時間を取らせないように、とても短く。]
* [何度も謝りながら、長く。]
-
佐々木：お疲れさまです！すみません、今日は月末の締めでバタバタしていて…。どうしました？ #explain: month_end #vocab: 月末 #vocab: お疲れさま
* {band <= 2} [資料を送ってください。 #tone: neutral #lvl: 1 #ladder: ask_file #speak #vocab: 資料]
  佐々木：えっと、どの資料ですか？今日はたくさんあって…。
  木曜日の会議で使う、第3四半期の売上データだと説明しました。
* {band <= 3} [お手すきのときに、資料を送っていただけますか。 #tone: warm #lvl: 2 #ladder: ask_file #speak #vocab: 資料]
  ~ rel_priya += 1
  佐々木：はい。第3四半期の売上データですよね？ #explain: ja_yone
* {band >= 3} [木曜日の会議の前に、資料を送っていただけないでしょうか。事前に目を通しておきたいので。 #tone: warm #lvl: 3 #ladder: ask_file #speak #vocab: 目を通す]
  ~ rel_priya += 1
  佐々木：はい。第3四半期の売上データですよね？ #explain: ja_yone
* {band == 4} [お忙しいところ恐れ入りますが、木曜日までに資料をお送りいただけますでしょうか。会議の前に気になる点を確認しておきたいと思いまして。 #tone: warm #lvl: 4 #ladder: ask_file #speak]
  ~ rel_priya += 1
  佐々木：はい、それがいいですね。第3四半期の売上データですよね？ #explain: ja_yone
* [今すぐ資料が必要です。 #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  佐々木：今すぐですか？今、締めの最中なんですけど…。どの資料ですか？
  木曜日の会議で使う、第3四半期の売上データだと説明しました。
-
佐々木：わかりました、第3四半期の売上データですね。水曜日の15時までにお送りします。確認して折り返しますね。 #note: file=第3四半期の売上データ #note: deadline=水曜日の15時 #explain: ja_orikaeshi #vocab: 折り返し
何が必要か、なぜか、いつまでかを、はっきりお願いできました。 #pattern: request #framework: request_reason_deadline
-> DONE

=== o2_not_ready ===
水曜日の16時。まだデータが届きません。佐々木さんにメッセージを送りました。
佐々木：本当にすみません、数字がまだ確定していなくて。今、上司が確認しているところです。 #vocab: 確定 #vocab: 上司
-> draft_loop

= draft_loop
{stopping:
- 佐々木：先に下書きをお送りすることはできますが、数字が変わるかもしれません。どうしましょう？ #loop: draft #stretch #vocab: 下書き
- 佐々木：下書きがいいですか？それとも、最終版を待ちますか？ #loop: draft #stretch #vocab: 最終版
- 佐々木：すみません、何をお送りすればいいか決めていただけると助かるんですが…。 #loop: draft #stretch #explain: ja_open_ending
}
* [何でもいいです。 #tone: neutral #lvl: 1]
  佐々木：何でも、ですか…。でも、会議は明日ですよね？ #explain: vague_office
  -> draft_loop
* [15時って言いましたよね。 #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  佐々木：はい、わかっています。できるだけ急いでいるんですが…。
  -> draft_loop
* [わかりません。 #tone: neutral #lvl: 1]
  佐々木：うーん。じゃあ、上司の確認を待ちましょうか…。
  -> draft_loop
+ {band == 1} [はい。下書きを送ってください。 #tone: neutral #lvl: 1 #ladder: accept_draft #speak]
  -> agreed
+ {band <= 2} [大丈夫です。今日は下書きを、あとで最終版を送ってもらえますか。 #tone: warm #lvl: 2 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed
+ {band >= 2} [大丈夫です。今日は下書きを送っていただいて、最終版は数字が確定してからお願いできますか。 #tone: warm #lvl: 3 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed
+ {band >= 3} [それで大丈夫です。今日下書きをいただければ先に進めておきますので、確定した数字はご準備ができ次第お送りください。 #tone: warm #lvl: 4 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed

= agreed
佐々木：わかりました、下書きを今お送りします。最終版は、会議の前の木曜日の10時までにお送りしますね。 #note: final=木曜日の10時
お願いの言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:office_draft
遅れを、お互いにとって都合のいい計画に変えられました。 #vocab: 遅れ #vocab: 都合 #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== o3_before_the_meeting ===
木曜日の朝。林課長があなたの席に来ました。
林課長：おはよう。佐々木さんの第3四半期のデータ、もう届いた？ #explain: ja_boss_casual
-> final_check

= final_check
林課長：最終版は何時に届くって言ってた？ #recall: final
* [水曜日の15時]
  林課長：うーん、それは遅れる前の予定だよね。 #explain: check_notes #vocab: 予定
  -> final_check
* [木曜日の15時]
  林課長：15時？会議は11時からだよ。本当に？ #explain: check_notes
  -> final_check
+ [木曜日の10時 #correct]
  林課長：よかった、会議には間に合うね。 #vocab: 間に合う
  -> thanks

= thanks
9時50分、最終版のデータが届きました。佐々木さんに返信します。
* {band <= 2} [資料、ありがとうございます。 #tone: neutral #lvl: 1 #ladder: thank_colleague #speak]
  佐々木：いえいえ！
* {band <= 3} [早速送っていただいて、ありがとうございます。 #tone: warm #lvl: 2 #ladder: thank_colleague #speak #vocab: 早速]
  ~ rel_priya += 1
  佐々木：とんでもないです！会議、がんばってください。
* {band >= 3} [会議に間に合うように送っていただいて、本当にありがとうございました。おかげで助かりました。 #tone: warm #lvl: 3 #ladder: thank_colleague #speak]
  ~ rel_priya += 1
  佐々木：お役に立ててよかったです！会議、がんばってください。
* {band == 4} [月末のお忙しい時期に、会議前に最終版を送っていただき、本当にありがとうございました。大変助かりました。 #tone: warm #lvl: 4 #ladder: thank_colleague #speak]
  ~ rel_priya += 1
  佐々木：わかっていただけてうれしいです。会議、がんばってくださいね！
* [多大なるご協力を賜り、誠にありがとうございました。 #tone: formal #lvl: 2]
  佐々木：ええっ、そんなにかしこまらなくても！どういたしまして。 #explain: too_formal #vocab: 協力
* [はい。 #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  佐々木：…はい。
-
会議の前に、今週の言葉をいくつか確かめましょう。 #game: vocab_quiz:office_words
{rel_priya >= 2: 佐々木：そういえば、お昼一緒にどうですか？下に新しい定食屋さんができたんですよ。|佐々木：では、会議がんばってください！}
具体的に何に感謝しているか、そしてそれがどう役に立ったかを伝えました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
