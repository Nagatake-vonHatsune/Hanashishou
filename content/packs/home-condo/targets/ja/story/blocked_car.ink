// Hanashishou 話匠 — Home and Condo / The blocked car (Japanese version)
// Localised to Japan: you stopped behind a neighbour's car in the condo car park "just for a moment" to unload boxes. Apologise properly, fix it fast, and repair the relationship.

VAR band = 2
VAR rel_hassan = 0

=== bc1_the_horn ===
重い荷物を運ぶため、マンションの駐車場で、となりの中島さんの車の後ろに、少しだけ車を止めました。20分後、クラクションが何度も鳴っています。中島さんです。仕事に遅れそうです。
中島：これ、あなたの車ですか。もう15分も待っているんですよ！ #explain: apology_brief
* {band <= 2} [すみません！わたしの車です。すぐ動かします。 #tone: warm #lvl: 1 #ladder: apologise_block #speak]
* {band <= 3} [本当にすみません、中島さん！わたしの車です。今すぐ動かします。 #tone: warm #lvl: 2 #ladder: apologise_block #speak]
* {band >= 3} [大変申し訳ありません、中島さん。わたしの車です。荷物を運んでいて、時間を忘れてしまいました。すぐに動かします。 #tone: warm #lvl: 3 #ladder: apologise_block #speak #vocab: 時間を忘れる]
* {band == 4} [誠に申し訳ございません、中島さん。完全にわたしの不注意です。荷物を運んでいるうちに、すっかり時間を忘れてしまいました。ただちに移動いたします。 #tone: warm #lvl: 4 #ladder: apologise_block #speak]
* [ちょっとだけですよ。 #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  中島：ちょっと？15分ですよ！ #explain: apology_brief
-
-> angry_loop

= angry_loop
{stopping:
- 中島：9時から会議があるんです！ #loop: angry #stretch #explain: apology_brief
- 中島：このマンション、いつもこうなんだから…。 #loop: angry #stretch
}
* [そんなに長くなかったですよ。 #tone: neutral #lvl: 1]
  何分だったかで言い争うと、もっと悪くなります。問題を認めましょう。 #explain: apology_brief
  -> angry_loop
* [みんなやっていますよ。 #tone: neutral #lvl: 1]
  そうかもしれませんが、それは謝罪ではありません。 #explain: apology_brief
  -> angry_loop
+ {band == 1} [おっしゃるとおりです。遅れさせて、すみません。今動かします。 #tone: warm #lvl: 1 #ladder: own_it #speak]
  -> moved
+ {band <= 2} [おっしゃるとおりです。わたしのせいで遅れてしまって、すみません。今動かします。 #tone: warm #lvl: 2 #ladder: own_it #speak]
  -> moved
+ {band >= 2} [本当におっしゃるとおりです。ご迷惑をおかけしてすみません。二度としません。今すぐ動かします。 #tone: warm #lvl: 3 #ladder: own_it #speak #vocab: 二度と]
  -> moved
+ {band >= 3} [おっしゃるとおりです。会議に遅れるようなご迷惑をおかけし、申し訳ございません。二度とこのようなことがないようにいたします。すぐ移動します。 #tone: warm #lvl: 4 #ladder: own_it #speak #vocab: 二度と]
  -> moved

= moved
~ rel_hassan += 1
車を動かします。中島さんは急いで出ていきます。会議は9時です。 #note: meeting=9時
謝り、相手が正しいと認めて、すぐに行動しました。 #pattern: apology #framework: acknowledge_apologise_thank
-> DONE

=== bc2_the_evening ===
その夜、エレベーターの前で中島さんに会います。あなたは、母が送ってきたお菓子を持っています。
-> meeting_check

= meeting_check
会議に間に合ったか聞きましょう。会議は何時でしたか。 #recall: meeting
* [10時]
  ちょっと違います。メモを確認しましょう。 #explain: check_notes
  -> meeting_check
* [8時]
  もっと早かったでしたっけ？メモを確認しましょう。 #explain: check_notes
  -> meeting_check
+ [9時 #correct]
  -> make_up

= make_up
* {band <= 2} [中島さん、今朝はすみませんでした。9時の会議に間に合いましたか。これ、どうぞ。 #tone: warm #lvl: 1 #ladder: make_amends #speak]
* {band <= 3} [中島さん、今朝は本当にすみませんでした。9時の会議、間に合いましたか。お菓子を持ってきました。 #tone: warm #lvl: 2 #ladder: make_amends #speak]
* {band >= 3} [中島さん、今朝は改めてすみませんでした。9時の会議に間に合っているといいんですが。おわびのしるしに、これをどうぞ。 #tone: warm #lvl: 3 #ladder: make_amends #speak #vocab: おわびのしるし]
* {band == 4} [中島さん、今朝は大変失礼いたしました。9時の会議に間に合われたでしょうか。ほんのおわびのしるしですが、よろしければお召し上がりください。 #tone: warm #lvl: 4 #ladder: make_amends #speak #vocab: おわびのしるし]
-
中島：ああ、ぎりぎり間に合いました。ありがとう、ご丁寧に。もう気にしないでください。
わかってくれたことにお礼を言いましょう。言葉を順番に並べてください。 #game: sentence_builder:hassan_thanks_front
もう一度謝り、相手の一日を気づかって、やさしさにお礼を言いました。 #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
