// Hanashishou 話匠 — Home and Condo / Living in a condo / Water from the ceiling (Japanese version)
// Localised to a Japanese マンション: the 管理会社 on the phone, the 管理人 at the entrance, a repair contractor.

VAR band = 2
VAR rel_office = 0

=== h1_report ===
浴室の天井から、水がポタポタ落ちてきます。管理会社に電話します。まず、考えてみましょう。 #predict: unit_first #vocab: 天井 #vocab: 浴室
* [部屋番号 #correct]
* [フルネーム]
* [水の量]
-
山本：お電話ありがとうございます。さくら管理の山本でございます。いかがなさいましたか。 #explain: ja_ikaga #vocab: 管理会社
* {band <= 2} [天井から水が出ています。 #tone: neutral #lvl: 1 #ladder: report_problem #speak]
  山本：天井から水が…。お部屋のどちらでしょうか。
  浴室で、今朝からだと伝えました。
* {band <= 3} [すみません、水漏れの連絡です。浴室の天井から水が出ています。 #tone: warm #lvl: 2 #ladder: report_problem #speak #vocab: 水漏れ]
  ~ rel_office += 1
  山本：それは大変ですね。いつからでしょうか。
  今朝からだと伝えました。
* {band >= 3} [水漏れの連絡でお電話しました。今朝から浴室の天井から水が落ちてきています。 #tone: warm #lvl: 3 #ladder: report_problem #speak #vocab: 水漏れ]
  ~ rel_office += 1
  山本：今朝からですね。承知いたしました。
* {band == 4} [水漏れのご連絡です。今朝から浴室の天井から水が垂れていて、だんだんひどくなっているようです。 #tone: warm #lvl: 4 #ladder: report_problem #speak #vocab: 垂れる #vocab: だんだん]
  ~ rel_office += 1
  山本：だんだんひどく…。至急確認いたします。
* [おたくの建物、水漏れしてますよ。早く直して。 #tone: blunt #lvl: 1]
  ~ rel_office -= 1
  山本：申し訳ございません。落ち着いてくださいね。どちらから漏れていますでしょうか。 #vocab: 落ち着く
  浴室の天井から、今朝からだと伝えました。
-
山本：大変失礼いたしました。お部屋番号を伺ってもよろしいでしょうか。 #explain: ja_ukagau
You: 1203号室です。 #speak
山本：1203号室ですね。真上のお部屋は1303号室になります。担当の業者に確認させます。 #note: unit=1203号室 #note: upstairs=1303号室 #vocab: 業者 #vocab: 真上
何が、どこで、いつから起きているかを伝えました。 #pattern: complaint #framework: problem_place_time
-> DONE

=== h2_the_visit ===
1時間後、山本さんから折り返しの電話がありました。
山本：業者が明日の14時から17時の間に伺えるのですが、ご都合はいかがでしょうか。 #explain: ja_ukagaeru #vocab: 時間帯
-> slot_loop

= slot_loop
{stopping:
- 明日の午後は仕事です。 #loop: slot #stretch
- 山本：いかがでしょうか。業者は明日、その時間帯しか空いていないのですが…。 #loop: slot #stretch
- 山本：恐れ入りますが、業者に返事をしなければなりませんので、ご都合のよい時間を教えていただけますか。 #loop: slot #stretch
}
* [たぶん大丈夫です。 #tone: neutral #lvl: 1]
  山本：たぶん、ですか…。業者に確定のご連絡をしなければならないのですが。 #explain: maybe_unclear
  -> slot_loop
* [忙しいです。 #tone: blunt #lvl: 1]
  ~ rel_office -= 1
  山本：さようでございますか…。では、いつでしたら空いていらっしゃいますか。 #vocab: 空いている
  -> slot_loop
* [はい、明日の14時で。 #tone: neutral #lvl: 1]
  明日の14時には会議があることを思い出しました。無理です。 #explain: dont_agree_if_you_cant
  -> slot_loop
+ {band == 1} [その時間はだめです。18時のあとに来られますか。 #tone: neutral #lvl: 1 #ladder: decline_slot #speak]
  -> saturday
+ {band <= 2} [すみません、その時間は仕事なんです。18時以降は可能ですか。 #tone: warm #lvl: 2 #ladder: decline_slot #speak #vocab: 可能]
  ~ rel_office += 1
  -> saturday
+ {band >= 2} [あいにくその時間は仕事なんです。18時以降か、土曜日の午前中は可能でしょうか。 #tone: warm #lvl: 3 #ladder: decline_slot #speak #vocab: あいにく]
  ~ rel_office += 1
  -> saturday
+ {band >= 3} [申し訳ないのですが、18時までは仕事でして。その後か、もしそちらのほうがよろしければ、土曜日の午前中にお願いすることは可能でしょうか。 #tone: warm #lvl: 4 #ladder: decline_slot #speak #vocab: 申し訳ない]
  ~ rel_office += 1
  -> saturday

= saturday
山本：18時以降は、業者が17時までのため難しいのですが、土曜日の午前中でしたら可能です。土曜日の10時でいかがでしょうか。 #note: visit=土曜日の10時 #explain: ja_muzukashii
土曜日の10時で約束しました。
ていねいな断り方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:condo_decline
ていねいに断って、理由を伝え、別の時間を提案しました。 #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== h3_saturday ===
土曜日、9時55分。管理人室から電話がかかってきました。 #vocab: 管理人
管理人：おはようございます。業者さんがお見えになりました。お部屋は何号室でしたでしょうか。 #explain: ja_omie
-> unit_check

= unit_check
管理会社に伝えた部屋番号は何番でしたか？ #recall: unit
* [1303号室]
  管理人：1303号室ですか？それは上の階のお部屋ですね。 #explain: check_notes #vocab: 上の階
  -> unit_check
* [1204号室]
  管理人：1204号室は、お隣さんですね。 #explain: check_notes #vocab: 隣
  -> unit_check
+ [1203号室 #correct]
  管理人：1203号室ですね。では、業者さんをご案内します。
  -> inspection

= inspection
小林：おはようございます。確認しました。水漏れは上の階のお部屋の、浴室の配管からです。 #vocab: 配管
小林：管理会社から上の階の方に連絡が行きます。2日間はこちらの浴室を使わないでください。 #note: rule=2日間
* {band <= 2} [はい。2日間、浴室は使いません。 #tone: neutral #lvl: 1 #ladder: check_understanding #speak]
  小林：はい、2日間です。
* {band <= 3} [2日間はこの浴室を使わないほうがいいんですね。 #tone: warm #lvl: 2 #ladder: check_understanding #speak]
  小林：そうです、2日間です。
* {band >= 3} [確認ですが、2日間はこの浴室を使わない、それから管理会社が上の階の方に連絡する、ということですね。 #tone: warm #lvl: 3 #ladder: check_understanding #speak #vocab: 連絡]
  小林：はい、両方ともそのとおりです。
* {band == 4} [念のため確認させてください。今後2日間はこの浴室の使用を控えて、管理会社から上の階の方にご連絡いただく、ということでよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: check_understanding #speak #vocab: 控える #vocab: 念のため]
  小林：はい、おっしゃるとおりです。
* [2日？長すぎますよ。 #tone: blunt #lvl: 1]
  小林：すみません。天井が乾くまで、時間がかかるんです。
-
小林：2日後に、もう一度確認に伺います。
帰る前に、この場面で使う言葉を確かめましょう。 #game: vocab_quiz:condo_words
指示を自分の言葉で繰り返して、理解できたか確認しました。 #pattern: clarification #framework: summarise_and_check
-> DONE
