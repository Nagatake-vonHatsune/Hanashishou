// Hanashishou 話匠 — Office / Meetings / Someone's in my room (Starter)
// Your meeting room is still busy: say you booked it, agree to a few more minutes with one condition, then accept thanks.

VAR band = 2
VAR rel_daniel = 0

=== mr1_the_room ===
You booked Meeting Room 3 from 2 pm for a client call. It's 2:05. Daniel and two colleagues are still inside. You knock.
Daniel: Oh, hi! Do you need the room?
* {band <= 2} [Yes, sorry. I booked it for 2 pm. #tone: warm #lvl: 1 #ladder: say_booked #speak]
* {band <= 3} [Sorry, I booked this room for 2 pm. Are you nearly done? #tone: warm #lvl: 2 #ladder: say_booked #speak #vocab: nearly]
* {band >= 3} [Sorry to interrupt. I've got this room booked from 2. Are you nearly done? #tone: warm #lvl: 3 #ladder: say_booked #speak #vocab: interrupt]
* {band == 4} [Sorry to interrupt, but I think I've got the room booked from 2. Would you be finishing up soon? #tone: warm #lvl: 4 #ladder: say_booked #speak #vocab: interrupt]
* [My room. Out, please. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Whoa... OK. #explain: ask_for_your_room
-
-> minutes_loop

= minutes_loop
{stopping:
- Daniel: So sorry! Can we have five more minutes? We're almost finished. #loop: five_more #stretch #note: extra=five more minutes #explain: yes_with_a_time
- Daniel: Is five minutes OK? #loop: five_more #stretch
}
* [No. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Not even five minutes? We're really almost done...
  -> minutes_loop
* [Hmm... #tone: neutral #lvl: 1]
  Daniel: Is that a yes?
  -> minutes_loop
+ {band == 1} [OK. Five minutes. My call is at 2:15. #tone: warm #lvl: 1 #ladder: agree_time #speak]
  -> deal
+ {band <= 2} [OK, five minutes is fine. My call starts at 2:15. #tone: warm #lvl: 2 #ladder: agree_time #speak]
  -> deal
+ {band >= 2} [Sure, five minutes is fine. My client calls at 2:15, so I need to set up before then. #tone: warm #lvl: 3 #ladder: agree_time #speak #vocab: set up]
  -> deal
+ {band >= 3} [No problem, take five. My client's calling in at 2:15, though, so I'll need a few minutes to set up. #tone: warm #lvl: 4 #ladder: agree_time #speak #vocab: set up]
  -> deal

= deal
~ rel_daniel += 1
Daniel: Deal. Thanks!
You said yes, and gave one clear condition: the time you need the room. #pattern: negotiation #framework: yes_with_condition
-> DONE

=== mr2_the_thanks ===
At 2:10, Daniel's team leaves. You have five minutes to get ready.
-> extra_check

= extra_check
How many more minutes did Daniel ask for? #recall: extra
* [Two minutes]
  It was more. Check your notes. #explain: check_notes
  -> extra_check
* [Ten minutes]
  It was less. Check your notes. #explain: check_notes
  -> extra_check
+ [Five minutes #correct]
  -> thanks

= thanks
Daniel comes back for his water bottle.
Daniel: Sorry about that! Thanks for waiting.
* {band <= 2} [No problem. Thank you for leaving. #tone: warm #lvl: 1 #ladder: accept_thanks #speak]
* {band <= 3} [No problem! Thanks for finishing so fast. #tone: warm #lvl: 2 #ladder: accept_thanks #speak]
* {band >= 3} [No worries at all. It was nice of you to wrap up so quickly. #tone: warm #lvl: 3 #ladder: accept_thanks #speak #vocab: wrap up]
* {band == 4} [Not at all. It was kind of you to wrap up so quickly; it gave me time to set up. #tone: warm #lvl: 4 #ladder: accept_thanks #speak #vocab: wrap up]
* [Next time, be on time. #tone: blunt #lvl: 1]
  Daniel: Ouch. OK, fair enough.
-
Daniel: Good luck with your call!
Before the call, check some words for meetings. #game: vocab_quiz:meeting_room_words
You accepted his thanks warmly and kept a good relationship with a colleague. #pattern: thanks #framework: thank_specific_impact
-> DONE
