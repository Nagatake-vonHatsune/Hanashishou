// Hanashishou 話匠 — Office / Small talk / The chatty colleague (Malay version)
// A diversion loop: your team lead keeps drifting off topic. Acknowledge, bridge, and come back to the form.

VAR band = 2
VAR rel_meiling = 0
VAR mem_dinner_place = ""

=== cc1_the_form ===
Rabu, pukul 4.15 petang. Borang cuti anda perlu tandatangan ketua pasukan, Mei Ling. HR hanya terima borang sampai pukul 5 petang hari ini. #note: deadline=5 petang #vocab: borang cuti
{mem_dinner_place != "":
  Mei Ling: Hai! Makanan di {mem_dinner_place} hari Jumaat itu sedap, kan? Saya masih teringat sambalnya. #explain: callback_small_talk
- else:
  Mei Ling: Hai! Seminggu tak nampak awak. Apa khabar?
}
* {band <= 2} [Hai! Ya, sedap. Boleh tandatangan borang cuti saya? #tone: neutral #lvl: 1 #ladder: ask_signature #speak]
* {band <= 3} [Hai! Sedap sangat. Maaf, saya nak cepat. Boleh tandatangan borang cuti saya? HR nak hari ini. #tone: warm #lvl: 2 #ladder: ask_signature #speak]
* {band >= 3} [Memang sedap! Maaf kerana terus ke pokok persoalan, boleh tandatangan borang cuti saya? HR perlukannya sebelum pukul lima hari ini. #tone: warm #lvl: 3 #ladder: ask_signature #speak]
* {band == 4} [Memang sedap! Saya ingin berbual lama, tetapi saya sedang berkejar dengan masa: boleh tandatangani borang cuti saya? HR menutup penerimaan pada pukul lima. #tone: warm #lvl: 4 #ladder: ask_signature #speak]
-
Mei Ling: Boleh, boleh, bagi sini. Oh! Saya ada cerita tak, bulan depan saya nak pergi Jepun? #explain: diversions
-> drift

= drift
{stopping:
- Mei Ling: Tokyo dulu, lepas itu Kyoto. Saya dah buat senarai semua kedai ramen. Semua sekali! #loop: steer #stretch #explain: diversions
- Mei Ling: Oh, kucing saya! Jiran saya akan bagi dia makan, tapi dia tak suka orang asing. Tengok, ini gambarnya. #loop: steer #stretch
- Mei Ling: Eh, awak dah makan? Ada kedai nasi lemak baru di bawah... #loop: steer #stretch
- Mei Ling: ...jadi, saya cakap pasal apa tadi? #loop: steer #stretch
}
* [Wah, best. #tone: neutral #lvl: 1]
  Jam sudah pukul 4.30. Borang itu masih di tangan anda. #explain: steer_back_politely
  -> drift
* [Hmm. #tone: neutral #lvl: 1]
  Mei Ling terus cerita. Borang itu belum ada tandatangan. #explain: steer_back_politely
  -> drift
* [Boleh tak kita stop cakap pasal Jepun? #tone: blunt #lvl: 1]
  ~ rel_meiling -= 1
  Mei Ling: Oh. Maaf, saya membosankan. #explain: steer_back_politely
  -> drift
+ {band == 1} [Seronoknya! Tapi boleh tandatangan borang saya dulu? #tone: warm #lvl: 1 #ladder: steer_back #speak]
  -> signed
+ {band <= 2} [Wah, saya nak dengar cerita itu! Tapi boleh tandatangan borang saya dulu? HR nak sebelum pukul 5. #tone: warm #lvl: 2 #ladder: steer_back #speak]
  -> signed
+ {band >= 2} [Bunyinya sangat menarik; cerita semua masa makan tengah hari nanti? Sebelum saya terlupa, boleh tandatangan borang ini? HR perlukannya sebelum pukul lima. #tone: warm #lvl: 3 #ladder: steer_back #speak #vocab: sebelum saya terlupa]
  -> signed
+ {band >= 3} [Saya mahu dengar tentang semua kedai ramen itu, mungkin semasa makan tengah hari esok? Supaya saya tidak terlepas tarikh tutup HR pukul lima, boleh tandatangani borang ini dahulu? #tone: warm #lvl: 4 #ladder: steer_back #speak]
  -> signed

= signed
~ rel_meiling += 1
Mei Ling: Alamak, ya, borang itu! Maaf, saya terbawa-bawa. Nah. Dah tandatangan. #explain: steer_back_politely
Anda tunjuk minat, guna jambatan ("sebelum saya terlupa"), dan kembali kepada perkara anda. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== cc2_back_on_track ===
Pukul 4.40 petang. Anda jalan ke HR.
-> deadline_check

= deadline_check
Pukul berapa HR tutup kaunter borang hari ini? #recall: deadline
* [4 petang]
  Kalau begitu, dah lambat. Semak nota anda. #explain: check_notes
  -> deadline_check
* [6 petang]
  Lewat sangat itu, nanti tak sempat. Semak nota anda. #explain: check_notes
  -> deadline_check
+ [5 petang #correct]
  Pukul 5 petang. Ada dua puluh minit lagi. Senang.
  -> lunch

= lunch
Kemudian, Mei Ling hantar mesej: "Maaf pasal cerita percutian tadi 😅". Susun cara yang mesra untuk kembali ke topik, untuk lain kali. #game: phrase_fit:steer_back_order
* {band <= 2} [Tak apa! Cerita pasal Jepun masa makan tengah hari esok. #tone: warm #lvl: 1 #ladder: offer_later #speak]
* {band <= 3} [Tak apa langsung! Saya memang nak dengar cerita Jepun. Makan tengah hari esok? #tone: warm #lvl: 2 #ladder: offer_later #speak]
* {band >= 3} [Jangan minta maaf, saya memang berminat! Makan tengah hari esok? Saya nak tengok senarai ramen itu. #tone: warm #lvl: 3 #ladder: offer_later #speak]
* {band == 4} [Tidak mengapa, saya cuma tergesa-gesa kerana HR. Makan tengah hari esok? Saya menantikan taklimat penuh tentang senarai ramen itu. #tone: warm #lvl: 4 #ladder: offer_later #speak #vocab: taklimat]
-
{rel_meiling >= 1: Mei Ling: Setuju! Saya bawa senarai itu. 😄|Mei Ling: Okey, nanti la.}
Anda kembali ke topiknya kemudian, jadi tukar topik tadi tidak rasa macam awak tak peduli. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE
