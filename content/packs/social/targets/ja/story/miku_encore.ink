// Hanashishou 話匠 — Social Life / Special guests / 初音ミク：アンコール (Japanese version)

VAR band = 2
VAR rel_miku = 0

=== k1_backstage ===
初音ミクのライブで、舞台裏のボランティアをしています。開演20分前、ミクが心配そうにテーブルをひとつずつ探しています。最初にどうするのがいいでしょう？ #predict: check_in #explain: about_miku #vocab: 舞台裏
* [大丈夫か聞いて、手伝いを申し出る。 #correct]
* [写真を頼む。]
* [忙しそうなので、何も言わない。]
-
ミク：どうしよう、セットリストがない！あと20分で始まるのに！ #vocab: セットリスト
* {band <= 2} [私も一緒に探します。 #tone: warm #lvl: 1 #ladder: offer_help_now #speak]
* {band <= 3} [大丈夫、一緒に探します。最後にどこで見ましたか。 #tone: warm #lvl: 2 #ladder: offer_help_now #speak]
  ~ rel_miku += 1
* {band >= 3} [大丈夫、きっと見つかりますよ。最後にどこで見ましたか？そこから探しましょう。 #tone: warm #lvl: 3 #ladder: offer_help_now #speak]
  ~ rel_miku += 1
* {band == 4} [落ち着いてください、まだ20分あります。最後にどこで持っていましたか？私は楽屋を見てきますから、ミクさんはステージのほうをお願いします。 #tone: warm #lvl: 4 #ladder: offer_help_now #speak #vocab: 楽屋]
  ~ rel_miku += 1
* [私も忙しいので。 #tone: blunt #lvl: 1]
  ~ rel_miku -= 1
  ミク：あ…ごめんなさい、そうですよね。 #explain: kind_words_backstage
  悪かったなと思い、やっぱり一緒に探しました。
-
楽屋のいすの下で見つかりました。
ミク：あった！ありがとう！ええと、開演は19時で、アンコールは12曲目。 #note: encore=12曲目
ミク：でも、まだ決められないの。アンコールは速い曲と、ゆっくりな曲、どっちがいいと思う？
-> opinion_loop

= opinion_loop
{stopping:
- ミク：速い曲とゆっくりな曲、どっちがいいかな？ #loop: opinion #stretch
- ミク：正直な意見が聞きたいの！ #loop: opinion #stretch #vocab: 正直
- ミク：どっちを選ぶか、理由も一緒に教えて！ #loop: opinion #stretch
}
* [どちらもいいです。 #tone: neutral #lvl: 1]
  ミク：ふふ、やさしいね。でも、どっちか選んでほしいな！ #explain: give_an_opinion
  -> opinion_loop
* [わかりません。 #tone: neutral #lvl: 1]
  ミク：うーん…何かアイデアはない？ #explain: give_an_opinion
  -> opinion_loop
+ {band == 1} [速い曲がいいです。みんな踊れますから。 #tone: warm #lvl: 1 #ladder: give_opinion #speak]
  -> decided
+ {band <= 2} [速い曲のほうがいいと思います。みんな一緒に歌えますから。 #tone: warm #lvl: 2 #ladder: give_opinion #speak]
  ~ rel_miku += 1
  -> decided
+ {band >= 2} [私なら速い曲にします。最後はみんな一緒に歌いたいと思うので。ミクさんはどう思いますか？ #tone: warm #lvl: 3 #ladder: give_opinion #speak]
  ~ rel_miku += 1
  -> decided
+ {band >= 3} [個人的には、速い曲で締めるのがいいと思います。みんなで歌った思い出を持って、最高の気分で帰れるので。でも、ミクさんのライブですから、ミクさんがいちばんいいと思うのはどちらですか？ #tone: warm #lvl: 4 #ladder: give_opinion #speak #vocab: 締める]
  ~ rel_miku += 1
  -> decided

= decided
ミク：速い曲で、みんなで歌う。うん！私もそうしたかったんだ。正直に言ってくれて、ありがとう！
意見の言い方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:encore_opinion
意見と理由をはっきり言い、相手の考えも聞きました。 #pattern: small_talk #framework: opinion_reason_invite
-> DONE

=== k2_after_show ===
ライブが終わりました。会場じゅうが歌っています。照明スタッフから無線が入りました。 #vocab: スタッフ
-> encore_check

= encore_check
照明スタッフ：急ぎで確認！アンコールは何曲目？ライトの準備をしたいんだ。 #recall: encore
* [2曲目]
  照明スタッフ：2曲目？それは2番目にやった曲だよ！ #explain: check_notes
  -> encore_check
* [21曲目]
  照明スタッフ：今日は14曲しかないよ！ #explain: check_notes
  -> encore_check
+ [12曲目 #correct]
  照明スタッフ：12曲目、了解。ライト、スタンバイOK！
  -> thanks

= thanks
ライブのあと、ミクがまだ輝いた顔で走ってきました。
ミク：見た？みんなアンコールを一緒に歌ってくれたの！今日は手伝ってくれて、ありがとう。
* {band <= 2} [すごくいいライブでした！ #tone: warm #lvl: 1 #ladder: compliment_show #speak]
* {band <= 3} [最高のライブでした。アンコールがいちばん好きでした。 #tone: warm #lvl: 2 #ladder: compliment_show #speak]
* {band >= 3} [本当にすごかったです。会場のみんながミクさんと一緒にアンコールを歌ったところが、いちばんよかったです！ #tone: warm #lvl: 3 #ladder: compliment_show #speak]
* {band == 4} [本当に感動しました。速い曲で締めたことで、会場がひとつになりましたね。きっと誰も忘れないと思います。 #tone: warm #lvl: 4 #ladder: compliment_show #speak]
-
{rel_miku >= 2: ミク：えへへ、あなたのおかげだよ！また来てね。ステージのそばに場所を取っておくから！|ミク：ありがとう！また来てね！}
具体的にほめてお礼を言ったので、気持ちがよく伝わりました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
