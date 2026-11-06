// Hanashishou 話匠 — Office / Meetings / Someone's in my room (Malay version, Starter)
// Your meeting room is still busy: say you booked it, agree to a few more minutes with one condition, then accept thanks.

VAR band = 2
VAR rel_daniel = 0

=== mr1_the_room ===
Anda tempah Bilik Mesyuarat 3 dari pukul 2 untuk panggilan dengan pelanggan. Sekarang pukul 2:05. Daniel dan dua rakan sekerja masih di dalam bilik mesyuarat. Anda ketuk pintu. #vocab: bilik mesyuarat
Daniel: Oh, hai! Awak perlu bilik ini?
* {band <= 2} [Ya, maaf. Saya tempah bilik ini pukul 2. #tone: warm #lvl: 1 #ladder: say_booked #speak]
* {band <= 3} [Maaf, saya tempah bilik ini untuk pukul 2. Awak dah nak habis? #tone: warm #lvl: 2 #ladder: say_booked #speak]
* {band >= 3} [Maaf ganggu. Saya sudah tempah bilik ini dari pukul 2. Hampir selesai? #tone: warm #lvl: 3 #ladder: say_booked #speak #vocab: ganggu]
* {band == 4} [Maaf mengganggu, tetapi saya rasa bilik ini sudah saya tempah dari pukul 2. Adakah awak akan selesai tidak lama lagi? #tone: warm #lvl: 4 #ladder: say_booked #speak]
* [Bilik saya. Keluar. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Eh... okey. #explain: ask_for_your_room
-
-> minutes_loop

= minutes_loop
{stopping:
- Daniel: Maaf sangat! Boleh bagi lima minit lagi? Kami hampir habis. #loop: five_more #stretch #note: extra=lima minit lagi #explain: yes_with_a_time
- Daniel: Lima minit, okey? #loop: five_more #stretch
}
* [Tak boleh. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Lima minit pun tak boleh? Kami betul-betul hampir habis...
  -> minutes_loop
* [Hmm... #tone: neutral #lvl: 1]
  Daniel: Itu maksudnya boleh?
  -> minutes_loop
+ {band == 1} [Okey. Lima minit. Panggilan saya pukul 2:15. #tone: warm #lvl: 1 #ladder: agree_time #speak]
  -> deal
+ {band <= 2} [Okey, lima minit tak apa. Panggilan saya mula pukul 2:15. #tone: warm #lvl: 2 #ladder: agree_time #speak]
  -> deal
+ {band >= 2} [Boleh, lima minit tak apa. Pelanggan saya telefon pukul 2:15, jadi saya perlu bersiap sebelum itu. #tone: warm #lvl: 3 #ladder: agree_time #speak #vocab: bersiap]
  -> deal
+ {band >= 3} [Tiada masalah, ambillah lima minit. Tetapi pelanggan saya akan menelefon pada 2:15, jadi saya perlukan sedikit masa untuk bersiap. #tone: warm #lvl: 4 #ladder: agree_time #speak #vocab: bersiap]
  -> deal

= deal
~ rel_daniel += 1
Daniel: Setuju. Terima kasih!
Anda kata boleh, dan beri satu syarat yang jelas: masa anda perlu bilik itu. #pattern: negotiation #framework: yes_with_condition
-> DONE

=== mr2_the_thanks ===
Pukul 2:10, pasukan Daniel keluar. Anda ada lima minit untuk sedia.
-> extra_check

= extra_check
Daniel minta berapa minit lagi? #recall: extra
* [Dua minit lagi]
  Lebih daripada itu. Semak nota anda. #explain: check_notes
  -> extra_check
* [Sepuluh minit lagi]
  Kurang daripada itu. Semak nota anda. #explain: check_notes
  -> extra_check
+ [Lima minit lagi #correct]
  -> thanks

= thanks
Daniel datang semula untuk ambil botol air dia.
Daniel: Maaf tadi! Terima kasih sebab tunggu.
* {band <= 2} [Tak apa. Terima kasih juga. #tone: warm #lvl: 1 #ladder: accept_thanks #speak]
* {band <= 3} [Tak apa! Terima kasih sebab habis cepat. #tone: warm #lvl: 2 #ladder: accept_thanks #speak]
* {band >= 3} [Tak mengapa. Terima kasih sebab selesaikan dengan cepat. #tone: warm #lvl: 3 #ladder: accept_thanks #speak]
* {band == 4} [Tidak mengapa. Terima kasih kerana menyelesaikannya dengan cepat; saya sempat bersiap. #tone: warm #lvl: 4 #ladder: accept_thanks #speak #vocab: bersiap]
* [Lain kali, ikut masa. #tone: blunt #lvl: 1]
  Daniel: Aduh. Okey, betul juga.
-
Daniel: Semoga berjaya dengan panggilan itu!
Sebelum panggilan, semak beberapa perkataan untuk mesyuarat. #game: vocab_quiz:meeting_room_words
Anda terima ucapan terima kasih dengan mesra dan jaga hubungan baik dengan rakan sekerja. #pattern: thanks #framework: thank_specific_impact
-> DONE
