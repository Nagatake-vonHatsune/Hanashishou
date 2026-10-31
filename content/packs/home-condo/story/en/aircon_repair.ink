// Hanashishou 話匠 — Home and Condo / The aircon repair
// The technician quotes a high price. Ask what's included, then agree on a smaller first step.

VAR band = 2
VAR rel_raju = 0

=== ar1_the_quote ===
Your bedroom aircon is dripping water onto the floor. Mr Raju, the technician, has a look.
Mr Raju: OK, boss. Full service plus gas top-up plus new part. Total 450 ringgit. #note: quote=450 ringgit #explain: msian_boss
* {band <= 2} [450 is a lot. What is it for? #tone: neutral #lvl: 1 #ladder: ask_breakdown #speak]
* {band <= 3} [Hmm, that's quite a lot. Can you tell me what the 450 includes? #tone: warm #lvl: 2 #ladder: ask_breakdown #speak]
* {band >= 3} [That's a bit more than I expected. Could you break down what the 450 covers? #tone: warm #lvl: 3 #ladder: ask_breakdown #speak #vocab: break down]
* {band == 4} [That's a fair bit more than I'd budgeted for. Would you mind breaking down what the 450 covers? #tone: warm #lvl: 4 #ladder: ask_breakdown #speak #vocab: break down]
* [Too expensive! #tone: blunt #lvl: 1]
  ~ rel_raju -= 1
  Mr Raju: Expensive? This is standard price, boss. #explain: ask_whats_included
-
-> standard_loop

= standard_loop
{stopping:
- Mr Raju: Standard price lah. Everybody pays the same. #loop: standard #stretch #explain: ask_whats_included
- Mr Raju: So, I do everything now? #loop: standard #stretch
}
* [OK, do everything. #tone: neutral #lvl: 1]
  You don't know yet what you're paying for. Ask first. #explain: ask_whats_included
  -> standard_loop
* [Never mind, I'll call someone else. #tone: neutral #lvl: 1]
  Mr Raju is already here. Ask what's included before giving up. #explain: ask_whats_included
  -> standard_loop
+ {band == 1} [I understand. But how much is each part? #tone: warm #lvl: 1 #ladder: ask_each #speak]
  -> broken_down
+ {band <= 2} [I understand. Could you tell me the price for each part? #tone: warm #lvl: 2 #ladder: ask_each #speak]
  -> broken_down
+ {band >= 2} [Sure, I understand. It's just that I'd like to know how much each part costs before I decide. #tone: warm #lvl: 3 #ladder: ask_each #speak]
  -> broken_down
+ {band >= 3} [I'm sure it's fair. I'd just like to see how it breaks down before I commit, if that's all right. #tone: warm #lvl: 4 #ladder: ask_each #speak]
  -> broken_down

= broken_down
~ rel_raju += 1
Mr Raju: OK. Service 120. Gas 180. The drain part 150. Actually the leak is from the drain. Gas maybe not needed.
You asked what you were paying for, politely, before saying yes. #pattern: negotiation #framework: what_where_how
-> DONE

=== ar2_the_deal ===
-> quote_check

= quote_check
Mr Raju: So, still all 450? #recall: quote
* [350 ringgit]
  That's not what he said. Check your notes. #explain: check_notes
  -> quote_check
* [540 ringgit]
  The numbers are swapped. Check your notes. #explain: check_notes
  -> quote_check
+ [450 ringgit #correct]
  450 for everything. But the gas may not be needed.
  -> propose

= propose
Suggest a first step. Build it word by word. #game: sentence_builder:aircon_first_front
* {band <= 2} [So, service and the drain part first. That is 270, right? #tone: warm #lvl: 1 #ladder: propose_step #speak]
* {band <= 3} [So let's do the service and the drain part first. That's 270, right? And gas only if it's needed. #tone: warm #lvl: 2 #ladder: propose_step #speak]
* {band >= 3} [How about we start with the service and the drain part, so 270, and only top up the gas if it's still not cold? #tone: warm #lvl: 3 #ladder: propose_step #speak]
* {band == 4} [Shall we start with the service and the drain part, which comes to 270, and hold off on the gas unless it's still not cooling properly? #tone: warm #lvl: 4 #ladder: propose_step #speak #vocab: hold off]
-
Mr Raju: Can, boss. Smart. Start now.
You summed up the numbers, proposed a smaller first step, and checked he agreed. #pattern: negotiation #framework: summarise_propose_check
-> DONE
