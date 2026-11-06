// Hanashishou 話匠 — Daily Life / Eating out / The wrong order
// The wrong dish arrives at a mamak: point it out without blame, choose a fix, then sort out the bill.

VAR band = 2
VAR rel_waiter = 0

=== wo1_the_plate ===
A busy mamak at lunchtime. You can't eat spicy food, so you order carefully.
Waiter: One nasi goreng kampung, no chilli. OK, coming! #note: my_order=nasi goreng kampung, no chilli
Ten minutes later, a plate lands in front of you. It's mee goreng, red with chilli.
Waiter: Here you go, boss!
* {band <= 2} [Sorry, I ordered nasi goreng. #tone: neutral #lvl: 1 #ladder: point_out_mistake #speak]
* {band <= 3} [Sorry, I think this is not my order. I ordered nasi goreng, no chilli. #tone: warm #lvl: 2 #ladder: point_out_mistake #speak]
* {band >= 3} [Excuse me, I think there's been a mix-up. I ordered the nasi goreng kampung, without chilli. #tone: warm #lvl: 3 #ladder: point_out_mistake #speak #vocab: mix-up]
* {band == 4} [Sorry to bother you, but I think there's been a mix-up: I ordered the nasi goreng kampung, no chilli. This might be for another table? #tone: warm #lvl: 4 #ladder: point_out_mistake #speak #vocab: mix-up]
* [Wrong! This is wrong. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  Waiter: Aiyo, no need to shout, boss... #explain: point_out_politely
-
-> fix_loop

= fix_loop
{stopping:
- Waiter: Sorry, sorry! Kitchen very busy today. You want to just eat this one, or wait 15 minutes for a new one? #loop: fix #stretch #note: kitchen_wait=15 minutes #explain: two_fixes_choose_one
- Waiter: So how, boss? This one or a new one? #loop: fix #stretch
}
* [Whatever. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  Waiter: Whatever ah? Then I also don't know what to do.
  -> fix_loop
* [I don't know. #tone: neutral #lvl: 1]
  Waiter: Up to you, boss. I just need to tell the kitchen.
  -> fix_loop
+ {band == 1} [I will wait. No chilli, please. #tone: warm #lvl: 1 #ladder: pick_fix #speak]
  -> fixed
+ {band <= 2} [It's OK, I can wait 15 minutes. But no chilli, please. #tone: warm #lvl: 2 #ladder: pick_fix #speak]
  -> fixed
+ {band >= 2} [No problem, I'll wait for the nasi goreng. Could you make sure there's no chilli? I can't eat spicy food. #tone: warm #lvl: 3 #ladder: pick_fix #speak]
  -> fixed
+ {band >= 3} [That's fine, I don't mind waiting. Would you mind double-checking it comes without chilli? I really can't handle spicy food. #tone: warm #lvl: 4 #ladder: pick_fix #speak #vocab: double-check]
  -> fixed

= fixed
~ rel_waiter += 1
Waiter: OK, no chilli, I tell the cook myself. Sorry ah!
You said what was wrong without blame, said what you ordered, and chose one clear fix. #pattern: complaint #framework: polite_correction
-> DONE

=== wo2_the_bill ===
The nasi goreng was perfect. Now the bill comes. It has two dishes on it: nasi goreng and mee goreng.
-> order_check

= order_check
What did you order? #recall: my_order
* [Mee goreng, no chilli]
  Not mee goreng: that was the mistake. Check your notes. #explain: check_notes
  -> order_check
* [Nasi goreng kampung, extra chilli]
  You can't eat spicy food. Check your notes. #explain: check_notes
  -> order_check
+ [Nasi goreng kampung, no chilli #correct]
  -> bill

= bill
* {band <= 2} [Sorry, the bill has two dishes. I only had one. #tone: warm #lvl: 1 #ladder: check_bill #speak]
* {band <= 3} [Excuse me, I think the bill has the mee goreng too. I only had the nasi goreng. #tone: warm #lvl: 2 #ladder: check_bill #speak]
* {band >= 3} [Sorry, I think the mee goreng's been added to my bill by mistake. I only had the nasi goreng. #tone: warm #lvl: 3 #ladder: check_bill #speak #vocab: by mistake]
* {band == 4} [Sorry, just one thing: it looks like the mee goreng from earlier ended up on my bill by mistake. I only had the nasi goreng. #tone: warm #lvl: 4 #ladder: check_bill #speak #vocab: by mistake]
* [This bill is wrong. Fix it. #tone: blunt #lvl: 1]
  Waiter: OK, OK... let me see. #explain: check_the_bill
-
Waiter: Oh yes, sorry! I take it out. And a free teh tarik for you, OK?
Thank the waiter. Build it word by word. #game: sentence_builder:wrong_order_thanks_front
Two polite corrections, and you still left with a smile (and a free teh tarik). #pattern: complaint #framework: problem_proof_request
-> DONE
