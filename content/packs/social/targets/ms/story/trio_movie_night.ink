// Hanashishou 話匠 — Social Life / All three / Movie night (Malay version; singer, inventor, perfectionist)
// Choose a film for four people with three opinions, then buy seats together at a busy cinema.

VAR band = 2
VAR rel_family = 0

=== mv1_which_film ===
Jumaat malam selepas kerja. Empat rakan sekerja, satu filem. Anda di luar pawagam. #explain: about_family
Miku: Muzikal! Semua orang menyanyi di akhir cerita!
Jinx: Filem aksi itu. Satu bandar meletup. Dalam lima minit pertama!
Azula: Dokumentari tentang juara catur. Itu satu-satunya pilihan yang bijak.
Miku: Awak pilih! Awak paling adil. #explain: picking_sides
-> film_loop

= film_loop
{stopping:
- Jinx: Letupan. Cakap letupan. #loop: film #stretch
- Azula: Pilih dengan teliti. #loop: film #stretch
}
* [Saya tak kisah. #tone: neutral #lvl: 1]
  Miku: Semua orang cakap begitu! Tolong pilih! #explain: give_an_opinion
  -> film_loop
* [Semuanya tak best. #tone: blunt #lvl: 1]
  ~ rel_family -= 1
  Jinx: Wah. Kejamnya. #explain: give_an_opinion
  -> film_loop
+ {band == 1} [Malam ini muzikal. Minggu depan, filem aksi. Okey? #tone: warm #lvl: 1 #ladder: film_choice #speak]
  -> chosen
+ {band <= 2} [Jom tengok muzikal malam ini, sebab giliran Miku. Minggu depan, Jinx pilih. Okey? #tone: warm #lvl: 2 #ladder: film_choice #speak]
  -> chosen
+ {band >= 2} [Apa kata kita tengok muzikal malam ini, sebab Miku sudah lama tak pilih, kemudian filem Jinx minggu depan dan filem Azula minggu selepasnya? Macam mana? #tone: warm #lvl: 3 #ladder: film_choice #speak]
  -> chosen
+ {band >= 3} [Saya undi muzikal malam ini; Miku sudah lama tidak memilih. Selepas itu kita bergilir: Jinx minggu depan, Azula selepasnya. Adil, bukan? #tone: warm #lvl: 4 #ladder: film_choice #speak #vocab: bergilir]
  -> chosen

= chosen
~ rel_family += 1
Jinx: Minggu depan, letupan. Saya pegang janji itu.
Azula: Minggu selepasnya, catur. Sudah tentu.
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
Jinx: Saya dah beli bertih jagung! Kita di barisan mana? #recall: row
* [Barisan F]
  Jinx: F? Itu pilihan dua-dua. Semak. #explain: check_notes
  -> row_check
* [Barisan A]
  Jinx: Barisan A? Paling depan? Sakit leher! Semak nota. #explain: check_notes
  -> row_check
+ [Barisan K #correct]
  Jinx: K! Tepi. Sesuai untuk baling bertih jagung. Gurau!
  -> enjoy

= enjoy
Cakap pada mereka tempat duduk. Bina ayat perkataan demi perkataan. #game: sentence_builder:cinema_row_front
{rel_family >= 1: Di akhir muzikal, Miku nyanyi sama. Jinx pun. Azula buat-buat tak menyanyi, tapi kakinya ikut rentak.|Filem mula. Selama dua jam, semua diam.}
Anda minta apa yang anda mahu dengan butiran, dan pilih dengan bijak bila ia tiada. #pattern: request #framework: order_item_detail
-> DONE
