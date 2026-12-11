// Hanashishou 話匠 — Office / Working with colleagues / Calling in sick (Malay version)

VAR band = 2
VAR rel_lim = 0

=== sd1_the_message ===
Pukul 7 pagi. Anda bangun dengan demam 38.5°C. Anda perlu hantar mesej kepada pengurus anda, Encik Lim. Teka: apa yang mesej itu perlu ada? #predict: sick_message
* [Anda sakit, anda tak dapat datang, dan kerja apa yang penting hari ini #correct]
* [Cerita panjang tentang setiap simptom]
* [Tiada apa-apa: jangan datang saja]
-
* {band <= 2} [Selamat pagi, Encik Lim. Saya sakit hari ini. Saya tak boleh datang kerja. #tone: neutral #lvl: 1 #ladder: sick_message #speak]
* {band <= 3} [Selamat pagi, Encik Lim. Saya demam, jadi saya tak dapat masuk pejabat hari ini. Maaf. #tone: warm #lvl: 2 #ladder: sick_message #speak]
* {band >= 3} [Selamat pagi, Encik Lim. Saya bangun dengan demam, jadi saya tidak dapat masuk hari ini. Saya akan pantau e-mel. #tone: warm #lvl: 3 #ladder: sick_message #speak #vocab: pantau]
* {band == 4} [Selamat pagi, Encik Lim. Maaf, saya diserang demam dan tidak dapat hadir hari ini. Saya akan menyemak e-mel apabila boleh dan memaklumkan perkembangan esok. #tone: warm #lvl: 4 #ladder: sick_message #speak]
* [Hari ini tak datang. #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  Encik Lim: ...Okey. Awak tak apa-apa? #explain: sick_message_tips
-
Encik Lim: Semoga cepat sembuh. Tapi laporan pelanggan perlu dihantar pukul 3 petang ini. Siapa boleh siapkan? #note: due=3 petang
-> cover_loop

= cover_loop
{stopping:
- Encik Lim: Ada cadangan? #loop: cover #stretch #explain: suggest_cover
- Encik Lim: Saya perlukan satu nama. Siapa kenal pelanggan ini? #loop: cover #stretch
}
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Encik Lim: Hmm. Cuba fikir. Siapa pernah kerja dengan mereka? #explain: suggest_cover
  -> cover_loop
* [Saya buat malam ini. #tone: neutral #lvl: 1]
  Encik Lim: Malam terlalu lewat. Laporan itu perlu siap pukul 3 petang. #explain: suggest_cover
  -> cover_loop
+ {band == 1} [Daniel boleh buat. Nota saya ada dalam folder kongsi. #tone: warm #lvl: 1 #ladder: suggest_cover #speak]
  -> agreed
+ {band <= 2} [Boleh Daniel tolong buat? Nota saya ada dalam folder kongsi. #tone: warm #lvl: 2 #ladder: suggest_cover #speak #vocab: folder kongsi]
  -> agreed
+ {band >= 2} [Daniel kenal pelanggan itu, jadi dia boleh menyiapkannya. Draf dan nota saya ada dalam folder kongsi. #tone: warm #lvl: 3 #ladder: suggest_cover #speak]
  -> agreed
+ {band >= 3} [Daniel paling sesuai; dia kenal pelanggan itu. Semua yang dia perlukan ada dalam folder kongsi, dan saya sudah menandakan dua bahagian terakhir. #tone: warm #lvl: 4 #ladder: suggest_cover #speak]
  -> agreed

= agreed
~ rel_lim += 1
Encik Lim: Idea yang baik. Mesej dia. Dan rehat!
Anda beritahu anda sakit, kemudian cari jalan keluar untuk masalah itu. #pattern: request #framework: request_reason_deadline
-> DONE

=== sd2_the_handover ===
Anda hantar mesej kepada Daniel dari katil.
-> due_check

= due_check
Semak dulu: bila laporan itu perlu siap? #recall: due
* [5 petang]
  Terlalu lewat: pelanggan akan tunggu. Semak nota anda. #explain: check_notes
  -> due_check
* [Esok]
  Bukan, hari ini. Semak nota anda. #explain: check_notes
  -> due_check
+ [3 petang #correct]
  Pukul 3 petang hari ini. Daniel perlu tahu.
  -> handover

= handover
Susun mesej serahan tugas ini. #game: phrase_fit:handover_order
Daniel: Tak ada masalah! Saya dah buka folder itu. Rehatlah, saya uruskan.
* {band <= 2} [Terima kasih, Daniel. Awak banyak tolong saya. #tone: warm #lvl: 1 #ladder: thank_cover #speak]
* {band <= 3} [Terima kasih banyak, Daniel. Awak betul-betul tolong saya hari ini. #tone: warm #lvl: 2 #ladder: thank_cover #speak]
* {band >= 3} [Terima kasih kerana ambil alih tugas ini, Daniel. Saya terhutang budi. Saya belanja makan tengah hari bila saya balik. #tone: warm #lvl: 3 #ladder: thank_cover #speak #vocab: terhutang budi]
* {band == 4} [Saya sangat menghargai bantuan awak, Daniel; awak telah meringankan beban fikiran saya. Makan tengah hari saya belanja apabila saya kembali. #tone: warm #lvl: 4 #ladder: thank_cover #speak]
-
Daniel: Setuju! Sembuh dulu!
Anda serah tugas dengan jelas: apa, bila, dan di mana semuanya. Kemudian anda ucap terima kasih dengan betul. #pattern: thanks #framework: thank_specific_impact
-> DONE
