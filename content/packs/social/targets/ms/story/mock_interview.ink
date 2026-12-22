// Hanashishou 話匠 — Social Life / Puan Tan moments / Mock interview (Malay version; a demanding perfectionist)
// Your friend plays a tough interviewer: talk about yourself in order, then buy a moment and answer the weakness question.

VAR band = 2
VAR rel_chair = 0

=== iv1_tell_me ===
Anda ada temu duga kenaikan pangkat hari Isnin. Pengurus anda, Puan Tan, tawarkan diri untuk "sediakan" anda. Dia pegang papan klip dan pemasa.
Puan Tan: Temu duga sebenar hari Isnin pukul 10 pagi. Saya jauh lebih tegas daripada mereka. Duduk. #note: interview=10 pagi
Puan Tan: Ceritakan tentang diri anda. Mula. #explain: tell_me_about_yourself
-> about_loop

= about_loop
{stopping:
- Puan Tan: ...Itu saja? Sekali lagi. Betul-betul. #loop: about #stretch
- Puan Tan: Awak merepek. Mula semula. Sekarang, dulu, akan datang. #loop: about #stretch
}
* [Saya umur 28. Saya suka kopi. #tone: neutral #lvl: 1]
  Puan Tan: Mereka tak kisah pasal kopi. #explain: tell_me_about_yourself
  -> about_loop
* [Hmm, saya lahir di pekan kecil, dan masa umur enam tahun... #tone: neutral #lvl: 1]
  Puan Tan: Berhenti. Mereka tak perlu tahu zaman kanak-kanak awak. #explain: tell_me_about_yourself
  -> about_loop
+ {band == 1} [Sekarang saya kerja dalam jualan. Dulu saya kerja di kedai. Nanti saya nak jadi ketua pasukan. #tone: warm #lvl: 1 #ladder: about_me #speak]
  -> answered
+ {band <= 2} [Sekarang saya kerja dalam jualan. Sebelum itu, saya kerja di kedai selama tiga tahun. Lepas ini, saya nak ketuai satu pasukan. #tone: warm #lvl: 2 #ladder: about_me #speak]
  -> answered
+ {band >= 2} [Buat masa ini saya dalam bidang jualan, kebanyakannya dengan pelanggan perniagaan kecil. Sebelum itu, tiga tahun dalam peruncitan mengajar saya memahami pelanggan. Kini saya bersedia untuk mengetuai pasukan. #tone: warm #lvl: 3 #ladder: about_me #speak #vocab: peruncitan]
  -> answered
+ {band >= 3} [Kini saya bertugas dalam jualan, menguruskan pelanggan perniagaan kecil. Sebelum itu, tiga tahun dalam peruncitan melatih saya membaca keperluan orang dengan cepat. Sekarang saya ingin melangkah setapak lagi dan mengetuai pasukan, dan itulah yang menarik saya kepada jawatan ini. #tone: warm #lvl: 4 #ladder: about_me #speak #vocab: jawatan]
  -> answered

= answered
~ rel_chair += 1
Puan Tan: Sekarang, dulu, akan datang. Jelas. Ringkas. Saya hampir kagum.
Anda cakap apa yang anda buat sekarang, apa yang anda buat dulu, dan apa yang anda mahu seterusnya. #pattern: description #framework: present_past_future
-> DONE

=== iv2_the_tough_one ===
Puan Tan ketik pennya.
Puan Tan: Apakah kelemahan terbesar anda? #explain: buy_time_story
-> stall

= stall
Fikiran anda kosong. Puan Tan tunggu, renung anda.
* [... #tone: neutral #lvl: 1]
  Puan Tan: Diam. Dalam temu duga sebenar, rasanya macam setahun. #explain: buy_time_story
  -> stall
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Puan Tan: Kalau begitu awak belum sedia. Cuba lagi. #explain: buy_time_story
  -> stall
+ [Soalan yang bagus. Biar saya fikir sekejap. #tone: warm #lvl: 2 #speak]
  Puan Tan: Hm. Boleh diterima. Silakan.
  -> weakness
+ [Hmm, macam mana ya... #tone: neutral #lvl: 1 #speak]
  Puan Tan: Baiklah. Tapi jangan lama sangat.
  -> weakness

= weakness
* {band <= 2} [Kadang-kadang saya buat terlalu banyak kerja seorang diri. Sekarang saya minta tolong pasukan lebih awal. #tone: warm #lvl: 1 #ladder: weakness #speak]
* {band <= 3} [Kadang-kadang saya cuba buat semua sendiri. Sekarang saya cuba minta tolong lebih awal. #tone: warm #lvl: 2 #ladder: weakness #speak]
* {band >= 3} [Saya cenderung memikul terlalu banyak tugas sendiri. Saya mula membahagikan tugas lebih awal dalam projek, dan tarikh akhir kini kurang menekan. #tone: warm #lvl: 3 #ladder: weakness #speak #vocab: cenderung]
* {band == 4} [Saya mempunyai tabiat memikul terlalu banyak tugas sendiri. Saya memperbaikinya dengan mengagihkan kerja lebih awal dan berhubung dengan pasukan secara berkala, dan kesannya amat ketara pada pengurusan tarikh akhir. #tone: warm #lvl: 4 #ladder: weakness #speak #vocab: tabiat]
* [Saya seorang yang perfeksionis. #tone: neutral #lvl: 1]
  Puan Tan: Semua orang cakap begitu. Penemu duga sudah bosan dengar. #explain: weakness_answer
-
-> time_check

= time_check
Puan Tan: Soalan terakhir: temu duga sebenar pukul berapa? #recall: interview
* [9 pagi]
  Puan Tan: Salah. Datang sejam awal lebih baik daripada sejam lewat, tapi tetap salah. #explain: check_notes
  -> time_check
* [11 pagi]
  Puan Tan: Salah. Awak lewat sejam. Tak boleh dimaafkan. #explain: check_notes
  -> time_check
+ [10 pagi #correct]
  Puan Tan: 10 pagi. Sampai pukul 9.45.
  -> finish

= finish
Tutup latihan ini dengan profesional. Bina ayat perkataan demi perkataan. #game: sentence_builder:interview_close_front
{rel_chair >= 2: Puan Tan: Awak akan berjaya hari Isnin. Sudah tentu. Saya yang latih awak.|Puan Tan: Berlatih lagi esok.}
Anda sebut kelemahan yang sebenar dan tunjuk apa yang anda buat untuk baiki. #pattern: description #framework: weakness_action
-> DONE
