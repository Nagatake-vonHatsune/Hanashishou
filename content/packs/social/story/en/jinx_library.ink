// Hanashishou 話匠 — Social Life / Jinx moments / Quiet, please (Jinx: a classmate, an engineering student)
// Ask a restless classmate to keep it down in a library, then apologise to the librarian and book a room.

VAR band = 2
VAR rel_jinx = 0

=== li1_shh ===
Saturday afternoon at the city library. You're studying for an exam with your study group. One of them is Jinx, the engineering student who can fix anything except her attention span. After five minutes, she's bored. #explain: about_jinx
-> quiet_loop

= quiet_loop
{stopping:
- Jinx hums a song. Loudly. A man at the next table looks up. #loop: quiet #stretch #explain: quiet_please
- Jinx is folding paper planes and testing them across the room. One lands in someone's coffee. #loop: quiet #stretch
- Jinx is watching a video of a building being blown up, with the sound on. #loop: quiet #stretch
}
* [Haha, Jinx. #tone: neutral #lvl: 1]
  Jinx: Haha, right? Watch this one! #explain: quiet_please
  -> quiet_loop
* [Shut up, Jinx. #tone: blunt #lvl: 1]
  ~ rel_jinx -= 1
  Jinx: Wow. OK. Rude. #explain: quiet_please
  -> quiet_loop
+ {band == 1} [Jinx, please be quiet. People are studying. #tone: warm #lvl: 1 #ladder: ask_quiet #speak]
  -> deal
+ {band <= 2} [Jinx, can you be a bit quieter? People are studying here. #tone: warm #lvl: 2 #ladder: ask_quiet #speak]
  -> deal
+ {band >= 2} [Jinx, could you keep it down a little? People are trying to study. Let's take a break outside in ten minutes. #tone: warm #lvl: 3 #ladder: ask_quiet #speak #vocab: keep it down]
  -> deal
+ {band >= 3} [Psst, Jinx: could you keep it down a bit? Everyone's in exam mode. Give me ten minutes and we'll take a break outside, deal? #tone: warm #lvl: 4 #ladder: ask_quiet #speak #vocab: exam mode]
  -> deal

= deal
~ rel_jinx += 1
Jinx: Fiiine. Ten minutes. I'm counting. Out loud. ...Kidding! #note: break=ten minutes
You said what you needed, why, and when the break would be. #pattern: request #framework: request_reason_deadline
-> DONE

=== li2_the_librarian ===
Too late. The librarian is walking over.
Librarian: Excuse me. Is everything all right here? This is a quiet area. #explain: library_rules
* {band <= 2} [Sorry. We will be quiet. #tone: warm #lvl: 1 #ladder: apologise_noise #speak]
* {band <= 3} [I'm sorry about the noise. We'll be quieter. #tone: warm #lvl: 2 #ladder: apologise_noise #speak]
* {band >= 3} [Sorry about that. My classmate got a bit excited. We'll keep it down. #tone: warm #lvl: 3 #ladder: apologise_noise #speak]
* {band == 4} [I'm so sorry; we got a bit carried away. We'll keep it down from now on, and thanks for letting us know. #tone: warm #lvl: 4 #ladder: apologise_noise #speak #vocab: carried away]
* [It wasn't me. #tone: blunt #lvl: 1]
  Librarian: Hmm. Well, please keep it quiet. #explain: library_rules
-
Librarian: If you'd like to talk, you can book a group study room upstairs. They close at 8pm. #note: closing=8pm #vocab: study room
Jinx: A room where I'm allowed to talk? Book it. Book it now!
-> closing_check

= closing_check
Jinx: Wait, what time does it close? I need to plan my snacks. #recall: closing
* [6pm]
  Jinx: Six? That's soon! ...Are you sure? Check your notes. #explain: check_notes
  -> closing_check
* [9pm]
  Jinx: Nine? Hmm, I don't think she said nine. #explain: check_notes
  -> closing_check
+ [8pm #correct]
  Jinx: Eight! Plenty of time for snacks.
  -> book

= book
Ask the librarian for the room. Build it word by word. #game: sentence_builder:library_room_front
{rel_jinx >= 1: Jinx: Room for two, a whiteboard, and I can draw on it? Best library ever.|Jinx: OK, fine, that's actually kind of cool.}
You named the problem, apologised once, and thanked her. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
