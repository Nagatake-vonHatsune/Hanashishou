// Hanashishou 話匠 — Social Life / Special guests / Lagu encore (Malay version)

VAR band = 2
VAR rel_singer = 0

=== k1_backstage ===
Anda jadi sukarelawan di belakang pentas sebuah konsert. Dua puluh minit sebelum konsert mula, penyanyinya cari sesuatu di setiap meja. Dia nampak risau. Teka: apa yang baik untuk buat dulu? #predict: check_in #explain: about_singer #vocab: belakang pentas
* [Tanya sama ada dia okey, dan tawar diri untuk tolong. #correct]
* [Minta ambil gambar dengan dia.]
* [Diam saja; dia sibuk.]
-
Penyanyi: Alamak, alamak... senarai lagu saya hilang! Konsert mula dua puluh minit lagi! #vocab: senarai lagu
* {band <= 2} [Saya tolong cari. #tone: warm #lvl: 1 #ladder: offer_help_now #speak]
* {band <= 3} [Jangan risau, saya tolong cari. Kali terakhir awak letak di mana? #tone: warm #lvl: 2 #ladder: offer_help_now #speak]
  ~ rel_singer += 1
* {band >= 3} [Jangan risau, kita pasti jumpa. Kali terakhir awak nampak di mana? Kita mula cari di situ. #tone: warm #lvl: 3 #ladder: offer_help_now #speak]
  ~ rel_singer += 1
* {band == 4} [Bertenang, kita masih ada dua puluh minit. Kali terakhir awak pegang di mana? Saya periksa bilik persalinan artis, awak periksa pentas. #tone: warm #lvl: 4 #ladder: offer_help_now #speak #vocab: bilik persalinan artis]
  ~ rel_singer += 1
* [Saya pun sibuk. #tone: blunt #lvl: 1]
  ~ rel_singer -= 1
  Penyanyi: Oh... maaf, betul juga. #explain: kind_words_backstage
  Anda rasa tak sedap hati, dan tolong dia cari juga.
-
Anda jumpa senarai itu di bawah kerusi di bilik persalinan.
Penyanyi: Jumpa! Terima kasih banyak! Mari tengok: konsert mula pukul 7 malam, dan encore ialah lagu ke-12. #note: encore=lagu ke-12
Penyanyi: Tapi saya masih tak dapat pilih: encore patut lagu laju atau lagu perlahan?
-> opinion_loop

= opinion_loop
{stopping:
- Penyanyi: Laju atau perlahan? Awak rasa macam mana? #loop: opinion #stretch
- Penyanyi: Saya betul-betul nak pendapat jujur awak! #loop: opinion #stretch #vocab: jujur
- Penyanyi: Cakap saja awak pilih yang mana, dan kenapa! #loop: opinion #stretch
}
* [Dua-dua bagus. #tone: neutral #lvl: 1]
  Penyanyi: Hehe, baiknya awak, tapi saya nak awak pilih! #explain: give_an_opinion
  -> opinion_loop
* [Saya tak tahu. #tone: neutral #lvl: 1]
  Penyanyi: Hmm... langsung tak ada idea? #explain: give_an_opinion
  -> opinion_loop
+ {band == 1} [Lagu laju. Semua orang boleh nyanyi. #tone: warm #lvl: 1 #ladder: give_opinion #speak]
  -> decided
+ {band <= 2} [Saya rasa lagu laju lebih bagus. Semua orang boleh nyanyi sama-sama. #tone: warm #lvl: 2 #ladder: give_opinion #speak]
  ~ rel_singer += 1
  -> decided
+ {band >= 2} [Saya pilih lagu laju. Di akhir konsert, semua orang mesti nak menyanyi bersama. Awak rasa macam mana? #tone: warm #lvl: 3 #ladder: give_opinion #speak]
  ~ rel_singer += 1
  -> decided
+ {band >= 3} [Pada pendapat saya, lebih baik ditutup dengan lagu laju: penonton akan pulang dengan gembira, mengingati saat menyanyi bersama. Tapi ini konsert awak; mana yang awak rasa paling sesuai? #tone: warm #lvl: 4 #ladder: give_opinion #speak #vocab: pada pendapat saya]
  ~ rel_singer += 1
  -> decided

= decided
Penyanyi: Lagu laju, supaya semua orang nyanyi bersama. Ya! Itu yang saya nak juga. Terima kasih sebab jujur!
Latih cara beri pendapat. Susun frasa ikut urutan yang betul. #game: phrase_fit:encore_opinion
Anda beri pendapat yang jelas, sebab, dan tanya pendapat dia pula. #pattern: small_talk #framework: opinion_reason_invite
-> DONE

=== k2_after_show ===
Konsert habis. Seluruh dewan sedang nyanyi. Kemudian krew lampu panggil anda guna radio. #vocab: krew
-> encore_check

= encore_check
Krew Lampu: Cepat, lagu encore yang mana? Kami nak sediakan lampu! #recall: encore
* [Lagu ke-2]
  Krew Lampu: Lagu ke-2? Itu lagu kedua malam ini! #explain: check_notes
  -> encore_check
* [Lagu ke-21]
  Krew Lampu: Malam ini ada empat belas lagu saja! #explain: check_notes
  -> encore_check
+ [Lagu ke-12 #correct]
  Krew Lampu: Lagu ke-12, faham. Lampu sedia!
  -> thanks

= thanks
Lepas konsert, penyanyi itu lari ke arah anda, masih berseri-seri.
Penyanyi: Awak nampak? Semua orang nyanyi encore dengan saya! Terima kasih sebab tolong hari ini.
* {band <= 2} [Konsert yang hebat! #tone: warm #lvl: 1 #ladder: compliment_show #speak]
* {band <= 3} [Konsert itu hebat. Encore itu bahagian yang paling saya suka. #tone: warm #lvl: 2 #ladder: compliment_show #speak]
* {band >= 3} [Sangat mengagumkan. Bila seluruh dewan menyanyi encore dengan awak, itulah bahagian terbaik! #tone: warm #lvl: 3 #ladder: compliment_show #speak]
* {band == 4} [Sungguh luar biasa. Menutup dengan lagu laju telah menyatukan seluruh dewan; saya rasa tiada siapa akan melupakannya. #tone: warm #lvl: 4 #ladder: compliment_show #speak]
-
{rel_singer >= 2: Penyanyi: Hehe, awak pun tolong jadikannya berlaku! Datang lagi lain kali, okey? Saya simpan tempat dekat pentas untuk awak!|Penyanyi: Terima kasih! Jumpa lagi!}
Anda ucap terima kasih dengan sesuatu yang khusus, jadi lebih ada makna. #pattern: thanks #framework: thank_specific_impact
-> DONE
