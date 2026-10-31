// Hanashishou 話匠 — Health / Staying well / The physio session
// Describe back pain clearly, then check the exercise instructions so you do them right at home.

VAR band = 2
VAR rel_physio = 0

=== ps1_the_pain ===
For three weeks, your lower back has hurt after long days at your desk. It's worst in the evening. Your doctor sent you to a physiotherapist. #vocab: lower back
Physio: Hello! So, tell me about the pain.
* {band <= 2} [My lower back hurts. Three weeks now. It is bad in the evening. #tone: neutral #lvl: 1 #ladder: describe_pain #speak]
* {band <= 3} [My lower back has been hurting for three weeks. It gets worse in the evening, after work. #tone: warm #lvl: 2 #ladder: describe_pain #speak]
* {band >= 3} [I've had a dull ache in my lower back for about three weeks. It's worst in the evenings, after a long day at my desk. #tone: warm #lvl: 3 #ladder: describe_pain #speak #vocab: dull ache]
* {band == 4} [For the past three weeks I've had a dull ache across my lower back; it builds up over the day and peaks in the evening, after hours at my desk. #tone: warm #lvl: 4 #ladder: describe_pain #speak #vocab: dull ache]
* [Back pain. #tone: blunt #lvl: 1]
  Physio: Where exactly? Since when? #explain: describe_pain_well
-
-> scale_loop

= scale_loop
{stopping:
- Physio: On a scale of 0 to 10, how bad is it? 0 is no pain, 10 is the worst you can imagine. #loop: scale #stretch #explain: pain_scale
- Physio: Just a number is fine. And does anything make it better? #loop: scale #stretch
}
* [Very bad. #tone: neutral #lvl: 1]
  Physio: "Very bad" could be a 4 or a 9. A number helps me. #explain: pain_scale
  -> scale_loop
* [I don't know. #tone: neutral #lvl: 1]
  Physio: Take a guess. Is it closer to 2 or to 8? #explain: pain_scale
  -> scale_loop
+ {band == 1} [About 5. Walking makes it better. #tone: warm #lvl: 1 #ladder: rate_pain #speak]
  -> examined
+ {band <= 2} [About 5 in the evening. It's better when I walk around. #tone: warm #lvl: 2 #ladder: rate_pain #speak]
  -> examined
+ {band >= 2} [Around a 5 by the evening, maybe a 2 in the morning. Walking around seems to ease it. #tone: warm #lvl: 3 #ladder: rate_pain #speak #vocab: ease]
  -> examined
+ {band >= 3} [I'd say a 5 by the evening, down to a 2 first thing. Getting up and walking around seems to ease it a bit. #tone: warm #lvl: 4 #ladder: rate_pain #speak #vocab: ease]
  -> examined

= examined
~ rel_physio += 1
Physio: Thanks, that's really useful. It's muscle tension from sitting. Do this stretch: 10 times, twice a day. #note: reps=10 times, twice a day
You said where, how long, when it's worse, and gave a number. #pattern: description #framework: symptom_since_detail
-> DONE

=== ps2_the_exercises ===
Physio: Any questions before you go?
-> reps_check

= reps_check
How often should you do the stretch? #recall: reps
* [10 times, once a day]
  Twice, not once. Check your notes. #explain: check_notes
  -> reps_check
* [20 times, twice a day]
  That's too many. Check your notes. #explain: check_notes
  -> reps_check
+ [10 times, twice a day #correct]
  -> check_how

= check_how
* {band <= 2} [Should it hurt when I do it? #tone: warm #lvl: 1 #ladder: check_exercise #speak]
* {band <= 3} [Just to check: 10 times, twice a day. Is it OK if it hurts a little? #tone: warm #lvl: 2 #ladder: check_exercise #speak]
* {band >= 3} [So, 10 times, twice a day. Should I feel a stretch, or should I stop if it starts to hurt? #tone: warm #lvl: 3 #ladder: check_exercise #speak]
* {band == 4} [Ten reps, twice a day; got it. Should I be feeling a gentle stretch, or is it a sign to stop if it becomes painful? #tone: warm #lvl: 4 #ladder: check_exercise #speak]
-
Physio: A gentle stretch is good. Sharp pain means stop and call me. And stand up every hour at work!
Ask to come back. Build it word by word. #game: sentence_builder:physio_return_front
You read the instructions back and asked the one question that mattered. #pattern: clarification #framework: summarise_and_check
-> DONE
