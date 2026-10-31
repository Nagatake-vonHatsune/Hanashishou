// Hanashishou 話匠 — Daily Life / Shopping / Haggling at the night market
// Bargain for a bag: show interest, make a reasonable offer with a reason, meet in the middle, and confirm.

VAR band = 2
VAR rel_seller = 0

=== ph1_the_stall ===
A night market. You like a canvas bag at a stall. There's no price tag. Your budget is about 60 ringgit.
* {band <= 2} [Hi! This bag is nice. How much is it? #tone: warm #lvl: 1 #ladder: ask_price #speak]
* {band <= 3} [Hi, I really like this bag. How much is it? #tone: warm #lvl: 2 #ladder: ask_price #speak]
* {band >= 3} [Hi! This bag is lovely. How much are you asking for it? #tone: warm #lvl: 3 #ladder: ask_price #speak #vocab: asking]
* {band == 4} [Hi there! I've had my eye on this bag. What are you asking for it? #tone: warm #lvl: 4 #ladder: ask_price #speak #vocab: asking]
* [How much? #tone: blunt #lvl: 1]
  Stallholder: How much for what? #explain: one_word_answers
-
Stallholder: Good choice! Handmade. 80 ringgit. #note: first=80 ringgit #explain: msian_haggling
-> offer_loop

= offer_loop
{stopping:
- Stallholder: 80 is already cheap, boss. Very good quality. #loop: offer #stretch #explain: msian_haggling
- Stallholder: Hmm, how much you want to pay? #loop: offer #stretch
}
* [OK, 80. #tone: neutral #lvl: 1]
  At a night market, the first price is usually a starting point. Try an offer. #explain: msian_haggling
  -> offer_loop
* [20 ringgit! #tone: neutral #lvl: 1]
  Stallholder: 20?! Aiyo, you want me to cry? #explain: msian_haggling
  -> offer_loop
+ {band == 1} [It's nice, but 80 is a lot for me. Can you do 55? #tone: warm #lvl: 1 #ladder: make_offer #speak]
  -> counter
+ {band <= 2} [I really like it, but 80 is a bit much. Could you do 55? #tone: warm #lvl: 2 #ladder: make_offer #speak]
  -> counter
+ {band >= 2} [It's lovely, but it's a bit over my budget. Would you take 55 if I pay cash now? #tone: warm #lvl: 3 #ladder: make_offer #speak]
  -> counter
+ {band >= 3} [I love it, but that's a little steep for me. If I pay cash right now, could you do 55? #tone: warm #lvl: 4 #ladder: make_offer #speak #vocab: steep]
  -> counter

= counter
~ rel_seller += 1
Stallholder: 55 too low lah. OK, for you, 65.
You showed you liked it, made a fair offer, and gave a reason. #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== ph2_the_deal ===
-> first_check

= first_check
Your friend texts: "Did you get the bag? What did they ask at first?" #recall: first
* [60 ringgit]
  That was your budget, not the first price. Check your notes. #explain: check_notes
  -> first_check
* [100 ringgit]
  Not that much. Check your notes. #explain: check_notes
  -> first_check
+ [80 ringgit #correct]
  80 at first. Now it's 65. Can you meet in the middle?
  -> middle

= middle
* {band <= 2} [Can we say 60? I pay now. #tone: warm #lvl: 1 #ladder: meet_middle #speak]
* {band <= 3} [How about 60? I can pay right now. #tone: warm #lvl: 2 #ladder: meet_middle #speak]
* {band >= 3} [Shall we meet in the middle at 60? I'll pay cash right now. #tone: warm #lvl: 3 #ladder: meet_middle #speak #vocab: meet in the middle]
* {band == 4} [Could we meet in the middle at 60? Cash, right now, and I'll tell my friends about your stall. #tone: warm #lvl: 4 #ladder: meet_middle #speak #vocab: meet in the middle]
-
Stallholder: Aiyo... OK, OK. 60. Deal!
Confirm the deal. Build it word by word. #game: sentence_builder:haggle_deal_front
Stallholder: Thank you! Come again!
You met in the middle, confirmed the price, and kept it friendly. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
