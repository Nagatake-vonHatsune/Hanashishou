// Hanashishou 話匠 — Social Life / All three / Movie night (Japanese version; singer, inventor, perfectionist)
// Choose a film for four people with three opinions, then buy seats together at a busy cinema.

VAR band = 2
VAR rel_family = 0

=== mv1_which_film ===
金曜日の仕事のあと。同僚四人で映画を一本。映画館の前にいます。 #explain: about_family
ミク：ミュージカル！最後にみんなで歌うんだよ！
ジンクス：アクションのやつ。最初の5分で街がまるごと爆発するの！
アズーラ：チェスの名人のドキュメンタリー。知的な選択はそれだけよ。
ミク：あなたが決めて！いちばん公平だから。 #explain: picking_sides
-> film_loop

= film_loop
{stopping:
- ジンクス：爆発。爆発って言って。 #loop: film #stretch
- アズーラ：慎重に選びなさい。 #loop: film #stretch
}
* [どれでもいいです。 #tone: neutral #lvl: 1]
  ミク：みんなそう言うの！お願い、選んで！ #explain: give_an_opinion
  -> film_loop
* [全部つまらないです。 #tone: blunt #lvl: 1]
  ~ rel_family -= 1
  ジンクス：うわ、きびしい。 #explain: give_an_opinion
  -> film_loop
+ {band == 1} [今日はミュージカルを見ましょう。来週はアクションです。いいですか。 #tone: warm #lvl: 1 #ladder: film_choice #speak]
  -> chosen
+ {band <= 2} [今日はミクの番だから、ミュージカルにしませんか。来週はジンクスが選んで。どうですか。 #tone: warm #lvl: 2 #ladder: film_choice #speak]
  -> chosen
+ {band >= 2} [今日はミュージカルはどうですか。ミクはずっと選んでいなかったので。来週はジンクス、その次はアズーラさんの番。どう思いますか。 #tone: warm #lvl: 3 #ladder: film_choice #speak]
  -> chosen
+ {band >= 3} [私はミュージカルに一票です。ミクは久しく選んでいませんし。そのあとは順番で、来週ジンクス、再来週アズーラさん。それでいかがでしょうか。 #tone: warm #lvl: 4 #ladder: film_choice #speak #vocab: 一票]
  -> chosen

= chosen
~ rel_family += 1
ジンクス：来週は爆発ね。約束だよ。
アズーラ：その次はチェス。当然よ。
自分の意見と理由を言い、みんながどう思うか聞きました。 #pattern: small_talk #framework: opinion_reason_invite
-> DONE

=== mv2_the_counter ===
チケット売り場で。ミュージカルはあと15分で始まります。
映画館：いらっしゃいませ。どの作品を、何名様ですか。
* {band <= 2} [ミュージカルを4枚ください。隣の席がいいです。 #tone: neutral #lvl: 1 #ladder: buy_tickets #speak]
* {band <= 3} [20時のミュージカルを4枚お願いします。並んで座れますか。 #tone: warm #lvl: 2 #ladder: buy_tickets #speak]
* {band >= 3} [20時のミュージカルを4枚お願いできますか。できれば4人並びで、真ん中あたりがいいんですが。 #tone: warm #lvl: 3 #ladder: buy_tickets #speak]
* {band == 4} [20時からのミュージカルを4名分お願いします。可能でしたら4席並びで、中央付近ですと助かります。 #tone: warm #lvl: 4 #ladder: buy_tickets #speak]
* [4枚。ミュージカル。 #tone: blunt #lvl: 1]
  映画館：…はい。 #explain: one_word_answers
-
映画館：申し訳ございません、真ん中に4席並びの空きがございません。K列なら端に4席並びがございます。またはF列で2席ずつになります。 #note: row=K列 #explain: cinema_seats
* {band <= 2} [K列をお願いします。一緒に座りたいです。 #tone: warm #lvl: 1 #ladder: choose_seats #speak]
* {band <= 3} [K列でいいです。みんなで並んで座りたいので。 #tone: warm #lvl: 2 #ladder: choose_seats #speak]
* {band >= 3} [K列でお願いします。見やすさより、並んで座れるほうが大事なので。 #tone: warm #lvl: 3 #ladder: choose_seats #speak #vocab: 見やすさ]
* {band == 4} [では、K列でお願いいたします。私たちにとっては、眺めより一緒に座れることのほうが大切ですので。 #tone: warm #lvl: 4 #ladder: choose_seats #speak]
-
-> row_check

= row_check
ジンクス：ポップコーン買ってきた！何列だっけ？ #recall: row
* [F列]
  ジンクス：F？それは2席ずつのほうでしょ。確認して。 #explain: check_notes
  -> row_check
* [A列]
  ジンクス：A列？最前列？首が痛くなるよ！メモ見て。 #explain: check_notes
  -> row_check
+ [K列 #correct]
  ジンクス：K！端っこ。ポップコーン投げるのにぴったり。うそだよ！
  -> enjoy

= enjoy
みんなに場所を伝えましょう。言葉を並べてください。 #game: sentence_builder:cinema_row_front
{rel_family >= 1: ミュージカルの最後、ミクが一緒に歌います。ジンクスも。アズーラは歌っていないふりをしていますが、足がリズムを刻んでいます。|映画が始まりました。2時間、みんな静かです。}
詳しい希望をつけて頼み、それが無理なときは賢く選びました。 #pattern: request #framework: order_item_detail
-> DONE
