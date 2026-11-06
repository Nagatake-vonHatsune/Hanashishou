// Hanashishou 話匠 — Home and Condo / Living in a condo / A parcel at the guardhouse (Malay version, Starter)
// Collect a parcel: give your unit number clearly, then check that you got everything.

VAR band = 2
VAR rel_guard = 0

=== gp1_the_parcel ===
Telefon anda bunyi: "Bungkusan anda sudah sampai di pondok pengawal." Lepas makan malam, anda turun.
Pengawal: Ya? Boleh saya tolong?
* {band <= 2} [Helo. Barang saya ada di sini. Boleh saya ambil? #tone: warm #lvl: 1 #ladder: ask_parcel #speak #vocab: ambil]
* {band <= 3} [Hai, saya rasa barang saya ada di sini. Boleh saya ambil? #tone: warm #lvl: 2 #ladder: ask_parcel #speak #vocab: ambil]
* {band >= 3} [Hai, saya dapat notifikasi yang barang saya ditinggalkan di sini. Boleh saya ambil? #tone: warm #lvl: 3 #ladder: ask_parcel #speak #vocab: notifikasi]
* {band == 4} [Hai, saya menerima notifikasi bahawa ada barang ditinggalkan untuk saya di sini. Bolehkah saya mengambilnya? #tone: warm #lvl: 4 #ladder: ask_parcel #speak #vocab: notifikasi]
* [Barang. Bagi saya. #tone: blunt #lvl: 1]
  ~ rel_guard -= 1
  Pengawal: Bagi apa? Barang siapa? #explain: give_your_unit
-
-> unit_loop

= unit_loop
{stopping:
- Pengawal: Okey. Unit mana? #loop: unit #stretch #explain: give_your_unit
- Pengawal: Saya perlu nombor unit, boss. #loop: unit #stretch
}
* [Bangunan yang tinggi. #tone: neutral #lvl: 1]
  Pengawal: Ada empat bangunan tinggi di sini!
  -> unit_loop
* [Nama saya ada atas kotak. #tone: neutral #lvl: 1]
  Pengawal: Ada seratus kotak di sini. Nombor unit, tolong.
  -> unit_loop
+ {band == 1} [Unit B-12-3. #tone: warm #lvl: 1 #ladder: give_unit #speak #vocab: unit]
  -> found
+ {band <= 2} [Untuk Unit B-12-3, ya. #tone: warm #lvl: 2 #ladder: give_unit #speak #vocab: unit]
  -> found
+ {band >= 2} [Untuk Unit B-12-3. Blok B, tingkat dua belas. #tone: warm #lvl: 3 #ladder: give_unit #speak #vocab: unit]
  -> found
+ {band >= 3} [Sepatutnya atas nama Unit B-12-3; iaitu Blok B, tingkat dua belas, unit tiga. #tone: warm #lvl: 4 #ladder: give_unit #speak #vocab: unit]
  -> found

= found
~ rel_guard += 1
Pengawal: B-12-3... ya! Ada dua kotak: satu besar, satu kecil. #note: parcels=dua kotak
Anda bagi satu maklumat yang dia perlu, dengan jelas. #pattern: request #framework: what_where_how
-> DONE

=== gp2_the_boxes ===
Pengawal itu bagi kotak yang besar. Lepas itu dia duduk semula.
-> parcel_check

= parcel_check
Berapa kotak anda ada? #recall: parcels
* [Satu kotak]
  Dia kata lebih. Semak nota anda. #explain: check_notes
  -> parcel_check
* [Tiga kotak]
  Dia kata kurang. Semak nota anda. #explain: check_notes
  -> parcel_check
+ [Dua kotak #correct]
  -> second

= second
* {band <= 2} [Maaf. Saya ada dua kotak, kan? #tone: warm #lvl: 1 #ladder: ask_second #speak]
* {band <= 3} [Maaf, saya rasa ada dua kotak. Yang kecil di mana? #tone: warm #lvl: 2 #ladder: ask_second #speak]
* {band >= 3} [Maaf, saya rasa ada dua kotak untuk saya: satu besar dan satu kecil? #tone: warm #lvl: 3 #ladder: ask_second #speak]
* {band == 4} [Maaf, sekadar memastikan: rasanya sepatutnya ada dua, kotak besar dan satu lagi yang lebih kecil? #tone: warm #lvl: 4 #ladder: ask_second #speak]
* [Mana satu lagi? #tone: blunt #lvl: 1]
  Pengawal: Aiyo, sabar, saya tengah cari.
-
Pengawal: Ah ya, maaf! Yang kecil ini. Selamat malam!
Ucap selamat malam kepada pengawal. Bina ayat dari belakang. #game: sentence_builder:guard_goodnight_back
Anda ingat semula apa yang dia kata, dan minta satu perkara yang jelas. #pattern: request #framework: acknowledge_remind_ask
-> DONE
