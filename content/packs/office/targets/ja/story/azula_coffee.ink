// Hanashishou 話匠 — Office / Small talk / Coffee with the chairperson (Japanese version, Core, cameo)
// Small talk with the chairperson in the 給湯室: let her go first, answer "What are you working on?" with one clear thing, then confirm her request in keigo.

VAR band = 2
VAR rel_azula = 0

=== ac1_the_pantry ===
午後3時、給湯室。コーヒーマシンの次はあなたの番です。うしろを見ると、アズーラ会長が待っていました。 #vocab: 給湯室
* {band <= 2} [どうぞ、お先に。 #tone: warm #lvl: 1 #ladder: offer_turn #speak]
* {band <= 3} [会長、お先にどうぞ。 #tone: warm #lvl: 2 #ladder: offer_turn #speak #vocab: お先にどうぞ]
* {band >= 3} [あ、お先にどうぞ。わたしは急いでいませんので。 #tone: warm #lvl: 3 #ladder: offer_turn #speak #vocab: お先にどうぞ]
* {band == 4} [会長、どうぞお先に。わたくしは急ぎませんので。 #tone: warm #lvl: 4 #ladder: offer_turn #speak]
* [わたしが先です。 #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  アズーラ会長：…そのようですね。 #explain: let_them_go_first
-
アズーラ会長：ありがとう。あなたは開発部でしたね。
-> project_loop

= project_loop
{stopping:
- アズーラ会長：最近は、どんな仕事をしているのですか。 #loop: project #stretch #explain: answer_with_one_thing
- アズーラ会長：それで、いちばん大きな仕事は？ #loop: project #stretch
}
* [いろいろです。 #tone: neutral #lvl: 1]
  アズーラ会長：「いろいろ」では、何もわかりません。一つ選びなさい。 #explain: answer_with_one_thing
  -> project_loop
* [ふつうの仕事です。 #tone: neutral #lvl: 1]
  アズーラ会長：「ふつうの仕事」というものはありません。
  -> project_loop
+ {band == 1} [新しい予約アプリです。テストをしています。 #tone: warm #lvl: 1 #ladder: say_project #speak]
  -> request
+ {band <= 2} [新しい予約アプリのテストをしています。来月リリースです。 #tone: warm #lvl: 2 #ladder: say_project #speak]
  -> request
+ {band >= 2} [主に新しい予約アプリです。来月のリリースに向けて、ユーザーテストをしております。会長は、お忙しい一週間でしたか。 #tone: warm #lvl: 3 #ladder: say_project #speak]
  -> request
+ {band >= 3} [主に新しい予約アプリを担当しております。来月のリリースに向けて、ユーザーテストを進めているところです。会長も、今週はお忙しかったのではありませんか。 #tone: warm #lvl: 4 #ladder: say_project #speak]
  -> request

= request
~ rel_azula += 1
アズーラ会長：いつもどおり忙しいですよ。来月…いいでしょう。金曜日までにA4一枚の報告書を送ってください。 #note: update=金曜日までにA4一枚
会長はコーヒーを持って出ていきました。一つのことをはっきり答えて、くわしく話し、相手にも聞きました。 #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== ac2_the_corridor ===
木曜日の午後。廊下でアズーラ会長とすれちがいました。
アズーラ会長：ああ。わたしの報告書。
-> update_check

= update_check
アズーラ会長は何を頼みましたか。 #recall: update
* [月曜日までにA4二枚]
  もっと短く、もっと早くです。メモを確認しましょう。 #explain: check_notes
  -> update_check
* [木曜日までにA4一枚]
  今日がもう木曜日です。その日ではありません。メモを確認しましょう。 #explain: check_notes
  -> update_check
+ [金曜日までにA4一枚 #correct]
  -> confirm

= confirm
* {band <= 2} [はい。金曜日までに、A4一枚です。 #tone: warm #lvl: 1 #ladder: confirm_update #speak]
* {band <= 3} [はい、金曜日までにA4一枚の報告書を送ります。 #tone: warm #lvl: 2 #ladder: confirm_update #speak]
* {band >= 3} [はい、順調です。金曜日の朝までに、A4一枚の報告書をお送りします。 #tone: warm #lvl: 3 #ladder: confirm_update #speak #vocab: 順調]
* {band == 4} [順調に進んでおります。金曜日の朝一番に、A4一枚の報告書をメールでお送りいたします。 #tone: warm #lvl: 4 #ladder: confirm_update #speak #vocab: 順調]
* [はい、はい。 #tone: blunt #lvl: 1]
  アズーラ会長：「はい」が二回だと、「いいえ」に聞こえますよ。
-
アズーラ会長：よろしい。電車の中で読みます。
あとで返事をしましょう。言葉を順番に並べてください。 #game: sentence_builder:azula_reply_front
報告書を書きましょう。順番に並べてください。 #game: phrase_fit:azula_update_email
何を、どのくらい、いつまでに、をくり返して確認しました。 #pattern: clarification #framework: summarise_and_check
-> DONE
