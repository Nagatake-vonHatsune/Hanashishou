// Hanashishou 話匠 — Social Life / Special guests / Mira, Jess dan Puan Tan: Makan malam keluarga (Malay version)

VAR band = 2
VAR rel_family = 0

=== f1_planning ===
Mira, yang uruskan acara pasukan anda, minta anda tolong rancang makan malam pasukan pada hari Ahad, bersama Jess dari IT dan pengurus anda, Puan Tan. Mereka rapat, tapi jarang setuju. Teka: apa peranan terbaik anda? #predict: mediator #explain: about_family
* [Dengar semua orang, kemudian cadang satu rancangan yang ada sesuatu untuk setiap orang. #correct]
* [Pilih rancangan seorang saja.]
* [Tak masuk campur.]
-
Puan Tan: Makan malam mula tepat pukul 6. Tiga hidangan. Pelan tempat duduk. Sudah tentu.
Jess: Bosan! Barbeku atas bumbung. Dengan bunga api. Sudah tentu.
Mira: Dan saya nak kita semua nyanyi bersama lepas makan! Tapi semua nak benda lain... Boleh tolong kami? #vocab: tolong
-> mediate_loop

= mediate_loop
{stopping:
- Puan Tan: Jadi? Rancangan siapa lebih baik? #loop: mediate #stretch
- Jess: Pilih! Pilih aku! #loop: mediate #stretch
- Mira: Awak rasa kita patut buat apa? #loop: mediate #stretch
}
* [Rancangan Puan Tan paling bagus. #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  Jess: Eee. Sudah tentu. #explain: picking_sides
  -> mediate_loop
* [Rancangan Jess! Bunga api! #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  Puan Tan: Tak masuk akal. #explain: picking_sides
  -> mediate_loop
* [Saya tak tahu. Awak semua pilih. #tone: neutral #lvl: 1]
  Mira: Hmm... tapi kami tanya awak! #explain: picking_sides
  -> mediate_loop
+ {band == 1} [Makan malam pukul 6. Lepas itu pencuci mulut atas bumbung. Lepas itu nyanyi. #tone: warm #lvl: 1 #ladder: combine_plans #speak]
  -> agreed
+ {band <= 2} [Apa kata makan malam pukul 6, lepas itu pencuci mulut atas bumbung, dan nyanyi lepas itu? #tone: warm #lvl: 2 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed
+ {band >= 2} [Apa kata kita gabungkan semuanya? Makan malam yang teratur pukul 6, pencuci mulut atas bumbung dengan sedikit bunga api tangan, kemudian semua menyanyi. Setuju? #tone: warm #lvl: 3 #ladder: combine_plans #speak #vocab: gabungkan]
  ~ rel_family += 1
  -> agreed
+ {band >= 3} [Jadi, Puan Tan mahu semuanya teratur, Jess mahu sesuatu yang seronok, dan Mira mahu kita semua bersama. Bagaimana kalau kita makan malam dengan teratur pukul 6, naik ke bumbung untuk pencuci mulut dan bunga api tangan, kemudian tutup dengan nyanyian? Semua setuju? #tone: warm #lvl: 4 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed

= agreed
Puan Tan: ...Boleh diterima.
Jess: Bunga api tangan pun bunga api. Aku kira, okey.
Mira: Bagus! Makan malam pukul 6, bumbung pukul 7.30, nyanyi pukul 8.30! #note: dinner=pukul 6 #note: roof=7.30 #note: songs=8.30
Latih rancangan ini. Susun frasa ikut urutan yang betul. #game: phrase_fit:family_plan
Anda rumus apa yang setiap orang mahu, cadang satu rancangan untuk semua, dan semak. #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== f2_sunday ===
Ahad malam. Makan malam sedap, dan pelan tempat duduk Puan Tan pun okey. Jess tarik lengan baju anda. #vocab: bunga api tangan
-> roof_check

= roof_check
Jess: Bila kita naik bumbung? Aku dah tunggu sepanjang hari! #recall: roof
* [7.00]
  Jess: Pukul 7? Dah lepas pukul 7! #explain: check_notes
  -> roof_check
* [8.30]
  Jess: Itu masa Mira nak nyanyi! #explain: check_notes
  -> roof_check
+ [7.30 #correct]
  Jess: Lima minit lagi! Yesss!
  -> roof

= roof
Atas bumbung, Jess dan Puan Tan capai kotak bunga api tangan pada masa yang sama.
Jess: Aku nyalakan. Aku pakar bunga api!
Puan Tan: Kau akan bakar bangunan ini. Biar aku.
Mira pandang anda dan senyum. #explain: keep_the_peace
* {band <= 2} [Jess dulu, lepas itu Puan Tan. #tone: warm #lvl: 1 #ladder: take_turns #speak]
* {band <= 3} [Jess, awak pasang yang pertama, dan Puan Tan pasang yang terakhir? #tone: warm #lvl: 2 #ladder: take_turns #speak]
  ~ rel_family += 1
* {band >= 3} [Apa kata bergilir-gilir? Jess mulakan pertunjukan, dan Puan Tan nyalakan yang terakhir, yang paling besar. #tone: warm #lvl: 3 #ladder: take_turns #speak #vocab: bergilir-gilir]
  ~ rel_family += 1
* {band == 4} [Bagaimana kalau kamu bergilir-gilir? Jess membuka pertunjukan kerana dia pakar, dan Puan Tan mendapat bahagian penutup, yang sebenarnya paling penting. #tone: warm #lvl: 4 #ladder: take_turns #speak #vocab: bergilir-gilir]
  ~ rel_family += 1
-
Jess pasang yang pertama sambil sengih. Di akhir, Puan Tan tak ambil pemetik api. Dia petik jari, api biru kecil keluar, dan bunga api terakhir terus nyala terang.
Jess: Menunjuk-nunjuk!
Puan Tan: Pakar.
{rel_family >= 2: Mira: Terima kasih sebab tolong. Beginilah pasukan kita waktu paling hebat. Sekarang, semua: masa untuk menyanyi!|Mira: Terima kasih sebab datang. Jom nyanyi!}
Anda cadang cara kongsi yang adil, jadi tiada siapa yang kalah. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
