// Hanashishou 話匠 — Social Life / Jinx moments / The bike shop (Malay version; Jinx: the mechanic, a chaotic inventor)
// Describe a fault to a mechanic who keeps suggesting "upgrades"; then agree to an extra cost with a condition.

VAR band = 2
VAR rel_jinx = 0

=== bk1_the_fault ===
Anda bawa basikal anda ke sebuah kedai baiki kecil. Minggu lepas anda cuba baiki sendiri. Sekarang, setiap kali tukar gear, ada bunyi klik yang kuat. #explain: about_jinx
Mekaniknya, Jinx, tengok basikal anda macam dapat hadiah hari jadi.
Jinx: Ooh, projek baru! Apa masalahnya?
-> fault_loop

= fault_loop
{stopping:
- Jinx: Sekejap, sebelum awak cakap: nak hon yang main muzik? Dan roket. Yang kecil. #loop: fault #stretch #explain: stay_on_topic
- Jinx: Ooh, dan lampu! Banyak lampu! Warna biru! Jadi, apa yang rosak sebenarnya? #loop: fault #stretch
}
* [Lampu? Okey. #tone: neutral #lvl: 1]
  Jinx: Ya! Lampu! ...tapi apa yang rosak? #explain: stay_on_topic
  -> fault_loop
* [Rosak. #tone: neutral #lvl: 1]
  Jinx: Rosak macam mana? Saya suka perkataan "rosak", tapi saya perlu butiran. #explain: stay_on_topic
  -> fault_loop
+ {band == 1} [Ada bunyi bila saya tukar gear. Dengar. Boleh baiki? #tone: warm #lvl: 1 #ladder: describe_fault #speak]
  -> quote
+ {band <= 2} [Ada bunyi klik bila saya tukar gear. Cuba dengar. Boleh tolong baiki? #tone: warm #lvl: 2 #ladder: describe_fault #speak]
  -> quote
+ {band >= 2} [Ada bunyi klik yang kuat setiap kali saya menukar gear. Dengar ini. Boleh tolong periksa dan baiki? #tone: warm #lvl: 3 #ladder: describe_fault #speak]
  -> quote
+ {band >= 3} [Ada bunyi klik yang kuat setiap kali gear ditukar. Biar saya tunjukkan. Saya cuba membaikinya di rumah, jadi bolehkah awak memeriksanya dengan teliti? #tone: warm #lvl: 4 #ladder: describe_fault #speak #vocab: dengan teliti]
  -> quote

= quote
~ rel_jinx += 1
Jinx: Hmm, ya, gear ini. Siap hari Khamis lepas pukul 5 petang. Empat puluh lima ringgit. #note: ready=Khamis #note: price=Empat puluh lima ringgit #vocab: gear
Jinx: ...roket? Tak boleh? Okey. Saya simpan idea itu dulu.
Anda cakap apa yang rosak, tunjuk buktinya, dan minta satu baikan yang jelas. #pattern: complaint #framework: problem_proof_request
-> DONE

=== bk2_the_call ===
Rabu. Jinx telefon anda dari kedai.
Jinx: Hai, Jinx dari kedai basikal! Ada berita buruk, ada berita baik. Buruk: perlu alat ganti baru, tambah dua puluh ringgit, dan siap hari Sabtu, bukan Khamis. Baik: saya jumpa puncanya. Ia hampir meletup. Gurau! Agaknya.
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
Anda perlu basikal itu untuk satu perjalanan pagi Ahad.
* {band <= 2} [Okey. Tapi tolong siapkan hari Sabtu. Saya nak guna hari Ahad. #tone: warm #lvl: 1 #ladder: agree_extra #speak]
* {band <= 3} [Okey, tak apa. Boleh siap sebelum Sabtu? Saya nak guna pagi Ahad. #tone: warm #lvl: 2 #ladder: agree_extra #speak]
* {band >= 3} [Tidak mengapa, teruskan. Asalkan siap sebelum Sabtu petang; saya perlukannya awal pagi Ahad. #tone: warm #lvl: 3 #ladder: agree_extra #speak #vocab: teruskan]
* {band == 4} [Tiada masalah, sila teruskan dengan alat ganti itu. Cuma, saya perlukannya awal pagi Ahad, jadi bolehkah awak pastikan ia siap sebelum Sabtu petang? #tone: warm #lvl: 4 #ladder: agree_extra #speak #vocab: awal pagi]
* [Kenapa mahal sangat? #tone: blunt #lvl: 1]
  Jinx: Sebab alat ganti, bukan sebab saya! Nak saya pesan atau tidak? #explain: yes_with_a_condition
-
Jinx: Sabtu sebelum pukul 3. Janji. Janji jari kelingking pun boleh.
Sahkan. Bina ayat perkataan demi perkataan. #game: sentence_builder:bike_confirm_front
{rel_jinx >= 1: Jinx: Jumpa Sabtu! Saya bagi loceng percuma. Yang biasa. Agaknya. 🔔|Jinx: Okey, bye!}
Anda setuju dan jelaskan satu syarat anda. #pattern: negotiation #framework: yes_with_condition
-> DONE
