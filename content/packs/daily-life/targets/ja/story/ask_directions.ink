// Hanashishou 話匠 — Daily Life / Getting around / Asking the way (Japanese version, Starter)
// Localised to Japan: asking a passer-by the way to the station. Check the directions, then thank her.

VAR band = 2
VAR rel_aunty = 0

=== ad1_the_question ===
引っ越したばかりの町で、駅に行きたいです。でも、スマホの電池がありません。バス停に女の人がいます。
* {band <= 2} [すみません。駅はどこですか。 #tone: warm #lvl: 1 #ladder: ask_way #speak]
* {band <= 3} [すみません、駅までの道を教えてください。 #tone: warm #lvl: 2 #ladder: ask_way #speak #vocab: 道]
* {band >= 3} [お忙しいところすみません。駅へはどう行けばいいか、教えてもらえますか。 #tone: warm #lvl: 3 #ladder: ask_way #speak]
* {band == 4} [突然すみません。駅までの道を教えていただけないでしょうか。スマホの電池が切れてしまいまして。 #tone: warm #lvl: 4 #ladder: ask_way #speak #vocab: 道]
* [駅、どこ？ #tone: blunt #lvl: 1]
  ~ rel_aunty -= 1
  女の人：あら…まず「すみません」でしょう。 #explain: ask_a_stranger
-
女の人：駅？簡単ですよ。まっすぐ行って、銀行の角を左に曲がってください。5分ぐらいです。 #note: way=銀行の角を左 #vocab: まっすぐ #vocab: 角
-> check_loop

= check_loop
{stopping:
- 女の人：わかりました？ #loop: check_way #stretch #explain: say_it_back
- 女の人：どこで曲がるか、言ってみて。 #loop: check_way #stretch
}
* [はい、はい。 #tone: neutral #lvl: 1]
  女の人：本当？このへん、迷う人が多いのよ。
  -> check_loop
* [え？ #tone: blunt #lvl: 1]
  女の人：もう一度言いますね。まっすぐ、それから銀行の角を左。
  -> check_loop
+ {band == 1} [まっすぐ、銀行の角を左ですね。 #tone: warm #lvl: 1 #ladder: check_way #speak]
  -> correct
+ {band <= 2} [まっすぐ行って、銀行の角を左に曲がるんですね。 #tone: warm #lvl: 2 #ladder: check_way #speak #vocab: 曲がる]
  -> correct
+ {band >= 2} [確認ですが、まっすぐ行って、銀行の角を左、で合っていますか。 #tone: warm #lvl: 3 #ladder: check_way #speak]
  -> correct
+ {band >= 3} [このまままっすぐ進んで、銀行の角を左に曲がる、ということでよろしいでしょうか。 #tone: warm #lvl: 4 #ladder: check_way #speak #vocab: 曲がる]
  -> correct

= correct
~ rel_aunty += 1
女の人：そうそう！駅は銀行のとなりですよ。
「すみません」と言って、はっきり一つ質問して、道をくり返して確認しました。 #pattern: clarification #framework: excuse_ask_thank
-> DONE

=== ad2_the_station ===
まっすぐ歩きます。学校と、銀行と、お店があります。
-> way_check

= way_check
どこで曲がりますか。 #recall: way
* [銀行の角を右]
  右ではありません。メモを確認しましょう。 #explain: check_notes
  -> way_check
* [学校の角を左]
  学校ではありません。メモを確認しましょう。 #explain: check_notes
  -> way_check
+ [銀行の角を左 #correct]
  -> found

= found
駅に着きました。ホームで、さっきの女の人にまた会いました！
女の人：あら、着いたのね！
* {band <= 2} [はい！ありがとうございました！ #tone: warm #lvl: 1 #ladder: thank_stranger #speak]
* {band <= 3} [はい、本当にありがとうございました。とてもわかりやすかったです。 #tone: warm #lvl: 2 #ladder: thank_stranger #speak]
* {band >= 3} [おかげさまで、すぐにわかりました。ありがとうございます！ #tone: warm #lvl: 3 #ladder: thank_stranger #speak]
* {band == 4} [おかげさまで迷わずに来られました。教えていただかなければ、きっと迷っていたと思います。 #tone: warm #lvl: 4 #ladder: thank_stranger #speak]
* [はい。 #tone: blunt #lvl: 1]
  女の人：…そう。
-
女の人：よかった。気をつけてね！
友だちがあとで来ます。道を教えるメッセージを送りましょう。順番に並べてください。 #game: phrase_fit:directions_message
してもらったことに、具体的にお礼を言いました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
