// Hanashishou 話匠 — Social Life / All three / Road trip (Malay version; singer, inventor, perfectionist)
// Three friends want three different trips: sum up and propose one plan; then clear up a rental desk's fuel policy.

VAR band = 2
VAR rel_family = 0

=== rt1_the_plan ===
Hujung minggu bina pasukan. Anda sedang rancang perjalanan kereta dengan Mira (urus acara pasukan), Jess (IT) dan Puan Tan (pengurus anda). Semua cakap serentak. #explain: about_family
Mira: Boleh kita singgah tempat yang ada muzik secara langsung? Tolonglah?
Jess: Saya nak singgah setiap benda pelik tepi jalan. Patung gergasi!
Puan Tan: Kita bertolak pukul 7 pagi tepat, paling banyak dua kali berhenti, dan tiada siapa sentuh radio.
-> plan_loop

= plan_loop
{stopping:
- Jess: Patung durian gergasi! Wajib! #loop: plan #stretch #explain: picking_sides
- Puan Tan: Kalau berhenti di setiap patung, kita sampai tahun depan. #loop: plan #stretch
- Mira: Err... boleh tak seseorang buat keputusan? #loop: plan #stretch
}
* [Ikut suka kamu. #tone: neutral #lvl: 1]
  Puan Tan: Itu bukan rancangan. #explain: picking_sides
  -> plan_loop
* [Puan Tan betul. #tone: neutral #lvl: 1]
  Jess: Mestilah awak duduk sebelah DIA. #explain: picking_sides
  -> plan_loop
+ {band == 1} [Okey. Kita pergi pukul 7. Satu kali singgah muzik, satu kali patung. Okey? #tone: warm #lvl: 1 #ladder: trip_plan #speak]
  -> agreed
+ {band <= 2} [Okey, jadi kita pergi pukul 7 pagi. Kita singgah sekali untuk muzik dan sekali untuk patung. Boleh? #tone: warm #lvl: 2 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 2} [Jadi Puan Tan mahu bertolak awal, Mira mahu muzik, dan Jess mahu patung pelik. Apa kata kita bertolak pukul 7, singgah sekali untuk setiap seorang, dan Mira pilih lagu? Semua setuju? #tone: warm #lvl: 3 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 3} [Baik: bertolak awal untuk Puan Tan, muzik secara langsung untuk Mira, dan satu patung yang sangat pelik untuk Jess. Bertolak pukul 7 tepat, dua kali singgah, dan Mira bertanggungjawab atas senarai lagu. Semua setuju? #tone: warm #lvl: 4 #ladder: trip_plan #speak #vocab: bertanggungjawab]
  -> agreed

= agreed
~ rel_family += 1
Puan Tan: Dua kali singgah. Boleh diterima.
Jess: Patung durian dikira satu!
Mira: Yeay! Senarai lagu karaoke saya sepanjang jalan! 🎶
Anda rumus apa yang setiap orang mahu, cadang satu pelan, dan semak semua setuju. #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== rt2_the_rental ===
Pukul 6.45 pagi di kaunter kereta sewa. Puan Tan sedang kira masa.
Ejen sewa: Ini kuncinya. Polisi minyak penuh ke penuh, dan kereta perlu dipulangkan hari Isnin sebelum pukul 6 petang. #note: fuel=penuh ke penuh #note: return=Isnin sebelum pukul 6 petang #explain: rental_terms
-> fuel_loop

= fuel_loop
{stopping:
- Ejen sewa: Ada soalan? #loop: fuel #stretch #explain: check_unclear
- Ejen sewa: ...Semua jelas? #loop: fuel #stretch
}
* [Tiada soalan. #tone: neutral #lvl: 1]
  Sebenarnya anda tak pasti apa maksud "penuh ke penuh". #explain: check_unclear
  -> fuel_loop
* [Ya. Okey. #tone: neutral #lvl: 1]
  Jess bisik: "Penuh ke penuh tu apa?" Anda pun tak tahu. #explain: check_unclear
  -> fuel_loop
+ {band == 1} [Maaf, apa itu "penuh ke penuh"? Kami pulang dengan tangki penuh? #tone: warm #lvl: 1 #ladder: check_policy #speak]
  -> clear
+ {band <= 2} [Maaf, saya tak faham "penuh ke penuh". Kami kena pulangkan dengan tangki penuh? #tone: warm #lvl: 2 #ladder: check_policy #speak]
  -> clear
+ {band >= 2} [Maaf, boleh terangkan "penuh ke penuh"? Maksudnya kami pulangkan kereta dengan tangki penuh? #tone: warm #lvl: 3 #ladder: check_policy #speak]
  -> clear
+ {band >= 3} [Maaf, untuk kepastian tentang "penuh ke penuh": tangki penuh sekarang, kami pulangkan dalam keadaan penuh, dan jika tidak, akan dikenakan caj? #tone: warm #lvl: 4 #ladder: check_policy #speak #vocab: dikenakan caj]
  -> clear

= clear
Ejen sewa: Betul. Tangki penuh sekarang; pulangkan penuh, atau kami caj minyak.
-> return_check

= return_check
Puan Tan: Dan bila mesti pulangkan? Saya tak akan bayar denda lewat. #recall: return
* [Ahad sebelum pukul 6 petang]
  Puan Tan: Ahad? Itu sehari lebih awal. Semak. #explain: check_notes
  -> return_check
* [Isnin sebelum tengah hari]
  Puan Tan: Tengah hari? Rasanya lebih lewat. Semak nota awak. #explain: check_notes
  -> return_check
+ [Isnin sebelum pukul 6 petang #correct]
  Puan Tan: Isnin sebelum pukul 6 petang. Bagus. Empat minit lagi kita bertolak.
  -> go

= go
Ucap terima kasih dan pergi. Bina ayat perkataan demi perkataan. #game: sentence_builder:rental_thanks_front
{rel_family >= 1: Mira pasang lagu. Jess lambai pada papan tanda patung pertama. Puan Tan pun hampir senyum.|Semua sudah dalam kereta. Kita tengok berapa lama aman ini bertahan.}
Anda stop, cakap apa yang anda tak faham, dan beri tekaan terbaik anda. #pattern: clarification #framework: pause_ask_check
-> DONE
