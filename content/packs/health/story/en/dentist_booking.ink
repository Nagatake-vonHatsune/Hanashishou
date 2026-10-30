// Hanashishou 話匠 — Health / Seeing a doctor / Booking the dentist
// Booking a dental check-up by phone, spelling your name, then rescheduling.

VAR band = 2

=== d1_the_call ===
One of your teeth has felt sensitive for a week. You call a dental clinic to book a check-up. Guess: what will they ask first? #predict: dental_first
* [What you need, then your name. #correct]
* [Your bank details.]
* [Your home address.]
-
Dental receptionist: Good morning, Smile Dental. How can I help?
* {band <= 2} [I want to see the dentist. #tone: neutral #lvl: 1 #ladder: book_appt #speak]
* {band <= 3} [Hello, I'd like to make an appointment with the dentist, please. #tone: warm #lvl: 2 #ladder: book_appt #speak #vocab: appointment]
* {band >= 3} [Hi, I'd like to book a check-up and a cleaning, please. #tone: warm #lvl: 3 #ladder: book_appt #speak #vocab: check-up]
* {band == 4} [Hi, I'd like to book a check-up and a scale and polish, please. One of my teeth has been a bit sensitive. #tone: warm #lvl: 4 #ladder: book_appt #speak #vocab: check-up]
* [Dentist. Today. #tone: blunt #lvl: 1]
  Dental receptionist: Today is full, but I can book you another day.
-
Dental receptionist: Sure. Can I have your name, please?
In this scene, your family name is Tanaka. You say it once.
-> spell_loop

= spell_loop
{stopping:
- Dental receptionist: Sorry, Tanaka with... T-A? Could you spell it for me? #loop: spell #explain: spelling_letters #vocab: spell
- Dental receptionist: Sorry, the line's not clear. Was that D or T? #loop: spell
- Dental receptionist: One more time, letter by letter? #loop: spell
}
* [Tanaka. #tone: neutral]
  Dental receptionist: Sorry, I still didn't get the spelling.
  -> spell_loop
* [TA-NA-KA! #tone: blunt]
  Dental receptionist: ...Sorry?
  -> spell_loop
+ [Sure: T-A-N-A-K-A. T for Tango, K for Kilo. #tone: warm]
  -> booked
+ [It's T, A, N, A, K, A. #tone: neutral]
  -> booked

= booked
Dental receptionist: Thank you. Tuesday the 4th, 11am, OK? Please come 10 minutes early. #note: appt=Tuesday the 4th, 11am #note: early=10 minutes
Practise the booking request. Build it word by word. #game: sentence_builder:dental_book_front
You said what you need, spelled your name clearly, and got a time. #pattern: clarification #framework: spell_it_out
-> DONE

=== d2_reschedule ===
Monday. Your manager has moved an important meeting to Tuesday morning. You call Smile Dental back.
Dental receptionist: Smile Dental, good afternoon. How can I help?
* [Hi, it's Tanaka. I have an appointment, but I need to change it. #tone: neutral]
* [Hello, I'd like to change my appointment, please. #tone: warm]
-
-> appt_check

= appt_check
Dental receptionist: Sure. When is your current appointment? #recall: appt
* [Thursday the 4th, 11am]
  Dental receptionist: Hmm, I don't see that. The 4th is a Tuesday. #explain: check_notes
  -> appt_check
* [Tuesday the 14th, 11am]
  Dental receptionist: The 14th? I can't find it... #explain: check_notes
  -> appt_check
+ [Tuesday the 4th, 11am #correct]
  Dental receptionist: Yes, I see it.
  -> change

= change
* {band <= 2} [I can't come on Tuesday. Can I change? #tone: neutral #lvl: 1 #ladder: reschedule #speak]
* {band <= 3} [Sorry, I can't come on Tuesday. Can I change my appointment? #tone: warm #lvl: 2 #ladder: reschedule #speak]
* {band >= 3} [I'm sorry, something's come up on Tuesday. Would it be possible to move my appointment to later in the week? #tone: warm #lvl: 3 #ladder: reschedule #speak]
* {band == 4} [I'm afraid something's come up on Tuesday. Could we move my appointment to Thursday or Friday, ideally in the morning? #tone: warm #lvl: 4 #ladder: reschedule #speak]
-
Dental receptionist: No problem. Thursday at 9:30am, OK? Remember to come 10 minutes early. #note: new_appt=Thursday at 9:30am #vocab: reschedule
You gave a reason, asked for a change, and agreed a new time. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
