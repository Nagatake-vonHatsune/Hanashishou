// Hanashishou 話匠 — Social Life / Special guests / チームの夕食 (Japanese version)

VAR band = 2
VAR rel_family = 0

=== f1_planning ===
チームのイベント係のミウに、日曜日のチームの夕食の計画を手伝ってほしいと頼まれました。IT担当の彩花と、上司の高橋部長も一緒です。みんな仲はいいのですが、意見はめったに合いません。あなたはどうするのがいいでしょう？ #predict: mediator #explain: about_family
* [みんなの話を聞いて、全員の案が少しずつ入った計画を提案する。 #correct]
* [一人の案を選ぶ。]
* [かかわらない。]
-
高橋部長：夕食は18時ちょうど。コース料理を三品。席順も決める。当然でしょう。
彩花：つまんない！屋上でバーベキュー。花火つき。当然でしょ。
ミウ：それから、ごはんのあとにみんなで歌いたいな！でも、みんなやりたいことがばらばらで…。手伝ってくれる？ #vocab: 手伝う
-> mediate_loop

= mediate_loop
{stopping:
- 高橋部長：それで？どちらの案がいいの？ #loop: mediate #stretch
- 彩花：選んで！あたしを選んで！ #loop: mediate #stretch
- ミウ：どうしたらいいと思う？ #loop: mediate #stretch
}
* [高橋部長の案がいちばんです。 #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  彩花：うげ。そりゃそうだよね。 #explain: picking_sides
  -> mediate_loop
* [彩花の案！花火！ #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  高橋部長：信じられない。 #explain: picking_sides
  -> mediate_loop
* [わかりません。決めてください。 #tone: neutral #lvl: 1]
  ミウ：うーん…でも、あなたに聞いたんだよ！ #explain: picking_sides
  -> mediate_loop
+ {band == 1} [18時に夕食。それから屋上でデザート。それから歌。 #tone: warm #lvl: 1 #ladder: combine_plans #speak]
  -> agreed
+ {band <= 2} [18時に夕食を食べて、それから屋上でデザート、そのあとで歌うのはどうですか。 #tone: warm #lvl: 2 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed
+ {band >= 2} [全部合わせるのはどうですか。18時にきちんとした夕食、屋上で手持ち花火をしながらデザート、最後にみんなで歌う。それでいいですか。 #tone: warm #lvl: 3 #ladder: combine_plans #speak #vocab: 合わせる]
  ~ rel_family += 1
  -> agreed
+ {band >= 3} [つまり、部長はきちんとしたい、彩花はわくわくしたい、ミウはみんなで一緒にいたい、ということですね。18時にきちんと夕食をとって、屋上でデザートと手持ち花火、最後に歌で締めるのはいかがでしょうか。皆さん、それでよろしいですか。 #tone: warm #lvl: 4 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed

= agreed
高橋部長：…まあ、いいでしょう。
彩花：手持ち花火も花火だからね。カウントするから。
ミウ：決まり！夕食は18時、屋上は19時半、歌は20時半！ #note: dinner=18時 #note: roof=19時半 #note: songs=20時半
計画の言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:family_plan
それぞれの希望をまとめ、全員の希望が入った案を出し、みんなに確認しました。 #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== f2_sunday ===
日曜日の夜。夕食はすばらしく、高橋部長の席順もうまくいきました。彩花があなたの袖を引っぱります。 #vocab: 手持ち花火
-> roof_check

= roof_check
彩花：屋上っていつ行くの？一日じゅう待ってたんだから！ #recall: roof
* [19時]
  彩花：19時？もう過ぎてるじゃん！ #explain: check_notes
  -> roof_check
* [20時半]
  彩花：それはミウが歌う時間でしょ！ #explain: check_notes
  -> roof_check
+ [19時半 #correct]
  彩花：あと5分！やったー！
  -> roof

= roof
屋上で、彩花と高橋部長が同時に手持ち花火の箱に手を伸ばしました。
彩花：あたしがつける。花火の専門家だもん！
高橋部長：あなたがやったら建物が燃えるわ。私がやる。
ミウがあなたを見て、にっこりしました。 #explain: keep_the_peace
* {band <= 2} [彩花が先、それから高橋部長。 #tone: warm #lvl: 1 #ladder: take_turns #speak]
* {band <= 3} [彩花が最初の一本、高橋部長が最後の一本をつけるのはどう？ #tone: warm #lvl: 2 #ladder: take_turns #speak]
  ~ rel_family += 1
* {band >= 3} [交代でやるのはどうですか。彩花が最初で、部長が最後の大きいフィナーレです。 #tone: warm #lvl: 3 #ladder: take_turns #speak #vocab: 交代]
  ~ rel_family += 1
* {band == 4} [交代でつけるのはいかがでしょうか。専門家の彩花がオープニングを飾り、部長にはフィナーレをお願いする。結局、それがいちばん大事な一本ですから。 #tone: warm #lvl: 4 #ladder: take_turns #speak #vocab: 交代]
  ~ rel_family += 1
-
彩花が、にやっと笑って最初の一本に火をつけました。最後、高橋部長はライターに手を伸ばしません。指をパチンと鳴らすと、小さな青い炎が現れ、最後の手持ち花火がぱっと光りました。
彩花：見せびらかし！
高橋部長：専門家よ。
{rel_family >= 2: ミウ：手伝ってくれて、ありがとう。これが、いちばんいいときの私たちのチームなの。さあ、みんなで歌おう！|ミウ：来てくれてありがとう。さあ、歌おう！}
公平な分け方を提案したので、誰も負けずにすみました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE
