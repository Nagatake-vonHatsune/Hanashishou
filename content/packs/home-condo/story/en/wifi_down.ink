// Hanashishou 話匠 — Home and Condo / Living in a condo / The internet is down (Core)
// Report a fault to internet support with the details they need, say what you already tried, then book a technician with one condition.

VAR band = 2
VAR rel_support = 0

=== wd1_the_problem ===
You work from home, and since 8 this morning there's been no internet. The light on the router is blinking red. You call MyNet support. #vocab: router
Support: Good afternoon, MyNet support. How can I help?
* {band <= 2} [Hi. My internet is not working. Since this morning. #tone: neutral #lvl: 1 #ladder: report_fault #speak]
* {band <= 3} [Hi, my home internet isn't working. It stopped this morning. #tone: warm #lvl: 2 #ladder: report_fault #speak]
* {band >= 3} [Hi, my home internet has been down since this morning, and the light on the router is blinking red. #tone: warm #lvl: 3 #ladder: report_fault #speak #vocab: router]
* {band == 4} [Hi, our home internet's been down since about 8 this morning; the router's showing a red light that keeps blinking. #tone: warm #lvl: 4 #ladder: report_fault #speak #vocab: blink]
* [Internet broken. Fix it. #tone: blunt #lvl: 1]
  ~ rel_support -= 1
  Support: I'll try, but I need some details first. #explain: describe_tech_problem
-
-> restart_loop

= restart_loop
{stopping:
- Support: I'm sorry about that. Have you tried restarting the router? #loop: restart #stretch #explain: say_what_you_tried
- Support: So, did restarting it help at all? #loop: restart #stretch
}
* [Yes. #tone: neutral #lvl: 1]
  Support: OK... and what happened after you restarted it?
  -> restart_loop
* [Of course I did! #tone: blunt #lvl: 1]
  ~ rel_support -= 1
  Support: Sorry, I have to ask everyone. What happened after the restart?
  -> restart_loop
+ {band == 1} [Yes. I turned it off and on. The light is still red. #tone: warm #lvl: 1 #ladder: already_tried #speak]
  -> found
+ {band <= 2} [Yes, I turned it off and on two times. The light is still red. #tone: warm #lvl: 2 #ladder: already_tried #speak]
  -> found
+ {band >= 2} [Yes, I've already unplugged it for a minute and restarted it twice, but the light stays red. #tone: warm #lvl: 3 #ladder: already_tried #speak]
  -> found
+ {band >= 3} [I have, yes: I unplugged it for a full minute and restarted it twice, but the light's still blinking red. #tone: warm #lvl: 4 #ladder: already_tried #speak #vocab: blink]
  -> found

= found
~ rel_support += 1
Support: Thank you, that really helps. It looks like a problem with the line outside. A technician can come tomorrow, between 2 and 4 pm. #note: slot=tomorrow, between 2 and 4 pm #vocab: technician
You said what was wrong, since when, and the detail they needed. #pattern: description #framework: symptom_since_detail
-> DONE

=== wd2_the_booking ===
Support: Shall I book that for you?
-> slot_check

= slot_check
When can the technician come? #recall: slot
* [Today, between 2 and 4 pm]
  Not today. Check your notes. #explain: check_notes
  -> slot_check
* [Tomorrow, between 4 and 6 pm]
  The time is earlier. Check your notes. #explain: check_notes
  -> slot_check
+ [Tomorrow, between 2 and 4 pm #correct]
  -> confirm

= confirm
* {band <= 2} [Yes, 2 to 4 is OK. Please call me first. #tone: warm #lvl: 1 #ladder: confirm_slot #speak]
* {band <= 3} [Yes, tomorrow from 2 to 4 is fine. Can he call me before he comes? #tone: warm #lvl: 2 #ladder: confirm_slot #speak]
* {band >= 3} [Yes, tomorrow between 2 and 4 works. Could the technician call me about 30 minutes before? #tone: warm #lvl: 3 #ladder: confirm_slot #speak #vocab: technician]
* {band == 4} [Please do; tomorrow between 2 and 4 suits me. Would it be possible for the technician to give me a call half an hour beforehand? #tone: warm #lvl: 4 #ladder: confirm_slot #speak #vocab: beforehand]
* [Fine. Don't be late. #tone: blunt #lvl: 1]
  Support: We'll do our best...
-
Support: Done. I've added a note: call 30 minutes before. Anything else?
Tell your family. Put the message in order. #game: phrase_fit:wifi_family_message
Before you hang up, check some words from the call. #game: vocab_quiz:wifi_words
You agreed to the time and added one clear condition. #pattern: negotiation #framework: yes_with_condition
-> DONE
