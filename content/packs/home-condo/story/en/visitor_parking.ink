// Hanashishou 話匠 — Home and Condo / Visitor parking
// Register your parents' car at the guardhouse (spell the plate clearly), then check the parking rules.

VAR band = 2
VAR rel_guard = 0

=== v1_at_the_gate ===
Your parents are visiting on Saturday. Your dad has texted you their car plate: WVA 8812. You go down to the guardhouse. #note: plate=WVA 8812 #vocab: guardhouse
Guard: Yes, boss? Can I help? #explain: msian_boss
* {band <= 2} [My parents visit on Saturday. Can they park here? #tone: neutral #lvl: 1 #ladder: register_visitor #speak]
* {band <= 3} [My parents are visiting on Saturday. Can I register them for visitor parking? #tone: warm #lvl: 2 #ladder: register_visitor #speak]
* {band >= 3} [Hi, my parents are coming on Saturday. Could I register their car for visitor parking? #tone: warm #lvl: 3 #ladder: register_visitor #speak #vocab: register]
* {band == 4} [Hi, my parents are visiting this Saturday. Could I pre-register their car for visitor parking? #tone: warm #lvl: 4 #ladder: register_visitor #speak]
* [Parking. Saturday. #tone: blunt #lvl: 1]
  Guard: Parking for who? #explain: one_word_answers
-
-> plate_loop

= plate_loop
{stopping:
- Guard: OK. Car number? #loop: plate #stretch #explain: spell_plates
- Guard: Sorry, W... B? Say again? #loop: plate #stretch
- Guard: Slowly, boss. Letter by letter. #loop: plate #stretch
}
* [WVA8812! #tone: neutral #lvl: 1]
  Guard: W-B-A... eight-one-two? Too fast, boss. #explain: spell_plates
  -> plate_loop
* [It's on my phone. #tone: neutral #lvl: 1]
  Guard: I can't read your phone from here. Say it, please. #explain: spell_plates
  -> plate_loop
+ {band == 1} [W, V, A, eight, eight, one, two. #tone: warm #lvl: 1 #ladder: spell_plate #speak]
  -> written
+ {band <= 2} [It's W, V, A, then eight, eight, one, two. #tone: warm #lvl: 2 #ladder: spell_plate #speak]
  -> written
+ {band >= 2} [It's W for Whiskey, V for Victor, A for Alpha, then eight, eight, one, two. #tone: warm #lvl: 3 #ladder: spell_plate #speak]
  -> written
+ {band >= 3} [Sure: W for Whiskey, V for Victor, A for Alpha, then double eight, one, two. #tone: warm #lvl: 4 #ladder: spell_plate #speak #vocab: double]
  -> written

= written
~ rel_guard += 1
Guard: W-V-A 8-8-1-2. OK, registered!
You spelled the plate letter by letter, with words for the letters that are easy to mishear. #pattern: clarification #framework: spell_it_out
-> DONE

=== v2_the_rules ===
Guard: Visitors park in bays V1 to V10. Maximum four hours. After that, the barrier charges 20 ringgit. #note: hours=four hours #explain: condo_visitors
-> rules_check

= rules_check
Saturday. Your dad calls from the car. Dad: How long can we park? #recall: hours
* [Two hours]
  That seems short. Check your notes before you tell him. #explain: check_notes
  -> rules_check
* [All day]
  That would cost him 20 ringgit. Check your notes. #explain: check_notes
  -> rules_check
+ [Four hours #correct]
  Four hours: plenty of time for lunch.
  -> thanks

= thanks
On the way out, you pass the guardhouse.
* {band <= 2} [Thank you for your help on Saturday. #tone: warm #lvl: 1 #ladder: thank_guard #speak]
* {band <= 3} [Thanks for registering the car. My parents found the bays easily. #tone: warm #lvl: 2 #ladder: thank_guard #speak]
* {band >= 3} [Thanks for sorting out the parking. My parents found the visitor bays straight away. #tone: warm #lvl: 3 #ladder: thank_guard #speak]
* {band == 4} [Thanks for sorting out the parking on Saturday; my parents found the bays straight away, which made their visit so much easier. #tone: warm #lvl: 4 #ladder: thank_guard #speak]
-
Say goodbye. Build it word by word. #game: sentence_builder:guard_thanks_front
{rel_guard >= 1: Guard: No problem, boss! Anytime.|Guard: OK.}
You thanked him for exactly what he did, and how it helped. #pattern: thanks #framework: thank_specific_impact
-> DONE
