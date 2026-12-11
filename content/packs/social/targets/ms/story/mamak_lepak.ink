// Hanashishou 話匠 — Social / Friends / Jom lepak! (Malay version, Starter)
// Late-night mamak with futsal friends: join in, answer with a detail and ask back ("Boleh tahan!"),
// accept a treat ("aku belanja") graciously, and remember your housemate's tapau.

VAR band = 2
VAR rel_arif = 0

=== ml1_jom_lepak ===
Khamis, 9.45 malam. Futsal baru habis. Ada mesej dari Ken, kawan serumah anda: "Kalau pergi mamak, tapau roti telur satu untuk aku ya 🙏" #note: tapau=roti telur satu #explain: tapau
Arif: Game best tadi! Jom lepak? Mamak dekat LRT? #explain: lepak #vocab: lepak
Wei Jie: Kau ikut tak?
* {band <= 2} [Ya, saya ikut! #tone: warm #lvl: 1 #ladder: join_in #speak]
* {band <= 3} [Boleh, saya ikut! Saya lapar gila. #tone: warm #lvl: 2 #ladder: join_in #speak]
* {band >= 3} [Mestilah! Lepas main tadi, rasanya saya boleh makan tiga keping roti canai. #tone: warm #lvl: 3 #ladder: join_in #speak]
* {band == 4} [Takkan saya nak lepaskan peluang! Selepas penat dikejar kamu berdua satu padang, saya memang perlukan teh tarik. #tone: warm #lvl: 4 #ladder: join_in #speak #vocab: lepaskan peluang]
* [Mungkin. Tak tahu lagi. #tone: neutral #lvl: 1]
  Wei Jie: Mungkin maksudnya ya! Jom, jom.
-
Sepuluh minit kemudian, anda semua duduk bawah kipas di kedai mamak. Tiga gelas teh tarik sampai.
-> catch_up

= catch_up
{stopping:
- Arif: Lama tak jumpa lepak macam ni. Kerja baru macam mana? Okey tak? #loop: chat #stretch #vocab: lama tak jumpa
- Arif: Alah, ceritalah sikit. Kerja macam mana? #loop: chat #stretch #explain: one_word_answers
- Wei Jie: Aduh, rahsia betul! Satu cerita pun jadilah. #loop: chat #stretch
}
* [Okey. #tone: neutral #lvl: 1]
  Arif tunggu. Wei Jie kacau teh tarik dia. Satu perkataan saja, jadi tak ada apa nak sembang. #explain: one_word_answers
  -> catch_up
* [Biasa je. #tone: neutral #lvl: 1]
  Wei Jie: "Biasa je" saja? 🙄
  -> catch_up
* [Kenapa nak tahu? #tone: blunt #lvl: 1]
  ~ rel_arif -= 1
  Arif: Wah, maaf, tanya je.
  -> catch_up
+ {band == 1} [Bagus! Orang di sana baik. Awak pula? Sibuk? #tone: warm #lvl: 1 #ladder: answer_askback #speak]
  -> stories
+ {band <= 2} [Boleh tahan! Pasukan saya memang baik. Awak pula? Masih sibuk dengan projek baru? #tone: warm #lvl: 2 #ladder: answer_askback #speak]
  -> stories
+ {band >= 2} [Boleh tahan. Pasukan saya hebat, cuma deadline agak ketat. Awak pula? Projek besar tu dah jalan? #tone: warm #lvl: 3 #ladder: answer_askback #speak]
  -> stories
+ {band >= 3} [Boleh tahan, kata orang! Pasukan hebat, deadline pula menakutkan sikit. Tapi cukuplah pasal saya: projek awak akhirnya dilancarkan tak? #tone: warm #lvl: 4 #ladder: answer_askback #speak]
  -> stories

= stories
~ rel_arif += 1
Arif cerita panjang dan kelakar tentang projek dia. Wei Jie pesan roti canai lagi.
Anda jawab dengan satu butiran, kemudian tanya tentang dia. Sembang pun jadi rancak. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== ml2_the_bill ===
Pukul 11 malam. Pelayan bawa bil: RM 27.40. Anda ambil dompet.
Arif: Eh, simpan! Hari ni aku belanja. Aku dapat bonus! #explain: belanja
-> pay_loop

= pay_loop
{stopping:
- Arif: Betul, hari ni aku belanja. #loop: bill #stretch #explain: bill_ping_pong
- Arif: Alah, biarlah aku. Duit bonus ni! #loop: bill #stretch
- Arif: Kali terakhir aku cakap: aku belanja! 😄 #loop: bill #stretch
}
* [Tak, saya bayar. Biar saya bayar. #tone: neutral #lvl: 1]
  Arif ketawa dan tolak tangan anda. #explain: bill_ping_pong
  -> pay_loop
* [Kita kongsi bil, ya. #tone: neutral #lvl: 2]
  Arif: Kongsi apa? Duit bonus mesti habis!
  -> pay_loop
* [Okey. #tone: blunt #lvl: 1]
  ~ rel_arif -= 1
  Arif: Er... "okey" je? Terima kasih pun jadilah. 😅
  -> pay_loop
+ {band == 1} [Terima kasih, Arif! Lain kali saya bayar. #tone: warm #lvl: 1 #ladder: accept_treat #speak]
  -> takeaway
+ {band <= 2} [Terima kasih banyak! Tahniah dapat bonus. Lain kali saya belanja pula. #tone: warm #lvl: 2 #ladder: accept_treat #speak]
  -> takeaway
+ {band >= 2} [Baiknya awak, terima kasih! Tahniah atas bonus tu. Lain kali memang saya belanja. #tone: warm #lvl: 3 #ladder: accept_treat #speak]
  -> takeaway
+ {band >= 3} [Kalau bonus dah bercakap, saya tak berani membantah! Terima kasih, Arif, murah hati betul. Lain kali giliran saya pula, jangan bantah. #tone: warm #lvl: 4 #ladder: accept_treat #speak]
  -> takeaway

= takeaway
~ rel_arif += 1
Arif: Setuju! #vocab: setuju
Masa bangun, anda ingat mesej Ken.
-> tapau_check

= tapau_check
Ken minta tapau apa? #recall: tapau
* [Roti canai dua]
  Bukan itu. Semak nota anda. #explain: check_notes
  -> tapau_check
* [Teh tarik satu]
  Itu yang anda minum tadi. Semak nota anda. #explain: check_notes
  -> tapau_check
+ [Roti telur satu #correct]
  -> order

= order
Pesan di kaunter. Susun ikut urutan. #game: phrase_fit:tapau_order
Pelayan: Roti telur satu, bungkus. Okey, lima minit!
Anda terima belanja itu dengan terima kasih, dan janji lain kali giliran anda. Semua sama rata. #pattern: thanks #framework: thank_specific_impact
-> DONE
