// Hanashishou 話匠 — Daily Life / Errands / Card blocked (Japanese version)
// Localised to Japan: a debit card stops at the register; the bank's コールセンター; then a phone scam asking for your 暗証番号.

VAR band = 2
VAR rel_bank = 0

=== b1_declined ===
スーパーのレジで、デビットカードが2回とも使えませんでした。店員が待っています。最初にどうするのがいいでしょう？ #predict: card_first #vocab: 使えない
* [別の方法で払って、あとで銀行に電話する。 #correct]
* [何度もカードを試す。]
* [店員と言い争う。]
-
現金で払いました。店の外で、カードの裏にある番号に電話します。 #vocab: コールセンター
オペレーター：お電話ありがとうございます。さくら銀行コールセンターでございます。ご用件をお伺いします。
* {band <= 2} [カードが使えません。 #tone: neutral #lvl: 1 #ladder: report_card #speak]
  オペレーター：申し訳ございません。いつから使えなくなりましたか。
  さっきスーパーで、と伝えました。
* {band <= 3} [すみません、デビットカードが使えないんです。さっき、お店で使えませんでした。 #tone: warm #lvl: 2 #ladder: report_card #speak]
  ~ rel_bank += 1
* {band >= 3} [さきほどスーパーでデビットカードが2回使えなかったんです。どうなっているか確認していただけますか。 #tone: warm #lvl: 3 #ladder: report_card #speak]
  ~ rel_bank += 1
* {band == 4} [10分ほど前にスーパーでデビットカードが2回とも通らなかったのですが、原因がわからなくて。利用停止になっていないか、確認していただけますでしょうか。 #tone: warm #lvl: 4 #ladder: report_card #speak #vocab: 利用停止]
  ~ rel_bank += 1
* [おたくの銀行がカードを止めたんでしょう！早く直して。 #tone: blunt #lvl: 1]
  ~ rel_bank -= 1
  オペレーター：ご不便をおかけして申し訳ございません。お調べいたします。
-
オペレーター：ご本人確認のため、カード番号の下4桁をお願いいたします。…ありがとうございます。下4桁が4821のカードですね。 #note: card=4821 #explain: security_questions
オペレーター：今朝、ATMで暗証番号が3回間違って入力されたため、安全のためにロックがかかっております。 #vocab: 暗証番号
今朝、ATMで古い暗証番号を押してしまったことを思い出しました。
-> fix_loop

= fix_loop
{stopping:
- オペレーター：このカードのロックを解除するか、新しいカードを発行するか、どちらになさいますか。 #loop: fix #stretch
- オペレーター：恐れ入ります、解除と再発行、どちらがよろしいでしょうか。 #loop: fix #stretch #vocab: 再発行
}
* [はい。 #tone: neutral #lvl: 1]
  オペレーター：あの…どちらでしょうか。 #explain: dont_fake_understanding
  -> fix_loop
* [わかりません。決めてください。 #tone: neutral #lvl: 1]
  オペレーター：申し訳ございませんが、こちらでは決められないんです。 #explain: vague_bank
  -> fix_loop
+ {band == 1} [ロックを解除してください。 #tone: neutral #lvl: 1 #ladder: choose_fix #speak]
  -> fixed
+ {band <= 2} [ロックを解除してもらえますか。今日使いたいんです。 #tone: warm #lvl: 2 #ladder: choose_fix #speak #vocab: 解除]
  -> fixed
+ {band >= 2} [今日中にロックを解除していただけますか。カードは手元にありますし、正しい暗証番号もわかりました。 #tone: warm #lvl: 3 #ladder: choose_fix #speak #vocab: 解除]
  -> fixed
+ {band >= 3} [もし可能でしたら、再発行ではなくロックの解除でお願いできますでしょうか。カードは手元にあり、暗証番号も確認済みです。 #tone: warm #lvl: 4 #ladder: choose_fix #speak]
  -> fixed

= fixed
オペレーター：ロックを解除いたしました。ご利用は15分ほどお待ちください。 #note: wait=15分
お願いの言い方を練習しましょう。言葉を順番に並べてください。 #game: sentence_builder:bank_unblock_front
-> wait_check

= wait_check
お店に戻る前に確認です。オペレーターは何分待つように言いましたか？ #recall: wait
* [5分]
  メモを見直しました。もっと長かったです。 #explain: check_notes
  -> wait_check
* [50分]
  メモを見直しました。そんなに長くありませんでした。 #explain: check_notes
  -> wait_check
+ [15分 #correct]
  そうです。コーヒーを買って待ちました。15分後、カードが使えました。
  何が、どこで、いつ起きたかを伝えて、してほしいことをひとつはっきり頼みました。 #pattern: complaint #framework: problem_place_time
  -> DONE

=== b2_the_call ===
その夜、電話が鳴りました。銀行の者だと名乗る男性です。
男：さくら銀行の者です。お客様のカードに問題がございまして。手続きのため、暗証番号と、今お送りした確認コードを教えていただけますか。 #explain: bank_scam #vocab: 詐欺
-> scam_loop

= scam_loop
{stopping:
- 男：お急ぎいただかないと困るんです。暗証番号とコードをお願いします。 #loop: scam #stretch
- 男：今教えていただけないと、カードがまた止まってしまいますよ！ #loop: scam #stretch
}
* [えっと…暗証番号は… #tone: neutral #lvl: 1]
  言いかけて、やめました。銀行は暗証番号を聞きません。 #explain: bank_scam
  -> scam_loop
* [うそつき！ #tone: blunt #lvl: 1]
  男：落ち着いてください。コードだけでいいので。 #explain: stay_calm_scam
  -> scam_loop
+ {band == 1} [いいえ。銀行に電話します。 #tone: neutral #lvl: 1 #ladder: refuse_scam #speak]
  -> safe
+ {band <= 2} [すみません、暗証番号は言えません。自分で銀行に電話します。 #tone: neutral #lvl: 2 #ladder: refuse_scam #speak]
  -> safe
+ {band >= 2} [電話で暗証番号をお伝えすることはできません。カードに書いてある番号に、こちらからかけ直します。 #tone: neutral #lvl: 3 #ladder: refuse_scam #speak #vocab: かけ直す]
  -> safe
+ {band >= 3} [申し訳ありませんが、暗証番号や確認コードを電話でお伝えすることはいたしません。カードに記載されている番号に、直接問い合わせます。 #tone: formal #lvl: 4 #ladder: refuse_scam #speak #vocab: 確認コード]
  -> safe

= safe
男は電話を切りました。カードの番号に電話すると、銀行は「こちらからはお電話していません」と言いました。
落ち着いて断り、理由を言い、安全な方法を選びました。 #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
