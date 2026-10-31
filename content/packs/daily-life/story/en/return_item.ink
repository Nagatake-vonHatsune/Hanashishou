// Hanashishou 話匠 — Daily Life / Shopping / Returning a shirt
// The shirt you bought is too small. Explain, show the receipt, accept an exchange, then buy carefully next time.

VAR band = 2
VAR rel_shop = 0

=== r1_the_problem ===
Yesterday you bought a shirt at a mall. At home, it's too small. Today you take it back. Guess: what will the shop assistant ask for first? #predict: receipt_first
* [The receipt. #correct]
* [Your phone number.]
* [Why you chose that colour.]
-
Assistant: Hi, can I help you?
* {band <= 2} [This shirt is too small. #tone: neutral #lvl: 1 #ladder: explain_return #speak #vocab: too small]
* {band <= 3} [Hi, I bought this shirt yesterday, but it's too small. #tone: warm #lvl: 2 #ladder: explain_return #speak #vocab: too small]
  ~ rel_shop += 1
* {band >= 3} [Hi, I bought this here yesterday, but it's a bit too small. Could I exchange it for a bigger size? #tone: warm #lvl: 3 #ladder: explain_return #speak #vocab: exchange]
  ~ rel_shop += 1
* {band == 4} [Hi, I bought this shirt here yesterday, but it turns out it's a size too small. Would it be possible to exchange it? I have the receipt. #tone: warm #lvl: 4 #ladder: explain_return #speak #vocab: turn out]
  ~ rel_shop += 1
* [This shirt is bad. Give me my money back. #tone: blunt #lvl: 1]
  ~ rel_shop -= 1
  Assistant: Erm... what's wrong with it?
  You explain that it's too small.
-
Assistant: Can I see the receipt? OK, bought yesterday, size S. #note: size=size S #vocab: receipt
-> refund_loop

= refund_loop
{stopping:
- Assistant: Sorry ah, we cannot refund. Exchange only. #loop: policy #stretch #explain: msian_cannot_refund #vocab: refund
- Assistant: So you want to change to which size? #loop: policy #stretch
- Assistant: Sorry, I need to know which size you want, then I can check. #loop: policy #stretch
}
* [But I want my money back. #tone: blunt #lvl: 1]
  ~ rel_shop -= 1
  Assistant: Sorry, the policy is exchange only. It's printed on the receipt. #explain: shop_policy
  -> refund_loop
* [Anything is OK. #tone: neutral #lvl: 1]
  Assistant: Anything? M or L? #explain: vague_shop
  -> refund_loop
+ {band == 1} [OK. Size M, please. #tone: neutral #lvl: 1 #ladder: choose_exchange #speak]
  -> exchanged
+ {band <= 2} [OK, no problem. Can I change it to size M? #tone: warm #lvl: 2 #ladder: choose_exchange #speak]
  ~ rel_shop += 1
  -> exchanged
+ {band >= 2} [That's fine. Could I change it to an M, please? If there's no M, an L is OK. #tone: warm #lvl: 3 #ladder: choose_exchange #speak]
  ~ rel_shop += 1
  -> exchanged
+ {band >= 3} [No problem, an exchange is fine. Could I swap it for a medium? If you're out of mediums, a large would work too. #tone: warm #lvl: 4 #ladder: choose_exchange #speak #vocab: swap #vocab: out of]
  ~ rel_shop += 1
  -> exchanged

= exchanged
Assistant: OK, size M. Here you go. Please keep your receipt. #note: new_size=size M
Practise the request. Put the chunks in order. #game: phrase_fit:return_request
You said what was wrong, showed proof, and asked for one clear fix. #pattern: complaint #framework: problem_proof_request
-> DONE

=== r2_next_time ===
A week later, you go back to buy the same shirt in blue. The same assistant is there.
-> size_check

= size_check
Assistant: Oh, you came last week, right? Which size did you change to? #recall: new_size
* [Size S]
  Assistant: S? That was the one that was too small. #explain: check_notes
  -> size_check
* [Size L]
  Assistant: Hmm, I don't think so... #explain: check_notes
  -> size_check
+ [Size M #correct]
  Assistant: Right, M. Same size in blue?
  -> buy

= buy
* {band <= 2} [Yes. Blue, size M, please. #tone: neutral #lvl: 1 #ladder: buy_again #speak]
* {band <= 3} [Yes, please. The same shirt in blue, size M. #tone: warm #lvl: 2 #ladder: buy_again #speak]
* {band >= 3} [Yes, the same one in blue, in a medium, please. Could I try it on first? #tone: warm #lvl: 3 #ladder: buy_again #speak #vocab: try on]
* {band == 4} [Yes, please: the same style in blue, in a medium. Would it be OK if I tried it on first, just to be sure? #tone: warm #lvl: 4 #ladder: buy_again #speak #vocab: try on]
-
Assistant: Sure, the fitting room is at the back. #vocab: fitting room
You asked for exactly what you wanted, and checked first so you won't need another exchange. #pattern: request #framework: order_item_detail
-> DONE
