// Hanashishou 話匠 — Social Life / Special guests / Miku, Jinx dan Azula: Makan malam keluarga (Malay version)

VAR band = 2
VAR rel_family = 0

=== f1_planning ===
Miku jemput anda tolong rancang makan malam keluarga pada hari Ahad, bersama Jinx dan Azula, dua beradik yang dia jaga. Mereka sayang satu sama lain, tapi jarang setuju. Teka: apa peranan terbaik anda? #predict: mediator #explain: about_family
* [Dengar semua orang, kemudian cadang satu rancangan yang ada sesuatu untuk setiap orang. #correct]
* [Pilih rancangan seorang saja.]
* [Tak masuk campur.]
-
Azula: Makan malam mula tepat pukul 6. Tiga hidangan. Pelan tempat duduk. Sudah tentu.
Jinx: Bosan! Barbeku atas bumbung. Dengan bunga api. Sudah tentu.
Miku: Dan saya nak kita semua nyanyi bersama lepas makan! Tapi semua nak benda lain... Boleh tolong kami? #vocab: tolong
-> mediate_loop

= mediate_loop
{stopping:
- Azula: Jadi? Rancangan siapa lebih baik? #loop: mediate #stretch
- Jinx: Pilih! Pilih aku! #loop: mediate #stretch
- Miku: Awak rasa kita patut buat apa? #loop: mediate #stretch
}
* [Rancangan Azula paling bagus. #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  Jinx: Eee. Sudah tentu. #explain: picking_sides
  -> mediate_loop
* [Rancangan Jinx! Bunga api! #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  Azula: Tak masuk akal. #explain: picking_sides
  -> mediate_loop
* [Saya tak tahu. Awak semua pilih. #tone: neutral #lvl: 1]
  Miku: Hmm... tapi kami tanya awak! #explain: picking_sides
  -> mediate_loop
+ {band == 1} [Makan malam pukul 6. Lepas itu pencuci mulut atas bumbung. Lepas itu nyanyi. #tone: warm #lvl: 1 #ladder: combine_plans #speak]
  -> agreed
+ {band <= 2} [Apa kata makan malam pukul 6, lepas itu pencuci mulut atas bumbung, dan nyanyi lepas itu? #tone: warm #lvl: 2 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed
+ {band >= 2} [Apa kata kita gabungkan semuanya? Makan malam yang teratur pukul 6, pencuci mulut atas bumbung dengan sedikit bunga api tangan, kemudian semua menyanyi. Setuju? #tone: warm #lvl: 3 #ladder: combine_plans #speak #vocab: gabungkan]
  ~ rel_family += 1
  -> agreed
+ {band >= 3} [Jadi, Azula mahu semuanya teratur, Jinx mahu sesuatu yang seronok, dan Miku mahu kita semua bersama. Bagaimana kalau kita makan malam dengan teratur pukul 6, naik ke bumbung untuk pencuci mulut dan bunga api tangan, kemudian tutup dengan nyanyian? Semua setuju? #tone: warm #lvl: 4 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed

= agreed
Azula: ...Boleh diterima.
Jinx: Bunga api tangan pun bunga api. Aku kira, okey.
Miku: Bagus! Makan malam pukul 6, bumbung pukul 7.30, nyanyi pukul 8.30! #note: dinner=pukul 6 #note: roof=7.30 #note: songs=8.30
Latih rancangan ini. Susun frasa ikut urutan yang betul. #game: phrase_fit:family_plan
Anda rumus apa yang setiap orang mahu, cadang satu rancangan untuk semua, dan semak. #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== f2_sunday ===
Ahad malam. Makan malam sedap, dan pelan tempat duduk Azula pun okey. Jinx tarik lengan baju anda. #vocab: bunga api tangan
-> roof_check

= roof_check
Jinx: Bila kita naik bumbung? Aku dah tunggu sepanjang hari! #recall: roof
* [7.00]
  Jinx: Pukul 7? Dah lepas pukul 7! #explain: check_notes
  -> roof_check
* [8.30]
  Jinx: Itu masa Miku nak nyanyi! #explain: check_notes
  -> roof_check
+ [7.30 #correct]
  Jinx: Lima minit lagi! Yesss!
  -> roof

= roof
Atas bumbung, Jinx dan Azula capai kotak bunga api tangan pada masa yang sama.
Jinx: Aku nyalakan. Aku pakar bunga api!
Azula: Kau akan bakar bangunan ini. Biar aku.
Miku pandang anda dan senyum. #explain: keep_the_peace
* {band <= 2} [Jinx dulu, lepas itu Azula. #tone: warm #lvl: 1 #ladder: take_turns #speak]
* {band <= 3} [Jinx, awak pasang yang pertama, dan Azula, awak pasang yang terakhir? #tone: warm #lvl: 2 #ladder: take_turns #speak]
  ~ rel_family += 1
* {band >= 3} [Apa kata bergilir-gilir? Jinx mulakan pertunjukan, dan Azula nyalakan yang terakhir, yang paling besar. #tone: warm #lvl: 3 #ladder: take_turns #speak #vocab: bergilir-gilir]
  ~ rel_family += 1
* {band == 4} [Bagaimana kalau kamu bergilir-gilir? Jinx membuka pertunjukan kerana dia pakar, dan Azula mendapat bahagian penutup, yang sebenarnya paling penting. #tone: warm #lvl: 4 #ladder: take_turns #speak #vocab: bergilir-gilir]
  ~ rel_family += 1
-
Jinx pasang yang pertama sambil sengih. Di akhir, Azula tak ambil pemetik api. Dia petik jari, api biru kecil keluar, dan bunga api terakhir terus nyala terang.
Jinx: Menunjuk-nunjuk!
Azula: Pakar.
{rel_family >= 2: Miku: Terima kasih sebab ada di sini. Beginilah rasa keluarga kami waktu paling bahagia. Sekarang, semua: masa untuk menyanyi!|Miku: Terima kasih sebab datang. Jom nyanyi!}
Anda cadang cara kongsi yang adil, jadi tiada siapa yang kalah. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
