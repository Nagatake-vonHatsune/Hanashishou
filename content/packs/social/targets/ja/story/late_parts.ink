// Hanashishou 話匠 — Social / Special guests / The late parts (Japanese version)
// Localised to Japan: a parts maker in Osaka. Your friend's motors are late and she's busy welding. Chase the supplier politely, pin down a real date, then give her the short version.

VAR band = 2
VAR rel_inventor = 0

=== lp1_the_call ===
発明家の友だちの工房です。ドローン用の小さいモーター200個が、月曜日に届くはずでした。今日は水曜日です。友だちは溶接中で手が離せないので、あなたに取引先への電話をお願いしました。 #vocab: 取引先
発明家：注文番号はMT-42！ていねいにね。でも、日にちはちゃんと聞いて。本当の日にち！ #note: order_no=MT-42
鈴木：はい、鈴木部品でございます。
* {band <= 2} [もしもし。注文番号MT-42です。月曜日に来ませんでした。 #tone: neutral #lvl: 1 #ladder: chase_order #speak]
* {band <= 3} [お世話になっています。注文番号MT-42の件でお電話しました。月曜日に届く予定でしたが、まだ来ていないんです。 #tone: warm #lvl: 2 #ladder: chase_order #speak]
* {band >= 3} [お世話になっております。注文番号MT-42の件なんですが、月曜日着の予定で、まだ届いていないんです。状況を確認してもらえますか。 #tone: warm #lvl: 3 #ladder: chase_order #speak]
* {band == 4} [お世話になっております。MT-42、月曜着の予定がまだ届いておりません。今どちらにあるか、わかりますか。 #tone: warm #lvl: 4 #ladder: chase_order #speak]
* [注文、どこですか。 #tone: blunt #lvl: 1]
  鈴木：ええと…どちらのご注文でしょうか。 #explain: chase_politely
-
-> date_loop

= date_loop
{stopping:
- 鈴木：ああ、MT-42ですね。申し訳ございません、工場からの出荷が遅れておりまして…。来週には、たぶん。 #loop: date #stretch #explain: firm_date
- 鈴木：来週には、届くと思うんですが…。 #loop: date #stretch
- 鈴木：ちょっと、はっきりとは…。 #loop: date #stretch
}
* [じゃあ、来週で。 #tone: neutral #lvl: 1]
  発明家：（マスクの向こうから）「来週」は日にちじゃない！月曜？金曜？聞いて！ #explain: firm_date
  -> date_loop
* [早くしてください。 #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  鈴木：こちらも急ぎたいのですが、工場のほうが…。
  -> date_loop
+ {band == 1} [来週の何曜日ですか。 #tone: warm #lvl: 1 #ladder: pin_down_date #speak]
  -> pinned
+ {band <= 2} [何日に届きますか。デモでモーターを使うんです。 #tone: warm #lvl: 2 #ladder: pin_down_date #speak]
  -> pinned
+ {band >= 2} [具体的な日にちを教えてもらえますか。20日のデモの前に必要なんです。 #tone: warm #lvl: 3 #ladder: pin_down_date #speak #vocab: 具体的]
  -> pinned
+ {band >= 3} [工場のご事情はわかります。ただ、20日がデモなんです。最悪でも何日までに、と言えますか。 #tone: warm #lvl: 4 #ladder: pin_down_date #speak]
  -> pinned

= pinned
鈴木：少々お待ちください…。17日の火曜日、午前中にお届けします。追跡番号もお送りします。 #note: new_date=17日の火曜日、午前中
お願いを一つにしぼり、理由と期限を伝えました。 #pattern: request #framework: request_reason_deadline
-> DONE

=== lp2_the_report ===
友だちが溶接マスクを上げました。鼻には黒いすすがついています。
発明家：で？で？ぜんぶ教えて。短くね！
-> date_check

= date_check
モーターはいつ届きますか。 #recall: new_date
* [来週、たぶん]
  それは最初の答えです。本当の日にちを聞きました。メモを確認しましょう。 #explain: check_notes
  -> date_check
* [20日の金曜日、午前中]
  20日はデモの日です。メモを確認しましょう。 #explain: check_notes
  -> date_check
+ [17日の火曜日、午前中 #correct]
  -> brief

= brief
~ rel_inventor += 1
* {band <= 2} [モーターは17日の火曜日に来ます。午前中です。 #tone: warm #lvl: 1 #ladder: brief_inventor #speak]
* {band <= 3} [いいニュース！モーターは17日の火曜日、午前中に届くよ。追跡番号も送ってくれるって。 #tone: warm #lvl: 2 #ladder: brief_inventor #speak]
* {band >= 3} [短く言うと、工場の出荷が遅れてたけど、モーターは17日の火曜日の午前中に届くって。デモの3日前だよ。 #tone: warm #lvl: 3 #ladder: brief_inventor #speak]
* {band == 4} [17日の火曜、午前中。デモまで3日あるよ。 #tone: warm #lvl: 4 #ladder: brief_inventor #speak #vocab: 余裕]
* [火曜日。以上。 #tone: blunt #lvl: 1]
  発明家：どの火曜日？今週？午前？午後？くわしく、くわしく！
-
発明家：デモの3日前！さすが！コーヒーおごるね！
鈴木さんに追跡番号をお願いしましょう。言葉を順番に並べてください。 #game: sentence_builder:parts_tracking_front
何があったか、新しい日にち、それが何を意味するかを短く伝えました。 #pattern: description #framework: present_past_future
-> DONE
