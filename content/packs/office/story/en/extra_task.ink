// Hanashishou 話匠 — Office / Working with colleagues / Can you cover for me?
// Saying no to a colleague's favour with a reason and an alternative, then agreeing a condition for next time.

VAR band = 2
VAR rel_daniel = 0

=== x1_the_favour ===
Friday is busy for you: a report is due at 4pm. A message arrives from Daniel in Sales, asking a favour. First, make a guess. #predict: decline_style #vocab: favour
* [Say no, with a reason and another option. #correct]
* [Say yes, then work late.]
* [Don't reply until Friday.]
-
Daniel: Bro, can help me or not? Friday 3pm, client call with Mr Tan. I'm outstation that day. #note: call=Friday 3pm #note: client=Mr Tan #explain: msian_outstation #vocab: outstation
-> favour_loop

= favour_loop
{stopping:
- Your report is due at 4pm on Friday. You can't do both. #loop: favour #stretch
- Daniel: So how? Can or not? #loop: favour #stretch #explain: msian_can_or_not
- Daniel: Sorry to push, I just need to know today. #loop: favour #stretch
}
* [Erm... maybe? #tone: neutral #lvl: 1]
  Daniel: Maybe ah? I need a clear answer, bro. #explain: maybe_unclear_office
  -> favour_loop
* [OK, I'll do it. #tone: warm #lvl: 1]
  You remember your 4pm deadline. You can't really do it. #explain: dont_agree_if_you_cant
  -> favour_loop
* [No. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Wah, so cold.
  -> favour_loop
+ {band == 1} [Sorry, I can't. I'm busy on Friday. #tone: neutral #lvl: 1 #ladder: decline_favour #speak]
  -> declined
+ {band <= 2} [Sorry, I can't on Friday. I have a deadline. Maybe ask Aisyah? #tone: warm #lvl: 2 #ladder: decline_favour #speak]
  ~ rel_daniel += 1
  -> declined
+ {band >= 2} [I'm afraid I can't take it on Friday, I've got a deadline at 4. Could Aisyah help instead? #tone: warm #lvl: 3 #ladder: decline_favour #speak]
  ~ rel_daniel += 1
  -> declined
+ {band >= 3} [I'd love to help, but I'm tied up with a 4pm deadline on Friday. Would it help if I briefed Aisyah, or took the follow-up call next week? #tone: warm #lvl: 4 #ladder: decline_favour #speak #vocab: tied up]
  ~ rel_daniel += 1
  -> declined

= declined
Daniel: OK, no worries. I'll ask Aisyah. Can you send her the client notes before Friday? #note: notes=client notes
Practise the polite no. Put the chunks in order. #game: phrase_fit:office_decline
You said no kindly, gave a reason, and offered another way. #pattern: refusal #framework: acknowledge_reason_alternative
-> DONE

=== x2_next_week ===
Monday. Daniel stops by your desk.
Daniel: Thanks for sending Aisyah the notes. The call went well!
-> client_check

= client_check
Daniel: Eh, who was the client again? I forgot to write it down. #recall: client
* [Mr Lim]
  Daniel: Mr Lim? That's your manager lah! #explain: check_notes
  -> client_check
* [Mr Raju]
  Daniel: Hmm, I don't think so. #explain: check_notes
  -> client_check
+ [Mr Tan #correct]
  Daniel: Yes, Mr Tan! Thanks.
  -> next_time

= next_time
Daniel: Sorry for asking so late last week. Next time can I still ask you?
* {band <= 2} [Next time, tell me early. I can help. #tone: neutral #lvl: 1 #ladder: offer_help #speak]
* {band <= 3} [Next time, if you tell me earlier, I can help. #tone: warm #lvl: 2 #ladder: offer_help #speak]
* {band >= 3} [If you let me know a few days earlier next time, I'd be happy to help. #tone: warm #lvl: 3 #ladder: offer_help #speak]
* {band == 4} [Happy to help next time. If you give me a couple of days' notice, I can plan around it. #tone: warm #lvl: 4 #ladder: offer_help #speak #vocab: notice]
* [No, don't ask me again. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
-
{rel_daniel >= 0: Daniel: Deal. Next time I'll tell you two days before.|Daniel: OK... next time I'll tell you two days before, at least.} #note: notice=two days
Check a few words from this week. #game: vocab_quiz:office_words2
You agreed to help, with one clear condition. #pattern: negotiation #framework: yes_with_condition
-> DONE
