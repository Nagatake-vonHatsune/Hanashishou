// Hanashishou 話匠 — Home and Condo / The new neighbour (Malay version)
// Set in a Malaysian condo. Bands 1-2 and narration use root words (no be-/ber-/meN- verbs).

VAR band = 2
VAR rel_hassan = 0

=== nb1_hello ===
Anda pindah ke unit 12-3A minggu lepas. Di lobi lif, anda jumpa jiran dari unit 12-3C. Teka: apa cara yang baik untuk mula? #predict: greet_first #vocab: lobi lif
* [Beri salam, kemudian sebut nama dan nombor unit. #correct]
* [Terus tanya tentang peraturan sampah.]
* [Angguk saja dan tunggu lif.]
-
Encik Hassan: Eh, helo! Awak yang baru pindah ke 12-3A, kan? #explain: ms_kan
* {band <= 2} [Helo. Saya Kenji. Saya tinggal di 12-3A. #tone: neutral #lvl: 1 #ladder: introduce_self #speak]
* {band <= 3} [Helo, ya, saya Kenji. Saya baru pindah ke 12-3A. Gembira jumpa encik. #tone: warm #lvl: 2 #ladder: introduce_self #speak #vocab: pindah]
  ~ rel_hassan += 1
* {band >= 3} [Hai, ya, betul. Saya Kenji. Saya berpindah ke 12-3A minggu lepas. Gembira dapat berkenalan. #tone: warm #lvl: 3 #ladder: introduce_self #speak #vocab: berkenalan]
  ~ rel_hassan += 1
* {band == 4} [Hai, ya, saya Kenji. Saya berpindah ke 12-3A minggu lepas, jadi saya masih menyesuaikan diri di sini. Gembira dapat berkenalan dengan encik. #tone: warm #lvl: 4 #ladder: introduce_self #speak #vocab: menyesuaikan diri]
  ~ rel_hassan += 1
* [Ya. #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Encik Hassan: ...Okey. Selamat datang.
-
Encik Hassan: Saya Hassan, unit 12-3C. Selamat datang! Awak dari mana? #note: neighbour=Hassan #remember: neighbour=Hassan #explain: small_talk_questions
* {band <= 2} [Saya dari Jepun. Saya kerja di KL. #tone: neutral #lvl: 1 #ladder: small_talk_answer #speak]
* {band <= 3} [Saya dari Osaka, di Jepun. Saya kerja di syarikat dekat KL Sentral. #tone: warm #lvl: 2 #ladder: small_talk_answer #speak]
* {band >= 3} [Saya dari Osaka. Saya datang ke sini untuk bekerja, di pejabat berhampiran KL Sentral. Encik pula? #tone: warm #lvl: 3 #ladder: small_talk_answer #speak #vocab: encik pula]
* {band == 4} [Asalnya dari Osaka. Syarikat menghantar saya ke sini kira-kira sebulan lalu. Encik sudah lama tinggal di sini? #tone: warm #lvl: 4 #ladder: small_talk_answer #speak #vocab: asalnya]
-
Encik Hassan: Oh, Jepun! Bagus. Saya dah lima tahun di sini. Kalau perlu apa-apa, tanya saja, okey?
Anda beri salam, sebut nama dan satu butiran, dan cerita terus jalan. #pattern: small_talk #framework: greet_name_detail
-> DONE

=== nb2_rubbish ===
Malam itu, tong sampah dapur anda penuh, dan anda tak tahu di mana nak buang sampah. Anda hantar mesej kepada Encik Hassan. #vocab: sampah
Encik Hassan: Hai Kenji! Ada apa?
-> rubbish_loop

= rubbish_loop
{stopping:
- Encik Hassan: Perlu tolong apa-apa? #loop: rubbish #stretch
- Encik Hassan: Maaf, saya kurang faham. Chute sampah, atau kitar semula? #loop: rubbish #stretch #vocab: kitar semula
}
* [Sampah. Mana? #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Encik Hassan: Sampah biasa ke, kitar semula? #explain: vague_home
  -> rubbish_loop
* [Maaf sangat ganggu malam-malam! Maaf sangat! #tone: formal #lvl: 1]
  Encik Hassan: Tak apalah, baru pukul 8! Nak tanya apa? #explain: apology_brief
  -> rubbish_loop
+ {band == 1} [Saya buang sampah di mana? #tone: neutral #lvl: 1 #ladder: ask_rules #speak]
  -> rules
+ {band <= 2} [Maaf ganggu. Saya nak buang sampah. Buang di mana? #tone: warm #lvl: 2 #ladder: ask_rules #speak]
  ~ rel_hassan += 1
  -> rules
+ {band >= 2} [Maaf mengganggu. Boleh encik beritahu di mana saya perlu membuang sampah, dan bagaimana dengan kitar semula? #tone: warm #lvl: 3 #ladder: ask_rules #speak]
  ~ rel_hassan += 1
  -> rules
+ {band >= 3} [Maaf mengganggu. Saya masih belum biasa dengan bangunan ini: di mana sampah perlu dibuang, dan adakah hari khusus untuk kitar semula? #tone: warm #lvl: 4 #ladder: ask_rules #speak]
  ~ rel_hassan += 1
  -> rules

= rules
Encik Hassan: Sampah biasa masuk chute sebelah lif. Barang kitar semula letak dalam tong biru di bawah. Lori datang ambil hari Selasa. #note: rubbish=chute sebelah lif #note: recycling=Selasa #explain: condo_rubbish #vocab: tong
-> day_check

= day_check
Malam Isnin, anda ada satu beg botol. Lori kitar semula datang hari apa? #recall: recycling
* [Khamis]
  Anda semak nota. Bukan itu yang Encik Hassan cakap. #explain: check_notes
  -> day_check
* [Sabtu]
  Anda semak nota. Bukan itu yang Encik Hassan cakap. #explain: check_notes
  -> day_check
+ [Selasa #correct]
  Betul: Selasa, esok. Anda bawa botol ke bawah malam ini.
  -> thanks

= thanks
Hantar mesej terima kasih kepada Encik Hassan. Bina ayat satu demi satu perkataan. #game: sentence_builder:neighbour_thanks_front
{rel_hassan >= 2: Encik Hassan: Sama-sama! Jumpa lagi, Kenji.|Encik Hassan: Okey. Jumpa lagi.} #vocab: jumpa lagi
Anda minta maaf sebab ganggu, tanya satu soalan yang jelas, dan ucap terima kasih. #pattern: clarification #framework: excuse_ask_thank
-> DONE
