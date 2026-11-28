// Hanashishou 話匠 — Office / Working with colleagues / The leave request (Malay version)

VAR band = 2
VAR rel_lim = 0

=== al1_the_request ===
Sepupu anda akan kahwin di Melbourne. Anda mahu ambil cuti tahunan dari 14 hingga 18 hari bulan bulan depan. Tapi bulan depan ialah bulan paling sibuk untuk pasukan anda: pelancaran produk besar pada 10 hari bulan. #note: launch=10 hari bulan #vocab: cuti tahunan
Encik Lim: Ya? Awak nak bercakap dengan saya?
* {band <= 2} [Ya. Boleh saya cuti dari 14 hingga 18 hari bulan bulan depan? #tone: neutral #lvl: 1 #ladder: ask_leave #speak]
* {band <= 3} [Ya, Encik Lim. Saya nak ambil cuti dari 14 hingga 18 hari bulan bulan depan, untuk majlis kahwin sepupu saya. #tone: warm #lvl: 2 #ladder: ask_leave #speak]
* {band >= 3} [Ya, terima kasih. Saya hendak bertanya tentang cuti dari 14 hingga 18 hari bulan bulan depan. Sepupu saya akan berkahwin di Melbourne. #tone: warm #lvl: 3 #ladder: ask_leave #speak]
* {band == 4} [Terima kasih kerana meluangkan masa. Saya berharap dapat mengambil cuti tahunan dari 14 hingga 18 hari bulan bulan depan; sepupu saya akan berkahwin di Melbourne. #tone: warm #lvl: 4 #ladder: ask_leave #speak]
* [Saya cuti bulan depan. #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  Encik Lim: Awak... beritahu saya, atau minta izin? #explain: ask_dont_announce
-
-> busy_loop

= busy_loop
{stopping:
- Encik Lim: Hmm. Bulan depan sangat sibuk. Pelancaran itu, ingat? #loop: busy #stretch #explain: ask_dont_announce
- Encik Lim: Saya risau tentang minggu pelancaran. #loop: busy #stretch
}
* [Okey, tak apalah. #tone: neutral #lvl: 1]
  Ini majlis kahwin sepupu anda. Jangan putus asa lagi: tunjuk siapa akan buat kerja anda. #explain: ask_dont_announce
  -> busy_loop
* [Tapi saya dah beli tiket. #tone: neutral #lvl: 1]
  Encik Lim: Dah beli? Sebelum tanya? #explain: ask_dont_announce
  -> busy_loop
+ {band == 1} [Saya tahu. Pelancaran 10 hari bulan. Saya pergi lepas itu. Daniel boleh tolong. #tone: warm #lvl: 1 #ladder: propose_cover #speak]
  -> approved
+ {band <= 2} [Saya tahu. Tapi pelancaran 10 hari bulan, dan saya pergi lepas itu. Daniel boleh ganti kerja saya. #tone: warm #lvl: 2 #ladder: propose_cover #speak]
  -> approved
+ {band >= 2} [Saya faham. Pelancaran pada 10 hari bulan, jadi cuti saya jauh selepas itu. Saya akan serah tugas kepada Daniel sebelum pergi. #tone: warm #lvl: 3 #ladder: propose_cover #speak #vocab: serah tugas]
  -> approved
+ {band >= 3} [Itu wajar. Tarikh cuti saya selepas pelancaran pada 10 hari bulan, jadi waktu paling genting sudah berlalu. Saya akan pastikan Daniel menerima serahan tugas yang lengkap sebelum saya pergi. #tone: warm #lvl: 4 #ladder: propose_cover #speak]
  -> approved

= approved
~ rel_lim += 1
Encik Lim: Okey, lepas pelancaran boleh. Masukkan dalam sistem, dan salinkan saya dalam e-mel serahan tugas.
Anda cadangkan tarikh, beri sebab, dan tunjuk siapa akan buat kerja itu. #pattern: request #framework: propose_reason_confirm
-> DONE

=== al2_the_system ===
Anda buka sistem cuti. Daniel datang ke meja anda.
Daniel: Encik Lim kata awak cuti bulan depan. Sebelum atau lepas pelancaran? Pelancaran bila, ya?
-> launch_check

= launch_check
Bila pelancaran itu? #recall: launch
* [14 hari bulan]
  Itu hari cuti anda mula. Semak nota anda. #explain: check_notes
  -> launch_check
* [18 hari bulan]
  Itu hari cuti anda habis. Semak nota anda. #explain: check_notes
  -> launch_check
+ [10 hari bulan #correct]
  Daniel: 10 hari bulan. Jadi awak ada masa itu. Bagus.
  -> confirm

= confirm
Tulis nota cuti dalam sistem. Susun ikut urutan. #game: phrase_fit:leave_note
* {band <= 2} [Terima kasih, Daniel. Saya beri nota saya sebelum pergi. #tone: warm #lvl: 1 #ladder: thank_daniel #speak]
* {band <= 3} [Terima kasih, Daniel. Saya hantar semua nota saya sebelum pergi. #tone: warm #lvl: 2 #ladder: thank_daniel #speak]
* {band >= 3} [Terima kasih, Daniel. Saya akan terangkan semuanya minggu sebelumnya, supaya tiada yang tercicir. #tone: warm #lvl: 3 #ladder: thank_daniel #speak #vocab: tercicir]
* {band == 4} [Terima kasih, Daniel; saya terhutang budi. Saya akan menerangkan semuanya pada minggu sebelumnya supaya tiada perkara yang tercicir. #tone: warm #lvl: 4 #ladder: thank_daniel #speak #vocab: tercicir]
-
Daniel: Tak ada masalah. Seronok-seronok di Melbourne!
Anda sahkan tarikh, beri rancangan serahan tugas, dan ucap terima kasih kepada rakan sekerja. #pattern: request #framework: summarise_propose_check
-> DONE
