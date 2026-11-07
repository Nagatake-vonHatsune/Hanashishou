// Hanashishou 話匠 — Office / Small talk / Pantry banter (Core)
// Light teasing: take a compliment without running yourself down, tease back, and laugh it off when the joke is on you.

VAR band = 2
VAR rel_daniel = 0

=== pb1_the_new_shirt ===
Monday, 8.50am. You're making coffee in the pantry, wearing a new batik shirt. Daniel from Sales walks in. #vocab: compliment
Daniel: Wah, so stylo today! New shirt ah? #explain: banter
* {band <= 2} [Thank you! Yes, it's new. #tone: warm #lvl: 1 #ladder: take_compliment #speak]
* {band <= 3} [Thanks! I got it at the weekend. #tone: warm #lvl: 2 #ladder: take_compliment #speak]
* {band >= 3} [Ha, thanks! I finally treated myself at the weekend. #tone: warm #lvl: 3 #ladder: take_compliment #speak]
* {band == 4} [Thanks, that's kind of you! It was a weekend impulse buy, so I'm glad it passes the test. #tone: warm #lvl: 4 #ladder: take_compliment #speak]
* [No, no, it's ugly. Very cheap. #tone: neutral #lvl: 1]
  Daniel: Eh, don't say like that! It looks good what. #explain: take_compliment
-
Daniel: So dressed up on a Monday... got date after work, is it? #explain: msian_is_it
-> tease_loop

= tease_loop
{stopping:
- Daniel: Come on, tell me. Who's the lucky one? #loop: tease #stretch #explain: banter
- Daniel: Hmm, no answer... very suspicious. 😏 #loop: tease #stretch
- Daniel: OK, OK, I'll find out at lunch. #loop: tease #stretch
}
* [Haha. #tone: neutral #lvl: 1]
  Daniel keeps grinning and waits. A laugh alone doesn't end the joke. #explain: one_word_answers
  -> tease_loop
* [No. I have no date. I bought this shirt because my old one was torn, and... #tone: neutral #lvl: 2]
  Daniel: Wah, so serious! Relax, I'm only joking. #explain: banter
  -> tease_loop
* [That's not funny. Please stop. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Oh... sorry, sorry. Just kidding. #explain: banter
  -> tease_loop
+ {band == 1} [No date! Only work. And you? Nice weekend? #tone: warm #lvl: 1 #ladder: tease_back #speak]
  -> lunch_news
+ {band <= 2} [Haha, no date, just a meeting with Mr Lim! How about you? Good weekend? #tone: warm #lvl: 2 #ladder: tease_back #speak]
  -> lunch_news
+ {band >= 2} [Ha! My only date is with Mr Lim at ten. What about you? You look very relaxed for a Monday. #tone: warm #lvl: 3 #ladder: tease_back #speak]
  -> lunch_news
+ {band >= 3} [I wish! My big date is the ten o'clock budget review. Anyway, look who's talking: you're suspiciously cheerful for a Monday. #tone: warm #lvl: 4 #ladder: tease_back #speak]
  -> lunch_news

= lunch_news
~ rel_daniel += 1
Daniel: Haha, OK, you got me. Good weekend, thanks!
Mei Ling: Ah, there you both are! Team lunch is on Friday, 12.30, at the mamak downstairs. Daniel's treat, because he won the sales contest! #note: lunch=Friday, 12.30
Daniel: Eh, who said my treat?! 😂
You answered the joke lightly, then turned the conversation back to him. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== pb2_just_joking ===
Friday, 11.45am. Daniel stops at your desk with a serious face.
Daniel: Bad news. Lunch is cancelled. Mr Lim says everyone must work through.
* [What? Really? But Mei Ling said... #tone: neutral #lvl: 1]
* [That's so unfair! #tone: blunt #lvl: 1]
-
Daniel: Hahaha, your face! I'm just pulling your leg. Lunch is still on. #vocab: pull someone's leg #explain: pulling_leg
-> lunch_check

= lunch_check
So when is the team lunch? #recall: lunch
* [Friday, 1pm]
  Close, but a little earlier. Check your notes. #explain: check_notes
  -> lunch_check
* [Thursday, 12.30]
  Right time, wrong day. Check your notes. #explain: check_notes
  -> lunch_check
+ [Friday, 12.30 #correct]
  -> laugh

= laugh
Daniel is still grinning at you.
* {band <= 2} [Haha, you got me! See you at 12.30. #tone: warm #lvl: 1 #ladder: laugh_it_off #speak]
* {band <= 3} [Ha, you got me there! OK, see you at the mamak at 12.30. #tone: warm #lvl: 2 #ladder: laugh_it_off #speak]
* {band >= 3} [Ha, you really had me for a second! Fine, but since it's your treat, I'm ordering two teh tarik. #tone: warm #lvl: 3 #ladder: laugh_it_off #speak]
* {band == 4} [OK, you had me there, well played. After that performance, though, lunch is definitely on you. #tone: warm #lvl: 4 #ladder: laugh_it_off #speak]
* [That was not funny at all. #tone: blunt #lvl: 1]
  ~ rel_daniel -= 1
  Daniel: Aiyo, sorry lah. Don't take it to heart.
-
{rel_daniel >= 1:
  Daniel: Hahaha, deal! 😄
- else:
  Daniel: OK lah, see you there.
}
Before you go, put Daniel's joke together, starting from the end. #game: sentence_builder:banter_back
You showed you could take a joke and give one back. That's what banter is for. #pattern: small_talk #framework: answer_detail_askback
-> DONE
