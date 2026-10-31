// Hanashishou 話匠 — Health / Staying well / The gym (Malay version)

VAR band = 2
VAR rel_staff = 0

=== g1_the_counter ===
Anda hendak masuk gim dekat pejabat. Tapi anda cuma boleh pergi waktu malam, selepas pukul 7.
Staf Gim: Hai, selamat datang! Berminat dengan keahlian? #explain: gym_plans
* {band <= 2} [Ya. Berapa sebulan? #tone: neutral #lvl: 1 #ladder: ask_plans #speak]
* {band <= 3} [Ya, saya hendak masuk. Berapa yuran sebulan? #tone: warm #lvl: 2 #ladder: ask_plans #speak #vocab: yuran]
* {band >= 3} [Ya, saya berminat untuk menyertai. Ada pakej apa, dan berapa harganya sebulan? #tone: warm #lvl: 3 #ladder: ask_plans #speak]
* {band == 4} [Ya, saya sedang mempertimbangkan untuk menyertai. Boleh terangkan pakej yang ada? Saya biasanya datang waktu malam. #tone: warm #lvl: 4 #ladder: ask_plans #speak]
* [Harga? #tone: blunt #lvl: 1]
  Staf Gim: Err, untuk pakej yang mana? #explain: one_word_answers
-
Staf Gim: Ada dua pakej. Penuh: RM150 sebulan, bila-bila masa. Luar Waktu Puncak: RM90, tapi hanya sebelum 5 petang. #note: offpeak=sebelum 5 petang #vocab: waktu puncak
-> plan_loop

= plan_loop
{stopping:
- Staf Gim: Luar Waktu Puncak paling berbaloi! Saya daftarkan sekarang? #loop: plan #stretch #explain: read_the_conditions
- Staf Gim: Jadi, Luar Waktu Puncak? Ramai suka pakej ini! #loop: plan #stretch
}
* [Okey, Luar Waktu Puncak. #tone: neutral #lvl: 1]
  Staf Gim: Bagus! Cuma nak ingatkan, pakej ini hanya sebelum 5 petang. Okey untuk anda? #explain: read_the_conditions
  -> plan_loop
* [Yang paling murah. #tone: neutral #lvl: 1]
  Ingat: anda hanya boleh datang selepas pukul 7. Pakej paling murah tak boleh masuk waktu itu. #explain: read_the_conditions
  -> plan_loop
+ {band == 1} [Saya datang lepas pukul 7. Saya perlu pakej Penuh. #tone: warm #lvl: 1 #ladder: choose_plan #speak]
  -> joined
+ {band <= 2} [Saya cuma boleh datang lepas pukul 7, jadi pakej Penuh lebih sesuai. #tone: warm #lvl: 2 #ladder: choose_plan #speak]
  -> joined
+ {band >= 2} [Pakej itu menarik, tapi saya hanya boleh datang selepas kerja, sekitar pukul 7. Jadi saya ambil pakej Penuh. #tone: warm #lvl: 3 #ladder: choose_plan #speak]
  -> joined
+ {band >= 3} [Memang menarik, tetapi saya hanya dapat datang selepas pukul 7, jadi pakej itu tidak sesuai. Saya memilih pakej Penuh. #tone: warm #lvl: 4 #ladder: choose_plan #speak]
  -> joined

= joined
~ rel_staff += 1
Staf Gim: Pakej Penuh, RM150 sebulan. Selamat datang ke gim kami! #note: plan=Penuh
Anda tolak tawaran itu, beri sebab, dan pilih yang sesuai untuk anda. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== g2_the_pause ===
Dua bulan kemudian. Syarikat hantar anda ke luar negara selama enam minggu. Anda mahu simpan keahlian, tapi tak mahu bayar semasa tiada.
-> plan_check

= plan_check
Staf Gim: Hai lagi! Anda pakej yang mana? #recall: plan
* [Luar Waktu Puncak]
  Staf Gim: Hmm, sistem tunjuk pakej lain. Semak nota anda. #explain: check_notes
  -> plan_check
* [Pelajar]
  Staf Gim: Pelajar? Rasanya bukan. Semak nota anda. #explain: check_notes
  -> plan_check
+ [Penuh #correct]
  Staf Gim: Pakej Penuh, ya. Boleh saya bantu?
  -> pause

= pause
* {band <= 2} [Saya pergi kerja luar negara enam minggu. Boleh saya stop bayar enam minggu? #tone: neutral #lvl: 1 #ladder: pause_request #speak]
* {band <= 3} [Saya kerja di luar negara enam minggu. Boleh saya tangguh keahlian saya? #tone: warm #lvl: 2 #ladder: pause_request #speak #vocab: tangguh]
* {band >= 3} [Saya akan bertugas di luar negara selama enam minggu. Boleh saya menangguhkan keahlian, bukan membatalkannya? #tone: warm #lvl: 3 #ladder: pause_request #speak]
* {band == 4} [Saya ditugaskan ke luar negara selama enam minggu, jadi saya ingin bertanya sama ada keahlian saya boleh dibekukan buat sementara, bukannya dibatalkan terus. #tone: warm #lvl: 4 #ladder: pause_request #speak]
* [Batal. #tone: blunt #lvl: 1]
  Staf Gim: Batal? Ada caj RM100 untuk itu. Anda pasti? #explain: pause_not_cancel
-
Staf Gim: Tiada masalah. Kami boleh bekukan sehingga dua bulan. Cajnya RM20.
Beritahu dia bila hendak mula. Bina ayat satu demi satu perkataan. #game: sentence_builder:gym_freeze_front
Anda cakap apa yang anda perlu, kenapa, dan mula bila. #pattern: request #framework: request_reason_deadline
-> DONE
