// Hanashishou 話匠 — Social Life / Jinx moments / The bike shop (cameo: a chaotic inventor friend)
// Describe a fault at a bike shop while a friend keeps suggesting "upgrades"; then agree to an extra cost with a condition.

VAR band = 2
VAR rel_jinx = 0

=== bk1_the_fault ===
You take Jinx's bicycle to a repair shop. She "fixed" it herself last week. Now it makes a loud clicking noise every time you change gear. #explain: about_jinx
Mechanic: Hi! What's the problem?
-> fault_loop

= fault_loop
{stopping:
- Jinx: Tell him I want a horn that plays music. And rockets. Small ones. #loop: fault #stretch #explain: stay_on_topic
- Jinx: Ooh, and lights! Lots of lights! Blue ones! #loop: fault #stretch
}
* [She wants lights. #tone: neutral #lvl: 1]
  Mechanic: Lights we can do. But what's actually wrong with it? #explain: stay_on_topic
  -> fault_loop
* [It's broken. #tone: neutral #lvl: 1]
  Mechanic: Broken how? #explain: stay_on_topic
  -> fault_loop
+ {band == 1} [It makes a noise when I change gear. Listen. Can you fix it? #tone: warm #lvl: 1 #ladder: describe_fault #speak]
  -> quote
+ {band <= 2} [It makes a clicking noise when I change gear. Listen. Can you fix it, please? #tone: warm #lvl: 2 #ladder: describe_fault #speak]
  -> quote
+ {band >= 2} [It clicks loudly every time I change gear. Here, listen. Could you take a look and fix it? #tone: warm #lvl: 3 #ladder: describe_fault #speak]
  -> quote
+ {band >= 3} [There's a loud click whenever I change gear. I'll show you. Someone tried to fix it at home, so could you have a proper look? #tone: warm #lvl: 4 #ladder: describe_fault #speak #vocab: have a look]
  -> quote

= quote
~ rel_jinx += 1
Mechanic: Hmm, yes, the gears. It'll be ready on Thursday after 5pm. Forty-five ringgit. #note: ready=Thursday #note: price=Forty-five ringgit #vocab: gears
Jinx: ...and the rockets? No? OK.
You said what was wrong, showed it, and asked for one clear fix. #pattern: complaint #framework: problem_proof_request
-> DONE

=== bk2_the_call ===
Wednesday. The mechanic calls you.
Mechanic: Hi, it's the bike shop. Bad news: we need a new part. That's twenty ringgit extra, and it'll be ready Saturday, not Thursday.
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
Jinx needs the bike for a trip on Sunday morning.
* {band <= 2} [OK. But please finish on Saturday. She needs it on Sunday. #tone: warm #lvl: 1 #ladder: agree_extra #speak]
* {band <= 3} [OK, that's fine. Can it be ready by Saturday? She needs it on Sunday morning. #tone: warm #lvl: 2 #ladder: agree_extra #speak]
* {band >= 3} [That's fine, go ahead. As long as it's ready by Saturday afternoon; she needs it first thing Sunday. #tone: warm #lvl: 3 #ladder: agree_extra #speak]
* {band == 4} [No problem, go ahead with the part. The only thing is, she needs it first thing Sunday, so could you make sure it's ready by Saturday afternoon? #tone: warm #lvl: 4 #ladder: agree_extra #speak #vocab: first thing]
* [Why so expensive? #tone: blunt #lvl: 1]
  Mechanic: It's the part, sorry. Shall I order it or not? #explain: yes_with_a_condition
-
Mechanic: Saturday by 3pm. Promise.
Confirm it. Build it word by word. #game: sentence_builder:bike_confirm_front
Jinx: Sunday trip saved! Now, about those rockets... 🚀
You agreed and made your one condition clear. #pattern: negotiation #framework: yes_with_condition
-> DONE
