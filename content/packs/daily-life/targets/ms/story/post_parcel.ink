// Hanashishou 話匠 — Daily Life / Errands / Posting a parcel (Malay version)

VAR band = 2
VAR rel_post = 0

=== p1_counter ===
Anda nak hantar sekotak makanan ringan dan buku kepada keluarga di Jepun. Di pejabat pos, teka apa kerani akan tanya dulu. #predict: parcel_first #vocab: pejabat pos #vocab: makanan ringan
* [Ke mana, dan apa isinya. #correct]
* [Apa kerja anda.]
* [Berapa lama umur buku itu.]
-
Kerani: Seterusnya! Nak pos bungkusan? Ke mana? #vocab: bungkusan
* {band <= 2} [Ke Jepun, ya. #tone: neutral #lvl: 1 #ladder: send_parcel #speak]
* {band <= 3} [Ya, saya nak hantar bungkusan ini ke Jepun. #tone: warm #lvl: 2 #ladder: send_parcel #speak]
  ~ rel_post += 1
* {band >= 3} [Hai, saya nak hantar ini ke Jepun. Isinya makanan ringan dan buku. #tone: warm #lvl: 3 #ladder: send_parcel #speak #vocab: isi]
  ~ rel_post += 1
* {band == 4} [Hai, saya ingin menghantar bungkusan ini ke Osaka, Jepun. Isinya hanya makanan ringan dan beberapa buah buku, tiada barang yang mudah pecah. #tone: warm #lvl: 4 #ladder: send_parcel #speak #vocab: mudah pecah]
  ~ rel_post += 1
* [Jepun. Cepat. #tone: blunt #lvl: 1]
  ~ rel_post -= 1
  Kerani: Okey... isi apa?
  Anda cakap: makanan ringan dan buku.
-
Kerani: Pos udara atau pos laut? Pos udara kira-kira seminggu, RM98. Pos laut kira-kira dua bulan, RM45. #note: air=seminggu #explain: air_surface #vocab: pos udara #vocab: pos laut
-> speed_loop

= speed_loop
{stopping:
- Kerani: Jadi, udara atau laut? #loop: speed #stretch
- Kerani: Nak yang mana, bos? Udara ke laut? #loop: speed #stretch #explain: ms_bos
}
* [Yang murah tu cepat? #tone: neutral #lvl: 1]
  Kerani: Taklah, yang murah tu lambat. Dua bulan. #explain: dont_fake_understanding
  -> speed_loop
* [Apa-apalah. #tone: blunt #lvl: 1]
  ~ rel_post -= 1
  Kerani: Saya tak boleh pilih untuk awak, bos.
  -> speed_loop
+ {band == 1} [Pos udara, ya. #tone: neutral #lvl: 1 #ladder: choose_speed #speak]
  -> form
+ {band <= 2} [Pos udara, ya. Keluarga saya nak cepat. #tone: warm #lvl: 2 #ladder: choose_speed #speak]
  -> form
+ {band >= 2} [Saya pilih pos udara. Makanan ringan itu mungkin tamat tempoh kalau ambil masa dua bulan. #tone: warm #lvl: 3 #ladder: choose_speed #speak #vocab: tamat tempoh]
  -> form
+ {band >= 3} [Pos udara, ya. Dua bulan agak lama; sesetengah makanan ringan itu akan tamat tempoh pada masa itu. #tone: warm #lvl: 4 #ladder: choose_speed #speak #vocab: tamat tempoh]
  -> form

= form
Kerani: Okey, isi borang kastam ni: barang apa, berapa banyak, dan nilainya. #explain: customs_form #vocab: borang kastam
Tulis isi bungkusan. Bina ayat satu demi satu perkataan. #game: sentence_builder:parcel_contents_front
Kerani: Siap. Nombor tracking awak EM 0427 MY. #note: tracking=EM 0427 MY #explain: ms_tracking #vocab: nombor tracking
Anda cakap apa barangnya, ke mana, dan berapa cepat. #pattern: request #framework: what_where_how
-> DONE

=== p2_follow_up ===
Sepuluh hari kemudian, ibu anda kata bungkusan itu belum sampai. Anda telefon pejabat pos.
Kerani: Pos Malaysia, selamat pagi. Boleh saya bantu?
* {band <= 2} [Bungkusan saya belum sampai. #tone: neutral #lvl: 1 #ladder: follow_up #speak]
* {band <= 3} [Helo, saya hantar bungkusan ke Jepun, tapi belum sampai lagi. #tone: warm #lvl: 2 #ladder: follow_up #speak]
* {band >= 3} [Hai, saya menghantar bungkusan ke Jepun melalui pos udara sepuluh hari lalu, tetapi masih belum sampai. Boleh tolong semak di mana bungkusan itu? #tone: warm #lvl: 3 #ladder: follow_up #speak]
* {band == 4} [Hai, saya ingin membuat susulan tentang bungkusan yang saya hantar ke Jepun melalui pos udara sepuluh hari lalu. Bungkusan itu masih belum sampai. Bolehkah tolong semak statusnya? #tone: warm #lvl: 4 #ladder: follow_up #speak #vocab: status]
-
-> tracking_check

= tracking_check
Kerani: Boleh. Nombor tracking? #recall: tracking
* [EM 0472 MY]
  Kerani: Maaf, saya tak jumpa nombor tu. #explain: check_notes
  -> tracking_check
* [ME 0427 MY]
  Kerani: Hmm, nombor tu tak wujud. #explain: check_notes
  -> tracking_check
+ [EM 0427 MY #correct]
  Kerani: Okey, dah jumpa. Sekarang di kastam Osaka. Patut sampai dalam dua hari. #note: delivery=dua hari
  -> done

= done
Anda hantar mesej kepada ibu: bungkusan akan sampai dalam dua hari.
Anda cakap masalahnya, beri butiran penting, dan tahu langkah seterusnya. #pattern: complaint #framework: problem_place_time
-> DONE
