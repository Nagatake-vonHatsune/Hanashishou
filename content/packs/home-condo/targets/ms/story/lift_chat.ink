// Hanashishou 話匠 — Home and Condo / Lift chat (Malay version)
// Small talk with a neighbour you've met before, a circular diversion, then the real question: your missing parcel.

VAR band = 2
VAR rel_hassan = 0
VAR mem_neighbour = ""

=== lc1_in_the_lift ===
Sabtu petang. Aplikasi penghantaran kata "Sudah dihantar", dengan gambar sebuah pintu. Tapi itu bukan pintu anda. Pintu dalam gambar itu tulis 12-3C. #note: door=12-3C
Anda masuk lif. Jiran anda sudah ada di dalam.
{mem_neighbour != "":
  Encik Hassan: Ah, jumpa lagi! Dah biasa tinggal sini? Dah faham pasal kitar semula? #explain: callback_small_talk
- else:
  Encik Hassan: Helo! Saya Hassan, unit 12-3C. Awak orang baru di tingkat kita, kan? Dah biasa tinggal sini? #explain: callback_small_talk
}
* {band <= 2} [Ya, terima kasih. Tempat ini bagus. #tone: neutral #lvl: 1 #ladder: settling_in #speak]
* {band <= 3} [Ya, terima kasih! Semua orang di sini baik sangat. #tone: warm #lvl: 2 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* {band >= 3} [Sedikit demi sedikit, terima kasih! Di sini jauh lebih senyap berbanding rumah lama saya. #tone: warm #lvl: 3 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* {band == 4} [Perlahan-lahan, terima kasih. Suasananya jauh lebih tenang berbanding kediaman saya dahulu, dan saya sangat menghargainya. #tone: warm #lvl: 4 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* [Ya. #tone: blunt #lvl: 1]
  Encik Hassan: Ah... baguslah. #explain: one_word_answers
-
-> drift

= drift
{stopping:
- Encik Hassan: Awak dengar tak? Pengurusan nak cat semula seluruh bangunan. Warna merah jambu! Bayangkan! #loop: steer #stretch #explain: diversions
- Encik Hassan: Lepas itu, parti durian di Tingkat 5 minggu lepas! Baunya sampai ke tempat letak kereta. #loop: steer #stretch
- Encik Hassan: Lampu tempat letak kereta padam lagi. Kali ketiga bulan ini! #loop: steer #stretch
- Encik Hassan: ...saya cakap pasal apa tadi? Ah ya, cat merah jambu. #loop: steer #stretch
}
* [Haha, betul ke? #tone: neutral #lvl: 1]
  Lif lalu Tingkat 8. Anda belum tanya pasal bungkusan itu. #explain: steer_back_politely
  -> drift
* [Alamak. #tone: neutral #lvl: 1]
  Lif lalu Tingkat 6. Encik Hassan baru mula cerita. #explain: steer_back_politely
  -> drift
* [Saya tak kisah pasal cat itu. #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Encik Hassan: Oh. Okey. #explain: steer_back_politely
  -> drift
+ {band == 1} [Haha! Encik, ada bungkusan sampai ke pintu encik? #tone: warm #lvl: 1 #ladder: steer_back #speak]
  -> asked
+ {band <= 2} [Merah jambu, wah! Oh ya, ada bungkusan saya sampai ke rumah encik tak? Silap hantar. #tone: warm #lvl: 2 #ladder: steer_back #speak #vocab: oh ya]
  -> asked
+ {band >= 2} [Merah jambu memang luar biasa! Bercakap pasal penghantaran, saya rasa bungkusan saya tersalah hantar ke pintu encik. Encik ada nampak? #tone: warm #lvl: 3 #ladder: steer_back #speak]
  -> asked
+ {band >= 3} [Saya pun teringin melihatnya! Sebenarnya, itu mengingatkan saya: bungkusan saya mungkin diletakkan di hadapan pintu encik secara tidak sengaja. Encik ada terjumpa sebuah kotak coklat kecil? #tone: warm #lvl: 4 #ladder: steer_back #speak]
  -> asked

= asked
~ rel_hassan += 1
Encik Hassan: Kotak? Ada! Pagi tadi ada di depan pintu saya. Saya simpan dalam rumah supaya orang tak ambil. Jom, ada di rumah saya.
Anda ketawa sama, guna jambatan ("oh ya") dan tanya soalan sebenar anda. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== lc2_the_parcel ===
Anda ikut Encik Hassan di koridor.
-> door_check

= door_check
Pintu mana yang ada dalam gambar penghantaran? #recall: door
* [12-3A]
  Itu dua pintu dari situ. Semak nota anda. #explain: check_notes
  -> door_check
* [12-3B]
  Itu pintu anda sendiri. Semak nota anda. #explain: check_notes
  -> door_check
+ [12-3C #correct]
  12-3C: pintu Encik Hassan. Misteri selesai.
  -> thanks

= thanks
Encik Hassan bagi kotak itu. Bina ucapan terima kasih anda perkataan demi perkataan. #game: sentence_builder:parcel_thanks_front
* {band <= 2} [Terima kasih banyak! Encik baik sangat. #tone: warm #lvl: 1 #ladder: thank_neighbour #speak]
* {band <= 3} [Terima kasih sebab simpan bungkusan saya! Nanti saya bawa kopi untuk encik, ya? #tone: warm #lvl: 2 #ladder: thank_neighbour #speak]
* {band >= 3} [Terima kasih banyak kerana menyimpannya; kalau tidak, mungkin ada orang yang mengambilnya. Nanti saya hantar kuih untuk encik. #tone: warm #lvl: 3 #ladder: thank_neighbour #speak #vocab: menyimpan]
* {band == 4} [Saya sangat menghargai kesudian encik menjaganya; bungkusan itu mungkin hilang jika tidak. Izinkan saya menghantar sedikit kuih nanti sebagai tanda terima kasih. #tone: warm #lvl: 4 #ladder: thank_neighbour #speak #vocab: kesudian]
* [Okey, terima kasih. #tone: neutral #lvl: 1]
  Encik Hassan: Okey... sama-sama.
-
{rel_hassan >= 2: Encik Hassan: Sama-sama! Kalau mereka cat merah jambu, awak ikut saya ke mesyuarat, ya.|Encik Hassan: Sama-sama.}
Anda ucap terima kasih untuk sesuatu yang khusus dan tawarkan sesuatu sebagai balasan. #pattern: thanks #framework: thank_specific_impact
-> DONE
