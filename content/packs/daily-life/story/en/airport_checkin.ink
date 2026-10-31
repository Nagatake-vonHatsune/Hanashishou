// Hanashishou 話匠 — Daily Life / Travel / Airport check-in
// Your bag is over the limit: propose moving things to your hand luggage, then find your gate after a change.

VAR band = 2
VAR rel_agent = 0

=== ac1_the_bag ===
The airport. Your budget airline allows 20 kilograms of checked luggage. Your suitcase weighs 23 kilograms. In it are three kilograms of books for your cousin. #note: limit=20 kilograms
Check-in: Your bag is 23 kilos. The limit is 20. That's 150 ringgit for excess baggage. #explain: baggage_options #vocab: excess baggage
* {band <= 2} [150? That is a lot. Can I take some things out? #tone: neutral #lvl: 1 #ladder: propose_move #speak]
* {band <= 3} [Oh, sorry. Could I move some things into my hand luggage instead? #tone: warm #lvl: 2 #ladder: propose_move #speak]
* {band >= 3} [Ah, sorry about that. Would it be OK if I moved a few books into my hand luggage instead of paying? #tone: warm #lvl: 3 #ladder: propose_move #speak]
* {band == 4} [Sorry, I misjudged it. Would you mind if I shifted a few books into my carry-on rather than paying the excess? #tone: warm #lvl: 4 #ladder: propose_move #speak #vocab: carry-on]
* [That's too expensive! #tone: blunt #lvl: 1]
  ~ rel_agent -= 1
  Check-in: That's the price, I'm afraid. #explain: baggage_options
-
-> weight_loop

= weight_loop
{stopping:
- Check-in: You can, but your hand luggage can only be 7 kilos. How heavy is it now? #loop: weight #stretch #explain: baggage_options
- Check-in: Please be quick. There's a long queue behind you. #loop: weight #stretch
}
* [I don't know. #tone: neutral #lvl: 1]
  Check-in: Put it on the scale, then. #explain: baggage_options
  -> weight_loop
* [Can you just let it go? #tone: neutral #lvl: 1]
  Check-in: Sorry, I can't. The system won't let me. #explain: baggage_options
  -> weight_loop
+ {band == 1} [It is 4 kilos. I move 3 kilos of books. Then it is 7. OK? #tone: warm #lvl: 1 #ladder: check_weight #speak]
  -> sorted
+ {band <= 2} [It's 4 kilos now. If I move 3 kilos of books, it'll be 7. Is that OK? #tone: warm #lvl: 2 #ladder: check_weight #speak]
  -> sorted
+ {band >= 2} [It's about 4 kilos, so if I move 3 kilos of books across, both bags will be right on the limit. Does that work? #tone: warm #lvl: 3 #ladder: check_weight #speak]
  -> sorted
+ {band >= 3} [It's around 4 kilos, so moving the 3 kilos of books puts both bags exactly at the limit. Would that be acceptable? #tone: warm #lvl: 4 #ladder: check_weight #speak]
  -> sorted

= sorted
~ rel_agent += 1
Check-in: Twenty exactly. Perfect. Here's your boarding pass. Gate 12, boarding at 9.40. #note: gate=Gate 12
You proposed a solution, gave the numbers, and checked it was OK. #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== ac2_the_gate ===
Forty minutes later, at Gate 12, the screen says: GATE CHANGE. An announcement plays, but it's hard to hear.
-> gate_check

= gate_check
Which gate was on your boarding pass? #recall: gate
* [Gate 2]
  Not quite. Check your notes. #explain: check_notes
  -> gate_check
* [Gate 21]
  The numbers are swapped. Check your notes. #explain: check_notes
  -> gate_check
+ [Gate 12 #correct]
  Yes, Gate 12, and now it has changed. You ask a member of staff.
  -> ask

= ask
* {band <= 2} [Excuse me. My flight was at Gate 12. Where is it now? #tone: warm #lvl: 1 #ladder: ask_gate #speak]
* {band <= 3} [Excuse me, my flight was at Gate 12, but there's a gate change. Do you know the new gate? #tone: warm #lvl: 2 #ladder: ask_gate #speak]
* {band >= 3} [Sorry to bother you; my flight was meant to leave from Gate 12, but the screen says it's changed. Could you tell me where it's moved to? #tone: warm #lvl: 3 #ladder: ask_gate #speak]
* {band == 4} [Sorry to trouble you: my flight was due to board at Gate 12, but there's been a gate change. Would you happen to know where it's moved to? #tone: warm #lvl: 4 #ladder: ask_gate #speak]
-
Airport staff: Let me look... Gate 31. It's a ten-minute walk, so go now!
Thank her quickly. Build it word by word. #game: sentence_builder:gate_thanks_front
You excused yourself, asked one clear question, and thanked her. #pattern: thanks #framework: excuse_ask_thank
-> DONE
