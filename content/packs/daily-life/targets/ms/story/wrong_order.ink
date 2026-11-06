// Hanashishou 話匠 — Daily Life / Eating out / The wrong order (Malay version)
// The wrong dish arrives at a mamak: point it out without blame, choose a fix, then sort out the bill.

VAR band = 2
VAR rel_waiter = 0

=== wo1_the_plate ===
Kedai mamak yang sibuk waktu tengah hari. Anda tak boleh makan pedas, jadi anda pesan dengan teliti.
Pelayan: Satu nasi goreng kampung, tak pedas. Okey, sekejap ya! #note: my_order=nasi goreng kampung, tak pedas
Sepuluh minit kemudian, satu pinggan sampai. Mee goreng, merah dengan cili.
Pelayan: Nah, boss!
* {band <= 2} [Maaf, saya pesan nasi goreng. #tone: neutral #lvl: 1 #ladder: point_out_mistake #speak]
* {band <= 3} [Maaf, saya rasa ini bukan pesanan saya. Saya pesan nasi goreng, tak pedas. #tone: warm #lvl: 2 #ladder: point_out_mistake #speak]
* {band >= 3} [Maaf, saya rasa ada tersilap. Saya pesan nasi goreng kampung, tanpa cili. #tone: warm #lvl: 3 #ladder: point_out_mistake #speak #vocab: tersilap]
* {band == 4} [Maaf mengganggu, tetapi saya rasa pesanan ini tersilap: saya memesan nasi goreng kampung, tanpa cili. Mungkin ini untuk meja lain? #tone: warm #lvl: 4 #ladder: point_out_mistake #speak #vocab: tersilap]
* [Salah! Ini salah. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  Pelayan: Aiyo, tak payah jerit, boss... #explain: point_out_politely
-
-> fix_loop

= fix_loop
{stopping:
- Pelayan: Maaf, maaf! Dapur sibuk sangat hari ini. Nak makan yang ini saja, atau tunggu 15 minit untuk yang baru? #loop: fix #stretch #note: kitchen_wait=15 minit #explain: two_fixes_choose_one
- Pelayan: Jadi macam mana, boss? Yang ini atau yang baru? #loop: fix #stretch
}
* [Suka hatilah. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  Pelayan: Suka hati? Saya pun tak tahu nak buat apa.
  -> fix_loop
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Pelayan: Ikut boss. Saya cuma perlu beritahu dapur.
  -> fix_loop
+ {band == 1} [Saya tunggu. Tak pedas, ya. #tone: warm #lvl: 1 #ladder: pick_fix #speak]
  -> fixed
+ {band <= 2} [Tak apa, saya boleh tunggu 15 minit. Tapi tak pedas, ya. #tone: warm #lvl: 2 #ladder: pick_fix #speak]
  -> fixed
+ {band >= 2} [Tak apa, saya tunggu nasi goreng itu. Boleh pastikan tiada cili? Saya tak boleh makan pedas. #tone: warm #lvl: 3 #ladder: pick_fix #speak #vocab: pastikan]
  -> fixed
+ {band >= 3} [Tak mengapa, saya tidak kisah menunggu. Bolehkah tolong pastikan ia tanpa cili? Saya memang tidak tahan makanan pedas. #tone: warm #lvl: 4 #ladder: pick_fix #speak #vocab: pastikan]
  -> fixed

= fixed
~ rel_waiter += 1
Pelayan: Okey, tak pedas, saya sendiri cakap dengan tukang masak. Maaf ya!
Anda sebut apa yang salah tanpa tuduh orang, sebut apa yang anda pesan, dan pilih satu cara yang jelas. #pattern: complaint #framework: polite_correction
-> DONE

=== wo2_the_bill ===
Nasi goreng itu sedap sekali. Sekarang bil sampai. Ada dua hidangan dalam bil: nasi goreng dan mee goreng.
-> order_check

= order_check
Apa yang anda pesan? #recall: my_order
* [Mee goreng, tak pedas]
  Bukan mee goreng: itu yang salah. Semak nota anda. #explain: check_notes
  -> order_check
* [Nasi goreng kampung, lebih pedas]
  Anda tak boleh makan pedas. Semak nota anda. #explain: check_notes
  -> order_check
+ [Nasi goreng kampung, tak pedas #correct]
  -> bill

= bill
* {band <= 2} [Maaf, bil ini ada dua hidangan. Saya makan satu saja. #tone: warm #lvl: 1 #ladder: check_bill #speak]
* {band <= 3} [Maaf, saya rasa bil ini ada mee goreng juga. Saya makan nasi goreng saja. #tone: warm #lvl: 2 #ladder: check_bill #speak]
* {band >= 3} [Maaf, saya rasa mee goreng tadi tersilap masuk dalam bil saya. Saya makan nasi goreng sahaja. #tone: warm #lvl: 3 #ladder: check_bill #speak #vocab: tersilap]
* {band == 4} [Maaf, satu perkara sahaja: nampaknya mee goreng tadi termasuk dalam bil saya secara tidak sengaja. Saya hanya makan nasi goreng. #tone: warm #lvl: 4 #ladder: check_bill #speak #vocab: tidak sengaja]
* [Bil ini salah. Cepat tukar. #tone: blunt #lvl: 1]
  Pelayan: Okey, okey... saya tengok. #explain: check_the_bill
-
Pelayan: Oh ya, maaf! Saya buang. Dan teh tarik percuma untuk boss, okey?
Ucap terima kasih kepada pelayan. Bina ayat satu demi satu perkataan. #game: sentence_builder:wrong_order_thanks_front
Dua kali tegur dengan sopan, dan anda masih senyum (dengan teh tarik percuma). #pattern: complaint #framework: problem_proof_request
-> DONE
