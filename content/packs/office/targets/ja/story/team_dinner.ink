// Hanashishou 話匠 — Office / The farewell dinner (Japanese version)
// Localised to a Japanese office: a 送別会 at an 居酒屋 with 飲み放題; saying you don't drink; running late.

VAR band = 2
VAR rel_mei = 0

=== t1_invite ===
水曜日。総務の山田さんがあなたの席に来ました。何かに誘ってくれるようです。どう答えるのがいいでしょう？ #predict: invite_reply
* [お礼を言って、参加すると伝え、ひとつ質問する。 #correct]
* [「たぶん」と言って、あとで決める。]
* [行くと言って、行かない。]
-
山田：お疲れさまです！金曜の夜、小川さんの送別会をやるんですけど、来られますか？ #explain: ja_koraremasuka #vocab: 送別会
* {band <= 2} [はい、行きます。ありがとうございます。 #tone: neutral #lvl: 1 #ladder: accept_invite #speak]
* {band <= 3} [はい、ぜひ行きたいです。誘ってくれて、ありがとうございます。 #tone: warm #lvl: 2 #ladder: accept_invite #speak #vocab: 誘う]
  ~ rel_mei += 1
* {band >= 3} [ありがとうございます、ぜひ参加させてください。何時からですか。 #tone: warm #lvl: 3 #ladder: accept_invite #speak #vocab: 参加]
  ~ rel_mei += 1
* {band == 4} [お声がけいただき、ありがとうございます。ぜひ参加させていただきます。場所と開始時間を教えていただけますか。 #tone: warm #lvl: 4 #ladder: accept_invite #speak #vocab: お声がけ]
  ~ rel_mei += 1
* [たぶん…。考えておきます。 #tone: neutral #lvl: 1]
  山田：あ…じゃあ、明日までに教えてもらえますか？お店の予約があるので。 #explain: maybe_unclear_dinner
  もう一度考えて、行くと伝えました。
-
山田：金曜日の19時半から、駅前の居酒屋「とり吉」です。 #note: dinner=19時半 #note: place=とり吉 #remember: dinner_place=とり吉 #explain: ja_izakaya
-> drink_loop

= drink_loop
{stopping:
- 山田：あ、飲み放題のコースなんですけど、お酒は大丈夫ですか？ #loop: food #stretch #vocab: 飲み放題
- 山田：お酒、飲めますか？乾杯の飲み物を決めたいので。 #loop: food #stretch #vocab: 乾杯
}
* [はい、大丈夫です。 #tone: neutral #lvl: 1]
  本当はお酒が飲めないことを思い出しました。今のうちに言っておくほうがいいです。 #explain: dont_agree_if_you_cant
  -> drink_loop
* [飲みません。 #tone: blunt #lvl: 1]
  ~ rel_mei -= 1
  山田：あ、そうですか…。 #explain: dinner_honest
  -> drink_loop
+ {band == 1} [すみません、お酒は飲みません。ジュースをお願いします。 #tone: neutral #lvl: 1 #ladder: say_preference #speak]
  -> noted
+ {band <= 2} [すみません、お酒は飲めないんです。ソフトドリンクでもいいですか。 #tone: warm #lvl: 2 #ladder: say_preference #speak #vocab: ソフトドリンク]
  -> noted
+ {band >= 2} [実はお酒が飲めないんです。ソフトドリンクで参加してもかまいませんか。 #tone: warm #lvl: 3 #ladder: say_preference #speak #vocab: 実は]
  -> noted
+ {band >= 3} [せっかくなのですが、お酒は控えておりまして。ソフトドリンクで参加させていただいてもよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: say_preference #speak #vocab: せっかく]
  -> noted

= noted
山田：もちろんです！ソフトドリンクも飲み放題に入っていますから。
返事の言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:dinner_reply
お礼を言い、参加すると伝え、必要なことを聞きました。 #pattern: small_talk #framework: thank_accept_ask
-> DONE

=== t2_running_late ===
金曜日の19時15分。会議が長引いています。メッセージが届きました。
山田：お疲れさまです！もうみんな集まってますよ。
-> time_check

= time_check
返事の前に、予定を確かめましょう。送別会は何時からでしたか？ #recall: dinner
* [20時]
  メモを見直しました。20時ではありません。 #explain: check_notes
  -> time_check
* [19時]
  メモを見直しました。19時ではありません。 #explain: check_notes
  -> time_check
+ [19時半 #correct]
  そうです、19時半。遅れてしまいます。
  -> late

= late
* {band <= 2} [すみません。遅れます。20分ぐらいです。 #tone: neutral #lvl: 1 #ladder: say_late #speak]
* {band <= 3} [すみません、会議が終わらなくて。20分ぐらいで着きます。 #tone: warm #lvl: 2 #ladder: say_late #speak]
  ~ rel_mei += 1
* {band >= 3} [申し訳ありません、会議が長引いてしまって。20分ほどで着きますので、先に始めていてください。 #tone: warm #lvl: 3 #ladder: say_late #speak #vocab: 長引く]
  ~ rel_mei += 1
* {band == 4} [大変申し訳ありません、会議が長引いてしまいました。今出ますので、19時50分ごろには着くと思います。どうぞ先に始めていてください。 #tone: warm #lvl: 4 #ladder: say_late #speak]
  ~ rel_mei += 1
* [今行きます。 #tone: blunt #lvl: 1]
  ~ rel_mei -= 1
  山田：今って…何時ごろになりそうですか？ #explain: give_a_time
-
{rel_mei >= 2: 山田：了解です！席、取っておきますね。|山田：わかりました。}
一度謝って、着く時間を伝え、先に始めてもらうよう頼みました。 #pattern: apology #framework: location_landmark_time
-> DONE
