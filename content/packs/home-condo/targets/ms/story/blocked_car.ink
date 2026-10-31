// Hanashishou 話匠 — Home and Condo / The blocked car (Malay version)

VAR band = 2
VAR rel_hassan = 0

=== bc1_the_horn ===
Anda parkir berganda di belakang kereta jiran untuk angkat kotak berat ke atas. Dua puluh minit kemudian, ada orang tekan hon berkali-kali. Itu Encik Hassan dari rumah sebelah. Dia sudah lewat ke tempat kerja. #vocab: parkir berganda
Encik Hassan: Ini kereta awak ke? Saya dah tunggu lima belas minit! #explain: apology_brief
* {band <= 2} [Maaf! Ya, itu kereta saya. Saya alih sekarang. #tone: warm #lvl: 1 #ladder: apologise_block #speak #vocab: alih]
* {band <= 3} [Maaf sangat, Encik Hassan! Itu kereta saya. Saya alih sekarang juga. #tone: warm #lvl: 2 #ladder: apologise_block #speak #vocab: alih]
* {band >= 3} [Saya betul-betul minta maaf, Encik Hassan, itu kereta saya. Saya angkat kotak dan tak sedar masa berlalu. Saya alihkan sekarang. #tone: warm #lvl: 3 #ladder: apologise_block #speak]
* {band == 4} [Saya mohon maaf, Encik Hassan; ini sepenuhnya salah saya. Saya mengangkat kotak ke atas dan langsung tidak sedar masa berlalu. Saya akan mengalihkannya sekarang. #tone: warm #lvl: 4 #ladder: apologise_block #speak]
* [Relaks, lima minit saja. #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Encik Hassan: Lima?! Lima belas! #explain: apology_brief
-
-> angry_loop

= angry_loop
{stopping:
- Encik Hassan: Saya ada mesyuarat pukul sembilan! #loop: angry #stretch #explain: apology_brief
- Encik Hassan: Bangunan ini memang selalu macam ini... #loop: angry #stretch
}
* [Tak lama pun. #tone: neutral #lvl: 1]
  Gaduh pasal minit buat keadaan lebih teruk. Akui masalah itu. #explain: apology_brief
  -> angry_loop
* [Semua orang buat. #tone: neutral #lvl: 1]
  Mungkin betul, tapi itu bukan permohonan maaf. #explain: apology_brief
  -> angry_loop
+ {band == 1} [Encik betul. Maaf encik lewat. Saya alih sekarang. #tone: warm #lvl: 1 #ladder: own_it #speak]
  -> moved
+ {band <= 2} [Encik betul, dan saya minta maaf encik lewat sebab saya. Saya alih sekarang. #tone: warm #lvl: 2 #ladder: own_it #speak]
  -> moved
+ {band >= 2} [Encik memang betul, dan saya minta maaf kerana buat encik lewat. Ia takkan berulang. Saya alihkan sekarang. #tone: warm #lvl: 3 #ladder: own_it #speak]
  -> moved
+ {band >= 3} [Encik memang betul, dan saya memohon maaf kerana menyebabkan encik lewat ke mesyuarat. Ia tidak akan berulang; saya alihkan sekarang juga. #tone: warm #lvl: 4 #ladder: own_it #speak]
  -> moved

= moved
~ rel_hassan += 1
Anda alih kereta. Encik Hassan keluar dengan cepat. Mesyuaratnya pukul 9. #note: meeting=pukul 9
Anda minta maaf, akui dia betul, dan terus buat sesuatu. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE

=== bc2_the_evening ===
Petang itu, anda jumpa Encik Hassan di depan lif. Anda ada sekotak kuih dari ibu anda.
-> meeting_check

= meeting_check
Tanya sama ada dia sempat ke mesyuarat. Pukul berapa mesyuarat itu? #recall: meeting
* [Pukul 10]
  Bukan. Semak nota anda. #explain: check_notes
  -> meeting_check
* [Pukul 8]
  Lebih awal? Semak nota anda. #explain: check_notes
  -> meeting_check
+ [Pukul 9 #correct]
  -> make_up

= make_up
* {band <= 2} [Hai, Encik Hassan. Maaf pasal pagi tadi. Encik sempat mesyuarat pukul 9? Ini untuk encik. #tone: warm #lvl: 1 #ladder: make_amends #speak]
* {band <= 3} [Hai, Encik Hassan. Maaf sekali lagi pasal pagi tadi. Sempat mesyuarat pukul 9? Saya bawa kuih untuk encik. #tone: warm #lvl: 2 #ladder: make_amends #speak]
* {band >= 3} [Encik Hassan, saya minta maaf sekali lagi tentang pagi tadi. Harap encik sempat mesyuarat pukul 9. Ini, sedikit kuih tanda maaf. #tone: warm #lvl: 3 #ladder: make_amends #speak #vocab: tanda maaf]
* {band == 4} [Encik Hassan, saya ingin memohon maaf sekali lagi atas kejadian pagi tadi. Saya harap encik sempat ke mesyuarat pukul 9; sila ambil kuih ini sebagai tanda maaf. #tone: warm #lvl: 4 #ladder: make_amends #speak #vocab: tanda maaf]
-
Encik Hassan: Ah, sempat, nasib baik. Terima kasih, baiknya awak. Tak apa, saya tak ambil hati.
Ucap terima kasih kerana dia faham. Bina ayat satu demi satu perkataan. #game: sentence_builder:hassan_thanks_front
Anda minta maaf lagi, tanya tentang harinya, dan ucap terima kasih atas kebaikannya. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
