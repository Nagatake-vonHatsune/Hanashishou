// Hanashishou 話匠 — Social / Special guests / Demo day
// Your friend, an inventor, runs a tiny, chaotic startup. Help at her demo-day booth: explain her invention simply, handle a tough question, and close politely.

VAR band = 2
VAR rel_inventor = 0

=== jd1_the_booth ===
A startup demo day in a big hall. Your friend, an inventor, built a delivery drone called the SkyBox. You're helping at her booth. Something is beeping. She is under the table with a screwdriver.
Inventor: Visitor incoming! Talk to them! I just need two minutes. Maybe five. Battery is forty minutes, tell them that! #note: battery=forty minutes
Visitor: Hi. What does this do?
* {band <= 2} [Hi! This is a drone. It brings small things to your home. #tone: warm #lvl: 1 #ladder: explain_gadget #speak]
* {band <= 3} [Hi! It's a small drone that delivers parcels to your balcony. #tone: warm #lvl: 2 #ladder: explain_gadget #speak]
* {band >= 3} [Hi! It's a delivery drone for small parcels. It drops them right onto your balcony, so you don't have to go down to the guardhouse. #tone: warm #lvl: 3 #ladder: explain_gadget #speak]
* {band == 4} [Hi there! In a nutshell, it's a delivery drone that drops small parcels straight onto your balcony, so no more trips down to the guardhouse. #tone: warm #lvl: 4 #ladder: explain_gadget #speak #vocab: in a nutshell]
* [Ask her. #tone: blunt #lvl: 1]
  Visitor: Ask... who? The table? #explain: explain_simply
-
-> safe_loop

= safe_loop
{stopping:
- Visitor: Interesting. But is it safe? Drones over people make me nervous. #loop: safe #stretch #explain: explain_simply
- Visitor: Hmm. I'm still not sure about safety. #loop: safe #stretch
}
* [Yes, very safe. Trust me. #tone: neutral #lvl: 1]
  "Trust me" isn't a reason. Give one fact. #explain: explain_simply
  -> safe_loop
* [I don't know. Er, help? #tone: neutral #lvl: 1]
  Inventor: Busy! You've got this! #explain: explain_simply
  -> safe_loop
+ {band == 1} [Good question. It flies only over the building. It stops if it sees a person. #tone: warm #lvl: 1 #ladder: answer_safety #speak]
  -> answered
+ {band <= 2} [Good question. It only flies over the building, and it stops if a person is below it. #tone: warm #lvl: 2 #ladder: answer_safety #speak]
  -> answered
+ {band >= 2} [That's a fair worry. It only flies along a fixed route over the building, and it stops in the air if it senses someone below. #tone: warm #lvl: 3 #ladder: answer_safety #speak]
  -> answered
+ {band >= 3} [That's a fair concern. It only follows a fixed route above the building, and if its sensors pick up anyone underneath, it hovers until they've moved. #tone: warm #lvl: 4 #ladder: answer_safety #speak #vocab: pick up]
  -> answered

= answered
~ rel_inventor += 1
Visitor: Oh, that's clever. I'm actually an investor. Can I ask a few more things?
You explained it in one line, then answered the worry with a fact. #pattern: description #framework: what_where_how
-> DONE

=== jd2_the_investor ===
Your friend pops up from under the table, covered in dust.
Inventor: Fixed it! Mostly. Oh! Hello!
-> battery_check

= battery_check
Visitor: How long does the battery last? #recall: battery
* [Four hours]
  Your friend would love that, but no. Check your notes. #explain: check_notes
  -> battery_check
* [Ten minutes]
  That would be a very short trip! Check your notes. #explain: check_notes
  -> battery_check
+ [Forty minutes #correct]
  Visitor: Forty minutes. Enough for a whole building. Nice.
  -> close

= close
Visitor: I'd like to talk more. Do you have a card?
* {band <= 2} [Yes! Here is her card. Thank you for coming! #tone: warm #lvl: 1 #ladder: close_politely #speak]
* {band <= 3} [Of course! Here's her card. Thanks so much for stopping by! #tone: warm #lvl: 2 #ladder: close_politely #speak]
* {band >= 3} [Absolutely. Here's the founder's card. She's the brains behind it, so she can tell you everything. Thanks for stopping by! #tone: warm #lvl: 3 #ladder: close_politely #speak #vocab: the brains behind]
* {band == 4} [Absolutely; here's the founder's card. She's the brains behind the whole thing, so she's the best person to follow up with. Thanks so much for stopping by. #tone: warm #lvl: 4 #ladder: close_politely #speak #vocab: the brains behind]
-
Inventor: Best. Booth helper. Ever.
Tell your friend the good news. Build it word by word. #game: sentence_builder:investor_news_front
You thanked the visitor, gave the next step, and pointed them to the right person. #pattern: thanks #framework: thank_accept_ask
-> DONE
