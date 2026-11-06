// Hanashishou 話匠 — Daily Life / Shopping / Another size, please (Starter)
// Ask for a bigger size, accept a different colour, then say they fit and thank the assistant.

VAR band = 2
VAR rel_assistant = 0

=== ss1_the_shoes ===
You like a pair of white trainers. You try size 41, but they are too small. #vocab: size
Assistant: Hi! How are they?
* {band <= 2} [They are small. Do you have size 42? #tone: neutral #lvl: 1 #ladder: ask_size #speak]
* {band <= 3} [They're a bit small. Do you have them in size 42? #tone: warm #lvl: 2 #ladder: ask_size #speak]
* {band >= 3} [They're a little tight. Could you check if you have them in a 42? #tone: warm #lvl: 3 #ladder: ask_size #speak]
* {band == 4} [They're just a touch too tight, unfortunately. Would you mind checking whether you have them in a 42? #tone: warm #lvl: 4 #ladder: ask_size #speak]
* [Too small. Bigger. #tone: blunt #lvl: 1]
  ~ rel_assistant -= 1
  Assistant: Bigger... which size? #explain: ask_for_a_size
-
Assistant: Let me check... Sorry, in 42 it's only black in stock. No white. #note: shoe_colour=only black #vocab: in stock
-> colour_loop

= colour_loop
{stopping:
- Assistant: Black is OK? #loop: colour #stretch #explain: decide_clearly
- Assistant: So, do you want to try the black ones? #loop: colour #stretch
}
* [Hmm, maybe. #tone: neutral #lvl: 1]
  Assistant: Maybe yes, or maybe no?
  -> colour_loop
* [Whatever. #tone: blunt #lvl: 1]
  ~ rel_assistant -= 1
  Assistant: Er... I'll take that as a yes?
  -> colour_loop
+ {band == 1} [OK. I will try the black. #tone: warm #lvl: 1 #ladder: decide_colour #speak]
  -> bring
+ {band <= 2} [OK, black is fine. Can I try them? #tone: warm #lvl: 2 #ladder: decide_colour #speak]
  -> bring
+ {band >= 2} [That's fine, I'll try the black ones in a 42, please. #tone: warm #lvl: 3 #ladder: decide_colour #speak]
  -> bring
+ {band >= 3} [Black works for me, actually. Could I try them on in a 42? #tone: warm #lvl: 4 #ladder: decide_colour #speak]
  -> bring

= bring
~ rel_assistant += 1
Assistant: Sure, one moment!
You asked for one size, then said yes to a different colour clearly. #pattern: request #framework: order_item_detail
-> DONE

=== ss2_the_fit ===
The assistant comes back with a box.
-> colour_check

= colour_check
Which colour do they have in size 42? #recall: shoe_colour
* [Only white]
  White was the problem. Check your notes. #explain: check_notes
  -> colour_check
* [Only brown]
  Not brown. Check your notes. #explain: check_notes
  -> colour_check
+ [Only black #correct]
  -> fit

= fit
You put them on and walk around. They feel great.
Assistant: How are these?
* {band <= 2} [Good! I will take them. Thank you. #tone: warm #lvl: 1 #ladder: say_fit #speak]
* {band <= 3} [They fit well. I'll take them, thank you! #tone: warm #lvl: 2 #ladder: say_fit #speak #vocab: fit]
* {band >= 3} [These fit perfectly. I'll take them. Thanks for checking! #tone: warm #lvl: 3 #ladder: say_fit #speak #vocab: fit]
* {band == 4} [They're a perfect fit. I'll take them; thanks so much for checking the stock room. #tone: warm #lvl: 4 #ladder: say_fit #speak #vocab: fit]
* [OK. Pay. #tone: blunt #lvl: 1]
  Assistant: Oh... the counter is over there.
-
Assistant: Great choice! The counter is this way.
Say what you asked for. Put the pieces in order. #game: phrase_fit:shoe_request
You said how they fit and thanked her for what she did. #pattern: thanks #framework: thank_specific_impact
-> DONE
