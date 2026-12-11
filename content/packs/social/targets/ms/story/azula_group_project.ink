// Hanashishou 話匠 — Social Life / Puan Tan moments / The group project (Malay version; a demanding perfectionist)
// Your project partner wants to do everything herself: propose a fair split, then ask what exactly to fix in your draft.

VAR band = 2
VAR rel_azula = 0

=== gp1_who_does_what ===
Pengurus anda, Puan Tan, minta anda tolong sediakan satu pembentangan untuk pelanggan. Tarikh hantar: Jumaat, pukul 9 pagi. #note: deadline=Jumaat, pukul 9 pagi
Puan Tan: Ini rancangannya. Saya buat kajian, penulisan, reka bentuk dan pembentangan. Awak boleh... pilih font.
-> split_loop

= split_loop
{stopping:
- Puan Tan: Apa? Kalau saya buat, mesti sempurna. Lebih cepat juga. #loop: split #stretch #explain: fair_split
- Puan Tan: Baiklah, awak boleh pilih font DAN warna. Murah hati, kan? #loop: split #stretch
- Puan Tan: Awak masih tak puas hati. Jadi cakaplah, apa sebenarnya yang awak mahu? #loop: split #stretch
}
* [Okey, saya pilih font. #tone: neutral #lvl: 1]
  Anda tak akan dapat ilmu baru, dan anda pun mahu pelanggan nampak kerja anda. #explain: fair_split
  -> split_loop
* [Itu tak adil! #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  Puan Tan: Keadilan bukan ukuran prestasi. Yang penting keputusan. #explain: fair_split
  -> split_loop
+ {band == 1} [Saya nak tolong. Puan buat kajian. Saya buat slaid, dan kita bentang sama-sama. Boleh? #tone: warm #lvl: 1 #ladder: propose_split #speak]
  -> split
+ {band <= 2} [Saya pun nak buat bahagian saya. Apa kata puan buat kajian, saya buat slaid? Kita dua-dua bentang. #tone: warm #lvl: 2 #ladder: propose_split #speak]
  -> split
+ {band >= 2} [Saya tahu puan mahu ia sempurna, saya pun sama. Bagaimana kalau puan ketuai kajian, saya sediakan slaid, dan kita bentangkan separuh setiap seorang? #tone: warm #lvl: 3 #ladder: propose_split #speak #vocab: ketuai]
  -> split
+ {band >= 3} [Jelas puan mahu hasilnya tepat, dan saya juga begitu. Apa kata puan menerajui kajian, saya menguruskan slaid, dan kita membahagikan pembentangan? Dengan itu, pelanggan nampak kerja seluruh pasukan. #tone: warm #lvl: 4 #ladder: propose_split #speak #vocab: menerajui]
  -> split

= split
~ rel_azula += 1
Puan Tan: ...Baiklah. Separuh seorang. Tapi separuh saya akan lebih bagus.
Anda sebut apa yang dia mahu, cadang pelan yang ada tempat untuk kamu berdua, dan semak dia setuju. #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== gp2_the_draft ===
Rabu malam. Anda hantar slaid kepada Puan Tan. Dia balas dalam tiga puluh saat.
Puan Tan: Ini lemah. Betulkan.
-> ask_loop

= ask_loop
{stopping:
- Puan Tan: Jadi? Awak nak betulkan atau tidak? #loop: ask #stretch #explain: ask_for_specifics
- Puan Tan: Saya kata lemah. Apa yang tak jelas? #loop: ask #stretch
}
* [Okey. Maaf. #tone: neutral #lvl: 1]
  Anda masih tak tahu apa yang perlu ditukar. #explain: ask_for_specifics
  -> ask_loop
* [Tak lemah pun! #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  Puan Tan: Cepat melenting. Menarik. #explain: ask_for_specifics
  -> ask_loop
+ {band == 1} [Okey. Saya tukar apa? Tolong cakap satu benda. #tone: warm #lvl: 1 #ladder: ask_specifics #speak]
  -> specifics
+ {band <= 2} [Okey, saya nak betulkan. Bahagian mana yang lemah? Ayat atau gambar? #tone: warm #lvl: 2 #ladder: ask_specifics #speak]
  -> specifics
+ {band >= 2} [Betul juga. Boleh puan beritahu slaid mana yang paling lemah, dan kenapa? Barulah saya boleh betulkan perkara yang betul. #tone: warm #lvl: 3 #ladder: ask_specifics #speak]
  -> specifics
+ {band >= 3} [Adil juga, lebih baik saya dengar sekarang daripada hari Jumaat. Boleh tunjukkan slaid yang paling lemah dan apa yang kurang? Dengan itu, saya tidak membuang masa membetulkan perkara yang salah. #tone: warm #lvl: 4 #ladder: ask_specifics #speak #vocab: membuang masa]
  -> specifics

= specifics
~ rel_azula += 1
Puan Tan: Slaid 3 dan 5: terlalu banyak teks, tiada angka. Satu idea satu slaid. Bukti, bukan kata sifat.
-> deadline_check

= deadline_check
Puan Tan: Dan mesti siap sebelum tarikh hantar. Bila? #recall: deadline
* [Jumaat, pukul 5 petang]
  Puan Tan: Lima? Awak baca nota sendiri tak? #explain: check_notes
  -> deadline_check
* [Khamis, pukul 9 pagi]
  Puan Tan: Khamis? Salah, tapi sekurang-kurangnya awal. #explain: check_notes
  -> deadline_check
+ [Jumaat, pukul 9 pagi #correct]
  Puan Tan: Jumaat, pukul 9 pagi. Bagus.
  -> fix

= fix
Cakap rancangan anda. Bina ayat perkataan demi perkataan. #game: sentence_builder:project_fix_front
{rel_azula >= 2: Puan Tan: Lebih baik. Jauh lebih baik. Jangan cepat bangga.|Puan Tan: Kita tengok nanti.}
Anda stop dulu, tanya apa sebenarnya maksudnya, dan semak sebelum buat apa-apa. #pattern: clarification #framework: pause_ask_check
-> DONE
