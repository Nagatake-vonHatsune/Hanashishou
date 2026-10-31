// Hanashishou 話匠 — Social Life / Special guests / Jinx: Fireworks
// Jinx, founder of a fireworks startup, is doing the show at the rooftop party you're organising and wants to test one indoors. Say yes, with clear conditions.

VAR band = 2
VAR rel_jinx = 0

=== j1_the_box ===
Saturday evening, an hour before the residents' rooftop party you're organising. The fireworks arrive with Jinx herself, founder of the little startup that makes them, with a huge grin and a big box that is ticking slightly. Guess: what's in the box? #predict: jinx_box #explain: about_jinx
* [Fireworks she made herself. #correct]
* [A birthday cake.]
* [A pile of books.]
-
Jinx: Hi! Jinx, from the fireworks startup! I made extra for your party. Hand-built, extra sparkly. I'll test one in the kitchen, OK? #vocab: fireworks
-> safety_loop

= safety_loop
{stopping:
- Jinx: Come on, it's just a tiny boom! Kitchen? #loop: safety #stretch
- Jinx: Kitchen, balcony, what's the difference? #loop: safety #stretch
- Jinx: OK, OK. So where CAN I set them off? #loop: safety #stretch #vocab: set off
}
* [No! Take them away! #tone: blunt #lvl: 1]
  ~ rel_jinx -= 1
  Jinx: ...Fine. I'll just take my toys and go, then. #explain: jinx_feelings
  -> safety_loop
* [Erm... OK... #tone: neutral #lvl: 1]
  You picture your kitchen ceiling on fire. Better say something now. #explain: dont_agree_if_you_cant
  -> safety_loop
+ {band == 1} [Not in the kitchen, please. Outside is OK. #tone: warm #lvl: 1 #ladder: set_condition #speak]
  -> deal
+ {band <= 2} [Wow, thank you! But not inside, please. Can you do it outside? #tone: warm #lvl: 2 #ladder: set_condition #speak]
  ~ rel_jinx += 1
  -> deal
+ {band >= 2} [These look amazing! Could we set them off outside, in the park across the road? The kitchen's too small. #tone: warm #lvl: 3 #ladder: set_condition #speak]
  ~ rel_jinx += 1
  -> deal
+ {band >= 3} [I love that you made these! Let's do it outside, in the park, at 9 when everyone's here. Just promise me nothing goes near the curtains. #tone: warm #lvl: 4 #ladder: set_condition #speak #vocab: promise]
  ~ rel_jinx += 1
  -> deal

= deal
Jinx: Deal! The park, 9pm, nowhere near the curtains. Pinky promise! #note: show=9pm #note: spot=the park #vocab: deal
Practise your request. Build it word by word. #game: sentence_builder:jinx_outside_front
You said yes to her idea, with clear conditions. #pattern: negotiation #framework: yes_with_condition
-> DONE

=== j2_showtime ===
The party is going well. At 8.55pm, your guests start asking about the fireworks.
-> show_check

= show_check
Guest: When do the fireworks start? #recall: show
* [8pm]
  You check your notes. It's later than that. #explain: check_notes
  -> show_check
* [10pm]
  You check your notes. It's earlier than that. #explain: check_notes
  -> show_check
+ [9pm #correct]
  Right: 9pm, in the park. You lead everyone across the road.
  -> after

= after
Jinx's fireworks fill the sky: blue, pink, and one that spells your name. Everyone cheers. Afterwards, Jinx comes over, suddenly quiet.
Jinx: So... was it too much? Be honest. #explain: jinx_honest
* {band <= 2} [It was great. Thank you, Jinx. #tone: warm #lvl: 1 #ladder: reassure_friend #speak]
* {band <= 3} [It was amazing! Everyone loved it. Thank you. #tone: warm #lvl: 2 #ladder: reassure_friend #speak]
  ~ rel_jinx += 1
* {band >= 3} [Honestly? It was the best part of the night. Thanks for making them for us. #tone: warm #lvl: 3 #ladder: reassure_friend #speak #vocab: honestly]
  ~ rel_jinx += 1
* {band == 4} [Honestly, it was the highlight of the party. You put so much work into those, and everyone could tell. #tone: warm #lvl: 4 #ladder: reassure_friend #speak #vocab: highlight]
  ~ rel_jinx += 1
* [Yeah, a bit too much. #tone: blunt #lvl: 1]
  ~ rel_jinx -= 1
  Jinx: ...Oh. Right. #explain: jinx_honest
-
{rel_jinx >= 2: Jinx: Heh. Next time, I'm making one that spells EVERYONE's name. In the park. Promise.|Jinx: OK. Cool.}
You answered honestly and kindly, and named what was good. #pattern: thanks #framework: thank_specific_impact
-> DONE
