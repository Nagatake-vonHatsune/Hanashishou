// Hanashishou 話匠 — Office / Meetings / The stand-up update (Malay version)

VAR band = 2
VAR rel_lim = 0

=== su1_the_standup ===
Mesyuarat ringkas pagi Isnin. Setiap orang dapat satu minit. Projek anda: tinjauan pelanggan. Anda habis kumpul jawapan hari Jumaat. Sekarang anda analisis jawapan itu. Laporan perlu siap hari Jumaat. #note: next=Jumaat #vocab: tinjauan
Encik Lim: Okey, giliran awak. Tinjauan itu sampai mana? #explain: done_now_next
* {band <= 2} [Tinjauan sudah habis. Sekarang saya semak jawapan. Laporan siap hari Jumaat. #tone: neutral #lvl: 1 #ladder: give_update #speak]
* {band <= 3} [Tinjauan habis minggu lepas. Sekarang saya tengok jawapan, dan laporan akan siap hari Jumaat. #tone: warm #lvl: 2 #ladder: give_update #speak]
* {band >= 3} [Tinjauan ditutup pada hari Jumaat. Saya sedang menganalisis jawapan, dan laporan dijangka siap pada Jumaat ini. #tone: warm #lvl: 3 #ladder: give_update #speak #vocab: dijangka]
* {band == 4} [Ringkasnya: tinjauan ditutup pada hari Jumaat, saya sedang meneliti jawapan, dan laporan berada di landasan untuk siap Jumaat ini. #tone: warm #lvl: 4 #ladder: give_update #speak]
* [Tinjauan okey. #tone: blunt #lvl: 1]
  Encik Lim: Okey macam mana? Sudah habis? #explain: done_now_next
-
-> rate_loop

= rate_loop
{stopping:
- Encik Lim: Bagus. Kadar maklum balas berapa? #loop: rate #stretch #explain: dont_fake_understanding
- Encik Lim: Lebih kurang? Satu nombor saja. #loop: rate #stretch
}
* [Rasanya dalam 90%. #tone: neutral #lvl: 1]
  Anda teka. Kalau nombor itu salah, ia mungkin masuk dalam slaid. #explain: dont_fake_understanding
  -> rate_loop
* [Err... emm... #tone: neutral #lvl: 1]
  Senyap terasa lama dalam mesyuarat ringkas. Tak apa cakap anda akan semak. #explain: dont_fake_understanding
  -> rate_loop
+ {band == 1} [Maaf, saya tak tahu sekarang. Saya semak dan beritahu hari ini. #tone: warm #lvl: 1 #ladder: admit_check #speak]
  -> noted
+ {band <= 2} [Saya tak pasti sekarang. Saya semak dan hantar kepada Encik Lim lepas mesyuarat. #tone: warm #lvl: 2 #ladder: admit_check #speak]
  -> noted
+ {band >= 2} [Saya tak ada angka tepat sekarang, tapi saya akan semak dan e-mel kepada Encik Lim sejurus selepas ini. #tone: warm #lvl: 3 #ladder: admit_check #speak]
  -> noted
+ {band >= 3} [Saya tidak mahu memberikan angka yang salah secara spontan, jadi izinkan saya menyemak dan menghantarnya melalui e-mel sejurus selepas mesyuarat. #tone: warm #lvl: 4 #ladder: admit_check #speak]
  -> noted

= noted
~ rel_lim += 1
Encik Lim: Bagus, terima kasih. Seterusnya!
Anda cakap apa yang sudah siap, apa yang sedang jalan, dan apa seterusnya, tanpa teka. #pattern: description #framework: present_past_future
-> DONE

=== su2_the_follow_up ===
Lepas mesyuarat, anda semak: kadar maklum balas ialah 64%. Rakan sekerja anda, Priya, datang.
Priya: Encik Lim mahu laporan penuh untuk lembaga pengarah. Bila tarikh akhir, ya?
-> next_check

= next_check
Bila laporan itu perlu siap? #recall: next
* [Rabu]
  Terlalu awal. Semak nota anda. #explain: check_notes
  -> next_check
* [Isnin depan]
  Itu lepas deadline. Semak nota anda. #explain: check_notes
  -> next_check
+ [Jumaat #correct]
  Priya: Jumaat. Bagus, saya beritahu dia.
  -> email

= email
Sekarang tulis e-mel susulan kepada Encik Lim. Susun ikut urutan. #game: phrase_fit:followup_email
* {band <= 2} [Saya sudah hantar nombor itu kepada Encik Lim. Terima kasih, Priya. #tone: warm #lvl: 1 #ladder: close_loop #speak]
* {band <= 3} [Saya baru e-mel nombor itu kepada Encik Lim, jadi dia sudah ada. Terima kasih, Priya. #tone: warm #lvl: 2 #ladder: close_loop #speak]
* {band >= 3} [Saya baru hantar kadar maklum balas kepada Encik Lim, dan saya sertakan awak dalam salinan, supaya kita semua faham perkara yang sama. #tone: warm #lvl: 3 #ladder: close_loop #speak]
* {band == 4} [Saya baru menghantar angka itu kepada Encik Lim dan menyertakan awak dalam salinan, supaya kita semua sehaluan sebelum Jumaat. #tone: warm #lvl: 4 #ladder: close_loop #speak #vocab: sehaluan]
-
Priya: Bagus. Cepatnya!
Anda buat susulan seperti yang anda janji, dengan fakta dan tarikh seterusnya. #pattern: description #framework: summarise_propose_check
-> DONE
