// Hanashishou 話匠 — Social / On stage / The drinks run (Starter)
// After rehearsal, your friend the singer asks you to buy bubble tea. Repeat her order, order it clearly at the shop, then hand it over.

VAR band = 2
VAR rel_singer = 0

=== dr1_the_order ===
Your friend, a singer, has a concert tomorrow. After a long rehearsal, everyone is thirsty. #vocab: rehearsal
Singer: Could you get drinks? For me, a brown sugar milk tea, less sugar, no ice. Cold drinks are bad for my voice! #note: singer_drink=less sugar, no ice
* {band <= 2} [OK! Brown sugar milk tea. Less sugar, no ice. #tone: warm #lvl: 1 #ladder: repeat_order #speak]
* {band <= 3} [Sure! Brown sugar milk tea, less sugar, no ice, right? #tone: warm #lvl: 2 #ladder: repeat_order #speak]
* {band >= 3} [Sure thing! So that's a brown sugar milk tea with less sugar and no ice? #tone: warm #lvl: 3 #ladder: repeat_order #speak]
* {band == 4} [Happy to! So, one brown sugar milk tea, less sugar, and hold the ice, right? #tone: warm #lvl: 4 #ladder: repeat_order #speak #vocab: hold the ice]
* [Fine. #tone: blunt #lvl: 1]
  ~ rel_singer -= 1
  Singer: Um... you'll remember, right? #explain: repeat_an_order
-
At the bubble tea shop, there's a long queue. Finally it's your turn.
-> shop_loop

= shop_loop
{stopping:
- Staff: Next! What can I get you? And what sugar level? #loop: order #stretch #explain: sugar_and_ice
- Staff: Sorry, sugar and ice? #loop: order #stretch
}
* [Just make it nice. #tone: neutral #lvl: 1]
  Staff: Nice how? Zero, quarter, half or full sugar?
  -> shop_loop
* [Anything. #tone: blunt #lvl: 1]
  Staff: Anything? Then normal sugar, normal ice?
  -> shop_loop
+ {band == 1} [One brown sugar milk tea. Less sugar, no ice. #tone: warm #lvl: 1 #ladder: order_drink #speak]
  -> ordered
+ {band <= 2} [One brown sugar milk tea, please. Less sugar and no ice. #tone: warm #lvl: 2 #ladder: order_drink #speak]
  -> ordered
+ {band >= 2} [Could I get a brown sugar milk tea, please? Less sugar and no ice. #tone: warm #lvl: 3 #ladder: order_drink #speak]
  -> ordered
+ {band >= 3} [Could I have a brown sugar milk tea, please? Quarter sugar level, and no ice at all. #tone: warm #lvl: 4 #ladder: order_drink #speak #vocab: sugar level]
  -> ordered

= ordered
Staff: OK, five minutes!
You said what you wanted, how you wanted it, and please. #pattern: request #framework: order_item_detail
-> DONE

=== dr2_the_handover ===
You walk back with a bag of drinks. Your friend jumps up.
Singer: My hero! Which one is mine?
-> drink_check

= drink_check
What did the singer want? #recall: singer_drink
* [Less sugar, extra ice]
  Ice is bad for her voice. Check your notes. #explain: check_notes
  -> drink_check
* [Normal sugar, no ice]
  Not normal sugar. Check your notes. #explain: check_notes
  -> drink_check
+ [Less sugar, no ice #correct]
  -> give

= give
~ rel_singer += 1
* {band <= 2} [This one! Less sugar, no ice. #tone: warm #lvl: 1 #ladder: hand_over #speak]
* {band <= 3} [This one is yours. Less sugar and no ice. #tone: warm #lvl: 2 #ladder: hand_over #speak]
* {band >= 3} [Here you go: less sugar, no ice, just how you like it. #tone: warm #lvl: 3 #ladder: hand_over #speak]
* {band == 4} [That's the one: less sugar, no ice, exactly as ordered. Your voice is safe! #tone: warm #lvl: 4 #ladder: hand_over #speak]
* [Take it. #tone: blunt #lvl: 1]
  Singer: Oh... thanks?
-
Singer: Perfect! Now I can sing all night!
Check some words from the drinks run. #game: vocab_quiz:drinks_words
You repeated the order, ordered it clearly, and got it right. #pattern: request #framework: order_item_detail
-> DONE
