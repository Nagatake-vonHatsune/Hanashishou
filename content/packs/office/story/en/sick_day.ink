// Hanashishou 話匠 — Office / Working with colleagues / Calling in sick
// Tell your manager you're sick, propose who covers the urgent work, then hand it over clearly.

VAR band = 2
VAR rel_lim = 0

=== sd1_the_message ===
7am. You wake up with a fever of 38.5°C. You need to message your manager, Mr Lim. Guess: what should the message include? #predict: sick_message
* [That you're sick, that you can't come in, and what's urgent today #correct]
* [A long description of every symptom]
* [Nothing: just don't go in]
-
* {band <= 2} [Good morning. I am sick today. I can't come to work. #tone: neutral #lvl: 1 #ladder: sick_message #speak]
* {band <= 3} [Good morning, Mr Lim. I have a fever, so I can't come in today. Sorry. #tone: warm #lvl: 2 #ladder: sick_message #speak]
* {band >= 3} [Morning, Mr Lim. I've woken up with a fever, so I won't be able to come in today. I'll keep an eye on my email. #tone: warm #lvl: 3 #ladder: sick_message #speak]
* {band == 4} [Morning, Mr Lim. I'm afraid I've come down with a fever and won't make it in today. I'll check my email when I can and update you tomorrow. #tone: warm #lvl: 4 #ladder: sick_message #speak #vocab: come down with]
* [Not coming today. #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  Mr Lim: ...OK. Are you all right? #explain: sick_message_tips
-
Mr Lim: Get well soon. But the client report is due at 3pm today. Who can finish it? #note: due=3pm
-> cover_loop

= cover_loop
{stopping:
- Mr Lim: Any ideas? #loop: cover #stretch #explain: suggest_cover
- Mr Lim: I need a name. Who knows this client? #loop: cover #stretch
}
* [I don't know. #tone: neutral #lvl: 1]
  Mr Lim: Hmm. Think. Who has worked with them? #explain: suggest_cover
  -> cover_loop
* [I'll do it tonight. #tone: neutral #lvl: 1]
  Mr Lim: Tonight is too late. It's due at 3pm. #explain: suggest_cover
  -> cover_loop
+ {band == 1} [Daniel can finish it. My notes are in the shared folder. #tone: warm #lvl: 1 #ladder: suggest_cover #speak]
  -> agreed
+ {band <= 2} [Could Daniel finish it? My notes are in the shared folder. #tone: warm #lvl: 2 #ladder: suggest_cover #speak]
  -> agreed
+ {band >= 2} [Daniel knows the client, so he could finish it. My draft and notes are in the shared folder. #tone: warm #lvl: 3 #ladder: suggest_cover #speak]
  -> agreed
+ {band >= 3} [Daniel's the best person for it; he knows the client. Everything he needs is in the shared folder, and I've flagged the last two sections. #tone: warm #lvl: 4 #ladder: suggest_cover #speak #vocab: flag]
  -> agreed

= agreed
~ rel_lim += 1
Mr Lim: Good idea. Message him. And rest!
You said you were sick, then solved the problem it caused. #pattern: request #framework: request_reason_deadline
-> DONE

=== sd2_the_handover ===
You message Daniel from bed.
-> due_check

= due_check
First, check: when is the report due? #recall: due
* [5pm]
  Too late: the client would be waiting. Check your notes. #explain: check_notes
  -> due_check
* [Tomorrow]
  No, it's today. Check your notes. #explain: check_notes
  -> due_check
+ [3pm #correct]
  3pm today. Daniel needs to know that.
  -> handover

= handover
Put the handover message in order. #game: phrase_fit:handover_order
Daniel: No problem! Got the folder. Rest well, I'll handle it.
* {band <= 2} [Thank you, Daniel. You help me a lot. #tone: warm #lvl: 1 #ladder: thank_cover #speak]
* {band <= 3} [Thank you so much, Daniel. You really saved me today. #tone: warm #lvl: 2 #ladder: thank_cover #speak]
* {band >= 3} [Thanks so much for taking this on, Daniel. I owe you one. I'll buy you lunch when I'm back. #tone: warm #lvl: 3 #ladder: thank_cover #speak #vocab: I owe you one]
* {band == 4} [I really appreciate you stepping in, Daniel; you've taken a weight off my mind. Lunch is on me when I'm back. #tone: warm #lvl: 4 #ladder: thank_cover #speak #vocab: step in]
-
Daniel: Deal. Get better first!
You handed over clearly: what, by when, and where everything is. Then you thanked him properly. #pattern: thanks #framework: thank_specific_impact
-> DONE
