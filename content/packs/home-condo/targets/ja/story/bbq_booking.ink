// Hanashishou 話匠 — Home and Condo / Living in a condo / Booking the party room (Japanese version)
// Localised to Japan: Japanese condos rarely have BBQ pits, so you book the building's party room (集会室) instead. Give the office the details it needs, then collect the deposit.

VAR band = 2
VAR rel_office = 0

=== bb1_the_booking ===
土曜日はあなたの誕生日です。マンションの集会室で、小さいパーティーをしたいと思っています。管理事務所に行きました。 #vocab: 集会室
管理事務所：おはようございます。どうなさいましたか。
* {band <= 2} [集会室を予約したいです。土曜日の夜です。 #tone: neutral #lvl: 1 #ladder: book_facility #speak]
* {band <= 3} [おはようございます。土曜日の夜、集会室を予約できますか。 #tone: warm #lvl: 2 #ladder: book_facility #speak]
* {band >= 3} [おはようございます。今週の土曜日の夜、集会室が空いていれば予約したいんですが。 #tone: warm #lvl: 3 #ladder: book_facility #speak]
* {band == 4} [おはようございます。今週土曜日の夜、集会室は空いておりますでしょうか。ささやかな誕生日の集まりのために、お借りできればと思いまして。 #tone: warm #lvl: 4 #ladder: book_facility #speak]
* [集会室。土曜日。 #tone: blunt #lvl: 1]
  管理事務所：土曜日の…朝ですか、夜ですか。 #explain: facility_booking
-
管理事務所：土曜日の夜は空いています。保証金は3,000円です。きれいに使っていただければ、お返しします。それから、集会室は夜9時までです。 #note: bbq_deposit=3,000円 #explain: refundable_deposit #vocab: 保証金
-> details_loop

= details_loop
{stopping:
- 管理事務所：何名様で、何時までお使いになりますか。申込書に書かないといけないので。 #loop: details #stretch #explain: facility_booking
- 管理事務所：すみません、人数と終わりの時間をお願いします。 #loop: details #stretch
}
* [あまり多くないです。 #tone: neutral #lvl: 1]
  管理事務所：「多くない」というのは、何名様でしょう。定員は20名です。
  -> details_loop
* [遅くまでです。 #tone: neutral #lvl: 1]
  管理事務所：遅くまでは難しいんです。集会室は夜9時までなので。
  -> details_loop
+ {band == 1} [15人です。6時から9時までです。 #tone: warm #lvl: 1 #ladder: give_details #speak]
  -> booked
+ {band <= 2} [15人ぐらいです。夜6時から9時まで使いたいです。 #tone: warm #lvl: 2 #ladder: give_details #speak]
  -> booked
+ {band >= 2} [15人ほどで、6時から、閉まる9時まで使わせてもらえますか。 #tone: warm #lvl: 3 #ladder: give_details #speak]
  -> booked
+ {band >= 3} [15名ほどで、18時から、遅くとも21時までには片付けて退室いたします。 #tone: warm #lvl: 4 #ladder: give_details #speak #vocab: 遅くとも]
  -> booked

= booked
~ rel_office += 1
管理事務所：はい、ご予約を承りました。土曜日、18時から21時、15名様ですね。保証金は金曜日までにお支払いください。
申込書に必要なこと（何を、いつ、何人で、何時まで）をぜんぶ伝えました。 #pattern: request #framework: order_item_detail
-> DONE

=== bb2_the_deposit ===
日曜日の朝。パーティーはとても楽しかったです。9時までにきれいに片付けました。保証金を返してもらいに、管理事務所に行きます。
-> deposit_check

= deposit_check
保証金はいくらでしたか。 #recall: bbq_deposit
* [2,000円]
  もっと高かったです。メモを確認しましょう。 #explain: check_notes
  -> deposit_check
* [5,000円]
  もっと安かったです。メモを確認しましょう。 #explain: check_notes
  -> deposit_check
+ [3,000円 #correct]
  -> refund

= refund
* {band <= 2} [こんにちは。保証金を返してください。片付けました。 #tone: warm #lvl: 1 #ladder: ask_refund #speak #vocab: 片付け]
* {band <= 3} [こんにちは。保証金の3,000円を返してもらえますか。昨日、集会室をきれいにしました。 #tone: warm #lvl: 2 #ladder: ask_refund #speak]
* {band >= 3} [こんにちは。保証金の3,000円をいただきに来ました。昨日の夜、ちゃんと片付けましたし、必要なら写真もあります。 #tone: warm #lvl: 3 #ladder: ask_refund #speak]
* {band == 4} [おはようございます。保証金3,000円の返金をお願いしたく伺いました。9時までに片付けを済ませ、念のため写真も撮っております。 #tone: warm #lvl: 4 #ladder: ask_refund #speak]
* [お金、返して。 #tone: blunt #lvl: 1]
  管理事務所：お金…保証金のことですね。まず申込書を確認します。 #explain: refundable_deposit
-
管理事務所：ええと…清掃の方が、きれいだったと言っています。3,000円、お返しします。ありがとうございました！
お礼を言いましょう。言葉を順番に並べてください。 #game: sentence_builder:bbq_thanks_front
約束したことを思い出してもらい、お願いを一つだけはっきり伝えました。 #pattern: request #framework: acknowledge_remind_ask
-> DONE
