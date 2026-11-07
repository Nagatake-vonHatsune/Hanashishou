// Hanashishou 話匠 — Office / Small talk / Pantry banter (Japanese version, Core)
// Localised to a Japanese office kitchenette (給湯室) and a set-meal lunch by the station.
// Light teasing (いじり): take a compliment, turn it back with 〜さんこそ, and laugh it off.

VAR band = 2
VAR rel_nakamura = 0

=== pb1_the_new_shirt ===
月曜日、朝8時50分。新しいシャツを着て、給湯室でコーヒーをいれています。営業の中村さんが入ってきました。
中村：おっ、今日はおしゃれですね！新しいシャツですか？ #explain: banter #vocab: おしゃれ
* {band <= 2} [ありがとうございます。新しいです。 #tone: warm #lvl: 1 #ladder: take_compliment #speak]
* {band <= 3} [ありがとうございます！週末に買ったんです。 #tone: warm #lvl: 2 #ladder: take_compliment #speak]
* {band >= 3} [えっ、ありがとうございます！週末に思い切って買っちゃいました。 #tone: warm #lvl: 3 #ladder: take_compliment #speak]
* {band == 4} [そう言っていただけるとうれしいです。週末につい衝動買いしてしまったので、ほっとしました。 #tone: warm #lvl: 4 #ladder: take_compliment #speak]
* [いえいえ、安いし、全然似合っていないです。 #tone: neutral #lvl: 1]
  中村：えー、そんなことないですよ。似合ってますって。 #explain: take_compliment
-
中村：月曜からおしゃれして…さては、仕事のあとはデートですか？
-> tease_loop

= tease_loop
{stopping:
- 中村：いいじゃないですか、教えてくださいよ。お相手は？ #loop: tease #stretch #explain: banter
- 中村：あれ、答えないんですね…あやしいなあ。😏 #loop: tease #stretch
- 中村：まあいいや、ランチのときに聞き出しますから。 #loop: tease #stretch
}
* [はは…。 #tone: neutral #lvl: 1]
  中村さんはにやにやして待っています。笑うだけでは、冗談は終わりません。 #explain: one_word_answers
  -> tease_loop
* [いいえ、デートはありません。このシャツは、前のシャツが破れたので買いました。それから… #tone: neutral #lvl: 2]
  中村：真面目ですねえ！冗談ですよ。 #explain: banter
  -> tease_loop
* [おもしろくないです。やめてください。 #tone: blunt #lvl: 1]
  ~ rel_nakamura -= 1
  中村：あ…すみません、冗談です。 #explain: banter
  -> tease_loop
+ {band == 1} [デートじゃないです！仕事です。中村さんは？週末はどうでしたか。 #tone: warm #lvl: 1 #ladder: tease_back #speak]
  -> lunch_news
+ {band <= 2} [ははは、デートじゃなくて、林課長と会議なんです！中村さんは？いい週末でしたか。 #tone: warm #lvl: 2 #ladder: tease_back #speak]
  -> lunch_news
+ {band >= 2} [残念ながら、デートの相手は10時の林課長です。中村さんこそ、月曜なのにずいぶん元気そうですね。 #tone: warm #lvl: 3 #ladder: tease_back #speak]
  -> lunch_news
+ {band >= 3} [だったらいいんですけどね。大事な約束は10時の予算会議です。それより中村さんこそ、月曜の朝からご機嫌で、そちらのほうがあやしいですよ。 #tone: warm #lvl: 4 #ladder: tease_back #speak]
  -> lunch_news

= lunch_news
~ rel_nakamura += 1
中村：ははは、一本取られました。いい週末でしたよ、ありがとうございます！
山田：あ、二人ともここにいた！チームランチは金曜の12時半、駅前の定食屋です。営業コンテストで優勝した中村さんのおごりですって！ #note: lunch=金曜の12時半
中村：えっ、だれがおごるって言いました？😂
冗談に軽く答えてから、話を相手に返しました。 #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== pb2_just_joking ===
金曜日、11時45分。中村さんがまじめな顔で、あなたの席に来ました。
中村：残念なお知らせです。ランチは中止になりました。林課長が、今日は全員昼も仕事だそうです。
* [えっ、本当ですか。でも山田さんが… #tone: neutral #lvl: 1]
* [ひどい！ #tone: blunt #lvl: 1]
-
中村：ははは、その顔！冗談ですよ、冗談。ランチはちゃんとありますから。 #vocab: 冗談 #explain: joking
-> lunch_check

= lunch_check
チームランチはいつですか。 #recall: lunch
* [金曜の1時]
  少し早いです。メモを見ましょう。 #explain: check_notes
  -> lunch_check
* [木曜の12時半]
  時間は合っていますが、曜日がちがいます。メモを見ましょう。 #explain: check_notes
  -> lunch_check
+ [金曜の12時半 #correct]
  -> laugh

= laugh
中村さんはまだにやにやしています。
* {band <= 2} [びっくりしました！じゃあ、12時半に。 #tone: warm #lvl: 1 #ladder: laugh_it_off #speak]
* {band <= 3} [もう、すっかりだまされました！じゃあ、12時半に定食屋で。 #tone: warm #lvl: 2 #ladder: laugh_it_off #speak]
* {band >= 3} [一瞬本気にしちゃいましたよ！でも、中村さんのおごりなら、デザートも頼んじゃおうかな。 #tone: warm #lvl: 3 #ladder: laugh_it_off #speak]
* {band == 4} [いやあ、見事にやられました。あの名演技のあとですから、ランチはもちろん中村さんのおごりですよね。 #tone: warm #lvl: 4 #ladder: laugh_it_off #speak]
* [全然おもしろくないです。 #tone: blunt #lvl: 1]
  ~ rel_nakamura -= 1
  中村：あ、すみません。気にしないでください。
-
{rel_nakamura >= 1:
  中村：ははは、了解です！😄
- else:
  中村：じゃあ、またあとで。
}
行く前に、中村さんの冗談を後ろから並べましょう。 #game: sentence_builder:banter_back
冗談を受けとめて、冗談で返せました。それが雑談のコツです。 #pattern: small_talk #framework: answer_detail_askback
-> DONE
