// Hanashishou 話匠 — Daily Life / Errands / The phone plan
// Choose a prepaid plan by stating your needs and budget, then report a data problem with proof.

VAR band = 2
VAR rel_staff = 0

=== pp1_the_plan ===
A phone shop in the mall. The speakers are playing the same pop single for the third time in ten minutes. You want a prepaid plan. You watch a lot of videos on the train, and your budget is 50 ringgit a month. #vocab: prepaid
Phone shop: Hi! Looking for a new plan?
* {band <= 2} [Yes. I need a lot of data. My budget is 50 ringgit. #tone: neutral #lvl: 1 #ladder: state_needs #speak]
* {band <= 3} [Yes, please. I watch videos on the train, so I need a lot of data. My budget is about 50 ringgit. #tone: warm #lvl: 2 #ladder: state_needs #speak]
* {band >= 3} [Yes. I stream a lot of videos on my commute, so data's the priority. Ideally under 50 ringgit a month. #tone: warm #lvl: 3 #ladder: state_needs #speak #vocab: commute]
* {band == 4} [Yes, I'm after a prepaid plan with plenty of data; I stream a lot on my commute. Ideally nothing over 50 ringgit a month. #tone: warm #lvl: 4 #ladder: state_needs #speak]
* [Cheap one. #tone: blunt #lvl: 1]
  Phone shop: Cheap... for calls or data? #explain: say_your_needs
-
-> upsell_loop

= upsell_loop
{stopping:
- Assistant: Our Unlimited plan is amazing! 99 ringgit, and you get free headphones! #loop: upsell #stretch #explain: say_your_needs
- Assistant: Free headphones, though! Very good quality! #loop: upsell #stretch
}
* [Wow, free headphones! #tone: neutral #lvl: 1]
  You remember your budget: 50 ringgit, not 99. #explain: say_your_needs
  -> upsell_loop
* [Hmm, maybe. #tone: neutral #lvl: 1]
  Phone shop: Shall I sign you up, then? #explain: say_your_needs
  -> upsell_loop
+ {band == 1} [No, thank you. 99 is too much. Do you have a plan under 50? #tone: warm #lvl: 1 #ladder: decline_upsell #speak]
  -> chosen
+ {band <= 2} [Thanks, but that's too expensive for me. Do you have something under 50 ringgit? #tone: warm #lvl: 2 #ladder: decline_upsell #speak]
  -> chosen
+ {band >= 2} [The headphones are tempting, but 99 is double my budget. What's the best data plan under 50? #tone: warm #lvl: 3 #ladder: decline_upsell #speak]
  -> chosen
+ {band >= 3} [Tempting, but it's well over my budget. What's the most data I can get for under 50 ringgit? #tone: warm #lvl: 4 #ladder: decline_upsell #speak]
  -> chosen

= chosen
~ rel_staff += 1
Phone shop: Then the 45-ringgit plan: 60GB a month. It renews on the 1st of every month. #note: renew=the 1st
You said what you needed and your budget, and said no to the upsell politely. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== pp2_the_problem ===
Ten days later, your mobile data stops working. The app says you still have 35GB left. You take a screenshot and go back to the shop.
Phone shop: Hi again! Everything OK?
* {band <= 2} [My data stopped. But I have 35GB left. Look. #tone: neutral #lvl: 1 #ladder: report_data #speak]
* {band <= 3} [My data stopped working this morning, but I still have 35GB left. Here's a screenshot. #tone: warm #lvl: 2 #ladder: report_data #speak]
* {band >= 3} [My data stopped working this morning, even though the app shows 35GB left. Here's a screenshot. Could you check it? #tone: warm #lvl: 3 #ladder: report_data #speak #vocab: screenshot]
* {band == 4} [My data cut out this morning, even though the app says I've got 35GB left; here's a screenshot. Could you look into it? #tone: warm #lvl: 4 #ladder: report_data #speak]
* [Your plan is broken. #tone: blunt #lvl: 1]
  Phone shop: Broken how? Can you show me? #explain: problem_with_proof
-
Phone shop: Let me check... Ah, the system thinks your plan has expired. When does it renew?
-> renew_check

= renew_check
When does your plan renew? #recall: renew
* [The 15th]
  That's not what she told you. Check your notes. #explain: check_notes
  -> renew_check
* [The 30th]
  Close to the end of the month, but no. Check your notes. #explain: check_notes
  -> renew_check
+ [The 1st #correct]
  Phone shop: The 1st, yes. So it shouldn't have expired. I'll fix it now.
  -> fixed

= fixed
Tell her what happened, for the report. Build it word by word. #game: sentence_builder:data_problem_front
Phone shop: Done! Your data's back, and I've added 5GB for the trouble.
You said what was wrong, showed proof, and asked for one clear fix. #pattern: complaint #framework: problem_proof_request
-> DONE
