// Hanashishou 話匠 — Social Life / Jinx moments / Quiet, please (Japanese version; a chaotic inventor friend)
// Ask a restless friend to keep it down in a library, then apologise to the librarian and book a room.

VAR band = 2
VAR rel_jinx = 0

=== li1_shh ===
土曜日の午後、市立図書館。あなたは勉強会のメンバーと試験勉強をしています。その一人が、何でも直せるけれど集中力だけは続かない工学部の学生、ジンクスです。5分後、もう退屈しています。 #explain: about_jinx
-> quiet_loop

= quiet_loop
{stopping:
- ジンクスが鼻歌を歌っています。大きな声で。となりの席の人が顔を上げました。 #loop: quiet #stretch #explain: quiet_please
- ジンクスは紙飛行機を折って、部屋の向こうへ飛ばしています。一機がだれかのコーヒーに落ちました。 #loop: quiet #stretch
- ジンクスはビルが爆破される動画を、音を出して見ています。 #loop: quiet #stretch
}
* [ははは、ジンクス。 #tone: neutral #lvl: 1]
  ジンクス：でしょ？次のも見て！ #explain: quiet_please
  -> quiet_loop
* [うるさい、ジンクス。 #tone: blunt #lvl: 1]
  ~ rel_jinx -= 1
  ジンクス：うわ。ひどっ。 #explain: quiet_please
  -> quiet_loop
+ {band == 1} [ジンクス、静かにしてください。みんな勉強しています。 #tone: warm #lvl: 1 #ladder: ask_quiet #speak]
  -> deal
+ {band <= 2} [ジンクス、もう少し静かにしてくれない？みんな勉強してるから。 #tone: warm #lvl: 2 #ladder: ask_quiet #speak]
  -> deal
+ {band >= 2} [ジンクス、ちょっと声を小さくしてくれる？みんな勉強に集中してるんだ。10分したら外で休憩しよう。 #tone: warm #lvl: 3 #ladder: ask_quiet #speak #vocab: 集中]
  -> deal
+ {band >= 3} [ねえジンクス、ちょっとだけ静かにしてもらえる？みんな試験前でピリピリしてるから。あと10分したら外で休憩しよう、ね？ #tone: warm #lvl: 4 #ladder: ask_quiet #speak #vocab: ピリピリ]
  -> deal

= deal
~ rel_jinx += 1
ジンクス：はーい。10分ね。声に出して数えるから。…うそうそ！ #note: break=10分
してほしいこと、その理由、休憩がいつかを伝えました。 #pattern: request #framework: request_reason_deadline
-> DONE

=== li2_the_librarian ===
遅かったようです。司書さんがこちらに歩いてきます。
司書：すみません、どうかなさいましたか。ここは静かにするエリアなんですが。 #explain: library_rules
* {band <= 2} [すみません。静かにします。 #tone: warm #lvl: 1 #ladder: apologise_noise #speak]
* {band <= 3} [うるさくして、すみませんでした。静かにします。 #tone: warm #lvl: 2 #ladder: apologise_noise #speak]
* {band >= 3} [すみません、同級生がちょっとはしゃいでしまって。これから気をつけます。 #tone: warm #lvl: 3 #ladder: apologise_noise #speak #vocab: はしゃぐ]
* {band == 4} [大変申し訳ありません。つい盛り上がってしまいました。以後気をつけます。ご注意いただき、ありがとうございます。 #tone: warm #lvl: 4 #ladder: apologise_noise #speak #vocab: 以後]
* [私じゃないです。 #tone: blunt #lvl: 1]
  司書：そうですか。では、お静かにお願いしますね。 #explain: library_rules
-
司書：お話しになりたいなら、2階のグループ学習室を予約できますよ。20時までです。 #note: closing=20時 #vocab: 学習室
ジンクス：しゃべってもいい部屋？予約して。今すぐ！
-> closing_check

= closing_check
ジンクス：待って、何時まで？おやつの計画を立てなきゃ。 #recall: closing
* [18時]
  ジンクス：18時？早っ！…本当？メモ見て。 #explain: check_notes
  -> closing_check
* [21時]
  ジンクス：21時？そう言ってなかったと思うけど。 #explain: check_notes
  -> closing_check
+ [20時 #correct]
  ジンクス：20時！おやつの時間はたっぷりあるね。
  -> book

= book
司書さんに部屋をお願いしましょう。言葉を並べてください。 #game: sentence_builder:library_room_front
{rel_jinx >= 1: ジンクス：二人部屋で、ホワイトボードがあって、絵を描いてもいいの？最高の図書館じゃん。|ジンクス：まあ、悪くないかも。}
何が問題だったかを言い、一度謝って、お礼を言いました。 #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
