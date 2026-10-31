// Hanashishou 話匠 — Health / Staying well / The blood test
// Be honest with the nurse about breaking your fast, rebook, then ask the right questions when the results come back.

VAR band = 2
VAR rel_nurse = 0

=== bt1_the_fast ===
Your company pays for a yearly health screening. The letter said: no food or drink except water for 10 hours before the blood test. This morning, without thinking, you had a coffee with sugar. #note: fast=10 hours #vocab: fast
Nurse: Good morning! You've been fasting since last night, yes? #explain: be_honest_with_staff
* {band <= 2} [Sorry. I had a coffee this morning, with sugar. #tone: warm #lvl: 1 #ladder: admit_coffee #speak]
* {band <= 3} [Actually, I'm sorry, I had a coffee with sugar this morning. I forgot. #tone: warm #lvl: 2 #ladder: admit_coffee #speak]
* {band >= 3} [I'm afraid not, sorry. I had a coffee with sugar this morning without thinking. Is that a problem? #tone: warm #lvl: 3 #ladder: admit_coffee #speak]
* {band == 4} [I should own up: I had a sweet coffee this morning on autopilot. Does that affect the results? #tone: warm #lvl: 4 #ladder: admit_coffee #speak #vocab: own up]
* [Yes. #tone: blunt #lvl: 1]
  You said yes, but it isn't true. The results could be wrong. #explain: be_honest_with_staff
-
Nurse: Thanks for telling me. The sugar will change your glucose result.
-> rebook_loop

= rebook_loop
{stopping:
- Nurse: We could still do it now, but the numbers may look high. #loop: rebook #stretch #explain: be_honest_with_staff
- Nurse: Up to you. Now, or another day? #loop: rebook #stretch
}
* [Just do it now. #tone: neutral #lvl: 1]
  Then the glucose number may be wrong, and you might worry for nothing. #explain: be_honest_with_staff
  -> rebook_loop
* [I don't know. #tone: neutral #lvl: 1]
  Nurse: Hmm. What would you prefer? #explain: one_word_answers
  -> rebook_loop
+ {band == 1} [I want correct results. Can I come back tomorrow? #tone: warm #lvl: 1 #ladder: ask_rebook #speak]
  -> rebooked
+ {band <= 2} [I'd like the results to be right. Could I come back tomorrow morning? #tone: warm #lvl: 2 #ladder: ask_rebook #speak]
  -> rebooked
+ {band >= 2} [I'd rather get accurate results. Would it be possible to come back tomorrow morning instead? #tone: warm #lvl: 3 #ladder: ask_rebook #speak]
  -> rebooked
+ {band >= 3} [I'd rather not skew the results. Would it be all right to rebook for first thing tomorrow? #tone: warm #lvl: 4 #ladder: ask_rebook #speak]
  -> rebooked

= rebooked
~ rel_nurse += 1
Nurse: Of course. Tomorrow at 8. Remember: only water after 10pm tonight.
You told the truth, asked what it meant, and chose a clear next step. #pattern: clarification #framework: pause_ask_check
-> DONE

=== bt2_the_results ===
A week later, the clinic calls.
Nurse: Your results are mostly fine. Your cholesterol is a little high. The doctor suggests less fried food, more exercise, and a test again in six months.
-> fast_check

= fast_check
Nurse: And next time, how long is the fast before the test? #recall: fast
* [6 hours]
  That's too short. Check your notes. #explain: check_notes
  -> fast_check
* [24 hours]
  That's far too long! Check your notes. #explain: check_notes
  -> fast_check
+ [10 hours #correct]
  Nurse: Ten hours. Perfect.
  -> questions

= questions
* {band <= 2} [Thank you. Is it serious? What should I do? #tone: warm #lvl: 1 #ladder: ask_results #speak]
* {band <= 3} [Thanks for calling. Is it something serious? Do I need medicine? #tone: warm #lvl: 2 #ladder: ask_results #speak]
* {band >= 3} [Thanks for letting me know. Is it high enough that I need medicine, or is it more about diet for now? #tone: warm #lvl: 3 #ladder: ask_results #speak]
* {band == 4} [Thanks for the call. Just so I understand: is it borderline, or something I should be concerned about? And would you recommend medication at this stage? #tone: warm #lvl: 4 #ladder: ask_results #speak #vocab: borderline]
-
Nurse: Nothing to worry about. No medicine for now. Diet and exercise first.
Ask her to send the report. Build it word by word. #game: sentence_builder:results_email_front
Nurse: Sure, I'll email it today.
You thanked her, accepted the advice, and asked the questions that mattered. #pattern: thanks #framework: thank_accept_ask
-> DONE
