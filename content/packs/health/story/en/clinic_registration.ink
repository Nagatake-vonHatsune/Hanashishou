// Hanashishou 話匠 — Health / Seeing a doctor / First visit at the clinic (Starter)
// Register at a new clinic: say it's your first visit, hand over your ID, remember your number, then tell the nurse what's wrong.

VAR band = 2
VAR rel_clinic = 0

=== cr1_the_counter ===
You have a sore throat, so you go to a clinic near your new home. You have never been here before. #vocab: sore throat
Receptionist: Good morning. Is this your first visit?
* {band <= 2} [Yes. My first visit. #tone: neutral #lvl: 1 #ladder: say_first_visit #speak #vocab: first visit]
* {band <= 3} [Yes, it's my first visit. Do I need to fill in a form? #tone: warm #lvl: 2 #ladder: say_first_visit #speak #vocab: fill in]
* {band >= 3} [Yes, it's my first visit here. Is there a form I need to fill in? #tone: warm #lvl: 3 #ladder: say_first_visit #speak #vocab: fill in]
* {band == 4} [Yes, this is my first visit; is there a registration form I should fill in first? #tone: warm #lvl: 4 #ladder: say_first_visit #speak #vocab: fill in]
* [Yes. Doctor. #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  Receptionist: Yes, you'll see the doctor. But first I need your details. #explain: register_first
-
-> id_loop

= id_loop
{stopping:
- Receptionist: Can I see your IC or passport, please? #loop: id #stretch #explain: register_first
- Receptionist: I just need your IC or passport to register you. #loop: id #stretch
}
* [I don't have. #tone: neutral #lvl: 1]
  Receptionist: No ID at all? Maybe check your bag?
  -> id_loop
* [Why? #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  Receptionist: We need it to register new patients. Everyone gives it.
  -> id_loop
+ {band == 1} [Here is my passport. #tone: warm #lvl: 1 #ladder: hand_id #speak #vocab: passport]
  -> numbered
+ {band <= 2} [Here you go. This is my passport. Is that OK? #tone: warm #lvl: 2 #ladder: hand_id #speak #vocab: passport]
  -> numbered
+ {band >= 2} [Sure, here's my passport. I don't have an IC. Is that OK? #tone: warm #lvl: 3 #ladder: hand_id #speak #vocab: passport]
  -> numbered
+ {band >= 3} [Of course, here's my passport. I don't have an IC, as I'm not Malaysian; I hope that's all right? #tone: warm #lvl: 4 #ladder: hand_id #speak #vocab: passport]
  -> numbered

= numbered
~ rel_clinic += 1
Receptionist: That's fine. You're number 27. Please wait, about twenty minutes. #note: queue=number 27
Thank the receptionist. Build it word by word, from the end. #game: sentence_builder:clinic_wait_back
You answered, added the detail she needed, and checked it was OK. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== cr2_the_nurse ===
Twenty minutes later, a nurse calls a number.
-> number_check

= number_check
What is your number? #recall: queue
* [Number 21]
  Not 21. Check your notes. #explain: check_notes
  -> number_check
* [Number 72]
  The numbers are the other way round. Check your notes. #explain: check_notes
  -> number_check
+ [Number 27 #correct]
  -> nurse

= nurse
Nurse: Number 27? Hello! So, what's the problem today?
* {band <= 2} [My throat hurts. Two days now. #tone: neutral #lvl: 1 #ladder: describe_symptom #speak]
* {band <= 3} [I have a sore throat. It started two days ago. #tone: warm #lvl: 2 #ladder: describe_symptom #speak #vocab: sore throat]
* {band >= 3} [I've had a sore throat for two days, and it's worse in the morning. #tone: warm #lvl: 3 #ladder: describe_symptom #speak #vocab: sore throat]
* {band == 4} [I've had a sore throat for a couple of days now; it's at its worst first thing in the morning. #tone: warm #lvl: 4 #ladder: describe_symptom #speak #vocab: sore throat]
* [Sick. #tone: blunt #lvl: 1]
  Nurse: Sick how? Where does it hurt?
-
Nurse: OK, thank you. Do you have a drug allergy? No? Good. The doctor will see you now. #vocab: allergy
While you walk in, check some clinic words. #game: vocab_quiz:clinic_words
You said what, since when, and one detail. #pattern: description #framework: symptom_since_detail
-> DONE
