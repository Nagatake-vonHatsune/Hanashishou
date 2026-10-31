// Hanashishou 話匠 — Office / Small talk / The chatty colleague (Japanese version)
// A diversion loop: your team lead keeps drifting off topic. Acknowledge, bridge, and come back to the form.

VAR band = 2
VAR rel_meiling = 0
VAR mem_dinner_place = ""

=== cc1_the_form ===
水曜日、16時15分。休暇届にチームリーダーの山田さんのサインが必要です。人事部は今日の17時までしか受け付けません。 #note: deadline=17時 #vocab: 休暇届
{mem_dinner_place != "":
  山田：あ、お疲れさま！金曜日の{mem_dinner_place}、おいしかったよね。あのつくね、まだ忘れられないよ。 #explain: callback_small_talk
- else:
  山田：あ、お疲れさま！今週、全然会わなかったね。元気？
}
* {band <= 2} [はい、おいしかったです。すみません、休暇届にサインをお願いします。 #tone: neutral #lvl: 1 #ladder: ask_signature #speak]
* {band <= 3} [はい、とてもおいしかったです。急いでいてすみませんが、休暇届にサインしていただけませんか。今日までなんです。 #tone: warm #lvl: 2 #ladder: ask_signature #speak]
* {band >= 3} [本当においしかったですね！いきなりですみません、休暇届にサインをいただけますか。人事に今日の17時までに出さなければならなくて。 #tone: warm #lvl: 3 #ladder: ask_signature #speak]
* {band == 4} [ええ、絶品でしたね！ゆっくりお話ししたいところなんですが、時間との勝負でして。休暇届にサインをいただけないでしょうか。人事の締め切りが17時なんです。 #tone: warm #lvl: 4 #ladder: ask_signature #speak]
-
山田：うん、いいよ、貸して。あ、そうだ！来月、北海道に行くって話したっけ？ #explain: diversions
-> drift

= drift
{stopping:
- 山田：札幌から函館まで行くの。ラーメン屋のリストも作ったんだ。全部の店の！ #loop: steer #stretch #explain: diversions
- 山田：あと、うちの猫！隣の人がえさをあげてくれるんだけど、知らない人が苦手でね。ほら、写真見て。 #loop: steer #stretch
- 山田：そうだ、お昼食べた？下に新しい定食屋さんができたんだけど… #loop: steer #stretch
- 山田：…で、何の話だっけ？ #loop: steer #stretch
}
* [へえ、いいですね。 #tone: neutral #lvl: 1]
  時計は16時30分。休暇届は、まだあなたの手の中です。 #explain: steer_back_politely
  -> drift
* [そうですか。 #tone: neutral #lvl: 1]
  山田さんの話は続きます。まだサインはもらえていません。 #explain: steer_back_politely
  -> drift
* [北海道の話はもういいです。 #tone: blunt #lvl: 1]
  ~ rel_meiling -= 1
  山田：あ…ごめんね、つまらなかったよね。 #explain: steer_back_politely
  -> drift
+ {band == 1} [楽しそうですね！でも、先にサインをお願いします。 #tone: warm #lvl: 1 #ladder: steer_back #speak]
  -> signed
+ {band <= 2} [わあ、聞きたいです！でも、先にサインしていただけませんか。17時までなんです。 #tone: warm #lvl: 2 #ladder: steer_back #speak]
  -> signed
+ {band >= 2} [すごく楽しそうですね。ぜひお昼に聞かせてください。あ、忘れないうちに、サインをお願いできますか。17時締め切りなので。 #tone: warm #lvl: 3 #ladder: steer_back #speak #vocab: 忘れないうちに]
  -> signed
+ {band >= 3} [ラーメン屋巡りのお話、明日のお昼にでもじっくり伺いたいです。人事の17時の締め切りに間に合うよう、先にこちらにサインをいただけますか。 #tone: warm #lvl: 4 #ladder: steer_back #speak #vocab: じっくり]
  -> signed

= signed
~ rel_meiling += 1
山田：あっ、そうだ、休暇届！ごめん、つい話しちゃって。はい、サインしたよ。 #explain: steer_back_politely
相手の話に興味を示し、「忘れないうちに」などでつないで、自分の用件に戻りました。 #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== cc2_back_on_track ===
16時40分。人事部に向かっています。
-> deadline_check

= deadline_check
人事部は今日、何時まで受け付けていますか。 #recall: deadline
* [16時]
  それならもう間に合いません。メモを見てみましょう。 #explain: check_notes
  -> deadline_check
* [18時]
  もう少し早いです。メモを見てみましょう。 #explain: check_notes
  -> deadline_check
+ [17時 #correct]
  17時。あと20分。大丈夫です。
  -> lunch

= lunch
あとで、山田さんからメッセージが来ました。「さっきは旅行の話ばかりでごめんね😅」次のために、話を戻すときの言い方を並べてみましょう。 #game: phrase_fit:steer_back_order
* {band <= 2} [大丈夫です！明日、お昼に北海道の話を聞かせてください。 #tone: warm #lvl: 1 #ladder: offer_later #speak]
* {band <= 3} [全然大丈夫です！北海道の話、本当に聞きたいんです。明日お昼、どうですか。 #tone: warm #lvl: 2 #ladder: offer_later #speak]
* {band >= 3} [謝らないでください、本当に興味があったんです！明日のお昼、どうですか。ラーメン屋リスト、全部見たいです。 #tone: warm #lvl: 3 #ladder: offer_later #speak]
* {band == 4} [とんでもないです、人事の締め切りで焦っていただけなので。明日のお昼にでも、ラーメン屋リストのご説明をじっくり伺えればうれしいです。 #tone: warm #lvl: 4 #ladder: offer_later #speak #vocab: とんでもない]
-
{rel_meiling >= 1: 山田：いいね！リスト持っていくよ。😄|山田：うん、またね。}
あとで相手の話題に戻ったので、話をさえぎっても冷たい感じになりませんでした。 #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE
