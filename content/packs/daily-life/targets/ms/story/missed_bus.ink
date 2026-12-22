// Hanashishou 話匠 — Daily Life / Travel / The missed bus (Malay version)

VAR band = 2
VAR rel_clerk = 0

=== mb1_the_counter ===
Terminal bas. Bas ekspres anda ke Pulau Pinang pukul 10 pagi sudah jalan lima minit lalu. Jalan sangat sesak. #vocab: sesak
Kaunter Tiket: Seterusnya.
* {band <= 2} [Hai. Saya terlepas bas. Bas pukul 10 ke Pulau Pinang. #tone: neutral #lvl: 1 #ladder: explain_missed #speak #vocab: terlepas]
* {band <= 3} [Hai, maaf, saya terlepas bas pukul 10 ke Pulau Pinang. Jalan sesak sangat. #tone: warm #lvl: 2 #ladder: explain_missed #speak #vocab: terlepas]
* {band >= 3} [Hai, saya baru terlepas bas pukul 10 ke Pulau Pinang; saya tersekat dalam kesesakan. Apa pilihan yang ada? #tone: warm #lvl: 3 #ladder: explain_missed #speak]
* {band == 4} [Hai, saya baru sahaja terlepas bas pukul 10 ke Pulau Pinang kerana kesesakan yang teruk. Adakah apa-apa yang boleh dilakukan? #tone: warm #lvl: 4 #ladder: explain_missed #speak]
* [Bas awak tinggal saya! #tone: blunt #lvl: 1]
  ~ rel_clerk -= 1
  Kaunter Tiket: Bas bertolak ikut masa. #explain: change_not_refund
-
-> refund_loop

= refund_loop
{stopping:
- Kaunter Tiket: Maaf, tiada bayaran balik kalau terlepas bas. Polisi. #loop: refund #stretch #explain: change_not_refund
- Kaunter Tiket: Macam saya cakap, tiada bayaran balik. #loop: refund #stretch
}
* [Tapi saya mahu duit saya balik! #tone: neutral #lvl: 1]
  Kaunter Tiket: Saya faham, tapi saya tak boleh. Itu peraturan. #explain: change_not_refund
  -> refund_loop
* [Okey... jadi saya nak buat apa? #tone: neutral #lvl: 1]
  Dia tunggu anda minta sesuatu yang dia boleh buat. #explain: change_not_refund
  -> refund_loop
+ {band == 1} [Okey, saya faham. Boleh saya naik bas seterusnya? #tone: warm #lvl: 1 #ladder: ask_change #speak]
  -> changed
+ {band <= 2} [Saya faham. Boleh saya tukar tiket ke bas seterusnya? #tone: warm #lvl: 2 #ladder: ask_change #speak]
  -> changed
+ {band >= 2} [Adil. Kalau begitu, boleh saya pindahkan tiket ke bas seterusnya? Saya sanggup bayar caj kecil. #tone: warm #lvl: 3 #ladder: ask_change #speak]
  -> changed
+ {band >= 3} [Saya faham, saya pun tidak mengharapkannya. Bolehkah tiket saya dipindahkan ke perjalanan seterusnya, walaupun dikenakan caj? #tone: warm #lvl: 4 #ladder: ask_change #speak]
  -> changed

= changed
~ rel_clerk += 1
Kaunter Tiket: Okey. Bas seterusnya pukul 11.30. Caj tukar RM10. #note: next=11.30
Anda terangkan dalam satu ayat, tak lawan peraturan, dan minta apa yang dia boleh buat. #pattern: request #framework: soften_effect_request
-> DONE

=== mb2_the_platform ===
Anda bayar RM10. Lelaki di sebelah anda dalam barisan sedang baca majalah bisnes. Di kulit depan ada seorang pengasas syarikat permulaan yang muda, dengan lengan robot.
-> time_check

= time_check
Kaunter Tiket: Ini tiket baharu. Pukul berapa bas awak, supaya tak lewat lagi? #recall: next
* [Pukul 11]
  Terlalu awal, tapi lebih baik daripada lewat. Semak nota anda. #explain: check_notes
  -> time_check
* [Pukul 12.30]
  Anda akan terlepas lagi! Semak nota anda. #explain: check_notes
  -> time_check
+ [Pukul 11.30 #correct]
  Kaunter Tiket: 11.30. Bagus.
  -> platform

= platform
Tanya bas itu jalan dari platform mana. Bina ayat satu demi satu perkataan. #game: sentence_builder:platform_front
Kaunter Tiket: Platform 7. Boleh naik 15 minit sebelum.
* {band <= 2} [Platform 7. Terima kasih banyak! #tone: warm #lvl: 1 #ladder: thank_clerk #speak]
* {band <= 3} [Platform 7, 15 minit sebelum. Terima kasih sebab tolong! #tone: warm #lvl: 2 #ladder: thank_clerk #speak]
* {band >= 3} [Platform 7, naik pukul 11.15. Terima kasih banyak kerana uruskan. #tone: warm #lvl: 3 #ladder: thank_clerk #speak]
* {band == 4} [Platform 7, menaiki bas mulai 11.15. Terima kasih kerana begitu memahami; anda telah menyelamatkan perjalanan saya. #tone: warm #lvl: 4 #ladder: thank_clerk #speak]
-
Kaunter Tiket: Sama-sama. Selamat jalan!
Anda tegur dengan sopan, tanya satu soalan yang jelas, dan ucap terima kasih. #pattern: thanks #framework: excuse_ask_thank
-> DONE
