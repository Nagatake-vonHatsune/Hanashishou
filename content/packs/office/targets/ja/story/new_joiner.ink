// Hanashishou 話匠 — Office / Working with colleagues / The new joiner (Japanese version)
// Localised to Japan: welcoming a quiet new colleague, keeping the chat going with follow-up questions, then giving directions and inviting her to lunch.

VAR band = 2
VAR rel_farah = 0

=== nj1_welcome ===
今日から新人の小川さんが入りました。席はあなたのとなりです。少し緊張しているようです。
小川：あの…小川です。今日からお世話になります。
* {band <= 2} [小川さん、はじめまして。マーケティング部です。よろしくお願いします。 #tone: warm #lvl: 1 #ladder: welcome_new #speak]
* {band <= 3} [小川さん、ようこそ！マーケティング部です。何かあったら、いつでも聞いてくださいね。 #tone: warm #lvl: 2 #ladder: welcome_new #speak]
* {band >= 3} [小川さん、ようこそ！マーケティング部で、すぐとなりの席なので、わからないことがあったら遠慮なく声をかけてくださいね。 #tone: warm #lvl: 3 #ladder: welcome_new #speak #vocab: 遠慮なく]
* {band == 4} [小川さん、ようこそいらっしゃいました。マーケティング部の者で、となりの席におりますので、何かご不明な点があれば、どうぞ遠慮なくおっしゃってください。 #tone: warm #lvl: 4 #ladder: welcome_new #speak #vocab: 遠慮なく]
* [どうも。 #tone: blunt #lvl: 1]
  小川：…どうも。 #explain: one_word_answers
-
小川：ありがとうございます。入社式でアズーラ会長のお話があったんですけど…すごく迫力がありました。 #explain: welcome_new_joiner
-> chat_loop

= chat_loop
{stopping:
- 小川：はい…。 #loop: chat #stretch #explain: follow_up_questions
- 小川：ええ。 #loop: chat #stretch
}
* [そうですか。 #tone: neutral #lvl: 1]
  会話が止まりました。小川さんは画面を見ています。何か聞いてみましょう。 #explain: follow_up_questions
  -> chat_loop
* [わたしも。 #tone: neutral #lvl: 1]
  小川さんはうなずきます。また静かになりました。質問をするといいですよ。 #explain: follow_up_questions
  -> chat_loop
+ {band == 1} [そうですね！前はどこで働いていましたか。 #tone: warm #lvl: 1 #ladder: ask_follow_up #speak]
  -> opened
+ {band <= 2} [そうなんですよ！ところで、うちに来る前はどちらにいたんですか。 #tone: warm #lvl: 2 #ladder: ask_follow_up #speak]
  -> opened
+ {band >= 2} [会長の前だと、みんな背筋が伸びますよね！ところで、前はどんなお仕事をされていたんですか。 #tone: warm #lvl: 3 #ladder: ask_follow_up #speak #vocab: 背筋が伸びる]
  -> opened
+ {band >= 3} [会長の前では、だれでも背筋が伸びますよね。ところで、初日はいかがですか。こちらに来られる前は、どちらにいらっしゃったんですか。 #tone: warm #lvl: 4 #ladder: ask_follow_up #speak #vocab: 背筋が伸びる]
  -> opened

= opened
~ rel_farah += 1
小川：福岡の小さい広告会社にいました！大きい会社は初めてで。あの…プリンターはどこですか。書類を印刷したくて。 #remember: farah_from=福岡
あなたは教えます。12階の、エレベーターの横です。 #note: printer=12階
歓迎して、自分のことを伝え、質問をして話しやすくしました。 #pattern: small_talk #framework: greet_name_detail
-> DONE

=== nj2_lunch ===
1時間後、小川さんがまたこちらを向きます。
-> printer_check

= printer_check
小川：すみません、プリンターは何階でしたっけ。 #recall: printer
* [2階]
  2階は受付です。メモを確認しましょう。 #explain: check_notes
  -> printer_check
* [20階]
  20階は役員会議室です。メモを確認しましょう。 #explain: check_notes
  -> printer_check
+ [12階 #correct]
  -> directions

= directions
* {band <= 2} [12階です。エレベーターを降りて、左にあります。 #tone: warm #lvl: 1 #ladder: give_directions #speak]
* {band <= 3} [12階です。エレベーターを降りると、左側にありますよ。 #tone: warm #lvl: 2 #ladder: give_directions #speak]
* {band >= 3} [12階です。エレベーターを降りて左に曲がると、給湯室のすぐ先にあります。印刷には社員証が要りますよ。 #tone: warm #lvl: 3 #ladder: give_directions #speak #vocab: 給湯室]
* {band == 4} [12階でございます。エレベーターを降りて左に進むと、給湯室を過ぎたところにございます。なお、印刷の際は社員証をかざす必要がありますので、ご注意ください。 #tone: warm #lvl: 4 #ladder: give_directions #speak #vocab: 給湯室]
-
小川：わかりました、ありがとうございます！
チームのランチに誘いましょう。言葉を順番に並べてください。 #game: sentence_builder:lunch_invite_front
{rel_farah >= 1: 小川：ぜひ！今日はやさしくしてくださって、ありがとうございます。|小川：あ…はい。じゃあ。}
何が、どこにあって、どうするかを伝えて、チームの一員だと感じてもらいました。 #pattern: small_talk #framework: what_where_how
-> DONE
