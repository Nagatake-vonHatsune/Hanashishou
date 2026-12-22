// Hanashishou 話匠 — Social / Special guests / Demo day (Malay version)

VAR band = 2
VAR rel_inventor = 0

=== jd1_the_booth ===
Hari demo syarikat permulaan di sebuah dewan besar. Kawan anda, seorang pereka, bina dron penghantaran, SkyBox. Anda tolong di gerai dia. Ada bunyi bip. Dia di bawah meja dengan pemutar skru.
Pereka: Pengunjung datang! Cakap dengan dia! Saya perlu dua minit. Mungkin lima. Bateri empat puluh minit, beritahu dia! #note: battery=empat puluh minit
Pengunjung: Hai. Benda ini buat apa?
* {band <= 2} [Hai! Ini dron. Ia hantar barang kecil ke rumah. #tone: warm #lvl: 1 #ladder: explain_gadget #speak]
* {band <= 3} [Hai! Ini dron kecil yang hantar bungkusan ke balkoni awak. #tone: warm #lvl: 2 #ladder: explain_gadget #speak #vocab: balkoni]
* {band >= 3} [Hai! Ini dron penghantaran untuk bungkusan kecil. Ia letak terus di balkoni, jadi awak tak perlu turun ke pondok pengawal. #tone: warm #lvl: 3 #ladder: explain_gadget #speak #vocab: balkoni]
* {band == 4} [Dron hantar barang. Bungkusan sampai terus ke balkoni, tak payah lagi turun ambil pakai kain pelikat. #tone: warm #lvl: 4 #ladder: explain_gadget #speak]
* [Tanya dia. #tone: blunt #lvl: 1]
  Pengunjung: Tanya... siapa? Meja? #explain: explain_simply
-
-> safe_loop

= safe_loop
{stopping:
- Pengunjung: Menarik. Tapi selamat ke? Dron atas kepala orang buat saya risau. #loop: safe #stretch #explain: explain_simply
- Pengunjung: Hmm. Saya masih tak pasti tentang keselamatan. #loop: safe #stretch
}
* [Ya, sangat selamat. Percayalah. #tone: neutral #lvl: 1]
  "Percayalah" bukan sebab. Beri satu fakta. #explain: explain_simply
  -> safe_loop
* [Saya tak tahu. Er, tolong? #tone: neutral #lvl: 1]
  Pereka: Sibuk! Awak boleh! #explain: explain_simply
  -> safe_loop
+ {band == 1} [Soalan bagus. Ia terbang atas bangunan saja. Ia stop kalau nampak orang. #tone: warm #lvl: 1 #ladder: answer_safety #speak]
  -> answered
+ {band <= 2} [Soalan bagus. Ia cuma terbang atas bangunan, dan ia stop kalau ada orang di bawah. #tone: warm #lvl: 2 #ladder: answer_safety #speak]
  -> answered
+ {band >= 2} [Kerisauan yang wajar. Ia cuma terbang ikut laluan tetap atas bangunan, dan ia berhenti di udara jika mengesan orang di bawah. #tone: warm #lvl: 3 #ladder: answer_safety #speak #vocab: mengesan]
  -> answered
+ {band >= 3} [Patut pun risau. Laluannya tetap, atas bangunan saja. Kalau nampak orang di bawah, dia berhenti, tunggu orang tu lalu dulu. #tone: warm #lvl: 4 #ladder: answer_safety #speak]
  -> answered

= answered
~ rel_inventor += 1
Pengunjung: Oh, bijak. Sebenarnya saya pelabur. Boleh saya tanya lagi?
Anda terangkan dalam satu ayat, kemudian jawab kerisauan itu dengan fakta. #pattern: description #framework: what_where_how
-> DONE

=== jd2_the_investor ===
Kawan anda keluar dari bawah meja, penuh habuk.
Pereka: Dah baiki! Rasanya. Oh! Helo!
-> battery_check

= battery_check
Pengunjung: Bateri tahan berapa lama? #recall: battery
* [Empat jam]
  Kawan anda tentu suka, tapi bukan. Semak nota anda. #explain: check_notes
  -> battery_check
* [Sepuluh minit]
  Itu perjalanan yang sangat pendek! Semak nota anda. #explain: check_notes
  -> battery_check
+ [Empat puluh minit #correct]
  Pengunjung: Empat puluh minit. Cukup untuk satu bangunan. Bagus.
  -> close

= close
Pengunjung: Saya nak bincang lagi. Ada kad?
* {band <= 2} [Ya! Ini kad dia. Terima kasih sebab datang! #tone: warm #lvl: 1 #ladder: close_politely #speak]
* {band <= 3} [Mestilah! Ini kad dia. Terima kasih banyak sebab singgah! #tone: warm #lvl: 2 #ladder: close_politely #speak]
* {band >= 3} [Tentu. Ini kad pengasasnya. Dia otak di sebalik semua ini, jadi dia boleh cerita semuanya. Terima kasih kerana singgah! #tone: warm #lvl: 3 #ladder: close_politely #speak #vocab: otak di sebalik]
* {band == 4} [Ada, ini kad dia sendiri. Suka dia kalau dapat bincang. Nak saya beritahu encik akan telefon? #tone: warm #lvl: 4 #ladder: close_politely #speak]
-
Pereka: Pembantu. Gerai. Terbaik!
Beritahu kawan anda berita baik itu. Bina ayat satu demi satu perkataan. #game: sentence_builder:investor_news_front
Anda ucap terima kasih, beri langkah seterusnya, dan hubungkan dia dengan orang yang betul. #pattern: thanks #framework: thank_accept_ask
-> DONE
