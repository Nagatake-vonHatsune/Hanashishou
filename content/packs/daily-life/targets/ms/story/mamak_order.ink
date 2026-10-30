// Hanashishou 話匠 — Daily Life / Eating out / At the mamak (Malay version)
// Ordering at a mamak restaurant in standard Malay; the waiter speaks everyday spoken Malay (explained).

VAR band = 2
VAR rel_waiter = 0
VAR iced = false

=== m1_order ===
Pukul 10 malam. Anda dan seorang kawan duduk di sebuah kedai mamak yang sibuk. Teka apa yang akan ditanya oleh pelayan. #predict: mamak_first #explain: mamak
* [Apa yang anda hendak makan dan minum. #correct]
* [Berapa orang yang akan datang.]
* [Sama ada anda sudah membuat tempahan.]
-
Pelayan: Bos, makan apa? Minum apa? #explain: ms_makan_apa
* {band <= 2} [Roti canai dan teh tarik. #tone: neutral #lvl: 1 #ladder: order_food #speak #vocab: pesanan]
* {band <= 3} [Saya hendak roti canai satu dan teh tarik satu. #tone: warm #lvl: 2 #ladder: order_food #speak #vocab: pesanan]
* {band >= 3} [Boleh saya dapatkan roti canai satu dengan kuah dal, dan teh tarik satu, kurang manis? #tone: warm #lvl: 3 #ladder: order_food #speak #vocab: kurang manis]
* {band == 4} [Saya ambil roti canai satu, kuah dal asing, dan teh tarik satu, kurang manis, ya. #tone: warm #lvl: 4 #ladder: order_food #speak #vocab: asing]
* [Teh tarik. Cepat. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
-
-> drink_loop

= drink_loop
{stopping:
- Pelayan: Teh tarik panas ke ais? #loop: drink #explain: teh_words
- Pelayan: Panas atau sejuk, bos? #loop: drink
- Pelayan: Nak yang panas ke yang sejuk? #loop: drink
}
* [Ya. #tone: neutral]
  Pelayan: Ya... panas ke sejuk? #explain: dont_fake_understanding
  -> drink_loop
* [Hah? #tone: blunt]
  -> drink_loop
+ [Ais, terima kasih. #tone: warm]
  ~ iced = true
  -> confirmed
+ [Panas, terima kasih. #tone: warm]
  -> confirmed

= confirmed
Pelayan: Okey! Roti canai satu, teh tarik {iced: ais|panas} satu. Meja 12, kan? #note: table=Meja 12
Anda memesan dengan jelas dan menjawab soalan pelayan. #pattern: request #framework: order_item_detail
-> DONE

=== m2_wrong_drink ===
Lima minit kemudian, pelayan membawa makanan anda dan secawan teh pekat tanpa susu. Itu teh O, bukan teh tarik. #explain: teh_words
* {band <= 2} [Ini salah. Saya pesan teh tarik. #tone: neutral #lvl: 1 #ladder: fix_order #speak]
  Pelayan: Oh, sori!
* {band <= 3} [Maaf, rasanya ini teh O. Saya pesan teh tarik. #tone: warm #lvl: 2 #ladder: fix_order #speak]
  ~ rel_waiter += 1
  Pelayan: Alamak, sori bos!
* {band >= 3} [Maaf, rasanya pesanan saya tersilap. Saya pesan teh tarik, bukan teh O. #tone: warm #lvl: 3 #ladder: fix_order #speak #vocab: tersilap]
  ~ rel_waiter += 1
  Pelayan: Alamak, sori, sori!
* {band == 4} [Maaf mengganggu, rasanya minuman ini untuk meja lain. Saya pesan teh tarik kurang manis. #tone: warm #lvl: 4 #ladder: fix_order #speak #vocab: mengganggu]
  ~ rel_waiter += 1
  Pelayan: Ah, yang ni untuk meja sebelah. Sori ya!
* [Salah minuman! Tukar. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  Pelayan: Okey, okey.
-
-> table_check

= table_check
Pelayan: Meja nombor berapa tadi? #recall: table
* [Meja 21]
  Pelayan: Meja 21 kat luar, bos. #explain: check_notes
  -> table_check
* [Meja 2]
  Pelayan: Meja 2? Yang tu dekat dapur. #explain: check_notes
  -> table_check
+ [Meja 12 #correct]
  Pelayan: Okey, meja 12. Sekejap!
  -> bill

= bill
Teh tarik anda sampai. Selepas habis makan, anda hendak membayar. Minta bil. #game: sentence_builder:mamak_bill_front #vocab: bil
Pelayan: Semua sekali RM8.50. Bayar kat kaunter, bos. #note: bill=RM8.50
Anda membetulkan kesilapan dengan sopan, dan suasana kekal mesra. #pattern: complaint #framework: polite_correction
-> DONE
