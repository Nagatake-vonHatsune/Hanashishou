// Hanashishou 話匠 — Office / Working with colleagues / The figures by Thursday
// Asking a busy colleague for something by a deadline, then renegotiating when it's late.
// Choice visibility by band: see docs/AUTHORING.md.

VAR band = 2
VAR rel_priya = 0

=== o1_the_request ===
You need the Q3 sales figures from Priya in Finance before Thursday's meeting. Before you message her, make a guess. #predict: office_tone
* [Polite and specific: what, why and by when. #correct]
* [Very short, so I don't waste her time.]
* [Long, with lots of apologies.]
-
Priya: Hi! Sorry, super busy today, month-end closing. What's up? #explain: month_end #vocab: month-end
* {band <= 2} [Can you send me the file? #tone: neutral #lvl: 1 #ladder: ask_file #speak]
  Priya: Which file ah? I have so many files today.
  You explain that you need the Q3 sales figures for Thursday's meeting.
* {band <= 3} [Could you send me the file when you have a moment? #tone: warm #lvl: 2 #ladder: ask_file #speak]
  ~ rel_priya += 1
  Priya: Sure. The Q3 sales figures, is it? #explain: msian_is_it
* {band >= 3} [Would you mind sending me the file before Thursday's meeting? I'd like to review it first. #tone: warm #lvl: 3 #ladder: ask_file #speak #vocab: review]
  ~ rel_priya += 1
  Priya: Sure. The Q3 sales figures, is it? #explain: msian_is_it
* {band == 4} [If it's not too much trouble, could you send the file through before Thursday? That way I can flag anything before we meet. #tone: warm #lvl: 4 #ladder: ask_file #speak #vocab: flag]
  ~ rel_priya += 1
  Priya: Sure, good idea. The Q3 sales figures, is it? #explain: msian_is_it
* [I need the file now. #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  Priya: Now? Aiyo, I'm in the middle of closing. Which file?
  You explain that you need the Q3 sales figures for Thursday's meeting.
-
Priya: OK, the Q3 sales figures. I can send them by Wednesday, 3pm. I'll revert to you. #note: file=Q3 sales figures #note: deadline=Wednesday, 3pm #explain: msian_revert #vocab: deadline
You asked clearly: what you need, why, and by when. #pattern: request #framework: request_reason_deadline
-> DONE

=== o2_not_ready ===
It's Wednesday, 4pm. No file yet. You message Priya.
Priya: So sorry ah, the figures are not confirmed yet. My boss is still checking. #vocab: figures
-> draft_loop

= draft_loop
{stopping:
- Priya: I can send you the draft first, but the numbers may change. How? #loop: draft #stretch #vocab: draft
- Priya: So you want the draft, or you want to wait for the final one? #loop: draft #stretch
- Priya: Sorry, I need to know what to send you. Draft first, can? #loop: draft #stretch #explain: msian_can_or_not
}
* [Whatever is fine. #tone: neutral #lvl: 1]
  Priya: Whatever ah? But your meeting is tomorrow, right? #explain: vague_office
  -> draft_loop
* [You said 3pm. #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  Priya: Yes, I know. I'm trying my best.
  -> draft_loop
* [I don't know. #tone: neutral #lvl: 1]
  Priya: Hmm. Then I just wait for my boss?
  -> draft_loop
+ {band == 1} [OK. Please send the draft. #tone: neutral #lvl: 1 #ladder: accept_draft #speak]
  -> agreed
+ {band <= 2} [That's fine. Can you send the draft today and the final version later? #tone: warm #lvl: 2 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed
+ {band >= 2} [No problem. Could you send the draft today, and the final figures once they're confirmed? #tone: warm #lvl: 3 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed
+ {band >= 3} [That works for me. If you could send the draft today, I'll start on it, and you can send the confirmed figures when they're ready. #tone: warm #lvl: 4 #ladder: accept_draft #speak]
  ~ rel_priya += 1
  -> agreed

= agreed
Priya: OK, sending the draft now. The final version by Thursday, 10am, before your meeting. #note: final=Thursday, 10am #vocab: version
Practise the request. Put the chunks in order. #game: phrase_fit:office_draft
You turned a delay into a plan that works for both of you. #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== o3_before_the_meeting ===
Thursday morning. Your manager stops by your desk.
Mr Lim: Morning. The Q3 figures from Priya, got already? #explain: msian_got_already #vocab: manager
-> final_check

= final_check
Mr Lim: What time did Priya say the final version is coming? #recall: final
* [Wednesday, 3pm]
  Mr Lim: Hmm, that was the first plan, before the delay. #explain: check_notes #vocab: delay
  -> final_check
* [Thursday, 3pm]
  Mr Lim: 3pm? Our meeting is at 11. Are you sure? #explain: check_notes
  -> final_check
+ [Thursday, 10am #correct]
  Mr Lim: Good, that's before the meeting.
  -> thanks

= thanks
At 9:50am, the final figures arrive. You reply to Priya.
* {band <= 2} [Thanks for the file. #tone: neutral #lvl: 1 #ladder: thank_colleague #speak]
  Priya: Welcome!
* {band <= 3} [Thank you for sending the figures so quickly. #tone: warm #lvl: 2 #ladder: thank_colleague #speak]
  ~ rel_priya += 1
  Priya: No problem! Good luck for the meeting.
* {band >= 3} [Thanks so much for getting the figures to me in time. It really helped. #tone: warm #lvl: 3 #ladder: thank_colleague #speak #vocab: in time]
  ~ rel_priya += 1
  Priya: Glad it helped! Good luck for the meeting.
* {band == 4} [Thanks for getting the final figures to me before the meeting. I know it's month-end, so I really appreciate it. #tone: warm #lvl: 4 #ladder: thank_colleague #speak]
  ~ rel_priya += 1
  Priya: Aww, thank you for understanding. Good luck for the meeting!
* [I am deeply grateful for your kind cooperation. #tone: formal #lvl: 2]
  Priya: Haha, so formal! You're welcome lah. #explain: too_formal #vocab: cooperation
* [OK. #tone: blunt #lvl: 1]
  ~ rel_priya -= 1
  Priya: ...OK.
-
Before the meeting, check a few words from this week. #game: vocab_quiz:office_words
{rel_priya >= 2: Priya: By the way, lunch later? There's a new nasi lemak place downstairs.|Priya: OK, good luck for the meeting!}
You thanked her for something specific and said why it mattered. #pattern: thanks #framework: thank_specific_impact
-> DONE
