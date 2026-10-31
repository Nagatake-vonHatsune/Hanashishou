// Hanashishou 話匠 — Health / Staying well / The gym
// Join a gym without falling for the wrong plan, then pause (not cancel) your membership.

VAR band = 2
VAR rel_staff = 0

=== g1_the_counter ===
You want to join a gym near your office. You can only go in the evenings, after 7pm.
Gym staff: Hi, welcome! Interested in a membership? #explain: gym_plans
* {band <= 2} [Yes. How much is it per month? #tone: neutral #lvl: 1 #ladder: ask_plans #speak]
* {band <= 3} [Yes, please. How much is a monthly membership? #tone: warm #lvl: 2 #ladder: ask_plans #speak]
* {band >= 3} [Yes, I'd like to join. What plans do you have, and how much are they a month? #tone: warm #lvl: 3 #ladder: ask_plans #speak]
* {band == 4} [Yes, I'm thinking of joining. Could you walk me through the plans? I'd mainly come in the evenings. #tone: warm #lvl: 4 #ladder: ask_plans #speak]
* [Price? #tone: blunt #lvl: 1]
  Gym staff: Er, for which plan? #explain: one_word_answers
-
Gym staff: Two plans. Full: 150 ringgit a month, any time. Off-peak: 90 ringgit, but only before 5pm. #note: offpeak=before 5pm #vocab: off-peak
-> plan_loop

= plan_loop
{stopping:
- Gym staff: Off-peak is our best deal! Shall I sign you up? #loop: plan #stretch #explain: read_the_conditions
- Gym staff: So, off-peak? It's very popular! #loop: plan #stretch
}
* [OK, off-peak. #tone: neutral #lvl: 1]
  Gym staff: Great! Just so you know, off-peak means before 5pm. Does that work for you? #explain: read_the_conditions
  -> plan_loop
* [Cheapest, please. #tone: neutral #lvl: 1]
  You remember: you can only come after 7pm. The cheapest plan won't let you in. #explain: read_the_conditions
  -> plan_loop
+ {band == 1} [I come after 7pm. I need the full plan. #tone: warm #lvl: 1 #ladder: choose_plan #speak]
  -> joined
+ {band <= 2} [I can only come after 7pm, so the full plan is better for me. #tone: warm #lvl: 2 #ladder: choose_plan #speak]
  -> joined
+ {band >= 2} [Off-peak sounds good, but I can only come after work, around 7. So I'll take the full plan. #tone: warm #lvl: 3 #ladder: choose_plan #speak]
  -> joined
+ {band >= 3} [It's tempting, but I can only make it after 7pm, so off-peak wouldn't work for me. I'll go with the full plan. #tone: warm #lvl: 4 #ladder: choose_plan #speak #vocab: go with]
  -> joined

= joined
~ rel_staff += 1
Gym staff: Full plan, 150 a month. Welcome to the gym! #note: plan=Full
You said no to the offer, gave your reason, and chose what worked for you. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== g2_the_pause ===
Two months later. Your company is sending you abroad for six weeks. You want to keep your membership, just not pay while you're away.
-> plan_check

= plan_check
Gym staff: Hi again! Which plan are you on? #recall: plan
* [Off-peak]
  Gym staff: Hmm, the system says something else. Check your notes. #explain: check_notes
  -> plan_check
* [Student]
  Gym staff: Student? I don't think so. Check your notes. #explain: check_notes
  -> plan_check
+ [Full #correct]
  Gym staff: Full plan, yes. How can I help?
  -> pause

= pause
* {band <= 2} [I travel for six weeks. Can I stop paying for six weeks? #tone: neutral #lvl: 1 #ladder: pause_request #speak]
* {band <= 3} [I'm travelling for work for six weeks. Can I pause my membership? #tone: warm #lvl: 2 #ladder: pause_request #speak]
* {band >= 3} [I'll be away for work for six weeks. Is it possible to pause my membership rather than cancel it? #tone: warm #lvl: 3 #ladder: pause_request #speak]
* {band == 4} [I'm away on a work posting for six weeks, so I was wondering if I could freeze my membership rather than cancel it altogether. #tone: warm #lvl: 4 #ladder: pause_request #speak #vocab: freeze]
* [Cancel it. #tone: blunt #lvl: 1]
  Gym staff: Cancel? There's a 100-ringgit fee for that. Are you sure? #explain: pause_not_cancel
-
Gym staff: No problem. We can freeze it for up to two months. It's 20 ringgit.
Tell her when to start. Build it word by word. #game: sentence_builder:gym_freeze_front
You said what you needed, why, and from when. #pattern: request #framework: request_reason_deadline
-> DONE
