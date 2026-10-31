// Hanashishou 話匠 — Home and Condo / The aircon repair (Malay version)

VAR band = 2
VAR rel_raju = 0

=== ar1_the_quote ===
Penghawa dingin bilik tidur anda bocor: air titis ke lantai. Encik Raju, juruteknik, datang tengok.
Encik Raju: Okey, bos. Servis penuh, tambah gas, dan alat ganti baharu. Jumlah RM450. #note: quote=RM450 #explain: msian_boss
* {band <= 2} [RM450 mahal. Untuk apa? #tone: neutral #lvl: 1 #ladder: ask_breakdown #speak]
* {band <= 3} [Hmm, itu agak mahal. Boleh beritahu RM450 itu untuk apa saja? #tone: warm #lvl: 2 #ladder: ask_breakdown #speak]
* {band >= 3} [Itu lebih sikit daripada yang saya jangka. Boleh beri pecahan kos RM450 itu? #tone: warm #lvl: 3 #ladder: ask_breakdown #speak #vocab: pecahan kos]
* {band == 4} [Itu agak melebihi bajet saya. Bolehkah encik terangkan pecahan kos bagi RM450 itu? #tone: warm #lvl: 4 #ladder: ask_breakdown #speak #vocab: pecahan kos]
* [Mahal sangat! #tone: blunt #lvl: 1]
  ~ rel_raju -= 1
  Encik Raju: Mahal? Ini harga biasa, bos. #explain: ask_whats_included
-
-> standard_loop

= standard_loop
{stopping:
- Encik Raju: Harga biasa lah. Semua orang bayar sama. #loop: standard #stretch #explain: ask_whats_included
- Encik Raju: Jadi, saya buat semua sekarang? #loop: standard #stretch
}
* [Okey, buat semua. #tone: neutral #lvl: 1]
  Anda belum tahu anda bayar untuk apa. Tanya dulu. #explain: ask_whats_included
  -> standard_loop
* [Tak apa, saya panggil orang lain. #tone: neutral #lvl: 1]
  Encik Raju sudah ada di sini. Tanya apa yang termasuk sebelum putus asa. #explain: ask_whats_included
  -> standard_loop
+ {band == 1} [Saya faham. Tapi setiap satu berapa? #tone: warm #lvl: 1 #ladder: ask_each #speak]
  -> broken_down
+ {band <= 2} [Saya faham. Boleh beritahu harga untuk setiap satu? #tone: warm #lvl: 2 #ladder: ask_each #speak]
  -> broken_down
+ {band >= 2} [Ya, saya faham. Cuma saya nak tahu kos setiap bahagian sebelum buat keputusan. #tone: warm #lvl: 3 #ladder: ask_each #speak]
  -> broken_down
+ {band >= 3} [Saya yakin harganya berpatutan. Saya cuma ingin melihat pecahannya sebelum bersetuju, jika tidak keberatan. #tone: warm #lvl: 4 #ladder: ask_each #speak]
  -> broken_down

= broken_down
~ rel_raju += 1
Encik Raju: Okey. Servis RM120. Gas RM180. Alat salur air RM150. Sebenarnya bocor dari salur air. Gas mungkin tak perlu.
Anda tanya anda bayar untuk apa, dengan sopan, sebelum setuju. #pattern: negotiation #framework: what_where_how
-> DONE

=== ar2_the_deal ===
-> quote_check

= quote_check
Encik Raju: Jadi, tetap semua RM450? #recall: quote
* [RM350]
  Bukan itu yang dia cakap. Semak nota anda. #explain: check_notes
  -> quote_check
* [RM540]
  Nombornya terbalik. Semak nota anda. #explain: check_notes
  -> quote_check
+ [RM450 #correct]
  RM450 untuk semua. Tapi gas mungkin tak perlu.
  -> propose

= propose
Cadangkan langkah pertama. Bina ayat satu demi satu perkataan. #game: sentence_builder:aircon_first_front
* {band <= 2} [Jadi, servis dan alat salur air dulu. Itu RM270, betul? #tone: warm #lvl: 1 #ladder: propose_step #speak]
* {band <= 3} [Jadi, kita buat servis dan alat salur air dulu. Itu RM270, kan? Gas kalau perlu saja. #tone: warm #lvl: 2 #ladder: propose_step #speak]
* {band >= 3} [Apa kata kita mula dengan servis dan alat salur air, jadi RM270, dan tambah gas hanya kalau masih tak sejuk? #tone: warm #lvl: 3 #ladder: propose_step #speak]
* {band == 4} [Bagaimana jika kita mulakan dengan servis dan penggantian alat salur air, berjumlah RM270, dan tangguhkan gas melainkan ia masih tidak menyejuk dengan baik? #tone: warm #lvl: 4 #ladder: propose_step #speak]
-
Encik Raju: Boleh, bos. Bijak. Saya mula sekarang.
Anda rumuskan nombor, cadangkan langkah pertama yang kecil, dan semak dia setuju. #pattern: negotiation #framework: summarise_propose_check
-> DONE
