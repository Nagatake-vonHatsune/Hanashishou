// Hanashishou 話匠 — Daily Life / Errands / Posting a parcel (Japanese version)
// Localised to Japan: a 郵便局 counter, sending a parcel to Malaysia (航空便 or 船便), 税関告知書, then 問い合わせ.

VAR band = 2
VAR rel_post = 0

=== p1_counter ===
マレーシアの家族に、お菓子と本を箱に入れて送ります。郵便局の窓口で、局員が最初に何を聞くか考えてみましょう。 #predict: parcel_first #vocab: 郵便局
* [送り先と中身 #correct]
* [仕事]
* [本がどのくらい古いか]
-
局員：次の方どうぞ。小包ですか。どちらまでですか。
* {band <= 2} [マレーシアまでお願いします。 #tone: neutral #lvl: 1 #ladder: send_parcel #speak]
* {band <= 3} [この小包をマレーシアに送りたいんですが。 #tone: warm #lvl: 2 #ladder: send_parcel #speak #vocab: 小包]
  ~ rel_post += 1
* {band >= 3} [すみません、これをマレーシアに送りたいんですが。中身はお菓子と本です。 #tone: warm #lvl: 3 #ladder: send_parcel #speak #vocab: 中身]
  ~ rel_post += 1
* {band == 4} [こちらの小包を、マレーシアのクアラルンプールまでお願いしたいんですが。中身はお菓子と本だけで、壊れやすいものは入っていません。 #tone: warm #lvl: 4 #ladder: send_parcel #speak #vocab: 壊れやすい]
  ~ rel_post += 1
* [マレーシア。早く。 #tone: blunt #lvl: 1]
  ~ rel_post -= 1
  局員：はい…中身は何ですか。
  お菓子と本だと伝えました。
-
局員：航空便と船便がございます。航空便は1週間ほどで5,800円、船便は2か月ほどで2,900円です。 #note: air=1週間ほど #explain: air_surface #vocab: 航空便 #vocab: 船便
-> speed_loop

= speed_loop
{stopping:
- 局員：航空便と船便、どちらになさいますか。 #loop: speed #stretch
- 局員：お急ぎでしたら航空便ですが、いかがいたしましょう。 #loop: speed #stretch
}
* [安いほうが速いですか。 #tone: neutral #lvl: 1]
  局員：いいえ、安い船便のほうが時間がかかります。2か月ほどです。 #explain: dont_fake_understanding
  -> speed_loop
* [どっちでもいいです。 #tone: blunt #lvl: 1]
  ~ rel_post -= 1
  局員：申し訳ありませんが、こちらでは決められないんです…。
  -> speed_loop
+ {band == 1} [航空便でお願いします。 #tone: neutral #lvl: 1 #ladder: choose_speed #speak]
  -> form
+ {band <= 2} [航空便でお願いします。家族が早くほしいので。 #tone: warm #lvl: 2 #ladder: choose_speed #speak]
  -> form
+ {band >= 2} [航空便にします。2か月かかると、お菓子の賞味期限が切れてしまうかもしれないので。 #tone: warm #lvl: 3 #ladder: choose_speed #speak #vocab: 賞味期限]
  -> form
+ {band >= 3} [航空便でお願いします。2か月ですと、お菓子の賞味期限が切れてしまうおそれがありますので。 #tone: warm #lvl: 4 #ladder: choose_speed #speak #vocab: 賞味期限]
  -> form

= form
局員：では、こちらの税関告知書に、中身と個数、金額をご記入ください。 #explain: customs_form #vocab: 税関告知書
中身を書きましょう。言葉を順番に並べてください。 #game: sentence_builder:parcel_contents_front
局員：お預かりします。追跡番号はEJ 0427 JPです。 #note: tracking=EJ 0427 JP #vocab: 追跡番号
何を、どこへ、どのくらい早く送るかを伝えました。 #pattern: request #framework: what_where_how
-> DONE

=== p2_follow_up ===
10日後、母から「まだ届いていない」と連絡がありました。郵便局に電話します。
局員：お電話ありがとうございます。中央郵便局でございます。
* {band <= 2} [小包がまだ届きません。 #tone: neutral #lvl: 1 #ladder: follow_up #speak]
* {band <= 3} [すみません、マレーシアに小包を送ったんですが、まだ届いていないんです。 #tone: warm #lvl: 2 #ladder: follow_up #speak]
* {band >= 3} [10日前に航空便でマレーシアに小包を送ったんですが、まだ届いていないんです。どこにあるか調べていただけますか。 #tone: warm #lvl: 3 #ladder: follow_up #speak #vocab: 調べる]
* {band == 4} [10日前に航空便で発送した小包についてお問い合わせしたいのですが。まだ届いていないようなので、状況を確認していただけますでしょうか。 #tone: warm #lvl: 4 #ladder: follow_up #speak #vocab: 問い合わせ #vocab: 状況]
-
-> tracking_check

= tracking_check
局員：かしこまりました。追跡番号をお願いいたします。 #recall: tracking
* [EJ 0472 JP]
  局員：申し訳ございません、その番号は見つかりません。 #explain: check_notes
  -> tracking_check
* [JE 0427 JP]
  局員：その番号は存在しないようですが…。 #explain: check_notes
  -> tracking_check
+ [EJ 0427 JP #correct]
  局員：確認できました。現在、クアラルンプールの税関にあります。2日ほどで配達される予定です。 #note: delivery=2日ほど
  -> done

= done
母に「あと2日ほどで届くよ」とメッセージを送りました。
問題を伝え、大事な情報を言い、これからどうなるかを確かめました。 #pattern: complaint #framework: problem_place_time
-> DONE
