// Hanashishou 話匠 — Daily Life / Getting around / The chatty driver (Malay version)
// Friendly small talk in a ride-hailing car; the driver keeps chatting as your turn comes up. Steer back in time.

VAR band = 2
VAR rel_driver = 0

=== gr1_small_talk ===
Anda dalam kereta e-hailing ke satu mesyuarat. Pejabat anda ialah bangunan biru yang tinggi, betul-betul selepas stesen minyak. #note: landmark=stesen minyak #vocab: stesen minyak
Pemandu: Awak dari mana? Kali pertama datang KL? #explain: driver_small_talk
* {band <= 2} [Saya dari Jepun. Sekarang saya tinggal di sini. #tone: neutral #lvl: 1 #ladder: where_from #speak]
* {band <= 3} [Saya dari Jepun, tapi dah setahun tinggal di KL. #tone: warm #lvl: 2 #ladder: where_from #speak]
  ~ rel_driver += 1
* {band >= 3} [Asalnya dari Jepun. Saya berpindah ke sini kira-kira setahun lalu, jadi KL sudah mula terasa seperti rumah. #tone: warm #lvl: 3 #ladder: where_from #speak]
  ~ rel_driver += 1
* {band == 4} [Asalnya dari Jepun, tetapi sudah setahun saya di sini, cukup lama untuk mempunyai pendapat yang kuat tentang nasi lemak! #tone: warm #lvl: 4 #ladder: where_from #speak]
  ~ rel_driver += 1
* [Jepun. #tone: blunt #lvl: 1]
  Pemandu: Oh. Okey. #explain: one_word_answers
-
-> drift

= drift
{stopping:
- Pemandu: Jepun! Anak perempuan saya belajar di Osaka. Dia kata kereta api di sana selalu tepat masa. Selalu! #loop: steer #stretch #explain: diversions
- Pemandu: Makanannya pula! Setiap malam dia hantar gambar ramen. Saya lapar dah ni. #loop: steer #stretch
- Pemandu: Tahun depan saya nak pergi jumpa dia. Musim sejuk sana sejuk sangat ke? Saya tak ada jaket tebal... #loop: steer #stretch
- Pemandu: ...maaf, maaf, saya banyak cakap! Kita sampai mana tadi? #loop: steer #stretch
}
* [Ya, betul. #tone: neutral #lvl: 1]
  Stesen minyak makin dekat. #explain: steer_back_politely
  -> drift
* [Haha. #tone: neutral #lvl: 1]
  Dah hampir sampai. Pemandu belum perlahankan kereta. #explain: steer_back_politely
  -> drift
* [Stop! Stop kereta! #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  Pemandu tekan brek kuat-kuat. Kereta di belakang bunyikan hon. #explain: steer_back_politely
  -> drift
+ {band == 1} [Maaf, pejabat saya selepas stesen minyak. Tolong belok kiri di situ. #tone: warm #lvl: 1 #ladder: direct_turn #speak]
  -> turned
+ {band <= 2} [Oh, maaf ganggu! Pejabat saya betul-betul selepas stesen minyak, sebelah kiri. #tone: warm #lvl: 2 #ladder: direct_turn #speak]
  -> turned
+ {band >= 2} [Maaf mencelah, tapi bangunan biru itu betul-betul selepas stesen minyak. Boleh ikut lorong kiri? #tone: warm #lvl: 3 #ladder: direct_turn #speak #vocab: mencelah]
  -> turned
+ {band >= 3} [Maaf, sekejap ya! Pejabat saya di menara biru sejurus selepas stesen minyak, jadi jika encik boleh mengambil lorong kiri, itu sangat membantu. #tone: warm #lvl: 4 #ladder: direct_turn #speak #vocab: sejurus]
  -> turned

= turned
~ rel_driver += 1
Pemandu: Ah, ya, ya! Nasib baik awak cakap. Lorong kiri, okey.
Anda potong cakap dengan sopan, beri tanda tempat, dan cakap apa yang anda perlu. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== gr2_the_turn ===
Kereta makin perlahan dekat bangunan itu.
-> landmark_check

= landmark_check
Pemandu: Jadi, sini? Atau selepas yang depan itu? #recall: landmark
* [Selepas masjid]
  Anda tengok sekeliling. Tiada masjid di sini. Semak nota anda. #explain: check_notes
  -> landmark_check
* [Selepas pusat beli-belah]
  Pusat beli-belah ada di arah lain. Semak nota anda. #explain: check_notes
  -> landmark_check
+ [Betul-betul selepas stesen minyak #correct]
  Pemandu: Betul-betul selepas stesen minyak. Okey.
  -> goodbye

= goodbye
Minta dia stop. Bina ayat perkataan demi perkataan. #game: sentence_builder:ride_stop_front
* {band <= 2} [Terima kasih! Selamat pergi ke Osaka! #tone: warm #lvl: 1 #ladder: end_ride #speak]
* {band <= 3} [Terima kasih! Semoga seronok di Osaka. Jangan lupa beli jaket tebal! #tone: warm #lvl: 2 #ladder: end_ride #speak]
* {band >= 3} [Terima kasih banyak, seronok berbual dengan encik. Kirim salam kepada anak encik, dan jangan lupa jaket tebal untuk musim sejuk! #tone: warm #lvl: 3 #ladder: end_ride #speak]
* {band == 4} [Terima kasih, saya seronok berbual. Semoga perjalanan encik menyeronokkan, dan bawalah jaket yang betul-betul tebal; musim sejuk Osaka bukan main-main. #tone: warm #lvl: 4 #ladder: end_ride #speak]
* [Bye. #tone: neutral #lvl: 1]
  Pemandu: Okey, bye.
-
{rel_driver >= 2: Pemandu: Haha, terima kasih! Semoga mesyuarat awak lancar! Bagi lima bintang, ya?|Pemandu: Okey, terima kasih.}
Anda tamatkan perbualan dengan mesra dan ingat sesuatu yang dia cerita. #pattern: thanks #framework: thank_specific_impact
-> DONE
