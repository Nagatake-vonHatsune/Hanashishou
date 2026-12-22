// Hanashishou 話匠 — Social Life / Puan Tan moments / Not as ordered (Malay version; a demanding perfectionist)
// A dish arrives wrong and your friend is ready to explode: raise it calmly with the waiter, then thank him.

VAR band = 2
VAR rel_chair = 0

=== re1_the_steak ===
Makan malam dengan pelanggan di restoran mewah, bersama pengurus anda, Puan Tan. Dia pesan stik medium-rare. Yang sampai, well-done. #note: order=medium-rare
Puan Tan: Well-done. Saya cakap medium-rare, dengan sangat jelas. Panggil dia. Tak, biar saya sendiri. #explain: calm_complaint
-> calm_loop

= calm_loop
{stopping:
- Puan Tan: Ini tidak boleh diterima. Saya mahu pengurus, tukang masak, dan permohonan maaf bertulis. #loop: calm #stretch
- Puan Tan: Kenapa awak duduk saja? Dia dah jalan pergi! #loop: calm #stretch
- Puan Tan: Baiklah. Awak cakap dengan dia. Tapi kalau tak selesai, saya yang akan buat. #loop: calm #stretch
}
* [Tenang, Puan Tan. #tone: blunt #lvl: 1]
  ~ rel_chair -= 1
  Puan Tan: Jangan suruh saya bertenang. #explain: calm_complaint
  -> calm_loop
* [Hoi! Ini salah! #tone: blunt #lvl: 1]
  Pelayan: Oh... apa yang salah, ya? #explain: calm_complaint
  -> calm_loop
* [Tak apa, kita makan saja. #tone: neutral #lvl: 1]
  Puan Tan: Langsung tidak. #explain: calm_complaint
  -> calm_loop
+ {band == 1} [Maaf. Stik ini well-done. Dia pesan medium-rare. #tone: warm #lvl: 1 #ladder: raise_order #speak]
  -> fixed
+ {band <= 2} [Maaf, encik. Rasanya stik ini well-done, tapi dia pesan medium-rare. #tone: warm #lvl: 2 #ladder: raise_order #speak]
  -> fixed
+ {band >= 2} [Maaf mengganggu. Rasanya ada salah faham: yang ini well-done, sedangkan dia pesan medium-rare. Boleh tukar? #tone: warm #lvl: 3 #ladder: raise_order #speak]
  -> fixed
+ {band >= 3} [Maaf menyusahkan, encik. Nampaknya stik ini dimasak well-done, sedangkan dia memesan medium-rare. Bolehkah ia dimasak semula? #tone: warm #lvl: 4 #ladder: raise_order #speak #vocab: dimasak semula]
  -> fixed

= fixed
~ rel_chair += 1
Pelayan: Oh, saya minta maaf! Saya minta tukang masak buat yang baru sekarang juga.
Puan Tan: Hm. Itu... boleh diterima.
Anda mula dengan lembut, cakap apa yang salah tanpa salahkan sesiapa, dan sebut apa yang dia pesan. #pattern: complaint #framework: polite_correction
-> DONE

=== re2_the_new_one ===
Sepuluh minit kemudian, pelayan itu datang semula.
-> order_check

= order_check
Pelayan: Untuk kepastian kali ini: dia nak stik itu macam mana tadi? #recall: order
* [Well-done]
  Mata Puan Tan jadi kecil. Cepat, semak nota anda. #explain: check_notes
  -> order_check
* [Medium]
  Hampir, tapi bukan. Semak nota anda. #explain: check_notes
  -> order_check
+ [Medium-rare #correct]
  Pelayan: Medium-rare. Baik, silakan.
  -> thanks

= thanks
Puan Tan potong stik itu. Sempurna. Dia angguk sekali: pujian tertinggi.
* {band <= 2} [Terima kasih banyak. Sekarang sempurna. #tone: warm #lvl: 1 #ladder: thank_waiter #speak]
* {band <= 3} [Terima kasih sebab tukar dengan cepat. Sekarang sempurna. #tone: warm #lvl: 2 #ladder: thank_waiter #speak]
* {band >= 3} [Terima kasih banyak kerana menyelesaikannya dengan cepat; masakannya tepat sekali. Malam dia jadi gembira semula. #tone: warm #lvl: 3 #ladder: thank_waiter #speak #vocab: menyelesaikan]
* {band == 4} [Terima kasih kerana menanganinya dengan pantas dan penuh budi bahasa; masakannya memang tepat. Ia telah menyelamatkan malam kami. #tone: warm #lvl: 4 #ladder: thank_waiter #speak #vocab: budi bahasa]
-
Ucap terima kasih sekali lagi, dengan ringkas. Bina ayat perkataan demi perkataan. #game: sentence_builder:restaurant_thanks_front
{rel_chair >= 1: Puan Tan: Awak uruskan dengan baik. Ingatkan saya untuk bawa awak ke setiap restoran.|Puan Tan: Lain kali, biar saya uruskan.}
Anda ucap terima kasih untuk apa yang dia buat, dan cakap bagaimana ia bantu anda. #pattern: thanks #framework: thank_specific_impact
-> DONE
