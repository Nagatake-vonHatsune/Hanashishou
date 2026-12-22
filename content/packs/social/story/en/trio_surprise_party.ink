// Hanashishou 話匠 — Social Life / All three / The surprise party (singer, inventor, perfectionist)
// Plan a surprise party with two very different helpers, then order a cake by phone and spell the name.

VAR band = 2
VAR rel_family = 0

=== sp1_the_plan ===
It's your colleague Mira's birthday on Saturday. You, Jess from IT and your manager Ms Tan are planning a surprise party in the office café, while Mira is at choir rehearsal. #explain: about_family
Jess: I'll do decorations! Confetti cannons. Indoor fireworks. A small explosion when she walks in.
Ms Tan: I'll do the schedule. Guests arrive at 2.45. Mira enters at 3.00. Anyone late is uninvited.
-> jobs_loop

= jobs_loop
{stopping:
- Jess: So, can I do the explosion? A small one? #loop: jobs #stretch #explain: clear_tasks
- Ms Tan: Someone must order the cake. I assume it's you. Or is it? #loop: jobs #stretch
}
* [Jess, no explosions. #tone: blunt #lvl: 1]
  Jess: Booo. #explain: clear_tasks
  -> jobs_loop
* [Everyone does something. #tone: neutral #lvl: 1]
  Ms Tan: That isn't a plan. Who does what? #explain: clear_tasks
  -> jobs_loop
+ {band == 1} [Jess, please do balloons and confetti. Ms Tan, please tell the guests the time. I order the cake. #tone: warm #lvl: 1 #ladder: assign_jobs #speak]
  -> agreed
+ {band <= 2} [Jess, can you do balloons and confetti, but no fireworks inside? Ms Tan, can you message the guests? I'll order the cake today. #tone: warm #lvl: 2 #ladder: assign_jobs #speak]
  -> agreed
+ {band >= 2} [Jess, could you handle decorations, balloons and confetti, but nothing that explodes indoors? Ms Tan, could you send everyone the timings by Thursday? I'll sort out the cake. #tone: warm #lvl: 3 #ladder: assign_jobs #speak]
  -> agreed
+ {band >= 3} [Jess, you're in charge of decorations: go wild with balloons and confetti, just nothing that goes bang indoors. Ms Tan, could you get the timings to everyone by Thursday? I'll take care of the cake. #tone: warm #lvl: 4 #ladder: assign_jobs #speak #vocab: go wild]
  -> agreed

= agreed
~ rel_family += 1
Jess: Confetti, unlimited. Deal.
Ms Tan: Timings by Thursday. Naturally.
You said who does what, why, and by when. #pattern: request #framework: request_reason_deadline
-> DONE

=== sp2_the_cake_call ===
You call a bakery to order the cake.
Baker: Hello, Sunny Bakery! How can I help?
* {band <= 2} [Hello. I want a birthday cake for Saturday, please. #tone: neutral #lvl: 1 #ladder: order_cake #speak]
* {band <= 3} [Hi, I'd like to order a birthday cake for this Saturday, please. #tone: warm #lvl: 2 #ladder: order_cake #speak]
* {band >= 3} [Hi, I'd like to order a birthday cake for Saturday. Something for about eight people. #tone: warm #lvl: 3 #ladder: order_cake #speak]
* {band == 4} [Hi there, I'm hoping to order a birthday cake for this Saturday, enough for about eight people. #tone: warm #lvl: 4 #ladder: order_cake #speak]
-
Baker: Lovely. You can pick it up on Saturday from 1pm. What name should we write on it? #note: pickup=1pm #explain: cake_order
-> name_loop

= name_loop
{stopping:
- Baker: Sorry, Mina? Nira? #loop: name #stretch #explain: spell_names
- Baker: Sorry, the line's bad. How do you spell that? #loop: name #stretch
}
* [Mira! MIRA! #tone: blunt #lvl: 1]
  Baker: Mi... Mila? #explain: spell_names
  -> name_loop
* [It's a name. #tone: neutral #lvl: 1]
  Baker: Yes, but which one? #explain: spell_names
  -> name_loop
+ {band == 1} [Mira. M, I, R, A. #tone: warm #lvl: 1 #ladder: spell_name #speak]
  -> spelled
+ {band <= 2} [It's Mira: M, I, R, A. "Happy Birthday Mira", please. #tone: warm #lvl: 2 #ladder: spell_name #speak]
  -> spelled
+ {band >= 2} [It's Mira: M for Mike, I for India, R for Romeo, A for Alpha. "Happy Birthday Mira", please. #tone: warm #lvl: 3 #ladder: spell_name #speak]
  -> spelled
+ {band >= 3} [Sure, it's Mira, spelt M-I-R-A: M for Mike, I for India, R for Romeo, A for Alpha. Could you write "Happy Birthday Mira" in gold, if that's possible? #tone: warm #lvl: 4 #ladder: spell_name #speak #vocab: spelt]
  -> spelled

= spelled
Baker: M-I-R-A. "Happy Birthday Mira". Got it!
-> pickup_check

= pickup_check
Ms Tan texts: "What time can we pick up the cake? Exact time." #recall: pickup
* [3pm]
  That's when Mira arrives! Far too late. Check your notes. #explain: check_notes
  -> pickup_check
* [11am]
  Too early: the bakery said later. Check your notes. #explain: check_notes
  -> pickup_check
+ [From 1pm #correct]
  Ms Tan: From 1pm. Then we collect it at 1.15. I'll set an alarm.
  -> confirm

= confirm
Confirm the order with the baker. Build it word by word. #game: sentence_builder:cake_confirm_front
{rel_family >= 1: On Saturday, Mira walks in at exactly 3.00. Confetti. Balloons. A gold "Happy Birthday Mira". She bursts into tears, then into song.|Saturday comes. The cake is perfect. Mira is very surprised.}
You spelled the name letter by letter, using words for the hard letters. #pattern: clarification #framework: spell_it_out
-> DONE
