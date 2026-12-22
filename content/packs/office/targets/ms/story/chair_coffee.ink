// Hanashishou 話匠 — Office / Small talk / Coffee with the chairperson (Malay version, Core)
// Small talk with the chairperson at the coffee machine: let her go first, answer "What are you working on?" with one clear thing, then confirm her request.

VAR band = 2
VAR rel_chair = 0

=== ac1_the_pantry ===
Pukul 3 petang, di pantri pejabat. Anda yang seterusnya di mesin kopi. Kemudian anda nampak siapa di belakang anda: pengerusi syarikat sendiri. #vocab: pantri
* {band <= 2} [Silakan, puan dulu. #tone: warm #lvl: 1 #ladder: offer_turn #speak #vocab: silakan]
* {band <= 3} [Silakan dulu, Puan Pengerusi. #tone: warm #lvl: 2 #ladder: offer_turn #speak #vocab: silakan]
* {band >= 3} [Oh, silakan dulu, puan. Saya tak tergesa-gesa. #tone: warm #lvl: 3 #ladder: offer_turn #speak]
* {band == 4} [Silakan, Puan Pengerusi. Saya langsung tidak tergesa-gesa. #tone: warm #lvl: 4 #ladder: offer_turn #speak]
* [Saya dulu. #tone: blunt #lvl: 1]
  ~ rel_chair -= 1
  Pengerusi: ...Memang betul. #explain: let_them_go_first
-
Pengerusi: Terima kasih. Awak dalam pasukan produk, bukan?
-> project_loop

= project_loop
{stopping:
- Pengerusi: Jadi, awak buat kerja apa sekarang? #loop: project #stretch #explain: answer_with_one_thing
- Pengerusi: Hm. Dan kerja utama awak? #loop: project #stretch
}
* [Banyak benda. #tone: neutral #lvl: 1]
  Pengerusi: "Banyak benda" tidak beritahu saya apa-apa. Pilih satu. #explain: answer_with_one_thing
  -> project_loop
* [Kerja biasa saja. #tone: neutral #lvl: 1]
  Pengerusi: Tiada kerja yang "biasa saja".
  -> project_loop
+ {band == 1} [Aplikasi tempahan baru. Saya uji aplikasi itu. #tone: warm #lvl: 1 #ladder: say_project #speak]
  -> request
+ {band <= 2} [Saya uji aplikasi tempahan yang baru. Kami lancar bulan depan. #tone: warm #lvl: 2 #ladder: say_project #speak]
  -> request
+ {band >= 2} [Kebanyakannya aplikasi tempahan baru. Saya menjalankan ujian pengguna sebelum pelancaran bulan depan. Puan pula, minggu ini sibuk? #tone: warm #lvl: 3 #ladder: say_project #speak #vocab: pelancaran]
  -> request
+ {band >= 3} [Terutamanya aplikasi tempahan baru: saya sedang menjalankan ujian pengguna menjelang pelancaran bulan depan. Adakah minggu ini sibuk untuk puan? #tone: warm #lvl: 4 #ladder: say_project #speak #vocab: pelancaran]
  -> request

= request
~ rel_chair += 1
Pengerusi: Sibuk seperti biasa. Bulan depan... bagus. Hantar laporan satu muka surat kepada saya sebelum Jumaat. #note: update=laporan satu muka surat kepada saya sebelum Jumaat
Dia ambil kopi dan pergi. Anda jawab dengan satu perkara yang jelas, tambah butiran, dan tanya balik. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== ac2_the_corridor ===
Petang Khamis. Anda jumpa pengerusi di koridor.
Pengerusi: Ah. Laporan saya.
-> update_check

= update_check
Apa yang pengerusi minta? #recall: update
* [Laporan dua muka surat sebelum Isnin]
  Lebih pendek, dan lebih awal. Semak nota anda. #explain: check_notes
  -> update_check
* [Laporan satu muka surat sebelum Khamis]
  Hari ini sudah Khamis: bukan hari itu. Semak nota anda. #explain: check_notes
  -> update_check
+ [Laporan satu muka surat sebelum Jumaat #correct]
  -> confirm

= confirm
* {band <= 2} [Ya. Satu muka surat, sebelum Jumaat. #tone: warm #lvl: 1 #ladder: confirm_update #speak]
* {band <= 3} [Ya, saya hantar laporan satu muka surat sebelum Jumaat. #tone: warm #lvl: 2 #ladder: confirm_update #speak]
* {band >= 3} [Ya, semuanya mengikut jadual; puan akan terima laporan satu muka surat itu pagi Jumaat. #tone: warm #lvl: 3 #ladder: confirm_update #speak #vocab: mengikut jadual]
* {band == 4} [Semuanya berjalan mengikut jadual; laporan satu muka surat itu akan berada dalam peti masuk puan awal pagi Jumaat. #tone: warm #lvl: 4 #ladder: confirm_update #speak #vocab: mengikut jadual]
* [Ya, ya. #tone: blunt #lvl: 1]
  Pengerusi: Dua kali "ya" bunyinya macam "tidak".
-
Pengerusi: Bagus. Saya baca dalam kereta api.
Balas kepada dia nanti. Bina ayat satu demi satu perkataan. #game: sentence_builder:chair_reply_front
Sekarang tulis laporan itu. Susun ikut urutan. #game: phrase_fit:chair_update_email
Anda ulang permintaan itu: apa, berapa panjang, dan bila. #pattern: clarification #framework: summarise_and_check
-> DONE
