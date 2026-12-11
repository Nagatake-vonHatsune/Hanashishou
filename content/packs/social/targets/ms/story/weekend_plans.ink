// Hanashishou 話匠 — Social Life / Friends / Weekend plans (Malay version)

VAR band = 2
VAR rel_aisyah = 0

=== w1_invite ===
Khamis malam. Satu mesej masuk daripada kawan anda, Aisyah. #vocab: hujung minggu
Aisyah: Hai! Jom mendaki Bukit Gasing pagi Ahad? Ada beberapa orang nak pergi. #explain: msian_hiking #vocab: mendaki
Anda memang nak pergi, tapi pagi Ahad anda ada panggilan video dengan keluarga di Jepun.
* {band <= 2} [Maaf, hari Ahad saya tak boleh. Sabtu boleh. #tone: neutral #lvl: 1 #ladder: counter_offer #speak]
* {band <= 3} [Seronok tu, tapi hari Ahad saya sibuk. Boleh kita pergi hari Sabtu? #tone: warm #lvl: 2 #ladder: counter_offer #speak]
  ~ rel_aisyah += 1
* {band >= 3} [Saya memang nak ikut, tetapi pagi Ahad saya ada panggilan dengan keluarga. Hari Sabtu boleh tak untuk awak? #tone: warm #lvl: 3 #ladder: counter_offer #speak]
  ~ rel_aisyah += 1
* {band == 4} [Seronoknya! Malangnya, pagi Ahad saya ada panggilan video dengan keluarga. Ada kemungkinan tak kita pergi hari Sabtu? Saya lapang sepanjang hari. #tone: warm #lvl: 4 #ladder: counter_offer #speak #vocab: ada kemungkinan]
  ~ rel_aisyah += 1
* [Tak boleh. Ahad tak sesuai. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Oh... okey. #explain: soften_no_friends
-
-> time_loop

= time_loop
{stopping:
- Aisyah: Sabtu boleh! Pukul berapa okey untuk awak? #loop: time #stretch
- Aisyah: Hmm, jadi pukul berapa? Lepas pukul sepuluh dah panas. #loop: time #stretch
}
* [Bila-bila pun boleh. #tone: neutral #lvl: 1]
  Aisyah: Bila-bila? Nanti panas sangat, tau. #explain: vague_friends
  -> time_loop
* [Lambat sikit. Saya suka tidur. #tone: neutral #lvl: 1]
  Aisyah: Haha, saya pun, tapi tengah hari panas sangat! #explain: vague_friends
  -> time_loop
+ {band == 1} [Pukul 7.30 pagi okey. #tone: neutral #lvl: 1 #ladder: suggest_time #speak]
  -> agreed
+ {band <= 2} [Apa kata pukul 7.30 pagi, sebelum panas? #tone: warm #lvl: 2 #ladder: suggest_time #speak]
  -> agreed
+ {band >= 2} [Apa kata pukul 7.30 pagi? Kita boleh habis sebelum terlalu panas, dan sarapan selepas itu. #tone: warm #lvl: 3 #ladder: suggest_time #speak]
  -> agreed
+ {band >= 3} [Bagaimana kalau pukul 7.30 pagi? Dengan cara itu kita dapat mengelak cuaca panas, dan boleh bersarapan berdekatan selepas mendaki. #tone: warm #lvl: 4 #ladder: suggest_time #speak]
  -> agreed

= agreed
Aisyah: Setuju! Sabtu, pukul 7.30 pagi, di tempat letak kereta Bukit Gasing. Bawa air! #note: plan=7.30 pagi #note: place=tempat letak kereta Bukit Gasing #remember: hike_place=Bukit Gasing #vocab: setuju
Balas untuk setuju. Bina ayat satu demi satu perkataan. #game: sentence_builder:weekend_confirm_front
Anda tak boleh pada hari dia cadang, jadi anda cadang hari lain dengan sebab, dan setuju masa dan tempat yang jelas. #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== w2_late ===
Sabtu, pukul 7.20 pagi. Jalan sesak teruk. #vocab: jalan sesak
-> plan_check

= plan_check
Pukul berapa anda janji nak jumpa? #recall: plan
* [7 pagi]
  Anda semak nota. Lewat sikit daripada itu. #explain: check_notes
  -> plan_check
* [8 pagi]
  Anda semak nota. Lebih awal daripada itu. #explain: check_notes
  -> plan_check
+ [7.30 pagi #correct]
  Betul: 7.30 pagi. Anda akan lambat kira-kira sepuluh minit.
  -> sorry

= sorry
* {band <= 2} [Maaf, saya lambat. 10 minit. #tone: neutral #lvl: 1 #ladder: sorry_late #speak]
* {band <= 3} [Maaf, jalan sesak. Saya sampai dalam 10 minit. #tone: warm #lvl: 2 #ladder: sorry_late #speak]
  ~ rel_aisyah += 1
* {band >= 3} [Maaf sangat, saya tersangkut dalam kesesakan. Saya sampai dalam kira-kira 10 minit. Mulalah dulu tanpa saya! #tone: warm #lvl: 3 #ladder: sorry_late #speak #vocab: tersangkut]
  ~ rel_aisyah += 1
* {band == 4} [Maaf sangat, saya tersangkut dalam kesesakan di lebuh raya. Saya sepatutnya sampai sekitar pukul 7.40. Kalau semua sudah bersedia, jangan tunggu saya; saya akan menyusul. #tone: warm #lvl: 4 #ladder: sorry_late #speak #vocab: menyusul]
  ~ rel_aisyah += 1
* [Datang. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Datang bila? Semua dah sampai. #explain: give_a_time
-
{rel_aisyah >= 2: Aisyah: Tak apa! Kami tunggu di permulaan denai. Jumpa nanti!|Aisyah: Okey, jumpa nanti.}
Anda minta maaf sekali, cakap bila anda sampai, dan buat mereka senang. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
