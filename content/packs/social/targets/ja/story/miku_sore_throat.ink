// Hanashishou 話匠 — Social Life / Miku moments / A sore throat (Japanese version; a cheerful singer)
// Your friend loses her voice before a show: check what she needs, then describe her symptoms at a pharmacy.

VAR band = 2
VAR rel_miku = 0

=== st1_the_call ===
あなたは歌手のツアーでアシスタントをしています。土曜日の朝、電話が鳴りました。歌手のミクが小さい声で話しています。
ミク：のどが痛くて…明日ライブなのに。何か買ってきてくれる？でも、はちみつが入ってるのはだめ。アレルギーなの。 #note: allergy=はちみつ #explain: about_miku
ミク：昨日の夜、リハーサルのあとから痛いの。熱はないと思う。 #note: since=昨日の夜
-> check_loop

= check_loop
{stopping:
- ミク：…わかった？ #loop: check_back #stretch #explain: repeat_back
- ミク：ごめん、声が…もう一回、言ってみて？ #loop: check_back #stretch
}
* [はい。 #tone: neutral #lvl: 1]
  ミク：本当に？確認のために、言ってみて。 #explain: repeat_back
  -> check_loop
* [薬。わかりました。 #tone: neutral #lvl: 1]
  ミク：どんな薬？それと、アレルギーのあれ、覚えてる？ #explain: repeat_back
  -> check_loop
+ {band == 1} [わかりました。のどの薬ですね。はちみつはだめですね。 #tone: warm #lvl: 1 #ladder: repeat_needs #speak]
  -> got_it
+ {band <= 2} [じゃあ、のどの薬で、はちみつが入っていないものですね。 #tone: warm #lvl: 2 #ladder: repeat_needs #speak]
  -> got_it
+ {band >= 2} [了解。のどの痛みに効くもので、はちみつなし。昨日の夜からだよね。合ってる？ #tone: warm #lvl: 3 #ladder: repeat_needs #speak #vocab: 了解]
  -> got_it
+ {band >= 3} [念のため確認するね。のどの痛みを和らげるもので、はちみつは絶対なし。昨日の夜から痛くて、熱はない。ほかに何かある？ #tone: warm #lvl: 4 #ladder: repeat_needs #speak]
  -> got_it

= got_it
~ rel_miku += 1
ミク：うん！ありがとう、ありがとう。着くまで、声を休ませておくね。
大事なことを繰り返して確認しました。これで薬を間違えません。 #pattern: clarification #framework: summarise_and_check
-> DONE

=== st2_the_pharmacy ===
薬局で。
薬剤師：いらっしゃいませ。どうなさいましたか。
* {band <= 2} [同僚がのどが痛いです。薬はありますか。 #tone: neutral #lvl: 1 #ladder: describe_symptoms #speak]
* {band <= 3} [同僚が昨日の夜からのどが痛いんです。熱はありません。何かいい薬はありますか。 #tone: warm #lvl: 2 #ladder: describe_symptoms #speak]
* {band >= 3} [同僚の薬を買いに来たんですが、昨日の夜からのどが痛くて、熱はないそうです。歌手なので、明日までに声を戻したいんです。 #tone: warm #lvl: 3 #ladder: describe_symptoms #speak #vocab: のどが痛い]
* {band == 4} [友人の代わりに伺ったのですが、昨夜からのどの痛みがあり、熱はないそうです。明日歌わなければならないので、何かおすすめはありますか。 #tone: warm #lvl: 4 #ladder: describe_symptoms #speak #vocab: 代わりに]
* [のどの薬。 #tone: blunt #lvl: 1]
  薬剤師：ご本人様ですか。もう少し詳しく教えていただけますか。 #explain: describe_for_someone
-
薬剤師：このトローチがよく効きますよ。あ、お待ちください。何かアレルギーはありますか。
-> allergy_check

= allergy_check
ミクのアレルギーは何でしたか。 #recall: allergy
* [レモン]
  自信がありません。答える前にメモを見ましょう。 #explain: check_notes
  -> allergy_check
* [しょうが]
  自信がありません。答える前にメモを見ましょう。 #explain: check_notes
  -> allergy_check
+ [はちみつ #correct]
  薬剤師：はちみつですね。では、こちらではなく、はちみつの入っていないこちらにしましょう。
  -> buy

= buy
正しいものをお願いしましょう。言葉を並べてください。 #game: sentence_builder:pharmacy_honey_front
{rel_miku >= 1: あとで、ミクから小さい声で「ありがとう！」のボイスメッセージと、ティール色のハートが届きました。|あとで、ミクから「届いた、ありがとう」とメッセージが来ました。}
いちばんの症状、いつからか、そして大事な情報を一つ伝えました。 #pattern: description #framework: symptom_since_detail
-> DONE
