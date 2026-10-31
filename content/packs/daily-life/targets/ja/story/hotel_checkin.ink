// Hanashishou 話匠 — Daily Life / Travel / Checking in (Japanese version)
// Localised to Japan: a Kyoto hotel, a quieter room, breakfast time, and a late check-out before the shinkansen.

VAR band = 2
VAR rel_hotel = 0

=== h1_arrival ===
週末旅行で、京都のホテルに着きました。フロントは最初に何を聞くでしょう？ #predict: checkin_first #vocab: フロント
* [名前か予約 #correct]
* [出身]
* [何時間かかったか]
-
フロント：いらっしゃいませ。チェックインでございますか。
* {band <= 2} [はい。リーです。 #tone: neutral #lvl: 1 #ladder: check_in #speak]
* {band <= 3} [はい、リーで予約しています。 #tone: warm #lvl: 2 #ladder: check_in #speak]
  ~ rel_hotel += 1
* {band >= 3} [はい、リーの名前で2泊予約しているんですが。 #tone: warm #lvl: 3 #ladder: check_in #speak #vocab: 泊]
  ~ rel_hotel += 1
* {band == 4} [こんばんは。先週インターネットで予約いたしました、リーと申します。2泊でお願いしております。 #tone: warm #lvl: 4 #ladder: check_in #speak #vocab: 泊]
  ~ rel_hotel += 1
* [部屋。リー。 #tone: blunt #lvl: 1]
  ~ rel_hotel -= 1
  フロント：…かしこまりました。ご予約をお調べいたします。
-
フロント：リー様、2泊でございますね。朝食は2階のレストランで、7時から10時半まででございます。 #note: breakfast=7時から10時半 #vocab: 朝食
フロント：お部屋は3階の、エレベーターのすぐ横でございます。 #explain: hotel_requests
-> room_loop

= room_loop
{stopping:
- フロント：こちらのお部屋でよろしいでしょうか。 #loop: room #stretch
- フロント：何かご希望がございますか。 #loop: room #stretch #vocab: 希望
}
* [はい。 #tone: neutral #lvl: 1]
  眠りが浅いので、エレベーターの音が気になることを思い出しました。今のうちに言うほうがいいです。 #explain: dont_agree_if_you_cant #vocab: 眠りが浅い
  -> room_loop
* [だめ。うるさい部屋。 #tone: blunt #lvl: 1]
  ~ rel_hotel -= 1
  フロント：申し訳ございません。どのような点がご不満でしょうか。
  -> room_loop
+ {band == 1} [静かな部屋がいいです。 #tone: neutral #lvl: 1 #ladder: ask_room #speak]
  -> room
+ {band <= 2} [すみません、もう少し静かな部屋はありますか。眠りが浅いので。 #tone: warm #lvl: 2 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room
+ {band >= 2} [もし可能でしたら、エレベーターから離れた部屋にしていただけますか。眠りが浅いもので。 #tone: warm #lvl: 3 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room
+ {band >= 3} [恐れ入りますが、エレベーターから離れた、できれば上の階のお部屋に変えていただくことは可能でしょうか。眠りが浅いもので。難しければ、このままで結構です。 #tone: warm #lvl: 4 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room

= room
フロント：かしこまりました。8階の812号室、廊下のいちばん奥のお部屋をご用意いたします。とても静かでございます。 #note: room=812号室
お願いの言い方を練習しましょう。言葉を順番に並べてください。 #game: sentence_builder:hotel_quiet_front
理由を添えて、してほしいことを正確に頼みました。 #pattern: request #framework: order_item_detail
-> DONE

=== h2_morning ===
翌朝、目が覚めたら10時15分でした。おなかがすいています。
-> breakfast_check

= breakfast_check
朝食はまだ大丈夫でしょうか。フロントは何時までと言っていましたか？ #recall: breakfast
* [7時から9時半]
  メモを見直しました。もっと遅くまでです。 #explain: check_notes
  -> breakfast_check
* [6時から10時]
  メモを見直しました。違います。 #explain: check_notes
  -> breakfast_check
+ [7時から10時半 #correct]
  あと15分あります。急いで2階へ行きます。
  -> checkout

= checkout
新幹線は15時ですが、チェックアウトは11時です。フロントに電話します。
* {band <= 2} [13時にチェックアウトしてもいいですか。 #tone: neutral #lvl: 1 #ladder: late_checkout #speak]
* {band <= 3} [812号室のリーです。少し遅く、13時にチェックアウトできますか。 #tone: warm #lvl: 2 #ladder: late_checkout #speak #vocab: チェックアウト]
* {band >= 3} [812号室のリーです。13時ごろまでレイトチェックアウトをお願いすることはできますか。新幹線が15時なので。 #tone: warm #lvl: 3 #ladder: late_checkout #speak #vocab: レイトチェックアウト]
* {band == 4} [812号室のリーと申します。恐れ入りますが、13時ごろまでのレイトチェックアウトは可能でしょうか。新幹線が15時発なもので。 #tone: warm #lvl: 4 #ladder: late_checkout #speak #vocab: レイトチェックアウト]
-
フロント：13時まででしたら、追加料金なしで承ります。どうぞごゆっくりお過ごしください。
ひとつのことを、時間と理由を添えて頼みました。 #pattern: request #framework: request_reason_deadline
-> DONE
