// Hanashishou 話匠 — Daily Life / Shopping / Haggling at the night market (Malay version)

VAR band = 2
VAR rel_seller = 0

=== ph1_the_stall ===
Pasar malam. Anda suka sebuah beg kanvas di satu gerai. Tiada tanda harga. Bajet anda lebih kurang RM60. #vocab: tanda harga
* {band <= 2} [Hai! Beg ini cantik. Berapa harga? #tone: warm #lvl: 1 #ladder: ask_price #speak]
* {band <= 3} [Hai, saya suka sangat beg ini. Berapa harganya? #tone: warm #lvl: 2 #ladder: ask_price #speak]
* {band >= 3} [Hai! Cantiknya beg ini. Berapa harga yang awak minta? #tone: warm #lvl: 3 #ladder: ask_price #speak]
* {band == 4} [Hai! Sudah lama saya perhatikan beg ini. Berapakah harga yang diminta? #tone: warm #lvl: 4 #ladder: ask_price #speak]
* [Berapa? #tone: blunt #lvl: 1]
  Penjual Gerai: Berapa untuk apa? #explain: one_word_answers
-
Penjual Gerai: Pandai pilih! Buatan tangan. RM80. #note: first=RM80 #explain: msian_haggling
-> offer_loop

= offer_loop
{stopping:
- Penjual Gerai: RM80 sudah murah, bos. Kualiti bagus. #loop: offer #stretch #explain: msian_haggling
- Penjual Gerai: Hmm, awak nak bayar berapa? #loop: offer #stretch
}
* [Okey, RM80. #tone: neutral #lvl: 1]
  Di pasar malam, harga pertama selalunya cuma permulaan. Cuba tawar. #explain: msian_haggling
  -> offer_loop
* [RM20! #tone: neutral #lvl: 1]
  Penjual Gerai: RM20?! Alamak, awak nak saya menangis? #explain: msian_haggling
  -> offer_loop
+ {band == 1} [Cantik, tapi RM80 mahal untuk saya. Boleh RM55? #tone: warm #lvl: 1 #ladder: make_offer #speak]
  -> counter
+ {band <= 2} [Saya suka sangat, tapi RM80 mahal sikit. Boleh kurang ke RM55? #tone: warm #lvl: 2 #ladder: make_offer #speak]
  -> counter
+ {band >= 2} [Cantik, tapi lebih sikit daripada bajet saya. Boleh RM55 kalau saya bayar tunai sekarang? #tone: warm #lvl: 3 #ladder: make_offer #speak #vocab: tunai]
  -> counter
+ {band >= 3} [Saya sangat menyukainya, tetapi harganya agak tinggi bagi saya. Jika saya membayar tunai sekarang, bolehkah RM55? #tone: warm #lvl: 4 #ladder: make_offer #speak #vocab: tunai]
  -> counter

= counter
~ rel_seller += 1
Penjual Gerai: RM55 rendah sangat lah. Okey, untuk awak, RM65.
Anda tunjuk anda suka, beri tawaran yang adil, dan beri sebab. #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== ph2_the_deal ===
-> first_check

= first_check
Kawan anda hantar mesej: "Dapat beg itu? Mula-mula dia minta berapa?" #recall: first
* [RM60]
  Itu bajet anda, bukan harga pertama. Semak nota anda. #explain: check_notes
  -> first_check
* [RM100]
  Tak sebanyak itu. Semak nota anda. #explain: check_notes
  -> first_check
+ [RM80 #correct]
  RM80 mula-mula. Sekarang RM65. Boleh jumpa di tengah?
  -> middle

= middle
* {band <= 2} [Boleh RM60? Saya bayar sekarang. #tone: warm #lvl: 1 #ladder: meet_middle #speak]
* {band <= 3} [Apa kata RM60? Saya boleh bayar sekarang juga. #tone: warm #lvl: 2 #ladder: meet_middle #speak]
* {band >= 3} [Kita ambil jalan tengah, RM60? Saya bayar tunai sekarang. #tone: warm #lvl: 3 #ladder: meet_middle #speak #vocab: jalan tengah]
* {band == 4} [Bolehkah kita ambil jalan tengah pada RM60? Tunai, sekarang juga, dan saya akan ceritakan tentang gerai awak kepada kawan-kawan. #tone: warm #lvl: 4 #ladder: meet_middle #speak #vocab: jalan tengah]
-
Penjual Gerai: Alamak... okey, okey. RM60. Jadi!
Sahkan harga itu. Bina ayat satu demi satu perkataan. #game: sentence_builder:haggle_deal_front
Penjual Gerai: Terima kasih! Datang lagi!
Anda ambil jalan tengah, sahkan harga, dan kekal mesra. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
