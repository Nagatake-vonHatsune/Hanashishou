// Hanashishou 話匠 — Office / Working with colleagues / The new joiner (Malay version)

VAR band = 2
VAR rel_farah = 0

=== nj1_welcome ===
Rakan sekerja baharu, Farah, mula hari ini. Dia duduk sebelah anda. Dia nampak sedikit gementar.
Farah: Hai... Saya Farah. Saya baru.
* {band <= 2} [Hai, Farah! Saya dari Pemasaran. Selamat datang! #tone: warm #lvl: 1 #ladder: welcome_new #speak]
* {band <= 3} [Hai, Farah, selamat datang! Saya kerja di Pemasaran. Kalau perlu apa-apa, tanya saja. #tone: warm #lvl: 2 #ladder: welcome_new #speak]
* {band >= 3} [Hai, Farah, selamat datang ke pasukan! Saya dari Pemasaran, duduk sebelah awak, jadi panggil saja kalau perlukan apa-apa. #tone: warm #lvl: 3 #ladder: welcome_new #speak]
* {band == 4} [Selamat menyertai kami, Farah! Saya dari Pemasaran, duduk betul-betul di sebelah, jadi jangan segan bertanya jika ada apa-apa yang kurang jelas. #tone: warm #lvl: 4 #ladder: welcome_new #speak #vocab: jangan segan]
* [Hai. #tone: blunt #lvl: 1]
  Farah: ...Hai. #explain: one_word_answers
-
Farah: Terima kasih. Pengerusi syarikat, Puan Azula, beri ucapan alu-aluan masa orientasi. Dia... sangat tegas. #explain: welcome_new_joiner
-> chat_loop

= chat_loop
{stopping:
- Farah: Ya. #loop: chat #stretch #explain: follow_up_questions
- Farah: Mm. #loop: chat #stretch
}
* [Okey. #tone: neutral #lvl: 1]
  Sembang terhenti. Farah pandang skrin. Tanya dia sesuatu. #explain: follow_up_questions
  -> chat_loop
* [Saya pun. #tone: neutral #lvl: 1]
  Farah angguk. Senyap lagi. Satu soalan boleh tolong. #explain: follow_up_questions
  -> chat_loop
+ {band == 1} [Ha, ya! Dulu awak kerja di mana? #tone: warm #lvl: 1 #ladder: ask_follow_up #speak]
  -> opened
+ {band <= 2} [Ha, betul! Jadi, sebelum masuk sini, awak kerja di mana? #tone: warm #lvl: 2 #ladder: ask_follow_up #speak]
  -> opened
+ {band >= 2} [Dia memang buat semua orang berjaga-jaga! Jadi, awak buat kerja apa sebelum menyertai kami? #tone: warm #lvl: 3 #ladder: ask_follow_up #speak #vocab: berjaga-jaga]
  -> opened
+ {band >= 3} [Memang, dia membuatkan kami sentiasa berjaga-jaga! Jadi, bagaimana hari pertama setakat ini? Dan awak bekerja di mana sebelum ini? #tone: warm #lvl: 4 #ladder: ask_follow_up #speak #vocab: berjaga-jaga]
  -> opened

= opened
~ rel_farah += 1
Farah: Saya dulu di agensi kecil di Pulau Pinang! Ini syarikat besar pertama saya. Err... pencetak di mana? Saya perlu cetak borang. #remember: farah_from=Pulau Pinang
Anda beritahu dia: di Tingkat 12, sebelah lif. #note: printer=Tingkat 12
Anda sambut dia, kenalkan diri, dan tanya soalan supaya dia selesa sembang. #pattern: small_talk #framework: greet_name_detail
-> DONE

=== nj2_lunch ===
Sejam kemudian, Farah pusing ke arah anda lagi.
-> printer_check

= printer_check
Farah: Maaf, pencetak di tingkat berapa tadi? #recall: printer
* [Tingkat 2]
  Itu kaunter penyambut tetamu. Semak nota anda. #explain: check_notes
  -> printer_check
* [Tingkat 20]
  Itu bilik lembaga pengarah. Semak nota anda. #explain: check_notes
  -> printer_check
+ [Tingkat 12 #correct]
  -> directions

= directions
* {band <= 2} [Tingkat 12. Naik lif, dan ia di sebelah kiri. #tone: warm #lvl: 1 #ladder: give_directions #speak]
* {band <= 3} [Di Tingkat 12. Bila keluar dari lif, ia di sebelah kiri. #tone: warm #lvl: 2 #ladder: give_directions #speak]
* {band >= 3} [Tingkat 12. Keluar dari lif, belok kiri, dan ia betul-betul selepas pantri. Awak perlu pas pekerja untuk mencetak. #tone: warm #lvl: 3 #ladder: give_directions #speak #vocab: pantri]
* {band == 4} [Di Tingkat 12; belok kiri sebaik keluar dari lif dan ia terletak selepas pantri. Oh ya, awak perlu mengimbas pas pekerja untuk melepaskan cetakan. #tone: warm #lvl: 4 #ladder: give_directions #speak #vocab: pantri]
-
Farah: Faham, terima kasih!
Ajak dia makan tengah hari dengan pasukan. Bina ayat satu demi satu perkataan. #game: sentence_builder:lunch_invite_front
{rel_farah >= 1: Farah: Nak! Terima kasih sebab baik sangat hari ini.|Farah: Oh... okey. Boleh.}
Anda cakap apa, di mana dan bagaimana, kemudian buat dia rasa sebahagian daripada pasukan. #pattern: small_talk #framework: what_where_how
-> DONE
