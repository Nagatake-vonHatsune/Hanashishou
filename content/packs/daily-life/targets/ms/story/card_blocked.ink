// Hanashishou 話匠 — Daily Life / Errands / Card blocked (Malay version)
// Set in Malaysia: a debit card is declined; the bank hotline; then a scam call asking for the PIN and TAC.

VAR band = 2
VAR rel_bank = 0

=== b1_declined ===
Di kaunter pasar raya, kad debit anda kena tolak dua kali. Juruwang sedang tunggu. Teka: apa yang patut anda buat dulu? #predict: card_first
* [Bayar dengan cara lain, kemudian telefon bank. #correct]
* [Cuba kad itu lagi dan lagi.]
* [Gaduh dengan juruwang.]
-
Anda bayar tunai. Di luar, anda telefon nombor di belakang kad. #vocab: talian bank
Pegawai: Selamat petang, terima kasih kerana menghubungi kami. Boleh saya bantu?
* {band <= 2} [Kad saya tak boleh guna. #tone: neutral #lvl: 1 #ladder: report_card #speak]
  Pegawai: Maaf tentang itu. Bila kad itu mula tak boleh guna?
  Anda cakap: tadi, di pasar raya.
* {band <= 3} [Helo, kad debit saya tak boleh guna. Tadi kedai tolak kad saya. #tone: warm #lvl: 2 #ladder: report_card #speak]
  ~ rel_bank += 1
* {band >= 3} [Hai, kad debit saya ditolak dua kali di pasar raya tadi. Boleh tolong semak apa masalahnya? #tone: warm #lvl: 3 #ladder: report_card #speak #vocab: ditolak]
  ~ rel_bank += 1
* {band == 4} [Hai, kad debit saya ditolak dua kali di sebuah pasar raya kira-kira sepuluh minit lalu, dan saya tidak pasti sebabnya. Bolehkah tolong semak sama ada kad saya disekat? #tone: warm #lvl: 4 #ladder: report_card #speak #vocab: disekat]
  ~ rel_bank += 1
* [Bank awak sekat kad saya! Baiki sekarang. #tone: blunt #lvl: 1]
  ~ rel_bank -= 1
  Pegawai: Maaf atas kesulitan. Saya semak sekarang.
-
Pegawai: Untuk keselamatan, boleh berikan empat digit terakhir kad anda? Terima kasih, kad yang berakhir dengan 4821. #note: card=4821 #explain: security_questions
Pegawai: Pagi tadi ada tiga kali PIN salah di mesin ATM, jadi kad itu disekat untuk keselamatan. #vocab: PIN
Anda ingat: pagi tadi anda tekan PIN lama secara tak sengaja.
-> fix_loop

= fix_loop
{stopping:
- Pegawai: Saya boleh buka sekatan sekarang, atau hantar kad baharu. Yang mana satu? #loop: fix #stretch
- Pegawai: Maaf, saya perlu tahu: buka sekatan kad ini, atau kad baharu? #loop: fix #stretch
}
* [Ya. #tone: neutral #lvl: 1]
  Pegawai: Err... ya untuk yang mana satu? #explain: dont_fake_understanding
  -> fix_loop
* [Saya tak tahu. Awak pilih. #tone: neutral #lvl: 1]
  Pegawai: Maaf, saya tak boleh pilih untuk anda. #explain: vague_bank
  -> fix_loop
+ {band == 1} [Tolong buka sekatan kad ini. #tone: neutral #lvl: 1 #ladder: choose_fix #speak]
  -> fixed
+ {band <= 2} [Boleh buka sekatan? Saya perlu guna hari ini. #tone: warm #lvl: 2 #ladder: choose_fix #speak #vocab: buka sekatan]
  -> fixed
+ {band >= 2} [Boleh tolong buka sekatan hari ini? Kad itu masih ada dengan saya, dan saya sudah ingat PIN yang betul. #tone: warm #lvl: 3 #ladder: choose_fix #speak #vocab: buka sekatan]
  -> fixed
+ {band >= 3} [Kalau boleh, saya lebih suka sekatan dibuka daripada mendapat kad baharu. Kad itu masih ada pada saya, dan saya sudah menyemak PIN. #tone: warm #lvl: 4 #ladder: choose_fix #speak]
  -> fixed

= fixed
Pegawai: Siap. Sekatan sudah dibuka. Sila tunggu 15 minit sebelum guna kad itu. #note: wait=15 minit
Latih permintaan ini. Bina ayat satu demi satu perkataan. #game: sentence_builder:bank_unblock_front
-> wait_check

= wait_check
Sebelum masuk semula ke kedai: berapa lama pegawai suruh tunggu? #recall: wait
* [5 minit]
  Anda semak nota. Lebih lama daripada itu. #explain: check_notes
  -> wait_check
* [50 minit]
  Anda semak nota. Tak selama itu. #explain: check_notes
  -> wait_check
+ [15 minit #correct]
  Betul. Anda beli kopi dan tunggu. Lepas 15 minit, kad itu boleh guna.
  Anda cakap apa yang jadi, di mana dan bila, dan minta satu jalan keluar. #pattern: complaint #framework: problem_place_time
  -> DONE

=== b2_the_call ===
Malam itu, telefon anda bunyi. Seorang lelaki kata dia dari bank anda.
Pemanggil: Helo, saya dari bank. Ada masalah dengan kad encik. Untuk baiki, sila beri PIN dan kod TAC yang kami baru hantar. #explain: bank_scam #vocab: penipuan
-> scam_loop

= scam_loop
{stopping:
- Pemanggil: Encik, saya cuma perlukan PIN dan kod itu. Ini segera. #loop: scam #stretch #vocab: segera
- Pemanggil: Kalau encik tak beri sekarang, kad encik akan disekat lagi! #loop: scam #stretch
}
* [Okey... PIN saya... #tone: neutral #lvl: 1]
  Anda diam sekejap. Bank tak pernah minta PIN. #explain: bank_scam
  -> scam_loop
* [Penipu! #tone: blunt #lvl: 1]
  Pemanggil: Encik, sabar. Beri kod itu saja. #explain: stay_calm_scam
  -> scam_loop
+ {band == 1} [Tak. Saya telefon bank sendiri. #tone: neutral #lvl: 1 #ladder: refuse_scam #speak]
  -> safe
+ {band <= 2} [Maaf, saya tak boleh beri PIN. Saya akan telefon bank sendiri. #tone: neutral #lvl: 2 #ladder: refuse_scam #speak]
  -> safe
+ {band >= 2} [Saya tidak selesa memberi PIN melalui telefon. Saya akan telefon nombor pada kad saya. #tone: neutral #lvl: 3 #ladder: refuse_scam #speak]
  -> safe
+ {band >= 3} [Maaf, saya tidak pernah berkongsi PIN atau kod TAC melalui telefon. Saya akan menghubungi bank terus, melalui nombor yang tertera pada kad saya. #tone: formal #lvl: 4 #ladder: refuse_scam #speak #vocab: kod TAC]
  -> safe

= safe
Pemanggil itu letak telefon. Anda telefon nombor pada kad, dan bank kata: mereka tak pernah telefon anda.
Anda tolak dengan tenang, beri sebab, dan pilih cara yang selamat. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
