// Hanashishou 話匠 — Home and Condo / Living in a condo / A parcel at the office (Japanese version, Starter)
// Localised to Japan: collecting parcels the building manager kept for you. Give your room number clearly, then check you got everything.

VAR band = 2
VAR rel_guard = 0

=== gp1_the_parcel ===
スマホに通知が来ました。「お荷物を管理人室でお預かりしています。」晩ご飯のあと、下に行きました。 #vocab: 通知
管理人：はい、どうしましたか。
* {band <= 2} [こんばんは。荷物がありますか。 #tone: warm #lvl: 1 #ladder: ask_parcel #speak]
* {band <= 3} [こんばんは。わたしの荷物があると思うんですが、受け取ることはできますか。 #tone: warm #lvl: 2 #ladder: ask_parcel #speak #vocab: 受け取る]
* {band >= 3} [こんばんは。荷物を預かっていただいていると通知が来たので、受け取りに来ました。 #tone: warm #lvl: 3 #ladder: ask_parcel #speak #vocab: 通知]
* {band == 4} [夜分に失礼いたします。こちらで荷物を預かっていただいているとの通知をいただきまして、受け取りに伺いました。 #tone: warm #lvl: 4 #ladder: ask_parcel #speak #vocab: 通知]
* [荷物。ください。 #tone: blunt #lvl: 1]
  ~ rel_guard -= 1
  管理人：荷物…どちらのお部屋の方ですか。 #explain: give_your_unit
-
-> unit_loop

= unit_loop
{stopping:
- 管理人：はい。何号室ですか。 #loop: unit #stretch #explain: give_your_unit
- 管理人：すみません、お部屋の番号をお願いします。 #loop: unit #stretch
}
* [高い建物です。 #tone: neutral #lvl: 1]
  管理人：高い建物は四つありますよ。
  -> unit_loop
* [名前が書いてあります。 #tone: neutral #lvl: 1]
  管理人：荷物がたくさんあるので、お部屋の番号をお願いします。
  -> unit_loop
+ {band == 1} [B棟の1203号室です。 #tone: warm #lvl: 1 #ladder: give_unit #speak #vocab: 号室]
  -> found
+ {band <= 2} [B棟の1203号室です。お願いします。 #tone: warm #lvl: 2 #ladder: give_unit #speak #vocab: 号室]
  -> found
+ {band >= 2} [B棟の1203号室です。12階の3号室です。 #tone: warm #lvl: 3 #ladder: give_unit #speak #vocab: 号室]
  -> found
+ {band >= 3} [B棟1203号室で届いているかと思います。12階の3号室です。 #tone: warm #lvl: 4 #ladder: give_unit #speak #vocab: 号室]
  -> found

= found
~ rel_guard += 1
管理人：1203号室…はい、ありました！お荷物は二つです。大きい箱と、小さい箱です。 #note: parcels=二つ
相手が必要なことを一つ、はっきり伝えました。 #pattern: request #framework: what_where_how
-> DONE

=== gp2_the_boxes ===
管理人さんが大きい箱をくれました。そして、また座りました。
-> parcel_check

= parcel_check
荷物はいくつありますか。 #recall: parcels
* [一つ]
  もっと多かったです。メモを確認しましょう。 #explain: check_notes
  -> parcel_check
* [三つ]
  もっと少なかったです。メモを確認しましょう。 #explain: check_notes
  -> parcel_check
+ [二つ #correct]
  -> second

= second
* {band <= 2} [すみません。荷物は二つですよね。 #tone: warm #lvl: 1 #ladder: ask_second #speak]
* {band <= 3} [すみません、荷物は二つだと思うんですが、小さいほうはどこですか。 #tone: warm #lvl: 2 #ladder: ask_second #speak]
* {band >= 3} [すみません、たしか二つあったと思うんですが。大きい箱と、小さい箱が。 #tone: warm #lvl: 3 #ladder: ask_second #speak]
* {band == 4} [恐れ入ります、念のための確認ですが、大きい箱のほかに、小さいお荷物ももう一つあったかと思うのですが。 #tone: warm #lvl: 4 #ladder: ask_second #speak]
* [もう一つは？ #tone: blunt #lvl: 1]
  管理人：はいはい、今探してますよ。
-
管理人：あっ、失礼しました！小さいほう、こちらです。おやすみなさい！
管理人さんにあいさつしましょう。後ろから順番に並べてください。 #game: sentence_builder:guard_goodnight_back
相手が言ったことを思い出してもらい、お願いを一つはっきり伝えました。 #pattern: request #framework: acknowledge_remind_ask
-> DONE
