// Hanashishou 話匠 — Social Life / On stage / A sore throat (Malay version)
// Your friend loses her voice before a show: check what she needs, then describe her symptoms at a pharmacy.

VAR band = 2
VAR rel_singer = 0

=== st1_the_call ===
Anda pembantu dalam jelajah konsert seorang penyanyi. Sabtu pagi, telefon anda bunyi. Itu penyanyinya, dia cakap perlahan sangat.
Penyanyi: Tekak saya sakit... esok saya ada persembahan. Boleh tolong belikan ubat? Tapi jangan yang ada madu. Saya alah pada madu. #note: allergy=madu #explain: about_singer
Penyanyi: Ia mula malam tadi, lepas latihan. Rasanya tak demam. #note: since=malam tadi
-> check_loop

= check_loop
{stopping:
- Penyanyi: ...awak dapat semua itu? #loop: check_back #stretch #explain: repeat_back
- Penyanyi: Maaf, suara saya... boleh ulang balik pada saya? #loop: check_back #stretch
}
* [Ya. #tone: neutral #lvl: 1]
  Penyanyi: Pasti? Cuba ulang, tolong. #explain: repeat_back
  -> check_loop
* [Ubat. Okey. #tone: neutral #lvl: 1]
  Penyanyi: Ubat apa? Dan ingat... benda yang saya alah itu! #explain: repeat_back
  -> check_loop
+ {band == 1} [Okey. Ubat tekak, tak ada madu. #tone: warm #lvl: 1 #ladder: repeat_needs #speak]
  -> got_it
+ {band <= 2} [Okey, jadi ubat untuk tekak, tapi tak ada madu. Betul? #tone: warm #lvl: 2 #ladder: repeat_needs #speak]
  -> got_it
+ {band >= 2} [Faham: ubat sakit tekak, tiada madu, dan mula malam tadi. Betul begitu? #tone: warm #lvl: 3 #ladder: repeat_needs #speak]
  -> got_it
+ {band >= 3} [Biar saya pastikan: sesuatu untuk melegakan tekak, langsung tiada madu, dan sakit sejak malam tadi tanpa demam. Ada apa-apa lagi? #tone: warm #lvl: 4 #ladder: repeat_needs #speak #vocab: melegakan]
  -> got_it

= got_it
~ rel_singer += 1
Penyanyi: Ya! Terima kasih, terima kasih. Saya rehatkan suara sampai awak datang.
Anda ulang perkara penting dan semak. Tiada ubat salah hari ini. #pattern: clarification #framework: summarise_and_check
-> DONE

=== st2_the_pharmacy ===
Di farmasi.
Ahli farmasi: Selamat pagi. Boleh saya bantu?
* {band <= 2} [Rakan sekerja saya sakit tekak. Ada ubat? #tone: neutral #lvl: 1 #ladder: describe_symptoms #speak]
* {band <= 3} [Hai. Rakan sekerja saya sakit tekak sejak malam tadi. Dia tak demam. Ubat apa yang bagus? #tone: warm #lvl: 2 #ladder: describe_symptoms #speak]
* {band >= 3} [Hai, saya belikan untuk rakan sekerja. Dia sakit tekak sejak malam tadi, tidak demam. Dia penyanyi, jadi dia perlukan suaranya esok. #tone: warm #lvl: 3 #ladder: describe_symptoms #speak]
* {band == 4} [Selamat pagi. Saya datang bagi pihak rakan sekerja saya: dia sakit tekak sejak malam tadi, tidak demam, dan perlu menyanyi esok. Apa yang tuan cadangkan? #tone: warm #lvl: 4 #ladder: describe_symptoms #speak #vocab: bagi pihak]
* [Ubat tekak. #tone: blunt #lvl: 1]
  Ahli farmasi: Untuk awak? Boleh cerita sikit lagi? #explain: describe_for_someone
-
Ahli farmasi: Gula-gula ubat ini berkesan. Oh, sekejap: dia alah pada apa-apa?
-> allergy_check

= allergy_check
Penyanyi itu alah pada apa? #recall: allergy
* [Lemon]
  Anda tak pasti. Semak nota sebelum jawab. #explain: check_notes
  -> allergy_check
* [Halia]
  Anda tak pasti. Semak nota sebelum jawab. #explain: check_notes
  -> allergy_check
+ [Madu #correct]
  Ahli farmasi: Madu? Kalau begitu, bukan yang ini. Yang ini tiada madu.
  -> buy

= buy
Minta yang betul. Bina ayat perkataan demi perkataan. #game: sentence_builder:pharmacy_honey_front
{rel_singer >= 1: Kemudian, penyanyi itu hantar mesej suara: "terima kasih!" yang perlahan dan gembira, dengan emoji hati.|Kemudian, penyanyi itu hantar mesej: "Dah dapat, terima kasih."}
Anda terangkan simptom utama, bila ia mula, dan satu butiran penting. #pattern: description #framework: symptom_since_detail
-> DONE
