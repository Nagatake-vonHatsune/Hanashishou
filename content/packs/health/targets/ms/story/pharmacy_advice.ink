// Hanashishou 話匠 — Health / Seeing a doctor / At the pharmacy (Malay version)

VAR band = 2
VAR rel_pharm = 0

=== ph1_the_counter ===
Sudah tiga hari hidung anda sumbat dan anda batuk. Anda bawa kereta untuk kerja, jadi anda tak boleh rasa ngantuk. Anda pergi ke farmasi.
Ahli Farmasi: Hai, boleh saya bantu?
* {band <= 2} [Saya batuk dan hidung sumbat. Sudah tiga hari. #tone: neutral #lvl: 1 #vocab: hidung sumbat #ladder: describe_cold #speak]
* {band <= 3} [Hai. Saya batuk dan hidung sumbat sejak tiga hari. Ada ubat untuk itu? #tone: warm #lvl: 2 #ladder: describe_cold #speak]
* {band >= 3} [Hai. Hidung saya tersumbat dan saya batuk kering sejak tiga hari lalu. Boleh cadangkan sesuatu? #tone: warm #lvl: 3 #ladder: describe_cold #speak #vocab: batuk kering]
* {band == 4} [Hai. Sejak tiga hari lalu, hidung saya tersumbat dan batuk kering saya tidak berhenti-henti, lebih teruk pada waktu malam. Apakah yang anda cadangkan? #tone: warm #lvl: 4 #ladder: describe_cold #speak #vocab: batuk kering]
* [Ubat. #tone: blunt #lvl: 1]
  Ahli Farmasi: Ubat untuk apa, ya? #explain: one_word_answers
-
Ahli Farmasi: Ubat ini bagus. Satu biji, tiga kali sehari, selepas makan. #note: dose=tiga kali sehari
-> drowsy_loop

= drowsy_loop
{stopping:
- Ahli Farmasi: Oh, dan ubat ini mungkin buat anda mengantuk sikit. Okey? #loop: drowsy #stretch #explain: drowsy_medicine #vocab: mengantuk
- Ahli Farmasi: Ramai orang makan waktu malam saja. Saya kira sekarang? #loop: drowsy #stretch
}
* [Okey, tak apa. #tone: neutral #lvl: 1]
  Ingat: petang ini anda bawa kereta untuk kerja. Ngantuk tak boleh. #explain: drowsy_medicine
  -> drowsy_loop
* [Ya, terima kasih. #tone: neutral #lvl: 1]
  Ahli Farmasi: Cuma jangan bawa kereta lepas makan ubat ini, ya? #explain: dont_fake_understanding
  -> drowsy_loop
+ {band == 1} [Maaf, saya bawa kereta untuk kerja. Ada ubat yang tak buat ngantuk? #tone: warm #lvl: 1 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band <= 2} [Sebenarnya, saya bawa kereta untuk kerja. Ada ubat yang tak buat saya ngantuk? #tone: warm #lvl: 2 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band >= 2} [Ah, saya memandu untuk kerja, jadi saya tak boleh mengantuk. Ada versi yang tidak menyebabkan rasa mengantuk? #tone: warm #lvl: 3 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band >= 3} [Terima kasih kerana memberitahu. Saya memandu sebagai pekerjaan, jadi mengantuk bukan pilihan. Adakah alternatif yang tidak menyebabkan rasa mengantuk? #tone: warm #lvl: 4 #ladder: ask_non_drowsy #speak]
  -> swapped

= swapped
~ rel_pharm += 1
Ahli Farmasi: Bagus anda tanya. Ubat ini tak buat mengantuk. Dos sama: tiga kali sehari, selepas makan.
Anda cakap masalahnya, sejak bila, dan butiran yang penting: anda bawa kereta. #pattern: request #framework: symptom_since_detail
-> DONE

=== ph2_reading_back ===
Ahli Farmasi: Ada soalan sebelum pergi?
-> dose_check

= dose_check
Ulang dos untuk semak. Berapa kali anda makan ubat ini? #recall: dose
* [Dua kali sehari]
  Bukan itu. Semak nota anda. #explain: check_notes
  -> dose_check
* [Sekali waktu malam]
  Itu untuk ubat yang buat ngantuk. Semak nota anda. #explain: check_notes
  -> dose_check
+ [Tiga kali sehari #correct]
  Betul: tiga kali sehari.
  -> read_back

= read_back
* {band <= 2} [Jadi, satu biji, tiga kali sehari, lepas makan? #tone: warm #lvl: 1 #ladder: read_back_dose #speak]
* {band <= 3} [Saya nak semak: satu biji tiga kali sehari, selepas makan, betul? #tone: warm #lvl: 2 #ladder: read_back_dose #speak]
* {band >= 3} [Biar saya pastikan: satu biji tiga kali sehari selepas makan, dan ini jenis yang tidak menyebabkan mengantuk. #tone: warm #lvl: 3 #ladder: read_back_dose #speak]
* {band == 4} [Untuk memastikan saya faham: satu biji tiga kali sehari selepas makan, dan jika tiada perubahan dalam seminggu, saya perlu berjumpa doktor? #tone: warm #lvl: 4 #ladder: read_back_dose #speak]
-
Ahli Farmasi: Betul. Dan kalau tak baik dalam seminggu, jumpa doktor.
Minta dia tulis di kotak. Bina ayat satu demi satu perkataan. #game: sentence_builder:pharmacy_write_front
Ahli Farmasi: Boleh, saya tulis di kotak. Semoga cepat sembuh!
Anda ulang arahan itu dengan ayat sendiri, supaya tiada yang tertinggal. #pattern: clarification #framework: summarise_and_check
-> DONE
