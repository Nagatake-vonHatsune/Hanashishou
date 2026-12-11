// Hanashishou 話匠 — Social / Friends / The money she owes (Malay version)

VAR band = 2
VAR rel_aisyah = 0

=== bm1_the_reminder ===
Minum kopi dengan kawan anda, Aisyah. Dua bulan lalu anda bayar dua tiket konsert: RM200 untuk tiket dia. Dia belum bayar balik, dan dia baru beli telefon baharu. #note: amount=RM200
Aisyah: Tengok, telefon baharu saya! Kameranya hebat. #explain: money_with_friends
* {band <= 2} [Wah, cantik! Oh ya, duit tiket konsert itu... #tone: warm #lvl: 1 #ladder: raise_money #speak]
* {band <= 3} [Wah, cantik betul! Oh ya, pasal tiket konsert hari itu... #tone: warm #lvl: 2 #ladder: raise_money #speak]
* {band >= 3} [Cantiknya! Oh, baru saya teringat, saya memang nak tanya pasal tiket konsert itu. #tone: warm #lvl: 3 #ladder: raise_money #speak #vocab: teringat]
* {band == 4} [Kamera itu memang hebat! Oh, bercakap tentang duit yang berbaloi, saya memang hendak bertanya tentang tiket konsert itu. #tone: warm #lvl: 4 #ladder: raise_money #speak]
* [Awak hutang saya. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Wah. Okey. Helo juga. #explain: money_with_friends
-
-> later_loop

= later_loop
{stopping:
- Aisyah: Oh! Betul, tiket itu. Nanti saya bayar, okey? #loop: later #stretch #explain: pin_down_a_date
- Aisyah: Nanti, nanti. Jangan risau! #loop: later #stretch
}
* [Okey, tak apa. #tone: neutral #lvl: 1]
  "Nanti" sudah dua bulan. Tanya tarikh, dengan baik. #explain: pin_down_a_date
  -> later_loop
* [Lepaskan saja. #tone: neutral #lvl: 1]
  Itu RM200. Anda sebenarnya tak mahu lepaskan. #explain: money_with_friends
  -> later_loop
+ {band == 1} [Terima kasih. Boleh bayar hari Jumaat ini? #tone: warm #lvl: 1 #ladder: ask_date #speak]
  -> settled
+ {band <= 2} [Terima kasih! Boleh bayar balik sebelum Jumaat? Saya perlu untuk sewa rumah. #tone: warm #lvl: 2 #ladder: ask_date #speak]
  -> settled
+ {band >= 2} [Tak apa, tapi Jumaat boleh? Sebab sewa rumah saya kena bayar minggu depan. #tone: warm #lvl: 3 #ladder: ask_date #speak]
  -> settled
+ {band >= 3} [Tak perlu tergesa-gesa, cuma sewa rumah saya perlu dibayar minggu depan. Bolehkah awak selesaikan sebelum Jumaat? #tone: warm #lvl: 4 #ladder: ask_date #speak #vocab: tergesa-gesa]
  -> settled

= settled
~ rel_aisyah += 1
Aisyah: Mestilah! Maaf, saya betul-betul lupa. Jumaat, janji.
Anda puji telefonnya, ingatkan dia dengan lembut, dan minta satu tarikh yang jelas. #pattern: request #framework: acknowledge_remind_ask
-> DONE

=== bm2_the_transfer ===
Pagi Jumaat. Aisyah hantar mesej.
Aisyah: Saya bayar sekarang! Maaf lagi. Berapa ya?
-> amount_check

= amount_check
Berapa dia hutang anda? #recall: amount
* [RM100]
  Itu separuh saja. Semak nota anda. #explain: check_notes
  -> amount_check
* [RM400]
  Itu untuk dua tiket. Dia cuma hutang untuk tiket dia. Semak nota anda. #explain: check_notes
  -> amount_check
+ [RM200 #correct]
  RM200: satu tiket.
  -> how

= how
Aisyah: Macam mana nak hantar? #explain: msian_duitnow
Beritahu dia cara bayar. Bina ayat satu demi satu perkataan. #game: sentence_builder:duitnow_front
Aisyah: Siap! Dah hantar. Terima kasih sebab sabar.
* {band <= 2} [Dapat, terima kasih! Jumpa minggu depan. #tone: warm #lvl: 1 #ladder: thank_friend #speak]
* {band <= 3} [Dapat, terima kasih Aisyah! Itu betul-betul tolong untuk sewa saya. #tone: warm #lvl: 2 #ladder: thank_friend #speak]
* {band >= 3} [Dah dapat, terima kasih! Sejujurnya, itu sangat membantu bulan ini. Kopi lain kali saya belanja. #tone: warm #lvl: 3 #ladder: thank_friend #speak #vocab: belanja]
* {band == 4} [Sudah diterima, terima kasih! Lega rasanya bulan ini. Kopi seterusnya, saya yang belanja. #tone: warm #lvl: 4 #ladder: thank_friend #speak #vocab: belanja]
-
Aisyah: Setuju!
Anda sahkan jumlah, beritahu cara bayar, dan kekal mesra. #pattern: thanks #framework: thank_specific_impact
-> DONE
