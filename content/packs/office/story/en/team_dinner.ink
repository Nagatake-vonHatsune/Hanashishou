// Hanashishou 話匠 — Office / Working with colleagues / The farewell dinner
// Accept an invitation, say honestly what you can't eat, then message when you're running late.

VAR band = 2
VAR rel_mei = 0

=== t1_invite ===
Wednesday. Mei Ling from Marketing stops by your desk. She's going to invite you to something. Guess: what's a good reply? #predict: invite_reply
* [Thank her, say yes, and ask one detail. #correct]
* [Say "maybe" and decide later.]
* [Say yes, then don't go.]
-
Mei Ling: Hey! Friday night we're having a team dinner, Arif's farewell. You coming? #explain: msian_you_coming #vocab: farewell
* {band <= 2} [Yes, I will come. Thank you. #tone: neutral #lvl: 1 #ladder: accept_invite #speak]
* {band <= 3} [Yes, I'd like to come. Thanks for asking! #tone: warm #lvl: 2 #ladder: accept_invite #speak]
  ~ rel_mei += 1
* {band >= 3} [Sure, I'd love to come, thanks! What time does it start? #tone: warm #lvl: 3 #ladder: accept_invite #speak #vocab: I'd love to]
  ~ rel_mei += 1
* {band == 4} [Thanks for thinking of me, I'd love to come. Where's it going to be, and what time should I be there? #tone: warm #lvl: 4 #ladder: accept_invite #speak #vocab: think of]
  ~ rel_mei += 1
* [Maybe. I'll see. #tone: neutral #lvl: 1]
  Mei Ling: OK... let me know by tomorrow, ya? We need to book the table. #explain: maybe_unclear_dinner
  You think again, and tell her you'll come.
-
Mei Ling: Friday, 7.30pm, at Restoran Seri Melayu, five minutes from the office. #note: dinner=7.30pm #note: place=Restoran Seri Melayu #remember: dinner_place=Restoran Seri Melayu
-> spicy_loop

= spicy_loop
{stopping:
- Mei Ling: Oh, and the food there is quite spicy. Can you eat spicy? #loop: food #stretch #vocab: spicy
- Mei Ling: So, spicy OK or not? I'm ordering the set for everyone. #loop: food #stretch #explain: msian_can_or_not
}
* [Yes, yes. #tone: neutral #lvl: 1]
  You remember: very spicy food makes you ill. Better to say so now. #explain: dont_agree_if_you_cant
  -> spicy_loop
* [No spicy. #tone: blunt #lvl: 1]
  ~ rel_mei -= 1
  Mei Ling: Erm... none at all? Not even a little? #explain: dinner_honest
  -> spicy_loop
+ {band == 1} [A little is OK. Not very spicy. #tone: neutral #lvl: 1 #ladder: say_preference #speak]
  -> noted
+ {band <= 2} [A little spicy is OK, but not very spicy, please. #tone: warm #lvl: 2 #ladder: say_preference #speak]
  -> noted
+ {band >= 2} [I'm OK with a little spice, but I can't handle very spicy food. Could there be one or two milder dishes? #tone: warm #lvl: 3 #ladder: say_preference #speak #vocab: mild]
  -> noted
+ {band >= 3} [I'm fine with a bit of spice, but very spicy food doesn't agree with me. Would it be possible to include a couple of milder dishes? #tone: warm #lvl: 4 #ladder: say_preference #speak #vocab: agree with]
  -> noted

= noted
Mei Ling: No problem! I'll order some non-spicy dishes too. #vocab: dish
Practise your reply. Put the chunks in order. #game: phrase_fit:dinner_reply
You thanked her, said yes, and asked for what you needed. #pattern: small_talk #framework: thank_accept_ask
-> DONE

=== t2_running_late ===
Friday, 7.15pm. Your meeting is running late. A message arrives.
Mei Ling: Where are you? Everyone's here already!
-> time_check

= time_check
Before you reply, you check the plan. What time did dinner start? #recall: dinner
* [8pm]
  You check your notes. It wasn't 8. #explain: check_notes
  -> time_check
* [7pm]
  You check your notes. It wasn't 7. #explain: check_notes
  -> time_check
+ [7.30pm #correct]
  Right: 7.30pm. You're going to be late.
  -> late

= late
* {band <= 2} [Sorry. I am late. 20 minutes. #tone: neutral #lvl: 1 #ladder: say_late #speak]
* {band <= 3} [Sorry, my meeting is late. I'll be there in 20 minutes. #tone: warm #lvl: 2 #ladder: say_late #speak]
  ~ rel_mei += 1
* {band >= 3} [So sorry, my meeting ran over. I'll be there in about 20 minutes. Please start without me! #tone: warm #lvl: 3 #ladder: say_late #speak #vocab: run over]
  ~ rel_mei += 1
* {band == 4} [Really sorry, my meeting ran over. I'm leaving now and should be there by about 7.50. Please go ahead and order without me. #tone: warm #lvl: 4 #ladder: say_late #speak #vocab: go ahead]
  ~ rel_mei += 1
* [I'm coming. #tone: blunt #lvl: 1]
  ~ rel_mei -= 1
  Mei Ling: Coming when? We're ordering now... #explain: give_a_time
-
{rel_mei >= 2: Mei Ling: No worries! We'll save you a seat. Teh tarik is on me!|Mei Ling: OK, see you soon.} #vocab: save a seat
You apologised once, said when you'd arrive, and told them not to wait. #pattern: apology #framework: location_landmark_time
-> DONE
