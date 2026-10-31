// Hanashishou 話匠 — Daily Life / Errands / Card blocked
// Your bank card is declined; call the bank to unblock it. Then a scam call asks for your PIN: refuse politely.

VAR band = 2
VAR rel_bank = 0

=== b1_declined ===
At the supermarket checkout, your card is declined twice. The cashier is waiting. Guess: what should you do first? #predict: card_first #vocab: declined
* [Pay another way, then call the bank. #correct]
* [Keep trying the card.]
* [Argue with the cashier.]
-
You pay in cash. Outside, you call the number on the back of your card. #vocab: hotline
Officer: Good afternoon, thank you for calling. How may I help you?
* {band <= 2} [My card is not working. #tone: neutral #lvl: 1 #ladder: report_card #speak]
  Officer: I'm sorry to hear that. When did it stop working?
  You tell the officer: just now, at a supermarket.
* {band <= 3} [Hello, my debit card doesn't work. It was declined at a shop just now. #tone: warm #lvl: 2 #ladder: report_card #speak]
  ~ rel_bank += 1
* {band >= 3} [Hi, my debit card was declined twice at a supermarket just now. Could you check what's wrong? #tone: warm #lvl: 3 #ladder: report_card #speak]
  ~ rel_bank += 1
* {band == 4} [Hi, my debit card was declined twice at a supermarket about ten minutes ago, and I'm not sure why. Could you check whether there's a block on it? #tone: warm #lvl: 4 #ladder: report_card #speak]
  ~ rel_bank += 1
* [Your bank blocked my card! Fix it now. #tone: blunt #lvl: 1]
  ~ rel_bank -= 1
  Officer: I'm sorry about that. Let me check for you.
-
Officer: For security, may I have the last four digits of your card? Thank you: card ending 4821. #note: card=4821 #explain: security_questions
Officer: I see three wrong PIN attempts at an ATM this morning, so the card was blocked for security. #vocab: PIN
You remember: this morning you typed your old PIN by mistake.
-> fix_loop

= fix_loop
{stopping:
- Officer: I can unblock it now, or send you a new card. Which would you prefer? #loop: fix #stretch
- Officer: Sorry, I need to know: unblock this card, or a new one? #loop: fix #stretch
}
* [Yes. #tone: neutral #lvl: 1]
  Officer: Erm... yes to which one? #explain: dont_fake_understanding
  -> fix_loop
* [I don't know. You decide. #tone: neutral #lvl: 1]
  Officer: I'm sorry, I can't decide for you. #explain: vague_bank
  -> fix_loop
+ {band == 1} [Please unblock it. #tone: neutral #lvl: 1 #ladder: choose_fix #speak]
  -> fixed
+ {band <= 2} [Can you unblock it, please? I need it today. #tone: warm #lvl: 2 #ladder: choose_fix #speak #vocab: unblock]
  -> fixed
+ {band >= 2} [Could you unblock it today, please? I still have the card, and I know the right PIN now. #tone: warm #lvl: 3 #ladder: choose_fix #speak #vocab: unblock]
  -> fixed
+ {band >= 3} [If possible, I'd rather unblock it than get a new card. I still have it, and I've checked the PIN. #tone: warm #lvl: 4 #ladder: choose_fix #speak]
  -> fixed

= fixed
Officer: Done. Your card is unblocked. Please wait 15 minutes before you use it. #note: wait=15 minutes
Practise the request. Build it word by word. #game: sentence_builder:bank_unblock_front
-> wait_check

= wait_check
Before you go back into the shop: how long did the officer say to wait? #recall: wait
* [5 minutes]
  You check your notes. It was longer. #explain: check_notes
  -> wait_check
* [50 minutes]
  You check your notes. It wasn't that long. #explain: check_notes
  -> wait_check
+ [15 minutes #correct]
  Right. You buy a coffee and wait. After 15 minutes, the card works.
  You said what happened, where and when, and asked for one clear fix. #pattern: complaint #framework: problem_place_time
  -> DONE

=== b2_the_call ===
That evening, your phone rings. A man says he is calling from your bank.
Caller: Hello, this is your bank. There is a problem with your card. To fix it, please tell me your PIN and the code we just sent you. #explain: bank_scam #vocab: scam
-> scam_loop

= scam_loop
{stopping:
- Caller: Sir, I just need your PIN and the code. It's urgent. #loop: scam #stretch #vocab: urgent
- Caller: If you don't tell me now, your card will be blocked again! #loop: scam #stretch
}
* [OK... my PIN is... #tone: neutral #lvl: 1]
  You stop. Banks never ask for your PIN. #explain: bank_scam
  -> scam_loop
* [You're a liar! #tone: blunt #lvl: 1]
  Caller: Sir, please calm down and give me the code. #explain: stay_calm_scam
  -> scam_loop
+ {band == 1} [No. I will call my bank. #tone: neutral #lvl: 1 #ladder: refuse_scam #speak]
  -> safe
+ {band <= 2} [Sorry, I can't give you my PIN. I'll call the bank myself. #tone: neutral #lvl: 2 #ladder: refuse_scam #speak]
  -> safe
+ {band >= 2} [I'm not comfortable sharing my PIN on the phone. I'll call the number on my card instead. #tone: neutral #lvl: 3 #ladder: refuse_scam #speak]
  -> safe
+ {band >= 3} [I'm afraid I never share my PIN or one-time codes over the phone. I'll contact the bank directly, on the number printed on my card. #tone: formal #lvl: 4 #ladder: refuse_scam #speak #vocab: one-time code]
  -> safe

= safe
The caller hangs up. You call the number on your card, and the bank confirms: they never called you.
You said no calmly, gave a reason, and chose a safe alternative. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
