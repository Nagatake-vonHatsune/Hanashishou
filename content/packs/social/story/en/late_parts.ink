// Hanashishou 話匠 — Social / Special guests / The late parts
// Your friend's motors are late, and she's busy welding. Chase the supplier politely, pin down a real date, then give her the short version.

VAR band = 2
VAR rel_inventor = 0

=== lp1_the_call ===
Your friend the inventor's workshop. Two hundred tiny motors for her drones were due on Monday. It's Wednesday. She is welding something and can't stop, so she hands you the phone to call the supplier. #vocab: supplier
Inventor: Order number MT-42! Be nice, but get a date. A real date! #note: order_no=MT-42
Mr Kumar: Kumar Parts, good morning.
* {band <= 2} [Hello. Our order MT-42 is late. It was for Monday. #tone: neutral #lvl: 1 #ladder: chase_order #speak]
* {band <= 3} [Good morning. I'm calling about order MT-42. It was due on Monday, but it hasn't come yet. #tone: warm #lvl: 2 #ladder: chase_order #speak]
* {band >= 3} [Good morning. I'm calling about order MT-42. It was due on Monday, and we haven't received it yet. Could you check on it? #tone: warm #lvl: 3 #ladder: chase_order #speak]
* {band == 4} [Good morning. I'm just calling to follow up on order MT-42, which was due on Monday. We haven't received it yet, so I was hoping you could look into it. #tone: warm #lvl: 4 #ladder: chase_order #speak]
* [Where is our order? #tone: blunt #lvl: 1]
  Mr Kumar: Which order? We have many customers, ah. #explain: chase_politely
-
-> date_loop

= date_loop
{stopping:
- Mr Kumar: Ah, MT-42. Sorry, the shipment from the factory was late. Maybe next week. #loop: date #stretch #explain: firm_date
- Mr Kumar: Next week, should be. #loop: date #stretch
- Mr Kumar: Hard to say, ah. #loop: date #stretch
}
* [OK, next week then. #tone: neutral #lvl: 1]
  Inventor: (from behind her mask) "Next week" is not a date! Monday? Friday? Ask! #explain: firm_date
  -> date_loop
* [Hurry up, please. #tone: blunt #lvl: 1]
  ~ rel_inventor -= 1
  Mr Kumar: I also want to hurry, but the factory is the factory.
  -> date_loop
+ {band == 1} [Which day next week, please? #tone: warm #lvl: 1 #ladder: pin_down_date #speak]
  -> pinned
+ {band <= 2} [Can you give me a day, please? We need the motors for a demo. #tone: warm #lvl: 2 #ladder: pin_down_date #speak]
  -> pinned
+ {band >= 2} [Could you give me a specific day? We need the motors before our demo on the 20th. #tone: warm #lvl: 3 #ladder: pin_down_date #speak]
  -> pinned
+ {band >= 3} [I understand. Would you be able to give me a firm date, though? We need them in hand before our demo on the 20th. #tone: warm #lvl: 4 #ladder: pin_down_date #speak #vocab: firm]
  -> pinned

= pinned
Mr Kumar: OK, let me check... Tuesday the 17th, before noon. I'll send you the tracking number. #note: new_date=Tuesday the 17th, before noon
You asked for one specific thing, said why, and said by when. #pattern: request #framework: request_reason_deadline
-> DONE

=== lp2_the_report ===
Your friend lifts her welding mask. There's soot on her nose.
Inventor: Sooo? Tell me everything. Short version!
-> date_check

= date_check
When will the motors arrive? #recall: new_date
* [Next week, maybe]
  That's what he said first. You got a real date. Check your notes. #explain: check_notes
  -> date_check
* [Friday the 20th, before noon]
  The 20th is the demo. Check your notes. #explain: check_notes
  -> date_check
+ [Tuesday the 17th, before noon #correct]
  -> brief

= brief
~ rel_inventor += 1
* {band <= 2} [The motors come on Tuesday, the 17th. Before noon. #tone: warm #lvl: 1 #ladder: brief_inventor #speak]
* {band <= 3} [Good news: the motors will come on Tuesday the 17th, before noon. They'll send a tracking number. #tone: warm #lvl: 2 #ladder: brief_inventor #speak]
* {band >= 3} [Short version: the factory was late, but the motors will arrive on Tuesday the 17th, before noon. That's three days before the demo. #tone: warm #lvl: 3 #ladder: brief_inventor #speak]
* {band == 4} [In short: the factory held things up, but they've committed to Tuesday the 17th, before noon, which gives us three days' breathing room before the demo. #tone: warm #lvl: 4 #ladder: brief_inventor #speak #vocab: breathing room]
* [Tuesday. Done. #tone: blunt #lvl: 1]
  Inventor: Tuesday WHICH? This Tuesday? Morning? Details, details!
-
Inventor: Three days before the demo! You're the best. Coffee's on me!
Ask Mr Kumar for the tracking number. Build it word by word. #game: sentence_builder:parts_tracking_front
You gave the short version: what happened, the new date, and what it means. #pattern: description #framework: present_past_future
-> DONE
