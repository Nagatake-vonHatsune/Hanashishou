// Hanashishou 話匠 — Office / Small talk / Pantry banter (Malay version, Core)
// Light teasing: take a compliment ("Mana ada"), tease back, and laugh it off ("Jangan ambil hati").

VAR band = 2
VAR rel_daniel = 0

=== pb1_the_new_shirt ===
Isnin, 8.50 pagi. Anda sedang buat kopi di pantri, pakai baju batik baru. Daniel dari bahagian Jualan masuk.
Daniel: Wah, bergaya hari ni! Baju baru ke? #explain: banter
* {band <= 2} [Terima kasih! Ya, baju baru. #tone: warm #lvl: 1 #ladder: take_compliment #speak]
* {band <= 3} [Mana ada, biasa je! Tapi terima kasih. #tone: warm #lvl: 2 #ladder: take_compliment #speak]
* {band >= 3} [Haha, terima kasih! Akhirnya saya belanja diri sendiri hujung minggu lepas. #tone: warm #lvl: 3 #ladder: take_compliment #speak]
* {band == 4} [Terima kasih, baiknya awak! Saya terbeli masa jualan murah hujung minggu, jadi lega kalau nampak okey. #tone: warm #lvl: 4 #ladder: take_compliment #speak]
* [Tak, baju ni buruk. Murah je. #tone: neutral #lvl: 1]
  Daniel: Eh, jangan cakap macam tu! Cantik apa. #explain: take_compliment
-
Daniel: Bergaya hari Isnin... ada date lepas kerja ke?
-> tease_loop

= tease_loop
{stopping:
- Daniel: Alah, cakaplah. Siapa orang yang bertuah tu? #loop: tease #stretch #explain: banter
- Daniel: Hmm, diam je... mencurigakan ni. 😏 #loop: tease #stretch
- Daniel: Okey, okey, nanti masa makan tengah hari saya korek. #loop: tease #stretch
}
* [Haha. #tone: neutral #lvl: 1]
  Daniel masih senyum dan tunggu. Ketawa saja tak cukup. #explain: one_word_answers
  -> tease_loop
* [Tak. Saya tak ada date. Saya beli baju ni sebab baju lama dah koyak, dan... #tone: neutral #lvl: 2]
  Daniel: Wah, seriusnya! Relaks, saya gurau je. #explain: banter
  -> tease_loop
* [Tak kelakar. Sudah, cukup. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Oh... maaf, maaf. Gurau je. #explain: banter
  -> tease_loop
+ {band == 1} [Tak ada date! Kerja je. Awak pula? Hujung minggu okey? #tone: warm #lvl: 1 #ladder: tease_back #speak]
  -> lunch_news
+ {band <= 2} [Haha, mana ada date, mesyuarat dengan Encik Lim je! Awak pula? Hujung minggu best? #tone: warm #lvl: 2 #ladder: tease_back #speak]
  -> lunch_news
+ {band >= 2} [Haha! Date saya cuma dengan Encik Lim pukul sepuluh. Awak pula? Nampak santai betul untuk hari Isnin. #tone: warm #lvl: 3 #ladder: tease_back #speak]
  -> lunch_news
+ {band >= 3} [Kalaulah! Date besar saya ialah mesyuarat bajet pukul sepuluh. Tapi awak tu, ceria semacam pagi Isnin; itu lebih mencurigakan. #tone: warm #lvl: 4 #ladder: tease_back #speak]
  -> lunch_news

= lunch_news
~ rel_daniel += 1
Daniel: Haha, okey, saya kalah. Hujung minggu best, terima kasih!
Mei Ling: Ha, ada pun kamu berdua! Makan tengah hari pasukan pada Jumaat, 12.30, di kedai mamak bawah. Daniel belanja, sebab dia menang pertandingan jualan! #note: lunch=Jumaat, 12.30
Daniel: Eh, siapa kata saya belanja?! 😂
Mei Ling: Jangan layan dia sangat. Pagi-pagi pun dah mulut murai. #explain: simpulan_bahasa
Anda jawab gurauan itu dengan santai, kemudian tanya dia semula. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== pb2_just_joking ===
Jumaat, 11 pagi. Mei Ling lalu di meja anda.
Mei Ling: Terima kasih tolong kemas bilik mesyuarat semalam. Awak ni memang ringan tulang! #vocab: ringan tulang #explain: simpulan_bahasa
Pukul 11.45, Daniel pula datang dengan muka serius.
Daniel: Alamak, berita buruk. Makan tengah hari batal. Encik Lim kata semua kena kerja terus. #vocab: alamak
* [Apa? Betul ke? Tapi Mei Ling kata... #tone: neutral #lvl: 1]
* [Tak adil langsung! #tone: blunt #lvl: 1]
-
Daniel: Hahaha, tengok muka awak! Saya gurau je. Jangan ambil hati, makan tengah hari tetap jadi. #vocab: jangan ambil hati #explain: joking
-> lunch_check

= lunch_check
Jadi, bila makan tengah hari pasukan? #recall: lunch
* [Jumaat, 1 petang]
  Hampir, tapi lebih awal sikit. Semak nota anda. #explain: check_notes
  -> lunch_check
* [Khamis, 12.30]
  Masa betul, hari salah. Semak nota anda. #explain: check_notes
  -> lunch_check
+ [Jumaat, 12.30 #correct]
  -> laugh

= laugh
Daniel masih senyum lebar.
* {band <= 2} [Haha, saya kena! Jumpa pukul 12.30. #tone: warm #lvl: 1 #ladder: laugh_it_off #speak]
* {band <= 3} [Haha, saya betul-betul kena tadi! Okey, jumpa di mamak pukul 12.30. #tone: warm #lvl: 2 #ladder: laugh_it_off #speak]
* {band >= 3} [Haha, sekejap tadi saya betul-betul percaya! Tapi sebab awak belanja, saya nak pesan dua teh tarik. #tone: warm #lvl: 3 #ladder: laugh_it_off #speak]
* {band == 4} [Okey, awak berjaya mengenakan saya, hebat. Tetapi selepas lakonan tadi, rasanya makan tengah hari memang patut awak tanggung. #tone: warm #lvl: 4 #ladder: laugh_it_off #speak]
* [Tak kelakar langsung. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Alah, maaflah. Jangan ambil hati.
-
{rel_daniel >= 1:
  Daniel: Hahaha, setuju! 😄
- else:
  Daniel: Okeylah, jumpa nanti.
}
Sebelum pergi, susun gurauan Daniel dari belakang. #game: sentence_builder:banter_back
Anda tunjuk yang anda boleh terima gurauan, dan balas dengan gurauan juga. #pattern: small_talk #framework: answer_detail_askback
-> DONE
