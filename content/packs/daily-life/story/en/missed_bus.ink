// Hanashishou 話匠 — Daily Life / Travel / The missed bus
// You missed the express bus. Explain briefly, ask to change rather than argue about a refund, then check the details.

VAR band = 2
VAR rel_clerk = 0

=== mb1_the_counter ===
The bus terminal. Your 10am express bus to Penang left five minutes ago. The traffic was terrible.
Ticket counter: Next, please.
* {band <= 2} [Hi. I missed my bus. The 10 o'clock to Penang. #tone: neutral #lvl: 1 #ladder: explain_missed #speak]
* {band <= 3} [Hi, I'm sorry, I missed the 10am bus to Penang. The traffic was really bad. #tone: warm #lvl: 2 #ladder: explain_missed #speak]
* {band >= 3} [Hi, I'm afraid I've just missed the 10am to Penang; I got stuck in traffic. What are my options? #tone: warm #lvl: 3 #ladder: explain_missed #speak #vocab: stuck in traffic]
* {band == 4} [Hi, I'm afraid I've just missed the 10am to Penang; the traffic was a nightmare. Is there anything you can do? #tone: warm #lvl: 4 #ladder: explain_missed #speak #vocab: stuck in traffic]
* [Your bus left without me! #tone: blunt #lvl: 1]
  ~ rel_clerk -= 1
  Ticket counter: Buses leave on time. #explain: change_not_refund
-
-> refund_loop

= refund_loop
{stopping:
- Ticket counter: Sorry, no refunds for missed buses. Policy. #loop: refund #stretch #explain: change_not_refund
- Ticket counter: Like I said, no refund. #loop: refund #stretch
}
* [But I want my money back! #tone: neutral #lvl: 1]
  Ticket counter: I understand, but I can't. It's the rule. #explain: change_not_refund
  -> refund_loop
* [OK... then what do I do? #tone: neutral #lvl: 1]
  She is waiting for you to ask for something she can do. #explain: change_not_refund
  -> refund_loop
+ {band == 1} [OK, I understand. Can I take the next bus? #tone: warm #lvl: 1 #ladder: ask_change #speak]
  -> changed
+ {band <= 2} [I understand. Could I change my ticket to the next bus instead? #tone: warm #lvl: 2 #ladder: ask_change #speak]
  -> changed
+ {band >= 2} [That's fair. In that case, could I move my ticket to the next bus? I'm happy to pay a small fee. #tone: warm #lvl: 3 #ladder: ask_change #speak]
  -> changed
+ {band >= 3} [Fair enough, I wouldn't expect one. Would it be possible to transfer my ticket to the next departure instead, even with a fee? #tone: warm #lvl: 4 #ladder: ask_change #speak #vocab: departure]
  -> changed

= changed
~ rel_clerk += 1
Ticket counter: OK. The next one is at 11.30. Change fee is 10 ringgit. #note: next=11.30
You explained in one line, didn't fight the rule, and asked for what she could do. #pattern: request #framework: soften_effect_request
-> DONE

=== mb2_the_platform ===
You pay the 10 ringgit. The man next to you in the queue is reading a business magazine. On the cover is a startup founder called Jinx, holding a robot arm.
-> time_check

= time_check
Ticket counter: Here's your new ticket. What time is your bus, so you're not late again? #recall: next
* [11 o'clock]
  Too early, but better than late. Check your notes. #explain: check_notes
  -> time_check
* [12.30]
  You'd miss it again! Check your notes. #explain: check_notes
  -> time_check
+ [11.30 #correct]
  Ticket counter: 11.30. Good.
  -> platform

= platform
Ask where the bus leaves from. Build it word by word. #game: sentence_builder:platform_front
Ticket counter: Platform 7. Boarding starts 15 minutes before.
* {band <= 2} [Platform 7. Thank you very much! #tone: warm #lvl: 1 #ladder: thank_clerk #speak]
* {band <= 3} [Platform 7, 15 minutes before. Thank you for your help! #tone: warm #lvl: 2 #ladder: thank_clerk #speak]
* {band >= 3} [Platform 7, boarding at quarter past eleven. Thanks so much for sorting that out. #tone: warm #lvl: 3 #ladder: thank_clerk #speak]
* {band == 4} [Platform 7, boarding from quarter past. Thanks for being so understanding; you've saved my trip. #tone: warm #lvl: 4 #ladder: thank_clerk #speak]
-
Ticket counter: No problem. Have a good trip!
You excused yourself, asked one clear question, and thanked her. #pattern: thanks #framework: excuse_ask_thank
-> DONE
