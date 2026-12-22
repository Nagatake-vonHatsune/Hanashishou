// Hanashishou 話匠 — Office / Working with colleagues / Can you cover for me? (Japanese version)
// Localised to a Japanese office: a colleague on a business trip asks you to take his client call.

VAR band = 2
VAR rel_daniel = 0

=== x1_the_favour ===
金曜日は忙しい日です。16時締め切りの報告書があります。営業の中村さんから、お願いのメッセージが届きました。まず、どう答えるのがいいか考えてみましょう。 #predict: decline_style #vocab: お願い #vocab: 締め切り
* [理由と別の案を添えて、断る。 #correct]
* [引き受けて、残業する。]
* [金曜日まで返事をしない。]
-
中村：ちょっとお願いがあるんだけど…。金曜の15時に田中様とのお客様の電話、代わりに出てもらえないかな？その日、出張で。 #note: call=金曜の15時 #note: client=田中様 #explain: ja_shucchou #vocab: 出張
-> favour_loop

= favour_loop
{stopping:
- 報告書の締め切りは金曜日の16時です。両方はできません。 #loop: favour #stretch
- 中村：どうかな？お願いできそう？ #loop: favour #stretch
- 中村：急かしてごめんね。今日中にわかると助かるんだけど…。 #loop: favour #stretch
}
* [うーん、考えておきます。 #tone: neutral #lvl: 1]
  中村：考えておく、か…。それって、難しいってことかな？はっきり言ってもらえると助かるんだけど。 #explain: maybe_unclear_office
  -> favour_loop
* [はい、やります。 #tone: warm #lvl: 1]
  16時の締め切りを思い出しました。本当は無理です。 #explain: dont_agree_if_you_cant
  -> favour_loop
* [無理です。 #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  中村：あ…そっか。冷たいなあ。
  -> favour_loop
+ {band == 1} [すみません、できません。金曜日は忙しいです。 #tone: neutral #lvl: 1 #ladder: decline_favour #speak]
  -> declined
+ {band <= 2} [すみません、金曜日はできません。締め切りがあるんです。鈴木さんに聞いてみるのはどうですか。 #tone: warm #lvl: 2 #ladder: decline_favour #speak]
  ~ rel_daniel += 1
  -> declined
+ {band >= 2} [申し訳ないんですが、金曜日は4時締め切りの報告書があって、電話に出るのは難しいんです。鈴木さんにお願いできないでしょうか。 #tone: warm #lvl: 3 #ladder: decline_favour #speak]
  ~ rel_daniel += 1
  -> declined
+ {band >= 3} [ぜひお手伝いしたいんですが、金曜日は4時締め切りの報告書で手が離せなくて。鈴木さんに引き継ぎの説明をするか、来週のフォローの電話を私が担当するのはいかがでしょう。 #tone: warm #lvl: 4 #ladder: decline_favour #speak #vocab: 手が離せない #vocab: 引き継ぐ #vocab: 担当]
  ~ rel_daniel += 1
  -> declined

= declined
中村：わかった、気にしないで。鈴木さんに頼んでみるよ。金曜日までに、お客様のメモを鈴木さんに送ってもらえる？ #note: notes=お客様のメモ #vocab: 送る
ていねいな断り方を練習しましょう。かたまりを正しい順番に並べてください。 #game: phrase_fit:office_decline
やさしく断り、理由を伝え、別の方法を提案しました。 #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== x2_next_week ===
月曜日。中村さんがあなたの席に来ました。
中村：鈴木さんにメモを送ってくれて、ありがとう。電話、うまくいったよ！
-> client_check

= client_check
中村：あれ、お客様の名前、何だっけ？メモするのを忘れちゃって。 #recall: client
* [林課長]
  中村：林課長？それはうちの課長だよ！ #explain: check_notes
  -> client_check
* [山田様]
  中村：うーん、違うと思うな。 #explain: check_notes
  -> client_check
+ [田中様 #correct]
  中村：そうそう、田中様！ありがとう。
  -> next_time

= next_time
中村：先週は急にお願いしてごめんね。次も頼んでいいかな？
* {band <= 2} [次は早く言ってください。手伝います。 #tone: neutral #lvl: 1 #ladder: offer_help #speak]
* {band <= 3} [次は、もっと早く言ってもらえたら手伝えます。 #tone: warm #lvl: 2 #ladder: offer_help #speak]
* {band >= 3} [次は数日前に言ってもらえれば、喜んで手伝いますよ。 #tone: warm #lvl: 3 #ladder: offer_help #speak]
* {band == 4} [全然いいですよ。次は2、3日前に声をかけてもらえれば、ちゃんと時間を空けておきます。 #tone: warm #lvl: 4 #ladder: offer_help #speak #vocab: 調整]
* [いいえ、もう頼まないでください。 #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
-
{rel_daniel >= 0: 中村：了解！次は2日前には言うね。|中村：わかった…。次は少なくとも2日前には言うよ。} #note: notice=2日前
今週の言葉をいくつか確かめましょう。 #game: vocab_quiz:office_words2
一つのはっきりした条件をつけて、手伝うことを約束しました。 #pattern: negotiation #framework: yes_with_condition
-> DONE
