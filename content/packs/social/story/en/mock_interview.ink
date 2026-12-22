// Hanashishou 話匠 — Social Life / Ms Tan moments / Mock interview (a demanding perfectionist)
// Your manager plays a tough interviewer: talk about yourself in order, then buy a moment and answer the weakness question.

VAR band = 2
VAR rel_chair = 0

=== iv1_tell_me ===
You have an interview for a promotion on Monday. Your manager, Ms Tan, has offered to "prepare" you. She has a clipboard and a timer.
Ms Tan: The real one is Monday at 10am. I will be much harder than them. Sit. #note: interview=10am
Ms Tan: Tell me about yourself. Go. #explain: tell_me_about_yourself
-> about_loop

= about_loop
{stopping:
- Ms Tan: ...That's it? Again. Properly. #loop: about #stretch
- Ms Tan: You're rambling. Start again. Now, then, next. #loop: about #stretch
}
* [I'm 28. I like coffee. #tone: neutral #lvl: 1]
  Ms Tan: They don't care about coffee. #explain: tell_me_about_yourself
  -> about_loop
* [Well, I was born in a small town, and when I was six... #tone: neutral #lvl: 1]
  Ms Tan: Stop. They don't need your childhood. #explain: tell_me_about_yourself
  -> about_loop
+ {band == 1} [Now I work in sales. Before, I worked in a shop. Next, I want to be a team leader. #tone: warm #lvl: 1 #ladder: about_me #speak]
  -> answered
+ {band <= 2} [I work in sales now. Before that, I worked in a shop for three years. Next, I want to lead a team. #tone: warm #lvl: 2 #ladder: about_me #speak]
  -> answered
+ {band >= 2} [I'm in sales at the moment, mostly with small business clients. Before that, I spent three years in retail, which taught me to read customers. Now I'm ready to lead a team. #tone: warm #lvl: 3 #ladder: about_me #speak]
  -> answered
+ {band >= 3} [I'm currently in sales, looking after small business clients. Before that, three years in retail taught me how to read people quickly. Now I'm looking to step up and lead a team, which is what drew me to this role. #tone: warm #lvl: 4 #ladder: about_me #speak #vocab: step up]
  -> answered

= answered
~ rel_chair += 1
Ms Tan: Present, past, future. Clear. Short. I'm almost impressed.
You said what you do now, what you did before, and what you want next. #pattern: description #framework: present_past_future
-> DONE

=== iv2_the_tough_one ===
Ms Tan clicks her pen.
Ms Tan: What is your biggest weakness? #explain: buy_time_story
-> stall

= stall
Your mind goes blank. Ms Tan waits, staring.
* [... #tone: neutral #lvl: 1]
  Ms Tan: Silence. In a real interview, that feels like a year. #explain: buy_time_story
  -> stall
* [I don't know. #tone: neutral #lvl: 1]
  Ms Tan: Then you're not ready. Try again. #explain: buy_time_story
  -> stall
+ [That's a good question. Let me think for a moment. #tone: warm #lvl: 2 #speak]
  Ms Tan: Hm. Acceptable. Take your moment.
  -> weakness
+ [Hmm, let me see... #tone: neutral #lvl: 1 #speak]
  Ms Tan: Fine. But don't take all day.
  -> weakness

= weakness
* {band <= 2} [I sometimes do too much work alone. Now I ask my team for help early. #tone: warm #lvl: 1 #ladder: weakness #speak]
* {band <= 3} [I sometimes try to do everything myself. Now I'm learning to ask for help earlier. #tone: warm #lvl: 2 #ladder: weakness #speak]
* {band >= 3} [I tend to take on too much myself. I've started sharing tasks earlier in a project, and it's made deadlines much less stressful. #tone: warm #lvl: 3 #ladder: weakness #speak #vocab: take on]
* {band == 4} [I've a habit of taking too much on myself. I've been working on it by delegating earlier and checking in with the team, which has made a real difference to our deadlines. #tone: warm #lvl: 4 #ladder: weakness #speak #vocab: delegate]
* [I'm a perfectionist. #tone: neutral #lvl: 1]
  Ms Tan: Everyone says that. Interviewers roll their eyes. #explain: weakness_answer
-
-> time_check

= time_check
Ms Tan: Last question: when is the real interview? #recall: interview
* [9am]
  Ms Tan: Wrong. Arriving an hour early is better than arriving an hour late, but still. #explain: check_notes
  -> time_check
* [11am]
  Ms Tan: Wrong. You'd be an hour late. Unforgivable. #explain: check_notes
  -> time_check
+ [10am #correct]
  Ms Tan: 10am. Arrive at 9.45.
  -> finish

= finish
Close the practice like a professional. Build it word by word. #game: sentence_builder:interview_close_front
{rel_chair >= 2: Ms Tan: You'll do well on Monday. Obviously. I trained you.|Ms Tan: Practise again tomorrow.}
You named a real weakness and showed what you're doing about it. #pattern: description #framework: weakness_action
-> DONE
