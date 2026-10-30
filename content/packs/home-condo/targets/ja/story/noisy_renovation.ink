// Hanashishou 話匠 — Home and Condo / Living in a condo / The renovation next door (Japanese version)

VAR band = 2
VAR rel_lee = 0

=== n1_knock ===
土曜日の朝8時5分。隣の1204号室から、壁越しにドリルの大きな音が聞こえてきます。土曜日は在宅勤務の日です。最初にどうするのがいいでしょう？ #predict: neighbour_first #vocab: ドリル #vocab: 在宅勤務
* [チャイムを鳴らして、あいさつしてから事情を話す。 #correct]
* [警察に電話する。]
* [壁をたたく。]
-
1204号室のチャイムを鳴らすと、お隣さんがドアを開けました。
高橋：あら、おはようございます。お隣の方ですよね？すみません、うるさかったですよね。今、キッチンのリフォーム中なんです。 #explain: ja_urusakatta #vocab: リフォーム
* {band <= 2} [音がとても大きいです。もっと遅く始めてください。 #tone: neutral #lvl: 1 #ladder: raise_noise #speak]
* {band <= 3} [すみません、朝のドリルの音がとても大きくて。もう少し遅く始めてもらえますか。 #tone: warm #lvl: 2 #ladder: raise_noise #speak]
  ~ rel_lee += 1
* {band >= 3} [お忙しいところすみません。土曜日は家で仕事をしていて、ドリルの音がけっこう響くんです。もう少し遅い時間に始めていただくことはできますか。 #tone: warm #lvl: 3 #ladder: raise_noise #speak #vocab: 響く]
  ~ rel_lee += 1
* {band == 4} [言いにくいんですが、土曜日は在宅で仕事をしていて、工事の音で電話がしにくいんです。音の大きい作業は10時以降にしていただけないでしょうか。 #tone: warm #lvl: 4 #ladder: raise_noise #speak #vocab: 言いにくい]
  ~ rel_lee += 1
* [今すぐ音を止めてください。 #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  高橋：まあ、そんなに怒らなくても…。
-
高橋：ごめんなさいね！音の大きい作業は10時から始めるように、業者さんに伝えます。工事はあと2週間だけなので。 #note: start=10時 #note: duration=あと2週間 #explain: reno_rules #vocab: 工事
問題と、それによる影響を伝えて、一つだけ変更をお願いしました。 #pattern: complaint #framework: soften_effect_request
-> DONE

=== n2_too_early ===
火曜日の朝9時。またドリルの音が始まりました。高橋さんにメッセージを送ります。
高橋：本当にごめんなさい！今日は業者さんが早く来てしまって。
-> time_check

= time_check
高橋：音の大きい作業は何時からって決めましたっけ？業者さんに正確に伝えたいので。 #recall: start
* [9時]
  高橋：9時？もう少し遅かったような…。 #explain: check_notes
  -> time_check
* [8時]
  高橋：8時は早すぎますよね！ #explain: check_notes
  -> time_check
+ [10時 #correct]
  高橋：そうそう、10時でしたね。
  -> remind_loop

= remind_loop
{stopping:
- 高橋：それで、業者さんには何て伝えればいいでしょう？ #loop: remind #stretch
- 高橋：すみません、何てお伝えしましょうか？ #loop: remind #stretch
}
* [大丈夫です、気にしないでください。 #tone: neutral #lvl: 1]
  言いかけて、やめました。本当は大丈夫ではありません。9時半に電話があります。 #explain: polite_but_clear
  -> remind_loop
* [約束したじゃないですか！ #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  高橋：わかってます、わかってます…。
  -> remind_loop
+ {band == 1} [業者さんに、10時からと伝えてください。 #tone: neutral #lvl: 1 #ladder: remind_politely #speak]
  -> agreed
+ {band <= 2} [大丈夫です。でも、業者さんに10時から始めるように伝えてもらえますか。 #tone: warm #lvl: 2 #ladder: remind_politely #speak]
  ~ rel_lee += 1
  -> agreed
+ {band >= 2} [事情はわかりました。業者さんに、作業は10時からとお伝えいただけますか。 #tone: warm #lvl: 3 #ladder: remind_politely #speak #vocab: 事情]
  ~ rel_lee += 1
  -> agreed
+ {band >= 3} [いえいえ、なかなか思いどおりにはいかないですよね。業者さんに10時開始の件、もう一度お伝えいただけないでしょうか。仕事の日は本当に助かりますので。 #tone: warm #lvl: 4 #ladder: remind_politely #speak]
  ~ rel_lee += 1
  -> agreed

= agreed
高橋：もちろんです！今すぐ電話します。また同じことがあったら、遠慮なくメッセージくださいね。 #vocab: 遠慮
ご近所付き合いで使う言葉を確かめましょう。 #game: vocab_quiz:condo_words2 #vocab: 近所
感じよく、約束を思い出してもらい、一つのことをはっきりお願いしました。 #pattern: request #framework: acknowledge_remind_ask
-> DONE
