// Hanashishou 話匠 — Social Life / Mira moments / Karaoke night (Malay version)
// Book a karaoke room for two, then say no to singing solo, with a counter-offer.

VAR band = 2
VAR rel_singer = 0

=== ka1_the_booking ===
Jumaat malam. Rakan sekerja anda, Mira, yang selalu nyanyi di acara pejabat, bawa satu pasukan ke pusat karaoke. Anda di kaunter. Teka: apa pekerja itu akan tanya dulu? #predict: karaoke_first
* [Berapa orang, dan berapa lama #correct]
* [Lagu apa yang anda nak nyanyi]
* [Umur anda]
-
Pekerja: Hai, selamat datang! Berapa orang, dan berapa jam? #explain: karaoke_booking
* {band <= 2} [Dua orang, dua jam. #tone: neutral #lvl: 1 #ladder: book_room #speak]
* {band <= 3} [Dua orang, dua jam, ya. Ada bilik kecil? #tone: warm #lvl: 2 #ladder: book_room #speak]
* {band >= 3} [Hai, boleh kami dapatkan bilik untuk dua orang, selama dua jam? Bilik kecil pun tidak mengapa. #tone: warm #lvl: 3 #ladder: book_room #speak]
* {band == 4} [Hai, ada bilik kosong untuk kami berdua? Dua jam sudah memadai, dan bilik kecil pun sesuai. #tone: warm #lvl: 4 #ladder: book_room #speak #vocab: memadai]
* [Bilik. Dua. #tone: blunt #lvl: 1]
  Pekerja: ...Dua orang? Okey. #explain: karaoke_booking
-
Pekerja: Bilik 7, tingkat dua. Minuman ringan percuma sampai pukul 9 malam. #note: room=Bilik 7 #note: drinks=9 malam
Mira: Bilik 7! Saya dah buat senarai lima puluh lagu. Lima puluh!
-> drinks_loop

= drinks_loop
{stopping:
- Mira: Boleh tolong tanya pasal minuman? Saya nak yang panas untuk suara saya. #loop: drinks #stretch
- Mira: Jadi... minuman panas? Tolonglah! #loop: drinks #stretch
}
* [Minuman? #tone: neutral #lvl: 1]
  Pekerja: Minuman? Percuma. Yang mana? #explain: karaoke_booking
  -> drinks_loop
* [Dia nak minum. #tone: neutral #lvl: 1]
  Pekerja: Boleh, minuman apa? #explain: karaoke_booking
  -> drinks_loop
+ {band == 1} [Ada teh panas? #tone: warm #lvl: 1 #ladder: ask_drink #speak]
  -> booked
+ {band <= 2} [Maaf, ada minuman panas? Teh panas, mungkin? #tone: warm #lvl: 2 #ladder: ask_drink #speak]
  -> booked
+ {band >= 2} [Maaf, satu lagi: ada minuman panas? Rakan sekerja saya perlukan minuman panas untuk suaranya. #tone: warm #lvl: 3 #ladder: ask_drink #speak]
  -> booked
+ {band >= 3} [Maaf, satu soalan lagi: adakah minuman percuma itu termasuk minuman panas? Rakan sekerja saya sedang menjaga suaranya untuk lagu-lagu besar. #tone: warm #lvl: 4 #ladder: ask_drink #speak #vocab: termasuk]
  -> booked

= booked
~ rel_singer += 1
Pekerja: Ada, teh hijau panas dan coklat panas. Selamat menyanyi!
Anda cakap apa yang anda mahu, tambah butiran, dan tanya satu soalan yang jelas. #pattern: request #framework: order_item_detail
-> DONE

=== ka2_your_turn ===
Anda keluar ambil minuman. Sekarang, bilik yang mana tadi?
-> room_check

= room_check
Anda di bilik mana? #recall: room
* [Bilik 5]
  Anda buka pintu. Orang yang anda tak kenal sedang nyanyi lagu sedih dan tengok anda. Semak nota anda! #explain: check_notes
  -> room_check
* [Bilik 9]
  Itu parti hari jadi. Salah bilik. Semak nota anda! #explain: check_notes
  -> room_check
+ [Bilik 7 #correct]
  Bilik 7. Mira sudah separuh jalan lagu ketiganya: lagu paling popular bulan ini, tentunya. Semua orang tahu korusnya.
  -> mic_loop

= mic_loop
{stopping:
- Mira: Giliran awak! Nah, mikrofon. Nyanyilah! #loop: mic #stretch #explain: shy_singer
- Mira: Alah, satu lagu saja! #loop: mic #stretch
- Mira: Tolonglah? Saya seorang saja yang dengar! #loop: mic #stretch
}
* [Tak nak. #tone: blunt #lvl: 1]
  ~ rel_singer -= 1
  Mira: Oh... okey. #explain: shy_singer
  -> mic_loop
* [Nanti la... #tone: neutral #lvl: 1]
  Mira: Nanti itu sekarang! #explain: shy_singer
  -> mic_loop
+ {band == 1} [Saya malu. Boleh kita nyanyi sama-sama? #tone: warm #lvl: 1 #ladder: duet_offer #speak]
  -> duet
+ {band <= 2} [Saya agak malu. Boleh kita nyanyi duet? #tone: warm #lvl: 2 #ladder: duet_offer #speak]
  -> duet
+ {band >= 2} [Saya gementar kalau menyanyi seorang, tapi saya suka kalau kita berduet. #tone: warm #lvl: 3 #ladder: duet_offer #speak #vocab: gementar]
  -> duet
+ {band >= 3} [Saya terlalu gementar untuk menyanyi solo, tetapi saya sanggup berduet, asalkan awak ambil nada tinggi! #tone: warm #lvl: 4 #ladder: duet_offer #speak #vocab: asalkan]
  -> duet

= duet
~ rel_singer += 1
Mira: Duet! Yeay! Saya tahu lagu yang paling sesuai.
Cakap pada dia anda sudah sedia. Susun perkataan. #game: sentence_builder:karaoke_duet_front
{rel_singer >= 2: Mira: Awak hebat! Tengok? Nyanyi sama-sama buat semuanya tak menakutkan.|Mira: Seronok! Lain kali, solo, okey?}
Anda tolak untuk nyanyi seorang, beri sebab, dan tawarkan sesuatu yang anda boleh buat. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
