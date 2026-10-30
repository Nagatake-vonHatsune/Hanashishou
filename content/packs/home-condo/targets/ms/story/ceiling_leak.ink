// Hanashishou 話匠 — Home and Condo / Living in a condo / Water from the ceiling (Malay version)
// Set in a Malaysian condominium. Staff use everyday spoken Malay (explained); the student's lines are standard Malay.

VAR band = 2
VAR rel_office = 0

=== h1_report ===
Air menitis dari siling bilik air anda. Anda menelefon pejabat pengurusan. Mula-mula, cuba teka. #predict: unit_first #vocab: menitis #vocab: siling #vocab: bilik air
* [Nombor unit anda. #correct]
* [Nama penuh anda.]
* [Berapa banyak air.]
-
Aini: Helo, pejabat pengurusan, Aini bercakap. Ya, boleh saya bantu? #vocab: pejabat pengurusan
* {band <= 2} [Ada air dari siling saya. #tone: neutral #lvl: 1 #ladder: report_problem #speak]
  Aini: Air dari siling? Bahagian mana dalam unit?
  Anda memberitahu Aini: bilik air, sejak pagi tadi.
* {band <= 3} [Helo, saya hendak melaporkan kebocoran. Ada air keluar dari siling bilik air saya. #tone: warm #lvl: 2 #ladder: report_problem #speak #vocab: kebocoran]
  ~ rel_office += 1
  Aini: Alamak. Sejak bila?
  Anda memberitahu Aini: sejak pagi tadi.
* {band >= 3} [Helo, saya telefon untuk melaporkan kebocoran. Air menitis dari siling bilik air saya sejak pagi tadi. #tone: warm #lvl: 3 #ladder: report_problem #speak #vocab: kebocoran]
  ~ rel_office += 1
  Aini: Alamak, sejak pagi tadi.
* {band == 4} [Helo, saya ingin melaporkan kebocoran. Air menitis dari siling bilik air saya sejak pagi tadi, dan nampaknya semakin teruk. #tone: warm #lvl: 4 #ladder: report_problem #speak #vocab: semakin teruk]
  ~ rel_office += 1
  Aini: Alamak, makin teruk pula. Okey, kami periksa segera.
* [Bangunan awak bocor. Baiki sekarang. #tone: blunt #lvl: 1]
  ~ rel_office -= 1
  Aini: Okey, okey, bertenang dulu. Bahagian mana yang bocor? #vocab: bertenang
  Anda memberitahu Aini: siling bilik air, sejak pagi tadi.
-
Aini: Alamak. Okey, unit nombor berapa? #explain: msian_alamak #vocab: unit
You: Saya di unit 12-3A, Blok B. #speak
Aini: Okey, 12-3A, Blok B. Unit di atas ialah 13-3A. Saya minta juruteknik kami periksa. #note: unit=12-3A #note: upstairs=13-3A #vocab: juruteknik #vocab: blok
Anda menyatakan masalahnya, tempatnya, dan sejak bila. #pattern: complaint #framework: problem_place_time
-> DONE

=== h2_the_visit ===
Sejam kemudian, Aini menelefon anda semula.
Aini: Juruteknik kami boleh datang esok, antara pukul 2 hingga 5 petang. Boleh ke tak? #explain: ms_boleh_tak #vocab: slot masa
-> slot_loop

= slot_loop
{stopping:
- Anda bekerja esok petang. #loop: slot #stretch
- Aini: Jadi macam mana? Juruteknik cuma ada slot itu esok. #loop: slot #stretch
- Aini: Maaf, saya perlu beri jawapan kepada juruteknik. Pukul berapa yang sesuai untuk anda? #loop: slot #stretch
}
* [Mungkin. #tone: neutral #lvl: 1]
  Aini: Mungkin? Saya perlu sahkan slot dengan juruteknik. #explain: maybe_unclear
  -> slot_loop
* [Saya sibuk. #tone: blunt #lvl: 1]
  ~ rel_office -= 1
  Aini: Sibuk... jadi hari apa yang lapang? #vocab: lapang
  -> slot_loop
* [Okey, esok pukul 2. #tone: neutral #lvl: 1]
  Anda teringat: esok pukul 2 anda ada mesyuarat. Tidak boleh. #explain: dont_agree_if_you_cant
  -> slot_loop
+ {band == 1} [Saya tidak lapang masa itu. Boleh datang selepas pukul 6? #tone: neutral #lvl: 1 #ladder: decline_slot #speak]
  -> saturday
+ {band <= 2} [Maaf, saya bekerja masa itu. Bolehkah datang selepas pukul 6 petang? #tone: warm #lvl: 2 #ladder: decline_slot #speak #vocab: bolehkah]
  ~ rel_office += 1
  -> saturday
+ {band >= 2} [Maaf, saya berada di tempat kerja masa itu. Bolehkah datang selepas pukul 6 petang, atau pada pagi Sabtu? #tone: warm #lvl: 3 #ladder: decline_slot #speak #vocab: tempat kerja]
  ~ rel_office += 1
  -> saturday
+ {band >= 3} [Malangnya, saya bekerja sehingga pukul 6. Bolehkah juruteknik dihantar selepas itu, atau pada pagi Sabtu kalau itu lebih mudah? #tone: warm #lvl: 4 #ladder: decline_slot #speak #vocab: malangnya]
  ~ rel_office += 1
  -> saturday

= saturday
Aini: Lepas pukul 6 tak boleh, juruteknik habis kerja pukul 5. Tapi pagi Sabtu boleh. Sabtu, pukul 10 pagi, okey? #note: visit=Sabtu, pukul 10 pagi #explain: ms_lepas
Anda bersetuju: Sabtu, pukul 10 pagi.
Latih cara menolak dengan sopan. Susun frasa mengikut urutan yang betul. #game: phrase_fit:condo_decline
Anda menolak dengan sopan, memberi sebab, dan menawarkan masa lain. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== h3_saturday ===
Sabtu, pukul 9.55 pagi. Pondok pengawal menelefon anda. #vocab: pondok pengawal
Pengawal: Helo, juruteknik dah sampai. Unit nombor berapa, ya? #explain: ms_dah
-> unit_check

= unit_check
Apakah nombor unit yang anda berikan kepada pejabat pengurusan? #recall: unit
* [13-3A]
  Pengawal: 13-3A? Itu unit tingkat atas, bukan unit awak. #explain: check_notes #vocab: tingkat atas
  -> unit_check
* [12-3B]
  Pengawal: 12-3B? Alamak, itu jiran awak. #explain: check_notes #vocab: jiran
  -> unit_check
+ [12-3A #correct]
  Pengawal: Okey, 12-3A, Blok B. Saya suruh juruteknik naik.
  -> inspection

= inspection
Encik Raju: Selamat pagi. Saya dah periksa. Kebocoran ni dari unit atas, paip bilik air dia. #vocab: paip
Encik Raju: Pihak pengurusan akan maklumkan kepada pemilik. Jangan guna bilik air ni selama dua hari, okey? #note: rule=dua hari #vocab: pemilik
* {band <= 2} [Okey. Dua hari, tidak guna bilik air. #tone: neutral #lvl: 1 #ladder: check_understanding #speak]
  Encik Raju: Ya, dua hari.
* {band <= 3} [Jadi saya tidak boleh guna bilik air ini selama dua hari, betul? #tone: warm #lvl: 2 #ladder: check_understanding #speak]
  Encik Raju: Betul, dua hari.
* {band >= 3} [Saya hendak pastikan: saya tidak boleh guna bilik air ini selama dua hari, dan pejabat akan menghubungi pemilik unit atas? #tone: warm #lvl: 3 #ladder: check_understanding #speak #vocab: menghubungi]
  Encik Raju: Betul, kedua-duanya.
* {band == 4} [Supaya saya lebih jelas: saya perlu mengelak daripada menggunakan bilik air ini selama dua hari, dan pejabat pengurusan akan menghubungi pemilik unit di atas. Betul begitu? #tone: warm #lvl: 4 #ladder: check_understanding #speak #vocab: mengelak]
  Encik Raju: Ya, tepat sekali.
* [Dua hari? Lama sangat. #tone: blunt #lvl: 1]
  Encik Raju: Maaf, bos. Siling perlu masa untuk kering.
-
Encik Raju: Lepas dua hari, saya datang periksa lagi.
Sebelum dia pergi, semak beberapa perkataan untuk situasi ini. #game: vocab_quiz:condo_words
Anda mengulang arahan untuk memastikan anda faham. #pattern: clarification #framework: summarise_and_check
-> DONE
