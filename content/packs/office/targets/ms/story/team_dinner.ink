// Hanashishou 話匠 — Office / The farewell dinner (Malay version)

VAR band = 2
VAR rel_mei = 0

=== t1_invite ===
Hari Rabu. Mei Ling dari bahagian Pemasaran datang ke meja anda. Dia nak jemput anda ke satu acara. Teka: apa jawapan yang baik? #predict: invite_reply #vocab: jemput
* [Ucap terima kasih, setuju, dan tanya satu butiran. #correct]
* [Cakap "mungkin" dan fikir nanti.]
* [Setuju, tapi tak pergi.]
-
Mei Ling: Hai! Jumaat malam ni kita ada makan malam pasukan, majlis perpisahan Arif. Datang tak? #explain: ms_datang_tak #vocab: majlis perpisahan
* {band <= 2} [Ya, saya datang. Terima kasih. #tone: neutral #lvl: 1 #ladder: accept_invite #speak]
* {band <= 3} [Ya, saya nak datang. Terima kasih ajak! #tone: warm #lvl: 2 #ladder: accept_invite #speak #vocab: ajak]
  ~ rel_mei += 1
* {band >= 3} [Boleh, saya memang hendak datang, terima kasih! Pukul berapa majlis bermula? #tone: warm #lvl: 3 #ladder: accept_invite #speak]
  ~ rel_mei += 1
* {band == 4} [Terima kasih kerana menjemput saya, saya memang ingin hadir. Di mana tempatnya, dan pukul berapa saya patut sampai? #tone: warm #lvl: 4 #ladder: accept_invite #speak #vocab: hadir]
  ~ rel_mei += 1
* [Mungkin. Tengoklah nanti. #tone: neutral #lvl: 1]
  Mei Ling: Okey... bagi tahu saya sebelum esok, ya? Kami perlu tempah meja. #explain: maybe_unclear_dinner
  Anda fikir semula, dan cakap anda akan datang.
-
Mei Ling: Jumaat, pukul 7.30 malam, di Restoran Seri Melayu, lima minit dari pejabat. #note: dinner=7.30 malam #note: place=Restoran Seri Melayu #remember: dinner_place=Restoran Seri Melayu
-> spicy_loop

= spicy_loop
{stopping:
- Mei Ling: Oh ya, makanan di sana agak pedas. Awak boleh makan pedas? #loop: food #stretch #vocab: pedas
- Mei Ling: Jadi, pedas okey ke tak? Saya nak order makanan untuk semua. #loop: food #stretch #explain: ms_okey_ke_tak
}
* [Ya, ya. #tone: neutral #lvl: 1]
  Anda ingat: makanan yang sangat pedas buat anda sakit perut. Lebih baik cakap sekarang. #explain: dont_agree_if_you_cant
  -> spicy_loop
* [Tak nak pedas. #tone: blunt #lvl: 1]
  ~ rel_mei -= 1
  Mei Ling: Err... langsung tak boleh? Sikit pun tak boleh? #explain: dinner_honest
  -> spicy_loop
+ {band == 1} [Sikit boleh. Jangan pedas sangat. #tone: neutral #lvl: 1 #ladder: say_preference #speak]
  -> noted
+ {band <= 2} [Pedas sikit tak apa, tapi jangan pedas sangat, ya. #tone: warm #lvl: 2 #ladder: say_preference #speak]
  -> noted
+ {band >= 2} [Saya boleh makan pedas sedikit, tetapi tak tahan makanan yang sangat pedas. Boleh ada satu dua lauk yang kurang pedas? #tone: warm #lvl: 3 #ladder: say_preference #speak #vocab: tak tahan #vocab: lauk]
  -> noted
+ {band >= 3} [Pedas sedikit tidak menjadi masalah, tetapi makanan yang terlalu pedas kurang sesuai dengan perut saya. Bolehkah dipesan beberapa lauk yang kurang pedas? #tone: warm #lvl: 4 #ladder: say_preference #speak #vocab: sesuai dengan]
  -> noted

= noted
Mei Ling: Tak ada masalah! Saya order juga beberapa lauk yang tak pedas.
Latih jawapan anda. Susun frasa ikut urutan yang betul. #game: phrase_fit:dinner_reply
Anda ucap terima kasih, setuju, dan tanya apa yang anda perlu. #pattern: small_talk #framework: thank_accept_ask
-> DONE

=== t2_running_late ===
Jumaat, pukul 7.15 malam. Mesyuarat anda belum habis. Satu mesej masuk.
Mei Ling: Awak di mana? Semua dah sampai!
-> time_check

= time_check
Sebelum balas, anda semak rancangan. Makan malam mula pukul berapa? #recall: dinner
* [8 malam]
  Anda semak nota. Bukan pukul 8. #explain: check_notes
  -> time_check
* [7 malam]
  Anda semak nota. Bukan pukul 7. #explain: check_notes
  -> time_check
+ [7.30 malam #correct]
  Betul: 7.30 malam. Anda akan lambat.
  -> late

= late
* {band <= 2} [Maaf. Saya lambat. 20 minit. #tone: neutral #lvl: 1 #ladder: say_late #speak]
* {band <= 3} [Maaf, mesyuarat saya belum habis. Saya sampai dalam 20 minit. #tone: warm #lvl: 2 #ladder: say_late #speak]
  ~ rel_mei += 1
* {band >= 3} [Maaf sangat, mesyuarat saya terlajak masa. Saya sampai dalam kira-kira 20 minit. Mulalah dulu, jangan tunggu saya! #tone: warm #lvl: 3 #ladder: say_late #speak #vocab: terlajak]
  ~ rel_mei += 1
* {band == 4} [Maaf sangat-sangat, mesyuarat saya berlarutan. Saya bertolak sekarang dan sepatutnya sampai kira-kira pukul 7.50. Silakan pesan makanan dahulu tanpa saya. #tone: warm #lvl: 4 #ladder: say_late #speak #vocab: berlarutan]
  ~ rel_mei += 1
* [Saya datang. #tone: blunt #lvl: 1]
  ~ rel_mei -= 1
  Mei Ling: Datang pukul berapa? Kami dah nak order ni... #explain: give_a_time
-
{rel_mei >= 2: Mei Ling: Tak apa! Kami simpan tempat untuk awak. Teh tarik saya belanja!|Mei Ling: Okey, jumpa nanti.} #vocab: simpan tempat
Anda minta maaf sekali, cakap bila anda sampai, dan suruh mereka jangan tunggu. #pattern: apology #framework: location_landmark_time
-> DONE
