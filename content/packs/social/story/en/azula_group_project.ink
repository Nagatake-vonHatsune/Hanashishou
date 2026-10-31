// Hanashishou 話匠 — Social Life / Azula moments / The group project (Azula: your manager, a demanding perfectionist)
// Your manager wants to do everything herself: propose a fair split, then ask what exactly to fix in your draft.

VAR band = 2
VAR rel_azula = 0

=== gp1_who_does_what ===
Your manager, Azula, has asked you to help with a client presentation. It's due on Friday at 9am. #note: deadline=Friday at 9am #explain: about_azula
Azula: Here's the plan. I'll do the research, the writing, the design and the presentation. You can... choose the font.
-> split_loop

= split_loop
{stopping:
- Azula: What? It'll be perfect if I do it. Faster, too. #loop: split #stretch #explain: fair_split
- Azula: Fine, you can choose the font AND the colours. Generous, no? #loop: split #stretch
- Azula: You're still not happy. Then tell me, what exactly do you want? #loop: split #stretch
}
* [OK, I'll choose the font. #tone: neutral #lvl: 1]
  You'd learn nothing, and you want the client to see your work too. #explain: fair_split
  -> split_loop
* [That's not fair! #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  Azula: Fairness isn't a metric. Results are. #explain: fair_split
  -> split_loop
+ {band == 1} [I want to help. You do the research. I can do the slides and present too. Is that OK? #tone: warm #lvl: 1 #ladder: propose_split #speak]
  -> split
+ {band <= 2} [I'd like to do my part too. How about you do the research, and I do the slides? We could both present. #tone: warm #lvl: 2 #ladder: propose_split #speak]
  -> split
+ {band >= 2} [I know you want it perfect, and so do I. How about you lead the research, I build the slides, and we each present half? #tone: warm #lvl: 3 #ladder: propose_split #speak]
  -> split
+ {band >= 3} [You clearly care about getting it right, and so do I. What if you take the lead on research, I handle the slides, and we split the presentation? The client would see the whole team. #tone: warm #lvl: 4 #ladder: propose_split #speak #vocab: take the lead]
  -> split

= split
~ rel_azula += 1
Azula: ...Fine. Half each. But my half will be better. Don't tell the client I said that.
You said what your manager wanted, proposed a plan that included you both, and checked she agreed. #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== gp2_the_draft ===
Wednesday night. You send Azula your slides. Her reply comes in thirty seconds.
Azula: These are weak. Fix them.
-> ask_loop

= ask_loop
{stopping:
- Azula: Well? Are you going to fix them or not? #loop: ask #stretch #explain: ask_for_specifics
- Azula: I said they're weak. What's unclear about that? #loop: ask #stretch
}
* [OK. Sorry. #tone: neutral #lvl: 1]
  You still don't know what to change. #explain: ask_for_specifics
  -> ask_loop
* [They're not weak! #tone: blunt #lvl: 1]
  ~ rel_azula -= 1
  Azula: Defensive. Interesting. #explain: ask_for_specifics
  -> ask_loop
+ {band == 1} [OK. What do I change? Please tell me one thing. #tone: warm #lvl: 1 #ladder: ask_specifics #speak]
  -> specifics
+ {band <= 2} [OK, I want to fix them. Which part is weak? The text or the pictures? #tone: warm #lvl: 2 #ladder: ask_specifics #speak]
  -> specifics
+ {band >= 2} [Fair enough. Could you tell me which slides are weakest, and why? Then I can fix the right things. #tone: warm #lvl: 3 #ladder: ask_specifics #speak]
  -> specifics
+ {band >= 3} [Fair enough, I'd rather hear it now than on Friday. Could you point me to the weakest slides and what's missing? That way I won't waste time on the wrong things. #tone: warm #lvl: 4 #ladder: ask_specifics #speak #vocab: point me to]
  -> specifics

= specifics
~ rel_azula += 1
Azula: Slides 3 and 5: too much text, no numbers. One idea per slide. Evidence, not adjectives.
-> deadline_check

= deadline_check
Azula: And they must be finished before the deadline. When is it? #recall: deadline
* [Friday at 5pm]
  Azula: Five? Do you even read your own notes? #explain: check_notes
  -> deadline_check
* [Thursday at 9am]
  Azula: Thursday? Hm. You're wrong, but at least you're early. #explain: check_notes
  -> deadline_check
+ [Friday at 9am #correct]
  Azula: Friday at 9am. Good.
  -> fix

= fix
Tell her your plan. Build it word by word. #game: sentence_builder:project_fix_front
{rel_azula >= 2: Azula: Better. Much better. Don't let it go to your head.|Azula: We'll see.}
You stopped, asked exactly what she meant, and checked before acting. #pattern: clarification #framework: pause_ask_check
-> DONE
