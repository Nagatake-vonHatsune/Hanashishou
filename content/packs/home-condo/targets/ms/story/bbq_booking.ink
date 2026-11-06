// Hanashishou 話匠 — Home and Condo / Living in a condo / Booking the BBQ pit (Malay version)
// Book a condo facility with the details the office needs, then collect the deposit.

VAR band = 2
VAR rel_office = 0

=== bb1_the_booking ===
Hari Sabtu hari jadi anda. Anda nak buat parti BBQ kecil di kondo, jadi anda turun ke pejabat pengurusan. #vocab: parti
Pejabat Pengurusan: Selamat pagi. Boleh saya bantu?
* {band <= 2} [Saya nak tempah tempat BBQ. Sabtu malam. #tone: neutral #lvl: 1 #ladder: book_facility #speak]
* {band <= 3} [Selamat pagi. Boleh saya tempah tempat BBQ untuk Sabtu petang? #tone: warm #lvl: 2 #ladder: book_facility #speak]
* {band >= 3} [Selamat pagi. Saya ingin menempah tempat BBQ untuk Sabtu petang ini, kalau masih kosong. #tone: warm #lvl: 3 #ladder: book_facility #speak]
* {band == 4} [Selamat pagi! Saya ingin bertanya sama ada tempat BBQ masih kosong pada Sabtu petang ini. Saya bercadang menempahnya untuk majlis hari jadi yang kecil. #tone: warm #lvl: 4 #ladder: book_facility #speak #vocab: majlis]
* [Tempat BBQ. Sabtu. #tone: blunt #lvl: 1]
  Pejabat Pengurusan: Sabtu... pagi atau petang? #explain: facility_booking
-
Pejabat Pengurusan: Sabtu petang kosong. Deposit RM100. Anda dapat balik kalau tempat itu bersih. Dan waktu senyap mula pukul 10 malam. #note: bbq_deposit=RM100 #explain: refundable_deposit #vocab: deposit
-> details_loop

= details_loop
{stopping:
- Pejabat Pengurusan: Jadi, berapa orang, dan sampai pukul berapa? Saya perlu untuk borang. #loop: details #stretch #explain: facility_booking
- Pejabat Pengurusan: Maaf, saya masih perlu bilangan orang dan masa tamat. #loop: details #stretch
}
* [Tak ramai. #tone: neutral #lvl: 1]
  Pejabat Pengurusan: "Tak ramai" itu berapa orang? Had maksimum 20.
  -> details_loop
* [Sampai lewat. #tone: neutral #lvl: 1]
  Pejabat Pengurusan: Lewat tak boleh. Waktu senyap mula pukul 10 malam.
  -> details_loop
+ {band == 1} [15 orang. Dari pukul 6 sampai 10 malam. #tone: warm #lvl: 1 #ladder: give_details #speak]
  -> booked
+ {band <= 2} [Lebih kurang 15 orang, dari pukul 6 petang sampai 10 malam. #tone: warm #lvl: 2 #ladder: give_details #speak]
  -> booked
+ {band >= 2} [Kami lebih kurang 15 orang, dari pukul 6 hingga 10, bila waktu senyap bermula. #tone: warm #lvl: 3 #ladder: give_details #speak]
  -> booked
+ {band >= 3} [Kami sekitar 15 orang, dari pukul 6 petang hingga selewat-lewatnya pukul 10, jadi kami akan selesai sebelum waktu senyap. #tone: warm #lvl: 4 #ladder: give_details #speak #vocab: selewat-lewatnya]
  -> booked

= booked
~ rel_office += 1
Pejabat Pengurusan: Okey, sudah tempah: Sabtu, 6 hingga 10 malam, 15 orang. Sila bayar deposit sebelum hari Jumaat.
Anda bagi semua maklumat untuk borang: apa, bila, berapa orang dan sampai pukul berapa. #pattern: request #framework: order_item_detail
-> DONE

=== bb2_the_deposit ===
Pagi Ahad. Parti itu seronok, dan semua orang tolong kemas sebelum pukul 10. Anda pergi semula ke pejabat untuk ambil deposit. #vocab: kemas
-> deposit_check

= deposit_check
Berapa deposit anda? #recall: bbq_deposit
* [RM50]
  Lebih daripada itu. Semak nota anda. #explain: check_notes
  -> deposit_check
* [RM150]
  Kurang daripada itu. Semak nota anda. #explain: check_notes
  -> deposit_check
+ [RM100 #correct]
  -> refund

= refund
* {band <= 2} [Hai. Boleh saya ambil deposit saya? Kami sudah kemas. #tone: warm #lvl: 1 #ladder: ask_refund #speak #vocab: kemas]
* {band <= 3} [Hai, saya nak ambil deposit RM100 saya. Kami sudah kemas tempat BBQ semalam. #tone: warm #lvl: 2 #ladder: ask_refund #speak]
* {band >= 3} [Hai, saya datang untuk deposit RM100 saya. Kami sudah mengemas kawasan BBQ semalam, dan saya ada gambar kalau perlu. #tone: warm #lvl: 3 #ladder: ask_refund #speak]
* {band == 4} [Selamat pagi! Saya datang untuk menuntut deposit RM100. Kami telah mengemas kawasan BBQ sebelum pukul 10, dan saya ada mengambil beberapa gambar sebagai bukti. #tone: warm #lvl: 4 #ladder: ask_refund #speak]
* [Bagi balik duit saya. #tone: blunt #lvl: 1]
  Pejabat Pengurusan: Duit... deposit, maksudnya? Saya semak borang dulu. #explain: refundable_deposit
-
Pejabat Pengurusan: Sekejap... tukang cuci kata kawasan itu bersih. Ini RM100 anda. Terima kasih!
Ucap terima kasih kepada pejabat. Bina ayat satu demi satu perkataan. #game: sentence_builder:bbq_thanks_front
Anda sebut semula apa yang sudah setuju, dan minta satu perkara yang jelas. #pattern: request #framework: acknowledge_remind_ask
-> DONE
