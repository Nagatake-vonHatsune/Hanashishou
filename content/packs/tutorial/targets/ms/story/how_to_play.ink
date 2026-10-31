// Hanashishou 話匠 — Start here / How to play (Malay version). The guide is Sifu.

VAR band = 2

=== t1_chat ===
Selamat datang ke Hanashishou! Latihan pendek ini tunjuk cara guna aplikasi ini. Tekan 🦁 di bawah satu baris bila-bila masa untuk baca penerangan dalam bahasa anda. #explain: tut_welcome
Mula-mula, teka. Banyak babak mula dengan tekaan begini. Dalam tutorial ini, apa yang anda akan buat? #predict: tut_predict
* [Latih satu perbualan pendek. #correct]
* [Ambil ujian tatabahasa.]
* [Tonton video.]
-
Sifu: Helo, selamat datang! Saya Sifu Shishi-ou. Hari ini saya jadi pemandu awak. #explain: tut_name #vocab: sifu
Sifu: Mari mula dengan mudah. Cuba beri salam kepada saya. #explain: tut_lines
* {band <= 2} [Helo. Gembira jumpa awak. #tone: neutral #lvl: 1 #ladder: tut_greet #speak]
* {band <= 3} [Helo! Gembira jumpa awak. Saya baru di sini. #tone: warm #lvl: 2 #ladder: tut_greet #speak]
* {band >= 3} [Hai, gembira dapat berkenalan! Saya baru mula menggunakan Hanashishou. #tone: warm #lvl: 3 #ladder: tut_greet #speak]
* {band == 4} [Hai, saya berbesar hati dapat berkenalan. Saya baru bermula, jadi saya tidak sabar untuk mengikuti lawatan ini. #tone: warm #lvl: 4 #ladder: tut_greet #speak #vocab: tidak sabar]
* [Haa, hai. #tone: blunt #lvl: 1]
  Sifu: Hmm. Pendek, dan agak dingin. Tengok label nada! #explain: tut_tone
-
Sifu: Bagus. Awak pilih satu baris, sebut dengan kuat, dan nilai diri sendiri. Kad di atas tunjuk idea yang sama pada tahap lain. #explain: tut_choices
Sifu: Sekarang, ingat ini: teh kegemaran saya ialah teh melati. #note: tea=teh melati #explain: tut_notepad #vocab: kegemaran
-> ask_loop

= ask_loop
{stopping:
- Sifu: Sekarang, tanya saya satu soalan pula. Orang suka bila awak tunjuk minat. #loop: tut_ask #stretch #explain: tut_loop
- Sifu: Cuba lagi: tanya sesuatu tentang saya. #loop: tut_ask #stretch
}
* [Okey. #tone: neutral #lvl: 1]
  Sifu: "Okey" bukan soalan! Bila orang itu tanya lagi, maksudnya jawapan awak belum jadi. #explain: tut_loop
  -> ask_loop
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Sifu: Jangan risau. Soalan mudah pun boleh.
  -> ask_loop
+ {band == 1} [Apa khabar? #tone: warm #lvl: 1 #ladder: tut_ask_back #speak]
  -> asked
+ {band <= 2} [Sudah berapa lama Sifu jadi guru? #tone: warm #lvl: 2 #ladder: tut_ask_back #speak]
  -> asked
+ {band >= 2} [Apa yang Sifu paling suka tentang kerja sebagai guru? #tone: warm #lvl: 3 #ladder: tut_ask_back #speak]
  -> asked
+ {band >= 3} [Saya ingin tahu: apa yang Sifu paling gemari tentang mengajar, dan sudah berapa lama Sifu melakukannya? #tone: warm #lvl: 4 #ladder: tut_ask_back #speak #vocab: ingin tahu]
  -> asked

= asked
Sifu: Soalan yang bagus! Saya suka bila pelajar jumpa suara sendiri.
Anda beri salam, jawab, dan tanya balik: permulaan setiap perbualan yang baik. #pattern: small_talk #framework: greet_name_detail
-> DONE

=== t2_tools ===
Sifu: Sekarang, mari cuba alatan. Mula-mula, semak ingatan.
-> tea_check

= tea_check
Sifu: Apa teh kegemaran saya? #recall: tea
* [Teh hijau]
  Sifu: Hampir! Buku nota 📝 di atas simpan butiran penting. Cuba tengok! #explain: tut_recall
  -> tea_check
* [Teh tarik]
  Sifu: Haha! Saya memang suka teh tarik, tapi bukan itu yang saya cakap. #explain: tut_recall
  -> tea_check
+ [Teh melati #correct]
  Sifu: Betul! Awak dengar dengan baik.
  -> game

= game
Sifu: Seterusnya, permainan mini. Bina ayat: tekan perkataan ikut urutan. #game: sentence_builder:tut_builder_front #explain: tut_games
Sifu: Akhir sekali, butang di atas. ⚙ untuk tukar pilihan semasa babak. Aa untuk besarkan teks. End (Tamat) untuk tamatkan babak dan tengok keputusan. #explain: tut_options
Sifu: Selepas setiap babak, penilai tunjuk tahap awak dan langkah seterusnya. Di laman utama, awak juga boleh latih kosa kata, pilih babak rawak, kumpul kerangka ayat, dan tengok kemajuan. #explain: tut_home
* {band <= 2} [Terima kasih. Saya faham sekarang. #tone: warm #lvl: 1 #ladder: tut_thanks #speak]
* {band <= 3} [Terima kasih! Sekarang saya tahu cara guna. #tone: warm #lvl: 2 #ladder: tut_thanks #speak]
* {band >= 3} [Terima kasih banyak. Penerangan itu sangat jelas, dan saya rasa sudah bersedia untuk cuba babak sebenar. #tone: warm #lvl: 3 #ladder: tut_thanks #speak #vocab: bersedia]
* {band == 4} [Terima kasih atas pengenalan yang sangat jelas. Saya kini bersedia untuk mencuba babak sebenar. #tone: warm #lvl: 4 #ladder: tut_thanks #speak #vocab: bersedia]
-
Sifu: Satu lagi: di skrin seterusnya, cuba Semakan Tahap. Lebih kurang sepuluh minit, dan saya akan cadang tahap yang sesuai untuk awak mula. #explain: tut_levelcheck
Sifu: Awak sudah sedia. Sekarang cuba babak sebenar, dan ingat: jangan takut buat salah.
Anda ucap terima kasih untuk sesuatu yang khusus. Itulah penghujung tutorial! #pattern: thanks #framework: thank_specific_impact
-> DONE
