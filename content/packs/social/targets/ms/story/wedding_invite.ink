// Hanashishou 話匠 — Social / Friends / The wedding invitation (Malay version)

VAR band = 2
VAR rel_aisyah = 0

=== wi1_the_rsvp ===
Kawan anda Aisyah akan kahwin hari Sabtu. Akad nikah pukul 11 pagi, dan majlis makan malam pukul 8 malam. Anda ada latihan kerja sampai pukul 5 petang, jadi anda cuma boleh datang ke makan malam. #note: wedding_dinner=8 malam #vocab: akad nikah
Aisyah: Jadi... awak datang, kan? Tolong cakap ya! #explain: msian_wedding
* {band <= 2} [Ya! Tapi saya tak boleh datang pukul 11. Saya ada latihan. Saya boleh datang malam. #tone: warm #lvl: 1 #ladder: rsvp_partial #speak]
* {band <= 3} [Mestilah! Tapi saya ada latihan sampai pukul 5, jadi saya cuma boleh datang makan malam. Okey tak? #tone: warm #lvl: 2 #ladder: rsvp_partial #speak]
* {band >= 3} [Saya takkan lepaskan peluang ini! Cuma, saya ada latihan sampai pukul 5, jadi saya boleh hadir makan malam tapi bukan akad nikah. Tak apa? #tone: warm #lvl: 3 #ladder: rsvp_partial #speak #vocab: lepaskan peluang]
* {band == 4} [Saya takkan lepaskan peluang ini! Malangnya, saya terikat dengan latihan sehingga pukul 5, jadi terpaksa terlepas akad nikah, tetapi saya pasti hadir untuk makan malam. #tone: warm #lvl: 4 #ladder: rsvp_partial #speak #vocab: lepaskan peluang]
* [Tak boleh. Sibuk. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Oh... makan malam pun tak boleh? #explain: yes_with_condition_tip
-
-> sure_loop

= sure_loop
{stopping:
- Aisyah: Betul ke tak boleh datang pagi? Sekejap pun tak boleh? #loop: sure #stretch #explain: yes_with_condition_tip
- Aisyah: Mak saya betul-betul nak jumpa awak... #loop: sure #stretch
}
* [Okey, saya ponteng latihan. #tone: neutral #lvl: 1]
  Anda tak boleh ponteng: ini untuk kerja. Jangan janji apa yang anda tak boleh buat. #explain: dont_agree_if_you_cant
  -> sure_loop
* [Mungkin... #tone: neutral #lvl: 1]
  "Mungkin" buat dia tunggu anda. Cakap dengan jelas dan baik. #explain: yes_with_condition_tip
  -> sure_loop
+ {band == 1} [Maaf, saya tak boleh. Tapi saya datang makan malam, dan saya jumpa mak awak! #tone: warm #lvl: 1 #ladder: hold_kindly #speak]
  -> confirmed
+ {band <= 2} [Saya betul-betul minta maaf, saya tak boleh. Tapi saya ada untuk makan malam, dan saya nak sangat jumpa mak awak nanti. #tone: warm #lvl: 2 #ladder: hold_kindly #speak]
  -> confirmed
+ {band >= 2} [Saya pun harap boleh, sungguh. Tapi saya terus datang ke makan malam, dan saya pasti tegur mak awak. #tone: warm #lvl: 3 #ladder: hold_kindly #speak]
  -> confirmed
+ {band >= 3} [Saya benar-benar berharap boleh, tetapi ini urusan kerja yang tidak dapat dielakkan. Saya akan terus ke majlis makan malam, dan saya pasti akan mencari mak awak. #tone: warm #lvl: 4 #ladder: hold_kindly #speak]
  -> confirmed

= confirmed
~ rel_aisyah += 1
Aisyah: Yay! Okey, makan malam. Saya simpan tempat untuk awak.
Anda kata ya untuk apa yang anda boleh, beri syaratnya, dan kekal mesra. #pattern: refusal #framework: yes_with_condition
-> DONE

=== wi2_the_table ===
Sabtu malam. Dewan penuh dengan bunga. Anda duduk sebelah tetamu yang anda tak kenal. Kumpulan muzik sedang main sebuah lagu pop terkenal, dan separuh dewan ikut nyanyi.
-> dinner_check

= dinner_check
Tetamu: Hai! Baru sampai? Saya tak nampak awak pagi tadi. #recall: wedding_dinner
* [Saya datang pukul 11]
  Tidak: anda ada latihan. Semak nota anda. #explain: check_notes
  -> dinner_check
* [Saya datang pukul 5]
  Latihan habis pukul 5; anda datang lebih lewat. Semak nota anda. #explain: check_notes
  -> dinner_check
+ [Saya datang untuk makan malam pukul 8 malam #correct]
  -> chat

= chat
* {band <= 2} [Ya, saya datang untuk makan malam. Saya kawan Aisyah. Awak pula? #tone: warm #lvl: 1 #ladder: table_chat #speak]
* {band <= 3} [Ya, saya cuma boleh datang makan malam. Saya kawan Aisyah dari universiti. Awak kenal mereka macam mana? #tone: warm #lvl: 2 #ladder: table_chat #speak]
* {band >= 3} [Ya, sayangnya saya cuma sempat makan malam. Saya kenal Aisyah dari universiti. Awak pula, pihak pengantin perempuan atau lelaki? #tone: warm #lvl: 3 #ladder: table_chat #speak #vocab: pengantin]
* {band == 4} [Ya, malangnya kerja menghalang saya pagi tadi. Saya dan Aisyah sudah lama berkawan, sejak universiti. Awak pula, pihak pengantin perempuan atau lelaki? #tone: warm #lvl: 4 #ladder: table_chat #speak #vocab: pengantin]
-
Tetamu: Pihak pengantin lelaki! Saya sepupu dia. Majlis ini cantik, kan?
Setuju dan tambah sesuatu. Bina ayat satu demi satu perkataan. #game: sentence_builder:wedding_lovely_front
Tetamu: Ha, betul! Makanannya pun sedap.
Anda jawab, tambah butiran tentang diri, dan tanya balik. #pattern: small_talk #framework: answer_detail_askback
-> DONE
