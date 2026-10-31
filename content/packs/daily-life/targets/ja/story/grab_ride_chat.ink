// Hanashishou 話匠 — Daily Life / Getting around / The chatty driver (Japanese version)
// Localised to Japan: a chatty taxi driver keeps talking as your turn comes up. Steer back in time.

VAR band = 2
VAR rel_driver = 0

=== gr1_small_talk ===
タクシーで会議に向かっています。会社は、ガソリンスタンドのすぐ先にある背の高い青いビルです。 #note: landmark=ガソリンスタンド #vocab: ガソリンスタンド
運転手：お客さん、どちらからですか。東京は初めて？ #explain: driver_small_talk
* {band <= 2} [マレーシアから来ました。今、東京に住んでいます。 #tone: neutral #lvl: 1 #ladder: where_from #speak]
* {band <= 3} [マレーシアから来たんですが、東京に住んで一年になります。 #tone: warm #lvl: 2 #ladder: where_from #speak]
  ~ rel_driver += 1
* {band >= 3} [出身はマレーシアです。一年前に引っ越してきたので、東京もだいぶ地元みたいになってきました。 #tone: warm #lvl: 3 #ladder: where_from #speak #vocab: 出身]
  ~ rel_driver += 1
* {band == 4} [もともとはマレーシアなんですが、こちらに来てもう一年です。ラーメンについて一家言持つくらいには慣れましたよ！ #tone: warm #lvl: 4 #ladder: where_from #speak]
  ~ rel_driver += 1
* [マレーシア。 #tone: blunt #lvl: 1]
  運転手：あ、そうですか。 #explain: one_word_answers
-
-> drift

= drift
{stopping:
- 運転手：マレーシア！うちの娘、クアラルンプールに留学してるんですよ。毎日暑いって言ってます。 #loop: steer #stretch #explain: diversions
- 運転手：それに食べ物！毎晩ナシレマの写真を送ってくるんです。おなかすいちゃって。 #loop: steer #stretch
- 運転手：来年、会いに行きたいんですよ。向こうは雨季ってあるんですか。傘、持っていかないとなあ… #loop: steer #stretch
- 運転手：…あ、すみません、しゃべりすぎですね！どこまででしたっけ？ #loop: steer #stretch
}
* [そうですね。 #tone: neutral #lvl: 1]
  ガソリンスタンドがどんどん近づいてきます。 #explain: steer_back_politely
  -> drift
* [ははは。 #tone: neutral #lvl: 1]
  もうすぐです。運転手はスピードを落としていません。 #explain: steer_back_politely
  -> drift
* [止めて！止めてください！ #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  運転手が急ブレーキをかけました。後ろの車がクラクションを鳴らします。 #explain: steer_back_politely
  -> drift
+ {band == 1} [すみません、ガソリンスタンドの先です。そこで左に曲がってください。 #tone: warm #lvl: 1 #ladder: direct_turn #speak]
  -> turned
+ {band <= 2} [あ、すみません！会社はガソリンスタンドのすぐ先の、左側なんです。 #tone: warm #lvl: 2 #ladder: direct_turn #speak]
  -> turned
+ {band >= 2} [お話の途中ですみません。ガソリンスタンドのすぐ先の青いビルなので、左の車線に入っていただけますか。 #tone: warm #lvl: 3 #ladder: direct_turn #speak #vocab: 車線]
  -> turned
+ {band >= 3} [お話の腰を折ってすみません！ガソリンスタンドを過ぎてすぐの青いビルなので、左車線に寄っていただけると助かります。 #tone: warm #lvl: 4 #ladder: direct_turn #speak #vocab: 話の腰を折る]
  -> turned

= turned
~ rel_driver += 1
運転手：あっ、はいはい！言ってもらってよかった。左ですね。
ていねいに話をさえぎり、目印を伝えて、してほしいことを言いました。 #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== gr2_the_turn ===
タクシーがビルの近くでスピードを落とします。
-> landmark_check

= landmark_check
運転手：ここですか。それとも次のところ？ #recall: landmark
* [神社の先]
  あたりを見ても、神社はありません。メモを見てみましょう。 #explain: check_notes
  -> landmark_check
* [ショッピングモールの先]
  ショッピングモールは反対方向です。メモを見てみましょう。 #explain: check_notes
  -> landmark_check
+ [ガソリンスタンドのすぐ先 #correct]
  運転手：ガソリンスタンドのすぐ先ですね。了解です。
  -> goodbye

= goodbye
止めてもらいましょう。言葉を並べて作ります。 #game: sentence_builder:ride_stop_front
* {band <= 2} [ありがとうございました！マレーシア旅行、楽しんでください！ #tone: warm #lvl: 1 #ladder: end_ride #speak]
* {band <= 3} [ありがとうございました！マレーシア、楽しんでくださいね。傘を忘れないでください！ #tone: warm #lvl: 2 #ladder: end_ride #speak]
* {band >= 3} [ありがとうございました、楽しかったです。娘さんによろしくお伝えください。雨季の傘もお忘れなく！ #tone: warm #lvl: 3 #ladder: end_ride #speak]
* {band == 4} [お話しできて楽しかったです。すてきな旅になりますように。向こうのスコールは本当にすごいので、折りたたみ傘は必須ですよ。 #tone: warm #lvl: 4 #ladder: end_ride #speak]
* [じゃ。 #tone: neutral #lvl: 1]
  運転手：はい、どうも。
-
{rel_driver >= 2: 運転手：ありがとうございます！会議、がんばってくださいね！|運転手：ありがとうございました。}
温かく終わり、相手が話してくれたことを覚えていました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
