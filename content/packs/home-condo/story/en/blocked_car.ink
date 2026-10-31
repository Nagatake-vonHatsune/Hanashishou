// Hanashishou 話匠 — Home and Condo / The blocked car
// You double-parked for "five minutes" and blocked a neighbour. Apologise properly, fix it fast, and repair the relationship.

VAR band = 2
VAR rel_hassan = 0

=== bc1_the_horn ===
You double-parked behind a neighbour's car to carry some heavy boxes up. Twenty minutes later, someone is pressing a car horn again and again. It's Mr Hassan from next door. He's late for work. #vocab: double-park
Mr Hassan: Is this your car? I've been waiting fifteen minutes! #explain: apology_brief
* {band <= 2} [Sorry! Yes, it's my car. I will move it now. #tone: warm #lvl: 1 #ladder: apologise_block #speak]
* {band <= 3} [I'm so sorry, Mr Hassan! That's my car. I'll move it right now. #tone: warm #lvl: 2 #ladder: apologise_block #speak]
* {band >= 3} [I'm really sorry, Mr Hassan, that's mine. I was carrying boxes up and lost track of time. I'll move it right away. #tone: warm #lvl: 3 #ladder: apologise_block #speak #vocab: lose track of time]
* {band == 4} [I'm so sorry, Mr Hassan; that's entirely my fault. I was hauling boxes upstairs and completely lost track of time. Let me move it this second. #tone: warm #lvl: 4 #ladder: apologise_block #speak #vocab: lose track of time]
* [Relax, it's only five minutes. #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Mr Hassan: Five?! Fifteen! #explain: apology_brief
-
-> angry_loop

= angry_loop
{stopping:
- Mr Hassan: I have a meeting at nine! #loop: angry #stretch #explain: apology_brief
- Mr Hassan: This always happens in this building... #loop: angry #stretch
}
* [It wasn't that long. #tone: neutral #lvl: 1]
  Arguing about the minutes makes it worse. Acknowledge the problem. #explain: apology_brief
  -> angry_loop
* [Everybody does it. #tone: neutral #lvl: 1]
  That may be true, but it's not an apology. #explain: apology_brief
  -> angry_loop
+ {band == 1} [You are right. I'm sorry you are late. I'm moving now. #tone: warm #lvl: 1 #ladder: own_it #speak]
  -> moved
+ {band <= 2} [You're right, and I'm sorry you're late because of me. Moving it now. #tone: warm #lvl: 2 #ladder: own_it #speak]
  -> moved
+ {band >= 2} [You're completely right, and I'm sorry I've made you late. It won't happen again. I'm moving it now. #tone: warm #lvl: 3 #ladder: own_it #speak]
  -> moved
+ {band >= 3} [You're absolutely right, and I'm sorry I've made you late for your meeting. It won't happen again; I'm moving it now. #tone: warm #lvl: 4 #ladder: own_it #speak]
  -> moved

= moved
~ rel_hassan += 1
You move the car. Mr Hassan drives out quickly. His meeting is at nine. #note: meeting=nine
You said sorry, agreed he was right, and acted at once. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE

=== bc2_the_evening ===
That evening, you see Mr Hassan at the lift. You have a box of kuih from your mother.
-> meeting_check

= meeting_check
Ask if he made his meeting. What time was it? #recall: meeting
* [Ten]
  Not quite. Check your notes. #explain: check_notes
  -> meeting_check
* [Eight]
  Earlier than that? Check your notes. #explain: check_notes
  -> meeting_check
+ [Nine #correct]
  -> make_up

= make_up
* {band <= 2} [Hi, Mr Hassan. Sorry about this morning. Did you get to your nine o'clock meeting? These are for you. #tone: warm #lvl: 1 #ladder: make_amends #speak]
* {band <= 3} [Hi, Mr Hassan. Sorry again about this morning. Did you make your nine o'clock? I brought you some kuih. #tone: warm #lvl: 2 #ladder: make_amends #speak]
* {band >= 3} [Mr Hassan, I'm sorry again about this morning. I hope you made your nine o'clock. Here, some kuih to say sorry. #tone: warm #lvl: 3 #ladder: make_amends #speak]
* {band == 4} [Mr Hassan, I wanted to apologise again for this morning. I hope you made your nine o'clock; please, have some of these kuih as a peace offering. #tone: warm #lvl: 4 #ladder: make_amends #speak #vocab: peace offering]
-
Mr Hassan: Ah, I made it, just. Thank you, that's kind. No hard feelings.
Thank him for being understanding. Build it word by word. #game: sentence_builder:hassan_thanks_front
You apologised again, asked about his day, and thanked him for being kind. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
