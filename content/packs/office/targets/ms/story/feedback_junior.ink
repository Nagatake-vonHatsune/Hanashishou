// Hanashishou 話匠 — Office / Working with colleagues / Feedback on the slides (Malay version)

VAR band = 2
VAR rel_farah = 0
VAR mem_farah_from = ""

=== fb1_the_slides ===
Farah, pekerja baharu, sudah siapkan slaid pertamanya untuk mesyuarat dengan pelanggan. Dia minta anda tengok. Datanya bagus, tapi ada 14 slaid, dan setiap satu penuh dengan teks. #vocab: slaid
{mem_farah_from != "":
Farah: Awak banyak tolong saya pada hari pertama. Boleh tengok slaid saya juga?
- else:
Farah: Hai! Boleh tengok slaid saya sebelum saya hantar?
}
* {band <= 2} [Boleh! Datanya sangat bagus. Tapi teks banyak sangat. #tone: warm #lvl: 1 #ladder: give_feedback #speak]
* {band <= 3} [Boleh! Data awak memang bagus. Mungkin kurangkan teks pada setiap slaid? #tone: warm #lvl: 2 #ladder: give_feedback #speak]
* {band >= 3} [Tentu. Datanya sangat kukuh. Saya cadangkan awak ringkaskan teks, supaya pelanggan fokus pada nombor awak. #tone: warm #lvl: 3 #ladder: give_feedback #speak #vocab: ringkaskan]
* {band == 4} [Dengan senang hati. Analisisnya memang mantap; cuma ringkaskan teks supaya nombor-nombor itu yang bercakap. #tone: warm #lvl: 4 #ladder: give_feedback #speak #vocab: ringkaskan]
* [Teks banyak sangat. #tone: blunt #lvl: 1]
  ~ rel_farah -= 1
  Farah: Oh. Maaf. #explain: feedback_sandwich
-
-> confidence_loop

= confidence_loop
{stopping:
- Farah: Oh... teruk ke? Saya patut buat semula? #loop: confidence #stretch #explain: feedback_sandwich
- Farah: Saya tahu ia belum cukup bagus. #loop: confidence #stretch
}
* [Ya, buat semula. #tone: neutral #lvl: 1]
  Farah nampak risau. Tak perlu buat semula. Tenangkan dia. #explain: feedback_sandwich
  -> confidence_loop
* [Hmm, mungkin. #tone: neutral #lvl: 1]
  "Mungkin" buat ia bunyi lebih teruk. Cakap dengan jelas: ia perubahan kecil. #explain: feedback_sandwich
  -> confidence_loop
+ {band == 1} [Tak, ia bagus! Cuma letak satu idea pada setiap slaid. #tone: warm #lvl: 1 #ladder: reassure_junior #speak]
  -> reassured
+ {band <= 2} [Tak, langsung tak! Ia bagus. Cuma letak satu idea utama pada setiap slaid. #tone: warm #lvl: 2 #ladder: reassure_junior #speak]
  -> reassured
+ {band >= 2} [Langsung tidak, bahagian yang susah sudah siap! Cuma satu ubah suai: satu perkara utama setiap slaid, dan butiran dalam nota. #tone: warm #lvl: 3 #ladder: reassure_junior #speak]
  -> reassured
+ {band >= 3} [Sama sekali tidak; bahagian yang sukar sudah selesai. Cuma satu ubah suai: satu mesej utama bagi setiap slaid, dengan butiran dalam nota penyampai. Dua puluh minit sahaja. #tone: warm #lvl: 4 #ladder: reassure_junior #speak]
  -> reassured

= reassured
~ rel_farah += 1
Farah: Okey! Itu saya boleh buat. Mesyuarat dengan pelanggan hari Khamis pukul 10. #note: meeting=Khamis pukul 10
Anda puji sesuatu yang benar, cadangkan satu perubahan, dan beri sebabnya. #pattern: feedback #framework: praise_suggest_reason
-> DONE

=== fb2_the_new_version ===
Sejam kemudian, Farah hantar slaid baharu: 8 slaid, tajuk yang jelas, nombor yang besar.
-> meeting_check

= meeting_check
Farah: Sempat tak tunjuk kepada Encik Lim sebelum mesyuarat pelanggan? Bila ya? #recall: meeting
* [Selasa pukul 10]
  Itu sudah lepas! Semak nota anda. #explain: check_notes
  -> meeting_check
* [Khamis pukul 2]
  Harinya betul, masanya salah. Semak nota anda. #explain: check_notes
  -> meeting_check
+ [Khamis pukul 10 #correct]
  Khamis pukul 10: banyak masa lagi.
  -> praise

= praise
* {band <= 2} [Ini lebih bagus! Nombornya jelas sekarang. #tone: warm #lvl: 1 #ladder: praise_result #speak]
* {band <= 3} [Ini jauh lebih bagus! Nombornya betul-betul jelas sekarang. #tone: warm #lvl: 2 #ladder: praise_result #speak]
* {band >= 3} [Ini peningkatan yang besar. Nombornya menonjol, dan tajuknya sendiri sudah bercerita. #tone: warm #lvl: 3 #ladder: praise_result #speak #vocab: menonjol]
* {band == 4} [Peningkatan yang sangat ketara; nombornya jelas menonjol, dan jalan ceritanya boleh difahami melalui tajuk sahaja. #tone: warm #lvl: 4 #ladder: praise_result #speak]
-
Farah: Terima kasih! Saya gementar sangat tadi.
Galakkan dia tunjuk kepada Encik Lim. Bina ayat satu demi satu perkataan. #game: sentence_builder:show_lim_front
Anda puji apa yang sudah baik, jadi dia tahu apa yang perlu dia teruskan. #pattern: feedback #framework: praise_suggest_reason
-> DONE
