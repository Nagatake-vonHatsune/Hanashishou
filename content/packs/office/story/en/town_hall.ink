// Hanashishou 話匠 — Office / Meetings / The town hall (the company chairperson)
// Ask the chairperson a clear question in front of everyone, narrow it down when she pushes, then sum up her answer.

VAR band = 2
VAR rel_chair = 0

=== th1_the_question ===
The yearly town hall. Three hundred people in the hall. On stage, the chairperson has just finished her speech. Your team wants to know about the new remote-work policy. #vocab: town hall
Chairperson: Questions. Don't be shy. I don't bite. Usually. #explain: town_hall_questions
* {band <= 2} [Good morning. I have a question about working from home. #tone: neutral #lvl: 1 #ladder: ask_chair #speak]
* {band <= 3} [Good morning, Madam Chair. I'm from Marketing. Could I ask about the remote-work policy? #tone: warm #lvl: 2 #ladder: ask_chair #speak]
* {band >= 3} [Good morning, Madam Chair. I'm from Marketing. Could you tell us a little more about the new remote-work policy? #tone: warm #lvl: 3 #ladder: ask_chair #speak]
* {band == 4} [Good morning, Madam Chair, and thank you for the update. I'm in Marketing; I was wondering if you could say a little more about the remote-work policy. #tone: warm #lvl: 4 #ladder: ask_chair #speak]
* [What about work from home? #tone: blunt #lvl: 1]
  ~ rel_chair -= 1
  Chairperson: And you are...? #explain: town_hall_questions
-
-> narrow_loop

= narrow_loop
{stopping:
- Chairperson: "More" is a big word. Be specific. What exactly do you want to know? #loop: narrow #stretch #explain: narrow_your_question
- Chairperson: I have two hundred and ninety-nine other people waiting. One question. #loop: narrow #stretch
}
* [Everything, please. #tone: neutral #lvl: 1]
  The hall goes quiet. "Everything" isn't a question she can answer. #explain: narrow_your_question
  -> narrow_loop
* [Um... it's OK, never mind. #tone: neutral #lvl: 1]
  You had a real question. Don't give it up: make it smaller. #explain: narrow_your_question
  -> narrow_loop
+ {band == 1} [When does it start, and is it for all teams? #tone: warm #lvl: 1 #ladder: narrow_question #speak]
  -> answered
+ {band <= 2} [Sorry. My question is: when does it start, and is it for every team? #tone: warm #lvl: 2 #ladder: narrow_question #speak]
  -> answered
+ {band >= 2} [Of course. Specifically: when does it start, and will it apply to every team or only some? #tone: warm #lvl: 3 #ladder: narrow_question #speak]
  -> answered
+ {band >= 3} [Fair enough. Two things, then: when does it take effect, and will it apply across the board or only to certain teams? #tone: warm #lvl: 4 #ladder: narrow_question #speak #vocab: across the board]
  -> answered

= answered
~ rel_chair += 1
Chairperson: Better. It starts on 1 January, as a pilot in two teams: Finance and IT. If it works, everyone else follows in June. #note: start=1 January
You asked politely, then made your question small enough to answer. #pattern: clarification #framework: pause_ask_check
-> DONE

=== th2_the_summary ===
Chairperson: Did that answer your question? #explain: town_hall_questions
-> start_check

= start_check
Before you sum up, check: when does the pilot start? #recall: start
* [1 June]
  That's when everyone else follows. Check your notes. #explain: check_notes
  -> start_check
* [Next month]
  Not that soon. Check your notes. #explain: check_notes
  -> start_check
+ [1 January #correct]
  -> sum_up

= sum_up
* {band <= 2} [Yes, thank you. So, Finance and IT first, from 1 January, and other teams in June? #tone: warm #lvl: 1 #ladder: sum_up_chair #speak]
* {band <= 3} [Yes, thank you. So it starts with Finance and IT on 1 January, and the rest of us join in June if it goes well? #tone: warm #lvl: 2 #ladder: sum_up_chair #speak]
* {band >= 3} [It did, thank you. Just to confirm: a pilot with Finance and IT from 1 January, and the other teams from June if the pilot goes well. #tone: warm #lvl: 3 #ladder: sum_up_chair #speak]
* {band == 4} [It did, thank you. So, to sum up: Finance and IT pilot it from 1 January, and assuming it goes well, it's rolled out to everyone in June. #tone: warm #lvl: 4 #ladder: sum_up_chair #speak #vocab: roll out]
-
{rel_chair >= 1: Chairperson: Exactly. A clear question and a clear summary. More of that, please.|Chairperson: Correct. Next question.}
Put your thank-you email to the chairperson's office in order. #game: phrase_fit:town_hall_email
You checked the facts, summed them up, and let her confirm. #pattern: clarification #framework: summarise_and_check
-> DONE
