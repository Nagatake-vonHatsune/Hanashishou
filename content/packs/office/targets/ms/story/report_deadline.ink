// Hanashishou 話匠 — Office / Working with colleagues / The figures by Thursday (Malay version)
// Set in a Malaysian office. Colleagues use everyday spoken Malay (explained); the student's lines are standard Malay.

VAR band = 2
VAR rel_priya = 0

=== o1_the_request ===
Anda perlukan angka jualan suku ketiga daripada Priya di bahagian Kewangan sebelum mesyuarat hari Khamis. Sebelum menghantar mesej, cuba teka. #predict: office_tone #vocab: angka #vocab: mesyuarat
* [Sopan dan khusus: apa, mengapa dan bila. #correct]
* [Sangat ringkas, supaya tidak membuang masanya.]
* [Panjang, dengan banyak permohonan maaf.]
-
Priya: Hai! Maaf, sibuk sangat hari ni, tutup akaun hujung bulan. Ada apa? #explain: month_end #vocab: hujung bulan
* {band <= 2} [Boleh hantar fail itu? #tone: neutral #lvl: 1 #ladder: ask_file #speak]
  Priya: Fail yang mana? Banyak sangat fail hari ni.
  Anda menerangkan bahawa anda perlukan angka jualan suku ketiga untuk mesyuarat hari Khamis.
* {band <= 3} [Bila ada masa, boleh tolong hantar fail itu? #tone: warm #lvl: 2 #ladder: ask_file #speak]
  ~ rel_priya += 1
  Priya: Boleh. Angka jualan suku ketiga, kan? #explain: ms_kan
* {band >= 3} [Boleh tolong hantar fail itu sebelum mesyuarat hari Khamis? Saya hendak menyemaknya dahulu. #tone: warm #lvl: 3 #ladder: ask_file #speak #vocab: menyemak]
  ~ rel_priya += 1
  Priya: Boleh. Angka jualan suku ketiga, kan? #explain: ms_kan
* {band == 4} [Kalau tidak menyusahkan, boleh hantar fail itu sebelum hari Khamis? Dengan itu, saya boleh kenal pasti apa-apa isu sebelum mesyuarat. #tone: warm #lvl: 4 #ladder: ask_file #speak #vocab: menyusahkan #vocab: kenal pasti]
  ~ rel_priya += 1
  Priya: Boleh, idea yang bagus. Angka jualan suku ketiga, kan? #explain: ms_kan
* [Saya perlukan fail itu sekarang. #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  Priya: Sekarang? Alamak, saya tengah tutup akaun ni. Fail yang mana?
  Anda menerangkan bahawa anda perlukan angka jualan suku ketiga untuk mesyuarat hari Khamis.
-
Priya: Okey, angka jualan suku ketiga. Saya boleh hantar sebelum hari Rabu, pukul 3 petang. Nanti saya maklumkan. #note: file=angka jualan suku ketiga #note: deadline=Rabu, pukul 3 petang #explain: ms_maklumkan #vocab: maklumkan #vocab: jualan
Anda meminta dengan jelas: apa yang diperlukan, mengapa, dan bila. #pattern: request #framework: request_reason_deadline
-> DONE

=== o2_not_ready ===
Hari Rabu, pukul 4 petang. Fail belum sampai. Anda menghantar mesej kepada Priya.
Priya: Maaf sangat, angka belum disahkan lagi. Bos saya masih semak.
-> draft_loop

= draft_loop
{stopping:
- Priya: Saya boleh hantar draf dulu, tapi angka mungkin berubah. Macam mana? #loop: draft #stretch #vocab: draf
- Priya: Jadi nak draf, atau nak tunggu versi akhir? #loop: draft #stretch #vocab: versi akhir
- Priya: Maaf, saya perlu tahu apa nak hantar. Draf dulu, boleh? #loop: draft #stretch #explain: ms_boleh_tak
}
* [Apa-apa pun boleh. #tone: neutral #lvl: 1]
  Priya: Apa-apa pun? Tapi mesyuarat awak esok, kan? #explain: vague_office
  -> draft_loop
* [Awak kata pukul 3. #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  Priya: Ya, saya tahu. Saya tengah cuba sebaik mungkin.
  -> draft_loop
* [Saya tidak tahu. #tone: neutral #lvl: 1]
  Priya: Hmm. Kalau macam tu, saya tunggu bos sajalah?
  -> draft_loop
+ {band == 1} [Okey. Tolong hantar draf. #tone: neutral #lvl: 1 #ladder: accept_draft #speak]
  -> agreed
+ {band <= 2} [Tidak mengapa. Boleh hantar draf hari ini dan versi akhir kemudian? #tone: warm #lvl: 2 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed
+ {band >= 2} [Tiada masalah. Boleh hantar draf hari ini, dan angka muktamad selepas disahkan? #tone: warm #lvl: 3 #ladder: accept_draft #speak #vocab: muktamad]
  ~ rel_priya += 1
  -> agreed
+ {band >= 3} [Itu sesuai untuk saya. Kalau awak boleh hantar draf hari ini, saya akan mula menyemaknya, dan awak boleh hantar angka yang disahkan apabila sudah siap. #tone: warm #lvl: 4 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed

= agreed
Priya: Okey, saya hantar draf sekarang. Versi akhir sebelum hari Khamis, pukul 10 pagi, sebelum mesyuarat awak. #note: final=Khamis, pukul 10 pagi
Latih permintaan ini. Susun frasa mengikut urutan yang betul. #game: phrase_fit:office_draft
Anda mengubah kelewatan menjadi rancangan yang sesuai untuk kedua-dua pihak. #vocab: rancangan #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== o3_before_the_meeting ===
Pagi Khamis. Pengurus anda singgah di meja anda. #vocab: pengurus
Encik Lim: Selamat pagi. Angka suku ketiga daripada Priya, dah dapat? #explain: ms_dah_dapat
-> final_check

= final_check
Encik Lim: Pukul berapa Priya kata versi akhir akan sampai? #recall: final
* [Rabu, pukul 3 petang]
  Encik Lim: Hmm, itu rancangan asal, sebelum kelewatan. #explain: check_notes #vocab: kelewatan
  -> final_check
* [Khamis, pukul 3 petang]
  Encik Lim: Pukul 3? Mesyuarat kita pukul 11. Betul ke? #explain: check_notes
  -> final_check
+ [Khamis, pukul 10 pagi #correct]
  Encik Lim: Bagus, itu sebelum mesyuarat.
  -> thanks

= thanks
Pukul 9.50 pagi, angka akhir sampai. Anda membalas mesej Priya.
* {band <= 2} [Terima kasih untuk fail itu. #tone: neutral #lvl: 1 #ladder: thank_colleague #speak]
  Priya: Sama-sama!
* {band <= 3} [Terima kasih kerana menghantar angka itu dengan segera. #tone: warm #lvl: 2 #ladder: thank_colleague #speak #vocab: dengan segera]
  ~ rel_priya += 1
  Priya: Tak ada masalah! Semoga berjaya dalam mesyuarat.
* {band >= 3} [Terima kasih banyak-banyak kerana menghantar angka itu tepat pada masanya. Sangat membantu. #tone: warm #lvl: 3 #ladder: thank_colleague #speak #vocab: tepat pada masanya]
  ~ rel_priya += 1
  Priya: Baguslah kalau membantu! Semoga berjaya dalam mesyuarat.
* {band == 4} [Terima kasih kerana menghantar angka akhir sebelum mesyuarat. Saya tahu sekarang hujung bulan, jadi saya sangat menghargainya. #tone: warm #lvl: 4 #ladder: thank_colleague #speak]
  ~ rel_priya += 1
  Priya: Terima kasih sebab faham. Semoga berjaya dalam mesyuarat!
* [Saya amat berbesar hati atas kerjasama dan budi baik saudari. #tone: formal #lvl: 2]
  Priya: Haha, formalnya! Sama-sama. #explain: too_formal #vocab: kerjasama
* [Okey. #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  Priya: ...Okey.
-
Sebelum mesyuarat, semak beberapa perkataan minggu ini. #game: vocab_quiz:office_words
{rel_priya >= 2: Priya: Eh, nanti makan tengah hari sama-sama? Ada kedai nasi lemak baru kat bawah.|Priya: Okey, semoga berjaya dalam mesyuarat!}
Anda berterima kasih untuk sesuatu yang khusus dan menyatakan mengapa ia penting. #pattern: thanks #framework: thank_specific_impact
-> DONE
