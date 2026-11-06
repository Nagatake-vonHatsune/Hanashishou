// Hanashishou 話匠 — Daily Life / Shopping / Another size, please (Malay version, Starter)
// Ask for a bigger size, accept a different colour, then say they fit and thank the assistant.

VAR band = 2
VAR rel_assistant = 0

=== ss1_the_shoes ===
Anda suka sepasang kasut sukan putih. Anda cuba saiz 41, tapi kecil. #vocab: saiz
Pembantu Kedai: Hai! Macam mana?
* {band <= 2} [Kecil. Ada saiz 42? #tone: neutral #lvl: 1 #ladder: ask_size #speak #vocab: saiz]
* {band <= 3} [Kecil sikit. Ada saiz 42 untuk kasut ini? #tone: warm #lvl: 2 #ladder: ask_size #speak]
* {band >= 3} [Agak ketat. Boleh tolong semak kalau ada saiz 42? #tone: warm #lvl: 3 #ladder: ask_size #speak]
* {band == 4} [Malangnya, ia sedikit ketat. Bolehkah awak tolong semak sama ada saiz 42 masih ada? #tone: warm #lvl: 4 #ladder: ask_size #speak]
* [Kecil. Besar lagi. #tone: blunt #lvl: 1]
  ~ rel_assistant -= 1
  Pembantu Kedai: Besar lagi... saiz berapa? #explain: ask_for_a_size
-
Pembantu Kedai: Sekejap saya semak... Maaf, saiz 42 hanya ada hitam dalam stok. Putih tak ada. #note: shoe_colour=hanya ada hitam #vocab: stok
-> colour_loop

= colour_loop
{stopping:
- Pembantu Kedai: Hitam okey? #loop: colour #stretch #explain: decide_clearly
- Pembantu Kedai: Jadi, nak cuba yang hitam? #loop: colour #stretch
}
* [Hmm, mungkin. #tone: neutral #lvl: 1]
  Pembantu Kedai: Mungkin ya, atau mungkin tidak?
  -> colour_loop
* [Suka hatilah. #tone: blunt #lvl: 1]
  ~ rel_assistant -= 1
  Pembantu Kedai: Erm... saya anggap itu ya?
  -> colour_loop
+ {band == 1} [Okey. Saya cuba yang hitam. #tone: warm #lvl: 1 #ladder: decide_colour #speak #vocab: cuba]
  -> bring
+ {band <= 2} [Okey, hitam pun boleh. Boleh saya cuba? #tone: warm #lvl: 2 #ladder: decide_colour #speak #vocab: cuba]
  -> bring
+ {band >= 2} [Tak apa, saya cuba yang hitam saiz 42, ya. #tone: warm #lvl: 3 #ladder: decide_colour #speak]
  -> bring
+ {band >= 3} [Sebenarnya hitam pun sesuai. Bolehkah saya mencuba saiz 42? #tone: warm #lvl: 4 #ladder: decide_colour #speak]
  -> bring

= bring
~ rel_assistant += 1
Pembantu Kedai: Boleh, sekejap ya!
Anda minta satu saiz, kemudian setuju dengan warna lain dengan jelas. #pattern: request #framework: order_item_detail
-> DONE

=== ss2_the_fit ===
Pembantu kedai itu datang semula dengan sebuah kotak.
-> colour_check

= colour_check
Saiz 42 ada warna apa? #recall: shoe_colour
* [Hanya ada putih]
  Putih itu masalahnya. Semak nota anda. #explain: check_notes
  -> colour_check
* [Hanya ada coklat]
  Bukan coklat. Semak nota anda. #explain: check_notes
  -> colour_check
+ [Hanya ada hitam #correct]
  -> fit

= fit
Anda pakai dan jalan sikit. Rasa sangat selesa.
Pembantu Kedai: Yang ini macam mana?
* {band <= 2} [Bagus! Saya ambil. Terima kasih. #tone: warm #lvl: 1 #ladder: say_fit #speak]
* {band <= 3} [Saiz ini muat. Saya ambil, terima kasih! #tone: warm #lvl: 2 #ladder: say_fit #speak #vocab: muat]
* {band >= 3} [Yang ini muat betul-betul. Saya ambil. Terima kasih sebab tolong semak! #tone: warm #lvl: 3 #ladder: say_fit #speak #vocab: muat]
* {band == 4} [Ia muat dengan sempurna. Saya ambil yang ini; terima kasih banyak kerana menyemak stok di belakang. #tone: warm #lvl: 4 #ladder: say_fit #speak #vocab: muat]
* [Okey. Bayar. #tone: blunt #lvl: 1]
  Pembantu Kedai: Oh... kaunter di sana.
-
Pembantu Kedai: Pilihan yang bagus! Kaunter di sini.
Sebut apa yang anda minta. Susun ikut urutan. #game: phrase_fit:shoe_request
Anda sebut kasut itu muat, dan ucap terima kasih untuk apa yang dia buat. #pattern: thanks #framework: thank_specific_impact
-> DONE
