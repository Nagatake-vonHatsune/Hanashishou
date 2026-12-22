// Hanashishou 話匠 — Social / On stage / The drinks run (Malay version, Starter)
// After rehearsal, your friend the singer asks you to buy bubble tea. Repeat her order, order it clearly at the shop, then hand it over.

VAR band = 2
VAR rel_singer = 0

=== dr1_the_order ===
Kawan anda, seorang penyanyi, ada konsert esok. Lepas raptai yang panjang, semua orang dahaga. #vocab: raptai
Penyanyi: Boleh tolong beli air? Untuk saya, teh susu gula perang, kurang manis, tanpa ais. Air sejuk tak bagus untuk suara saya! #note: singer_drink=kurang manis, tanpa ais
* {band <= 2} [Okey! Teh susu gula perang. Kurang manis, tanpa ais. #tone: warm #lvl: 1 #ladder: repeat_order #speak #vocab: gula perang]
* {band <= 3} [Boleh! Teh susu gula perang, kurang manis, tanpa ais, kan? #tone: warm #lvl: 2 #ladder: repeat_order #speak #vocab: tanpa ais]
* {band >= 3} [Boleh sangat! Jadi, teh susu gula perang yang kurang manis dan tanpa ais? #tone: warm #lvl: 3 #ladder: repeat_order #speak #vocab: gula perang]
* {band == 4} [Dengan senang hati! Jadi, satu teh susu gula perang, kurang manis dan tanpa ais langsung, betul? #tone: warm #lvl: 4 #ladder: repeat_order #speak #vocab: tanpa ais]
* [Okey. #tone: blunt #lvl: 1]
  ~ rel_singer -= 1
  Penyanyi: Erm... awak ingat, kan? #explain: repeat_an_order
-
Di kedai bubble tea, barisan panjang. Akhirnya tiba giliran anda.
-> shop_loop

= shop_loop
{stopping:
- Pekerja: Seterusnya! Nak apa? Tahap gula berapa? #loop: order #stretch #explain: sugar_and_ice
- Pekerja: Maaf, gula dan ais? #loop: order #stretch
}
* [Buat sedap-sedap. #tone: neutral #lvl: 1]
  Pekerja: Sedap macam mana? Gula kosong, suku, separuh atau penuh?
  -> shop_loop
* [Apa-apa saja. #tone: blunt #lvl: 1]
  Pekerja: Apa-apa? Jadi gula biasa, ais biasa?
  -> shop_loop
+ {band == 1} [Satu teh susu gula perang. Kurang manis, tanpa ais. #tone: warm #lvl: 1 #ladder: order_drink #speak]
  -> ordered
+ {band <= 2} [Satu teh susu gula perang, ya. Kurang manis dan tanpa ais. #tone: warm #lvl: 2 #ladder: order_drink #speak]
  -> ordered
+ {band >= 2} [Boleh saya dapatkan satu teh susu gula perang? Kurang manis dan tanpa ais. #tone: warm #lvl: 3 #ladder: order_drink #speak]
  -> ordered
+ {band >= 3} [Saya mahu memesan satu teh susu gula perang. Gula suku sahaja, dan tanpa ais langsung. #tone: warm #lvl: 4 #ladder: order_drink #speak]
  -> ordered

= ordered
Pekerja: Okey, lima minit!
Anda sebut apa yang anda nak, macam mana anda nak, dan tolong. #pattern: request #framework: order_item_detail
-> DONE

=== dr2_the_handover ===
Anda jalan balik dengan satu beg air. Kawan anda lompat bangun.
Penyanyi: Hero saya! Yang mana satu saya punya?
-> drink_check

= drink_check
Apa yang penyanyi itu minta? #recall: singer_drink
* [Kurang manis, lebih ais]
  Ais tak bagus untuk suara dia. Semak nota anda. #explain: check_notes
  -> drink_check
* [Manis biasa, tanpa ais]
  Bukan manis biasa. Semak nota anda. #explain: check_notes
  -> drink_check
+ [Kurang manis, tanpa ais #correct]
  -> give

= give
~ rel_singer += 1
* {band <= 2} [Yang ini! Kurang manis, tanpa ais. #tone: warm #lvl: 1 #ladder: hand_over #speak]
* {band <= 3} [Yang ini awak punya. Kurang manis dan tanpa ais. #tone: warm #lvl: 2 #ladder: hand_over #speak]
* {band >= 3} [Nah: kurang manis, tanpa ais, macam yang awak suka. #tone: warm #lvl: 3 #ladder: hand_over #speak]
* {band == 4} [Inilah dia: kurang manis, tanpa ais, tepat seperti yang dipesan. Suara awak selamat! #tone: warm #lvl: 4 #ladder: hand_over #speak]
* [Ambil. #tone: blunt #lvl: 1]
  Penyanyi: Oh... terima kasih?
-
Penyanyi: Sempurna! Sekarang saya boleh nyanyi sepanjang malam!
Semak beberapa perkataan daripada cerita ini. #game: vocab_quiz:drinks_words
Anda ulang pesanan, pesan dengan jelas, dan bawa yang betul. #pattern: request #framework: order_item_detail
-> DONE
