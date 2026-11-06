// Hanashishou 話匠 — Office / Working with colleagues / The handover
// Cover for a colleague on leave: confirm the one priority, find out who to ask, then handle a client without promising what you don't know.

VAR band = 2
VAR rel_farah = 0

=== hn1_the_list ===
It's Farah's last day before two weeks of leave. You're covering her clients. She hands you a long, messy list. #vocab: cover
Farah: OK, the main thing: the Tan & Co invoice must go out by Thursday. Everything else can wait until I'm back. #note: invoice_due=Thursday
* {band <= 2} [OK. The invoice first. By Thursday. #tone: neutral #lvl: 1 #ladder: confirm_priority #speak]
* {band <= 3} [OK, so the invoice is the most important. It must go out by Thursday, right? #tone: warm #lvl: 2 #ladder: confirm_priority #speak]
* {band >= 3} [Got it, so the Tan & Co invoice is the priority, and it needs to go out by Thursday. Is that right? #tone: warm #lvl: 3 #ladder: confirm_priority #speak #vocab: priority]
* {band == 4} [Just so I've got it right: the Tan & Co invoice takes priority and has to go out by Thursday, and the rest can wait until you're back? #tone: warm #lvl: 4 #ladder: confirm_priority #speak #vocab: priority]
* [Fine. Anything else? #tone: blunt #lvl: 1]
  ~ rel_farah -= 1
  Farah: Um... yes. I'd feel better if you said the date back to me. #explain: handover_questions
-
-> backup_loop

= backup_loop
{stopping:
- Farah: Any questions before I go? I'll be offline, so ask now. #loop: backup #stretch #explain: handover_questions
- Farah: Really, anything? Two weeks is a long time. #loop: backup #stretch
}
* [No, it's fine. #tone: neutral #lvl: 1]
  Farah: Are you sure? What if the client calls with a question that isn't on the list?
  -> backup_loop
* [I'll just call you. #tone: neutral #lvl: 1]
  Farah: I'll be hiking in Sabah, with no signal! Who else could you ask?
  -> backup_loop
+ {band == 1} [Who can I ask if there is a problem? #tone: warm #lvl: 1 #ladder: ask_backup #speak]
  -> answered
+ {band <= 2} [If there's a problem with the invoice, who can I ask? #tone: warm #lvl: 2 #ladder: ask_backup #speak]
  -> answered
+ {band >= 2} [If any problems come up with the invoice, who should I go to while you're away? #tone: warm #lvl: 3 #ladder: ask_backup #speak #vocab: come up]
  -> answered
+ {band >= 3} [Who would be the best person to go to if anything should come up with the invoice while you're away? #tone: warm #lvl: 4 #ladder: ask_backup #speak #vocab: come up]
  -> answered

= answered
~ rel_farah += 1
Farah: Good question. Ask Daniel in Finance. He knows the Tan & Co account. #note: backup=Daniel in Finance
You checked the one priority and found out who to ask. Now Farah can go on leave without worrying. #pattern: clarification #framework: summarise_and_check
-> DONE

=== hn2_the_call ===
Thursday morning. The phone rings. It's Ms Wong from Tan & Co.
Ms Wong: Hi! Farah said the invoice would come today. Can you add a 10% discount? She promised us. #explain: dont_promise_unknown
-> backup_check

= backup_check
There's no discount in Farah's notes. Who should you check with? #recall: backup
* [Mr Lim, your manager]
  Farah said someone else. Check your notes. #explain: check_notes
  -> backup_check
* [Priya in Sales]
  Not Priya. Check your notes. #explain: check_notes
  -> backup_check
+ [Daniel in Finance #correct]
  -> promise

= promise
* {band <= 2} [I don't know about this. I will ask Daniel and call you back. #tone: warm #lvl: 1 #ladder: promise_callback #speak]
* {band <= 3} [I'm not sure about the discount. I'll check with Daniel and call you back today. #tone: warm #lvl: 2 #ladder: promise_callback #speak]
* {band >= 3} [I'm afraid I don't have any notes on a discount. Let me check with Daniel in Finance, and I'll get back to you by 3 pm. #tone: warm #lvl: 3 #ladder: promise_callback #speak #vocab: get back to]
* {band == 4} [Thanks for flagging that. The discount isn't in Farah's notes, so let me check with Daniel in Finance and get back to you by 3 pm, before the invoice goes out. #tone: warm #lvl: 4 #ladder: promise_callback #speak #vocab: get back to]
* [No. Farah didn't tell me. #tone: blunt #lvl: 1]
  Ms Wong: Oh. Well, that's not very helpful. #explain: dont_promise_unknown
-
Ms Wong: OK, please call me back before 3. Thank you.
Send Daniel a quick message. Build it word by word. #game: sentence_builder:handover_daniel_front
You didn't promise what you didn't know. You said who you'd check with and when you'd call back. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE
