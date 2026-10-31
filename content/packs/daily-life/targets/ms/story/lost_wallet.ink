// Hanashishou 話匠 — Daily Life / Getting around / The lost wallet (Malay version)

VAR band = 2
VAR rel_staff = 0

=== lw1_the_report ===
Anda tertinggal dompet dalam LRT ke KL Sentral, sekitar pukul 8.15 pagi tadi. Dompet itu kulit warna coklat, dengan IC dan gambar kucing anda di dalam. Anda pergi ke pejabat stesen. #note: colour=coklat #vocab: kulit
Petugas Stesen: Selamat pagi. Boleh saya bantu?
* {band <= 2} [Dompet saya hilang dalam tren pagi tadi. #tone: neutral #lvl: 1 #ladder: report_lost #speak]
* {band <= 3} [Hai, saya rasa saya tertinggal dompet dalam tren pagi tadi, sekitar pukul 8.15. #tone: warm #lvl: 2 #ladder: report_lost #speak #vocab: tertinggal]
* {band >= 3} [Hai, saya tertinggal dompet dalam tren ke KL Sentral pagi tadi, lebih kurang pukul 8.15. Ada sesiapa serahkan dompet? #tone: warm #lvl: 3 #ladder: report_lost #speak]
* {band == 4} [Hai, saya tertinggal dompet dalam tren 8.15 ke KL Sentral pagi tadi. Saya ingin bertanya sama ada sesiapa telah menyerahkannya. #tone: warm #lvl: 4 #ladder: report_lost #speak]
* [Dompet hilang! #tone: blunt #lvl: 1]
  Petugas Stesen: Hilang di mana? Perlahan-lahan, ya. #explain: one_word_answers
-
-> describe_loop

= describe_loop
{stopping:
- Petugas Stesen: Okey. Dompet itu macam mana? #loop: describe #stretch #explain: describe_lost_item
- Petugas Stesen: Kami dapat banyak dompet. Ada apa-apa yang istimewa? #loop: describe #stretch
}
* [Dompet biasa. #tone: neutral #lvl: 1]
  Petugas Stesen: Hmm, kebanyakan dompet memang biasa. Warna? Apa di dalam? #explain: describe_lost_item
  -> describe_loop
* [Dompet saya! #tone: neutral #lvl: 1]
  Petugas Stesen: Ya, tapi macam mana saya tahu itu awak punya? #explain: describe_lost_item
  -> describe_loop
+ {band == 1} [Warna coklat. Ada IC saya dan gambar kucing saya. #tone: warm #lvl: 1 #ladder: describe_wallet #speak]
  -> logged
+ {band <= 2} [Dompet warna coklat. IC saya ada di dalam, dan gambar kucing saya. #tone: warm #lvl: 2 #ladder: describe_wallet #speak]
  -> logged
+ {band >= 2} [Dompet kulit kecil warna coklat. Di dalamnya ada IC, dua kad bank dan gambar kucing saya. #tone: warm #lvl: 3 #ladder: describe_wallet #speak]
  -> logged
+ {band >= 3} [Dompet kulit kecil warna coklat, sedikit lusuh di bucunya. Di dalamnya ada IC, dua kad bank dan, err, gambar kucing saya. #tone: warm #lvl: 4 #ladder: describe_wallet #speak]
  -> logged

= logged
~ rel_staff += 1
Petugas Stesen: Gambar kucing. Itu membantu! Saya telefon kalau jumpa. #explain: msian_ic
Anda cakap apa yang hilang, di mana dan bila, kemudian terangkan supaya orang mudah kenal. #pattern: description #framework: problem_place_time
-> DONE

=== lw2_the_call ===
Pukul 5 petang. Telefon anda bunyi.
Petugas Stesen: Helo, ini pejabat stesen. Ada dua dompet orang hantar hari ini. Satu hitam, satu coklat. #explain: describe_lost_item
-> colour_check

= colour_check
Petugas Stesen: Dompet awak warna apa? #recall: colour
* [Hitam]
  Hati-hati: itu orang lain punya. Semak nota anda. #explain: check_notes
  -> colour_check
* [Merah]
  Tiada dompet merah. Semak nota anda. #explain: check_notes
  -> colour_check
+ [Coklat #correct]
  Petugas Stesen: Yang coklat ada gambar kucing. Saya rasa itu awak punya!
  -> pickup

= pickup
* {band <= 2} [Terima kasih banyak! Bila saya boleh datang? #tone: warm #lvl: 1 #ladder: arrange_pickup #speak]
* {band <= 3} [Oh, terima kasih banyak! Bila saya boleh datang ambil? #tone: warm #lvl: 2 #ladder: arrange_pickup #speak]
* {band >= 3} [Lega saya, terima kasih! Pejabat buka sampai pukul berapa? Saya boleh singgah lepas kerja. #tone: warm #lvl: 3 #ladder: arrange_pickup #speak #vocab: singgah]
* {band == 4} [Leganya, terima kasih banyak kerana menelefon! Bolehkah saya singgah selepas kerja untuk mengambilnya? #tone: warm #lvl: 4 #ladder: arrange_pickup #speak #vocab: singgah]
-
Petugas Stesen: Kami buka sampai pukul 10 malam. Bawa... err, bawa apa-apa yang ada nama awak.
Beritahu dia bila anda datang. Bina ayat satu demi satu perkataan. #game: sentence_builder:pickup_time_front
Anda ucap terima kasih, terima, dan tanya satu perkara yang anda perlu tahu. #pattern: thanks #framework: thank_accept_ask
-> DONE
