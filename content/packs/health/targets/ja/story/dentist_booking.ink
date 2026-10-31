// Hanashishou 話匠 — Health / Seeing a doctor / Booking the dentist (Japanese version)
// Localised to Japan: booking a dental check-up by phone and giving your phone number clearly, digit by digit.

VAR band = 2

=== d1_the_call ===
1週間前から、歯が一本しみます。歯医者に電話して、検診の予約をします。最初に何を聞かれるでしょう？ #predict: dental_first #vocab: しみる #vocab: 歯医者
* [用件、それから名前 #correct]
* [銀行口座]
* [住所]
-
受付：お電話ありがとうございます。スマイル歯科でございます。
* {band <= 2} [歯医者さんに診てもらいたいです。 #tone: neutral #lvl: 1 #ladder: book_appt #speak]
* {band <= 3} [すみません、予約をお願いしたいんですが。 #tone: warm #lvl: 2 #ladder: book_appt #speak #vocab: 予約]
* {band >= 3} [検診とクリーニングの予約をお願いしたいんですが。 #tone: warm #lvl: 3 #ladder: book_appt #speak #vocab: 検診]
* {band == 4} [検診と歯のクリーニングの予約をお願いできますか。1週間ほど前から、歯が少ししみるんです。 #tone: warm #lvl: 4 #ladder: book_appt #speak #vocab: 検診]
* [歯医者。今日。 #tone: blunt #lvl: 1]
  受付：本日はご予約がいっぱいですが、別の日でしたらお取りできます。
-
受付：かしこまりました。お名前とお電話番号をお願いいたします。
この場面では、あなたの名前は田中、電話番号は090-1234-5678です。
-> spell_loop

= spell_loop
{stopping:
- 受付：田中様ですね。お電話番号は、090の、12…すみません、もう一度お願いできますか。 #loop: spell #explain: number_reading #vocab: 電話番号
- 受付：申し訳ございません、お電話が少し遠いようで…。最後の4桁をもう一度お願いします。 #loop: spell #explain: ja_denwa_tooi
- 受付：恐れ入ります、ゆっくり一つずつお願いできますか。 #loop: spell
}
* [090-1234-5678です。 #tone: neutral]
  受付：すみません、まだ聞き取れませんでした。
  -> spell_loop
* [ゼロキュウゼロイチニサンヨン！ #tone: blunt]
  受付：…はい？
  -> spell_loop
+ [はい。ゼロ・キュウ・ゼロ、イチ・ニ・サン・ヨン、ゴ・ロク・ナナ・ハチです。 #tone: warm]
  -> booked
+ [090の、1234の、5678です。 #tone: neutral]
  -> booked

= booked
受付：ありがとうございます。4日の火曜日、11時でいかがでしょうか。10分前にお越しください。 #note: appt=4日の火曜日、11時 #note: early=10分前
予約のお願いを練習しましょう。言葉を順番に並べてください。 #game: sentence_builder:dental_book_front
用件を伝え、番号をはっきり伝えて、予約が取れました。 #pattern: clarification #framework: spell_it_out
-> DONE

=== d2_reschedule ===
月曜日。上司が大事な会議を火曜日の午前中に移しました。スマイル歯科にもう一度電話します。
受付：お電話ありがとうございます。スマイル歯科でございます。
* [田中です。予約があるんですが、変えたいんです。 #tone: neutral]
* [すみません、予約の変更をお願いしたいんですが。 #tone: warm #vocab: 変更]
-
-> appt_check

= appt_check
受付：かしこまりました。現在のご予約はいつでしょうか。 #recall: appt
* [4日の木曜日、11時]
  受付：4日は火曜日になりますが…。 #explain: check_notes
  -> appt_check
* [14日の火曜日、11時]
  受付：14日ですか？ご予約が見当たらないのですが…。 #explain: check_notes
  -> appt_check
+ [4日の火曜日、11時 #correct]
  受付：はい、確認できました。
  -> change

= change
* {band <= 2} [火曜日はだめです。ほかの日はありますか。 #tone: neutral #lvl: 1 #ladder: reschedule #speak]
* {band <= 3} [すみません、火曜日は行けなくなりました。予約を変更できますか。 #tone: warm #lvl: 2 #ladder: reschedule #speak]
* {band >= 3} [申し訳ありません、火曜日に急な用事が入ってしまいました。週の後半に変更していただくことはできますか。 #tone: warm #lvl: 3 #ladder: reschedule #speak #vocab: 急な用事]
* {band == 4} [あいにく火曜日に予定が入ってしまいまして。木曜日か金曜日、できれば午前中に変更していただくことは可能でしょうか。 #tone: warm #lvl: 4 #ladder: reschedule #speak]
-
受付：かしこまりました。木曜日の9時半はいかがでしょうか。10分前にお越しくださいね。 #note: new_appt=木曜日の9時半
理由を伝えて変更をお願いし、新しい時間を決めました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE
