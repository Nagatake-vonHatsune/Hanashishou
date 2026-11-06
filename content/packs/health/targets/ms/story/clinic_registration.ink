// Hanashishou 話匠 — Health / Seeing a doctor / First visit at the clinic (Malay version, Starter)
// Register at a new clinic: say it's your first visit, hand over your ID, remember your number, then tell the nurse what's wrong.

VAR band = 2
VAR rel_clinic = 0

=== cr1_the_counter ===
Anda sakit tekak, jadi anda pergi ke klinik dekat rumah baru anda. Anda tak pernah datang ke sini. #vocab: sakit tekak
Penyambut Tetamu: Selamat pagi. Ini kali pertama datang?
* {band <= 2} [Ya. Kali pertama. #tone: neutral #lvl: 1 #ladder: say_first_visit #speak #vocab: kali pertama]
* {band <= 3} [Ya, ini kali pertama. Saya perlu isi borang? #tone: warm #lvl: 2 #ladder: say_first_visit #speak #vocab: isi borang]
* {band >= 3} [Ya, ini kali pertama saya di sini. Ada borang yang saya perlu isi? #tone: warm #lvl: 3 #ladder: say_first_visit #speak]
* {band == 4} [Ya, ini lawatan pertama saya; adakah borang pendaftaran yang perlu saya isi dahulu? #tone: warm #lvl: 4 #ladder: say_first_visit #speak]
* [Ya. Doktor. #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  Penyambut Tetamu: Ya, nanti jumpa doktor. Tapi saya perlu maklumat anda dulu. #explain: register_first
-
-> id_loop

= id_loop
{stopping:
- Penyambut Tetamu: Boleh saya tengok IC atau pasport? #loop: id #stretch #explain: register_first
- Penyambut Tetamu: Saya cuma perlu IC atau pasport untuk daftar. #loop: id #stretch #vocab: daftar
}
* [Saya tak ada. #tone: neutral #lvl: 1]
  Penyambut Tetamu: Tak ada langsung? Cuba tengok dalam beg?
  -> id_loop
* [Kenapa? #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  Penyambut Tetamu: Kami perlukannya untuk daftar pesakit baru. Semua orang bagi.
  -> id_loop
+ {band == 1} [Ini pasport saya. #tone: warm #lvl: 1 #ladder: hand_id #speak #vocab: pasport]
  -> numbered
+ {band <= 2} [Nah. Ini pasport saya. Boleh? #tone: warm #lvl: 2 #ladder: hand_id #speak #vocab: pasport]
  -> numbered
+ {band >= 2} [Boleh, ini pasport saya. Saya tak ada IC. Tak apa, kan? #tone: warm #lvl: 3 #ladder: hand_id #speak #vocab: pasport]
  -> numbered
+ {band >= 3} [Sudah tentu, ini pasport saya. Saya tidak mempunyai IC kerana saya bukan warganegara; harap tidak menjadi masalah? #tone: warm #lvl: 4 #ladder: hand_id #speak #vocab: pasport]
  -> numbered

= numbered
~ rel_clinic += 1
Penyambut Tetamu: Tak apa. Nombor anda 27. Sila tunggu, lebih kurang dua puluh minit. #note: queue=Nombor anda 27
Ucap terima kasih kepada penyambut tetamu. Bina ayat dari belakang. #game: sentence_builder:clinic_wait_back
Anda jawab, tambah maklumat yang dia perlu, dan tanya sama ada okey. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== cr2_the_nurse ===
Dua puluh minit kemudian, seorang jururawat panggil satu nombor.
-> number_check

= number_check
Nombor anda berapa? #recall: queue
* [Nombor 21]
  Bukan 21. Semak nota anda. #explain: check_notes
  -> number_check
* [Nombor 72]
  Nombor itu terbalik. Semak nota anda. #explain: check_notes
  -> number_check
+ [Nombor 27 #correct]
  -> nurse

= nurse
Jururawat: Nombor 27? Hai! Jadi, apa masalah hari ini?
* {band <= 2} [Tekak saya sakit. Sudah dua hari. #tone: neutral #lvl: 1 #ladder: describe_symptom #speak]
* {band <= 3} [Saya sakit tekak. Mula dua hari lepas. #tone: warm #lvl: 2 #ladder: describe_symptom #speak #vocab: sakit tekak]
* {band >= 3} [Saya sakit tekak sejak dua hari lepas, dan lebih teruk waktu pagi. #tone: warm #lvl: 3 #ladder: describe_symptom #speak #vocab: sakit tekak]
* {band == 4} [Saya mengalami sakit tekak sejak dua hari lalu; ia paling teruk sebaik sahaja bangun pagi. #tone: warm #lvl: 4 #ladder: describe_symptom #speak #vocab: sakit tekak]
* [Sakit. #tone: blunt #lvl: 1]
  Jururawat: Sakit macam mana? Di mana sakit?
-
Jururawat: Okey, terima kasih. Ada alahan ubat? Tak ada? Bagus. Doktor akan jumpa anda sekarang. #vocab: alahan
Sambil masuk, semak beberapa perkataan klinik. #game: vocab_quiz:clinic_words
Anda sebut apa, sejak bila, dan satu butiran. #pattern: description #framework: symptom_since_detail
-> DONE
