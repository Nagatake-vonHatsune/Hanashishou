// Hanashishou 話匠 — Social Life / Catch-ups / Monday catch-up (Malay version)
// Small talk that calls back to the weekend hike, then a follow-up question loop.

VAR band = 2
VAR rel_aisyah = 0
VAR mem_hike_place = ""

=== mc1_how_was_it ===
Isnin pagi. Anda dalam barisan untuk beli kopi dekat pejabat. Ada orang tepuk bahu anda. Itu kawan anda, Aisyah.
{mem_hike_place != "":
  Aisyah: Hai, awak selamat turun dari {mem_hike_place}! Kaki okey hari ini? #explain: callback_small_talk
- else:
  Aisyah: Hai! Lama tak jumpa. Hujung minggu macam mana? #explain: callback_small_talk
}
* {band <= 2} [Seronok. Tapi saya penat lepas itu. Awak? #tone: neutral #lvl: 1 #ladder: share_weekend #speak]
* {band <= 3} [Seronok sangat, tapi hari ini kaki saya sakit! Hujung minggu awak macam mana? #tone: warm #lvl: 2 #ladder: share_weekend #speak]
  ~ rel_aisyah += 1
* {band >= 3} [Seronok sangat, terima kasih! Pemandangannya berbaloi, walaupun kaki saya masih lenguh hari ini. Awak pula? #tone: warm #lvl: 3 #ladder: share_weekend #speak #vocab: lenguh]
  ~ rel_aisyah += 1
* {band == 4} [Saya sangat menikmatinya. Pendakian itu hampir membuatkan saya menyerah, tetapi pemandangannya berbaloi. Awak pula? Ada apa-apa yang seronok? #tone: warm #lvl: 4 #ladder: share_weekend #speak #vocab: berbaloi]
  ~ rel_aisyah += 1
* [Biasa. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: "Biasa" saja? Cerita la sikit! #explain: one_word_answers
-
Aisyah: Saya pergi kenduri kahwin sepupu saya di Melaka. Ada satu meja penuh kuih, saya makan banyak sangat! #note: wedding=Melaka #explain: msian_kuih #vocab: sepupu
-> follow_loop

= follow_loop
{stopping:
- Aisyah: Macam itulah... #loop: follow_up #stretch #explain: follow_up_questions
- Aisyah: Ya, itulah hujung minggu saya. #loop: follow_up #stretch
}
* [Okey. #tone: neutral #lvl: 1]
  Aisyah: ...Okey. Haha. #explain: follow_up_questions
  -> follow_loop
* [Saya tak suka kenduri kahwin. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Oh. Hmm, makanannya sedap, sekurang-kurangnya. #explain: follow_up_questions
  -> follow_loop
+ {band == 1} [Wah, best! Awak makan kuih apa? #tone: warm #lvl: 1 #ladder: follow_up_q #speak]
  -> warm_up
+ {band <= 2} [Seronoknya! Kenduri itu besar ke? #tone: warm #lvl: 2 #ladder: follow_up_q #speak]
  -> warm_up
+ {band >= 2} [Seronoknya! Kuih apa yang paling sedap? Saya baru pernah cuba kuih lapis. #tone: warm #lvl: 3 #ladder: follow_up_q #speak]
  -> warm_up
+ {band >= 3} [Itulah jenis kenduri yang terbaik! Kuih mana yang paling memikat hati awak? Saya masih menerokai senarai kuih. #tone: warm #lvl: 4 #ladder: follow_up_q #speak #vocab: memikat hati]
  -> warm_up

= warm_up
~ rel_aisyah += 1
Aisyah: Onde-onde, mestilah! Yang meletup dalam mulut bila gigit. Eh, kopi saya dah siap. Jalan sama-sama?
Anda jawab dengan satu butiran, tanya balik, kemudian tanya lagi tentang jawapannya. Begitulah sembang tidak putus. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== mc2_photos ===
Anda dan Aisyah jalan ke pejabat. Aisyah cari gambar dalam telefonnya.
-> wedding_check

= wedding_check
Aisyah: Eh, saya cakap kenduri itu di mana tadi? Tahun ini saya dah pergi tiga kenduri! #recall: wedding
* [Pulau Pinang]
  Aisyah: Bukan Pulau Pinang. Itu bulan Jun! #explain: check_notes
  -> wedding_check
* [Ipoh]
  Aisyah: Ipoh? Bukan... #explain: check_notes
  -> wedding_check
+ [Melaka #correct]
  Aisyah: Melaka, betul! Awak memang dengar.
  -> next_time

= next_time
Aisyah: Jom buat sesuatu lagi nanti. Ada idea?
Mula-mula, bina satu cadangan perkataan demi perkataan. #game: sentence_builder:catchup_next_front
* {band <= 2} [Jom pergi Melaka sama-sama bulan depan! #tone: warm #lvl: 1 #ladder: next_plan #speak]
* {band <= 3} [Apa kata kita pergi Melaka bulan depan? Awak boleh tunjuk kuih yang paling sedap. #tone: warm #lvl: 2 #ladder: next_plan #speak]
* {band >= 3} [Bagaimana kalau kita ke Melaka bulan depan, pergi dan balik hari? Awak boleh jadi pemandu pelancong kuih saya. #tone: warm #lvl: 3 #ladder: next_plan #speak]
* {band == 4} [Apa kata kita berkunjung ke Melaka bulan depan? Awak pasti pemandu pelancong kuih yang hebat, dan saya akan memandu. #tone: warm #lvl: 4 #ladder: next_plan #speak]
* [Mungkin. #tone: neutral #lvl: 1]
  Aisyah: Mungkin? Susahnya nak buat rancangan dengan awak! #explain: one_word_answers
-
{rel_aisyah >= 2: Aisyah: Setuju! Saya buat senarai. Jumpa waktu makan tengah hari!|Aisyah: Okey, nanti beritahu saya. Jumpa lagi!}
Anda teruskan sembang dan jadikan ia satu rancangan: jawab, tambah butiran, tanya balik. #pattern: small_talk #framework: answer_detail_askback
-> DONE
