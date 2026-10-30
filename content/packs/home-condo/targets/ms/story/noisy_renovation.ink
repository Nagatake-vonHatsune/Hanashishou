// Hanashishou 話匠 — Home and Condo / Living in a condo / The renovation next door (Malay version)

VAR band = 2
VAR rel_lee = 0

=== n1_knock ===
Sabtu, pukul 8.05 pagi. Bunyi gerudi yang kuat menembusi dinding dari unit 12-3B. Anda bekerja dari rumah pada hari Sabtu. Teka: apakah langkah pertama yang terbaik? #predict: neighbour_first #vocab: gerudi #vocab: dinding
* [Ketuk pintu, beri salam, kemudian terangkan masalahnya. #correct]
* [Telefon polis.]
* [Ketuk dinding kuat-kuat.]
-
Anda mengetuk pintu 12-3B. Jiran anda membuka pintu.
Puan Lee: Oh, helo! Awak jiran sebelah, kan? Maaf ya, bising sangat, kan? Kami tengah ubah suai dapur. #explain: ms_tengah #vocab: ubah suai
* {band <= 2} [Bunyi itu sangat kuat. Tolong mula lebih lewat. #tone: neutral #lvl: 1 #ladder: raise_noise #speak]
* {band <= 3} [Maaf mengganggu. Bunyi gerudi sangat kuat pada waktu pagi. Boleh mula lebih lewat? #tone: warm #lvl: 2 #ladder: raise_noise #speak]
  ~ rel_lee += 1
* {band >= 3} [Maaf mengganggu. Saya bekerja dari rumah pada hari Sabtu, dan bunyi gerudi agak kuat. Bolehkah mula lewat sedikit? #tone: warm #lvl: 3 #ladder: raise_noise #speak]
  ~ rel_lee += 1
* {band == 4} [Maaf, saya terpaksa bangkitkan hal ini, tetapi saya bekerja dari rumah pada hari Sabtu dan bunyi gerudi menyukarkan saya membuat panggilan. Bolehkah kerja yang paling bising dimulakan selepas pukul 10? #tone: warm #lvl: 4 #ladder: raise_noise #speak #vocab: menyukarkan]
  ~ rel_lee += 1
* [Hentikan bunyi itu sekarang. #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  Puan Lee: Aiyo, tak payahlah garang sangat...
-
Puan Lee: Maaf ya! Saya beritahu kontraktor supaya mula kerja yang bising pukul 10 pagi. Tinggal dua minggu lagi. #note: start=10 pagi #note: duration=dua minggu lagi #explain: reno_rules #vocab: kontraktor
Anda menerangkan masalah, kesannya kepada anda, dan meminta satu perubahan. #pattern: complaint #framework: soften_effect_request
-> DONE

=== n2_too_early ===
Selasa, pukul 9 pagi. Bunyi gerudi bermula lagi. Anda menghantar mesej kepada Puan Lee.
Puan Lee: Maaf sangat! Kontraktor datang awal hari ni.
-> time_check

= time_check
Puan Lee: Pukul berapa kita setuju untuk kerja yang bising? Saya nak beritahu mereka dengan tepat. #recall: start
* [9 pagi]
  Puan Lee: Pukul 9? Rasanya lebih lewat... #explain: check_notes
  -> time_check
* [8 pagi]
  Puan Lee: Eh, pukul 8 terlalu awal! #explain: check_notes
  -> time_check
+ [10 pagi #correct]
  Puan Lee: Betul, pukul 10 pagi.
  -> remind_loop

= remind_loop
{stopping:
- Puan Lee: Jadi, apa yang saya patut beritahu kontraktor? #loop: remind #stretch
- Puan Lee: Maaf, awak nak saya cakap apa kepada mereka? #loop: remind #stretch
}
* [Tidak mengapa, tak payahlah. #tone: neutral #lvl: 1]
  Anda berhenti. Sebenarnya tidak okey: anda ada panggilan pukul 9.30. #explain: polite_but_clear
  -> remind_loop
* [Awak dah janji! #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  Puan Lee: Aiyo, saya tahu, saya tahu...
  -> remind_loop
+ {band == 1} [Tolong ingatkan kontraktor: pukul 10 pagi. #tone: neutral #lvl: 1 #ladder: remind_politely #speak]
  -> agreed
+ {band <= 2} [Tidak mengapa, tetapi boleh ingatkan kontraktor supaya mula pukul 10? #tone: warm #lvl: 2 #ladder: remind_politely #speak #vocab: ingatkan]
  ~ rel_lee += 1
  -> agreed
+ {band >= 2} [Saya faham, perkara begini memang berlaku. Boleh tolong ingatkan kontraktor supaya mula pukul 10 pagi? #tone: warm #lvl: 3 #ladder: remind_politely #speak #vocab: ingatkan]
  ~ rel_lee += 1
  -> agreed
+ {band >= 3} [Tidak mengapa, saya tahu memang susah hendak dikawal. Kalau tidak keberatan, boleh ingatkan kontraktor supaya mula pukul 10 pagi? Ini sangat membantu pada hari saya bekerja. #tone: warm #lvl: 4 #ladder: remind_politely #speak]
  ~ rel_lee += 1
  -> agreed

= agreed
Puan Lee: Boleh! Saya telefon mereka sekarang. Kalau berlaku lagi, mesej saja saya.
Semak beberapa perkataan tentang hidup berjiran. #game: vocab_quiz:condo_words2 #vocab: berjiran
Anda kekal mesra, mengingatkan mereka tentang persetujuan, dan meminta satu perkara yang jelas. #pattern: request #framework: acknowledge_remind_ask
-> DONE
