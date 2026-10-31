// Hanashishou 話匠 — Social Life / Azula moments / Not as ordered (Japanese version; a demanding perfectionist)
// A dish arrives wrong and your friend is ready to explode: raise it calmly with the waiter, then thank him.

VAR band = 2
VAR rel_azula = 0

=== re1_the_steak ===
上司のアズーラと、取引先とのすてきなレストランでの夕食です。アズーラはステーキをミディアムレアで注文しました。でも、来たのはウェルダンです。 #note: order=ミディアムレア #explain: about_azula
アズーラ：ウェルダン。ミディアムレアとはっきり言ったわ。呼びなさい。いいえ、私が言う。 #explain: calm_complaint
-> calm_loop

= calm_loop
{stopping:
- アズーラ：ありえない。支配人とシェフを呼んで、書面で謝罪させなさい。 #loop: calm #stretch
- アズーラ：なぜ座ったままなの？店員が行ってしまうわよ！ #loop: calm #stretch
- アズーラ：いいわ。あなたが言いなさい。でも、直らなかったら私が言う。 #loop: calm #stretch
}
* [落ち着いて、アズーラ。 #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  アズーラ：私に「落ち着いて」なんて言わないで。 #explain: calm_complaint
  -> calm_loop
* [すみません！これ、違います！ #tone: blunt #lvl: 1]
  ウェイター：あ…どこが違いますか。 #explain: calm_complaint
  -> calm_loop
* [大丈夫です、食べましょう。 #tone: neutral #lvl: 1]
  アズーラ：絶対にいや。 #explain: calm_complaint
  -> calm_loop
+ {band == 1} [すみません。このステーキはウェルダンです。ミディアムレアを頼みました。 #tone: warm #lvl: 1 #ladder: raise_order #speak]
  -> fixed
+ {band <= 2} [すみません、このステーキ、ウェルダンみたいなんです。ミディアムレアを頼んだんですが。 #tone: warm #lvl: 2 #ladder: raise_order #speak]
  -> fixed
+ {band >= 2} [お忙しいところすみません。ちょっと行き違いがあったようで、ミディアムレアでお願いしたんですが、ウェルダンになっています。替えていただけますか。 #tone: warm #lvl: 3 #ladder: raise_order #speak]
  -> fixed
+ {band >= 3} [恐れ入ります。ミディアムレアでお願いしていたのですが、焼き加減がウェルダンになっているようです。お手数ですが、焼き直していただくことは可能でしょうか。 #tone: warm #lvl: 4 #ladder: raise_order #speak #vocab: 焼き加減]
  -> fixed

= fixed
~ rel_azula += 1
ウェイター：大変申し訳ございません！すぐに新しいものをお作りします。
アズーラ：ふん。まあ…合格ね。
やわらかく切り出し、だれも責めずに何が違うかと、注文した内容を伝えました。 #pattern: complaint #framework: polite_correction
-> DONE

=== re2_the_new_one ===
10分後、ウェイターが戻ってきました。
-> order_check

= order_check
ウェイター：念のため確認ですが、焼き加減はどうなさいますか。 #recall: order
* [ウェルダン]
  アズーラの目が細くなりました。急いでメモを見ましょう。 #explain: check_notes
  -> order_check
* [ミディアム]
  おしい！メモを見ましょう。 #explain: check_notes
  -> order_check
+ [ミディアムレア #correct]
  ウェイター：ミディアムレアですね。お待たせいたしました。
  -> thanks

= thanks
アズーラがステーキを切ります。完璧です。アズーラは一度だけうなずきました。最高のほめ言葉です。
* {band <= 2} [ありがとうございました。とてもおいしいです。 #tone: warm #lvl: 1 #ladder: thank_waiter #speak]
* {band <= 3} [すぐに替えてくださって、ありがとうございました。完璧です。 #tone: warm #lvl: 2 #ladder: thank_waiter #speak]
* {band >= 3} [すぐに対応してくださって助かりました。焼き加減もちょうどいいです。おかげで彼女の機嫌も直りました。 #tone: warm #lvl: 3 #ladder: thank_waiter #speak #vocab: 対応]
* {band == 4} [迅速かつ丁寧にご対応いただき、ありがとうございました。焼き加減も申し分ありません。おかげさまで、すてきな夜になりました。 #tone: warm #lvl: 4 #ladder: thank_waiter #speak #vocab: 申し分ない]
-
もう一度、短くお礼を言いましょう。言葉を並べてください。 #game: sentence_builder:restaurant_thanks_front
{rel_azula >= 1: アズーラ：うまく対処したわね。レストランには毎回あなたを連れていくことにするわ。|アズーラ：次は私がやるわ。}
してもらったことを具体的に言ってお礼をし、それがどう役に立ったかも伝えました。 #pattern: thanks #framework: thank_specific_impact
-> DONE
