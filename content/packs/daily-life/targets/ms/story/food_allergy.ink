// Hanashishou 話匠 — Daily Life / Eating out / The food allergy (Malay version)

VAR band = 2
VAR rel_waiter = 0

=== fa1_ordering ===
Restoran Thai dengan rakan sekerja. Anda alah kepada kacang tanah: sikit pun boleh buat tekak anda bengkak. #vocab: alah
Pelayan Restoran: Sudah sedia untuk pesan?
* {band <= 2} [Ya. Saya tak boleh makan kacang. Makanan mana yang tiada kacang? #tone: neutral #lvl: 1 #ladder: say_allergy #speak]
* {band <= 3} [Ya, tapi saya alah kacang tanah. Hidangan mana yang tiada kacang? #tone: warm #lvl: 2 #ladder: say_allergy #speak]
* {band >= 3} [Sebelum saya pesan, saya nak beritahu saya alah kepada kacang tanah. Hidangan mana yang selamat untuk saya? #tone: warm #lvl: 3 #ladder: say_allergy #speak #vocab: hidangan]
* {band == 4} [Sebelum saya membuat pesanan, saya ingin memaklumkan bahawa saya mempunyai alahan kacang tanah yang agak serius. Hidangan manakah yang selamat? #tone: warm #lvl: 4 #ladder: say_allergy #speak #vocab: hidangan]
* [Tak nak kacang. #tone: blunt #lvl: 1]
  Pelayan Restoran: Tak nak kacang... dalam apa? #explain: one_word_answers
-
Pelayan Restoran: Pad thai dan sate ada kacang. Nasi goreng nanas okey. #note: safe=nasi goreng nanas
-> little_loop

= little_loop
{stopping:
- Pelayan Restoran: Tapi pad thai kacang sikit saja. Asingkan saja, boleh? #loop: little #stretch #explain: allergy_firm
- Pelayan Restoran: Betul, sikit sangat. Ramai orang okey saja. #loop: little #stretch
}
* [Okey, saya asingkan. #tone: neutral #lvl: 1]
  Ingat: sikit pun buat tekak anda bengkak. Asingkan saja tak cukup. #explain: allergy_firm
  -> little_loop
* [Mungkin okey. #tone: neutral #lvl: 1]
  Ia tidak okey. Ini kesihatan anda. Cakap dengan jelas. #explain: allergy_firm
  -> little_loop
+ {band == 1} [Maaf, sikit pun tak boleh untuk saya. Saya ambil nasi goreng nanas. #tone: warm #lvl: 1 #ladder: insist_allergy #speak]
  -> ordered
+ {band <= 2} [Maaf, sikit pun bahaya untuk saya. Saya nak nasi goreng nanas, ya. #tone: warm #lvl: 2 #ladder: insist_allergy #speak]
  -> ordered
+ {band >= 2} [Terima kasih, tapi sedikit pun boleh buat saya sakit teruk. Saya ambil nasi goreng nanas, tanpa kacang langsung. #tone: warm #lvl: 3 #ladder: insist_allergy #speak]
  -> ordered
+ {band >= 3} [Terima kasih, tetapi ini alahan yang sebenar; sedikit sahaja pun boleh menyebabkan saya dimasukkan ke hospital. Nasi goreng nanas, ya, dan tolong maklumkan kepada dapur. #tone: warm #lvl: 4 #ladder: insist_allergy #speak]
  -> ordered

= ordered
~ rel_waiter += 1
Pelayan Restoran: Baik. Saya beritahu dapur: tiada kacang.
Anda sopan, tapi anda tak biar "sikit saja" ubah faktanya. #pattern: refusal #framework: polite_correction
-> DONE

=== fa2_the_dish ===
Dua puluh minit kemudian, makanan sampai. Ada kacang tumbuk di atas pinggan anda. #vocab: kacang tumbuk
-> dish_check

= dish_check
Sebelum cakap apa-apa, semak: apa anda pesan? #recall: safe
* [Pad thai]
  Bukan, itu ada kacang. Anda tak pesan itu. Semak nota anda. #explain: check_notes
  -> dish_check
* [Sate]
  Bukan, itu ada kuah kacang. Semak nota anda. #explain: check_notes
  -> dish_check
+ [Nasi goreng nanas #correct]
  Ya, nasi goreng nanas. Dan ada kacang di atasnya.
  -> send_back

= send_back
* {band <= 2} [Maaf. Ini ada kacang. Saya tak boleh makan. #tone: warm #lvl: 1 #ladder: send_back #speak]
* {band <= 3} [Maaf, tapi ada kacang di atas ini. Saya sudah cakap pasal alahan saya. #tone: warm #lvl: 2 #ladder: send_back #speak]
* {band >= 3} [Maaf mengganggu, tapi ada kacang tumbuk di atas nasi ini, dan saya sudah beritahu tentang alahan saya. #tone: warm #lvl: 3 #ladder: send_back #speak]
* {band == 4} [Maaf menyusahkan, tetapi ada kacang tumbuk ditabur di atasnya, sedangkan saya sudah memaklumkan tentang alahan saya semasa membuat pesanan. #tone: warm #lvl: 4 #ladder: send_back #speak]
-
Pelayan Restoran: Alamak, maaf sangat! Dapur memang selalu letak.
Minta yang baharu. Bina ayat satu demi satu perkataan. #game: sentence_builder:allergy_new_front
Pelayan Restoran: Boleh. Yang baharu, tanpa kacang, dan saya semak sendiri.
Anda sebut masalahnya, ingatkan apa yang anda dah cakap, dan minta satu penyelesaian yang jelas. #pattern: complaint #framework: problem_proof_request
-> DONE
