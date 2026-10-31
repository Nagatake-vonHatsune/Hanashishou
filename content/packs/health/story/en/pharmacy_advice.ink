// Hanashishou 話匠 — Health / Seeing a doctor / At the pharmacy
// Describe a cold to the pharmacist, ask for a non-drowsy option because you drive, then read the dose back.

VAR band = 2
VAR rel_pharm = 0

=== ph1_the_counter ===
You have had a blocked nose and a cough for three days. You drive for work, so you can't feel sleepy. You go to the pharmacy.
Pharmacist: Hi, what can I get you?
* {band <= 2} [I have a cough and a blocked nose. Three days already. #tone: neutral #lvl: 1 #ladder: describe_cold #speak]
* {band <= 3} [Hi. I've had a cough and a blocked nose for three days. Do you have something for that? #tone: warm #lvl: 2 #ladder: describe_cold #speak]
* {band >= 3} [Hi. I've had a blocked nose and a dry cough for about three days now. Could you recommend something? #tone: warm #lvl: 3 #ladder: describe_cold #speak]
* {band == 4} [Hi. I've had a blocked nose and a nagging dry cough for the past three days; it's worse at night. What would you recommend? #tone: warm #lvl: 4 #ladder: describe_cold #speak #vocab: nagging]
* [Medicine. #tone: blunt #lvl: 1]
  Pharmacist: For what, exactly? #explain: one_word_answers
-
Pharmacist: These are good. One tablet three times a day, after food. #note: dose=three times a day
-> drowsy_loop

= drowsy_loop
{stopping:
- Pharmacist: Oh, and they may make you a bit drowsy. That OK? #loop: drowsy #stretch #explain: drowsy_medicine #vocab: drowsy
- Pharmacist: Most people just take them at night. Shall I ring them up? #loop: drowsy #stretch
}
* [OK, no problem. #tone: neutral #lvl: 1]
  You remember: you drive for work this afternoon. Sleepy is not OK. #explain: drowsy_medicine
  -> drowsy_loop
* [Yes, thanks. #tone: neutral #lvl: 1]
  Pharmacist: Just don't drive after taking them, all right? #explain: dont_fake_understanding
  -> drowsy_loop
+ {band == 1} [Sorry, I drive for work. Do you have one that is not drowsy? #tone: warm #lvl: 1 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band <= 2} [Actually, I drive for work. Is there one that won't make me sleepy? #tone: warm #lvl: 2 #ladder: ask_non_drowsy #speak]
  -> swapped
+ {band >= 2} [Ah, I drive for work, so I can't really feel drowsy. Is there a non-drowsy version? #tone: warm #lvl: 3 #ladder: ask_non_drowsy #speak #vocab: non-drowsy]
  -> swapped
+ {band >= 3} [Thanks for mentioning it. I drive for a living, so drowsy isn't an option for me. Is there a non-drowsy alternative? #tone: warm #lvl: 4 #ladder: ask_non_drowsy #speak #vocab: non-drowsy]
  -> swapped

= swapped
~ rel_pharm += 1
Pharmacist: Good thinking. These are non-drowsy. Same dose: three times a day, after food.
You described the problem, how long, and the detail that mattered: you drive. #pattern: request #framework: symptom_since_detail
-> DONE

=== ph2_reading_back ===
Pharmacist: Any questions before you go?
-> dose_check

= dose_check
Read the dose back to check. How often do you take it? #recall: dose
* [Twice a day]
  Not quite. Check your notes. #explain: check_notes
  -> dose_check
* [Once at night]
  That was the drowsy kind. Check your notes. #explain: check_notes
  -> dose_check
+ [Three times a day #correct]
  Right: three times a day.
  -> read_back

= read_back
* {band <= 2} [So, one tablet, three times a day, after food? #tone: warm #lvl: 1 #ladder: read_back_dose #speak]
* {band <= 3} [Just to check: one tablet three times a day, after meals, right? #tone: warm #lvl: 2 #ladder: read_back_dose #speak]
* {band >= 3} [Let me just check I've got it: one tablet three times a day, after meals, and they're the non-drowsy ones. #tone: warm #lvl: 3 #ladder: read_back_dose #speak]
* {band == 4} [Just so I've got it right: one tablet three times a day after meals, and if it's no better in a week, I should see a doctor? #tone: warm #lvl: 4 #ladder: read_back_dose #speak]
-
Pharmacist: Exactly. And if it's not better in a week, see a doctor.
Ask her to write it down. Build it word by word. #game: sentence_builder:pharmacy_write_front
Pharmacist: Sure, I'll write it on the box. Get well soon!
You read the instructions back in your own words, so nothing was missed. #pattern: clarification #framework: summarise_and_check
-> DONE
