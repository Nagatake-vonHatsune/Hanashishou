// Hanashishou 話匠 — Social Life / Special guests / Ucapan pengerusi (Malay version)

VAR band = 2
VAR rel_chair = 0

=== a1_rehearsal ===
Pengerusi syarikat akan beri ucapan di sebuah forum kepimpinan esok, dan dia minta anda tengok latihannya. Ucapan itu hebat, tapi dia cakap sangat laju dan tak pernah diam sekejap. Teka: apa maklum balas yang terbaik? #predict: feedback_style #explain: about_chair
* [Cakap apa yang bagus, kemudian cadang satu perubahan, dengan sebab. #correct]
* [Cakap ucapan itu sempurna, supaya dia tak kecewa.]
* [Sebut semua masalah.]
-
Pengerusi: Jadi? Cakap dengan tepat. Aku tak ada masa untuk pujian yang kabur. #vocab: tepat
* {band <= 2} [Ucapan itu bagus. Tolong cakap perlahan sikit. #tone: neutral #lvl: 1 #ladder: give_feedback #speak]
* {band <= 3} [Idea puan hebat. Tapi saya rasa puan cakap laju sikit. #tone: warm #lvl: 2 #ladder: give_feedback #speak]
  ~ rel_chair += 1
* {band >= 3} [Struktur ucapan puan sangat baik, dan pembukaannya kuat. Satu perkara: puan bercakap agak laju, jadi kalau lebih perlahan, orang lebih mudah mengikut. #tone: warm #lvl: 3 #ladder: give_feedback #speak #vocab: struktur]
  ~ rel_chair += 1
* {band == 4} [Hujah puan yang paling kuat pernah saya dengar, terutamanya pembukaannya. Jika boleh saya beri satu cadangan, perlahankan sedikit dan berhenti seketika selepas isi penting, supaya pendengar sempat menghadamnya. #tone: warm #lvl: 4 #ladder: give_feedback #speak #vocab: menghadam]
  ~ rel_chair += 1
* [Sempurna! #tone: neutral #lvl: 1]
  Pengerusi: Tiada apa yang sempurna. Kau cuma mengampu. Cuba lagi, betul-betul. #explain: empty_praise
  Anda fikir semula, dan cakap dia cakap terlalu laju.
-
-> pushback_loop

= pushback_loop
{stopping:
- Pengerusi: Perlahan? Laju menunjukkan keyakinan. Kenapa aku perlu perlahan? #loop: pushback #stretch
- Pengerusi: Hmm. Beri aku sebab yang boleh aku guna. #loop: pushback #stretch
}
* [Awak betul. Maaf. #tone: neutral #lvl: 1]
  Pengerusi: Jadi kau tak ada sebab langsung? Mengecewakan. #explain: hold_your_point
  -> pushback_loop
* [Sebab saya kata begitu. #tone: blunt #lvl: 1]
  ~ rel_chair -= 1
  Pengerusi: Itu bukan sebab. Fikir lagi. #explain: hold_your_point
  -> pushback_loop
+ {band == 1} [Orang perlu masa untuk faham. #tone: neutral #lvl: 1 #ladder: hold_point #speak]
  -> accepted
+ {band <= 2} [Saya faham. Tapi orang perlu masa untuk ikut idea puan. #tone: warm #lvl: 2 #ladder: hold_point #speak]
  ~ rel_chair += 1
  -> accepted
+ {band >= 2} [Laju memang nampak yakin. Tapi kalau orang terlepas isi terbaik puan, mereka tak boleh bersetuju dengannya. #tone: warm #lvl: 3 #ladder: hold_point #speak]
  ~ rel_chair += 1
  -> accepted
+ {band >= 3} [Saya faham maksud puan; keyakinan memang penting. Tetapi idea terkuat puan hanya sampai jika pendengar dapat mengikutinya, dan jeda yang tenang juga menampakkan keyakinan. #tone: warm #lvl: 4 #ladder: hold_point #speak #vocab: jeda]
  ~ rel_chair += 1
  -> accepted

= accepted
Pengerusi: ...Baiklah. Berhenti sekejap. Aku cuba. Esok pukul 10 pagi, di dewan utama. Kau mesti datang. #note: speech=10 pagi #note: hall=dewan utama
Latih cara beri maklum balas. Susun frasa ikut urutan yang betul. #game: phrase_fit:chair_feedback
Anda puji sesuatu yang khusus, cadang satu perubahan, beri sebab, dan pegang pendapat anda dengan sopan. #pattern: feedback #framework: praise_suggest_reason
-> DONE

=== a2_the_day ===
Pagi esoknya. Anda dalam tren.
-> time_check

= time_check
Ucapan pengerusi mula pukul berapa? #recall: speech
* [11 pagi]
  Anda semak nota. Lebih awal daripada itu. #explain: check_notes
  -> time_check
* [9 pagi]
  Anda semak nota. Lebih lewat daripada itu. #explain: check_notes
  -> time_check
+ [10 pagi #correct]
  Betul: pukul 10 pagi. Anda sampai lima minit awal.
  -> after_speech

= after_speech
Pengerusi mula cakap. Lepas isi utamanya, dia diam sekejap. Dewan jadi senyap, kemudian semua orang tepuk tangan. Selepas itu, dia cari anda.
Pengerusi: Aku berhenti sekejap. Dua kali. ...Berjaya. Jangan bangga sangat.
* {band <= 2} [Syabas, Puan Pengerusi. #tone: warm #lvl: 1 #ladder: praise_specific #speak]
* {band <= 3} [Ucapan yang hebat! Bila puan diam sekejap, memang bagus. #tone: warm #lvl: 2 #ladder: praise_specific #speak]
  ~ rel_chair += 1
* {band >= 3} [Sangat cemerlang. Jeda selepas isi utama puan sangat berkesan. #tone: warm #lvl: 3 #ladder: praise_specific #speak]
  ~ rel_chair += 1
* {band == 4} [Sungguh mengagumkan. Jeda selepas isi utama membuatkan mesejnya sampai; seluruh dewan bersama puan. #tone: warm #lvl: 4 #ladder: praise_specific #speak]
  ~ rel_chair += 1
-
{rel_chair >= 2: Pengerusi: ...Terima kasih. Sungguh. Nasihat kau berguna. Aku jarang cakap begini, jadi ingat.|Pengerusi: Hmm. Terima kasih.}
Anda puji satu perkara yang khusus, jadi dia tahu pujian itu ikhlas. #pattern: feedback #framework: praise_suggest_reason
-> DONE
