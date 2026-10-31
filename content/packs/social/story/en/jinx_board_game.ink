// Hanashishou 話匠 — Social Life / Jinx moments / House rules (Jinx: the board game café host)
// The host at a board game café keeps adding her own rules: sum them up and check, then suggest a rematch time.

VAR band = 2
VAR rel_jinx = 0

=== gn1_house_rules ===
Game night at a board game café. The host, Jinx, joins your table to teach a simple race game. She reads the rules for three seconds, then throws them over her shoulder. #explain: about_jinx
Jinx: Boring! New rules. My rules. Rule one: roll a six, roll again. Rule two: land on me, you get confetti. Rule three: the loser makes popcorn. #note: loser=makes popcorn #explain: house_rules
-> rules_loop

= rules_loop
{stopping:
- Jinx: Oh, and rule four: every time someone says "move", everyone claps. Got it? #loop: rules #stretch
- Jinx: Rule five! No, wait, forget rule five. Do you get it or not? #loop: rules #stretch
- Jinx: So? Ready? Tell me the rules so I know you were listening! #loop: rules #stretch
}
* [Yes, I get it. #tone: neutral #lvl: 1]
  Jinx: Do you though? Prove it! #explain: sum_up_rules
  -> rules_loop
* [Too many rules. #tone: neutral #lvl: 1]
  Jinx: There are never too many rules. Only too few explosions. #explain: sum_up_rules
  -> rules_loop
+ {band == 1} [OK. Six: roll again. Land on you: confetti. Loser: popcorn. Right? #tone: warm #lvl: 1 #ladder: sum_up_rules #speak]
  -> agreed
+ {band <= 2} [OK, so if I roll a six, I roll again. If I land on you, confetti. And the loser makes popcorn. Right? #tone: warm #lvl: 2 #ladder: sum_up_rules #speak]
  -> agreed
+ {band >= 2} [Let me check: a six means another roll, landing on you means confetti, and whoever loses makes the popcorn. Is that it? #tone: warm #lvl: 3 #ladder: sum_up_rules #speak]
  -> agreed
+ {band >= 3} [Right, so to sum up: sixes earn a bonus roll, landing on you triggers confetti, and the loser's on popcorn duty. Have I missed anything? #tone: warm #lvl: 4 #ladder: sum_up_rules #speak #vocab: sum up]
  -> agreed

= agreed
~ rel_jinx += 1
Jinx: Perfect score! You're the only one who ever listens to my rules.
You repeated her rules in your own words and checked them. #pattern: clarification #framework: summarise_and_check
-> DONE

=== gn2_the_rematch ===
Two hours later. Against all odds, you won. There's confetti everywhere.
Jinx: Rematch! Right now! I demand it!
-> loser_check

= loser_check
Remind her of the deal: what does the loser have to do? #recall: loser
* [Wash the dishes]
  Jinx: Dishes? That wasn't a rule! Nice try. #explain: check_notes
  -> loser_check
* [Sing a song]
  Jinx: Ooh, good rule, but not one of mine. #explain: check_notes
  -> loser_check
+ [Make popcorn #correct]
  Jinx: Ugh. Fine. Popcorn. But THEN rematch.
  -> rematch

= rematch
It's almost midnight, and you have work tomorrow.
* {band <= 2} [It's late. Let's play again tomorrow. #tone: warm #lvl: 1 #ladder: rematch_offer #speak]
* {band <= 3} [It's late now. How about a rematch tomorrow night? #tone: warm #lvl: 2 #ladder: rematch_offer #speak]
* {band >= 3} [It's getting late, but I'd love a rematch. Same time tomorrow? #tone: warm #lvl: 3 #ladder: rematch_offer #speak]
* {band == 4} [You're on for a rematch, but it's nearly midnight. Same time tomorrow, and the loser's on popcorn again? #tone: warm #lvl: 4 #ladder: rematch_offer #speak #vocab: you're on]
* [No. Go home. #tone: blunt #lvl: 1]
  ~ rel_jinx -= 1
  Jinx: Wow. OK. #explain: soften_no_friends
-
Jinx: Hmm. Tomorrow. Fine. Say it properly so I know it's a promise!
Make it a promise. Build it word by word. #game: sentence_builder:rematch_front
{rel_jinx >= 1: Jinx: Tomorrow. Eight o'clock. Bring more confetti. 🎉|Jinx: Fine. Tomorrow.}
You turned down "now", gave a reason, and offered a clear time instead. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
