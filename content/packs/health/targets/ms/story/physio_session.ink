// Hanashishou 話匠 — Health / Staying well / The physio session (Malay version)

VAR band = 2
VAR rel_physio = 0

=== ps1_the_pain ===
Sudah tiga minggu, belakang bawah anda sakit selepas lama duduk di meja. Paling teruk waktu petang. Doktor hantar anda jumpa ahli fisioterapi. #vocab: belakang bawah
Ahli Fisioterapi: Helo! Jadi, cerita tentang sakit itu.
* {band <= 2} [Belakang bawah saya sakit. Sudah tiga minggu. Teruk waktu petang. #tone: neutral #lvl: 1 #ladder: describe_pain #speak]
* {band <= 3} [Belakang bawah saya sakit sejak tiga minggu. Jadi lebih teruk waktu petang, lepas kerja. #tone: warm #lvl: 2 #ladder: describe_pain #speak]
* {band >= 3} [Saya rasa sakit tumpul di belakang bawah sejak lebih kurang tiga minggu. Paling teruk waktu petang, selepas seharian di meja. #tone: warm #lvl: 3 #ladder: describe_pain #speak #vocab: sakit tumpul]
* {band == 4} [Sejak tiga minggu lalu, saya mengalami sakit tumpul di seluruh belakang bawah; ia bertambah sepanjang hari dan memuncak pada waktu petang, selepas berjam-jam di meja. #tone: warm #lvl: 4 #ladder: describe_pain #speak #vocab: sakit tumpul]
* [Sakit belakang. #tone: blunt #lvl: 1]
  Ahli Fisioterapi: Di mana tepatnya? Sejak bila? #explain: describe_pain_well
-
-> scale_loop

= scale_loop
{stopping:
- Ahli Fisioterapi: Pada skala 0 hingga 10, teruk mana? 0 tiada sakit, 10 sakit paling teruk yang awak boleh bayangkan. #loop: scale #stretch #explain: pain_scale
- Ahli Fisioterapi: Satu nombor pun cukup. Ada apa-apa yang buat ia lega? #loop: scale #stretch
}
* [Teruk sangat. #tone: neutral #lvl: 1]
  Ahli Fisioterapi: "Teruk sangat" boleh jadi 4 atau 9. Nombor membantu saya. #explain: pain_scale
  -> scale_loop
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Ahli Fisioterapi: Teka saja. Lebih dekat 2 atau 8? #explain: pain_scale
  -> scale_loop
+ {band == 1} [Lebih kurang 5. Jalan buat ia lega. #tone: warm #lvl: 1 #ladder: rate_pain #speak]
  -> examined
+ {band <= 2} [Lebih kurang 5 waktu petang. Lebih baik bila saya jalan-jalan. #tone: warm #lvl: 2 #ladder: rate_pain #speak]
  -> examined
+ {band >= 2} [Sekitar 5 waktu petang, mungkin 2 waktu pagi. Berjalan nampaknya melegakannya. #tone: warm #lvl: 3 #ladder: rate_pain #speak #vocab: lega]
  -> examined
+ {band >= 3} [Saya rasa 5 menjelang petang, turun ke 2 awal pagi. Bangun dan berjalan seolah-olah melegakannya sedikit. #tone: warm #lvl: 4 #ladder: rate_pain #speak #vocab: lega]
  -> examined

= examined
~ rel_physio += 1
Ahli Fisioterapi: Terima kasih, itu sangat membantu. Ini ketegangan otot sebab duduk. Buat regangan ini: 10 kali, dua kali sehari. #note: reps=10 kali, dua kali sehari
Anda cakap di mana, berapa lama, bila lebih teruk, dan beri nombor. #pattern: description #framework: symptom_since_detail
-> DONE

=== ps2_the_exercises ===
Ahli Fisioterapi: Ada soalan sebelum pergi?
-> reps_check

= reps_check
Berapa kerap anda perlu buat regangan itu? #recall: reps
* [10 kali, sekali sehari]
  Dua kali, bukan sekali. Semak nota anda. #explain: check_notes
  -> reps_check
* [20 kali, dua kali sehari]
  Terlalu banyak. Semak nota anda. #explain: check_notes
  -> reps_check
+ [10 kali, dua kali sehari #correct]
  -> check_how

= check_how
* {band <= 2} [Okey ke kalau sakit masa buat? #tone: warm #lvl: 1 #ladder: check_exercise #speak]
* {band <= 3} [Saya nak semak: 10 kali, dua kali sehari. Okey ke kalau sakit sikit? #tone: warm #lvl: 2 #ladder: check_exercise #speak]
* {band >= 3} [Jadi, 10 kali, dua kali sehari. Patutkah saya rasa regangan, atau berhenti kalau mula sakit? #tone: warm #lvl: 3 #ladder: check_exercise #speak]
* {band == 4} [Sepuluh ulangan, dua kali sehari; saya faham. Adakah saya sepatutnya merasa regangan yang lembut, atau perlu berhenti jika ia menjadi sakit? #tone: warm #lvl: 4 #ladder: check_exercise #speak]
-
Ahli Fisioterapi: Regangan yang lembut itu bagus. Kalau sakit tajam, berhenti dan telefon saya. Dan bangun setiap jam di tempat kerja!
Minta temu janji seterusnya. Bina ayat satu demi satu perkataan. #game: sentence_builder:physio_return_front
Anda ulang arahan dan tanya satu soalan yang penting. #pattern: clarification #framework: summarise_and_check
-> DONE
