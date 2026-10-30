// Hanashishou 話匠 — Health / Seeing a doctor / At the clinic
// Registering at a clinic, describing symptoms, and understanding medicine instructions.
// Choice visibility by band: see docs/AUTHORING.md.

VAR band = 2
VAR rel_clinic = 0

=== c1_registration ===
You feel sick, so you go to a clinic near your office. Guess what the receptionist will ask for first. #predict: id_first
* [Your IC or passport. #correct]
* [Your symptoms.]
* [How you will pay.]
-
Receptionist: Hi, first time here? IC or passport, please. #explain: msian_ic #vocab: passport
You hand over your passport.
Receptionist: Panel or self-pay? #vocab: self-pay
-> pay_loop

= pay_loop
{stopping:
- You're not sure what that means. #loop: panel #stretch
- Receptionist: Panel or self-pay? Your company panel or not? #loop: panel #stretch
- Receptionist: I mean, your company is paying, or you are paying yourself? #loop: panel #stretch
}
* [Yes. #tone: neutral #lvl: 1]
  Receptionist: Yes... which one? #explain: dont_fake_understanding #vocab: pretend
  -> pay_loop
* [Huh? #tone: blunt #lvl: 1]
  ~ rel_clinic -= 1
  Receptionist: Panel. Or. Self-pay.
  -> pay_loop
+ {band == 1} [Sorry? Again, please. #tone: neutral #lvl: 1 #ladder: ask_clarify #speak]
  -> explained
+ {band <= 2} [Sorry, could you say that again? #tone: warm #lvl: 2 #ladder: ask_clarify #speak]
  ~ rel_clinic += 1
  -> explained
+ {band >= 2} [Sorry, I didn't quite catch that. Do you mean whether my company pays? #tone: warm #lvl: 3 #ladder: ask_clarify #speak #vocab: catch]
  ~ rel_clinic += 1
  -> explained
+ {band >= 3} [Sorry, I'm not familiar with that term. Do you mean whether my company covers the visit, or I pay myself? #tone: warm #lvl: 4 #ladder: ask_clarify #speak #vocab: familiar]
  ~ rel_clinic += 1
  -> explained

= explained
Receptionist: Panel means your company pays the clinic. Self-pay means you pay yourself. #explain: panel_clinic #vocab: panel clinic
You check your company card. This clinic is on your company's panel.
Receptionist: OK, panel. Your number is 15. Please wait outside Room 2. #note: number=15 #note: room=Room 2 #vocab: receptionist
You didn't pretend to understand. You asked, and checked your guess. #pattern: clarification #framework: pause_ask_check
-> DONE

=== c2_the_doctor ===
"Number 15, Room 2!" You go in.
Dr Wong: Hi, have a seat. So, what brings you in today? #explain: what_brings_you_in
* {band <= 2} [I have a fever. #tone: neutral #lvl: 1 #ladder: describe_symptoms #speak #vocab: fever]
  Dr Wong: A fever. Since when? Anything else?
  You add that it started yesterday, and your throat hurts.
* {band <= 3} [I've had a fever and a sore throat since yesterday. #tone: neutral #lvl: 2 #ladder: describe_symptoms #speak #vocab: sore throat]
  Dr Wong: Since yesterday. OK.
* {band >= 3} [I've had a fever since yesterday, and my throat's quite sore, especially when I swallow. #tone: neutral #lvl: 3 #ladder: describe_symptoms #speak #vocab: swallow]
  Dr Wong: Painful when you swallow. OK.
* {band == 4} [I've been running a fever since yesterday, and my throat's really sore, especially when I swallow. I also feel quite tired. #tone: neutral #lvl: 4 #ladder: describe_symptoms #speak #vocab: tired]
  Dr Wong: That's very clear, thank you.
* [Sick. #tone: blunt #lvl: 1]
  Dr Wong: Sick how? Fever? Cough? Tell me more.
  You tell the doctor about the fever and your sore throat.
-
Dr Wong: Any cough? Any allergy to medicine? #vocab: allergy #vocab: cough
* [No cough. And no allergies, as far as I know. #tone: neutral #vocab: as far as I know]
* [A little cough at night. No allergies. #tone: neutral]
-
Dr Wong: Let me see... Your throat is quite red. Looks like a throat infection. I'll give you some antibiotics. #vocab: infection
Practise describing a symptom. Build the sentence from the end. #game: sentence_builder:clinic_symptom_back
You described the symptom, said since when, and added a detail. #pattern: description #framework: symptom_since_detail #vocab: symptom
-> DONE

=== c3_your_medicine ===
Dr Wong: Do you need an MC for work? #explain: msian_mc #vocab: medical certificate
* {band <= 2} [Yes. MC, please. #tone: neutral #lvl: 1 #ladder: ask_mc #speak]
* {band <= 3} [Yes, could I have an MC for today, please? #tone: warm #lvl: 2 #ladder: ask_mc #speak]
* {band >= 3} [Yes, please. Could I get an MC for today? I don't think I can work like this. #tone: warm #lvl: 3 #ladder: ask_mc #speak]
* {band == 4} [If possible, yes. Could I have an MC for today and tomorrow? I'd rather not pass this on to my colleagues. #tone: warm #lvl: 4 #ladder: ask_mc #speak #vocab: pass on]
* [No need, I'll go back to work. #tone: neutral #lvl: 1]
  Dr Wong: With a fever, better to rest. I'll still write one, just in case. #vocab: rest
-
Dr Wong: OK, MC for today and tomorrow. Rest well, and drink plenty of water. #note: mc=today and tomorrow #vocab: plenty
At the counter, the clinic assistant explains your medicine.
Clinic assistant: This one is antibiotics. One tablet, three times a day, after food. #note: dose=three times a day #note: when=after food #vocab: antibiotics #vocab: tablet #vocab: after food
Clinic assistant: Must finish all, OK? Even if you feel better. #note: course=finish all #explain: finish_all
Clinic assistant: This one is paracetamol, for fever. Two tablets when needed, not more than four times a day. #vocab: maximum
-> dose_check

= dose_check
Clinic assistant: So, the antibiotics. How many times a day? #recall: dose
* [Four times a day]
  Clinic assistant: No, four times is the maximum for the paracetamol. The antibiotics are different. #explain: two_medicines
  -> dose_check
* [Twice a day]
  Clinic assistant: Not twice. Check again. #explain: check_notes
  -> dose_check
+ [Three times a day #correct]
  Clinic assistant: Correct. After food.
  -> check_back

= check_back
* {band <= 2} [OK. Three times a day, after food, finish all. #tone: neutral #lvl: 1 #ladder: confirm_instructions #speak]
* {band <= 3} [So, one tablet three times a day after food, and I finish them all, right? #tone: warm #lvl: 2 #ladder: confirm_instructions #speak]
* {band >= 3} [Just to check: one antibiotic three times a day after meals, and I should finish the whole course? #tone: warm #lvl: 3 #ladder: confirm_instructions #speak]
* {band == 4} [Let me make sure I've got this right: one antibiotic three times a day after meals, finish the whole course, and paracetamol only when I need it, up to four times a day? #tone: warm #lvl: 4 #ladder: confirm_instructions #speak]
-
Clinic assistant: Yes, correct. Get well soon! #vocab: get well soon
You repeated the instructions to make sure you understood. #pattern: clarification #framework: summarise_and_check
-> DONE
