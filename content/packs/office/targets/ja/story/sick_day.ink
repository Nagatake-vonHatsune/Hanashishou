// Hanashishou 話匠 — Office / Working with colleagues / Calling in sick (Japanese version)
// Localised to Japan: messaging your section chief (keigo) that you are sick, proposing who covers, then handing over clearly.

VAR band = 2
VAR rel_lim = 0

=== sd1_the_message ===
朝7時。熱が38.5度あります。林課長に連絡しなければなりません。どんな内容を入れるべきでしょう？ #predict: sick_message
* [体調が悪いこと、出社できないこと、今日の急ぎの仕事 #correct]
* [すべての症状のくわしい説明]
* [何も連絡しないで休む]
-
* {band <= 2} [おはようございます。今日は体の具合が悪いです。会社を休みます。すみません。 #tone: neutral #lvl: 1 #ladder: sick_message #speak]
* {band <= 3} [林課長、おはようございます。熱があるので、今日は休ませていただけませんか。申し訳ありません。 #tone: warm #lvl: 2 #ladder: sick_message #speak]
* {band >= 3} [林課長、おはようございます。今朝から体調をくずして熱が出てしまい、本日はお休みをいただきたいです。メールは確認するようにします。 #tone: warm #lvl: 3 #ladder: sick_message #speak #vocab: 体調]
* {band == 4} [林課長、おはようございます。朝早くに申し訳ございません。発熱のため、本日はお休みをいただけますでしょうか。メールは随時確認し、明日改めてご報告いたします。 #tone: warm #lvl: 4 #ladder: sick_message #speak]
* [今日行けません。 #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  林課長：…わかった。大丈夫か？ #explain: sick_message_tips
-
林課長：お大事に。ただ、お客様のレポートが今日の15時締め切りだったよね。だれに頼めそう？ #note: due=15時
-> cover_loop

= cover_loop
{stopping:
- 林課長：だれか心当たりはある？ #loop: cover #stretch #explain: suggest_cover
- 林課長：名前を一人あげてくれる？このお客様に詳しいのはだれかな。 #loop: cover #stretch
}
* [わかりません。 #tone: neutral #lvl: 1]
  林課長：うーん、考えてみて。この案件に関わったのはだれ？ #explain: suggest_cover
  -> cover_loop
* [夜、自分でやります。 #tone: neutral #lvl: 1]
  林課長：夜じゃ遅いよ。15時締め切りだから。 #explain: suggest_cover
  -> cover_loop
+ {band == 1} [中村さんにお願いしたいです。メモは共有フォルダにあります。 #tone: warm #lvl: 1 #ladder: suggest_cover #speak]
  -> agreed
+ {band <= 2} [中村さんにお願いできませんか。メモは共有フォルダに入っています。 #tone: warm #lvl: 2 #ladder: suggest_cover #speak #vocab: 共有フォルダ]
  -> agreed
+ {band >= 2} [中村さんがこのお客様に詳しいので、お願いできればと思います。下書きとメモは共有フォルダにあります。 #tone: warm #lvl: 3 #ladder: suggest_cover #speak]
  -> agreed
+ {band >= 3} [このお客様の担当経験がある中村さんにお願いするのがよいかと存じます。必要な資料は共有フォルダにまとめてあり、残りの二つの項目に印をつけております。 #tone: warm #lvl: 4 #ladder: suggest_cover #speak]
  -> agreed

= agreed
~ rel_lim += 1
林課長：いいね。中村さんに連絡して。ゆっくり休んで！
休むことを伝えたうえで、それで起きる問題も解決しました。 #pattern: request #framework: request_reason_deadline
-> DONE

=== sd2_the_handover ===
ベッドから、中村さんにメッセージを送ります。
-> due_check

= due_check
まず確認しましょう。レポートの締め切りは何時ですか。 #recall: due
* [17時]
  それでは遅すぎます。お客様が待っています。メモを確認しましょう。 #explain: check_notes
  -> due_check
* [明日]
  いいえ、今日です。メモを確認しましょう。 #explain: check_notes
  -> due_check
+ [15時 #correct]
  今日の15時です。中村さんにも伝えなければいけません。
  -> handover

= handover
引き継ぎのメッセージを、正しい順番に並べましょう。 #game: phrase_fit:handover_order
中村：了解です！フォルダ見ました。こちらでやっておくので、ゆっくり休んでください。
* {band <= 2} [中村さん、ありがとうございます。とても助かります。 #tone: warm #lvl: 1 #ladder: thank_cover #speak]
* {band <= 3} [中村さん、本当にありがとうございます。今日は本当に助かりました。 #tone: warm #lvl: 2 #ladder: thank_cover #speak]
* {band >= 3} [急なお願いを引き受けてくださって、ありがとうございます。この借りは必ず返します。戻ったらランチをごちそうさせてください。 #tone: warm #lvl: 3 #ladder: thank_cover #speak]
* {band == 4} [急なお願いにもかかわらず引き受けていただき、本当に感謝しております。おかげで安心して休めます。戻りましたら、ぜひランチをごちそうさせてください。 #tone: warm #lvl: 4 #ladder: thank_cover #speak #vocab: 引き受ける]
-
中村：じゃあ、楽しみにしてます。まずは元気になってくださいね！
何を、いつまでに、どこに資料があるかをはっきり引き継ぎ、きちんとお礼を言いました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
