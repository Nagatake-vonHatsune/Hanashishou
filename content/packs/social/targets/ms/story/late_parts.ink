// Hanashishou 話匠 — Social / Special guests / The late parts (Malay version)
// Your friend's motors are late, and she's busy welding. Chase the supplier politely, pin down a real date, then give her the short version.

VAR band = 2
VAR rel_inventor = 0

=== lp1_the_call ===
Bengkel kawan anda. Dua ratus motor kecil untuk dron dia sepatutnya sampai hari Isnin. Sekarang hari Rabu. Dia sibuk kimpal sesuatu, jadi dia bagi telefon kepada anda untuk call pembekal. #vocab: pembekal
Pereka: Nombor pesanan JX-42! Cakap elok-elok, tapi dapatkan tarikh. Tarikh yang betul! #note: order_no=JX-42
Encik Kumar: Kumar Parts, selamat pagi.
* {band <= 2} [Helo. Pesanan kami JX-42 lewat. Patut sampai hari Isnin. #tone: neutral #lvl: 1 #ladder: chase_order #speak]
* {band <= 3} [Selamat pagi. Saya call tentang pesanan JX-42. Patut sampai hari Isnin, tapi belum sampai lagi. #tone: warm #lvl: 2 #ladder: chase_order #speak]
* {band >= 3} [Selamat pagi. Saya menelefon tentang pesanan JX-42. Ia sepatutnya sampai hari Isnin, tetapi kami belum menerimanya. Boleh encik semak? #tone: warm #lvl: 3 #ladder: chase_order #speak]
* {band == 4} [Selamat pagi. Saya ingin bertanya lanjut tentang pesanan JX-42, yang sepatutnya tiba pada hari Isnin. Kami masih belum menerimanya, jadi saya harap encik dapat menyemaknya. #tone: warm #lvl: 4 #ladder: chase_order #speak #vocab: bertanya lanjut]
* [Mana pesanan kami? #tone: blunt #lvl: 1]
  Encik Kumar: Pesanan yang mana? Kami ada ramai pelanggan. #explain: chase_politely
-
-> date_loop

= date_loop
{stopping:
- Encik Kumar: Ah, JX-42. Maaf, barang dari kilang lambat. Mungkin minggu depan. #loop: date #stretch #explain: firm_date
- Encik Kumar: Minggu depan, patutnya. #loop: date #stretch
- Encik Kumar: Susah nak cakap. #loop: date #stretch
}
* [Okey, minggu depan. #tone: neutral #lvl: 1]
  Pereka: (dari balik topeng) "Minggu depan" bukan tarikh! Isnin? Jumaat? Tanya! #explain: firm_date
  -> date_loop
* [Cepat sikit, tolong. #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  Encik Kumar: Saya pun nak cepat, tapi kilang itu kilang.
  -> date_loop
+ {band == 1} [Hari apa minggu depan? #tone: warm #lvl: 1 #ladder: pin_down_date #speak]
  -> pinned
+ {band <= 2} [Boleh encik bagi satu hari? Kami perlu motor itu untuk demo. #tone: warm #lvl: 2 #ladder: pin_down_date #speak]
  -> pinned
+ {band >= 2} [Boleh encik beri tarikh yang tepat? Kami perlukan motor itu sebelum demo pada 20 hari bulan. #tone: warm #lvl: 3 #ladder: pin_down_date #speak]
  -> pinned
+ {band >= 3} [Saya faham. Namun, bolehkah encik memberikan tarikh yang muktamad? Kami perlu menerimanya sebelum demo pada 20 hari bulan. #tone: warm #lvl: 4 #ladder: pin_down_date #speak]
  -> pinned

= pinned
Encik Kumar: Okey, saya semak... Selasa, 17 hari bulan, sebelum tengah hari. Saya hantar nombor penjejakan nanti. #note: new_date=Selasa, 17 hari bulan, sebelum tengah hari
Anda minta satu perkara yang jelas, beri sebab, dan sebut bila. #pattern: request #framework: request_reason_deadline
-> DONE

=== lp2_the_report ===
Kawan anda angkat topeng kimpalan dia. Ada jelaga di hidung.
Pereka: Jadiii? Cerita semua. Versi pendek!
-> date_check

= date_check
Bila motor itu akan sampai? #recall: new_date
* [Minggu depan, mungkin]
  Itu jawapan pertama dia. Anda dapat tarikh yang betul. Semak nota anda. #explain: check_notes
  -> date_check
* [Jumaat, 20 hari bulan]
  20hb ialah hari demo. Semak nota anda. #explain: check_notes
  -> date_check
+ [Selasa, 17 hari bulan, sebelum tengah hari #correct]
  -> brief

= brief
~ rel_inventor += 1
* {band <= 2} [Motor sampai hari Selasa, 17hb. Sebelum tengah hari. #tone: warm #lvl: 1 #ladder: brief_inventor #speak]
* {band <= 3} [Berita baik: motor sampai hari Selasa 17hb, sebelum tengah hari. Dia akan hantar nombor penjejakan. #tone: warm #lvl: 2 #ladder: brief_inventor #speak]
* {band >= 3} [Versi pendek: barang dari kilang lambat, tapi motor akan tiba hari Selasa 17hb, sebelum tengah hari. Tiga hari sebelum demo. #tone: warm #lvl: 3 #ladder: brief_inventor #speak]
* {band == 4} [Ringkasnya: kilang menyebabkan kelewatan, tetapi mereka sudah berjanji untuk Selasa 17hb, sebelum tengah hari, jadi kita ada ruang tiga hari sebelum demo. #tone: warm #lvl: 4 #ladder: brief_inventor #speak #vocab: ringkasnya]
* [Selasa. Siap. #tone: blunt #lvl: 1]
  Pereka: Selasa MANA? Selasa ini? Pagi? Butiran, butiran!
-
Pereka: Tiga hari sebelum demo! Awak memang terbaik. Kopi saya belanja!
Minta nombor penjejakan daripada Encik Kumar. Bina ayat satu demi satu perkataan. #game: sentence_builder:parts_tracking_front
Anda bagi versi pendek: apa yang jadi, tarikh baru, dan apa maknanya. #pattern: description #framework: present_past_future
-> DONE
