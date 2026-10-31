// Hanashishou 話匠 — Office / Meetings / Too early to launch (Malay version)

VAR band = 2
VAR rel_lim = 0

=== m1_the_proposal ===
Mesyuarat pasukan hari Isnin. Encik Lim nak lancar aplikasi baharu dua minggu lebih awal, pada 1 Mac, sebab pengerusi syarikat, Azula, nak umumkan pada hari ulang tahun syarikat. Anda tahu ujian baru separuh siap. Teka: apa cara terbaik untuk tak setuju? #predict: disagree_style #vocab: lancar
* [Setuju dengan matlamat, cakap kebimbangan, dan beri pilihan lain. #correct]
* [Diam, kemudian komplen nanti.]
* [Cakap "Itu mustahil."]
-
Encik Lim: Jadi, saya nak awalkan pelancaran ke 1 Mac. Ada apa-apa kebimbangan? #vocab: awalkan
* {band <= 2} [Saya rasa terlalu awal. Ujian belum siap. #tone: neutral #lvl: 1 #ladder: raise_concern #speak]
* {band <= 3} [Saya faham, tapi saya rasa 1 Mac terlalu awal. Ujian belum siap lagi. #tone: warm #lvl: 2 #ladder: raise_concern #speak]
  ~ rel_lim += 1
* {band >= 3} [Saya faham kenapa itu membantu, tetapi saya agak risau tentang ujian. Kita baru separuh jalan. #tone: warm #lvl: 3 #ladder: raise_concern #speak #vocab: separuh jalan]
  ~ rel_lim += 1
* {band == 4} [Saya setuju pelancaran awal akan membantu jualan. Kebimbangan saya ialah ujian: kita baru separuh jalan, dan pepijat semasa pelancaran mungkin menelan kos yang lebih tinggi. #tone: warm #lvl: 4 #ladder: raise_concern #speak #vocab: kebimbangan]
  ~ rel_lim += 1
* [Itu mustahil. #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  Encik Lim: Mustahil? Hmm. Kenapa? #explain: too_direct_meeting
-
-> plan_loop

= plan_loop
{stopping:
- Encik Lim: Okey. Jadi apa cadangan awak? #loop: plan #stretch
- Encik Lim: Saya masih perlu lancar awal untuk pasukan jualan. Ada idea? #loop: plan #stretch
- Encik Lim: Beri saya sesuatu yang kita boleh buat. #loop: plan #stretch
}
* [Kita tunggu saja. #tone: neutral #lvl: 1]
  Encik Lim: Tunggu sampai bila? Jualan perlukan sesuatu pada bulan Mac. #explain: vague_meeting
  -> plan_loop
* [Apa-apa pun boleh. #tone: neutral #lvl: 1]
  Encik Lim: Habis, kenapa awak cakap ada kebimbangan? #explain: vague_meeting
  -> plan_loop
+ {band == 1} [Staf guna dulu pada 1 Mac. Pelanggan pada 15 Mac. #tone: neutral #lvl: 1 #ladder: propose_plan #speak]
  -> agreed
+ {band <= 2} [Boleh staf guna dulu, pada 1 Mac? Kemudian pelanggan pada 15 Mac, lepas ujian siap. #tone: warm #lvl: 2 #ladder: propose_plan #speak]
  ~ rel_lim += 1
  -> agreed
+ {band >= 2} [Apa kata kita buat pelancaran awal untuk kakitangan pada 1 Mac, dan pelancaran awam pada 15 Mac? #tone: warm #lvl: 3 #ladder: propose_plan #speak #vocab: pelancaran awal]
  ~ rel_lim += 1
  -> agreed
+ {band >= 3} [Satu pilihan ialah pelancaran awal untuk kakitangan pada 1 Mac, supaya kita mendapat maklum balas awal, kemudian pelancaran awam pada 15 Mac selepas ujian selesai. #tone: warm #lvl: 4 #ladder: propose_plan #speak #vocab: pelancaran awal]
  ~ rel_lim += 1
  -> agreed

= agreed
Encik Lim: Idea yang bagus. Pelancaran kakitangan 1 Mac, pelancaran awam 15 Mac. Priya, tolong beritahu bahagian pemasaran. #note: staff=1 Mac #note: public=15 Mac
Latih cara tak setuju dengan sopan. Susun frasa ikut urutan yang betul. #game: phrase_fit:meeting_proposal
Anda setuju dengan matlamat, cakap kebimbangan, dan cadang cara lain. #pattern: negotiation #framework: acknowledge_reason_alternative
-> DONE

=== m2_summary ===
Lepas mesyuarat, Priya hantar mesej kepada anda.
Priya: Maaf, saya keluar awal tadi. Apa keputusannya?
-> date_check

= date_check
Mula-mula, anda semak: pelancaran awam bila? #recall: public
* [1 Mac]
  Anda semak nota. 1 Mac untuk kakitangan. #explain: check_notes
  -> date_check
* [5 Mac]
  Anda semak nota. Itu salah. #explain: check_notes
  -> date_check
+ [15 Mac #correct]
  Betul: pelancaran awam pada 15 Mac.
  -> reply

= reply
* {band <= 2} [Staf 1 Mac. Awam 15 Mac. #tone: neutral #lvl: 1 #ladder: summarise_actions #speak]
* {band <= 3} [Keputusannya: staf pada 1 Mac, orang awam pada 15 Mac. #tone: warm #lvl: 2 #ladder: summarise_actions #speak]
* {band >= 3} [Ringkasnya: pelancaran awal untuk kakitangan pada 1 Mac, pelancaran awam pada 15 Mac. Encik Lim minta awak maklumkan bahagian pemasaran. #tone: warm #lvl: 3 #ladder: summarise_actions #speak]
* {band == 4} [Keputusan mesyuarat: pelancaran awal untuk kakitangan pada 1 Mac, dan pelancaran awam pada 15 Mac selepas ujian selesai. Tindakan untuk awak ialah memaklumkan bahagian pemasaran. #tone: warm #lvl: 4 #ladder: summarise_actions #speak #vocab: tindakan]
-
Priya: Bagus, terima kasih! Saya beritahu pemasaran sekarang.
Sebelum pergi, semak beberapa perkataan mesyuarat. #game: vocab_quiz:meeting_words
Anda beri ringkasan yang pendek dan jelas, dengan tarikh dan siapa buat apa. #pattern: clarification #framework: summarise_and_check
-> DONE
