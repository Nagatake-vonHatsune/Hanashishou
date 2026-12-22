// Hanashishou 話匠 — Social / Friends / The wedding invitation
// Say yes to part of a wedding invitation with a clear condition, then make small talk with a stranger at the dinner table.

VAR band = 2
VAR rel_aisyah = 0

=== wi1_the_rsvp ===
Your friend Aisyah is getting married on Saturday. The ceremony is at 11am, and the dinner is at 8pm. You have a work training until 5pm, so you can only come to the dinner. #note: wedding_dinner=8pm
Aisyah: So... you're coming, right? Please say yes! #explain: msian_wedding
* {band <= 2} [Yes! But I can't come at 11. I have training. I can come at night. #tone: warm #lvl: 1 #ladder: rsvp_partial #speak]
* {band <= 3} [Of course! But I have training until 5, so I can only come to the dinner. Is that OK? #tone: warm #lvl: 2 #ladder: rsvp_partial #speak]
* {band >= 3} [I wouldn't miss it! The only thing is, I've got training until 5, so I can make the dinner but not the ceremony. Is that all right? #tone: warm #lvl: 3 #ladder: rsvp_partial #speak #vocab: wouldn't miss it]
* {band == 4} [Wouldn't miss it for the world! I'm stuck in training until 5, sadly, so I'll have to skip the ceremony, but I'll definitely be there for the dinner. #tone: warm #lvl: 4 #ladder: rsvp_partial #speak #vocab: wouldn't miss it]
* [Can't. Busy. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Oh... not even the dinner? #explain: yes_with_condition_tip
-
-> sure_loop

= sure_loop
{stopping:
- Aisyah: Are you sure you can't come in the morning? Even for a bit? #loop: sure #stretch #explain: yes_with_condition_tip
- Aisyah: My mum really wants to meet you... #loop: sure #stretch
}
* [OK, I'll skip the training. #tone: neutral #lvl: 1]
  You can't skip it: it's for work. Don't promise what you can't do. #explain: dont_agree_if_you_cant
  -> sure_loop
* [Maybe... #tone: neutral #lvl: 1]
  "Maybe" means she will wait for you. Be clear and kind. #explain: yes_with_condition_tip
  -> sure_loop
+ {band == 1} [Sorry, I can't. But I will come to the dinner, and I will meet your mum! #tone: warm #lvl: 1 #ladder: hold_kindly #speak]
  -> confirmed
+ {band <= 2} [I'm really sorry, I can't. But I'll be there for the dinner, and I'd love to meet your mum then. #tone: warm #lvl: 2 #ladder: hold_kindly #speak]
  -> confirmed
+ {band >= 2} [I wish I could, honestly. But I'll come straight to the dinner, and I'll make sure to say hi to your mum. #tone: warm #lvl: 3 #ladder: hold_kindly #speak]
  -> confirmed
+ {band >= 3} [I really wish I could, but it's a work thing I can't get out of. I'll head straight to the dinner, though, and I'll make a point of finding your mum. #tone: warm #lvl: 4 #ladder: hold_kindly #speak #vocab: make a point of]
  -> confirmed

= confirmed
~ rel_aisyah += 1
Aisyah: Yay! OK, dinner it is. I'll save you a seat.
You said yes to what you could do, gave the condition, and stayed warm. #pattern: refusal #framework: yes_with_condition
-> DONE

=== wi2_the_table ===
Saturday night. The hall is full of flowers. You're seated next to a guest you don't know. The band is playing a famous pop song, and half the room is singing along.
-> dinner_check

= dinner_check
Guest: Hi! Did you just arrive? I didn't see you this morning. #recall: wedding_dinner
* [I came at 11]
  You didn't: you were at training. Check your notes. #explain: check_notes
  -> dinner_check
* [I came at 5]
  You finished training at 5; you came later. Check your notes. #explain: check_notes
  -> dinner_check
+ [I came for the 8pm dinner #correct]
  -> chat

= chat
* {band <= 2} [Yes, I came for the dinner. I'm Aisyah's friend. And you? #tone: warm #lvl: 1 #ladder: table_chat #speak]
* {band <= 3} [Yes, I could only come to the dinner. I'm a friend of Aisyah's from university. How do you know them? #tone: warm #lvl: 2 #ladder: table_chat #speak]
* {band >= 3} [Yes, I could only make the dinner, sadly. I know Aisyah from university. How about you, are you on the bride's side or the groom's? #tone: warm #lvl: 3 #ladder: table_chat #speak]
* {band == 4} [I did, sadly; work got in the way this morning. Aisyah and I go way back, to university. What about you, bride's side or groom's? #tone: warm #lvl: 4 #ladder: table_chat #speak #vocab: go way back]
-
Guest: Groom's side! I'm his cousin. This is a lovely wedding, isn't it?
Agree and add something. Build it word by word. #game: sentence_builder:wedding_lovely_front
Guest: Ha, yes! And the food is amazing.
You answered, added a detail about yourself, and asked back. #pattern: small_talk #framework: answer_detail_askback
-> DONE
