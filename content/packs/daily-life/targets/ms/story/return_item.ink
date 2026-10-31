// Hanashishou 話匠 — Daily Life / Shopping / Returning a shirt (Malay version)

VAR band = 2
VAR rel_shop = 0

=== r1_the_problem ===
Semalam anda beli sehelai baju di pusat beli-belah. Di rumah, baju itu kecil sangat. Hari ini anda bawa balik ke kedai. Teka: apa pembantu kedai akan minta dulu? #predict: receipt_first
* [Resit. #correct]
* [Nombor telefon anda.]
* [Kenapa anda pilih warna itu.]
-
Pembantu Kedai: Hai, boleh saya bantu?
* {band <= 2} [Baju ini kecil sangat. #tone: neutral #lvl: 1 #ladder: explain_return #speak]
* {band <= 3} [Hai, saya beli baju ini semalam, tapi kecil sangat. #tone: warm #lvl: 2 #ladder: explain_return #speak]
  ~ rel_shop += 1
* {band >= 3} [Hai, saya beli baju ini di sini semalam, tetapi saiznya kecil sedikit. Boleh saya tukar dengan saiz yang lebih besar? #tone: warm #lvl: 3 #ladder: explain_return #speak #vocab: tukar #vocab: saiz]
  ~ rel_shop += 1
* {band == 4} [Hai, saya membeli baju ini di sini semalam, tetapi ternyata saiznya terlalu kecil. Bolehkah saya menukarnya? Saya ada resit. #tone: warm #lvl: 4 #ladder: explain_return #speak #vocab: ternyata]
  ~ rel_shop += 1
* [Baju ini teruk. Bagi balik duit saya. #tone: blunt #lvl: 1]
  ~ rel_shop -= 1
  Pembantu Kedai: Err... kenapa dengan baju ni?
  Anda cakap baju itu kecil sangat.
-
Pembantu Kedai: Boleh saya tengok resit? Okey, beli semalam, saiz S. #note: size=saiz S #vocab: resit
-> refund_loop

= refund_loop
{stopping:
- Pembantu Kedai: Maaf ya, kami tak boleh buat bayaran balik. Tukar barang saja. #loop: policy #stretch #explain: ms_refund #vocab: bayaran balik
- Pembantu Kedai: Jadi nak tukar ke saiz apa? #loop: policy #stretch
- Pembantu Kedai: Maaf, saya perlu tahu saiz apa yang awak nak, baru saya boleh semak. #loop: policy #stretch
}
* [Tapi saya nak duit saya balik. #tone: blunt #lvl: 1]
  ~ rel_shop -= 1
  Pembantu Kedai: Maaf, polisi kedai tukar barang saja. Ada tulis pada resit. #explain: shop_policy
  -> refund_loop
* [Apa-apa pun boleh. #tone: neutral #lvl: 1]
  Pembantu Kedai: Apa-apa pun? M ke L? #explain: vague_shop
  -> refund_loop
+ {band == 1} [Okey. Saiz M, ya. #tone: neutral #lvl: 1 #ladder: choose_exchange #speak]
  -> exchanged
+ {band <= 2} [Okey, tak apa. Boleh tukar ke saiz M? #tone: warm #lvl: 2 #ladder: choose_exchange #speak]
  ~ rel_shop += 1
  -> exchanged
+ {band >= 2} [Tidak mengapa. Boleh saya tukar ke saiz M? Kalau tiada saiz M, saiz L pun boleh. #tone: warm #lvl: 3 #ladder: choose_exchange #speak]
  ~ rel_shop += 1
  -> exchanged
+ {band >= 3} [Tiada masalah, pertukaran pun baik. Bolehkah saya menukarnya dengan saiz M? Kalau stok saiz M sudah habis, saiz L pun sesuai. #tone: warm #lvl: 4 #ladder: choose_exchange #speak #vocab: stok]
  ~ rel_shop += 1
  -> exchanged

= exchanged
Pembantu Kedai: Okey, saiz M. Ini dia. Simpan resit, ya. #note: new_size=saiz M
Latih ayat ini. Susun frasa ikut urutan yang betul. #game: phrase_fit:return_request
Anda cakap apa masalahnya, tunjuk bukti, dan minta satu jalan keluar yang jelas. #pattern: complaint #framework: problem_proof_request
-> DONE

=== r2_next_time ===
Seminggu kemudian, anda pergi beli baju yang sama, warna biru. Pembantu kedai yang sama ada di sana.
-> size_check

= size_check
Pembantu Kedai: Eh, awak datang minggu lepas, kan? Hari tu tukar ke saiz apa? #recall: new_size
* [Saiz S]
  Pembantu Kedai: S? Itu yang kecil sangat tu. #explain: check_notes
  -> size_check
* [Saiz L]
  Pembantu Kedai: Hmm, rasanya bukan... #explain: check_notes
  -> size_check
+ [Saiz M #correct]
  Pembantu Kedai: Betul, M. Yang biru pun saiz M?
  -> buy

= buy
* {band <= 2} [Ya. Biru, saiz M. #tone: neutral #lvl: 1 #ladder: buy_again #speak]
* {band <= 3} [Ya, boleh. Baju yang sama, warna biru, saiz M. #tone: warm #lvl: 2 #ladder: buy_again #speak]
* {band >= 3} [Ya, yang sama warna biru, saiz M. Boleh saya cuba dulu? #tone: warm #lvl: 3 #ladder: buy_again #speak #vocab: cuba]
* {band == 4} [Ya, fesyen yang sama warna biru, saiz M. Bolehkah saya mencubanya dahulu, untuk memastikan saiznya betul? #tone: warm #lvl: 4 #ladder: buy_again #speak]
-
Pembantu Kedai: Boleh, bilik persalinan di belakang. #vocab: bilik persalinan
Anda minta dengan tepat, dan cuba dulu, jadi tak perlu tukar lagi. #pattern: request #framework: order_item_detail
-> DONE
