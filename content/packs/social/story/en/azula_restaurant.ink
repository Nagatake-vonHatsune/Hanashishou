// Hanashishou 話匠 — Social Life / Azula moments / Not as ordered (a demanding perfectionist)
// A dish arrives wrong and your manager is ready to explode: raise it calmly with the waiter, then thank him.

VAR band = 2
VAR rel_azula = 0

=== re1_the_steak ===
A client dinner at a smart restaurant with your manager, Azula. She ordered her steak medium-rare. It arrives well-done. #note: order=medium-rare #explain: about_azula
Azula: Well-done. I said medium-rare, very clearly. Call him over. No, I'll do it. #explain: calm_complaint
-> calm_loop

= calm_loop
{stopping:
- Azula: This is unacceptable. I want the manager, the chef, and an apology in writing. #loop: calm #stretch
- Azula: Why are you just sitting there? He's walking away! #loop: calm #stretch
- Azula: Fine. You talk to him. But if you don't fix this, I will. #loop: calm #stretch
}
* [Calm down, Azula. #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  Azula: Do not tell me to calm down. #explain: calm_complaint
  -> calm_loop
* [Excuse me! This is wrong! #tone: blunt #lvl: 1]
  Waiter: Oh... what's wrong, exactly? #explain: calm_complaint
  -> calm_loop
* [It's OK, we can eat it. #tone: neutral #lvl: 1]
  Azula: Absolutely not. #explain: calm_complaint
  -> calm_loop
+ {band == 1} [Excuse me. This steak is well-done. She ordered medium-rare. #tone: warm #lvl: 1 #ladder: raise_order #speak]
  -> fixed
+ {band <= 2} [Excuse me, sorry. I think this steak is well-done, but she ordered medium-rare. #tone: warm #lvl: 2 #ladder: raise_order #speak]
  -> fixed
+ {band >= 2} [Sorry to bother you. I think there's been a mix-up: this one's well-done, and she ordered it medium-rare. Could you change it? #tone: warm #lvl: 3 #ladder: raise_order #speak]
  -> fixed
+ {band >= 3} [Excuse me, sorry to trouble you. I'm afraid this steak has come out well-done, and she'd asked for medium-rare. Would it be possible to have it redone? #tone: warm #lvl: 4 #ladder: raise_order #speak #vocab: come out]
  -> fixed

= fixed
~ rel_azula += 1
Waiter: Oh, I'm so sorry! I'll get the chef to make a new one right away.
Azula: Hm. That was... acceptable.
You started softly, said what was wrong without blame, and said what she'd ordered. #pattern: complaint #framework: polite_correction
-> DONE

=== re2_the_new_one ===
Ten minutes later, the waiter comes back.
-> order_check

= order_check
Waiter: Just to be sure this time: how did she want it again? #recall: order
* [Well-done]
  Azula's eyes narrow. Check your notes, quickly. #explain: check_notes
  -> order_check
* [Medium]
  Close, but not quite. Check your notes. #explain: check_notes
  -> order_check
+ [Medium-rare #correct]
  Waiter: Medium-rare. Perfect, here you are.
  -> thanks

= thanks
Azula cuts into the steak. Perfect. She nods once: high praise.
* {band <= 2} [Thank you very much. It's perfect now. #tone: warm #lvl: 1 #ladder: thank_waiter #speak]
* {band <= 3} [Thank you so much for changing it so quickly. It's perfect. #tone: warm #lvl: 2 #ladder: thank_waiter #speak]
* {band >= 3} [Thanks so much for sorting that out so quickly; it's cooked perfectly. You've made her evening. #tone: warm #lvl: 3 #ladder: thank_waiter #speak #vocab: sort out]
* {band == 4} [Thank you for sorting that out so quickly and so graciously; it's spot on. That's turned the whole evening around. #tone: warm #lvl: 4 #ladder: thank_waiter #speak #vocab: spot on]
-
Thank him once more, in a few words. Build it word by word. #game: sentence_builder:restaurant_thanks_front
{rel_azula >= 1: Azula: You handled that well. Remind me to take you to every restaurant.|Azula: Next time, I'll handle it.}
You thanked him for exactly what he did, and said how it helped. #pattern: thanks #framework: thank_specific_impact
-> DONE
