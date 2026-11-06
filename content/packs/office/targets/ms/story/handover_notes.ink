// Hanashishou 話匠 — Office / Working with colleagues / The handover (Malay version)
// Cover for a colleague on leave: confirm the one priority, find out who to ask, then handle a client without promising what you don't know.

VAR band = 2
VAR rel_farah = 0

=== hn1_the_list ===
Hari ini hari terakhir Farah sebelum cuti dua minggu. Anda ganti dia untuk pelanggan dia. Dia bagi anda satu senarai yang panjang dan tak kemas. #vocab: ganti
Farah: Okey, yang paling penting: invois Tan & Co mesti dihantar sebelum hari Khamis. Yang lain boleh tunggu sampai saya balik. #note: invoice_due=Khamis
* {band <= 2} [Okey. Invois dulu. Sebelum hari Khamis. #tone: neutral #lvl: 1 #ladder: confirm_priority #speak]
* {band <= 3} [Okey, jadi invois itu paling penting. Mesti hantar sebelum hari Khamis, kan? #tone: warm #lvl: 2 #ladder: confirm_priority #speak]
* {band >= 3} [Faham, jadi invois Tan & Co itu keutamaan, dan perlu dihantar sebelum hari Khamis. Betul? #tone: warm #lvl: 3 #ladder: confirm_priority #speak #vocab: keutamaan]
* {band == 4} [Saya nak pastikan saya faham: invois Tan & Co menjadi keutamaan dan mesti dihantar sebelum hari Khamis, manakala yang lain boleh menunggu sehingga awak kembali? #tone: warm #lvl: 4 #ladder: confirm_priority #speak #vocab: keutamaan]
* [Okey. Apa lagi? #tone: blunt #lvl: 1]
  ~ rel_farah -= 1
  Farah: Erm... ada. Saya lebih lega kalau awak ulang tarikh itu. #explain: handover_questions
-
-> backup_loop

= backup_loop
{stopping:
- Farah: Ada soalan sebelum saya pergi? Saya tak boleh dihubungi masa cuti, jadi tanya sekarang. #loop: backup #stretch #explain: handover_questions
- Farah: Betul tiada apa-apa? Dua minggu itu lama. #loop: backup #stretch
}
* [Tak ada, okey saja. #tone: neutral #lvl: 1]
  Farah: Pasti? Kalau pelanggan tanya sesuatu yang tiada dalam senarai, macam mana?
  -> backup_loop
* [Saya telefon awak saja. #tone: neutral #lvl: 1]
  Farah: Saya mendaki di Sabah, tiada isyarat! Siapa lagi awak boleh tanya?
  -> backup_loop
+ {band == 1} [Kalau ada masalah, saya tanya siapa? #tone: warm #lvl: 1 #ladder: ask_backup #speak]
  -> answered
+ {band <= 2} [Kalau ada masalah dengan invois, saya boleh tanya siapa? #tone: warm #lvl: 2 #ladder: ask_backup #speak]
  -> answered
+ {band >= 2} [Kalau timbul masalah dengan invois semasa awak cuti, siapa yang patut saya rujuk? #tone: warm #lvl: 3 #ladder: ask_backup #speak #vocab: timbul]
  -> answered
+ {band >= 3} [Sekiranya timbul apa-apa masalah berkaitan invois semasa awak bercuti, siapakah orang yang paling sesuai untuk saya rujuk? #tone: warm #lvl: 4 #ladder: ask_backup #speak #vocab: timbul]
  -> answered

= answered
~ rel_farah += 1
Farah: Soalan yang bagus. Tanya Daniel di Kewangan. Dia kenal akaun Tan & Co. #note: backup=Daniel di Kewangan
Anda semak satu perkara paling penting dan tahu siapa yang anda boleh tanya. Sekarang Farah boleh cuti dengan tenang. #pattern: clarification #framework: summarise_and_check
-> DONE

=== hn2_the_call ===
Pagi Khamis. Telefon anda bunyi. Cik Wong dari Tan & Co.
Cik Wong: Hai! Farah kata invois sampai hari ini. Boleh tambah diskaun 10%? Dia sudah janji dengan kami. #explain: dont_promise_unknown
-> backup_check

= backup_check
Tiada diskaun dalam nota Farah. Anda patut semak dengan siapa? #recall: backup
* [Encik Lim, pengurus anda]
  Farah sebut nama orang lain. Semak nota anda. #explain: check_notes
  -> backup_check
* [Priya di Jualan]
  Bukan Priya. Semak nota anda. #explain: check_notes
  -> backup_check
+ [Daniel di Kewangan #correct]
  -> promise

= promise
* {band <= 2} [Saya tak tahu tentang ini. Saya tanya Daniel dan telefon cik balik. #tone: warm #lvl: 1 #ladder: promise_callback #speak]
* {band <= 3} [Saya tak pasti tentang diskaun itu. Saya semak dengan Daniel dan telefon cik balik hari ini. #tone: warm #lvl: 2 #ladder: promise_callback #speak]
* {band >= 3} [Maaf, tiada nota tentang diskaun. Biar saya semak dengan Daniel di Kewangan, dan saya akan hubungi semula sebelum pukul 3. #tone: warm #lvl: 3 #ladder: promise_callback #speak #vocab: hubungi semula]
* {band == 4} [Terima kasih kerana memaklumkan. Diskaun itu tiada dalam nota Farah, jadi izinkan saya menyemak dengan Daniel di Kewangan dan menghubungi cik semula sebelum pukul 3, sebelum invois dihantar. #tone: warm #lvl: 4 #ladder: promise_callback #speak]
* [Tak. Farah tak cakap apa-apa. #tone: blunt #lvl: 1]
  Cik Wong: Oh. Itu tak banyak membantu. #explain: dont_promise_unknown
-
Cik Wong: Okey, tolong telefon saya sebelum pukul 3. Terima kasih.
Hantar mesej pendek kepada Daniel. Bina ayat satu demi satu perkataan. #game: sentence_builder:handover_daniel_front
Anda tak janji perkara yang anda tak tahu. Anda sebut siapa yang anda akan tanya dan bila anda akan telefon balik. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
