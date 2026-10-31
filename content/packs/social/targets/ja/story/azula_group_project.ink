// Hanashishou 話匠 — Social Life / Azula moments / The group project (Japanese version; a demanding perfectionist)
// Your project partner wants to do everything herself: propose a fair split, then ask what exactly to fix in your draft.

VAR band = 2
VAR rel_azula = 0

=== gp1_who_does_what ===
上司のアズーラに、取引先向けのプレゼンの準備を手伝うよう頼まれました。締め切りは金曜日の朝9時です。 #note: deadline=金曜日の朝9時 #explain: about_azula
アズーラ：計画はこうよ。調査も、原稿も、デザインも、発表も私がやる。あなたは…フォントを選びなさい。
-> split_loop

= split_loop
{stopping:
- アズーラ：何？私がやれば完璧よ。それに速い。 #loop: split #stretch #explain: fair_split
- アズーラ：いいわ、フォントと色を選んでいい。寛大でしょう？ #loop: split #stretch
- アズーラ：まだ不満なのね。じゃあ、はっきり言いなさい。何がしたいの？ #loop: split #stretch
}
* [わかりました。フォントを選びます。 #tone: neutral #lvl: 1]
  それでは何も学べませんし、あなたの仕事も取引先に見てもらいたいところです。 #explain: fair_split
  -> split_loop
* [不公平です！ #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  アズーラ：公平さは評価項目じゃないわ。大事なのは結果。 #explain: fair_split
  -> split_loop
+ {band == 1} [私も手伝いたいです。調査をお願いします。私はスライドを作ります。発表も二人でしませんか。 #tone: warm #lvl: 1 #ladder: propose_split #speak]
  -> split
+ {band <= 2} [私も自分の分を担当したいんです。調査をしていただいて、私がスライドを作るのはどうでしょうか。発表は二人でしませんか。 #tone: warm #lvl: 2 #ladder: propose_split #speak]
  -> split
+ {band >= 2} [完璧にしたいお気持ちはよくわかりますし、私も同じです。調査はアズーラさんが中心になって、スライドは私が作り、発表は半分ずつにするのはいかがでしょうか。 #tone: warm #lvl: 3 #ladder: propose_split #speak #vocab: 中心]
  -> split
+ {band >= 3} [質の高いものにしたいというお考えは、私も同じです。調査はアズーラさんに主導していただき、スライドは私が担当し、発表は二人で分けるのはいかがでしょうか。そうすれば、チーム全体の力を取引先に見ていただけます。 #tone: warm #lvl: 4 #ladder: propose_split #speak #vocab: 主導]
  -> split

= split
~ rel_azula += 1
アズーラ：…いいわ。半分ずつ。でも、私の半分のほうが上よ。
相手の望みを言い、二人とも入る案を出して、それでいいか確認しました。 #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== gp2_the_draft ===
水曜日の夜。アズーラにスライドを送りました。30秒で返事が来ます。
アズーラ：弱いわ。直しなさい。
-> ask_loop

= ask_loop
{stopping:
- アズーラ：で？直すの、直さないの？ #loop: ask #stretch #explain: ask_for_specifics
- アズーラ：弱いと言ったでしょう。何がわからないの？ #loop: ask #stretch
}
* [わかりました。すみません。 #tone: neutral #lvl: 1]
  でも、何を直せばいいのか、まだわかりません。 #explain: ask_for_specifics
  -> ask_loop
* [弱くないです！ #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  アズーラ：むきになるのね。興味深いわ。 #explain: ask_for_specifics
  -> ask_loop
+ {band == 1} [わかりました。どこを直しますか。一つ教えてください。 #tone: warm #lvl: 1 #ladder: ask_specifics #speak]
  -> specifics
+ {band <= 2} [わかりました、直したいです。どこが弱いんですか。文ですか、写真ですか。 #tone: warm #lvl: 2 #ladder: ask_specifics #speak]
  -> specifics
+ {band >= 2} [おっしゃるとおりかもしれません。どのスライドがいちばん弱いか、理由と一緒に教えていただけますか。そうすれば、きちんと直せます。 #tone: warm #lvl: 3 #ladder: ask_specifics #speak]
  -> specifics
+ {band >= 3} [ご指摘ありがとうございます。金曜日より今うかがえるほうが助かります。特に弱いスライドと、足りない点を具体的に教えていただけますか。的外れな直し方をしたくないので。 #tone: warm #lvl: 4 #ladder: ask_specifics #speak #vocab: 的外れ]
  -> specifics

= specifics
~ rel_azula += 1
アズーラ：3枚目と5枚目。文字が多すぎて、数字がない。1枚に1つの主張。形容詞じゃなくて、根拠を。
-> deadline_check

= deadline_check
アズーラ：それから、締め切りまでに終わらせること。締め切りはいつ？ #recall: deadline
* [金曜日の夕方5時]
  アズーラ：5時？自分のメモくらい読みなさい。 #explain: check_notes
  -> deadline_check
* [木曜日の朝9時]
  アズーラ：木曜日？違うけど…早い分にはいいわ。 #explain: check_notes
  -> deadline_check
+ [金曜日の朝9時 #correct]
  アズーラ：金曜日の朝9時。よろしい。
  -> fix

= fix
計画を伝えましょう。言葉を並べてください。 #game: sentence_builder:project_fix_front
{rel_azula >= 2: アズーラ：よくなったわ。ずっとよくなった。調子に乗らないことね。|アズーラ：どうかしらね。}
立ち止まって、何を言いたいのかを具体的に聞き、確認してから動きました。 #pattern: clarification #framework: pause_ask_check
-> DONE
