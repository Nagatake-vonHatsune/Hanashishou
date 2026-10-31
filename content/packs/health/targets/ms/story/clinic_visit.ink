// Hanashishou 話匠 — Health / Seeing a doctor / At the clinic (Malay version)
// Set in a Malaysian panel clinic. Staff use everyday spoken Malay (explained); the student's lines are standard Malay.

VAR band = 2
VAR rel_clinic = 0

=== c1_registration ===
Anda rasa tidak sihat, jadi anda pergi ke klinik dekat pejabat. Teka apa penyambut tetamu akan minta dulu. #predict: id_first #vocab: penyambut tetamu
* [IC atau pasport anda. #correct]
* [Simptom anda.]
* [Cara anda bayar.]
-
Penyambut Tetamu: Hai, kali pertama datang? IC atau pasport, ya. #explain: msian_ic #vocab: pasport
Anda beri pasport anda.
Penyambut Tetamu: Panel ke bayar sendiri? #vocab: bayar sendiri
-> pay_loop

= pay_loop
{stopping:
- Anda tidak pasti apa maksudnya. #loop: panel #stretch
- Penyambut Tetamu: Panel atau bayar sendiri? Klinik panel syarikat awak ke tak? #loop: panel #stretch
- Penyambut Tetamu: Maksud saya, syarikat yang bayar, atau awak bayar sendiri? #loop: panel #stretch
}
* [Ya. #tone: neutral #lvl: 1]
  Penyambut Tetamu: Ya... yang mana satu? #explain: dont_fake_understanding
  -> pay_loop
* [Hah? #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  Penyambut Tetamu: Panel. Atau. Bayar sendiri.
  -> pay_loop
+ {band == 1} [Maaf? Sekali lagi, ya. #tone: neutral #lvl: 1 #ladder: ask_clarify #speak]
  -> explained
+ {band <= 2} [Maaf, boleh ulang sekali lagi? #tone: warm #lvl: 2 #ladder: ask_clarify #speak]
  ~ rel_clinic += 1
  -> explained
+ {band >= 2} [Maaf, saya kurang dengar tadi. Maksudnya, sama ada syarikat saya yang bayar? #tone: warm #lvl: 3 #ladder: ask_clarify #speak #vocab: kurang dengar]
  ~ rel_clinic += 1
  -> explained
+ {band >= 3} [Maaf, saya kurang biasa dengan istilah itu. Maksudnya, sama ada syarikat saya menanggung kos rawatan, atau saya bayar sendiri? #tone: warm #lvl: 4 #ladder: ask_clarify #speak #vocab: istilah #vocab: menanggung]
  ~ rel_clinic += 1
  -> explained

= explained
Penyambut Tetamu: Panel maksudnya syarikat awak bayar kepada klinik. Bayar sendiri maksudnya awak bayar sendiri. #explain: panel_clinic
Anda semak kad syarikat anda. Klinik ini klinik panel syarikat anda. #vocab: klinik panel
Penyambut Tetamu: Okey, panel. Nombor awak 15. Sila tunggu di luar Bilik 2. #note: number=15 #note: room=Bilik 2
Anda tidak berpura-pura faham. Anda tanya, dan semak tekaan anda. #vocab: berpura-pura #pattern: clarification #framework: pause_ask_check
-> DONE

=== c2_the_doctor ===
"Nombor 15, Bilik 2!" Anda masuk.
Dr Wong: Hai, silakan duduk. Jadi, apa masalahnya hari ini? #explain: apa_masalah
* {band <= 2} [Saya demam. #tone: neutral #lvl: 1 #ladder: describe_symptoms #speak #vocab: demam]
  Dr Wong: Demam. Sejak bila? Ada apa-apa lagi?
  Anda tambah: ia mula semalam, dan tekak anda sakit.
* {band <= 3} [Saya demam dan sakit tekak sejak semalam. #tone: neutral #lvl: 2 #ladder: describe_symptoms #speak #vocab: sakit tekak]
  Dr Wong: Sejak semalam. Okey.
* {band >= 3} [Saya demam sejak semalam, dan tekak saya agak sakit, terutamanya bila menelan. #tone: neutral #lvl: 3 #ladder: describe_symptoms #speak #vocab: menelan]
  Dr Wong: Sakit bila menelan. Okey.
* {band == 4} [Saya demam sejak semalam, dan tekak saya sangat sakit, terutamanya semasa menelan. Saya juga berasa sangat letih. #tone: neutral #lvl: 4 #ladder: describe_symptoms #speak #vocab: letih]
  Dr Wong: Sangat jelas, terima kasih.
* [Sakit. #tone: blunt #lvl: 1]
  Dr Wong: Sakit macam mana? Demam? Batuk? Ceritakan lagi.
  Anda cakap pada doktor tentang demam dan sakit tekak anda.
-
Dr Wong: Ada batuk? Ada alahan ubat? #vocab: batuk #vocab: alahan
* [Tidak batuk. Dan tiada alahan, setahu saya. #tone: neutral #vocab: setahu saya]
* [Batuk sedikit pada waktu malam. Tiada alahan. #tone: neutral]
-
Dr Wong: Mari saya periksa... Tekak awak agak merah. Nampaknya jangkitan tekak. Saya beri antibiotik. #vocab: jangkitan
Latih cara cakap tentang simptom. Bina ayat dari belakang. #game: sentence_builder:clinic_symptom_back
Anda cakap simptom, sejak bila, dan tambah butiran. #pattern: description #framework: symptom_since_detail #vocab: simptom
-> DONE

=== c3_your_medicine ===
Dr Wong: Awak perlukan MC untuk kerja? #explain: msian_mc
* {band <= 2} [Ya. Saya perlu MC. #tone: neutral #lvl: 1 #ladder: ask_mc #speak]
* {band <= 3} [Ya, boleh saya dapat MC untuk hari ini? #tone: warm #lvl: 2 #ladder: ask_mc #speak]
* {band >= 3} [Ya, tolong. Boleh saya dapatkan MC untuk hari ini? Rasanya saya tidak larat bekerja begini. #tone: warm #lvl: 3 #ladder: ask_mc #speak #vocab: larat]
* {band == 4} [Kalau boleh, ya. Bolehkah saya dapatkan MC untuk hari ini dan esok? Saya tidak mahu menjangkiti rakan sekerja. #tone: warm #lvl: 4 #ladder: ask_mc #speak #vocab: menjangkiti]
* [Tak perlu, saya balik kerja. #tone: neutral #lvl: 1]
  Dr Wong: Kalau demam, lebih baik rehat. Saya tulis juga, untuk berjaga-jaga. #vocab: rehat
-
Dr Wong: Okey, MC untuk hari ini dan esok. Berehat secukupnya, dan minum banyak air. #note: mc=hari ini dan esok
Di kaunter, pembantu klinik terangkan ubat anda.
Pembantu Klinik: Yang ni antibiotik. Satu biji, tiga kali sehari, selepas makan. #note: dose=tiga kali sehari #note: when=selepas makan #vocab: antibiotik #vocab: biji
Pembantu Klinik: Mesti habiskan semua, okey? Walaupun dah rasa sihat. #note: course=habiskan semua #explain: finish_all #vocab: habiskan
Pembantu Klinik: Yang ni paracetamol, untuk demam. Dua biji bila perlu, jangan lebih daripada empat kali sehari. #vocab: bila perlu
-> dose_check

= dose_check
Pembantu Klinik: Jadi, antibiotik. Berapa kali sehari? #recall: dose
* [Empat kali sehari]
  Pembantu Klinik: Bukan, empat kali tu maksimum untuk paracetamol. Antibiotik lain. #explain: two_medicines
  -> dose_check
* [Dua kali sehari]
  Pembantu Klinik: Bukan dua kali. Semak semula. #explain: check_notes
  -> dose_check
+ [Tiga kali sehari #correct]
  Pembantu Klinik: Betul. Selepas makan.
  -> check_back

= check_back
* {band <= 2} [Okey. Tiga kali sehari, lepas makan, makan sampai habis. #tone: neutral #lvl: 1 #ladder: confirm_instructions #speak #vocab: lepas makan]
* {band <= 3} [Jadi, satu biji tiga kali sehari lepas makan, dan saya makan sampai habis, betul? #tone: warm #lvl: 2 #ladder: confirm_instructions #speak]
* {band >= 3} [Saya hendak pastikan: satu biji antibiotik tiga kali sehari selepas makan, dan saya perlu habiskan semuanya? #tone: warm #lvl: 3 #ladder: confirm_instructions #speak]
* {band == 4} [Biar saya pastikan saya faham: satu biji antibiotik tiga kali sehari selepas makan, habiskan semuanya, dan paracetamol hanya bila perlu, maksimum empat kali sehari? #tone: warm #lvl: 4 #ladder: confirm_instructions #speak]
-
Pembantu Klinik: Ya, betul. Semoga cepat sembuh! #vocab: semoga cepat sembuh
Anda ulang arahan supaya anda pasti faham. #pattern: clarification #framework: summarise_and_check
-> DONE
