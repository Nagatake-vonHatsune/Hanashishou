// Hanashishou 話匠 — Social Life / All three / Road trip (Japanese version; singer, inventor, perfectionist)
// Three friends want three different trips: sum up and propose one plan; then clear up a rental desk's fuel policy.

VAR band = 2
VAR rel_family = 0

=== rt1_the_plan ===
チームの研修旅行。イベント係のミク、IT担当のジンクス、上司のアズーラと、ドライブ旅行の計画を立てています。みんな一度に話しています。 #explain: about_family
ミク：ライブ演奏があるところに寄りたいな。お願い！ #explain: about_miku
ジンクス：道の駅も、変な看板も、全部寄りたい！巨大な像とか！ #explain: about_jinx
アズーラ：朝7時ちょうどに出発。休憩は最大2回。ラジオにはだれも触らないこと。 #explain: about_azula
-> plan_loop

= plan_loop
{stopping:
- ジンクス：巨大な大仏！これは絶対！ #loop: plan #stretch #explain: picking_sides
- アズーラ：像のたびに止まっていたら、着くのは来年よ。 #loop: plan #stretch
- ミク：えっと…だれか決めてくれない？ #loop: plan #stretch
}
* [みんなの好きなようにしてください。 #tone: neutral #lvl: 1]
  アズーラ：それは計画とは言わないわ。 #explain: picking_sides
  -> plan_loop
* [アズーラが正しいです。 #tone: neutral #lvl: 1]
  ジンクス：やっぱりアズーラの味方なんだ。 #explain: picking_sides
  -> plan_loop
+ {band == 1} [じゃあ、7時に出ましょう。音楽で1回、大仏で1回止まりましょう。いいですか。 #tone: warm #lvl: 1 #ladder: trip_plan #speak]
  -> agreed
+ {band <= 2} [じゃあ、朝7時に出発して、音楽のところで1回、大仏で1回止まるのはどうですか。 #tone: warm #lvl: 2 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 2} [アズーラさんは早く出たい、ミクは音楽、ジンクスは変な像ですね。7時に出て、それぞれ1回ずつ寄って、音楽はミクが選ぶのはどうですか。皆さん、それでいいですか。 #tone: warm #lvl: 3 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 3} [整理しますと、アズーラさんは早めの出発、ミクはライブ、ジンクスは最高に変な像。7時ちょうどに出発して寄り道は2回、BGMはミクに任せる、ということでいかがでしょうか。 #tone: warm #lvl: 4 #ladder: trip_plan #speak #vocab: 整理する]
  -> agreed

= agreed
~ rel_family += 1
アズーラ：2回。まあいいわ。
ジンクス：大仏は1回に数えるからね！
ミク：やった、BGM担当！🎶
それぞれの希望をまとめて、一つの案を出し、みんなが賛成か確認しました。 #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== rt2_the_rental ===
朝6時45分、レンタカー店のカウンター。アズーラが時間を計っています。
レンタカー：こちらがキーです。満タン返しでお願いします。返却は月曜日の18時までです。 #note: fuel=満タン返し #note: return=月曜日の18時 #explain: rental_terms
-> fuel_loop

= fuel_loop
{stopping:
- レンタカー：何かご質問はございますか。 #loop: fuel #stretch #explain: check_unclear
- レンタカー：…よろしいでしょうか。 #loop: fuel #stretch
}
* [質問はありません。 #tone: neutral #lvl: 1]
  本当は「満タン返し」の意味がよくわかりません。 #explain: check_unclear
  -> fuel_loop
* [はい、大丈夫です。 #tone: neutral #lvl: 1]
  ジンクスが小声で「満タン返しって何？」。あなたもわかりません。 #explain: check_unclear
  -> fuel_loop
+ {band == 1} [すみません、「満タン返し」は何ですか。いっぱいにして返しますか。 #tone: warm #lvl: 1 #ladder: check_policy #speak]
  -> clear
+ {band <= 2} [すみません、「満タン返し」がよくわからないんですが、ガソリンをいっぱいにして返すということですか。 #tone: warm #lvl: 2 #ladder: check_policy #speak]
  -> clear
+ {band >= 2} [すみません、「満タン返し」について教えていただけますか。ガソリンを満タンにしてから返す、という意味でしょうか。 #tone: warm #lvl: 3 #ladder: check_policy #speak #vocab: 満タン]
  -> clear
+ {band >= 3} [念のため確認させてください。「満タン返し」というのは、今満タンなので、満タンにして返却し、そうでない場合は料金がかかる、ということでしょうか。 #tone: warm #lvl: 4 #ladder: check_policy #speak #vocab: 返却]
  -> clear

= clear
レンタカー：はい、そのとおりです。今は満タンですので、満タンにしてお返しください。そうでない場合は、ガソリン代をいただきます。
-> return_check

= return_check
アズーラ：で、返却はいつまで？延滞料なんて払わないわよ。 #recall: return
* [日曜日の18時]
  アズーラ：日曜日？一日早いわ。確認しなさい。 #explain: check_notes
  -> return_check
* [月曜日の12時]
  アズーラ：12時？もっと遅かったはずよ。メモを見なさい。 #explain: check_notes
  -> return_check
+ [月曜日の18時 #correct]
  アズーラ：月曜日の18時。よろしい。出発まであと4分よ。
  -> go

= go
お礼を言って出発しましょう。言葉を並べてください。 #game: sentence_builder:rental_thanks_front
{rel_family >= 1: ミクが音楽をかけ、ジンクスは最初の看板に手を振ります。アズーラも、ほとんど笑顔です。|みんな車に乗りました。この平和がいつまで続くか…。}
立ち止まって、わからないことを言い、自分の理解を確かめました。 #pattern: clarification #framework: pause_ask_check
-> DONE
