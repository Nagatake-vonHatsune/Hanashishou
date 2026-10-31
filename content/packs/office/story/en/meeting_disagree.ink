// Hanashishou 話匠 — Office / Meetings / Too early to launch
// Disagree with your manager in a meeting, kindly and with a plan; then give a colleague a clear summary.

VAR band = 2
VAR rel_lim = 0

=== m1_the_proposal ===
Monday's team meeting. Mr Lim wants to launch the new app two weeks early, on 1 March, because the chairperson, Azula, would like to announce it at the company anniversary. You know testing is only half done. Guess: what's the best way to disagree? #predict: disagree_style #vocab: launch
* [Agree with the goal, give your concern, and offer another option. #correct]
* [Stay quiet, then complain later.]
* [Say "That's impossible."]
-
Mr Lim: So, I'd like to move the launch forward to 1 March. Any concerns? #vocab: move forward
* {band <= 2} [I think it is too early. Testing is not finished. #tone: neutral #lvl: 1 #ladder: raise_concern #speak]
* {band <= 3} [I understand, but I think 1 March is too early. Testing isn't finished yet. #tone: warm #lvl: 2 #ladder: raise_concern #speak]
  ~ rel_lim += 1
* {band >= 3} [I see why that would help, but I'm a bit worried about testing. We're only halfway through. #tone: warm #lvl: 3 #ladder: raise_concern #speak #vocab: halfway]
  ~ rel_lim += 1
* {band == 4} [I agree that launching early would help sales. My concern is testing: we're only halfway through, and bugs at launch could cost us more. #tone: warm #lvl: 4 #ladder: raise_concern #speak #vocab: concern]
  ~ rel_lim += 1
* [That's impossible. #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  Mr Lim: Impossible? Hmm. Why? #explain: too_direct_meeting
-
-> plan_loop

= plan_loop
{stopping:
- Mr Lim: OK. So what do you suggest? #loop: plan #stretch
- Mr Lim: I still need an earlier launch for the sales team. Any ideas? #loop: plan #stretch
- Mr Lim: Give me something we can actually do. #loop: plan #stretch
}
* [Let's just wait. #tone: neutral #lvl: 1]
  Mr Lim: Wait until when? Sales needs something in March. #explain: vague_meeting
  -> plan_loop
* [Anything is fine. #tone: neutral #lvl: 1]
  Mr Lim: Then why did you raise a concern? #explain: vague_meeting
  -> plan_loop
+ {band == 1} [Staff can use it on 1 March. Customers on 15 March. #tone: neutral #lvl: 1 #ladder: propose_plan #speak]
  -> agreed
+ {band <= 2} [Can staff use it first, on 1 March? Then customers on 15 March, after testing. #tone: warm #lvl: 2 #ladder: propose_plan #speak]
  ~ rel_lim += 1
  -> agreed
+ {band >= 2} [How about a soft launch for staff on 1 March, and the public launch on 15 March? #tone: warm #lvl: 3 #ladder: propose_plan #speak #vocab: soft launch]
  ~ rel_lim += 1
  -> agreed
+ {band >= 3} [One option would be a soft launch for staff on 1 March, so we get early feedback, then the public launch on 15 March once testing is done. #tone: warm #lvl: 4 #ladder: propose_plan #speak #vocab: soft launch]
  ~ rel_lim += 1
  -> agreed

= agreed
Mr Lim: Good idea. Staff launch on 1 March, public launch on 15 March. Priya, please tell marketing. #note: staff=1 March #note: public=15 March
Practise the polite disagreement. Put the chunks in order. #game: phrase_fit:meeting_proposal
You agreed with the goal, explained your concern, and offered another way. #pattern: negotiation #framework: acknowledge_reason_alternative
-> DONE

=== m2_summary ===
After the meeting, Priya messages you.
Priya: Sorry, I had to leave early. What did we decide?
-> date_check

= date_check
First, you check: what's the public launch date? #recall: public
* [1 March]
  You check your notes. 1 March is the staff launch. #explain: check_notes
  -> date_check
* [5 March]
  You check your notes. That's not right. #explain: check_notes
  -> date_check
+ [15 March #correct]
  Right: the public launch is on 15 March.
  -> reply

= reply
* {band <= 2} [Staff launch 1 March. Public launch 15 March. #tone: neutral #lvl: 1 #ladder: summarise_actions #speak]
* {band <= 3} [We decided: staff launch on 1 March, public launch on 15 March. #tone: warm #lvl: 2 #ladder: summarise_actions #speak]
* {band >= 3} [Quick summary: soft launch for staff on 1 March, public launch on 15 March. Mr Lim asked you to update marketing. #tone: warm #lvl: 3 #ladder: summarise_actions #speak]
* {band == 4} [Here's where we landed: a staff soft launch on 1 March, and the public launch on 15 March once testing's done. The action for you is to update marketing. #tone: warm #lvl: 4 #ladder: summarise_actions #speak #vocab: action]
-
Priya: Perfect, thanks! I'll tell marketing now.
Before you go, check a few meeting words. #game: vocab_quiz:meeting_words
You gave a short, clear summary with the dates and who does what. #pattern: clarification #framework: summarise_and_check
-> DONE
