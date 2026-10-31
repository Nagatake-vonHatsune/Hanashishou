// Hanashishou 話匠 — Office / Meetings / The town hall (Malay version; cameo: Azula, company chairperson)

VAR band = 2
VAR rel_azula = 0

=== th1_the_question ===
Majlis town hall tahunan. Tiga ratus orang dalam dewan. Di pentas, pengerusi syarikat, Puan Azula, baru habis ucapan. Pasukan anda mahu tahu tentang polisi kerja jarak jauh yang baharu. #vocab: town hall
Puan Azula: Ada soalan? Jangan malu. Saya tak gigit. Biasanya. #explain: town_hall_questions
* {band <= 2} [Selamat pagi. Saya ada soalan tentang kerja dari rumah. #tone: neutral #lvl: 1 #ladder: ask_chair #speak]
* {band <= 3} [Selamat pagi, Puan Azula. Saya dari Pemasaran. Boleh saya tanya tentang polisi kerja jarak jauh? #tone: warm #lvl: 2 #ladder: ask_chair #speak]
* {band >= 3} [Selamat pagi, Puan Azula. Saya dari bahagian Pemasaran. Bolehkah puan terangkan sedikit lagi tentang polisi kerja jarak jauh yang baharu? #tone: warm #lvl: 3 #ladder: ask_chair #speak]
* {band == 4} [Selamat pagi, Puan Azula, dan terima kasih atas taklimat tadi. Saya dari bahagian Pemasaran; saya ingin memohon penjelasan lanjut tentang polisi kerja jarak jauh. #tone: warm #lvl: 4 #ladder: ask_chair #speak]
* [Kerja dari rumah macam mana? #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  Puan Azula: Dan awak ini...? #explain: town_hall_questions
-
-> narrow_loop

= narrow_loop
{stopping:
- Puan Azula: "Sedikit lagi" terlalu luas. Cakap dengan tepat. Apa sebenarnya yang awak mahu tahu? #loop: narrow #stretch #explain: narrow_your_question
- Puan Azula: Ada dua ratus sembilan puluh sembilan orang lagi menunggu. Satu soalan. #loop: narrow #stretch
}
* [Semua, tolong. #tone: neutral #lvl: 1]
  Dewan jadi senyap. "Semua" bukan soalan yang dia boleh jawab. #explain: narrow_your_question
  -> narrow_loop
* [Err... tak apalah. #tone: neutral #lvl: 1]
  Anda ada soalan yang penting. Jangan lepaskan: kecilkan soalan itu. #explain: narrow_your_question
  -> narrow_loop
+ {band == 1} [Bila ia mula, dan untuk semua pasukan ke? #tone: warm #lvl: 1 #ladder: narrow_question #speak]
  -> answered
+ {band <= 2} [Maaf. Soalan saya: bila ia mula, dan adakah untuk semua pasukan? #tone: warm #lvl: 2 #ladder: narrow_question #speak]
  -> answered
+ {band >= 2} [Baik. Secara khusus: bila ia bermula, dan adakah ia untuk semua pasukan atau sebahagian sahaja? #tone: warm #lvl: 3 #ladder: narrow_question #speak]
  -> answered
+ {band >= 3} [Wajar. Dua perkara, kalau begitu: bila ia berkuat kuasa, dan adakah ia akan dilaksanakan secara menyeluruh atau hanya untuk pasukan tertentu? #tone: warm #lvl: 4 #ladder: narrow_question #speak #vocab: berkuat kuasa]
  -> answered

= answered
~ rel_azula += 1
Puan Azula: Lebih baik. Ia bermula pada 1 Januari, sebagai rintis dalam dua pasukan: Kewangan dan IT. Jika berjaya, yang lain menyusul pada bulan Jun. #note: start=1 Januari
Anda tanya dengan sopan, kemudian kecilkan soalan supaya dia boleh jawab. #pattern: clarification #framework: pause_ask_check
-> DONE

=== th2_the_summary ===
Puan Azula: Itu menjawab soalan awak? #explain: town_hall_questions
-> start_check

= start_check
Sebelum rumuskan, semak: bila rintis itu mula? #recall: start
* [1 Jun]
  Itu bila pasukan lain ikut. Semak nota anda. #explain: check_notes
  -> start_check
* [Bulan depan]
  Tak secepat itu. Semak nota anda. #explain: check_notes
  -> start_check
+ [1 Januari #correct]
  -> sum_up

= sum_up
* {band <= 2} [Ya, terima kasih. Jadi, Kewangan dan IT dulu, dari 1 Januari, dan pasukan lain bulan Jun? #tone: warm #lvl: 1 #ladder: sum_up_chair #speak]
* {band <= 3} [Ya, terima kasih. Jadi ia mula dengan Kewangan dan IT pada 1 Januari, dan kami yang lain ikut bulan Jun kalau semuanya baik? #tone: warm #lvl: 2 #ladder: sum_up_chair #speak]
* {band >= 3} [Ya, terima kasih. Untuk mengesahkan: rintis bersama Kewangan dan IT mulai 1 Januari, dan pasukan lain mulai Jun jika rintis itu berjaya. #tone: warm #lvl: 3 #ladder: sum_up_chair #speak]
* {band == 4} [Ya, terima kasih. Kesimpulannya, Kewangan dan IT akan merintis dari 1 Januari, dan sekiranya berjaya, polisi ini akan dilaksanakan untuk semua pada bulan Jun. #tone: warm #lvl: 4 #ladder: sum_up_chair #speak #vocab: rintis]
-
{rel_azula >= 1: Puan Azula: Tepat. Soalan yang jelas dan rumusan yang jelas. Lebih banyak begitu, ya.|Puan Azula: Betul. Soalan seterusnya.}
Susun e-mel terima kasih anda kepada pejabat pengerusi. #game: phrase_fit:town_hall_email
Anda semak fakta, rumuskan, dan biar dia sahkan. #pattern: clarification #framework: summarise_and_check
-> DONE
