// Hanashishou 話匠 — Home and Condo / The barking dog
// A neighbour's dog barks all day. Raise it gently, listen to her side, and agree on something that works for both.

VAR band = 2
VAR rel_lee = 0

=== bd1_the_knock ===
You work from home. Every day, from 9 to 6, the dog next door barks. You knock on Mrs Lee's door on Saturday morning. #vocab: bark
Mrs Lee: Oh, hello! Is everything all right?
* {band <= 2} [Hello, Mrs Lee. Sorry to bother you. Your dog barks a lot in the day. #tone: warm #lvl: 1 #ladder: raise_dog #speak]
* {band <= 3} [Hi, Mrs Lee. Sorry to bother you. I work from home, and your dog barks quite a lot during the day. #tone: warm #lvl: 2 #ladder: raise_dog #speak]
* {band >= 3} [Hi, Mrs Lee, sorry to bother you on a Saturday. I work from home, and I've noticed your dog barks a lot while you're out. #tone: warm #lvl: 3 #ladder: raise_dog #speak]
* {band == 4} [Morning, Mrs Lee; sorry to bother you on a weekend. I work from home, and I'm not sure you're aware, but your dog seems to bark quite a lot while you're out. #tone: warm #lvl: 4 #ladder: raise_dog #speak #vocab: aware]
* [Your dog is so annoying. #tone: blunt #lvl: 1]
  ~ rel_lee -= 1
  Mrs Lee: Excuse me? #explain: complain_softly
-
Mrs Lee: Oh no. Really? I'm at work from 8 till 6. Since my husband started his new job, Mochi is alone all day. #note: alone=from 8 till 6 #explain: complain_softly
-> side_loop

= side_loop
{stopping:
- Mrs Lee: I don't know what to do. I can't bring him to the office! #loop: side #stretch #explain: complain_softly
- Mrs Lee: He's just lonely, you know? #loop: side #stretch
}
* [That's your problem. #tone: neutral #lvl: 1]
  Mrs Lee looks hurt. Show you understand first. #explain: complain_softly
  -> side_loop
* [OK, forget it. #tone: neutral #lvl: 1]
  The barking will go on. You can understand her and still ask for a change. #explain: complain_softly
  -> side_loop
+ {band == 1} [I understand. He is lonely. Maybe a dog walker at lunch? #tone: warm #lvl: 1 #ladder: suggest_fix #speak]
  -> agreed
+ {band <= 2} [I understand; he's lonely. Could someone walk him at lunchtime? #tone: warm #lvl: 2 #ladder: suggest_fix #speak]
  -> agreed
+ {band >= 2} [That makes sense; he's probably just lonely. Would a dog walker at lunchtime help? I could even take him out once a week. #tone: warm #lvl: 3 #ladder: suggest_fix #speak]
  -> agreed
+ {band >= 3} [That makes complete sense; he must get lonely. What if someone took him out at lunchtime? I'd be happy to do it myself once a week, if that helps. #tone: warm #lvl: 4 #ladder: suggest_fix #speak]
  -> agreed

= agreed
~ rel_lee += 1
Mrs Lee: You'd do that? That's so kind. I'll book a dog walker for the other days.
You named the effect on you, listened, and suggested something that helps both of you. #pattern: complaint #framework: soften_effect_request
-> DONE

=== bd2_wednesday ===
Wednesday. You take Mochi for a walk at lunchtime. Mrs Lee messages you that evening.
Mrs Lee: Thank you so much! How was he? And was it quieter today?
-> alone_check

= alone_check
First, how long is Mochi alone each day? #recall: alone
* [From 9 till 5]
  Close, but not quite. Check your notes. #explain: check_notes
  -> alone_check
* [Only in the morning]
  He's alone all day. Check your notes. #explain: check_notes
  -> alone_check
+ [From 8 till 6 #correct]
  From 8 till 6: a long day for a dog. The lunchtime walk breaks it up.
  -> reply

= reply
* {band <= 2} [He was very happy! And it was quiet after the walk. Thank you. #tone: warm #lvl: 1 #ladder: report_back #speak]
* {band <= 3} [He loved it! And it was much quieter in the afternoon, so thank you for booking the walker. #tone: warm #lvl: 2 #ladder: report_back #speak]
* {band >= 3} [He had a great time! And the afternoon was so much quieter, so the walker idea's clearly working. Thanks for sorting it so quickly. #tone: warm #lvl: 3 #ladder: report_back #speak]
* {band == 4} [He had a whale of a time! The afternoon was noticeably quieter too, so I think the walker's made all the difference. Thanks for acting on it so quickly. #tone: warm #lvl: 4 #ladder: report_back #speak #vocab: make all the difference]
-
Send a friendly follow-up. Build it word by word. #game: sentence_builder:dog_next_front
Mrs Lee: Next Wednesday, then! Mochi says thank you. 🐶
You reported back, thanked her for acting quickly, and kept the door open. #pattern: thanks #framework: thank_specific_impact
-> DONE
