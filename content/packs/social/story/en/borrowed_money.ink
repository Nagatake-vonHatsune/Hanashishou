// Hanashishou 話匠 — Social / Friends / The money she owes
// A friend still owes you for concert tickets. Bring it up without hurting the friendship, then settle the details.

VAR band = 2
VAR rel_aisyah = 0

=== bm1_the_reminder ===
Coffee with your friend Aisyah. Two months ago you paid for both concert tickets: RM200 for her ticket. She hasn't paid you back, and she has just bought a new phone. #note: amount=RM200
Aisyah: Look, my new phone! The camera is amazing. #explain: money_with_friends
* {band <= 2} [Wow, nice! By the way, the concert ticket money... #tone: warm #lvl: 1 #ladder: raise_money #speak]
* {band <= 3} [Wow, it's really nice! Oh, by the way, about the concert tickets... #tone: warm #lvl: 2 #ladder: raise_money #speak]
* {band >= 3} [It's gorgeous! Oh, that reminds me, I meant to ask about the concert tickets. #tone: warm #lvl: 3 #ladder: raise_money #speak #vocab: that reminds me]
* {band == 4} [That camera's incredible! Oh, speaking of money well spent, I meant to ask you about the concert tickets. #tone: warm #lvl: 4 #ladder: raise_money #speak]
* [You owe me money. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Wow. OK. Hello to you too. #explain: money_with_friends
-
-> later_loop

= later_loop
{stopping:
- Aisyah: Oh! Right, the tickets. I'll pay you later, OK? #loop: later #stretch #explain: pin_down_a_date
- Aisyah: Soon, soon. Don't worry! #loop: later #stretch
}
* [OK, no problem. #tone: neutral #lvl: 1]
  "Later" has already been two months. Ask for a date, kindly. #explain: pin_down_a_date
  -> later_loop
* [Forget it. #tone: neutral #lvl: 1]
  It's RM200. You don't really want to forget it. #explain: money_with_friends
  -> later_loop
+ {band == 1} [Thanks. Can you pay this Friday? #tone: warm #lvl: 1 #ladder: ask_date #speak]
  -> settled
+ {band <= 2} [Thanks! Could you pay me back by Friday? I need it for rent. #tone: warm #lvl: 2 #ladder: ask_date #speak]
  -> settled
+ {band >= 2} [No worries, but would Friday work? It's just that my rent is due next week. #tone: warm #lvl: 3 #ladder: ask_date #speak]
  -> settled
+ {band >= 3} [No rush at all, it's just that rent's due next week. Would you be able to sort it out by Friday? #tone: warm #lvl: 4 #ladder: ask_date #speak #vocab: sort out]
  -> settled

= settled
~ rel_aisyah += 1
Aisyah: Of course! Sorry, I totally forgot. Friday, promise.
You praised the phone, reminded her gently, and asked for one clear date. #pattern: request #framework: acknowledge_remind_ask
-> DONE

=== bm2_the_transfer ===
Friday morning. Aisyah messages you.
Aisyah: Paying you now! Sorry again. How much was it?
-> amount_check

= amount_check
How much does she owe you? #recall: amount
* [RM100]
  That's only half. Check your notes. #explain: check_notes
  -> amount_check
* [RM400]
  That's both tickets. She only owes you for hers. Check your notes. #explain: check_notes
  -> amount_check
+ [RM200 #correct]
  RM200: one ticket.
  -> how

= how
Aisyah: And how do I send it? #explain: msian_duitnow
Tell her how to pay you. Build it word by word. #game: sentence_builder:duitnow_front
Aisyah: Done! Sent. Thanks for being patient.
* {band <= 2} [Got it, thank you! See you next week. #tone: warm #lvl: 1 #ladder: thank_friend #speak]
* {band <= 3} [Got it, thanks Aisyah! That really helps with my rent. #tone: warm #lvl: 2 #ladder: thank_friend #speak]
* {band >= 3} [Got it, thanks! Honestly, that's a big help this month. Next coffee's on me. #tone: warm #lvl: 3 #ladder: thank_friend #speak]
* {band == 4} [All received, thanks! That's taken a weight off my mind this month. Next round of coffee's on me. #tone: warm #lvl: 4 #ladder: thank_friend #speak]
-
Aisyah: Deal!
You confirmed the amount, said how to pay, and kept it friendly. #pattern: thanks #framework: thank_specific_impact
-> DONE
