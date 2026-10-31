// Hanashishou 話匠 — Daily Life / Eating out / The food allergy (Japanese version)
// Localised to Japan: telling the staff at a Thai restaurant about a peanut allergy, then sending back a dish with peanuts on top.

VAR band = 2
VAR rel_waiter = 0

=== fa1_ordering ===
同僚と、タイ料理のお店に来ました。あなたはピーナッツのアレルギーがあります。少しでも食べると、のどがはれてしまいます。
タイ料理店：ご注文はお決まりですか。
* {band <= 2} [はい。ピーナッツが食べられません。ピーナッツがない料理はどれですか。 #tone: neutral #lvl: 1 #ladder: say_allergy #speak]
* {band <= 3} [はい。でも、ピーナッツのアレルギーがあるんですが、入っていない料理はどれですか。 #tone: warm #lvl: 2 #ladder: say_allergy #speak]
* {band >= 3} [注文の前に、お伝えしておきたいんですが、ピーナッツのアレルギーがあるんです。食べられる料理はどれでしょうか。 #tone: warm #lvl: 3 #ladder: say_allergy #speak]
* {band == 4} [注文の前に申し上げておきたいのですが、ピーナッツのアレルギーがありまして、わりと重いほうなんです。どの料理なら大丈夫でしょうか。 #tone: warm #lvl: 4 #ladder: say_allergy #speak]
* [ピーナッツ、だめ。 #tone: blunt #lvl: 1]
  タイ料理店：ピーナッツ…何がでしょうか。 #explain: one_word_answers
-
タイ料理店：パッタイとサテにはピーナッツが入っています。パイナップルチャーハンなら大丈夫ですよ。 #note: safe=パイナップルチャーハン
-> little_loop

= little_loop
{stopping:
- 店員：でも、パッタイのピーナッツはほんの少しですよ。よけて食べれば大丈夫じゃないですか。 #loop: little #stretch #explain: allergy_firm
- 店員：本当にちょっとだけなんですよ。たいていの方は平気です。 #loop: little #stretch
}
* [じゃあ、よけて食べます。 #tone: neutral #lvl: 1]
  思い出してください。少しでも、のどがはれます。よけるだけでは足りません。 #explain: allergy_firm
  -> little_loop
* [たぶん大丈夫です。 #tone: neutral #lvl: 1]
  大丈夫ではありません。自分の体のことです。はっきり言いましょう。 #explain: allergy_firm
  -> little_loop
+ {band == 1} [すみません、少しでもだめです。パイナップルチャーハンをお願いします。 #tone: warm #lvl: 1 #ladder: insist_allergy #speak]
  -> ordered
+ {band <= 2} [すみません、少しでも危ないんです。パイナップルチャーハンをお願いします。 #tone: warm #lvl: 2 #ladder: insist_allergy #speak]
  -> ordered
+ {band >= 2} [ありがとうございます。でも、ほんの少しでも具合が悪くなってしまうので、パイナップルチャーハンにします。ピーナッツはまったくなしでお願いします。 #tone: warm #lvl: 3 #ladder: insist_allergy #speak]
  -> ordered
+ {band >= 3} [お気づかいありがとうございます。ただ、本当のアレルギーなので、微量でも病院に行くことになりかねないんです。パイナップルチャーハンをお願いします。厨房にも伝えていただけますか。 #tone: warm #lvl: 4 #ladder: insist_allergy #speak #vocab: 微量]
  -> ordered

= ordered
~ rel_waiter += 1
タイ料理店：かしこまりました。厨房に、ピーナッツなしと伝えます。
ていねいに、でも「少しだけ」で事実を変えさせませんでした。 #pattern: refusal #framework: polite_correction
-> DONE

=== fa2_the_dish ===
20分後、料理が来ました。お皿の上に、くだいたピーナッツがかかっています。 #vocab: くだく
-> dish_check

= dish_check
何か言う前に確認しましょう。何を注文しましたか。 #recall: safe
* [パッタイ]
  いいえ、それはピーナッツ入りです。注文していません。メモを確認しましょう。 #explain: check_notes
  -> dish_check
* [サテ]
  いいえ、それはピーナッツソースでした。メモを確認しましょう。 #explain: check_notes
  -> dish_check
+ [パイナップルチャーハン #correct]
  そうです、パイナップルチャーハンです。なのに、ピーナッツがかかっています。
  -> send_back

= send_back
* {band <= 2} [すみません。これ、ピーナッツがあります。食べられません。 #tone: warm #lvl: 1 #ladder: send_back #speak]
* {band <= 3} [すみません、これにピーナッツがかかっているんですが。アレルギーのこと、お伝えしたんですが…。 #tone: warm #lvl: 2 #ladder: send_back #speak]
* {band >= 3} [お忙しいところすみません。上にくだいたピーナッツがかかっているんです。注文のときにアレルギーのことをお伝えしたんですが。 #tone: warm #lvl: 3 #ladder: send_back #speak]
* {band == 4} [お手数をおかけしてすみません。こちら、くだいたピーナッツがかかっておりまして。注文の際にアレルギーのことは申し上げたのですが…。 #tone: warm #lvl: 4 #ladder: send_back #speak]
-
タイ料理店：申し訳ございません！厨房がいつもかけてしまうんです。
作り直してもらいましょう。言葉を順番に並べてください。 #game: sentence_builder:allergy_new_front
タイ料理店：かしこまりました。ピーナッツなしで作り直して、わたしが確認してからお持ちします。
問題を伝え、前に言ったことを示して、してほしいことを一つはっきり頼みました。 #pattern: complaint #framework: problem_proof_request
-> DONE
