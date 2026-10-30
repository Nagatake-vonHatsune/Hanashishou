// Hanashishou 話匠 — Home and Condo / Living in a condo / The renovation next door
// Raising a noise problem with a neighbour, then reminding them of the agreement when it happens again.

VAR band = 2
VAR rel_lee = 0

=== n1_knock ===
Saturday, 8:05am. Loud drilling comes through the wall from 12-3B. You work from home on Saturdays. Guess: what is the best first step? #predict: neighbour_first #vocab: drill
* [Knock, greet them, then explain the problem. #correct]
* [Call the police.]
* [Bang on the wall.]
-
You knock on 12-3B. Your neighbour opens the door.
Mrs Lee: Oh, hello! You're from next door, right? Sorry ah, very noisy, is it? We're renovating the kitchen. #explain: msian_is_it #vocab: renovation
* {band <= 2} [The noise is very loud. Please start later. #tone: neutral #lvl: 1 #ladder: raise_noise #speak]
* {band <= 3} [Sorry to bother you. The drilling is very loud in the morning. Could it start later? #tone: warm #lvl: 2 #ladder: raise_noise #speak]
  ~ rel_lee += 1
* {band >= 3} [Sorry to bother you. I work from home on Saturdays, and the drilling's quite loud. Would it be possible to start a bit later? #tone: warm #lvl: 3 #ladder: raise_noise #speak]
  ~ rel_lee += 1
* {band == 4} [I'm sorry to bring this up, but I work from home some Saturdays and the drilling makes calls difficult. Would it be possible for the noisiest work to start after 10? #tone: warm #lvl: 4 #ladder: raise_noise #speak]
  ~ rel_lee += 1
* [Stop the noise now. #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  Mrs Lee: Aiyo, no need to be so fierce...
-
Mrs Lee: Sorry ah! I'll tell the contractor to start the noisy work at 10am. Only two more weeks. #note: start=10am #note: duration=two more weeks #explain: reno_rules #vocab: contractor
You described the problem, how it affects you, and asked for one change. #pattern: complaint #framework: soften_effect_request
-> DONE

=== n2_too_early ===
Tuesday, 9:00am. The drilling starts again. You message Mrs Lee.
Mrs Lee: So sorry! The contractor came early today.
-> time_check

= time_check
Mrs Lee: What time did we agree for the noisy work? I want to tell them exactly. #recall: start
* [9am]
  Mrs Lee: 9? I think it was later... #explain: check_notes
  -> time_check
* [8am]
  Mrs Lee: No lah, 8 is too early! #explain: check_notes
  -> time_check
+ [10am #correct]
  Mrs Lee: Right, 10am.
  -> remind_loop

= remind_loop
{stopping:
- Mrs Lee: So, what should I tell the contractor? #loop: remind #stretch
- Mrs Lee: Sorry, what would you like me to say to them? #loop: remind #stretch
}
* [It's OK, never mind. #tone: neutral #lvl: 1]
  You stop. It isn't really OK: you have a call at 9:30. #explain: polite_but_clear
  -> remind_loop
* [You promised! #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  Mrs Lee: Aiyo, I know, I know...
  -> remind_loop
+ {band == 1} [Please remind the contractor: 10am. #tone: neutral #lvl: 1 #ladder: remind_politely #speak]
  -> agreed
+ {band <= 2} [No problem, but could you remind the contractor to start at 10? #tone: warm #lvl: 2 #ladder: remind_politely #speak]
  ~ rel_lee += 1
  -> agreed
+ {band >= 2} [I understand, these things happen. Could you remind the contractor about the 10am start, please? #tone: warm #lvl: 3 #ladder: remind_politely #speak]
  ~ rel_lee += 1
  -> agreed
+ {band >= 3} [No worries, I know it's hard to control. Would you mind reminding the contractor about the 10am start? It'd really help on my work days. #tone: warm #lvl: 4 #ladder: remind_politely #speak]
  ~ rel_lee += 1
  -> agreed

= agreed
Mrs Lee: Sure! I'll call them now. If it happens again, just message me. #vocab: remind
Check some words for living with neighbours. #game: vocab_quiz:condo_words2
You stayed friendly, reminded them of the agreement, and asked for one clear thing. #pattern: request #framework: acknowledge_remind_ask
-> DONE
