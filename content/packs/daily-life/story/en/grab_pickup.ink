// Hanashishou 話匠 — Daily Life / Getting around / Grab pickup
// A Grab pickup that goes slightly wrong: the driver is at a different gate.
// Tag reference: docs/AUTHORING.md
//
// Choice visibility by band (keeps options around the student's level):
//   normal exchange:  L1 {band <= 2}  L2 {band <= 3}  L3 {band >= 3}  L4 {band == 4}
//   stretch exchange: L1 {band == 1}  L2 {band <= 2}  L3 {band >= 2}  L4 {band >= 3}

VAR band = 2
VAR rel_driver = 0

=== s1_where_are_you ===
Your phone buzzes. Your Grab driver has arrived. Before you open the chat, make a guess. #predict: first_question #vocab: arrive #vocab: guess
* [Where you are right now. #correct]
* [How you will pay.]
* [Which road to take.]
-
Driver: Hello, I'm at Gate B already. You where? #note: pickup=Gate B #explain: msian_you_where #vocab: entrance
Driver: Silver Myvi, plate VBK 2391. #note: car=Silver Myvi #note: plate=VBK 2391 #vocab: plate number
You look up. The sign above you says Gate A. #explain: two_entrances #vocab: look up #vocab: sign
* {band <= 2} [I'm at Gate A. #tone: neutral #lvl: 1 #ladder: tell_location #speak]
  Driver: Gate A ah? OK, wait.
* {band <= 3} [Sorry, I'm at Gate A, not Gate B. #tone: warm #lvl: 2 #ladder: tell_location #speak]
  ~ rel_driver += 1
  Driver: Oh, Gate A ah? No problem, wait ah.
* {band >= 3} [Ah, I think I'm at the other entrance, Gate A, next to the bank. #tone: warm #lvl: 3 #ladder: tell_location #speak]
  ~ rel_driver += 1
  Driver: Oh, next to the bank. OK, I know where. Wait ah.
* {band == 4} [Sorry, looks like we're at different entrances. I'm at Gate A, just by the bank. #tone: warm #lvl: 4 #ladder: tell_location #speak]
  ~ rel_driver += 1
  Driver: Ahh, different entrance. OK, OK, I know the bank. Wait ah.
* [Gate A. Come here. #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  Driver: OK.
-
The driver goes quiet for a moment. You told them where you are, clearly and quickly. #vocab: quiet #pattern: clarification #framework: location_landmark_time
-> DONE

=== s2_meeting_point ===
A new message arrives.
Driver: Sorry boss, Gate A is one-way. I cannot stop there, the guard will chase me. #explain: msian_boss #vocab: one-way #vocab: guard
-> meeting_loop

= meeting_loop
{stopping:
- Driver: Can you come to Gate B or not? #loop: meeting_point #explain: msian_can_or_not #stretch
- Driver: So how? Where you want to meet? #loop: meeting_point #stretch
- Driver: Sorry ah, I still don't know where to wait. Tell me one place, can? #loop: meeting_point #stretch
}
* [Anywhere is OK. #tone: neutral #lvl: 1]
  Driver: Anywhere ah? This mall very big, boss. #explain: vague_answers
  -> meeting_loop
* [Just wait. I'm coming. #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  Driver: Wait where? Gate B big also.
  -> meeting_loop
* [I'll find you. #tone: neutral #lvl: 1]
  Driver: Hmm, got many cars here, you sure can find?
  -> meeting_loop
+ {band == 1} [I will walk to Gate B. #tone: neutral #lvl: 1 #ladder: meeting_point #speak]
  -> agreed
+ {band <= 2} [No problem, I'll walk to Gate B. Can you wait there? #tone: warm #lvl: 2 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed
+ {band >= 2} [No worries, I'll walk over to Gate B. Could you wait near the taxi stand? #tone: warm #lvl: 3 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed
+ {band >= 3} [That's fine, I'll come over to Gate B. Would you mind waiting by the taxi stand? I'll be there in about three minutes. #tone: warm #lvl: 4 #ladder: meeting_point #speak]
  ~ rel_driver += 1
  -> agreed

= agreed
Driver: OK lah, I wait at the taxi stand, Gate B. Take your time. #note: meet=taxi stand #explain: msian_lah #vocab: take your time
Send a short message to confirm. Build it word by word. #game: sentence_builder:grab_wait_front #vocab: confirm
You start walking. You turned a vague plan into one clear meeting place. #vocab: vague #vocab: clear #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== s3_which_car ===
You reach Gate B. Three silver cars are waiting by the taxi stand.
Driver: I'm here already. Silver one, you see me? #explain: msian_already
-> plate_check

= plate_check
Which plate number did the driver give you? #recall: plate
* [VKB 2391]
  You knock on the window. The man inside shakes his head. Not your car. #explain: check_plate #vocab: knock
  -> plate_check
* [VBK 2931]
  You wave at the driver. He looks confused. Wrong car. #explain: check_plate #vocab: wave #vocab: confused
  -> plate_check
+ [VBK 2391 #correct]
  You check the plate: VBK 2391. That's your car.
  -> in_the_car

= in_the_car
Driver: Sorry ah, that side cannot stop. You walked so far.
* {band <= 2} [Sorry. Thank you. #tone: neutral #lvl: 1 #ladder: apologise_thank #speak]
  Driver: OK, no problem.
* {band <= 3} [Sorry for the wait. Thank you for coming. #tone: warm #lvl: 2 #ladder: apologise_thank #speak]
  ~ rel_driver += 1
  Driver: No problem, boss.
* {band >= 3} [Sorry about the mix-up, and thanks for waiting. #tone: warm #lvl: 3 #ladder: apologise_thank #speak #vocab: mix-up]
  ~ rel_driver += 1
  Driver: Aiya, no problem. Happens every day here.
* {band == 4} [Sorry about the mix-up with the gates. I really appreciate you waiting. #tone: warm #lvl: 4 #ladder: apologise_thank #speak #vocab: appreciate]
  ~ rel_driver += 1
  Driver: Aiya, no need to thank lah. Happens every day here.
* [I'm so sorry. I'm really very sorry. Sorry for the trouble. #tone: formal #lvl: 1]
  Driver: Aiya, no need to say sorry so many times lah! #explain: apology_brief
* [You were at the wrong gate. #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  Driver: Hmm. OK.
-
After the ride, you send a thank-you in the app. This time, build it from the end. #game: sentence_builder:grab_thanks_back #vocab: ride
{rel_driver >= 2: Driver: Thank you, boss! Next time book me again, OK? Five stars ah!|{rel_driver >= 0: Driver: OK, thank you. Have a good day.|Driver: OK.}}
The ride ends well. You acknowledged the problem, apologised once, and said thank you. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
