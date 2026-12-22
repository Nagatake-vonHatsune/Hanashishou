// Hanashishou 話匠 — Daily Life / Eating out / The food allergy
// Tell the waiter about a peanut allergy firmly but politely, then send back a dish that arrives with peanuts on top.

VAR band = 2
VAR rel_waiter = 0

=== fa1_ordering ===
A Thai restaurant with colleagues. You're allergic to peanuts: even a little makes your throat swell. #vocab: allergic
Server: Ready to order?
* {band <= 2} [Yes. I can't eat peanuts. Which food has no peanuts? #tone: neutral #lvl: 1 #ladder: say_allergy #speak]
* {band <= 3} [Yes, but I'm allergic to peanuts. Which dishes don't have any? #tone: warm #lvl: 2 #ladder: say_allergy #speak]
* {band >= 3} [Before I order, I should mention I'm allergic to peanuts. Which dishes are safe for me? #tone: warm #lvl: 3 #ladder: say_allergy #speak]
* {band == 4} [Before I order, I should let you know I have a peanut allergy, quite a serious one. Which dishes would be safe? #tone: warm #lvl: 4 #ladder: say_allergy #speak]
* [No peanuts. #tone: blunt #lvl: 1]
  Server: No peanuts... in what? #explain: one_word_answers
-
Server: Pad thai and satay have peanuts. The pineapple fried rice is fine. #note: safe=pineapple fried rice
-> little_loop

= little_loop
{stopping:
- Waiter: But the pad thai only has a little peanut. Just pick them out, can? #loop: little #stretch #explain: allergy_firm
- Waiter: Really, very little only. Most people are OK. #loop: little #stretch
}
* [OK, I'll pick them out. #tone: neutral #lvl: 1]
  Remember: even a little makes your throat swell. Picking them out is not enough. #explain: allergy_firm
  -> little_loop
* [Maybe it's OK. #tone: neutral #lvl: 1]
  It is not OK. This is your health. Say it clearly. #explain: allergy_firm
  -> little_loop
+ {band == 1} [Sorry, a little is not OK for me. I'll have the pineapple fried rice. #tone: warm #lvl: 1 #ladder: insist_allergy #speak]
  -> ordered
+ {band <= 2} [Sorry, even a little is dangerous for me. I'll have the pineapple fried rice, please. #tone: warm #lvl: 2 #ladder: insist_allergy #speak]
  -> ordered
+ {band >= 2} [Thanks, but even a tiny amount can make me really ill. I'll go for the pineapple fried rice, with no peanuts at all. #tone: warm #lvl: 3 #ladder: insist_allergy #speak]
  -> ordered
+ {band >= 3} [I appreciate it, but it's a proper allergy; even a trace could put me in hospital. The pineapple fried rice, please, and could you tell the kitchen? #tone: warm #lvl: 4 #ladder: insist_allergy #speak #vocab: trace]
  -> ordered

= ordered
~ rel_waiter += 1
Server: Got it. I'll tell the kitchen: no peanuts.
You were polite, but you didn't let "just a little" change the facts. #pattern: refusal #framework: polite_correction
-> DONE

=== fa2_the_dish ===
Twenty minutes later, the food arrives. Your plate has crushed peanuts sprinkled on top. #vocab: sprinkled
-> dish_check

= dish_check
Before you say anything, check: what did you order? #recall: safe
* [Pad thai]
  No, that one has peanuts. You didn't order it. Check your notes. #explain: check_notes
  -> dish_check
* [Satay]
  No, that had peanut sauce. Check your notes. #explain: check_notes
  -> dish_check
+ [Pineapple fried rice #correct]
  Yes, the pineapple fried rice. And it has peanuts on it.
  -> send_back

= send_back
* {band <= 2} [Excuse me. This has peanuts. I can't eat it. #tone: warm #lvl: 1 #ladder: send_back #speak]
* {band <= 3} [Excuse me, sorry, but there are peanuts on this. I told you about my allergy. #tone: warm #lvl: 2 #ladder: send_back #speak]
* {band >= 3} [Sorry to bother you, but there are crushed peanuts on top of this, and I mentioned my allergy. #tone: warm #lvl: 3 #ladder: send_back #speak]
* {band == 4} [Sorry, I can't touch this: it's got peanuts on it, and I'm allergic. Could they make a fresh one, in a clean pan? #tone: warm #lvl: 4 #ladder: send_back #speak]
-
Server: Oh no, I'm so sorry! The kitchen always adds them.
Ask for a fresh one. Build it word by word. #game: sentence_builder:allergy_new_front
Server: Of course. A new one, no peanuts, and I'll check it myself.
You named the problem, pointed to what you'd said, and asked for one clear fix. #pattern: complaint #framework: problem_proof_request
-> DONE
