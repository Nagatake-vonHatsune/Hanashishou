// Hanashishou 話匠 — Social Life / Mira moments / Karaoke night (a cheerful singer)
// Book a karaoke room for two, then say no to singing solo, with a counter-offer.

VAR band = 2
VAR rel_singer = 0

=== ka1_the_booking ===
Friday night. Your colleague Mira, who sings at every office event, has dragged the team to a karaoke centre. You're at the counter. Guess: what will the staff ask first? #predict: karaoke_first
* [How many people, and for how long #correct]
* [Which songs you want to sing]
* [How old you are]
-
Staff: Hi, welcome! How many people, and for how long? #explain: karaoke_booking
* {band <= 2} [Two people, two hours, please. #tone: neutral #lvl: 1 #ladder: book_room #speak]
* {band <= 3} [Two people for two hours, please. Is there a small room? #tone: warm #lvl: 2 #ladder: book_room #speak]
* {band >= 3} [Hi, could we get a room for two, for two hours? A small one is fine. #tone: warm #lvl: 3 #ladder: book_room #speak]
* {band == 4} [Hi there, do you have a room free for the two of us? Two hours should do, and a small room is perfect. #tone: warm #lvl: 4 #ladder: book_room #speak #vocab: should do]
* [Room. Two. #tone: blunt #lvl: 1]
  Staff: ...Two people? OK. #explain: karaoke_booking
-
Staff: Room 7, second floor. Soft drinks are free until 9pm. #note: room=Room 7 #note: drinks=9pm
Mira: Room 7! I've already made a list of fifty songs. Fifty!
-> drinks_loop

= drinks_loop
{stopping:
- Mira: Can you ask about drinks? I need a warm one for my voice. #loop: drinks #stretch
- Mira: So... warm drinks? Pleeease? #loop: drinks #stretch
}
* [Drinks? #tone: neutral #lvl: 1]
  Staff: Drinks? They're free. Which ones? #explain: karaoke_booking
  -> drinks_loop
* [She wants a drink. #tone: neutral #lvl: 1]
  Staff: Sure, which drink? #explain: karaoke_booking
  -> drinks_loop
+ {band == 1} [Do you have hot tea, please? #tone: warm #lvl: 1 #ladder: ask_drink #speak]
  -> booked
+ {band <= 2} [Excuse me, do you have any hot drinks? Hot tea, maybe? #tone: warm #lvl: 2 #ladder: ask_drink #speak]
  -> booked
+ {band >= 2} [Sorry, one more thing: are there any hot drinks? My colleague needs something warm for her voice. #tone: warm #lvl: 3 #ladder: ask_drink #speak]
  -> booked
+ {band >= 3} [Sorry, just one more question: do the free drinks include anything hot? My colleague's saving her voice for the big songs. #tone: warm #lvl: 4 #ladder: ask_drink #speak]
  -> booked

= booked
~ rel_singer += 1
Staff: Yes, hot green tea and hot chocolate. Enjoy!
You said what you wanted, added the details, and asked one clear follow-up. #pattern: request #framework: order_item_detail
-> DONE

=== ka2_your_turn ===
You went out to get the drinks. Now, which room was it again?
-> room_check

= room_check
Which room are you in? #recall: room
* [Room 5]
  You open the door. Strangers singing a ballad stare at you. Check your notes! #explain: check_notes
  -> room_check
* [Room 9]
  That's a birthday party. Wrong room. Check your notes! #explain: check_notes
  -> room_check
+ [Room 7 #correct]
  Room 7. Mira is already halfway through her third song: this month's biggest hit, of course. Everyone knows the chorus.
  -> mic_loop

= mic_loop
{stopping:
- Mira: Your turn! Here's the mic. Sing something! #loop: mic #stretch #explain: shy_singer
- Mira: Come on, just one song! #loop: mic #stretch
- Mira: Pleeease? Nobody's listening except me! #loop: mic #stretch
}
* [No. #tone: blunt #lvl: 1]
  ~ rel_singer -= 1
  Mira: Oh... OK. #explain: shy_singer
  -> mic_loop
* [Maybe later... #tone: neutral #lvl: 1]
  Mira: Later is now! #explain: shy_singer
  -> mic_loop
+ {band == 1} [I'm shy. Can we sing together? #tone: warm #lvl: 1 #ladder: duet_offer #speak]
  -> duet
+ {band <= 2} [I'm a bit shy. Could we sing a duet? #tone: warm #lvl: 2 #ladder: duet_offer #speak]
  -> duet
+ {band >= 2} [Singing alone makes me nervous, but I'd love to do a duet with you. #tone: warm #lvl: 3 #ladder: duet_offer #speak #vocab: duet]
  -> duet
+ {band >= 3} [I'm far too nervous to go solo, but I'd happily do a duet, as long as you take the high notes! #tone: warm #lvl: 4 #ladder: duet_offer #speak #vocab: go solo]
  -> duet

= duet
~ rel_singer += 1
Mira: A duet! Yes! I know the perfect one.
Tell her you're ready. Put the words in order. #game: sentence_builder:karaoke_duet_front
{rel_singer >= 2: Mira: You were great! See? Singing together makes everything less scary.|Mira: That was fun! Next time, a solo, OK?}
You said no to singing alone, gave your reason, and offered something you could do. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
