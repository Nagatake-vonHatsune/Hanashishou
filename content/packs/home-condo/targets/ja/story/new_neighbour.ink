// Hanashishou 話匠 — Home and Condo / The new neighbour (Japanese version)
// Localised to Japan: 引っ越しのあいさつ to the neighbour, then ごみの分別 and collection days.

VAR band = 2
VAR rel_hassan = 0

=== nb1_hello ===
先週、1203号室に引っ越してきました。引っ越しのあいさつ用に、タオルを用意してあります。エレベーターホールで、隣の1202号室の人に会いました。最初にどうするのがいいでしょう？ #predict: greet_first #explain: ja_hikkoshi #vocab: 引っ越す
* [あいさつをして、名前と部屋番号を言う。 #correct]
* [すぐにごみのルールを聞く。]
* [会釈だけして、エレベーターを待つ。]
-
中島：あ、こんにちは。1203号室に越してこられた方ですよね？ #explain: ja_kosareta
* {band <= 2} [はい。リーです。1203号室です。よろしくお願いします。 #tone: neutral #lvl: 1 #ladder: introduce_self #speak]
* {band <= 3} [はい、リーです。先週1203号室に引っ越してきました。よろしくお願いします。 #tone: warm #lvl: 2 #ladder: introduce_self #speak #vocab: 引っ越す]
  ~ rel_hassan += 1
* {band >= 3} [はい、そうです。先週1203号室に引っ越してきたリーと申します。どうぞよろしくお願いします。 #tone: warm #lvl: 3 #ladder: introduce_self #speak]
  ~ rel_hassan += 1
* {band == 4} [はい、先週1203号室に越してまいりましたリーと申します。まだ慣れないことばかりですが、どうぞよろしくお願いいたします。 #tone: warm #lvl: 4 #ladder: introduce_self #speak #vocab: 慣れる]
  ~ rel_hassan += 1
* [はい。 #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  中島：…あ、そうですか。よろしく。
-
中島：中島です。1202号室です。こちらこそ、よろしくお願いします。どちらからいらしたんですか？ #note: neighbour=中島 #remember: neighbour=中島 #explain: small_talk_questions
* {band <= 2} [マレーシアから来ました。東京の会社で働いています。 #tone: neutral #lvl: 1 #ladder: small_talk_answer #speak]
* {band <= 3} [マレーシアのクアラルンプールから来ました。新宿の会社で働いています。 #tone: warm #lvl: 2 #ladder: small_talk_answer #speak]
* {band >= 3} [クアラルンプールから来ました。新宿の会社に勤めています。中島さんは、こちらは長いんですか。 #tone: warm #lvl: 3 #ladder: small_talk_answer #speak #vocab: 勤める]
* {band == 4} [出身はクアラルンプールです。会社の転勤で、1か月ほど前に日本に来ました。中島さんは、こちらにお住まいになって長いんですか。 #tone: warm #lvl: 4 #ladder: small_talk_answer #speak #vocab: 転勤]
-
中島：マレーシアですか、いいですね。ここに住んでもう5年になります。何かあったら、いつでも声をかけてくださいね。 #vocab: 声をかける
あいさつをして、名前とひとことを伝え、会話を続けました。 #pattern: small_talk #framework: greet_name_detail
-> DONE

=== nb2_rubbish ===
その夜、台所のごみ箱がいっぱいになりました。でも、ごみをいつ、どこに出せばいいかわかりません。中島さんの部屋のチャイムを鳴らしました。 #vocab: ごみ
中島：はい。あ、リーさん。どうしました？
-> rubbish_loop

= rubbish_loop
{stopping:
- 中島：何かお困りですか？ #loop: rubbish #stretch
- 中島：ごめんなさい、何のことでしょう。燃えるごみ？それとも資源ごみ？ #loop: rubbish #stretch #vocab: 資源ごみ
}
* [ごみ。どこ？ #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  中島：ええと…燃えるごみですか？資源ごみですか？ #explain: vague_home
  -> rubbish_loop
* [夜分に本当にすみません！本当に、本当にすみません！ #tone: formal #lvl: 1]
  中島：いえいえ、まだ8時ですから大丈夫ですよ。何でしょう？ #explain: apology_brief
  -> rubbish_loop
+ {band == 1} [ごみはどこに出しますか。 #tone: neutral #lvl: 1 #ladder: ask_rules #speak]
  -> rules
+ {band <= 2} [すみません、ごみはどこに出せばいいですか。 #tone: warm #lvl: 2 #ladder: ask_rules #speak]
  ~ rel_hassan += 1
  -> rules
+ {band >= 2} [お忙しいところすみません。ごみの出し方と、資源ごみの日を教えていただけますか。 #tone: warm #lvl: 3 #ladder: ask_rules #speak]
  ~ rel_hassan += 1
  -> rules
+ {band >= 3} [夜分にすみません。まだこのマンションのことがよくわからなくて。ごみの置き場所と、分別のルールを教えていただけないでしょうか。 #tone: warm #lvl: 4 #ladder: ask_rules #speak #vocab: 分別]
  ~ rel_hassan += 1
  -> rules

= rules
中島：燃えるごみは月曜と木曜、資源ごみは水曜日です。朝8時までに、1階の駐車場の横のごみ置き場に出してくださいね。 #note: rubbish=月曜と木曜 #note: recycling=水曜日 #explain: ja_gomi #vocab: 燃えるごみ #vocab: ごみ置き場
-> day_check

= day_check
火曜日の夜、びんとかんがたまりました。資源ごみの日は何曜日でしたか？ #recall: recycling
* [木曜日]
  メモを見直しました。中島さんはそう言っていませんでした。 #explain: check_notes
  -> day_check
* [土曜日]
  メモを見直しました。中島さんはそう言っていませんでした。 #explain: check_notes
  -> day_check
+ [水曜日 #correct]
  そうです、水曜日。明日の朝8時までに出します。
  -> thanks

= thanks
中島さんにお礼のメッセージを送りましょう。言葉を順番に並べてください。 #game: sentence_builder:neighbour_thanks_front
{rel_hassan >= 2: 中島：どういたしまして。また何かあったら、遠慮なくどうぞ。|中島：いえいえ。}
時間を取らせることを短くわびて、はっきり質問し、お礼を言いました。 #pattern: clarification #framework: excuse_ask_thank
-> DONE
