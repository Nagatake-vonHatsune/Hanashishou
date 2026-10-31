// Hanashishou 話匠 — Daily Life / Travel / Checking in (Malay version)

VAR band = 2
VAR rel_hotel = 0

=== h1_arrival ===
Anda sampai di sebuah hotel di Pulau Pinang untuk cuti hujung minggu. Teka: apa yang kaunter akan tanya dulu? #predict: checkin_first #vocab: kaunter
* [Nama atau tempahan anda. #correct]
* [Anda dari mana.]
* [Berapa lama anda pandu kereta.]
-
Kaunter Hotel: Selamat malam, selamat datang! Nak daftar masuk?
* {band <= 2} [Ya. Nama saya Kenji Tanaka. #tone: neutral #lvl: 1 #ladder: check_in #speak]
* {band <= 3} [Ya, saya ada tempahan atas nama Tanaka. #tone: warm #lvl: 2 #ladder: check_in #speak #vocab: atas nama]
  ~ rel_hotel += 1
* {band >= 3} [Ya, saya ada tempahan untuk dua malam, atas nama Kenji Tanaka. #tone: warm #lvl: 3 #ladder: check_in #speak #vocab: atas nama]
  ~ rel_hotel += 1
* {band == 4} [Selamat malam. Ya, saya telah membuat tempahan atas nama Tanaka untuk dua malam. Saya menempah dalam talian minggu lepas. #tone: warm #lvl: 4 #ladder: check_in #speak #vocab: dalam talian]
  ~ rel_hotel += 1
* [Bilik. Tanaka. #tone: blunt #lvl: 1]
  ~ rel_hotel -= 1
  Kaunter Hotel: ...Baik. Saya cari tempahan encik.
-
Kaunter Hotel: Terima kasih, Encik Tanaka. Dua malam. Sarapan dari pukul 7 hingga 10.30 pagi, di tingkat satu. #note: breakfast=7 hingga 10.30 pagi #vocab: sarapan
Kaunter Hotel: Bilik encik di tingkat tiga, betul-betul sebelah lif. #explain: hotel_requests
-> room_loop

= room_loop
{stopping:
- Kaunter Hotel: Bilik itu okey untuk encik? #loop: room #stretch
- Kaunter Hotel: Maaf, ada masalah dengan bilik itu? #loop: room #stretch
}
* [Okey. #tone: neutral #lvl: 1]
  Anda ingat: anda mudah terjaga, dan lif bising sepanjang malam. Lebih baik tanya sekarang. #explain: dont_agree_if_you_cant #vocab: mudah terjaga
  -> room_loop
* [Tak nak. Bilik teruk. #tone: blunt #lvl: 1]
  ~ rel_hotel -= 1
  Kaunter Hotel: Maaf. Apa masalahnya?
  -> room_loop
+ {band == 1} [Boleh saya dapat bilik yang senyap? #tone: neutral #lvl: 1 #ladder: ask_room #speak]
  -> room
+ {band <= 2} [Maaf, ada bilik yang lebih senyap? Saya cepat bangun kalau bising. #tone: warm #lvl: 2 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room
+ {band >= 2} [Kalau boleh, boleh saya dapat bilik yang jauh dari lif? Saya mudah terjaga. #tone: warm #lvl: 3 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room
+ {band >= 3} [Bolehkah saya mendapat bilik yang lebih jauh dari lif, mungkin di tingkat yang lebih tinggi? Saya mudah terjaga. Kalau tidak boleh, tidak mengapa. #tone: warm #lvl: 4 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room

= room
Kaunter Hotel: Tiada masalah. Bilik 1208, di tingkat dua belas, di hujung koridor. Sangat senyap. #note: room=1208
Latih permintaan ini. Bina ayat satu demi satu perkataan. #game: sentence_builder:hotel_quiet_front
Anda minta apa yang anda perlu dengan tepat, dengan sebab. #pattern: request #framework: order_item_detail
-> DONE

=== h2_morning ===
Pagi esoknya, anda bangun pukul 10.15. Anda lapar.
-> breakfast_check

= breakfast_check
Sarapan masih ada? Kaunter cakap sarapan pukul berapa? #recall: breakfast
* [7 hingga 9.30 pagi]
  Anda semak nota. Sarapan tutup lebih lewat. #explain: check_notes
  -> breakfast_check
* [6 hingga 10 pagi]
  Anda semak nota. Itu salah. #explain: check_notes
  -> breakfast_check
+ [7 hingga 10.30 pagi #correct]
  Ada lima belas minit lagi. Anda cepat-cepat turun.
  -> checkout

= checkout
Bas anda pukul 3 petang, tapi waktu daftar keluar pukul 12. Anda telefon kaunter.
* {band <= 2} [Boleh saya daftar keluar pukul 1 petang? #tone: neutral #lvl: 1 #ladder: late_checkout #speak]
* {band <= 3} [Helo, ini bilik 1208. Boleh saya daftar keluar lambat sikit, pukul 1 petang? #tone: warm #lvl: 2 #ladder: late_checkout #speak #vocab: daftar keluar]
* {band >= 3} [Hai, ini bilik 1208. Bolehkah saya daftar keluar lewat, sekitar pukul 1 petang? Bas saya pukul 3. #tone: warm #lvl: 3 #ladder: late_checkout #speak #vocab: daftar keluar lewat]
* {band == 4} [Hai, saya Encik Tanaka dari bilik 1208. Saya ingin bertanya sama ada daftar keluar lewat dibenarkan, katakan pukul 1 petang? Bas saya hanya bertolak pukul 3. #tone: warm #lvl: 4 #ladder: late_checkout #speak #vocab: daftar keluar lewat]
-
Kaunter Hotel: Ya, pukul 1 boleh, tiada caj tambahan. Selamat bercuti!
Anda minta satu perkara, cakap bila, dan beri sebab. #pattern: request #framework: request_reason_deadline
-> DONE
