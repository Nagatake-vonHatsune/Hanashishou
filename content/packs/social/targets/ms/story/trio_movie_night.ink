// Hanashishou 話匠 — Social Life / All three / Movie night (Malay version; singer, inventor, perfectionist)
// Choose a film for four people with three opinions, then buy seats together at a busy cinema.

VAR band = 2
VAR rel_family = 0

=== mv1_which_film ===
Jumaat malam selepas kerja. Empat rakan sekerja, satu filem. Anda di luar pawagam. #explain: about_family
Mira: Muzikal! Semua orang menyanyi di akhir cerita!
Jess: Filem aksi itu. Satu bandar meletup. Dalam lima minit pertama!
Puan Tan: Dokumentari tentang juara catur. Itu satu-satunya pilihan yang bijak.
Mira: Awak pilih! Awak paling adil. #explain: picking_sides
-> film_loop

= film_loop
{stopping:
- Jess: Letupan. Cakap letupan. #loop: film #stretch
- Puan Tan: Pilih dengan teliti. #loop: film #stretch
}
* [Saya tak kisah. #tone: neutral #lvl: 1]
  Mira: Semua orang cakap begitu! Tolong pilih! #explain: give_an_opinion
  -> film_loop
* [Semuanya tak best. #tone: blunt #lvl: 1]
  ~ rel_family -= 1
  Jess: Wah. Kejamnya. #explain: give_an_opinion
  -> film_loop
+ {band == 1} [Malam ini muzikal. Minggu depan, filem aksi. Okey? #tone: warm #lvl: 1 #ladder: film_choice #speak]
  -> chosen
+ {band <= 2} [Jom tengok muzikal malam ini, sebab giliran Mira. Minggu depan, Jess pilih. Okey? #tone: warm #lvl: 2 #ladder: film_choice #speak]
  -> chosen
+ {band >= 2} [Apa kata kita tengok muzikal malam ini, sebab Mira sudah lama tak pilih, kemudian filem Jess minggu depan dan filem Puan Tan minggu selepasnya? Macam mana? #tone: warm #lvl: 3 #ladder: film_choice #speak]
  -> chosen
+ {band >= 3} [Saya undi muzikal malam ini; Mira sudah lama tidak memilih. Selepas itu kita bergilir: Jess minggu depan, Puan Tan selepasnya. Adil, bukan? #tone: warm #lvl: 4 #ladder: film_choice #speak #vocab: bergilir]
  -> chosen

= chosen
~ rel_family += 1
Jess: Minggu depan, letupan. Saya pegang janji itu.
Puan Tan: Minggu selepasnya, catur. Sudah tentu.
Anda beri pendapat, beri sebab, dan tanya pendapat mereka. #pattern: small_talk #framework: opinion_reason_invite
-> DONE

=== mv2_the_counter ===
Di kaunter tiket. Muzikal mula dalam lima belas minit.
Kaunter: Hai! Filem apa, dan berapa orang?
* {band <= 2} [Empat tiket muzikal. Tempat duduk sebelah-sebelah. #tone: neutral #lvl: 1 #ladder: buy_tickets #speak]
* {band <= 3} [Empat tiket muzikal pukul 8 malam. Boleh kami duduk sebelah-sebelah? #tone: warm #lvl: 2 #ladder: buy_tickets #speak]
* {band >= 3} [Hai, boleh kami dapatkan empat tiket muzikal pukul 8? Sebaik-baiknya empat tempat duduk bersebelahan, di tengah. #tone: warm #lvl: 3 #ladder: buy_tickets #speak]
* {band == 4} [Hai, empat tiket untuk muzikal pukul 8, ya. Empat bersebelahan jika boleh; barisan tengah paling sesuai. #tone: warm #lvl: 4 #ladder: buy_tickets #speak]
* [Empat. Muzikal. #tone: blunt #lvl: 1]
  Kaunter: ...Okey. #explain: one_word_answers
-
Kaunter: Maaf, tiada barisan tengah dengan empat tempat bersebelahan. Barisan K ada empat bersebelahan, di tepi. Atau dua dan dua di barisan F. #note: row=Barisan K #explain: cinema_seats
* {band <= 2} [Barisan K, tolong. Kami nak duduk sama-sama. #tone: warm #lvl: 1 #ladder: choose_seats #speak]
* {band <= 3} [Barisan K pun okey, terima kasih. Kami nak duduk sama-sama. #tone: warm #lvl: 2 #ladder: choose_seats #speak]
* {band >= 3} [Kami ambil barisan K, terima kasih. Duduk bersama lebih penting daripada pemandangan. #tone: warm #lvl: 3 #ladder: choose_seats #speak]
* {band == 4} [Barisan K sudah sangat baik, terima kasih; dapat duduk bersama lebih bermakna bagi kami berbanding pemandangan yang sempurna. #tone: warm #lvl: 4 #ladder: choose_seats #speak #vocab: bermakna]
-
-> row_check

= row_check
Jess: Saya dah beli bertih jagung! Kita di barisan mana? #recall: row
* [Barisan F]
  Jess: F? Itu pilihan dua-dua. Semak. #explain: check_notes
  -> row_check
* [Barisan A]
  Jess: Barisan A? Paling depan? Sakit leher! Semak nota. #explain: check_notes
  -> row_check
+ [Barisan K #correct]
  Jess: K! Tepi. Sesuai untuk baling bertih jagung. Gurau!
  -> enjoy

= enjoy
Cakap pada mereka tempat duduk. Bina ayat perkataan demi perkataan. #game: sentence_builder:cinema_row_front
{rel_family >= 1: Di akhir muzikal, Mira nyanyi sama. Jess pun. Puan Tan buat-buat tak menyanyi, tapi kakinya ikut rentak.|Filem mula. Selama dua jam, semua diam.}
Anda minta apa yang anda mahu dengan butiran, dan pilih dengan bijak bila ia tiada. #pattern: request #framework: order_item_detail
-> DONE
