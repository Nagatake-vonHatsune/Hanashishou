// Hanashishou 話匠 — Health / Staying well / The gym (Japanese version)
// Localised to Japan: joining a sports gym without picking the wrong plan, then taking a break (休会) instead of quitting.

VAR band = 2
VAR rel_staff = 0

=== g1_the_counter ===
会社の近くのスポーツジムに入会したいです。でも、行けるのは夜、19時以降だけです。
スタッフ：こんにちは！ご入会をお考えですか。 #explain: gym_plans
* {band <= 2} [はい。1か月いくらですか。 #tone: neutral #lvl: 1 #ladder: ask_plans #speak]
* {band <= 3} [はい、入会したいんですが、月会費はいくらですか。 #tone: warm #lvl: 2 #ladder: ask_plans #speak]
* {band >= 3} [はい、入会を考えているんですが、どんなプランがあって、月いくらになりますか。 #tone: warm #lvl: 3 #ladder: ask_plans #speak]
* {band == 4} [はい、入会を検討しておりまして。主に平日の夜に通う予定なのですが、プランについてご説明いただけますか。 #tone: warm #lvl: 4 #ladder: ask_plans #speak #vocab: 検討]
* [値段は？ #tone: blunt #lvl: 1]
  スタッフ：ええと、どちらのプランでしょうか。 #explain: one_word_answers
-
スタッフ：プランは二つです。レギュラー会員は月12,000円で、いつでもご利用いただけます。デイタイム会員は月7,000円ですが、ご利用は17時までです。 #note: offpeak=17時まで #vocab: デイタイム
-> plan_loop

= plan_loop
{stopping:
- スタッフ：デイタイム会員がいちばんお得ですよ！こちらでお手続きしましょうか。 #loop: plan #stretch #explain: read_the_conditions
- スタッフ：デイタイム、いかがですか。とても人気なんですよ！ #loop: plan #stretch
}
* [じゃあ、デイタイムで。 #tone: neutral #lvl: 1]
  スタッフ：ありがとうございます！念のため、デイタイムは17時までですが、大丈夫ですか。 #explain: read_the_conditions
  -> plan_loop
* [いちばん安いのをお願いします。 #tone: neutral #lvl: 1]
  思い出してください。行けるのは19時以降です。いちばん安いプランでは入れません。 #explain: read_the_conditions
  -> plan_loop
+ {band == 1} [19時からしか行けません。レギュラーをお願いします。 #tone: warm #lvl: 1 #ladder: choose_plan #speak]
  -> joined
+ {band <= 2} [19時以降しか行けないので、レギュラー会員のほうがいいです。 #tone: warm #lvl: 2 #ladder: choose_plan #speak]
  -> joined
+ {band >= 2} [デイタイムもいいんですが、仕事のあと19時ごろしか行けないので、レギュラーにします。 #tone: warm #lvl: 3 #ladder: choose_plan #speak]
  -> joined
+ {band >= 3} [魅力的なプランですが、19時以降しか伺えないので、デイタイムでは難しいかと思います。レギュラー会員でお願いいたします。 #tone: warm #lvl: 4 #ladder: choose_plan #speak]
  -> joined

= joined
~ rel_staff += 1
スタッフ：レギュラー会員、月12,000円ですね。ようこそ！ #note: plan=レギュラー
おすすめを断り、理由を伝えて、自分に合うプランを選びました。 #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== g2_the_pause ===
2か月後。会社から6週間の海外出張を頼まれました。会員はやめたくありませんが、留守のあいだは払いたくありません。
-> plan_check

= plan_check
スタッフ：こんにちは！どちらのプランのご利用でしたか。 #recall: plan
* [デイタイム]
  スタッフ：あれ、システムでは違うプランになっていますね。メモを確認してください。 #explain: check_notes
  -> plan_check
* [学生]
  スタッフ：学生会員…ではないようですね。メモを確認してください。 #explain: check_notes
  -> plan_check
+ [レギュラー #correct]
  スタッフ：レギュラー会員ですね。本日はどうなさいましたか。
  -> pause

= pause
* {band <= 2} [6週間、出張に行きます。6週間、お金を払いたくないです。 #tone: neutral #lvl: 1 #ladder: pause_request #speak]
* {band <= 3} [仕事で6週間いないんですが、会員を休むことはできますか。 #tone: warm #lvl: 2 #ladder: pause_request #speak]
* {band >= 3} [6週間ほど出張で留守にするので、退会ではなく、休会することはできますか。 #tone: warm #lvl: 3 #ladder: pause_request #speak #vocab: 休会]
* {band == 4} [実は6週間の海外出張が決まりまして、退会ではなく、その間だけ休会させていただくことは可能でしょうか。 #tone: warm #lvl: 4 #ladder: pause_request #speak #vocab: 休会]
* [やめます。 #tone: blunt #lvl: 1]
  スタッフ：ご退会ですか？退会の手数料が3,000円かかりますが、よろしいですか。 #explain: pause_not_cancel
-
スタッフ：かしこまりました。休会は最長2か月までで、手数料は月1,000円です。
いつから休むか、伝えましょう。言葉を順番に並べてください。 #game: sentence_builder:gym_freeze_front
何をしたいか、理由、そしていつからかを伝えました。 #pattern: request #framework: request_reason_deadline
-> DONE
