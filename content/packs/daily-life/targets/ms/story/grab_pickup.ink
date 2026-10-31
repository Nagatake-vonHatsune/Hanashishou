// Hanashishou 話匠 — Daily Life / Getting around / Grab pickup (Malay version)
// Set in Malaysia. The driver speaks everyday spoken Malay (explained); the student's lines are standard Malay.
// Same scenes, tags and band rules as the English version (docs/AUTHORING.md).
//   normal exchange:  L1 {band <= 2}  L2 {band <= 3}  L3 {band >= 3}  L4 {band == 4}
//   stretch exchange: L1 {band == 1}  L2 {band <= 2}  L3 {band >= 2}  L4 {band >= 3}

VAR band = 2
VAR rel_driver = 0

=== s1_where_are_you ===
Telefon anda bunyi. Pemandu Grab anda sudah sampai. Sebelum buka sembang, cuba teka soalan pertama dia. #predict: first_question #vocab: sampai #vocab: teka
* [Anda di mana sekarang. #correct]
* [Cara anda bayar.]
* [Jalan mana dia mahu ikut.]
-
Pemandu: Saya dah sampai kat Pintu B. Bos kat mana? #note: pickup=Pintu B #explain: ms_dah_kat
Pemandu: Myvi warna perak, nombor plat VBK 2391. #note: car=Myvi warna perak #note: plate=VBK 2391 #vocab: nombor plat
Anda tengok atas. Papan tanda di atas tulis Pintu A. #explain: two_entrances #vocab: tengok #vocab: papan tanda
* {band <= 2} [Saya di Pintu A. #tone: neutral #lvl: 1 #ladder: tell_location #speak]
  Pemandu: Pintu A ya? Okey, tunggu.
* {band <= 3} [Maaf, saya di Pintu A, bukan Pintu B. #tone: warm #lvl: 2 #ladder: tell_location #speak]
  ~ rel_driver += 1
  Pemandu: Oh, Pintu A? Tak apa, tunggu kejap.
* {band >= 3} [Rasanya saya di pintu masuk yang satu lagi, Pintu A, sebelah bank. #tone: warm #lvl: 3 #ladder: tell_location #speak #vocab: pintu masuk]
  ~ rel_driver += 1
  Pemandu: Oh, sebelah bank. Okey, saya tahu. Tunggu kejap.
* {band == 4} [Maaf, nampaknya kita di pintu masuk yang berlainan. Saya di Pintu A, betul-betul di sebelah bank. #tone: warm #lvl: 4 #ladder: tell_location #speak #vocab: berlainan]
  ~ rel_driver += 1
  Pemandu: Ahh, lain pintu. Okey, okey, saya tahu bank tu. Tunggu kejap.
* [Pintu A. Datang sini. #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  Pemandu: Okey.
-
Pemandu senyap sekejap. Anda sudah cakap lokasi anda dengan jelas dan cepat. #vocab: senyap #pattern: clarification #framework: location_landmark_time
-> DONE

=== s2_meeting_point ===
Mesej baharu masuk.
Pemandu: Sori bos, Pintu A jalan sehala. Saya tak boleh berhenti situ, nanti pengawal halau. #explain: ms_sori_tak #vocab: sehala #vocab: pengawal
-> meeting_loop

= meeting_loop
{stopping:
- Pemandu: Bos boleh datang Pintu B tak? #loop: meeting_point #explain: ms_boleh_tak #stretch
- Pemandu: Jadi macam mana? Nak jumpa kat mana? #loop: meeting_point #stretch
- Pemandu: Sori, saya masih tak tahu nak tunggu kat mana. Bagi satu tempat, boleh? #loop: meeting_point #stretch
}
* [Mana-mana pun boleh. #tone: neutral #lvl: 1]
  Pemandu: Mana-mana? Mall ni besar sangat, bos. #explain: vague_answers
  -> meeting_loop
* [Tunggu saja. Saya datang. #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  Pemandu: Tunggu kat mana? Pintu B pun besar.
  -> meeting_loop
* [Saya cari awak. #tone: neutral #lvl: 1]
  Pemandu: Hmm, banyak kereta kat sini. Bos boleh jumpa ke?
  -> meeting_loop
+ {band == 1} [Saya jalan ke Pintu B. #tone: neutral #lvl: 1 #ladder: meeting_point #speak]
  -> agreed
+ {band <= 2} [Tak apa, saya jalan ke Pintu B. Boleh tunggu di sana? #tone: warm #lvl: 2 #ladder: meeting_point #speak #vocab: tunggu]
  ~ rel_driver += 1
  -> agreed
+ {band >= 2} [Tiada masalah, saya jalan ke Pintu B. Boleh tolong tunggu dekat tempat menunggu teksi? #tone: warm #lvl: 3 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed
+ {band >= 3} [Baiklah, saya datang ke Pintu B. Kalau encik tidak keberatan, tunggu di tempat menunggu teksi, ya? Saya sampai dalam tiga minit. #tone: warm #lvl: 4 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed

= agreed
Pemandu: Okey, saya tunggu kat tempat menunggu teksi, Pintu B. Tak payah kelam-kabut. #note: meet=tempat menunggu teksi #explain: ms_tak_payah #vocab: kelam-kabut
Hantar mesej pendek untuk sahkan. Bina ayat satu demi satu perkataan. #game: sentence_builder:grab_wait_front
Anda mula jalan. Rancangan yang kabur kini jadi satu tempat jumpa yang jelas. #vocab: kabur #vocab: jelas #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== s3_which_car ===
Anda sampai di Pintu B. Tiga kereta perak sedang tunggu dekat tempat menunggu teksi.
Pemandu: Saya dah ada kat sini. Kereta perak, nampak saya tak?
-> plate_check

= plate_check
Pemandu beri nombor plat apa tadi? #recall: plate
* [VKB 2391]
  Anda ketuk tingkap. Lelaki di dalam geleng kepala. Itu bukan kereta anda. #explain: check_plate #vocab: ketuk
  -> plate_check
* [VBK 2931]
  Anda lambai pada pemandu itu. Dia nampak keliru. Kereta yang salah. #explain: check_plate #vocab: lambai #vocab: keliru
  -> plate_check
+ [VBK 2391 #correct]
  Anda menyemak nombor plat: VBK 2391. Itulah kereta anda.
  -> in_the_car

= in_the_car
Pemandu: Sori ya, sana tak boleh berhenti. Kesian bos jalan jauh.
* {band <= 2} [Maaf. Terima kasih. #tone: neutral #lvl: 1 #ladder: apologise_thank #speak]
  Pemandu: Okey, tak ada masalah.
* {band <= 3} [Maaf kerana lambat. Terima kasih kerana datang. #tone: warm #lvl: 2 #ladder: apologise_thank #speak]
  ~ rel_driver += 1
  Pemandu: Tak ada hal, bos.
* {band >= 3} [Maaf atas salah faham tadi, dan terima kasih kerana menunggu. #tone: warm #lvl: 3 #ladder: apologise_thank #speak #vocab: salah faham]
  ~ rel_driver += 1
  Pemandu: Alah, tak apa. Hari-hari jadi macam ni kat sini.
* {band == 4} [Maaf atas salah faham tentang pintu tadi. Saya sangat menghargai encik sudi menunggu. #tone: warm #lvl: 4 #ladder: apologise_thank #speak #vocab: menghargai]
  ~ rel_driver += 1
  Pemandu: Alah, tak payah berterima kasih. Hari-hari jadi macam ni kat sini.
* [Maaf sangat-sangat. Saya betul-betul minta maaf. Maaf, saya buat susah. #tone: formal #lvl: 1]
  Pemandu: Alah, tak payah minta maaf banyak kali! #explain: apology_brief
* [Awak yang tunggu di pintu yang salah. #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  Pemandu: Hmm. Okey.
-
Lepas sampai, anda hantar ucapan terima kasih dalam aplikasi. Kali ini, bina ayat dari belakang. #game: sentence_builder:grab_thanks_back
{rel_driver >= 2: Pemandu: Terima kasih, bos! Lain kali tempah saya lagi, ya? Bagi lima bintang!|{rel_driver >= 0: Pemandu: Okey, terima kasih. Selamat jalan.|Pemandu: Okey.}}
Perjalanan habis dengan baik. Anda akui masalah, minta maaf sekali dan ucap terima kasih. #vocab: perjalanan #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
