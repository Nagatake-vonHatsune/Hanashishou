// Hanashishou 話匠 — Office / Meetings / The stand-up update
// Give a clear done-now-next update, admit what you don't know without panicking, then follow up in writing.

VAR band = 2
VAR rel_lim = 0

=== su1_the_standup ===
Monday stand-up. Each person gets one minute. Your project: a customer survey. You finished collecting answers on Friday. Now you're analysing them. The report is due on Friday. #note: next=Friday
Mr Lim: OK, your turn. Where are we with the survey? #explain: done_now_next
* {band <= 2} [The survey is finished. Now I check the answers. The report is ready on Friday. #tone: neutral #lvl: 1 #ladder: give_update #speak]
* {band <= 3} [We finished the survey last week. Now I'm looking at the answers, and the report will be ready on Friday. #tone: warm #lvl: 2 #ladder: give_update #speak]
* {band >= 3} [We closed the survey on Friday. I'm analysing the responses now, and the report's on track for this Friday. #tone: warm #lvl: 3 #ladder: give_update #speak #vocab: on track]
* {band == 4} [Quick update: the survey closed on Friday, I'm working through the responses now, and the report's on track for this Friday. #tone: warm #lvl: 4 #ladder: give_update #speak #vocab: on track]
* [Survey's fine. #tone: blunt #lvl: 1]
  Mr Lim: Fine how? Finished? #explain: done_now_next
-
-> rate_loop

= rate_loop
{stopping:
- Mr Lim: Good. What's the response rate? #loop: rate #stretch #explain: dont_fake_understanding
- Mr Lim: Roughly? Just a number. #loop: rate #stretch
}
* [About 90%, I think. #tone: neutral #lvl: 1]
  You're guessing. If the number is wrong, it may end up in a slide. #explain: dont_fake_understanding
  -> rate_loop
* [Er... um... #tone: neutral #lvl: 1]
  Silence feels long in a stand-up. It's fine to say you'll check. #explain: dont_fake_understanding
  -> rate_loop
+ {band == 1} [Sorry, I don't know now. I will check and tell you today. #tone: warm #lvl: 1 #ladder: admit_check #speak]
  -> noted
+ {band <= 2} [I'm not sure right now. I'll check and send it to you after the meeting. #tone: warm #lvl: 2 #ladder: admit_check #speak]
  -> noted
+ {band >= 2} [I don't have the exact figure with me, but I'll check and email it to you right after this. #tone: warm #lvl: 3 #ladder: admit_check #speak]
  -> noted
+ {band >= 3} [I don't want to give you the wrong number off the top of my head, so let me check and email it over straight after this. #tone: warm #lvl: 4 #ladder: admit_check #speak #vocab: off the top of my head]
  -> noted

= noted
~ rel_lim += 1
Mr Lim: Perfect, thanks. Next!
You said what's done, what's happening now, and what's next, and you didn't guess. #pattern: description #framework: present_past_future
-> DONE

=== su2_the_follow_up ===
After the meeting you check: the response rate is 64%. Your colleague Priya stops by.
Priya: Mr Lim wants the full report for the board. When's it due again?
-> next_check

= next_check
When is the report due? #recall: next
* [Wednesday]
  That's too early. Check your notes. #explain: check_notes
  -> next_check
* [Next Monday]
  That's after the deadline. Check your notes. #explain: check_notes
  -> next_check
+ [Friday #correct]
  Priya: Friday. Great, I'll tell him.
  -> email

= email
Now write the follow-up email to Mr Lim. Put it in order. #game: phrase_fit:followup_email
* {band <= 2} [I sent the number to Mr Lim. Thank you, Priya. #tone: warm #lvl: 1 #ladder: close_loop #speak]
* {band <= 3} [I've just emailed Mr Lim the number, so he has it now. Thanks, Priya. #tone: warm #lvl: 2 #ladder: close_loop #speak]
* {band >= 3} [I've just sent Mr Lim the response rate, and copied you in, so we're all on the same page. #tone: warm #lvl: 3 #ladder: close_loop #speak #vocab: on the same page]
* {band == 4} [I've just sent the figure over to Mr Lim and copied you in, so we're all on the same page before Friday. #tone: warm #lvl: 4 #ladder: close_loop #speak #vocab: on the same page]
-
Priya: Nice. That was quick!
You followed up when you said you would, with the facts and the next date. #pattern: description #framework: summarise_propose_check
-> DONE
