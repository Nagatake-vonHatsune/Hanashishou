// Hanashishou 話匠 — Home and Condo / Visitor parking (Malay version)

VAR band = 2
VAR rel_guard = 0

=== v1_at_the_gate ===
Ibu bapa anda datang ke rumah hari Sabtu. Ayah anda hantar nombor kereta: WVA 8812. Anda turun ke pondok pengawal. #note: plate=WVA 8812 #vocab: pondok pengawal
Pengawal: Ya, bos? Boleh saya tolong? #explain: msian_boss
* {band <= 2} [Ibu bapa saya datang hari Sabtu. Boleh mereka parkir sini? #tone: neutral #lvl: 1 #ladder: register_visitor #speak]
* {band <= 3} [Ibu bapa saya datang hari Sabtu. Boleh saya daftar kereta mereka untuk parkir pelawat? #tone: warm #lvl: 2 #ladder: register_visitor #speak #vocab: pelawat]
* {band >= 3} [Hai, ibu bapa saya akan datang hari Sabtu. Boleh saya mendaftarkan kereta mereka untuk parkir pelawat? #tone: warm #lvl: 3 #ladder: register_visitor #speak]
* {band == 4} [Hai, ibu bapa saya akan melawat Sabtu ini. Bolehkah saya mendaftarkan kereta mereka lebih awal untuk parkir pelawat? #tone: warm #lvl: 4 #ladder: register_visitor #speak]
* [Parkir. Sabtu. #tone: blunt #lvl: 1]
  Pengawal: Parkir untuk siapa? #explain: one_word_answers
-
-> plate_loop

= plate_loop
{stopping:
- Pengawal: Okey. Nombor kereta? #loop: plate #stretch #explain: spell_plates
- Pengawal: Maaf, W... B? Ulang lagi? #loop: plate #stretch
- Pengawal: Perlahan sikit, bos. Satu-satu huruf. #loop: plate #stretch
}
* [WVA8812! #tone: neutral #lvl: 1]
  Pengawal: W-B-A... lapan-satu-dua? Laju sangat, bos. #explain: spell_plates
  -> plate_loop
* [Ada dalam telefon saya. #tone: neutral #lvl: 1]
  Pengawal: Saya tak nampak telefon awak dari sini. Sebut, ya. #explain: spell_plates
  -> plate_loop
+ {band == 1} [W, V, A, lapan, lapan, satu, dua. #tone: warm #lvl: 1 #ladder: spell_plate #speak]
  -> written
+ {band <= 2} [W, V, A, kemudian lapan, lapan, satu, dua. #tone: warm #lvl: 2 #ladder: spell_plate #speak]
  -> written
+ {band >= 2} [W untuk Whiskey, V untuk Victor, A untuk Alpha, kemudian lapan, lapan, satu, dua. #tone: warm #lvl: 3 #ladder: spell_plate #speak]
  -> written
+ {band >= 3} [Boleh: W untuk Whiskey, V untuk Victor, A untuk Alpha, kemudian lapan berganda, satu, dua. #tone: warm #lvl: 4 #ladder: spell_plate #speak]
  -> written

= written
~ rel_guard += 1
Pengawal: W-V-A 8-8-1-2. Okey, sudah daftar!
Anda eja nombor itu satu demi satu, dengan perkataan untuk huruf yang mudah salah dengar. #pattern: clarification #framework: spell_it_out
-> DONE

=== v2_the_rules ===
Pengawal: Pelawat parkir di petak V1 hingga V10. Maksimum 4 jam. Lepas itu, palang akan caj RM20. #note: hours=4 jam #explain: condo_visitors
-> rules_check

= rules_check
Hari Sabtu. Ayah anda telefon dari kereta. Ayah: Berapa lama kami boleh parkir? #recall: hours
* [2 jam]
  Macam pendek. Semak nota dulu sebelum jawab. #explain: check_notes
  -> rules_check
* [Sepanjang hari]
  Nanti dia kena bayar RM20. Semak nota anda. #explain: check_notes
  -> rules_check
+ [4 jam #correct]
  4 jam: cukup masa untuk makan tengah hari.
  -> thanks

= thanks
Semasa keluar, anda lalu di pondok pengawal.
* {band <= 2} [Terima kasih sebab tolong saya hari Sabtu. #tone: warm #lvl: 1 #ladder: thank_guard #speak]
* {band <= 3} [Terima kasih sebab daftar kereta itu. Ibu bapa saya senang jumpa petak parkir. #tone: warm #lvl: 2 #ladder: thank_guard #speak]
* {band >= 3} [Terima kasih kerana uruskan parkir itu. Ibu bapa saya terus jumpa petak pelawat. #tone: warm #lvl: 3 #ladder: thank_guard #speak]
* {band == 4} [Terima kasih kerana menguruskan parkir pada hari Sabtu; ibu bapa saya terus menemui petak pelawat, jadi lawatan mereka jauh lebih mudah. #tone: warm #lvl: 4 #ladder: thank_guard #speak]
-
Ucap selamat tinggal. Bina ayat satu demi satu perkataan. #game: sentence_builder:guard_thanks_front
{rel_guard >= 1: Pengawal: Sama-sama, bos! Bila-bila masa.|Pengawal: Okey.}
Anda ucap terima kasih untuk apa yang dia buat, dan bagaimana ia tolong anda. #pattern: thanks #framework: thank_specific_impact
-> DONE
