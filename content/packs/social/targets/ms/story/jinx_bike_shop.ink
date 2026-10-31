// Hanashishou 話匠 — Social Life / Jinx moments / The bike shop (Malay version; cameo: a chaotic inventor friend)
// Describe a fault at a bike shop while a friend keeps suggesting "upgrades"; then agree to an extra cost with a condition.

VAR band = 2
VAR rel_jinx = 0

=== bk1_the_fault ===
Anda bawa basikal Jinx ke kedai baiki. Minggu lepas dia "baiki" sendiri. Sekarang, setiap kali tukar gear, ada bunyi klik yang kuat. #explain: about_jinx
Mekanik: Hai! Apa masalahnya?
-> fault_loop

= fault_loop
{stopping:
- Jinx: Cakap pada dia saya nak hon yang main muzik. Dan roket. Yang kecil. #loop: fault #stretch #explain: stay_on_topic
- Jinx: Ooh, dan lampu! Banyak lampu! Warna biru! #loop: fault #stretch
}
* [Dia nak lampu. #tone: neutral #lvl: 1]
  Mekanik: Lampu boleh. Tapi apa yang rosak sebenarnya? #explain: stay_on_topic
  -> fault_loop
* [Rosak. #tone: neutral #lvl: 1]
  Mekanik: Rosak macam mana? #explain: stay_on_topic
  -> fault_loop
+ {band == 1} [Ada bunyi bila saya tukar gear. Dengar. Boleh baiki? #tone: warm #lvl: 1 #ladder: describe_fault #speak]
  -> quote
+ {band <= 2} [Ada bunyi klik bila saya tukar gear. Cuba dengar. Boleh tolong baiki? #tone: warm #lvl: 2 #ladder: describe_fault #speak]
  -> quote
+ {band >= 2} [Ada bunyi klik yang kuat setiap kali saya menukar gear. Dengar ini. Boleh tolong periksa dan baiki? #tone: warm #lvl: 3 #ladder: describe_fault #speak]
  -> quote
+ {band >= 3} [Ada bunyi klik yang kuat setiap kali gear ditukar. Biar saya tunjukkan. Ada orang cuba membaikinya di rumah, jadi bolehkah tuan memeriksanya dengan teliti? #tone: warm #lvl: 4 #ladder: describe_fault #speak #vocab: dengan teliti]
  -> quote

= quote
~ rel_jinx += 1
Mekanik: Hmm, ya, gear ini. Siap hari Khamis lepas pukul 5 petang. Empat puluh lima ringgit. #note: ready=Khamis #note: price=Empat puluh lima ringgit #vocab: gear
Jinx: ...roket? Tak boleh? Okey.
Anda cakap apa yang rosak, tunjuk buktinya, dan minta satu baikan yang jelas. #pattern: complaint #framework: problem_proof_request
-> DONE

=== bk2_the_call ===
Rabu. Mekanik itu telefon anda.
Mekanik: Hai, ini kedai basikal. Ada berita kurang baik: kami perlu alat ganti baru. Tambah dua puluh ringgit, dan siap hari Sabtu, bukan Khamis.
-> price_check

= price_check
Berapa harga asal sebelum tambah alat ganti? #recall: price
* [Dua puluh ringgit]
  Itu harga alat ganti saja. Semak nota anda. #explain: check_notes
  -> price_check
* [Enam puluh lima ringgit]
  Itu dengan alat ganti. Semak nota anda. #explain: check_notes
  -> price_check
+ [Empat puluh lima ringgit #correct]
  Empat puluh lima, tambah dua puluh: enam puluh lima semuanya.
  -> agree

= agree
Jinx perlukan basikal itu untuk satu perjalanan pagi Ahad.
* {band <= 2} [Okey. Tapi tolong siapkan hari Sabtu. Dia nak guna hari Ahad. #tone: warm #lvl: 1 #ladder: agree_extra #speak]
* {band <= 3} [Okey, tak apa. Boleh siap sebelum Sabtu? Dia nak guna pagi Ahad. #tone: warm #lvl: 2 #ladder: agree_extra #speak]
* {band >= 3} [Tidak mengapa, teruskan. Asalkan siap sebelum Sabtu petang; dia perlukannya awal pagi Ahad. #tone: warm #lvl: 3 #ladder: agree_extra #speak #vocab: teruskan]
* {band == 4} [Tiada masalah, sila teruskan dengan alat ganti itu. Cuma, dia perlukannya awal pagi Ahad, jadi bolehkah tuan pastikan ia siap sebelum Sabtu petang? #tone: warm #lvl: 4 #ladder: agree_extra #speak #vocab: awal pagi]
* [Kenapa mahal sangat? #tone: blunt #lvl: 1]
  Mekanik: Sebab alat ganti, maaf. Nak saya pesan atau tidak? #explain: yes_with_a_condition
-
Mekanik: Sabtu sebelum pukul 3. Janji.
Sahkan. Bina ayat perkataan demi perkataan. #game: sentence_builder:bike_confirm_front
Jinx: Perjalanan Ahad selamat! Sekarang, pasal roket itu... 🚀
Anda setuju dan jelaskan satu syarat anda. #pattern: negotiation #framework: yes_with_condition
-> DONE
