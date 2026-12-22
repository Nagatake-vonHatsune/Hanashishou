// Hanashishou 話匠 — Social Life / Special guests / The chairperson's speech
// The chairperson asks for honest feedback on her speech. Praise something specific, suggest one change, and hold your point.

VAR band = 2
VAR rel_chair = 0

=== a1_rehearsal ===
The company's chairperson is giving a speech at a leadership forum tomorrow. You work on her communications team, and she has asked you to watch her rehearse. The speech is brilliant, but she speaks very fast and never pauses. Guess: what's the best feedback? #predict: feedback_style #explain: about_chair
* [Say what's strong, then suggest one change, with a reason. #correct]
* [Say it's perfect, so she isn't upset.]
* [List every problem.]
-
Chairperson: Well? Be precise. I don't have time for vague compliments. #vocab: precise
* {band <= 2} [It is very good. Please speak more slowly. #tone: neutral #lvl: 1 #ladder: give_feedback #speak]
* {band <= 3} [Your ideas are great. But I think you speak a bit fast. #tone: warm #lvl: 2 #ladder: give_feedback #speak]
  ~ rel_chair += 1
* {band >= 3} [The structure is excellent, and your opening is strong. One thing: you speak quite fast, so slowing down would help people follow. #tone: warm #lvl: 3 #ladder: give_feedback #speak #vocab: structure]
  ~ rel_chair += 1
* {band == 4} [Your argument is the strongest I've heard, especially the opening. If I had one suggestion, it'd be to slow down and pause after key points, so people have time to take them in. #tone: warm #lvl: 4 #ladder: give_feedback #speak #vocab: take in]
  ~ rel_chair += 1
* [It's perfect! #tone: neutral #lvl: 1]
  Chairperson: Nothing is perfect. You're flattering me. Try again, properly. #explain: empty_praise
  You think again, and tell her she speaks too fast.
-
-> pushback_loop

= pushback_loop
{stopping:
- Chairperson: Slower? Speed shows confidence. Why would I slow down? #loop: pushback #stretch
- Chairperson: Hmm. Give me a reason I can actually use. #loop: pushback #stretch
}
* [You're right. Sorry. #tone: neutral #lvl: 1]
  Chairperson: So you had no reason at all? Disappointing. #explain: hold_your_point
  -> pushback_loop
* [Because I said so. #tone: blunt #lvl: 1]
  ~ rel_chair -= 1
  Chairperson: That is not a reason. Try harder. #explain: hold_your_point
  -> pushback_loop
+ {band == 1} [People need time to understand. #tone: neutral #lvl: 1 #ladder: hold_point #speak]
  -> accepted
+ {band <= 2} [I understand. But people need time to follow your ideas. #tone: warm #lvl: 2 #ladder: hold_point #speak]
  ~ rel_chair += 1
  -> accepted
+ {band >= 2} [Speed does show confidence. But if people miss your best points, they can't agree with them. #tone: warm #lvl: 3 #ladder: hold_point #speak]
  ~ rel_chair += 1
  -> accepted
+ {band >= 3} [I see your point; confidence matters. But your strongest ideas only land if people can follow them, and a calm pause looks confident too. #tone: warm #lvl: 4 #ladder: hold_point #speak #vocab: land]
  ~ rel_chair += 1
  -> accepted

= accepted
Chairperson: ...Fine. Pauses. I'll try it. Tomorrow at 10am, in the main hall. You'd better be there. #note: speech=10am #note: hall=the main hall
Practise the feedback. Put the chunks in order. #game: phrase_fit:chair_feedback
You praised something specific, suggested one change, gave a reason, and held your point politely. #pattern: feedback #framework: praise_suggest_reason
-> DONE

=== a2_the_day ===
The next morning. You're on the train. #vocab: on time
-> time_check

= time_check
What time does the chairperson's speech start? #recall: speech
* [11am]
  You check your notes. It's earlier. #explain: check_notes
  -> time_check
* [9am]
  You check your notes. It's later. #explain: check_notes
  -> time_check
+ [10am #correct]
  Right: 10am. You arrive with five minutes to spare.
  -> after_speech

= after_speech
The chairperson speaks. After her main point, she pauses. The hall is silent, then everyone applauds. Afterwards, she finds you.
Chairperson: I paused. Twice. ...It worked. Don't let it go to your head.
* {band <= 2} [Well done, Madam Chair. #tone: warm #lvl: 1 #ladder: praise_specific #speak]
* {band <= 3} [Great speech! The pauses really worked. #tone: warm #lvl: 2 #ladder: praise_specific #speak]
  ~ rel_chair += 1
* {band >= 3} [That was excellent. The pause after your main point was really powerful. #tone: warm #lvl: 3 #ladder: praise_specific #speak]
  ~ rel_chair += 1
* {band == 4} [That was outstanding. The pause after your main point let it land; you could feel the whole hall with you. #tone: warm #lvl: 4 #ladder: praise_specific #speak]
  ~ rel_chair += 1
-
{rel_chair >= 2: Chairperson: ...Thank you. Truly. Your advice was useful. I don't say that often, so remember it.|Chairperson: Hmm. Thank you.}
You praised one specific thing, so she knew it was real. #pattern: feedback #framework: praise_suggest_reason
-> DONE
