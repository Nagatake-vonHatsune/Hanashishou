// Hanashishou 話匠 — Home and Condo / Living in a condo / Water from the ceiling
// Reporting a leak to condo management, declining a time slot, and checking the technician's instructions.
// Choice visibility by band: see docs/AUTHORING.md.

VAR band = 2
VAR rel_office = 0

=== h1_report ===
Water is dripping from your bathroom ceiling. You call the management office. First, make a guess. #predict: unit_first
* [Your unit number. #correct]
* [Your full name.]
* [How much water there is.]
-
Aini: Hello, management office, Aini speaking. Yes, can I help? #vocab: management office
* {band <= 2} [There is water from my ceiling. #tone: neutral #lvl: 1 #ladder: report_problem #speak #vocab: ceiling]
  Aini: Water from the ceiling? Which part of the unit?
  You tell Aini: the bathroom, since this morning.
* {band <= 3} [Hello, I'd like to report a leak. There's water coming from my bathroom ceiling. #tone: warm #lvl: 2 #ladder: report_problem #speak #vocab: leak]
  ~ rel_office += 1
  Aini: Oh dear. Since when?
  You tell Aini: since this morning.
* {band >= 3} [Hi, I'm calling to report a leak. Water's been dripping from my bathroom ceiling since this morning. #tone: warm #lvl: 3 #ladder: report_problem #speak #vocab: drip]
  ~ rel_office += 1
  Aini: Oh dear, since this morning.
* {band == 4} [Hi, I'd like to report a leak, please. Water's been dripping from my bathroom ceiling since this morning, and it seems to be getting worse. #tone: warm #lvl: 4 #ladder: report_problem #speak #vocab: worse]
  ~ rel_office += 1
  Aini: Oh dear, getting worse some more. OK, we'll check quickly.
* [Your building is leaking. Fix it. #tone: blunt #lvl: 1]
  ~ rel_office -= 1
  Aini: OK, OK, calm down. Which part is leaking? #vocab: calm down
  You tell Aini: the bathroom ceiling, since this morning.
-
Aini: Alamak. OK, which unit are you? #explain: msian_alamak
You: I'm in unit 12-3A, Block B. #speak
Aini: OK, 12-3A, Block B. The unit above you is 13-3A. I'll ask our technician to check. #note: unit=12-3A #note: upstairs=13-3A #vocab: technician
You said what the problem is, where it is, and since when. #pattern: complaint #framework: problem_place_time
-> DONE

=== h2_the_visit ===
An hour later, Aini calls you back.
Aini: Our technician can come tomorrow, between 2 and 5pm. Can or not? #explain: msian_can_or_not #vocab: slot
-> slot_loop

= slot_loop
{stopping:
- You will be at work tomorrow afternoon. #loop: slot #stretch
- Aini: So how? The technician only has that slot tomorrow. #loop: slot #stretch
- Aini: Sorry, I need to give the technician an answer. What time is OK for you? #loop: slot #stretch
}
* [Maybe. #tone: neutral #lvl: 1]
  Aini: Maybe ah? I need to confirm the slot with the technician. #explain: maybe_unclear
  -> slot_loop
* [I'm busy. #tone: blunt #lvl: 1]
  ~ rel_office -= 1
  Aini: Busy... so which day are you free? #vocab: free
  -> slot_loop
* [OK, tomorrow at 2pm. #tone: neutral #lvl: 1]
  You remember: you have a meeting tomorrow at 2pm. That won't work. #explain: dont_agree_if_you_cant
  -> slot_loop
+ {band == 1} [I'm not free then. Can someone come after 6? #tone: neutral #lvl: 1 #ladder: decline_slot #speak]
  -> saturday
+ {band <= 2} [Sorry, I'm at work then. Is it possible to come after 6pm? #tone: warm #lvl: 2 #ladder: decline_slot #speak #vocab: possible]
  ~ rel_office += 1
  -> saturday
+ {band >= 2} [I'm afraid I'll be at work then. Would it be possible to come after 6pm, or on Saturday morning? #tone: warm #lvl: 3 #ladder: decline_slot #speak #vocab: afraid]
  ~ rel_office += 1
  -> saturday
+ {band >= 3} [Unfortunately I'll be at work until 6. Would it be possible to send someone after that, or on Saturday morning if that's easier? #tone: warm #lvl: 4 #ladder: decline_slot #speak #vocab: unfortunately]
  ~ rel_office += 1
  -> saturday

= saturday
Aini: After 6 cannot, the technician finishes at 5. But Saturday morning can. Saturday, 10am, OK? #note: visit=Saturday, 10am #explain: msian_cannot
You agree: Saturday at 10am.
Practise saying no politely. Put the chunks in order. #game: phrase_fit:condo_decline
You said no politely, gave a reason, and offered another time. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== h3_saturday ===
Saturday, 9:55am. The guardhouse calls you. #vocab: guardhouse
Guard: Hello, your technician is here already. Which unit are you ah? #explain: msian_already
-> unit_check

= unit_check
Which unit number did you give the office? #recall: unit
* [13-3A]
  Guard: 13-3A? That one is the unit upstairs, not you. #explain: check_notes #vocab: upstairs
  -> unit_check
* [12-3B]
  Guard: 12-3B? Aiyo, that's your neighbour. #explain: check_notes #vocab: neighbour
  -> unit_check
+ [12-3A #correct]
  Guard: OK, 12-3A, Block B. I'll send the technician up.
  -> inspection

= inspection
Mr Raju: Morning. I checked already. The leak is from the unit upstairs, their bathroom pipe. #vocab: pipe
Mr Raju: Management will inform the owner. You must not use this bathroom for two days, OK? #note: rule=two days #vocab: owner
* {band <= 2} [OK. Two days, no bathroom. #tone: neutral #lvl: 1 #ladder: check_understanding #speak]
  Mr Raju: Yes, two days.
* {band <= 3} [So I shouldn't use this bathroom for two days, right? #tone: warm #lvl: 2 #ladder: check_understanding #speak]
  Mr Raju: Right, two days.
* {band >= 3} [Just to check: I shouldn't use this bathroom for two days, and the office will contact the owner upstairs? #tone: warm #lvl: 3 #ladder: check_understanding #speak #vocab: inform]
  Mr Raju: Correct, both.
* {band == 4} [Just so I'm clear: I should avoid using this bathroom for the next two days, and the management office will get in touch with the owner upstairs. Is that right? #tone: warm #lvl: 4 #ladder: check_understanding #speak #vocab: avoid #vocab: get in touch]
  Mr Raju: Yes, exactly right.
* [Two days? That's too long. #tone: blunt #lvl: 1]
  Mr Raju: Sorry, boss. The ceiling needs time to dry.
-
Mr Raju: After two days, I come back and check again.
Before he goes, check some words for this situation. #game: vocab_quiz:condo_words
You repeated the instructions back to check you understood. #pattern: clarification #framework: summarise_and_check
-> DONE
