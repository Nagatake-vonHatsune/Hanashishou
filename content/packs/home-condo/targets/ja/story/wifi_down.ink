// Hanashishou 話匠 — Home and Condo / Living in a condo / The internet is down (Japanese version, Core)
// Localised to Japan: a fibre line (光回線) fault. Report it with the details support needs, say what you already tried, then book a visit with one condition.

VAR band = 2
VAR rel_support = 0

=== wd1_the_problem ===
在宅で仕事をしていますが、今朝8時からインターネットがつながりません。ルーターのランプが赤く点滅しています。マイネットのサポートに電話しました。 #vocab: ルーター #vocab: 点滅
サポート：お電話ありがとうございます。マイネットサポートでございます。
* {band <= 2} [すみません。インターネットがつながりません。今朝からです。 #tone: neutral #lvl: 1 #ladder: report_fault #speak]
* {band <= 3} [すみません、家のインターネットが使えないんです。今朝から止まっています。 #tone: warm #lvl: 2 #ladder: report_fault #speak]
* {band >= 3} [今朝から自宅のインターネットがつながらなくて、ルーターのランプが赤く点滅しているんです。 #tone: warm #lvl: 3 #ladder: report_fault #speak #vocab: 点滅]
* {band == 4} [今朝8時ごろから自宅の回線がつながらない状態でして、ルーターのランプが赤く点滅し続けております。 #tone: warm #lvl: 4 #ladder: report_fault #speak #vocab: 回線]
* [ネットが壊れました。直してください。 #tone: blunt #lvl: 1]
  ~ rel_support -= 1
  サポート：かしこまりました。まず、いくつか状況を教えていただけますか。 #explain: describe_tech_problem
-
-> restart_loop

= restart_loop
{stopping:
- サポート：ご不便をおかけしております。ルーターの再起動はお試しいただけましたか。 #loop: restart #stretch #explain: say_what_you_tried
- サポート：再起動のあと、何か変わりましたか。 #loop: restart #stretch
}
* [はい。 #tone: neutral #lvl: 1]
  サポート：ありがとうございます。再起動したあと、ランプはどうなりましたか。
  -> restart_loop
* [もちろんやりました！ #tone: blunt #lvl: 1]
  ~ rel_support -= 1
  サポート：申し訳ございません、みなさまにうかがっておりまして。再起動のあとはいかがでしたか。
  -> restart_loop
+ {band == 1} [はい。電源を切って、つけました。まだ赤です。 #tone: warm #lvl: 1 #ladder: already_tried #speak]
  -> found
+ {band <= 2} [はい、電源を切って、2回つけ直しました。でも、ランプはまだ赤いです。 #tone: warm #lvl: 2 #ladder: already_tried #speak]
  -> found
+ {band >= 2} [はい、コンセントを1分抜いてから、2回再起動しましたが、ランプは赤いままなんです。 #tone: warm #lvl: 3 #ladder: already_tried #speak]
  -> found
+ {band >= 3} [はい、試しました。電源を1分ほど抜いてから2回再起動いたしましたが、ランプは赤く点滅したままです。 #tone: warm #lvl: 4 #ladder: already_tried #speak #vocab: 点滅]
  -> found

= found
~ rel_support += 1
サポート：ありがとうございます。とても助かります。外の回線に問題があるようです。明日の14時から16時の間に、作業員がうかがえます。 #note: slot=明日の14時から16時 #vocab: 作業員
何が、いつから、くわしいこと一つを伝えました。 #pattern: description #framework: symptom_since_detail
-> DONE

=== wd2_the_booking ===
サポート：そのお時間でご予約いたしましょうか。
-> slot_check

= slot_check
作業員はいつ来ますか。 #recall: slot
* [今日の14時から16時]
  今日ではありません。メモを確認しましょう。 #explain: check_notes
  -> slot_check
* [明日の16時から18時]
  もっと早い時間です。メモを確認しましょう。 #explain: check_notes
  -> slot_check
+ [明日の14時から16時 #correct]
  -> confirm

= confirm
* {band <= 2} [はい、14時から16時で大丈夫です。来る前に電話をください。 #tone: warm #lvl: 1 #ladder: confirm_slot #speak]
* {band <= 3} [はい、明日の14時から16時でお願いします。来る前に電話してもらえますか。 #tone: warm #lvl: 2 #ladder: confirm_slot #speak]
* {band >= 3} [明日の14時から16時で大丈夫です。作業員の方から、30分くらい前に電話をもらえますか。 #tone: warm #lvl: 3 #ladder: confirm_slot #speak #vocab: 作業員]
* {band == 4} [ぜひお願いいたします。明日14時から16時で結構です。恐れ入りますが、事前に30分ほど前にお電話をいただくことは可能でしょうか。 #tone: warm #lvl: 4 #ladder: confirm_slot #speak #vocab: 事前]
* [はい。遅れないでください。 #tone: blunt #lvl: 1]
  サポート：…できるかぎり努めます。
-
サポート：承知いたしました。「30分前にお電話」とメモしておきます。ほかにご質問はございますか。
家族に知らせましょう。メッセージを順番に並べてください。 #game: phrase_fit:wifi_family_message
電話を切る前に、出てきた言葉を確認しましょう。 #game: vocab_quiz:wifi_words
時間を受け入れて、条件を一つはっきり伝えました。 #pattern: negotiation #framework: yes_with_condition
-> DONE
