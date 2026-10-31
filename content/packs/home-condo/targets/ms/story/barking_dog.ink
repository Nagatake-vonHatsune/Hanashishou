// Hanashishou 話匠 — Home and Condo / The barking dog (Malay version)

VAR band = 2
VAR rel_lee = 0

=== bd1_the_knock ===
Anda kerja dari rumah. Setiap hari, dari pukul 9 hingga 6, anjing jiran sebelah asyik bising. Anda ketuk pintu Puan Lee pada pagi Sabtu.
Puan Lee: Oh, helo! Ada apa-apa masalah?
* {band <= 2} [Helo, Puan Lee. Maaf ganggu. Anjing puan selalu bising waktu siang. #tone: warm #lvl: 1 #ladder: raise_dog #speak]
* {band <= 3} [Hai, Puan Lee. Maaf ganggu. Saya kerja dari rumah, dan anjing puan selalu bising waktu siang. #tone: warm #lvl: 2 #ladder: raise_dog #speak]
* {band >= 3} [Hai, Puan Lee, maaf ganggu pada hari Sabtu. Saya bekerja dari rumah, dan saya perasan anjing puan banyak menyalak semasa puan keluar. #tone: warm #lvl: 3 #ladder: raise_dog #speak #vocab: perasan #vocab: menyalak]
* {band == 4} [Selamat pagi, Puan Lee; maaf mengganggu pada hujung minggu. Saya bekerja dari rumah, dan mungkin puan tidak sedar, tetapi anjing puan agak kerap menyalak semasa puan tiada. #tone: warm #lvl: 4 #ladder: raise_dog #speak]
* [Anjing puan bising sangat. #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  Puan Lee: Apa? #explain: complain_softly
-
Puan Lee: Alamak. Betul ke? Saya kerja dari pukul 8 hingga 6. Sejak suami saya mula kerja baharu, Mochi tinggal seorang sepanjang hari. #note: alone=dari pukul 8 hingga 6 #explain: complain_softly
-> side_loop

= side_loop
{stopping:
- Puan Lee: Saya tak tahu nak buat apa. Saya tak boleh bawa dia ke pejabat! #loop: side #stretch #explain: complain_softly
- Puan Lee: Dia cuma sunyi, tahu? #loop: side #stretch
}
* [Itu masalah puan. #tone: neutral #lvl: 1]
  Puan Lee nampak terasa hati. Tunjuk anda faham dulu. #explain: complain_softly
  -> side_loop
* [Okey, tak apalah. #tone: neutral #lvl: 1]
  Anjing itu akan terus bising. Anda boleh faham dia dan masih minta perubahan. #explain: complain_softly
  -> side_loop
+ {band == 1} [Saya faham. Dia sunyi. Mungkin ada orang bawa jalan waktu tengah hari? #tone: warm #lvl: 1 #ladder: suggest_fix #speak]
  -> agreed
+ {band <= 2} [Saya faham; dia sunyi. Boleh ada orang bawa dia jalan waktu tengah hari? #tone: warm #lvl: 2 #ladder: suggest_fix #speak]
  -> agreed
+ {band >= 2} [Masuk akal; mungkin dia cuma sunyi. Kalau ada pembawa anjing berjalan waktu tengah hari, boleh membantu? Saya pun boleh bawa dia sekali seminggu. #tone: warm #lvl: 3 #ladder: suggest_fix #speak]
  -> agreed
+ {band >= 3} [Itu sangat masuk akal; tentu dia kesunyian. Bagaimana jika seseorang membawanya berjalan pada waktu tengah hari? Saya sendiri sanggup melakukannya sekali seminggu, jika itu membantu. #tone: warm #lvl: 4 #ladder: suggest_fix #speak]
  -> agreed

= agreed
~ rel_lee += 1
Puan Lee: Awak sanggup? Baiknya awak. Saya akan tempah pembawa anjing untuk hari lain.
Anda sebut kesannya pada anda, dengar, dan cadangkan sesuatu yang bantu kedua-dua pihak. #pattern: complaint #framework: soften_effect_request
-> DONE

=== bd2_wednesday ===
Hari Rabu. Anda bawa Mochi jalan waktu tengah hari. Petang itu Puan Lee hantar mesej.
Puan Lee: Terima kasih banyak! Dia okey? Dan hari ini lebih senyap?
-> alone_check

= alone_check
Dulu, berapa lama Mochi tinggal seorang setiap hari? #recall: alone
* [Dari pukul 9 hingga 5]
  Dekat, tapi bukan. Semak nota anda. #explain: check_notes
  -> alone_check
* [Waktu pagi saja]
  Dia seorang sepanjang hari. Semak nota anda. #explain: check_notes
  -> alone_check
+ [Dari pukul 8 hingga 6 #correct]
  Dari pukul 8 hingga 6: hari yang panjang untuk anjing. Jalan tengah hari itu membantu.
  -> reply

= reply
* {band <= 2} [Dia sangat gembira! Dan senyap lepas jalan. Terima kasih. #tone: warm #lvl: 1 #ladder: report_back #speak]
* {band <= 3} [Dia suka sangat! Dan petang tadi jauh lebih senyap, jadi terima kasih sebab tempah pembawa anjing. #tone: warm #lvl: 2 #ladder: report_back #speak]
* {band >= 3} [Dia sangat seronok! Petang tadi jauh lebih senyap, jadi idea itu memang berkesan. Terima kasih sebab cepat bertindak. #tone: warm #lvl: 3 #ladder: report_back #speak #vocab: berkesan]
* {band == 4} [Dia gembira sekali! Petang tadi ketara lebih senyap, jadi saya rasa pembawa anjing itu benar-benar membawa perubahan. Terima kasih kerana bertindak begitu pantas. #tone: warm #lvl: 4 #ladder: report_back #speak]
-
Hantar mesej susulan yang mesra. Bina ayat satu demi satu perkataan. #game: sentence_builder:dog_next_front
Puan Lee: Rabu depan, ya! Mochi kata terima kasih. 🐶
Anda beri laporan, ucap terima kasih kerana dia cepat buat sesuatu, dan buka ruang untuk lain kali. #pattern: thanks #framework: thank_specific_impact
-> DONE
