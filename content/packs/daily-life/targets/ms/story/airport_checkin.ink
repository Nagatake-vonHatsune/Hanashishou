// Hanashishou 話匠 — Daily Life / Travel / Airport check-in (Malay version)

VAR band = 2
VAR rel_agent = 0

=== ac1_the_bag ===
Lapangan terbang. Syarikat penerbangan tambang murah anda benarkan 20 kilogram bagasi daftar masuk. Beg anda 23 kilogram. Di dalamnya ada tiga kilogram buku untuk sepupu anda. #note: limit=20 kilogram
Kaunter Daftar Masuk: Beg awak 23 kilo. Hadnya 20. Caj lebihan bagasi RM150. #explain: baggage_options #vocab: lebihan bagasi
* {band <= 2} [RM150? Mahal. Boleh saya keluarkan sikit barang? #tone: neutral #lvl: 1 #ladder: propose_move #speak]
* {band <= 3} [Oh, maaf. Boleh saya pindah sikit barang ke bagasi tangan? #tone: warm #lvl: 2 #ladder: propose_move #speak #vocab: bagasi tangan]
* {band >= 3} [Ah, maaf. Boleh saya pindahkan beberapa buku ke bagasi tangan, bukan bayar caj? #tone: warm #lvl: 3 #ladder: propose_move #speak]
* {band == 4} [Maaf, saya tersilap anggar. Bolehkah saya memindahkan beberapa buku ke bagasi kabin dan bukannya membayar caj lebihan? #tone: warm #lvl: 4 #ladder: propose_move #speak #vocab: bagasi kabin]
* [Mahal sangat! #tone: blunt #lvl: 1]
  ~ rel_agent -= 1
  Kaunter Daftar Masuk: Itu harga yang ditetapkan, maaf. #explain: baggage_options
-
-> weight_loop

= weight_loop
{stopping:
- Kaunter Daftar Masuk: Boleh, tapi bagasi tangan maksimum 7 kilo. Berapa beratnya sekarang? #loop: weight #stretch #explain: baggage_options
- Kaunter Daftar Masuk: Cepat sikit, ya. Ramai orang beratur di belakang. #loop: weight #stretch
}
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Kaunter Daftar Masuk: Letak atas penimbang, ya. #explain: baggage_options
  -> weight_loop
* [Boleh lepaskan saja kali ini? #tone: neutral #lvl: 1]
  Kaunter Daftar Masuk: Maaf, tak boleh. Sistem tak benarkan. #explain: baggage_options
  -> weight_loop
+ {band == 1} [Ia 4 kilo. Saya pindah 3 kilo buku. Jadi 7. Okey? #tone: warm #lvl: 1 #ladder: check_weight #speak]
  -> sorted
+ {band <= 2} [Sekarang 4 kilo. Kalau saya pindah 3 kilo buku, jadi 7. Okey tak? #tone: warm #lvl: 2 #ladder: check_weight #speak]
  -> sorted
+ {band >= 2} [Lebih kurang 4 kilo, jadi kalau saya pindahkan 3 kilo buku, kedua-dua beg tepat pada had. Boleh begitu? #tone: warm #lvl: 3 #ladder: check_weight #speak]
  -> sorted
+ {band >= 3} [Lebih kurang 4 kilo, jadi dengan memindahkan 3 kilo buku, kedua-dua beg tepat pada had. Adakah itu boleh diterima? #tone: warm #lvl: 4 #ladder: check_weight #speak]
  -> sorted

= sorted
~ rel_agent += 1
Kaunter Daftar Masuk: Tepat 20. Bagus. Ini pas masuk awak. Pintu 12, naik pesawat pukul 9.40. #note: gate=Pintu 12
Anda cadangkan penyelesaian, beri nombor, dan semak sama ada okey. #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== ac2_the_gate ===
Empat puluh minit kemudian, di Pintu 12, skrin tunjuk: PERTUKARAN PINTU. Ada pengumuman, tapi susah dengar.
-> gate_check

= gate_check
Pintu berapa yang tertulis pada pas masuk anda? #recall: gate
* [Pintu 2]
  Bukan. Semak nota anda. #explain: check_notes
  -> gate_check
* [Pintu 21]
  Nombornya terbalik. Semak nota anda. #explain: check_notes
  -> gate_check
+ [Pintu 12 #correct]
  Ya, Pintu 12, dan sekarang ia sudah tukar. Anda tanya seorang staf.
  -> ask

= ask
* {band <= 2} [Maaf. Penerbangan saya di Pintu 12. Sekarang di mana? #tone: warm #lvl: 1 #ladder: ask_gate #speak]
* {band <= 3} [Maaf, penerbangan saya di Pintu 12, tapi pintu sudah tukar. Awak tahu pintu baharu? #tone: warm #lvl: 2 #ladder: ask_gate #speak]
* {band >= 3} [Maaf mengganggu; penerbangan saya sepatutnya dari Pintu 12, tapi skrin kata sudah bertukar. Boleh beritahu ke mana ia dipindahkan? #tone: warm #lvl: 3 #ladder: ask_gate #speak]
* {band == 4} [Maaf menyusahkan: penerbangan saya dijadualkan menaiki pesawat di Pintu 12, tetapi pintunya telah bertukar. Adakah anda tahu ke mana ia dipindahkan? #tone: warm #lvl: 4 #ladder: ask_gate #speak]
-
Staf Lapangan Terbang: Saya semak... Pintu 31. Sepuluh minit berjalan kaki, jadi pergi sekarang!
Ucap terima kasih dengan cepat. Bina ayat satu demi satu perkataan. #game: sentence_builder:gate_thanks_front
Anda tegur dengan sopan, tanya satu soalan yang jelas, dan ucap terima kasih. #pattern: thanks #framework: excuse_ask_thank
-> DONE
