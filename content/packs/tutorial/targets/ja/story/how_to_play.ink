// Hanashishou 話匠 — Start here / How to play (Japanese version). The guide is 師匠.

VAR band = 2

=== t1_chat ===
Hanashishouへようこそ！この短い練習で、使い方をひととおり紹介します。せりふの下の🦁をタップすると、いつでも説明が読めます。 #explain: tut_welcome
まず予想です。多くのシーンは、こんな予想から始まります。このチュートリアルでは、何をすると思いますか？ #predict: tut_predict
* [短い会話を練習する。 #correct]
* [文法のテストを受ける。]
* [ビデオを見る。]
-
師匠：こんにちは。ようこそ！私は獅子王（ししおう）です。今日はあなたの師匠として、案内をします。 #explain: tut_name
師匠：まずは簡単に、あいさつをしてみましょう。 #explain: tut_lines
* {band <= 2} [こんにちは。はじめまして。 #tone: neutral #lvl: 1 #ladder: tut_greet #speak #vocab: はじめまして]
* {band <= 3} [こんにちは！はじめまして。今日から始めました。 #tone: warm #lvl: 2 #ladder: tut_greet #speak #vocab: はじめまして]
* {band >= 3} [はじめまして！Hanashishouを使い始めたばかりです。よろしくお願いします。 #tone: warm #lvl: 3 #ladder: tut_greet #speak]
* {band == 4} [はじめまして。使い始めたばかりですので、ご案内を楽しみにしております。どうぞよろしくお願いいたします。 #tone: warm #lvl: 4 #ladder: tut_greet #speak #vocab: 楽しみ]
* [あ、どうも。 #tone: blunt #lvl: 1]
  師匠：ふむ。短くて、少し冷たいですね。トーンの表示を見てみましょう！ #explain: tut_tone
-
師匠：いいですね。せりふを選んで、声に出して言って、自分で評価しました。上のカードには、同じ内容のほかのレベルの言い方が出ています。 #explain: tut_choices
師匠：では、これを覚えておいてください。私の好きなお茶は、ジャスミン茶です。 #note: tea=ジャスミン茶 #explain: tut_notepad #vocab: お茶
-> ask_loop

= ask_loop
{stopping:
- 師匠：今度は、私に何か質問してみてください。興味を見せると、相手は喜びますよ。 #loop: tut_ask #stretch #explain: tut_loop
- 師匠：もう一度。私について、何か聞いてみてください。 #loop: tut_ask #stretch
}
* [はい。 #tone: neutral #lvl: 1]
  師匠：「はい」は質問ではありませんね！相手がもう一度聞いてきたら、まだ答えがうまくいっていないということです。 #explain: tut_loop
  -> ask_loop
* [わかりません。 #tone: neutral #lvl: 1]
  師匠：大丈夫。簡単な質問でいいですよ。
  -> ask_loop
+ {band == 1} [お元気ですか。 #tone: warm #lvl: 1 #ladder: tut_ask_back #speak]
  -> asked
+ {band <= 2} [先生になって、どのくらいですか。 #tone: warm #lvl: 2 #ladder: tut_ask_back #speak]
  -> asked
+ {band >= 2} [教えることの、どんなところが好きですか。 #tone: warm #lvl: 3 #ladder: tut_ask_back #speak]
  -> asked
+ {band >= 3} [差し支えなければ、教えることのどんなところに魅力を感じていらっしゃるか、伺ってもよろしいですか。 #tone: warm #lvl: 4 #ladder: tut_ask_back #speak #vocab: 差し支えなければ]
  -> asked

= asked
師匠：すばらしい質問です！生徒が自分の言葉を見つけるのを見るのが、大好きなんです。
あいさつをして、答えて、質問を返しました。よい会話のはじまりです。 #pattern: small_talk #framework: greet_name_detail
-> DONE

=== t2_tools ===
師匠：では、道具を使ってみましょう。まず、記憶のチェックです。
-> tea_check

= tea_check
師匠：私の好きなお茶は何でしたか？ #recall: tea
* [緑茶]
  師匠：おしい！上のメモ帳📝に、大事なことが残っています。見てみましょう。 #explain: tut_recall
  -> tea_check
* [テタリ]
  師匠：はは、テタリも好きですが、さっき言ったのとは違いますね。 #explain: tut_recall
  -> tea_check
+ [ジャスミン茶 #correct]
  師匠：そのとおり！よく聞いていましたね。
  -> game

= game
師匠：次はミニゲームです。言葉を順番にタップして、文を作ってください。 #game: sentence_builder:tut_builder_front #explain: tut_games
師匠：最後に、上のボタンです。⚙でシーンの途中でも設定を変えられます。Aaで文字が大きくなります。End（終了）で終わりにして、結果を見られます。 #explain: tut_options
師匠：シーンのあとは毎回、評価画面であなたのレベルと次の一歩がわかります。ホームでは、単語の練習、ランダムなシーン、フレームワーク集め、上達の記録も見られます。 #explain: tut_home
* {band <= 2} [ありがとうございました。よくわかりました。 #tone: warm #lvl: 1 #ladder: tut_thanks #speak]
* {band <= 3} [ありがとうございました！とても役に立ちました。 #tone: warm #lvl: 2 #ladder: tut_thanks #speak]
* {band >= 3} [ありがとうございます。とてもわかりやすくて、本番のシーンをやる準備ができました。 #tone: warm #lvl: 3 #ladder: tut_thanks #speak #vocab: 準備]
* {band == 4} [わかりやすいご案内を、ありがとうございました。おかげさまで、実際のシーンに挑戦する準備が整いました。 #tone: warm #lvl: 4 #ladder: tut_thanks #speak #vocab: 準備]
-
師匠：最後にもう一つ。次の画面で、レベルチェックをやってみてください。10分ぐらいです。あなたに合ったレベルを教えます。 #explain: tut_levelcheck
師匠：準備はできましたね。さあ、練習に行きましょう。間違いは、上達のもとですよ。
具体的にお礼を言いました。これでチュートリアルは終わりです！ #pattern: thanks #framework: thank_specific_impact
-> DONE
