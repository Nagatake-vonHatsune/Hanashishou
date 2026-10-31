// Hanashishou 話匠 — Social Life / All three / Road trip (singer, inventor, perfectionist)
// Three colleagues want three different trips: sum up and propose one plan; then clear up a rental desk's fuel policy.

VAR band = 2
VAR rel_family = 0

=== rt1_the_plan ===
A team-building weekend. You're planning the road trip with Miku (who runs team events), Jinx (IT) and Azula (your manager). Everyone is talking at once. #explain: about_family
Miku: Can we stop somewhere with live music? Please? #explain: about_miku
Jinx: I want to stop at every weird roadside thing. Giant statues! #explain: about_jinx
Azula: We leave at 7am sharp, two stops maximum, and nobody touches the radio. #explain: about_azula
-> plan_loop

= plan_loop
{stopping:
- Jinx: Giant durian statue! Non-negotiable! #loop: plan #stretch #explain: picking_sides
- Azula: If we stop for every statue, we'll arrive next year. #loop: plan #stretch
- Miku: Um... can somebody just decide? #loop: plan #stretch
}
* [Whatever you want. #tone: neutral #lvl: 1]
  Azula: That isn't a plan. #explain: picking_sides
  -> plan_loop
* [Azula is right. #tone: neutral #lvl: 1]
  Jinx: Of course you'd take HER side. #explain: picking_sides
  -> plan_loop
+ {band == 1} [OK. We leave at 7. One music stop, one statue stop. OK? #tone: warm #lvl: 1 #ladder: trip_plan #speak]
  -> agreed
+ {band <= 2} [OK, so we leave at 7am. We stop once for music and once for a statue. Is that OK? #tone: warm #lvl: 2 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 2} [So Azula wants an early start, Miku wants music, and Jinx wants a weird statue. How about we leave at 7, stop once for each, and Miku picks the playlist? Everyone happy? #tone: warm #lvl: 3 #ladder: trip_plan #speak]
  -> agreed
+ {band >= 3} [Right: an early start for Azula, live music for Miku, and one gloriously weird statue for Jinx. Leave at 7 sharp, two stops, and Miku's in charge of the playlist. Does that work for everyone? #tone: warm #lvl: 4 #ladder: trip_plan #speak #vocab: in charge of]
  -> agreed

= agreed
~ rel_family += 1
Azula: Two stops. Acceptable.
Jinx: The durian statue counts as one!
Miku: Yay, playlist! 🎶
You summed up what each person wanted, proposed one plan, and checked everyone agreed. #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== rt2_the_rental ===
6.45am at the car rental desk. Azula is timing you.
Agent: Here are your keys. Fuel policy is full to full, and the car is due back on Monday by 6pm. #note: fuel=full to full #note: return=Monday by 6pm #explain: rental_terms
-> fuel_loop

= fuel_loop
{stopping:
- Agent: Any questions? #loop: fuel #stretch #explain: check_unclear
- Agent: ...Is everything clear? #loop: fuel #stretch
}
* [No questions. #tone: neutral #lvl: 1]
  You're not actually sure what "full to full" means. #explain: check_unclear
  -> fuel_loop
* [Yes. OK. #tone: neutral #lvl: 1]
  Jinx whispers: "What's full to full?" You don't know either. #explain: check_unclear
  -> fuel_loop
+ {band == 1} [Sorry, what is "full to full"? We bring it back full? #tone: warm #lvl: 1 #ladder: check_policy #speak]
  -> clear
+ {band <= 2} [Sorry, I don't understand "full to full". Do we return it with a full tank? #tone: warm #lvl: 2 #ladder: check_policy #speak]
  -> clear
+ {band >= 2} [Sorry, could you explain "full to full"? Does that mean we bring it back with a full tank? #tone: warm #lvl: 3 #ladder: check_policy #speak]
  -> clear
+ {band >= 3} [Sorry, just to be clear on "full to full": the tank's full now, and we return it full, otherwise there's a charge? #tone: warm #lvl: 4 #ladder: check_policy #speak #vocab: just to be clear]
  -> clear

= clear
Agent: Exactly. It's full now; bring it back full, or we charge for the fuel.
-> return_check

= return_check
Azula: And when must it be back? I won't pay a late fee. #recall: return
* [Sunday by 6pm]
  Azula: Sunday? That's a day early. Check. #explain: check_notes
  -> return_check
* [Monday by noon]
  Azula: Noon? I heard something later. Check your notes. #explain: check_notes
  -> return_check
+ [Monday by 6pm #correct]
  Azula: Monday by 6pm. Good. We leave in four minutes.
  -> go

= go
Say thanks and go. Build it word by word. #game: sentence_builder:rental_thanks_front
{rel_family >= 1: Miku presses play. Jinx waves at the first statue sign. Even Azula is almost smiling.|Everyone is in the car. Let's see how long the peace lasts.}
You stopped, said what you didn't understand, and offered your best guess. #pattern: clarification #framework: pause_ask_check
-> DONE
