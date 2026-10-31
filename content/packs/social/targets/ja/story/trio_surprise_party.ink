// Hanashishou 話匠 — Social Life / All three / The surprise party (Japanese version; singer, inventor, perfectionist)
// Plan a surprise party with two very different helpers, then order a cake by phone and spell the name.

VAR band = 2
VAR rel_family = 0

=== sp1_the_plan ===
土曜日は同僚のミクの誕生日。ミクが合唱の練習に行っている間に、あなたとIT担当のジンクスと上司のアズーラで、社内カフェでのサプライズパーティーを計画しています。 #explain: about_family
ジンクス：飾りつけは私！紙吹雪の大砲。室内花火。ミクが入ってきたら小さい爆発。
アズーラ：スケジュールは私。ゲストは14時45分に集合。ミクは15時に入場。遅刻した人は招待取り消し。
-> jobs_loop

= jobs_loop
{stopping:
- ジンクス：で、爆発していい？小さいの。 #loop: jobs #stretch #explain: clear_tasks
- アズーラ：ケーキを注文する人が必要ね。あなたでしょう？それとも違うの？ #loop: jobs #stretch
}
* [ジンクス、爆発はだめです。 #tone: blunt #lvl: 1]
  ジンクス：ぶー。 #explain: clear_tasks
  -> jobs_loop
* [みんなで何かしましょう。 #tone: neutral #lvl: 1]
  アズーラ：それは計画じゃないわ。だれが何をするの？ #explain: clear_tasks
  -> jobs_loop
+ {band == 1} [ジンクスは風船と紙吹雪をお願いします。アズーラはゲストに時間を伝えてください。私はケーキを頼みます。 #tone: warm #lvl: 1 #ladder: assign_jobs #speak]
  -> agreed
+ {band <= 2} [ジンクスは風船と紙吹雪をやってくれる？でも、部屋の中で花火はなしね。アズーラはゲストに連絡してくれる？ケーキは私が今日頼んでおくよ。 #tone: warm #lvl: 2 #ladder: assign_jobs #speak]
  -> agreed
+ {band >= 2} [ジンクスは飾りつけをお願い。風船と紙吹雪はOK、でも室内で爆発するものはなしで。アズーラさん、木曜日までに皆さんに時間を送っていただけますか。ケーキは私が手配します。 #tone: warm #lvl: 3 #ladder: assign_jobs #speak #vocab: 手配]
  -> agreed
+ {band >= 3} [ジンクスは飾りつけ担当で、風船も紙吹雪も思いっきりどうぞ。ただし室内で音が出るものは禁止です。アズーラさん、木曜日までに全員にタイムテーブルを送っていただけますか。ケーキは私が責任を持って手配いたします。 #tone: warm #lvl: 4 #ladder: assign_jobs #speak #vocab: 思いっきり]
  -> agreed

= agreed
~ rel_family += 1
ジンクス：紙吹雪、無制限。決まり。
アズーラ：木曜日までにタイムテーブル。当然ね。
だれが何を、なぜ、いつまでにするかを伝えました。 #pattern: request #framework: request_reason_deadline
-> DONE

=== sp2_the_cake_call ===
ケーキ屋に電話して、ケーキを注文します。
ケーキ屋：はい、サニーベーカリーです。
* {band <= 2} [もしもし。土曜日に誕生日のケーキがほしいです。 #tone: neutral #lvl: 1 #ladder: order_cake #speak]
* {band <= 3} [もしもし、今週の土曜日に誕生日ケーキを注文したいんですが。 #tone: warm #lvl: 2 #ladder: order_cake #speak]
* {band >= 3} [もしもし、土曜日に誕生日ケーキをお願いしたいんですが。8人ぐらいで食べられる大きさでお願いします。 #tone: warm #lvl: 3 #ladder: order_cake #speak]
* {band == 4} [お世話になります。今週土曜日に、8名ほどで召し上がれる誕生日ケーキを予約させていただきたいのですが。 #tone: warm #lvl: 4 #ladder: order_cake #speak]
-
ケーキ屋：かしこまりました。土曜日の13時からお受け取りいただけます。プレートのお名前はどうなさいますか。 #note: pickup=13時 #explain: cake_order
-> name_loop

= name_loop
{stopping:
- ケーキ屋：すみません、「ミキ」様でしょうか。 #loop: name #stretch #explain: spell_names
- ケーキ屋：すみません、お電話が遠くて。どのような字ですか。 #loop: name #stretch
}
* [ミク！ミ・ク！ #tone: blunt #lvl: 1]
  ケーキ屋：ミ…ミコ様？ #explain: spell_names
  -> name_loop
* [名前です。 #tone: neutral #lvl: 1]
  ケーキ屋：はい、どのようなお名前でしょうか。 #explain: spell_names
  -> name_loop
+ {band == 1} [ミクです。カタカナで、ミ、ク。 #tone: warm #lvl: 1 #ladder: spell_name #speak]
  -> spelled
+ {band <= 2} [ミクです。カタカナで「ミ」と「ク」です。「ミクちゃん、おめでとう」でお願いします。 #tone: warm #lvl: 2 #ladder: spell_name #speak]
  -> spelled
+ {band >= 2} [カタカナでミクです。ミカンのミに、クリのクです。プレートは「ミクちゃん、お誕生日おめでとう」でお願いします。 #tone: warm #lvl: 3 #ladder: spell_name #speak]
  -> spelled
+ {band >= 3} [カタカナで「ミク」です。ミカンのミに、クリのクでございます。プレートには「ミクちゃん、お誕生日おめでとう」と、できればティール色で入れていただけますか。 #tone: warm #lvl: 4 #ladder: spell_name #speak]
  -> spelled

= spelled
ケーキ屋：カタカナでミク様、「ミクちゃん、お誕生日おめでとう」ですね。かしこまりました！
-> pickup_check

= pickup_check
アズーラからメッセージ：「ケーキの受け取りは何時から？正確に。」 #recall: pickup
* [15時]
  それはミクが来る時間です！遅すぎます。メモを見ましょう。 #explain: check_notes
  -> pickup_check
* [11時]
  早すぎます。もっと遅い時間でした。メモを見ましょう。 #explain: check_notes
  -> pickup_check
+ [13時から #correct]
  アズーラ：13時から。では13時15分に受け取るわ。アラームをかけておく。
  -> confirm

= confirm
ケーキ屋に注文を確認しましょう。言葉を並べてください。 #game: sentence_builder:cake_confirm_front
{rel_family >= 1: 土曜日、ミクがちょうど15時に入ってきます。紙吹雪、風船、ティール色の「ミクちゃん、お誕生日おめでとう」。ミクは泣きだして、それから歌いだしました。|土曜日。ケーキは完璧。ミクはとても驚きました。}
名前を一字ずつ、わかりやすい言葉を使って伝えました。 #pattern: clarification #framework: spell_it_out
-> DONE
