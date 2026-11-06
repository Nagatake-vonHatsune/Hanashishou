// Hanashishou 話匠 — Daily Life / Getting around / Asking the way (Malay version, Starter)
// Ask a stranger the way to the station, check the directions, then thank her.

VAR band = 2
VAR rel_aunty = 0

=== ad1_the_question ===
Anda baru pindah ke kawasan ini. Anda perlu ke stesen LRT, tapi bateri telefon habis. Ada seorang mak cik di perhentian bas.
* {band <= 2} [Maaf, mak cik. Stesen LRT di mana? #tone: warm #lvl: 1 #ladder: ask_way #speak]
* {band <= 3} [Maaf, mak cik. Boleh tunjuk jalan ke stesen LRT? #tone: warm #lvl: 2 #ladder: ask_way #speak #vocab: tunjuk jalan]
* {band >= 3} [Maaf mengganggu, mak cik. Boleh tunjukkan saya jalan ke stesen LRT? #tone: warm #lvl: 3 #ladder: ask_way #speak]
* {band == 4} [Maaf mengganggu, mak cik. Mak cik tahu tak jalan ke stesen LRT? Bateri telefon saya baru sahaja habis. #tone: warm #lvl: 4 #ladder: ask_way #speak]
* [LRT mana? #tone: blunt #lvl: 1]
  ~ rel_aunty -= 1
  Mak Cik: Amboi, cakaplah "maaf" dulu. #explain: ask_a_stranger
-
Mak Cik: LRT? Senang saja. Jalan terus, lepas itu belok kiri di bank. Lebih kurang lima minit. #note: way=belok kiri di bank #vocab: belok
-> check_loop

= check_loop
{stopping:
- Mak Cik: Faham tak? #loop: check_way #stretch #explain: say_it_back
- Mak Cik: Cuba ulang. Belok di mana? #loop: check_way #stretch
}
* [Ya, ya. #tone: neutral #lvl: 1]
  Mak Cik: Betul ke? Ramai orang sesat di sini.
  -> check_loop
* [Hah? #tone: blunt #lvl: 1]
  Mak Cik: Mak cik cakap sekali lagi: terus, lepas itu kiri di bank.
  -> check_loop
+ {band == 1} [Terus, kemudian kiri di bank? #tone: warm #lvl: 1 #ladder: check_way #speak]
  -> correct
+ {band <= 2} [Jadi saya jalan terus, dan belok kiri di bank? #tone: warm #lvl: 2 #ladder: check_way #speak #vocab: belok]
  -> correct
+ {band >= 2} [Saya nak pastikan: jalan terus, kemudian belok kiri di bank, betul? #tone: warm #lvl: 3 #ladder: check_way #speak]
  -> correct
+ {band >= 3} [Maksudnya, saya teruskan berjalan dan membelok ke kiri di bank. Betul begitu, mak cik? #tone: warm #lvl: 4 #ladder: check_way #speak]
  -> correct

= correct
~ rel_aunty += 1
Mak Cik: Betul! Stesen itu sebelah bank.
Anda minta maaf, tanya satu soalan yang jelas, dan ulang arah itu. #pattern: clarification #framework: excuse_ask_thank
-> DONE

=== ad2_the_station ===
Anda jalan terus. Ada sekolah, bank dan kedai.
-> way_check

= way_check
Di mana anda belok? #recall: way
* [Belok kanan di bank]
  Bukan kanan. Semak nota anda. #explain: check_notes
  -> way_check
* [Belok kiri di sekolah]
  Bukan sekolah. Semak nota anda. #explain: check_notes
  -> way_check
+ [Belok kiri di bank #correct]
  -> found

= found
Anda jumpa stesen itu. Di platform, anda nampak mak cik itu lagi!
Mak Cik: Eh, dah jumpa!
* {band <= 2} [Ya! Terima kasih, mak cik! #tone: warm #lvl: 1 #ladder: thank_stranger #speak]
* {band <= 3} [Ya, terima kasih banyak! Arah mak cik sangat jelas. #tone: warm #lvl: 2 #ladder: thank_stranger #speak #vocab: arah]
* {band >= 3} [Dah, terima kasih kepada mak cik! Senang sangat nak cari. #tone: warm #lvl: 3 #ladder: thank_stranger #speak]
* {band == 4} [Sudah! Arah mak cik sangat tepat; kalau tidak, saya pasti sudah sesat. #tone: warm #lvl: 4 #ladder: thank_stranger #speak #vocab: arah]
* [Ya. #tone: blunt #lvl: 1]
  Mak Cik: Hmm. Okeylah.
-
Mak Cik: Baguslah. Hati-hati!
Kawan anda datang nanti. Hantar arah kepada dia. Susun ikut urutan. #game: phrase_fit:directions_message
Anda ucap terima kasih untuk apa yang dia buat. #pattern: thanks #framework: thank_specific_impact
-> DONE
