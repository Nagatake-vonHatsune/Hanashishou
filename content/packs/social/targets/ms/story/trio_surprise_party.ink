// Hanashishou 話匠 — Social Life / All three / The surprise party (Malay version; singer, inventor, perfectionist)
// Plan a surprise party with two very different helpers, then order a cake by phone and spell the name.

VAR band = 2
VAR rel_family = 0

=== sp1_the_plan ===
Hari Sabtu ialah hari jadi rakan sekerja anda, Miku. Anda, Jinx dari IT dan pengurus anda, Azula, sedang rancang parti kejutan di kafe pejabat, semasa Miku pergi latihan koir. #explain: about_family
Jinx: Saya buat hiasan! Meriam konfeti. Bunga api dalam bilik. Letupan kecil bila dia masuk.
Azula: Saya buat jadual. Tetamu tiba pukul 2.45. Miku masuk pukul 3.00. Sesiapa yang lewat, batal jemputan.
-> jobs_loop

= jobs_loop
{stopping:
- Jinx: Jadi, boleh saya buat letupan? Yang kecil saja? #loop: jobs #stretch #explain: clear_tasks
- Azula: Seseorang mesti pesan kek. Saya anggap awak. Atau bukan? #loop: jobs #stretch
}
* [Jinx, tak boleh letupan. #tone: blunt #lvl: 1]
  Jinx: Ish. #explain: clear_tasks
  -> jobs_loop
* [Semua orang buat sesuatu. #tone: neutral #lvl: 1]
  Azula: Itu bukan rancangan. Siapa buat apa? #explain: clear_tasks
  -> jobs_loop
+ {band == 1} [Jinx, tolong buat belon dan konfeti. Puan Azula, tolong cakap masanya kepada tetamu. Saya pesan kek. #tone: warm #lvl: 1 #ladder: assign_jobs #speak]
  -> agreed
+ {band <= 2} [Jinx, boleh buat belon dan konfeti, tapi tak ada bunga api dalam bilik? Puan Azula, boleh hantar mesej kepada tetamu? Saya pesan kek hari ini. #tone: warm #lvl: 2 #ladder: assign_jobs #speak]
  -> agreed
+ {band >= 2} [Jinx, boleh uruskan hiasan, belon dan konfeti, tetapi tiada apa-apa yang meletup dalam bilik? Puan Azula, boleh hantar jadual kepada semua sebelum Khamis? Saya uruskan kek. #tone: warm #lvl: 3 #ladder: assign_jobs #speak]
  -> agreed
+ {band >= 3} [Jinx, awak bertanggungjawab atas hiasan: belon dan konfeti sebanyak mana pun, cuma tiada yang berbunyi kuat dalam bilik. Puan Azula, boleh edarkan jadual kepada semua sebelum Khamis? Saya akan menguruskan kek. #tone: warm #lvl: 4 #ladder: assign_jobs #speak #vocab: edarkan]
  -> agreed

= agreed
~ rel_family += 1
Jinx: Konfeti tanpa had. Setuju.
Azula: Jadual sebelum Khamis. Sudah tentu.
Anda cakap siapa buat apa, kenapa, dan bila. #pattern: request #framework: request_reason_deadline
-> DONE

=== sp2_the_cake_call ===
Anda telefon kedai kek untuk pesan kek.
Kedai kek: Helo, Sunny Bakery! Boleh saya bantu?
* {band <= 2} [Helo. Saya nak kek hari jadi untuk hari Sabtu. #tone: neutral #lvl: 1 #ladder: order_cake #speak]
* {band <= 3} [Hai, saya nak pesan kek hari jadi untuk Sabtu ini. #tone: warm #lvl: 2 #ladder: order_cake #speak]
* {band >= 3} [Hai, saya ingin memesan kek hari jadi untuk hari Sabtu, cukup untuk lebih kurang lapan orang. #tone: warm #lvl: 3 #ladder: order_cake #speak]
* {band == 4} [Hai, saya berhasrat untuk menempah sebiji kek hari jadi untuk Sabtu ini, mencukupi untuk kira-kira lapan orang. #tone: warm #lvl: 4 #ladder: order_cake #speak #vocab: berhasrat]
-
Kedai kek: Baik. Boleh ambil hari Sabtu mulai pukul 1 tengah hari. Nama apa yang nak ditulis? #note: pickup=pukul 1 #explain: cake_order
-> name_loop

= name_loop
{stopping:
- Kedai kek: Maaf, Niku? Mick? #loop: name #stretch #explain: spell_names
- Kedai kek: Maaf, talian tak jelas. Macam mana ejaannya? #loop: name #stretch
}
* [Miku! MIKU! #tone: blunt #lvl: 1]
  Kedai kek: Mi... Miko? #explain: spell_names
  -> name_loop
* [Itu nama. #tone: neutral #lvl: 1]
  Kedai kek: Ya, tapi nama apa? #explain: spell_names
  -> name_loop
+ {band == 1} [Miku. M, I, K, U. #tone: warm #lvl: 1 #ladder: spell_name #speak]
  -> spelled
+ {band <= 2} [Miku: M, I, K, U. Tulis "Selamat Hari Jadi Miku", ya. #tone: warm #lvl: 2 #ladder: spell_name #speak]
  -> spelled
+ {band >= 2} [Miku: M macam mata, I macam ikan, K macam kucing, U macam ular. Tulis "Selamat Hari Jadi Miku", ya. #tone: warm #lvl: 3 #ladder: spell_name #speak]
  -> spelled
+ {band >= 3} [Baik, namanya Miku, dieja M-I-K-U: M macam mata, I macam ikan, K macam kucing, U macam ular. Bolehkah ditulis "Selamat Hari Jadi Miku" dalam warna hijau kebiruan, jika boleh? #tone: warm #lvl: 4 #ladder: spell_name #speak #vocab: dieja]
  -> spelled

= spelled
Kedai kek: M-I-K-U. "Selamat Hari Jadi Miku". Baik!
-> pickup_check

= pickup_check
Azula hantar mesej: "Pukul berapa boleh ambil kek? Masa tepat." #recall: pickup
* [Pukul 3]
  Itu masa Miku sampai! Terlalu lewat. Semak nota anda. #explain: check_notes
  -> pickup_check
* [Pukul 11]
  Terlalu awal: kedai itu sebut lebih lewat. Semak nota anda. #explain: check_notes
  -> pickup_check
+ [Mulai pukul 1 #correct]
  Azula: Mulai pukul 1. Kita ambil pukul 1.15. Saya pasang penggera.
  -> confirm

= confirm
Sahkan pesanan dengan kedai kek. Bina ayat perkataan demi perkataan. #game: sentence_builder:cake_confirm_front
{rel_family >= 1: Hari Sabtu, Miku masuk tepat pukul 3.00. Konfeti. Belon. "Selamat Hari Jadi Miku" berwarna hijau kebiruan. Dia nangis, kemudian nyanyi.|Hari Sabtu tiba. Kek itu sempurna. Miku sangat terkejut.}
Anda eja nama itu huruf demi huruf, dengan perkataan untuk huruf yang susah. #pattern: clarification #framework: spell_it_out
-> DONE
