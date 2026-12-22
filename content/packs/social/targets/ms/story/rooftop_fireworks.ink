// Hanashishou 話匠 — Social Life / Special guests / Bunga api atas bumbung (Malay version)

VAR band = 2
VAR rel_inventor = 0

=== j1_the_box ===
Sabtu petang, sejam sebelum parti atas bumbung untuk penduduk kondo yang anda uruskan. Pembuat bunga api itu sendiri sampai, pemilik perniagaan keluarga kecil yang membuatnya, dengan senyuman lebar dan sebuah kotak besar. Teka: apa dalam kotak itu? #predict: maker_box #explain: about_maker
* [Bunga api yang dia buat sendiri. #correct]
* [Kek hari jadi.]
* [Setimbun buku.]
-
Pembuat bunga api: Hai! Saya pembuat bunga api itu! Saya buat lebih untuk parti awak! Buatan tangan, lebih berkilau. Saya cuba satu dalam dapur awak, okey? #vocab: bunga api
-> safety_loop

= safety_loop
{stopping:
- Pembuat bunga api: Alah, satu yang kecil saja! Dapur, boleh? #loop: safety #stretch
- Pembuat bunga api: Dapur, balkoni, apa bezanya? #loop: safety #stretch
- Pembuat bunga api: Okey, okey. Jadi, di mana saya BOLEH nyalakan? #loop: safety #stretch #vocab: nyalakan
}
* [Tak boleh! Bawa balik semua! #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  Pembuat bunga api: ...Fine. Saya bawa balik mainan saya, kalau macam tu. #explain: maker_feelings
  -> safety_loop
* [Err... okey... #tone: neutral #lvl: 1]
  Anda fikir: siling dapur boleh kena api. Lebih baik cakap sekarang. #explain: dont_agree_if_you_cant
  -> safety_loop
+ {band == 1} [Bukan dalam dapur. Di luar boleh. #tone: warm #lvl: 1 #ladder: set_condition #speak]
  -> deal
+ {band <= 2} [Wah, terima kasih! Tapi jangan dalam rumah, ya. Boleh buat di luar? #tone: warm #lvl: 2 #ladder: set_condition #speak]
  ~ rel_inventor += 1
  -> deal
+ {band >= 2} [Cantiknya! Apa kata kita nyalakan di luar, di taman seberang jalan? Dapur terlalu kecil. #tone: warm #lvl: 3 #ladder: set_condition #speak]
  ~ rel_inventor += 1
  -> deal
+ {band >= 3} [Saya sangat menghargai awak buat semua ini! Mari kita nyalakan di taman, pukul 9 bila semua orang sudah sampai. Cuma janji dengan saya, jangan ada apa-apa dekat langsir. #tone: warm #lvl: 4 #ladder: set_condition #speak #vocab: janji]
  ~ rel_inventor += 1
  -> deal

= deal
Pembuat bunga api: Setuju! Taman, pukul 9, jauh dari langsir. Janji jari kelingking! #note: show=pukul 9 #note: spot=taman #vocab: setuju
Latih permintaan ini. Bina ayat satu demi satu perkataan. #game: sentence_builder:maker_outside_front
Anda setuju dengan ideanya, dengan syarat yang jelas. #pattern: negotiation #framework: yes_with_condition
-> DONE

=== j2_showtime ===
Parti itu meriah. Pukul 8.55 malam, tetamu mula tanya tentang bunga api.
-> show_check

= show_check
Tetamu: Bunga api mula pukul berapa? #recall: show
* [Pukul 8]
  Anda semak nota. Lebih lewat daripada itu. #explain: check_notes
  -> show_check
* [Pukul 10]
  Anda semak nota. Lebih awal daripada itu. #explain: check_notes
  -> show_check
+ [Pukul 9 #correct]
  Betul: pukul 9, di taman. Anda bawa semua orang lintas jalan.
  -> after

= after
Bunga api penuhi langit: emas, hijau, dan satu yang tulis nama anda. Semua orang bersorak. Lepas itu, pembuat bunga api datang, tiba-tiba senyap.
Pembuat bunga api: Jadi... melampau sangat ke? Cakap jujur. #explain: maker_honest
* {band <= 2} [Bagus sangat. Terima kasih banyak. #tone: warm #lvl: 1 #ladder: reassure_friend #speak]
* {band <= 3} [Hebat! Semua orang suka. Terima kasih. #tone: warm #lvl: 2 #ladder: reassure_friend #speak]
  ~ rel_inventor += 1
* {band >= 3} [Jujurnya? Itu bahagian terbaik malam ini. Terima kasih sebab buat untuk kami. #tone: warm #lvl: 3 #ladder: reassure_friend #speak #vocab: jujurnya]
  ~ rel_inventor += 1
* {band == 4} [Sejujurnya, itulah kemuncak parti ini. Awak sudah berusaha keras membuatnya, dan semua orang dapat merasakannya. #tone: warm #lvl: 4 #ladder: reassure_friend #speak #vocab: kemuncak]
  ~ rel_inventor += 1
* [Ya, banyak sangat. #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  Pembuat bunga api: ...Oh. Okey. #explain: maker_honest
-
{rel_inventor >= 2: Pembuat bunga api: Heh. Lain kali, saya buat satu yang tulis nama SEMUA orang. Di taman. Janji.|Pembuat bunga api: Okey. Cool.}
Anda jawab dengan jujur dan baik, dan sebut apa yang bagus. #pattern: thanks #framework: thank_specific_impact
-> DONE
