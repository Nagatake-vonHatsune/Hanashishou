// Hanashishou 話匠 — Home and Condo / Moving out (Malay version)

VAR band = 2
VAR rel_ong = 0

=== mo1_the_inspection ===
Hari pindah. Tuan rumah anda, Puan Ong, periksa unit yang kosong sebelum pulangkan deposit RM2,400 anda. Pada hari masuk dulu, anda ambil gambar setiap bilik. #note: deposit=RM2,400 #vocab: deposit
Puan Ong: Hmm. Kesan-kesan di dinding ini. Saya terpaksa tolak RM800 untuk cat semula. #explain: deposit_deductions
* {band <= 2} [Maaf, tapi kesan itu sudah ada dulu. #tone: warm #lvl: 1 #ladder: dispute_marks #speak]
* {band <= 3} [Maaf, Puan Ong, tapi kesan itu sudah ada masa saya masuk. #tone: warm #lvl: 2 #ladder: dispute_marks #speak #vocab: kesan]
* {band >= 3} [Saya faham, tapi saya agak pasti kesan itu sudah ada semasa saya mula menyewa. #tone: warm #lvl: 3 #ladder: dispute_marks #speak]
* {band == 4} [Saya faham kenapa puan berfikir begitu, tetapi kesan itu sebenarnya sudah ada semasa saya berpindah masuk. Saya rasa saya boleh tunjukkan. #tone: warm #lvl: 4 #ladder: dispute_marks #speak]
* [Itu tak adil! #tone: blunt #lvl: 1]
  ~ rel_ong -= 1
  Puan Ong: Tak adil? Ini dinding saya. #explain: deposit_deductions
-
-> proof_loop

= proof_loop
{stopping:
- Puan Ong: Betul ke? Saya tak ingat ada kesan. #loop: proof #stretch
- Puan Ong: Hmm. Saya perlu tengok bukti. #loop: proof #stretch
}
* [Betul. Percayalah. #tone: neutral #lvl: 1]
  Puan Ong: Percaya? Saya perlu tengok sesuatu. #explain: deposit_deductions
  -> proof_loop
* [Okey, tolak saja. #tone: neutral #lvl: 1]
  Tunggu: anda ada gambar. Jangan lepaskan RM800 begitu saja. #explain: deposit_deductions
  -> proof_loop
+ {band == 1} [Saya ada gambar dari hari pertama. Tengok, kesan ini ada. #tone: warm #lvl: 1 #ladder: show_photos #speak]
  -> agreed
+ {band <= 2} [Saya ambil gambar pada hari pertama. Ini, puan boleh nampak kesan itu sudah ada. #tone: warm #lvl: 2 #ladder: show_photos #speak]
  -> agreed
+ {band >= 2} [Saya ambil gambar pada hari masuk. Ini, kesan yang sama, dan tarikhnya tertera pada gambar. #tone: warm #lvl: 3 #ladder: show_photos #speak]
  -> agreed
+ {band >= 3} [Sebenarnya saya mengambil gambar pada hari berpindah masuk. Ini kesan yang sama, lengkap dengan tarikh. Jadi saya harap saya tidak perlu membayar untuk itu. #tone: warm #lvl: 4 #ladder: show_photos #speak]
  -> agreed

= agreed
~ rel_ong += 1
Puan Ong: Oh. Betul, dinding yang sama. Okey, tiada caj cat. RM150 untuk cuci saja.
Anda tak setuju dengan sopan, kemudian biar bukti yang cakap. #pattern: negotiation #framework: problem_proof_request
-> DONE

=== mo2_the_refund ===
Puan Ong: Jadi saya akan pindahkan baki kepada awak dalam 14 hari. #note: refund=dalam 14 hari #vocab: baki
-> refund_check

= refund_check
Semak cepat: berapa deposit anda? #recall: deposit
* [RM2,000]
  Lebih sikit daripada itu. Semak nota anda. #explain: check_notes
  -> refund_check
* [RM4,200]
  Nombornya tercampur. Semak nota anda. #explain: check_notes
  -> refund_check
+ [RM2,400 #correct]
  RM2,400 tolak RM150 untuk cuci: anda patut dapat RM2,250.
  -> confirm

= confirm
Rumuskan perjanjian ini supaya tiada salah faham nanti. Susun ikut urutan. #game: phrase_fit:refund_confirm
* {band <= 2} [Terima kasih, Puan Ong. Boleh hantar dalam mesej? #tone: warm #lvl: 1 #ladder: confirm_refund #speak]
* {band <= 3} [Terima kasih, Puan Ong. Boleh hantar itu dalam mesej, supaya kita berdua ada rekod? #tone: warm #lvl: 2 #ladder: confirm_refund #speak]
* {band >= 3} [Terima kasih, Puan Ong. Boleh puan sahkan dalam mesej, supaya kita berdua ada rekod bertulis? #tone: warm #lvl: 3 #ladder: confirm_refund #speak]
* {band == 4} [Terima kasih, Puan Ong. Bolehkah puan mengesahkannya melalui mesej, supaya kita berdua mempunyai rekod bertulis? #tone: warm #lvl: 4 #ladder: confirm_refund #speak]
-
Puan Ong: Boleh. Semoga selesa di rumah baharu!
Anda rumuskan jumlah dan tarikh, kemudian minta dia tulis dalam mesej. #pattern: negotiation #framework: summarise_and_check
-> DONE
