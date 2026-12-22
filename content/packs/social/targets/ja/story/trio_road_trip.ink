// Hanashishou 話匠 — Social Life / All three / Road trip (Japanese version; singer, inventor, perfectionist)
// Three friends want three different trips: sum up and propose one plan; then clear up a rental desk's fuel policy.

VAR band = 2
VAR rel_family = 0

=== rt1_the_plan ===
チームの研修旅行。イベント係のミウ、IT担当の彩花、上司の高橋部長と、ドライブ旅行の計画を立てています。みんな一度に話しています。 #explain: about_family
ミウ：ライブ演奏があるところに寄りたいな。お願い！
彩花：道の駅も、変な看板も、全部寄りたい！巨大な像とか！
高橋部長：朝7時ちょうどに出発。休憩は最大2回。ラジオにはだれも触らないこと。
-> plan_loop

= plan_loop
{stopping:
- 彩花：巨大な大仏！これは絶対！ #loop: plan #stretch #explain: picking_sides
- 高橋部長：像のたびに止まっていたら、着くのは来年よ。 #loop: plan #stretch
- ミウ：えっと…だれか決めてくれない？ #loop: plan #stretch
}
* [みんなの好きなようにしてください。 #tone: neutral #lvl: 1]
  高橋部長：それは計画とは言わないわ。 #explain: picking_sides
  -> plan_loop
* [高橋部長が正しいです。 #tone: neutral #lvl: 1]
  彩花：やっぱり高橋部長の味方なんだ。 #explain: picking_sides
  -> plan_loop
+ {band == 1} [じゃあ、7時に出ましょう。音楽で1回、大仏で1回止まりましょう。いいですか。 #tone: warm #lvl: 1 #ladder: trip_plan #speak]
  -> agreed
+ {band <= 2} [じゃあ、朝7時に出発して、音楽のところで1回、大仏で1回止まるのはどうですか。 #tone: warm #lvl: 2 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 2} [部長は早く出たい、ミウは音楽、彩花は変な像ですね。7時に出て、それぞれ1回ずつ寄って、音楽はミウが選ぶのはどうですか。皆さん、それでいいですか。 #tone: warm #lvl: 3 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 3} [整理しますと、部長は早めの出発、ミウはライブ、彩花は最高に変な像。7時ちょうどに出発して寄り道は2回、BGMはミウに任せる、ということでいかがでしょうか。 #tone: warm #lvl: 4 #ladder: trip_plan #speak #vocab: 整理する]
  -> agreed

= agreed
~ rel_family += 1
高橋部長：2回。まあいいわ。
彩花：大仏は1回に数えるからね！
ミウ：やった！道中ずっと私のカラオケ曲ね！🎶
それぞれの希望をまとめて、一つの案を出し、みんなが賛成か確認しました。 #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== rt2_the_rental ===
朝6時45分、レンタカー店のカウンター。高橋部長が時間を計っています。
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
  彩花が小声で「満タン返しって何？」。あなたもわかりません。 #explain: check_unclear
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
高橋部長：で、返却はいつまで？延滞料なんて払わないわよ。 #recall: return
* [日曜日の18時]
  高橋部長：日曜日？一日早いわ。確認しなさい。 #explain: check_notes
  -> return_check
* [月曜日の12時]
  高橋部長：12時？もっと遅かったはずよ。メモを見なさい。 #explain: check_notes
  -> return_check
+ [月曜日の18時 #correct]
  高橋部長：月曜日の18時。よろしい。出発まであと4分よ。
  -> go

= go
お礼を言って出発しましょう。言葉を並べてください。 #game: sentence_builder:rental_thanks_front
{rel_family >= 1: ミウが音楽をかけ、彩花は最初の看板に手を振ります。高橋部長も、ほとんど笑顔です。|みんな車に乗りました。この平和がいつまで続くか…。}
立ち止まって、わからないことを言い、自分の理解を確かめました。 #pattern: clarification #framework: pause_ask_check
-> DONE
