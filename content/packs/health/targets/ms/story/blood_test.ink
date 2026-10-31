// Hanashishou 話匠 — Health / Staying well / The blood test (Malay version)

VAR band = 2
VAR rel_nurse = 0

=== bt1_the_fast ===
Syarikat anda bayar untuk saringan kesihatan tahunan. Surat itu kata: jangan makan atau minum kecuali air selama 10 jam sebelum ujian darah. Pagi ini, tanpa fikir, anda minum kopi manis. #note: fast=10 jam
Jururawat: Selamat pagi! Awak sudah puasa sejak malam tadi, kan? #explain: be_honest_with_staff #vocab: puasa
* {band <= 2} [Maaf. Saya minum kopi pagi ini, dengan gula. #tone: warm #lvl: 1 #ladder: admit_coffee #speak]
* {band <= 3} [Sebenarnya, maaf, saya minum kopi manis pagi ini. Saya terlupa. #tone: warm #lvl: 2 #ladder: admit_coffee #speak #vocab: terlupa]
* {band >= 3} [Maaf, sebenarnya tidak. Saya terminum kopi manis pagi ini tanpa sedar. Adakah itu masalah? #tone: warm #lvl: 3 #ladder: admit_coffee #speak]
* {band == 4} [Saya perlu berterus terang: saya minum kopi manis pagi ini tanpa sedar. Adakah ia akan menjejaskan keputusan? #tone: warm #lvl: 4 #ladder: admit_coffee #speak #vocab: berterus terang]
* [Ya. #tone: blunt #lvl: 1]
  Anda kata ya, tapi itu tak betul. Keputusan mungkin salah. #explain: be_honest_with_staff
-
Jururawat: Terima kasih sebab beritahu. Gula itu akan ubah bacaan glukosa awak.
-> rebook_loop

= rebook_loop
{stopping:
- Jururawat: Kita masih boleh buat sekarang, tapi bacaan mungkin nampak tinggi. #loop: rebook #stretch #explain: be_honest_with_staff
- Jururawat: Terpulang. Sekarang, atau hari lain? #loop: rebook #stretch
}
* [Buat sekarang saja. #tone: neutral #lvl: 1]
  Nanti bacaan glukosa mungkin salah, dan anda risau tanpa sebab. #explain: be_honest_with_staff
  -> rebook_loop
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Jururawat: Hmm. Awak lebih suka yang mana? #explain: one_word_answers
  -> rebook_loop
+ {band == 1} [Saya mahu keputusan yang betul. Boleh saya datang esok? #tone: warm #lvl: 1 #ladder: ask_rebook #speak]
  -> rebooked
+ {band <= 2} [Saya mahu keputusan yang tepat. Boleh saya datang semula esok pagi? #tone: warm #lvl: 2 #ladder: ask_rebook #speak]
  -> rebooked
+ {band >= 2} [Saya lebih suka keputusan yang tepat. Boleh saya tukar ke esok pagi? #tone: warm #lvl: 3 #ladder: ask_rebook #speak]
  -> rebooked
+ {band >= 3} [Saya tidak mahu keputusannya terjejas. Bolehkah saya menempah semula untuk awal pagi esok? #tone: warm #lvl: 4 #ladder: ask_rebook #speak]
  -> rebooked

= rebooked
~ rel_nurse += 1
Jururawat: Boleh. Esok pukul 8. Ingat: air saja selepas pukul 10 malam ini.
Anda cakap benar, tanya apa maksudnya, dan pilih langkah seterusnya yang jelas. #pattern: clarification #framework: pause_ask_check
-> DONE

=== bt2_the_results ===
Seminggu kemudian, klinik telefon.
Jururawat: Keputusan awak kebanyakannya okey. Kolesterol awak agak tinggi sedikit. Doktor cadangkan kurangkan makanan bergoreng, lebih bersenam, dan ujian semula dalam enam bulan.
-> fast_check

= fast_check
Jururawat: Dan lain kali, berapa lama perlu puasa sebelum ujian? #recall: fast
* [6 jam]
  Terlalu pendek. Semak nota anda. #explain: check_notes
  -> fast_check
* [24 jam]
  Terlalu lama! Semak nota anda. #explain: check_notes
  -> fast_check
+ [10 jam #correct]
  Jururawat: Sepuluh jam. Betul.
  -> questions

= questions
* {band <= 2} [Terima kasih. Teruk ke? Apa saya perlu buat? #tone: warm #lvl: 1 #ladder: ask_results #speak]
* {band <= 3} [Terima kasih sebab telefon. Teruk ke? Saya perlu makan ubat? #tone: warm #lvl: 2 #ladder: ask_results #speak]
* {band >= 3} [Terima kasih kerana maklumkan. Adakah ia cukup tinggi sampai perlu ubat, atau buat masa ini cukup jaga makan? #tone: warm #lvl: 3 #ladder: ask_results #speak]
* {band == 4} [Terima kasih kerana menelefon. Untuk memastikan saya faham: adakah bacaan itu di sempadan, atau sesuatu yang membimbangkan? Dan adakah ubat disyorkan pada peringkat ini? #tone: warm #lvl: 4 #ladder: ask_results #speak]
-
Jururawat: Tak perlu risau. Tiada ubat buat masa ini. Makan dan senaman dulu.
Minta dia hantar laporan. Bina ayat satu demi satu perkataan. #game: sentence_builder:results_email_front
Jururawat: Boleh, saya e-mel hari ini.
Anda ucap terima kasih, terima nasihat, dan tanya soalan yang penting. #pattern: thanks #framework: thank_accept_ask
-> DONE
