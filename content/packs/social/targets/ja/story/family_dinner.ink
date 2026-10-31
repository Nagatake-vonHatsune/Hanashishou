// Hanashishou 話匠 — Social Life / Special guests / チームの夕食 (Japanese version)

VAR band = 2
VAR rel_family = 0

=== f1_planning ===
チームのイベント係のミクに、日曜日のチームの夕食の計画を手伝ってほしいと頼まれました。IT担当のジンクスと、上司のアズーラも一緒です。みんな仲はいいのですが、意見はめったに合いません。あなたはどうするのがいいでしょう？ #predict: mediator #explain: about_family
* [みんなの話を聞いて、全員の案が少しずつ入った計画を提案する。 #correct]
* [一人の案を選ぶ。]
* [かかわらない。]
-
アズーラ：夕食は18時ちょうど。コース料理を三品。席順も決める。当然でしょう。
ジンクス：つまんない！屋上でバーベキュー。花火つき。当然でしょ。
ミク：それから、ごはんのあとにみんなで歌いたいな！でも、みんなやりたいことがばらばらで…。手伝ってくれる？ #vocab: 手伝う
-> mediate_loop

= mediate_loop
{stopping:
- アズーラ：それで？どちらの案がいいの？ #loop: mediate #stretch
- ジンクス：選んで！あたしを選んで！ #loop: mediate #stretch
- ミク：どうしたらいいと思う？ #loop: mediate #stretch
}
* [アズーラの案がいちばんです。 #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  ジンクス：うげ。そりゃそうだよね。 #explain: picking_sides
  -> mediate_loop
* [ジンクスの案！花火！ #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  アズーラ：信じられない。 #explain: picking_sides
  -> mediate_loop
* [わかりません。決めてください。 #tone: neutral #lvl: 1]
  ミク：うーん…でも、あなたに聞いたんだよ！ #explain: picking_sides
  -> mediate_loop
+ {band == 1} [18時に夕食。それから屋上でデザート。それから歌。 #tone: warm #lvl: 1 #ladder: combine_plans #speak]
  -> agreed
+ {band <= 2} [18時に夕食を食べて、それから屋上でデザート、そのあとで歌うのはどうですか。 #tone: warm #lvl: 2 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed
+ {band >= 2} [全部合わせるのはどうですか。18時にきちんとした夕食、屋上で手持ち花火をしながらデザート、最後にみんなで歌う。それでいいですか。 #tone: warm #lvl: 3 #ladder: combine_plans #speak #vocab: 合わせる]
  ~ rel_family += 1
  -> agreed
+ {band >= 3} [つまり、アズーラさんはきちんとしたい、ジンクスはわくわくしたい、ミクはみんなで一緒にいたい、ということですね。18時にきちんと夕食をとって、屋上でデザートと手持ち花火、最後に歌で締めるのはいかがでしょうか。皆さん、それでよろしいですか。 #tone: warm #lvl: 4 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed

= agreed
アズーラ：…まあ、いいでしょう。
ジンクス：手持ち花火も花火だからね。カウントするから。
ミク：決まり！夕食は18時、屋上は19時半、歌は20時半！ #note: dinner=18時 #note: roof=19時半 #note: songs=20時半
計画の言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:family_plan
それぞれの希望をまとめ、全員の希望が入った案を出し、みんなに確認しました。 #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== f2_sunday ===
日曜日の夜。夕食はすばらしく、アズーラの席順もうまくいきました。ジンクスがあなたの袖を引っぱります。 #vocab: 手持ち花火
-> roof_check

= roof_check
ジンクス：屋上っていつ行くの？一日じゅう待ってたんだから！ #recall: roof
* [19時]
  ジンクス：19時？もう過ぎてるじゃん！ #explain: check_notes
  -> roof_check
* [20時半]
  ジンクス：それはミクが歌う時間でしょ！ #explain: check_notes
  -> roof_check
+ [19時半 #correct]
  ジンクス：あと5分！やったー！
  -> roof

= roof
屋上で、ジンクスとアズーラが同時に手持ち花火の箱に手を伸ばしました。
ジンクス：あたしがつける。花火の専門家だもん！
アズーラ：あなたがやったら建物が燃えるわ。私がやる。
ミクがあなたを見て、にっこりしました。 #explain: keep_the_peace
* {band <= 2} [ジンクスが先、それからアズーラ。 #tone: warm #lvl: 1 #ladder: take_turns #speak]
* {band <= 3} [ジンクスが最初の一本、アズーラが最後の一本をつけるのはどう？ #tone: warm #lvl: 2 #ladder: take_turns #speak]
  ~ rel_family += 1
* {band >= 3} [交代でやるのはどうですか。ジンクスが最初で、アズーラさんが最後の大きいフィナーレです。 #tone: warm #lvl: 3 #ladder: take_turns #speak #vocab: 交代]
  ~ rel_family += 1
* {band == 4} [交代でつけるのはいかがでしょうか。専門家のジンクスがオープニングを飾り、アズーラさんにはフィナーレをお願いする。結局、それがいちばん大事な一本ですから。 #tone: warm #lvl: 4 #ladder: take_turns #speak #vocab: 交代]
  ~ rel_family += 1
-
ジンクスが、にやっと笑って最初の一本に火をつけました。最後、アズーラはライターに手を伸ばしません。指をパチンと鳴らすと、小さな青い炎が現れ、最後の手持ち花火がぱっと光りました。
ジンクス：見せびらかし！
アズーラ：専門家よ。
{rel_family >= 2: ミク：手伝ってくれて、ありがとう。これが、いちばんいいときの私たちのチームなの。さあ、みんなで歌おう！|ミク：来てくれてありがとう。さあ、歌おう！}
公平な分け方を提案したので、誰も負けずにすみました。 #pattern: negotiation #framework: propose_reason_confirm
-> DONE
