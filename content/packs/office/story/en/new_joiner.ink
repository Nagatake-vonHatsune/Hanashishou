// Hanashishou 話匠 — Office / Working with colleagues / The new joiner
// Welcome a quiet new colleague, keep the chat going with follow-up questions, then give clear directions and invite her to lunch.

VAR band = 2
VAR rel_farah = 0

=== nj1_welcome ===
A new colleague, Farah, starts today. She sits next to you. She looks a little nervous.
Farah: Hi... I'm Farah. I'm new.
* {band <= 2} [Hi, Farah! I'm in Marketing. Welcome! #tone: warm #lvl: 1 #ladder: welcome_new #speak]
* {band <= 3} [Hi, Farah, welcome! I work in Marketing. Let me know if you need anything. #tone: warm #lvl: 2 #ladder: welcome_new #speak]
* {band >= 3} [Hi, Farah, welcome to the team! I'm in Marketing, right next to you, so just shout if you need anything. #tone: warm #lvl: 3 #ladder: welcome_new #speak]
* {band == 4} [Welcome aboard, Farah! I'm in Marketing, just next to you, so don't hesitate to ask if anything's unclear. #tone: warm #lvl: 4 #ladder: welcome_new #speak #vocab: welcome aboard]
* [Hi. #tone: blunt #lvl: 1]
  Farah: ...Hi. #explain: one_word_answers
-
Farah: Thanks. The chairperson, Ms Azula, gave the welcome talk at orientation. She's... very sharp. #explain: welcome_new_joiner
-> chat_loop

= chat_loop
{stopping:
- Farah: Yeah. #loop: chat #stretch #explain: follow_up_questions
- Farah: Mm. #loop: chat #stretch
}
* [OK. #tone: neutral #lvl: 1]
  The chat stops. Farah looks at her screen. Ask her something. #explain: follow_up_questions
  -> chat_loop
* [Me too. #tone: neutral #lvl: 1]
  Farah nods. Silence again. A question would help. #explain: follow_up_questions
  -> chat_loop
+ {band == 1} [Ha, yes! Where did you work before? #tone: warm #lvl: 1 #ladder: ask_follow_up #speak]
  -> opened
+ {band <= 2} [Ha, she is! So, where were you before you joined us? #tone: warm #lvl: 2 #ladder: ask_follow_up #speak]
  -> opened
+ {band >= 2} [She keeps everyone on their toes! So, what were you doing before you joined? #tone: warm #lvl: 3 #ladder: ask_follow_up #speak #vocab: on your toes]
  -> opened
+ {band >= 3} [She certainly keeps us on our toes! So how are you finding it so far? And where were you before this? #tone: warm #lvl: 4 #ladder: ask_follow_up #speak #vocab: on your toes]
  -> opened

= opened
~ rel_farah += 1
Farah: I was at a small agency in Penang! This is my first big company. Um... where's the printer? I need to print my forms. #remember: farah_from=Penang
You tell her: it's on Level 12, next to the lifts. #note: printer=Level 12
You welcomed her, said who you are, and asked a question to open her up. #pattern: small_talk #framework: greet_name_detail
-> DONE

=== nj2_lunch ===
An hour later, Farah turns to you again.
-> printer_check

= printer_check
Farah: Sorry, which level was the printer on again? #recall: printer
* [Level 2]
  That's reception. Check your notes. #explain: check_notes
  -> printer_check
* [Level 20]
  That's the boardroom. Check your notes. #explain: check_notes
  -> printer_check
+ [Level 12 #correct]
  -> directions

= directions
* {band <= 2} [Level 12. Take the lift, and it is on the left. #tone: warm #lvl: 1 #ladder: give_directions #speak]
* {band <= 3} [It's on Level 12. When you get out of the lift, it's on your left. #tone: warm #lvl: 2 #ladder: give_directions #speak]
* {band >= 3} [Level 12. Come out of the lift, turn left, and it's just past the pantry. You'll need your staff pass to print. #tone: warm #lvl: 3 #ladder: give_directions #speak]
* {band == 4} [It's on Level 12; turn left out of the lift and it's just past the pantry. Oh, and you'll need to tap your staff pass to release the print job. #tone: warm #lvl: 4 #ladder: give_directions #speak]
-
Farah: Got it, thank you!
Invite her to lunch with the team. Build it word by word. #game: sentence_builder:lunch_invite_front
{rel_farah >= 1: Farah: I'd love to! Thanks for being so nice today.|Farah: Oh... OK. Sure.}
You said what, where and how, then made her feel part of the team. #pattern: small_talk #framework: what_where_how
-> DONE
