// Hanashishou 話匠 — Home and Condo / Living in a condo / The internet is down (Malay version, Core)
// Report a fault to internet support with the details they need, say what you already tried, then book a technician with one condition.

VAR band = 2
VAR rel_support = 0

=== wd1_the_problem ===
Anda kerja dari rumah, dan sejak pukul 8 pagi tadi internet tak ada. Lampu pada penghala itu kelip-kelip merah. Anda telefon khidmat pelanggan MyNet. #vocab: penghala
Khidmat Pelanggan: Selamat petang, khidmat pelanggan MyNet. Boleh saya bantu?
* {band <= 2} [Hai. Internet saya tak boleh guna. Sejak pagi tadi. #tone: neutral #lvl: 1 #ladder: report_fault #speak]
* {band <= 3} [Hai, internet rumah saya tak jalan. Ia mati pagi tadi. #tone: warm #lvl: 2 #ladder: report_fault #speak]
* {band >= 3} [Hai, internet rumah saya terputus sejak pagi tadi, dan lampu pada penghala berkelip merah. #tone: warm #lvl: 3 #ladder: report_fault #speak #vocab: berkelip]
* {band == 4} [Hai, talian internet rumah kami terputus sejak lebih kurang pukul 8 pagi; penghala itu menunjukkan lampu merah yang berkelip-kelip. #tone: warm #lvl: 4 #ladder: report_fault #speak #vocab: talian]
* [Internet rosak. Baiki. #tone: blunt #lvl: 1]
  ~ rel_support -= 1
  Khidmat Pelanggan: Saya cuba, tapi saya perlu beberapa maklumat dulu. #explain: describe_tech_problem
-
-> restart_loop

= restart_loop
{stopping:
- Khidmat Pelanggan: Maaf atas kesulitan. Sudah cuba hidupkan semula penghala itu? #loop: restart #stretch #explain: say_what_you_tried
- Khidmat Pelanggan: Jadi, lepas hidupkan semula, ada perubahan? #loop: restart #stretch
}
* [Sudah. #tone: neutral #lvl: 1]
  Khidmat Pelanggan: Okey... lepas itu, lampu itu jadi macam mana?
  -> restart_loop
* [Mestilah sudah! #tone: blunt #lvl: 1]
  ~ rel_support -= 1
  Khidmat Pelanggan: Maaf, saya perlu tanya semua orang. Lepas itu, apa jadi?
  -> restart_loop
+ {band == 1} [Sudah. Saya tutup dan buka. Lampu masih merah. #tone: warm #lvl: 1 #ladder: already_tried #speak]
  -> found
+ {band <= 2} [Sudah, saya tutup dan buka dua kali. Lampu masih merah. #tone: warm #lvl: 2 #ladder: already_tried #speak]
  -> found
+ {band >= 2} [Ya, saya sudah cabut plag selama seminit dan hidupkan semula dua kali, tapi lampu masih merah. #tone: warm #lvl: 3 #ladder: already_tried #speak]
  -> found
+ {band >= 3} [Sudah: saya mencabut plag selama seminit penuh dan menghidupkannya semula dua kali, tetapi lampunya masih berkelip merah. #tone: warm #lvl: 4 #ladder: already_tried #speak #vocab: berkelip]
  -> found

= found
~ rel_support += 1
Khidmat Pelanggan: Terima kasih, itu sangat membantu. Nampaknya masalah pada talian di luar. Juruteknik boleh datang esok, antara pukul 2 dan 4 petang. #note: slot=esok, antara pukul 2 dan 4 petang #vocab: juruteknik
Anda sebut apa yang rosak, sejak bila, dan butiran yang mereka perlu. #pattern: description #framework: symptom_since_detail
-> DONE

=== wd2_the_booking ===
Khidmat Pelanggan: Boleh saya tempah masa itu untuk anda?
-> slot_check

= slot_check
Bila juruteknik boleh datang? #recall: slot
* [Hari ini, antara pukul 2 dan 4 petang]
  Bukan hari ini. Semak nota anda. #explain: check_notes
  -> slot_check
* [Esok, antara pukul 4 dan 6 petang]
  Masanya lebih awal. Semak nota anda. #explain: check_notes
  -> slot_check
+ [Esok, antara pukul 2 dan 4 petang #correct]
  -> confirm

= confirm
* {band <= 2} [Ya, pukul 2 hingga 4 okey. Tolong telefon saya dulu. #tone: warm #lvl: 1 #ladder: confirm_slot #speak]
* {band <= 3} [Ya, esok pukul 2 hingga 4 boleh. Boleh dia telefon saya sebelum datang? #tone: warm #lvl: 2 #ladder: confirm_slot #speak]
* {band >= 3} [Ya, esok antara pukul 2 dan 4 sesuai. Boleh juruteknik itu telefon saya lebih kurang 30 minit sebelum datang? #tone: warm #lvl: 3 #ladder: confirm_slot #speak #vocab: juruteknik]
* {band == 4} [Ya, sila; esok antara pukul 2 dan 4 sesuai untuk saya. Adakah mungkin juruteknik itu menelefon saya setengah jam lebih awal? #tone: warm #lvl: 4 #ladder: confirm_slot #speak]
* [Okey. Jangan lambat. #tone: blunt #lvl: 1]
  Khidmat Pelanggan: Kami akan cuba sebaik mungkin...
-
Khidmat Pelanggan: Siap. Saya tambah nota: telefon 30 minit sebelum. Ada apa-apa lagi?
Bagi tahu keluarga anda. Susun mesej ikut urutan. #game: phrase_fit:wifi_family_message
Sebelum letak telefon, semak beberapa perkataan daripada panggilan ini. #game: vocab_quiz:wifi_words
Anda setuju dengan masa itu dan tambah satu syarat yang jelas. #pattern: negotiation #framework: yes_with_condition
-> DONE
