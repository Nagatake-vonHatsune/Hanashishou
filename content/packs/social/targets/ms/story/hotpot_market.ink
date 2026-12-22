// Hanashishou 話匠 — Social Life / On stage / Leeks for the hotpot (Malay version)
// Buy vegetables at a market for a friend's hotpot, then politely fix a mix-up.

VAR band = 2
VAR rel_cook = 0

=== mk1_the_stall ===
Ahad. Anda dalam krew katering untuk konsert malam ini. Tukang masak krew buat steamboat untuk semua orang, dan anda disuruh ke pasar dengan senarai. Paling atas, garis tiga kali: BAWANG PERAI. #explain: leek_tip
Penjual: Pagi! Nak apa?
* {band <= 2} [Bawang perai tiga batang. Berapa? #tone: neutral #lvl: 1 #ladder: buy_veg #speak]
* {band <= 3} [Boleh bagi tiga batang bawang perai? Berapa harga? #tone: warm #lvl: 2 #ladder: buy_veg #speak]
* {band >= 3} [Selamat pagi! Boleh saya dapatkan tiga batang bawang perai, yang besar kalau ada? Berapa harganya? #tone: warm #lvl: 3 #ladder: buy_veg #speak]
* {band == 4} [Selamat pagi! Saya mencari tiga batang bawang perai, lebih besar lebih baik; untuk steamboat. Berapa semuanya? #tone: warm #lvl: 4 #ladder: buy_veg #speak]
* [Bawang perai. #tone: blunt #lvl: 1]
  Penjual: Berapa? #explain: one_word_answers
-
Penjual: Tiga ikat, enam ringgit. Ada lagi? #note: price=enam ringgit #explain: market_bunches
-> more_loop

= more_loop
{stopping:
- Penjual: Untuk steamboat, cendawan pun segar hari ini. Nak? #loop: more #stretch
- Penjual: Jadi, cendawan? Tauhu? #loop: more #stretch
}
* [Hmm. #tone: neutral #lvl: 1]
  Penjual: Hmm? Nak ke tak nak? #explain: one_word_answers
  -> more_loop
* [Tak tahu. #tone: neutral #lvl: 1]
  Anda tengok senarai tukang masak. Ada tulis "cendawan (satu kotak)". #explain: one_word_answers
  -> more_loop
+ {band == 1} [Ya, cendawan satu kotak. #tone: warm #lvl: 1 #ladder: add_item #speak]
  -> paid
+ {band <= 2} [Nak. Cendawan satu kotak juga, ya. #tone: warm #lvl: 2 #ladder: add_item #speak]
  -> paid
+ {band >= 2} [Kebetulan! Cendawan satu kotak juga. Itu sahaja. #tone: warm #lvl: 3 #ladder: add_item #speak #vocab: kebetulan]
  -> paid
+ {band >= 3} [Tepat sekali, memang ada dalam senarai saya. Cendawan satu kotak juga, dan itu sahaja, terima kasih. #tone: warm #lvl: 4 #ladder: add_item #speak]
  -> paid

= paid
Penjual: Bawang perai dan cendawan, semua sepuluh ringgit. Terima kasih!
Anda cakap apa yang anda mahu, berapa banyak, dan tamatkan dengan sopan. #pattern: request #framework: order_item_detail
-> DONE

=== mk2_the_mix_up ===
Anda hantar gambar barang yang anda beli kepada tukang masak. Dia balas terus.
Tukang masak: Tunggu!! Itu daun bawang, bukan bawang perai! Bawang perai yang besar dan tebal itu. 😭 #explain: leek_tip
Anda balik ke gerai itu.
-> price_check

= price_check
Berapa anda bayar untuk "bawang perai" tadi? #recall: price
* [Sepuluh ringgit]
  Itu jumlah dengan cendawan. Semak nota anda. #explain: check_notes
  -> price_check
* [Tiga ringgit]
  Bukan. Semak nota anda. #explain: check_notes
  -> price_check
+ [Enam ringgit #correct]
  Enam ringgit, untuk daun bawang.
  -> exchange

= exchange
Penjual: Datang lagi? Ada masalah?
* {band <= 2} [Maaf, ini daun bawang. Saya nak bawang perai. Boleh tukar? #tone: warm #lvl: 1 #ladder: exchange_item #speak]
* {band <= 3} [Maaf, saya rasa ini daun bawang. Saya nak bawang perai. Boleh tukar, tolong? #tone: warm #lvl: 2 #ladder: exchange_item #speak]
* {band >= 3} [Maaf mengganggu lagi. Rasanya ada salah faham: ini daun bawang, tetapi saya minta bawang perai. Boleh saya tukar? #tone: warm #lvl: 3 #ladder: exchange_item #speak]
* {band == 4} [Maaf kerana datang semula; mungkin kita tersalah faham: ini daun bawang, sedangkan saya mencari bawang perai. Boleh saya menukarnya? #tone: warm #lvl: 4 #ladder: exchange_item #speak #vocab: sedangkan]
* [Awak bagi barang salah. #tone: blunt #lvl: 1]
  Penjual: Hmm. Ya ke? #explain: blame_free
-
Penjual: Ah, maaf, maaf! Nah: bawang perai yang betul. Yang besar, tak payah tambah duit.
Ucap terima kasih. Bina ayat perkataan demi perkataan. #game: sentence_builder:market_thanks_front
Tukang masak: BAWANG PERAI! Sempurna! Bilik persalinan pukul tujuh: steamboat untuk semua krew! 🥬
Anda mula dengan lembut, cakap apa yang salah tanpa salahkan dia, dan cakap apa yang anda minta. #pattern: complaint #framework: polite_correction
-> DONE
