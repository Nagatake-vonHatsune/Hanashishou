// Hanashishou 話匠 — Social Life / Special guests / 屋上の花火 (Japanese version)

VAR band = 2
VAR rel_inventor = 0

=== j1_the_box ===
土曜日の夕方、あなたが幹事をしているマンションの屋上パーティーの1時間前。花火を作っている小さな花火屋さんが、自ら到着しました。大きな笑顔と、大きな箱。箱の中身は何でしょう？ #predict: maker_box #explain: about_maker
* [自分で作った花火 #correct]
* [誕生日ケーキ]
* [本の山]
-
花火職人：どうも、花火屋です！パーティー用に、多めに作ってきたよ！手作りで、キラキラ増量。ちょっとキッチンで試してもいいよね？ #vocab: 花火
-> safety_loop

= safety_loop
{stopping:
- 花火職人：大丈夫だって、ちょっとドカンってなるだけ！キッチン、いい？ #loop: safety #stretch
- 花火職人：キッチンでもベランダでも、変わんないでしょ？ #loop: safety #stretch
- 花火職人：わかった、わかった。じゃあ、どこならいいの？ #loop: safety #stretch
}
* [だめ！持って帰って！ #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  花火職人：…ふーん。じゃあ、おもちゃ持って帰るよ。 #explain: maker_feelings
  -> safety_loop
* [ええと…いいよ… #tone: neutral #lvl: 1]
  キッチンの天井が燃えるところを想像しました。今のうちに言っておくほうがいいです。 #explain: dont_agree_if_you_cant
  -> safety_loop
+ {band == 1} [キッチンはだめです。外ならいいです。 #tone: warm #lvl: 1 #ladder: set_condition #speak]
  -> deal
+ {band <= 2} [わあ、ありがとう！でも、家の中はやめてね。外でやってくれる？ #tone: warm #lvl: 2 #ladder: set_condition #speak]
  ~ rel_inventor += 1
  -> deal
+ {band >= 2} [すごくきれいそう！向かいの公園でやらない？キッチンは狭すぎるから。 #tone: warm #lvl: 3 #ladder: set_condition #speak]
  ~ rel_inventor += 1
  -> deal
+ {band >= 3} [作ってきてくれたなんて、すごくうれしい！じゃあ、みんなが集まる9時に、公園でやろうよ。ただ、カーテンの近くには絶対に持っていかないって約束してね。 #tone: warm #lvl: 4 #ladder: set_condition #speak #vocab: 約束]
  ~ rel_inventor += 1
  -> deal

= deal
花火職人：決まり！公園で、9時、カーテンには近づかない。指切りげんまん！ #note: show=9時 #note: spot=公園 #vocab: 決まり
お願いの言い方を練習しましょう。言葉を順番に並べてください。 #game: sentence_builder:maker_outside_front
アイデアには賛成し、はっきりした条件をつけました。 #pattern: negotiation #framework: yes_with_condition
-> DONE

=== j2_showtime ===
パーティーは盛り上がっています。8時55分、お客さんたちが花火のことを聞き始めました。
-> show_check

= show_check
お客さん：花火って何時から？ #recall: show
* [8時]
  メモを見直しました。もっと遅い時間です。 #explain: check_notes
  -> show_check
* [10時]
  メモを見直しました。もっと早い時間です。 #explain: check_notes
  -> show_check
+ [9時 #correct]
  そうです、9時に公園で。みんなを連れて道を渡ります。
  -> after

= after
花火が夜空いっぱいに広がります。金色、緑、そしてあなたの名前の形の花火。みんなが歓声を上げました。そのあと、花火職人が急に静かになってやってきました。
花火職人：ねえ…やりすぎだった？正直に言って。 #explain: maker_honest
* {band <= 2} [すごくよかったです。本当にありがとう。 #tone: warm #lvl: 1 #ladder: reassure_friend #speak]
* {band <= 3} [最高だったよ！みんな喜んでた。ありがとう。 #tone: warm #lvl: 2 #ladder: reassure_friend #speak]
  ~ rel_inventor += 1
* {band >= 3} [正直に言うとね、今夜いちばんよかったのは花火だよ。作ってきてくれて、ありがとう。 #tone: warm #lvl: 3 #ladder: reassure_friend #speak #vocab: 正直に言うと]
  ~ rel_inventor += 1
* {band == 4} [正直、パーティーの一番の見どころだったよ。あれだけ手間をかけて作ってくれたのが、みんなにも伝わってた。 #tone: warm #lvl: 4 #ladder: reassure_friend #speak #vocab: 見どころ]
  ~ rel_inventor += 1
* [うん、ちょっとやりすぎ。 #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  花火職人：…あ、そう。 #explain: maker_honest
-
{rel_inventor >= 2: 花火職人：へへ。次は、みんなの名前の花火を作るよ。公園でね。約束！|花火職人：ふーん。ならいいけど。}
正直に、やさしく答えて、何がよかったかを伝えました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
