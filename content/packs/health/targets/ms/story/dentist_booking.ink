// Hanashishou 話匠 — Health / Seeing a doctor / Booking the dentist (Malay version)

VAR band = 2

=== d1_the_call ===
Salah satu gigi anda terasa ngilu sejak seminggu. Anda menelefon klinik gigi untuk menempah pemeriksaan. Teka: apa yang akan ditanya dahulu? #predict: dental_first #vocab: ngilu
* [Apa yang anda perlukan, kemudian nama anda. #correct]
* [Butiran bank anda.]
* [Alamat rumah anda.]
-
Klinik Gigi: Selamat pagi, Smile Dental. Boleh saya bantu?
* {band <= 2} [Saya hendak jumpa doktor gigi. #tone: neutral #lvl: 1 #ladder: book_appt #speak]
* {band <= 3} [Helo, saya hendak buat temu janji dengan doktor gigi. #tone: warm #lvl: 2 #ladder: book_appt #speak #vocab: temu janji]
* {band >= 3} [Hai, saya hendak tempah pemeriksaan dan cuci gigi. #tone: warm #lvl: 3 #ladder: book_appt #speak #vocab: pemeriksaan]
* {band == 4} [Hai, saya ingin menempah pemeriksaan gigi dan pembersihan karang gigi. Salah satu gigi saya agak ngilu sejak seminggu. #tone: warm #lvl: 4 #ladder: book_appt #speak #vocab: pemeriksaan]
* [Doktor gigi. Hari ini. #tone: blunt #lvl: 1]
  Klinik Gigi: Hari ini penuh, tapi saya boleh tempahkan hari lain.
-
Klinik Gigi: Baik. Boleh saya dapatkan nama?
Dalam babak ini, nama keluarga anda Tanaka. Anda menyebutnya sekali.
-> spell_loop

= spell_loop
{stopping:
- Klinik Gigi: Maaf, Tanaka dengan... T-A? Boleh ejakan? #loop: spell #explain: spelling_letters #vocab: eja
- Klinik Gigi: Maaf, talian kurang jelas. Itu D atau T? #loop: spell
- Klinik Gigi: Sekali lagi, huruf demi huruf? #loop: spell
}
* [Tanaka. #tone: neutral]
  Klinik Gigi: Maaf, saya masih tak dapat ejaannya.
  -> spell_loop
* [TA-NA-KA! #tone: blunt]
  Klinik Gigi: ...Maaf?
  -> spell_loop
+ [Boleh: T-A-N-A-K-A. T untuk Tango, K untuk Kilo. #tone: warm]
  -> booked
+ [T, A, N, A, K, A. #tone: neutral]
  -> booked

= booked
Klinik Gigi: Terima kasih. Selasa, 4 haribulan, pukul 11 pagi, okey? Sila datang 10 minit lebih awal. #note: appt=Selasa, 4 haribulan, pukul 11 pagi #note: early=10 minit
Latih permintaan tempahan ini. Bina ayat perkataan demi perkataan. #game: sentence_builder:dental_book_front
Anda menyatakan keperluan anda, mengeja nama dengan jelas, dan mendapat masa. #pattern: clarification #framework: spell_it_out
-> DONE

=== d2_reschedule ===
Hari Isnin. Pengurus anda memindahkan mesyuarat penting ke pagi Selasa. Anda menelefon Smile Dental semula.
Klinik Gigi: Smile Dental, selamat petang. Boleh saya bantu?
* [Hai, saya Tanaka. Saya ada temu janji, tetapi perlu menukarnya. #tone: neutral]
* [Helo, saya hendak menukar temu janji saya. #tone: warm]
-
-> appt_check

= appt_check
Klinik Gigi: Baik. Bila temu janji anda sekarang? #recall: appt
* [Khamis, 4 haribulan, pukul 11 pagi]
  Klinik Gigi: Hmm, tiada. 4 haribulan ialah hari Selasa. #explain: check_notes
  -> appt_check
* [Selasa, 14 haribulan, pukul 11 pagi]
  Klinik Gigi: 14 haribulan? Saya tak jumpa... #explain: check_notes
  -> appt_check
+ [Selasa, 4 haribulan, pukul 11 pagi #correct]
  Klinik Gigi: Ya, ada.
  -> change

= change
* {band <= 2} [Saya tidak boleh datang pada hari Selasa. Boleh tukar? #tone: neutral #lvl: 1 #ladder: reschedule #speak]
* {band <= 3} [Maaf, saya tidak boleh datang pada hari Selasa. Boleh saya tukar temu janji? #tone: warm #lvl: 2 #ladder: reschedule #speak]
* {band >= 3} [Maaf, ada urusan mendadak pada hari Selasa. Bolehkah temu janji saya dipindahkan ke hari lain lewat minggu ini? #tone: warm #lvl: 3 #ladder: reschedule #speak #vocab: urusan mendadak]
* {band == 4} [Malangnya, ada urusan mendadak pada hari Selasa. Bolehkah temu janji saya dipindahkan ke hari Khamis atau Jumaat, sebaik-baiknya pada waktu pagi? #tone: warm #lvl: 4 #ladder: reschedule #speak #vocab: sebaik-baiknya]
-
Klinik Gigi: Tiada masalah. Khamis pukul 9.30 pagi, okey? Ingat, datang 10 minit lebih awal. #note: new_appt=Khamis pukul 9.30 pagi
Anda memberi sebab, meminta perubahan, dan bersetuju dengan masa baharu. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
