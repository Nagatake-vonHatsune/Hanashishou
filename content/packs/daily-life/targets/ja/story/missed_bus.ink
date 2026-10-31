// Hanashishou 話匠 — Daily Life / Travel / The missed bus (Japanese version)
// Localised to Japan: missing the highway bus (高速バス) from Shinjuku to Sendai. Explain briefly, ask to change rather than argue about a refund, then check the details.

VAR band = 2
VAR rel_clerk = 0

=== mb1_the_counter ===
バスタ新宿。10時発の仙台行きの高速バスは、5分前に出てしまいました。道がすごく混んでいたんです。
窓口：次の方、どうぞ。
* {band <= 2} [すみません。バスに乗れませんでした。10時の仙台行きです。 #tone: neutral #lvl: 1 #ladder: explain_missed #speak]
* {band <= 3} [すみません、10時の仙台行きに乗り遅れてしまったんです。道がすごく混んでいて。 #tone: warm #lvl: 2 #ladder: explain_missed #speak #vocab: 乗り遅れる]
* {band >= 3} [すみません、渋滞に巻き込まれて、10時の仙台行きに乗り遅れてしまいました。どうしたらいいでしょうか。 #tone: warm #lvl: 3 #ladder: explain_missed #speak #vocab: 渋滞]
* {band == 4} [恐れ入ります。ひどい渋滞に巻き込まれてしまい、10時発の仙台行きに乗り遅れてしまいました。何か方法はございますでしょうか。 #tone: warm #lvl: 4 #ladder: explain_missed #speak #vocab: 渋滞]
* [バスが勝手に行っちゃった！ #tone: blunt #lvl: 1]
  ~ rel_clerk -= 1
  窓口：バスは時間どおりに出発いたしますので…。 #explain: change_not_refund
-
-> refund_loop

= refund_loop
{stopping:
- 窓口：申し訳ございませんが、乗り遅れの場合は払い戻しができないんです。 #loop: refund #stretch #explain: change_not_refund
- 窓口：先ほども申し上げましたが、払い戻しは…。 #loop: refund #stretch
}
* [でも、お金を返してください！ #tone: neutral #lvl: 1]
  窓口：お気持ちはわかりますが、規則でできないんです。 #explain: change_not_refund
  -> refund_loop
* [じゃあ…どうすればいいですか。 #tone: neutral #lvl: 1]
  係の人は、自分に「できること」を頼まれるのを待っています。 #explain: change_not_refund
  -> refund_loop
+ {band == 1} [わかりました。次のバスに乗れますか。 #tone: warm #lvl: 1 #ladder: ask_change #speak]
  -> changed
+ {band <= 2} [わかりました。では、次のバスに変更してもらえませんか。 #tone: warm #lvl: 2 #ladder: ask_change #speak]
  -> changed
+ {band >= 2} [そうですよね。それなら、次の便に変更していただけますか。手数料がかかってもかまいません。 #tone: warm #lvl: 3 #ladder: ask_change #speak]
  -> changed
+ {band >= 3} [ごもっともです。払い戻しは結構ですので、手数料がかかっても、次の便に振り替えていただくことは可能でしょうか。 #tone: warm #lvl: 4 #ladder: ask_change #speak #vocab: 振り替える]
  -> changed

= changed
~ rel_clerk += 1
窓口：かしこまりました。次は11時30分発です。変更手数料が500円かかります。 #note: next=11時30分
一言で事情を伝え、規則とは争わずに、相手ができることを頼みました。 #pattern: request #framework: soften_effect_request
-> DONE

=== mb2_the_platform ===
500円を払います。列でとなりの男性が、ビジネス雑誌を読んでいます。表紙には、ロボットアームを持ったスタートアップの創業者、ジンクスが写っています。
-> time_check

= time_check
窓口：こちらが新しいチケットです。今度は乗り遅れないように、出発は何時でしたか。 #recall: next
* [11時]
  早すぎますが、遅れるよりはいいですね。メモを確認しましょう。 #explain: check_notes
  -> time_check
* [12時30分]
  また乗り遅れてしまいます！メモを確認しましょう。 #explain: check_notes
  -> time_check
+ [11時30分 #correct]
  窓口：11時30分です。そうです。
  -> platform

= platform
乗り場を聞きましょう。言葉を順番に並べてください。 #game: sentence_builder:platform_front
窓口：C7番乗り場です。出発の15分前から乗車できます。
* {band <= 2} [C7番ですね。ありがとうございました！ #tone: warm #lvl: 1 #ladder: thank_clerk #speak]
* {band <= 3} [C7番乗り場で、15分前からですね。助かりました、ありがとうございます！ #tone: warm #lvl: 2 #ladder: thank_clerk #speak]
* {band >= 3} [C7番乗り場、11時15分から乗車ですね。手続きしていただいて、本当にありがとうございました。 #tone: warm #lvl: 3 #ladder: thank_clerk #speak]
* {band == 4} [C7番乗り場、11時15分から乗車ですね。ご丁寧に対応していただき、ありがとうございました。おかげで旅行があきらめずにすみました。 #tone: warm #lvl: 4 #ladder: thank_clerk #speak]
-
窓口：いえいえ。よいご旅行を！
声をかけ、質問を一つはっきりして、お礼を言いました。 #pattern: thanks #framework: excuse_ask_thank
-> DONE
