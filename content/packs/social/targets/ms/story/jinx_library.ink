// Hanashishou 話匠 — Social Life / Jinx moments / Quiet, please (Malay version; a chaotic inventor friend)
// Ask a restless friend to keep it down in a library, then apologise to the librarian and book a room.

VAR band = 2
VAR rel_jinx = 0

=== li1_shh ===
Sabtu petang di perpustakaan bandar. Anda ulang kaji untuk peperiksaan dengan kumpulan belajar anda. Salah seorang ialah Jinx, pelajar kejuruteraan yang boleh baiki apa saja kecuali tumpuannya sendiri. Lima minit kemudian, dia sudah bosan. #explain: about_jinx
-> quiet_loop

= quiet_loop
{stopping:
- Jinx nyanyi kecil. Kuat. Lelaki di meja sebelah angkat muka. #loop: quiet #stretch #explain: quiet_please
- Jinx lipat kapal terbang kertas dan baling ke seberang bilik. Satu jatuh dalam kopi orang. #loop: quiet #stretch
- Jinx tengok video bangunan diletupkan, dengan bunyi kuat. #loop: quiet #stretch
}
* [Haha, Jinx. #tone: neutral #lvl: 1]
  Jinx: Haha, kan? Tengok yang ini! #explain: quiet_please
  -> quiet_loop
* [Diamlah, Jinx. #tone: blunt #lvl: 1]
  ~ rel_jinx -= 1
  Jinx: Wah. Okey. Kasarnya. #explain: quiet_please
  -> quiet_loop
+ {band == 1} [Jinx, tolong senyap. Orang tengah ulang kaji. #tone: warm #lvl: 1 #ladder: ask_quiet #speak]
  -> deal
+ {band <= 2} [Jinx, boleh perlahan sikit? Orang di sini tengah ulang kaji. #tone: warm #lvl: 2 #ladder: ask_quiet #speak]
  -> deal
+ {band >= 2} [Jinx, boleh perlahankan suara sedikit? Orang sedang cuba belajar. Kita berehat di luar sepuluh minit lagi. #tone: warm #lvl: 3 #ladder: ask_quiet #speak #vocab: perlahankan]
  -> deal
+ {band >= 3} [Psst, Jinx: boleh rendahkan suara sedikit? Semua orang dalam mod peperiksaan. Beri saya sepuluh minit, kemudian kita berehat di luar, setuju? #tone: warm #lvl: 4 #ladder: ask_quiet #speak #vocab: mod peperiksaan]
  -> deal

= deal
~ rel_jinx += 1
Jinx: Yelah. Sepuluh minit. Saya kira. Kuat-kuat. ...Gurau! #note: break=sepuluh minit
Anda cakap apa yang anda perlu, kenapa, dan bila boleh rehat. #pattern: request #framework: request_reason_deadline
-> DONE

=== li2_the_librarian ===
Dah lambat. Pustakawan sedang jalan ke arah anda.
Pustakawan: Maaf. Semuanya okey? Ini kawasan senyap. #explain: library_rules
* {band <= 2} [Maaf. Kami akan senyap. #tone: warm #lvl: 1 #ladder: apologise_noise #speak]
* {band <= 3} [Maaf sebab bising. Kami akan lebih senyap. #tone: warm #lvl: 2 #ladder: apologise_noise #speak]
* {band >= 3} [Maaf tentang itu. Rakan sekelas saya agak teruja. Kami akan perlahankan suara. #tone: warm #lvl: 3 #ladder: apologise_noise #speak #vocab: teruja]
* {band == 4} [Saya benar-benar minta maaf; kami terbawa-bawa tadi. Kami akan menjaga suara mulai sekarang, dan terima kasih kerana menegur. #tone: warm #lvl: 4 #ladder: apologise_noise #speak #vocab: terbawa-bawa]
* [Bukan saya. #tone: blunt #lvl: 1]
  Pustakawan: Hmm. Baiklah, tolong senyap, ya. #explain: library_rules
-
Pustakawan: Kalau nak berbincang, boleh tempah bilik perbincangan di tingkat atas. Tutup pukul 8 malam. #note: closing=8 malam #vocab: bilik perbincangan
Jinx: Bilik yang saya boleh bercakap? Tempah. Tempah sekarang!
-> closing_check

= closing_check
Jinx: Sekejap, tutup pukul berapa? Saya kena rancang snek. #recall: closing
* [6 petang]
  Jinx: Enam? Awalnya! ...Betul ke? Semak nota awak. #explain: check_notes
  -> closing_check
* [9 malam]
  Jinx: Sembilan? Rasanya dia tak cakap sembilan. #explain: check_notes
  -> closing_check
+ [8 malam #correct]
  Jinx: Lapan! Banyak masa untuk snek.
  -> book

= book
Minta bilik itu daripada pustakawan. Bina ayat perkataan demi perkataan. #game: sentence_builder:library_room_front
{rel_jinx >= 1: Jinx: Bilik untuk dua orang, ada papan putih, dan saya boleh lukis? Perpustakaan terbaik!|Jinx: Okey, sebenarnya boleh tahan juga.}
Anda sebut masalahnya, minta maaf sekali, dan ucap terima kasih. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
