// Hanashishou 話匠 — Office / Working with colleagues / Can you cover for me? (Malay version)

VAR band = 2
VAR rel_daniel = 0

=== x1_the_favour ===
Hari Jumaat anda sibuk: sebuah laporan perlu dihantar sebelum pukul 4 petang. Mesej daripada Daniel di bahagian Jualan masuk, meminta tolong. Mula-mula, cuba teka. #predict: decline_style #vocab: minta tolong #vocab: tarikh akhir
* [Menolak, dengan sebab dan pilihan lain. #correct]
* [Bersetuju, kemudian bekerja lewat.]
* [Tidak membalas sehingga hari Jumaat.]
-
Daniel: Bro, boleh tolong tak? Jumaat pukul 3, ada panggilan dengan klien, Encik Tan. Hari tu saya kena outstation. #note: call=Jumaat pukul 3 #note: client=Encik Tan #explain: ms_outstation #vocab: klien #vocab: luar kawasan
-> favour_loop

= favour_loop
{stopping:
- Laporan anda perlu dihantar sebelum pukul 4 petang hari Jumaat. Anda tidak boleh buat kedua-duanya. #loop: favour #stretch
- Daniel: Jadi macam mana? Boleh ke tak? #loop: favour #stretch #explain: ms_boleh_tak
- Daniel: Maaf desak, saya cuma perlu tahu hari ni. #loop: favour #stretch
}
* [Erm... mungkin? #tone: neutral #lvl: 1]
  Daniel: Mungkin? Saya perlukan jawapan yang jelas, bro. #explain: maybe_unclear_office
  -> favour_loop
* [Okey, saya buat. #tone: warm #lvl: 1]
  Anda teringat tarikh akhir pukul 4. Sebenarnya anda tidak boleh. #explain: dont_agree_if_you_cant
  -> favour_loop
* [Tak nak. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Wah, sejuknya jawapan.
  -> favour_loop
+ {band == 1} [Maaf, saya tidak boleh. Saya sibuk pada hari Jumaat. #tone: neutral #lvl: 1 #ladder: decline_favour #speak]
  -> declined
+ {band <= 2} [Maaf, hari Jumaat saya tidak boleh. Saya ada tarikh akhir. Mungkin boleh tanya Aisyah? #tone: warm #lvl: 2 #ladder: decline_favour #speak]
  ~ rel_daniel += 1
  -> declined
+ {band >= 2} [Maaf, saya tidak dapat mengambil panggilan itu pada hari Jumaat kerana ada tarikh akhir pukul 4. Bolehkah Aisyah tolong? #tone: warm #lvl: 3 #ladder: decline_favour #speak]
  ~ rel_daniel += 1
  -> declined
+ {band >= 3} [Saya memang hendak membantu, tetapi saya terikat dengan tarikh akhir pukul 4 pada hari Jumaat. Adakah membantu kalau saya beri taklimat kepada Aisyah, atau saya ambil panggilan susulan minggu depan? #tone: warm #lvl: 4 #ladder: decline_favour #speak #vocab: terikat #vocab: taklimat #vocab: susulan]
  ~ rel_daniel += 1
  -> declined

= declined
Daniel: Okey, tak apa. Saya tanya Aisyah. Boleh hantar nota klien kepada dia sebelum Jumaat? #note: notes=nota klien
Latih cara menolak dengan sopan. Susun frasa mengikut urutan yang betul. #game: phrase_fit:office_decline
Anda menolak dengan baik, memberi sebab, dan menawarkan cara lain. #vocab: sebab #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== x2_next_week ===
Hari Isnin. Daniel singgah di meja anda.
Daniel: Terima kasih sebab hantar nota kepada Aisyah. Panggilan tu berjalan lancar!
-> client_check

= client_check
Daniel: Eh, siapa nama klien tu? Saya lupa nak tulis. #recall: client
* [Encik Lim]
  Daniel: Encik Lim? Itu pengurus awaklah! #explain: check_notes
  -> client_check
* [Encik Raju]
  Daniel: Hmm, rasanya bukan. #explain: check_notes
  -> client_check
+ [Encik Tan #correct]
  Daniel: Ya, Encik Tan! Terima kasih.
  -> next_time

= next_time
Daniel: Maaf sebab minta tolong lambat minggu lepas. Lain kali boleh saya minta tolong lagi?
* {band <= 2} [Lain kali, beritahu awal. Saya boleh tolong. #tone: neutral #lvl: 1 #ladder: offer_help #speak]
* {band <= 3} [Lain kali, kalau beritahu lebih awal, saya boleh tolong. #tone: warm #lvl: 2 #ladder: offer_help #speak]
* {band >= 3} [Kalau awak beritahu beberapa hari lebih awal lain kali, saya sudi membantu. #tone: warm #lvl: 3 #ladder: offer_help #speak]
* {band == 4} [Saya sudi membantu lain kali. Kalau beri notis dua tiga hari lebih awal, saya boleh rancang kerja saya. #tone: warm #lvl: 4 #ladder: offer_help #speak #vocab: notis]
* [Tidak, jangan minta tolong saya lagi. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
-
{rel_daniel >= 0: Daniel: Setuju. Lain kali saya beritahu dua hari lebih awal.|Daniel: Okey... lain kali saya beritahu sekurang-kurangnya dua hari lebih awal.} #note: notice=dua hari
Semak beberapa perkataan minggu ini. #game: vocab_quiz:office_words2
Anda bersetuju membantu, dengan satu syarat yang jelas. #pattern: negotiation #framework: yes_with_condition
-> DONE
