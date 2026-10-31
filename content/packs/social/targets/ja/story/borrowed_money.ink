// Hanashishou 話匠 — Social / Friends / The money she owes (Japanese version)
// Localised to Japan: a friend still owes you for a concert ticket. Bring it up kindly, pin down a date, then settle by PayPay.

VAR band = 2
VAR rel_aisyah = 0

=== bm1_the_reminder ===
友だちの美咲とカフェでお茶をしています。2か月前、コンサートのチケットを2人分払いました。美咲の分は1万2千円です。まだ返してもらっていません。そして美咲は、新しいスマホを買ったばかりです。 #note: amount=1万2千円
美咲：見て、新しいスマホ！カメラがすごいの。 #explain: money_with_friends
* {band <= 2} [わあ、いいね！ところで、コンサートのチケット代なんだけど…。 #tone: warm #lvl: 1 #ladder: raise_money #speak]
* {band <= 3} [わあ、すごくいいね！あ、そういえば、コンサートのチケットのことなんだけど…。 #tone: warm #lvl: 2 #ladder: raise_money #speak]
* {band >= 3} [きれいだね！あ、そういえば、コンサートのチケット代のこと、聞こうと思ってたんだ。 #tone: warm #lvl: 3 #ladder: raise_money #speak]
* {band == 4} [そのカメラ、すごいね！お金の話が出たついでに言うと、コンサートのチケット代のこと、ちょっと聞きたかったんだ。 #tone: warm #lvl: 4 #ladder: raise_money #speak #vocab: ついでに]
* [お金、返して。 #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  美咲：え…うん。いきなりだね。 #explain: money_with_friends
-
-> later_loop

= later_loop
{stopping:
- 美咲：あ！そうだ、チケット代。今度払うね！ #loop: later #stretch #explain: pin_down_a_date
- 美咲：近いうちに、近いうちに。心配しないで！ #loop: later #stretch
}
* [うん、いいよ。 #tone: neutral #lvl: 1]
  「今度」はもう2か月です。やさしく、日にちを聞きましょう。 #explain: pin_down_a_date
  -> later_loop
* [もういいよ。 #tone: neutral #lvl: 1]
  1万2千円です。本当はよくないですよね。 #explain: money_with_friends
  -> later_loop
+ {band == 1} [ありがとう。今週の金曜日に払える？ #tone: warm #lvl: 1 #ladder: ask_date #speak]
  -> settled
+ {band <= 2} [ありがとう！金曜日までに返してもらえる？家賃に使いたくて。 #tone: warm #lvl: 2 #ladder: ask_date #speak]
  -> settled
+ {band >= 2} [大丈夫だよ。ただ、来週家賃の支払いがあるから、金曜日までにお願いできるかな。 #tone: warm #lvl: 3 #ladder: ask_date #speak]
  -> settled
+ {band >= 3} [急かすつもりはないんだけど、来週家賃の引き落としがあって。金曜日までに何とかしてもらえると助かるな。 #tone: warm #lvl: 4 #ladder: ask_date #speak #vocab: 急かす]
  -> settled

= settled
~ rel_aisyah += 1
美咲：もちろん！ごめん、すっかり忘れてた。金曜日、約束する。
スマホをほめて、やさしく思い出させて、はっきり日にちを決めました。 #pattern: request #framework: acknowledge_remind_ask
-> DONE

=== bm2_the_transfer ===
金曜日の朝。美咲からメッセージが来ます。
美咲：今送るね！本当にごめん。いくらだったっけ？
-> amount_check

= amount_check
美咲はいくら返しますか。 #recall: amount
* [6千円]
  それでは半分です。メモを確認しましょう。 #explain: check_notes
  -> amount_check
* [2万4千円]
  それは2人分です。美咲が払うのは自分の分だけです。メモを確認しましょう。 #explain: check_notes
  -> amount_check
+ [1万2千円 #correct]
  1万2千円。チケット1枚分です。
  -> how

= how
美咲：どうやって送ればいい？
払い方を伝えましょう。言葉を順番に並べてください。 #game: sentence_builder:duitnow_front
美咲：送った！待っててくれてありがとう。
* {band <= 2} [届いたよ、ありがとう！また来週ね。 #tone: warm #lvl: 1 #ladder: thank_friend #speak]
* {band <= 3} [届いたよ、ありがとう、美咲！家賃、本当に助かる。 #tone: warm #lvl: 2 #ladder: thank_friend #speak]
* {band >= 3} [届いた、ありがとう！正直、今月はすごく助かったよ。次のコーヒーはおごるね。 #tone: warm #lvl: 3 #ladder: thank_friend #speak #vocab: おごる]
* {band == 4} [ちゃんと届いたよ、ありがとう！おかげで今月の肩の荷が下りたよ。次のお茶はわたしのおごりね。 #tone: warm #lvl: 4 #ladder: thank_friend #speak #vocab: おごる]
-
美咲：やった！
金額を確認し、払い方を伝えて、気持ちよく終わらせました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
