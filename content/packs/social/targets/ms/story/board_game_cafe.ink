// Hanashishou 話匠 — Social Life / Rina moments / House rules (Malay version; a chaotic inventor friend)
// A friend keeps adding her own rules to a board game: sum them up and check, then suggest a rematch time.

VAR band = 2
VAR rel_inventor = 0

=== gn1_house_rules ===
Malam permainan di sebuah kafe permainan papan. Pekerja kafe, Rina, datang ke meja anda untuk ajar satu permainan lumba yang mudah. Dia baca peraturan selama tiga saat, kemudian baling kertas itu ke belakang.
Rina: Bosan! Peraturan baru. Peraturan saya. Satu: dapat enam, baling lagi. Dua: kalau berhenti di petak saya, dapat konfeti. Tiga: yang kalah buat bertih jagung. #note: loser=bertih jagung #explain: house_rules
-> rules_loop

= rules_loop
{stopping:
- Rina: Oh, dan peraturan empat: setiap kali orang sebut "jalan", semua tepuk tangan. Faham? #loop: rules #stretch
- Rina: Peraturan lima! Eh, tak jadi, tak ada peraturan lima. Faham ke tak? #loop: rules #stretch
- Rina: Jadi? Sedia? Sebut balik peraturan itu, baru saya tahu awak dengar! #loop: rules #stretch
}
* [Ya, saya faham. #tone: neutral #lvl: 1]
  Rina: Betul ke? Buktikan! #explain: sum_up_rules
  -> rules_loop
* [Banyak sangat peraturan. #tone: neutral #lvl: 1]
  Rina: Peraturan tak pernah terlalu banyak. Yang kurang cuma letupan. #explain: sum_up_rules
  -> rules_loop
+ {band == 1} [Okey. Enam: baling lagi. Petak awak: konfeti. Kalah: bertih jagung. Betul? #tone: warm #lvl: 1 #ladder: sum_up_rules #speak]
  -> agreed
+ {band <= 2} [Okey, kalau saya dapat enam, saya baling lagi. Kalau saya kena petak awak, konfeti. Yang kalah buat bertih jagung. Betul? #tone: warm #lvl: 2 #ladder: sum_up_rules #speak]
  -> agreed
+ {band >= 2} [Biar saya semak: enam bermaksud baling sekali lagi, berhenti di petak awak bermaksud konfeti, dan yang kalah membuat bertih jagung. Itu sahaja? #tone: warm #lvl: 3 #ladder: sum_up_rules #speak]
  -> agreed
+ {band >= 3} [Baik, kesimpulannya: enam memberi balingan bonus, berhenti di petak awak mencetuskan konfeti, dan yang kalah bertugas membuat bertih jagung. Ada yang saya tertinggal? #tone: warm #lvl: 4 #ladder: sum_up_rules #speak #vocab: kesimpulannya]
  -> agreed

= agreed
~ rel_inventor += 1
Rina: Markah penuh! Awak seorang saja yang dengar peraturan saya.
Anda ulang peraturannya dengan perkataan sendiri dan semak semula. #pattern: clarification #framework: summarise_and_check
-> DONE

=== gn2_the_rematch ===
Dua jam kemudian. Tak sangka, anda menang. Konfeti di merata tempat.
Rina: Lawan semula! Sekarang! Saya nak!
-> loser_check

= loser_check
Ingatkan dia tentang janji: yang kalah kena buat apa? #recall: loser
* [Basuh pinggan]
  Rina: Basuh pinggan? Itu bukan peraturan! Cuba lagi. #explain: check_notes
  -> loser_check
* [Nyanyi lagu]
  Rina: Ooh, peraturan yang bagus, tapi bukan peraturan saya. #explain: check_notes
  -> loser_check
+ [Buat bertih jagung #correct]
  Rina: Ish. Yelah. Bertih jagung. Tapi LEPAS ITU lawan semula.
  -> rematch

= rematch
Dah hampir tengah malam, dan esok anda kerja.
* {band <= 2} [Dah lewat. Kita main lagi esok. #tone: warm #lvl: 1 #ladder: rematch_offer #speak]
* {band <= 3} [Dah lewat sekarang. Apa kata kita lawan semula esok malam? #tone: warm #lvl: 2 #ladder: rematch_offer #speak]
* {band >= 3} [Sudah lewat, tapi saya memang mahu lawan semula. Masa yang sama esok? #tone: warm #lvl: 3 #ladder: rematch_offer #speak]
* {band == 4} [Saya terima cabaran itu, tetapi sudah hampir tengah malam. Masa yang sama esok, dan yang kalah buat bertih jagung lagi? #tone: warm #lvl: 4 #ladder: rematch_offer #speak #vocab: terima cabaran]
* [Tak. Balik rumah. #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  Rina: Wah. Okey. #explain: soften_no_friends
-
Rina: Hmm. Esok. Okey. Cakap betul-betul supaya saya tahu itu janji!
Jadikan ia janji. Bina ayat perkataan demi perkataan. #game: sentence_builder:rematch_front
{rel_inventor >= 1: Rina: Esok. Pukul lapan. Bawa lebih banyak konfeti. 🎉|Rina: Yelah. Esok.}
Anda tolak "sekarang", beri sebab, dan cadang masa yang jelas. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
