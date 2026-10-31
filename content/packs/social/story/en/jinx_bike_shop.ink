// Hanashishou 話匠 — Social Life / Jinx moments / The bike shop (Jinx: the mechanic, a chaotic inventor)
// Describe a fault to a mechanic who keeps suggesting "upgrades"; then agree to an extra cost with a condition.

VAR band = 2
VAR rel_jinx = 0

=== bk1_the_fault ===
You take your bicycle to a small repair shop. You tried to fix it yourself last week. Now it makes a loud clicking noise every time you change gear. #explain: about_jinx
The mechanic, Jinx, looks at your bike like it's a birthday present.
Jinx: Ooh, a project! What's the problem?
-> fault_loop

= fault_loop
{stopping:
- Jinx: Wait, before you say anything: how about a horn that plays music? And rockets. Small ones. #loop: fault #stretch #explain: stay_on_topic
- Jinx: Ooh, and lights! Lots of lights! Blue ones! So, what's actually wrong? #loop: fault #stretch
}
* [Lights? OK. #tone: neutral #lvl: 1]
  Jinx: Yes! Lights! ...but what's wrong with it? #explain: stay_on_topic
  -> fault_loop
* [It's broken. #tone: neutral #lvl: 1]
  Jinx: Broken how? Broken is my favourite word, but I need details. #explain: stay_on_topic
  -> fault_loop
+ {band == 1} [It makes a noise when I change gear. Listen. Can you fix it? #tone: warm #lvl: 1 #ladder: describe_fault #speak]
  -> quote
+ {band <= 2} [It makes a clicking noise when I change gear. Listen. Can you fix it, please? #tone: warm #lvl: 2 #ladder: describe_fault #speak]
  -> quote
+ {band >= 2} [It clicks loudly every time I change gear. Here, listen. Could you take a look and fix it? #tone: warm #lvl: 3 #ladder: describe_fault #speak]
  -> quote
+ {band >= 3} [There's a loud click whenever I change gear. I'll show you. I tried to fix it at home, so could you have a proper look? #tone: warm #lvl: 4 #ladder: describe_fault #speak #vocab: have a look]
  -> quote

= quote
~ rel_jinx += 1
Jinx: Hmm, yep, the gears. It'll be ready on Thursday after 5pm. Forty-five ringgit. #note: ready=Thursday #note: price=Forty-five ringgit #vocab: gears
Jinx: ...and the rockets? No? OK. I'll keep them in mind.
You said what was wrong, showed it, and asked for one clear fix. #pattern: complaint #framework: problem_proof_request
-> DONE

=== bk2_the_call ===
Wednesday. Jinx calls you from the shop.
Jinx: Hi, it's Jinx, from the bike shop! Bad news, good news. Bad: you need a new part, twenty ringgit extra, and it'll be ready Saturday, not Thursday. Good: I found the problem. It was trying to explode. Kidding! Mostly.
-> price_check

= price_check
What was the price before the extra part? #recall: price
* [Twenty ringgit]
  That's just the extra part. Check your notes. #explain: check_notes
  -> price_check
* [Sixty-five ringgit]
  That's with the extra part. Check your notes. #explain: check_notes
  -> price_check
+ [Forty-five ringgit #correct]
  Forty-five, plus twenty: sixty-five in total.
  -> agree

= agree
You need the bike for a trip on Sunday morning.
* {band <= 2} [OK. But please finish on Saturday. I need it on Sunday. #tone: warm #lvl: 1 #ladder: agree_extra #speak]
* {band <= 3} [OK, that's fine. Can it be ready by Saturday? I need it on Sunday morning. #tone: warm #lvl: 2 #ladder: agree_extra #speak]
* {band >= 3} [That's fine, go ahead. As long as it's ready by Saturday afternoon; I need it first thing Sunday. #tone: warm #lvl: 3 #ladder: agree_extra #speak]
* {band == 4} [No problem, go ahead with the part. The only thing is, I need it first thing Sunday, so could you make sure it's ready by Saturday afternoon? #tone: warm #lvl: 4 #ladder: agree_extra #speak #vocab: first thing]
* [Why so expensive? #tone: blunt #lvl: 1]
  Jinx: It's the part, not me! Shall I order it or not? #explain: yes_with_a_condition
-
Jinx: Saturday by 3pm. Promise. Pinky promise, even.
Confirm it. Build it word by word. #game: sentence_builder:bike_confirm_front
{rel_jinx >= 1: Jinx: See you Saturday! I'll throw in a free bell. A normal one. Probably. 🔔|Jinx: OK, bye!}
You agreed and made your one condition clear. #pattern: negotiation #framework: yes_with_condition
-> DONE
