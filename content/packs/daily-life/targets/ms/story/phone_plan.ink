// Hanashishou 話匠 — Daily Life / Errands / The phone plan (Malay version)

VAR band = 2
VAR rel_staff = 0

=== pp1_the_plan ===
Sebuah kedai telefon di pusat beli-belah. Pembesar suara sedang main lagu baharu Miku, kali ketiga dalam sepuluh minit. Anda mahu pelan prabayar. Anda selalu tonton video dalam tren, dan bajet anda RM50 sebulan. #vocab: prabayar
Kedai Telefon: Hai! Cari pelan baharu?
* {band <= 2} [Ya. Saya perlu banyak data. Bajet saya RM50. #tone: neutral #lvl: 1 #ladder: state_needs #speak]
* {band <= 3} [Ya. Saya selalu tonton video dalam tren, jadi saya perlu banyak data. Bajet saya lebih kurang RM50. #tone: warm #lvl: 2 #ladder: state_needs #speak]
* {band >= 3} [Ya. Saya banyak menstrim video semasa berulang-alik, jadi data paling penting. Sebaik-baiknya bawah RM50 sebulan. #tone: warm #lvl: 3 #ladder: state_needs #speak #vocab: berulang-alik]
* {band == 4} [Ya, saya sedang mencari pelan prabayar dengan data yang banyak, kerana saya kerap menstrim video semasa berulang-alik. Sebaik-baiknya tidak melebihi RM50 sebulan. #tone: warm #lvl: 4 #ladder: state_needs #speak]
* [Yang murah. #tone: blunt #lvl: 1]
  Kedai Telefon: Murah... untuk panggilan atau data? #explain: say_your_needs
-
-> upsell_loop

= upsell_loop
{stopping:
- Kedai Telefon: Pelan Unlimited kami memang hebat! RM99, dan dapat fon telinga percuma! #loop: upsell #stretch #explain: say_your_needs
- Kedai Telefon: Fon telinga percuma, tau! Kualiti sangat bagus! #loop: upsell #stretch
}
* [Wah, fon telinga percuma! #tone: neutral #lvl: 1]
  Ingat bajet anda: RM50, bukan RM99. #explain: say_your_needs
  -> upsell_loop
* [Hmm, mungkin. #tone: neutral #lvl: 1]
  Kedai Telefon: Jadi, saya daftarkan sekarang? #explain: say_your_needs
  -> upsell_loop
+ {band == 1} [Tak apa, terima kasih. RM99 mahal sangat. Ada pelan bawah RM50? #tone: warm #lvl: 1 #ladder: decline_upsell #speak]
  -> chosen
+ {band <= 2} [Terima kasih, tapi itu mahal untuk saya. Ada pelan bawah RM50? #tone: warm #lvl: 2 #ladder: decline_upsell #speak]
  -> chosen
+ {band >= 2} [Fon telinga itu menarik, tapi RM99 dua kali ganda bajet saya. Pelan data apa yang terbaik bawah RM50? #tone: warm #lvl: 3 #ladder: decline_upsell #speak]
  -> chosen
+ {band >= 3} [Memang menarik, tetapi jauh melebihi bajet saya. Berapa banyak data yang saya boleh dapat dengan bawah RM50? #tone: warm #lvl: 4 #ladder: decline_upsell #speak]
  -> chosen

= chosen
~ rel_staff += 1
Kedai Telefon: Kalau begitu, pelan RM45: 60GB sebulan. Pelan ini diperbaharui setiap 1 hari bulan. #note: renew=1 hari bulan
Anda cakap apa yang anda perlu dan bajet anda, dan tolak jualan tambahan dengan sopan. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== pp2_the_problem ===
Sepuluh hari kemudian, data telefon anda tak jalan. Aplikasi kata anda masih ada 35GB. Anda ambil tangkap layar dan pergi semula ke kedai.
Kedai Telefon: Hai lagi! Semua okey?
* {band <= 2} [Data saya tak jalan. Tapi saya ada 35GB lagi. Tengok. #tone: neutral #lvl: 1 #ladder: report_data #speak]
* {band <= 3} [Data saya tak jalan pagi tadi, tapi saya masih ada 35GB. Ini tangkap layar. #tone: warm #lvl: 2 #ladder: report_data #speak #vocab: tangkap layar]
* {band >= 3} [Data saya berhenti berfungsi pagi tadi, walaupun aplikasi menunjukkan 35GB lagi. Ini tangkap layarnya. Boleh tolong semak? #tone: warm #lvl: 3 #ladder: report_data #speak]
* {band == 4} [Data saya terputus pagi tadi, walaupun aplikasi menunjukkan baki 35GB; ini tangkap layarnya. Bolehkah anda menyiasat masalah ini? #tone: warm #lvl: 4 #ladder: report_data #speak]
* [Pelan awak rosak. #tone: blunt #lvl: 1]
  Kedai Telefon: Rosak macam mana? Boleh tunjuk? #explain: problem_with_proof
-
Kedai Telefon: Saya semak... Ah, sistem fikir pelan anda sudah tamat. Bila pelan anda diperbaharui?
-> renew_check

= renew_check
Bila tarikh pembaharuan pelan anda? #recall: renew
* [15 hari bulan]
  Bukan itu yang dia beritahu. Semak nota anda. #explain: check_notes
  -> renew_check
* [30 hari bulan]
  Dekat hujung bulan, tapi bukan. Semak nota anda. #explain: check_notes
  -> renew_check
+ [1 hari bulan #correct]
  Kedai Telefon: 1 hari bulan, ya. Jadi pelan itu tak patut tamat. Saya betulkan sekarang.
  -> fixed

= fixed
Beritahu dia apa yang jadi, untuk laporan. Bina ayat satu demi satu perkataan. #game: sentence_builder:data_problem_front
Kedai Telefon: Siap! Data anda sudah okey, dan saya tambah 5GB sebab menyusahkan anda.
Anda cakap apa yang salah, tunjuk bukti, dan minta satu penyelesaian yang jelas. #pattern: complaint #framework: problem_proof_request
-> DONE
