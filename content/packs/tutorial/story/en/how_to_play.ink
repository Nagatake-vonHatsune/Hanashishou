// Hanashishou 話匠 — Start here / How to play (tutorial)
// A short guided scene: Sifu Shishi-ou shows each feature as it appears (lines, choices, speaking, ladders,
// notepad, loops, recall, minigames, options, the Evaluator and Home).

VAR band = 2

=== t1_chat ===
Welcome to Hanashishou! This short practice shows you how everything works. Tap the 🦁 Why? chip under a line any time for an explanation in your language. #explain: tut_welcome
First, a guess. Many scenes start with a prediction like this. What do you think you'll do in this tutorial? #predict: tut_predict
* [Practise a short conversation. #correct]
* [Take a grammar test.]
* [Watch a video.]
-
Sifu: Hello, and welcome! I'm Sifu Shishi-ou. I'll be your guide today. #explain: tut_name
Sifu: Let's start simply. Say hello to me. #explain: tut_lines
* {band <= 2} [Hello. Nice to meet you. #tone: neutral #lvl: 1 #ladder: tut_greet #speak]
* {band <= 3} [Hello! Nice to meet you. I'm new here. #tone: warm #lvl: 2 #ladder: tut_greet #speak]
* {band >= 3} [Hi, nice to meet you! I've just started using Hanashishou. #tone: warm #lvl: 3 #ladder: tut_greet #speak]
* {band == 4} [Hi, it's a pleasure to meet you. I've just started, so I'm looking forward to the tour. #tone: warm #lvl: 4 #ladder: tut_greet #speak #vocab: pleasure]
* [Yeah, hi. #tone: blunt #lvl: 1]
  Sifu: Hmm. Short, and a little cold. Watch the tone labels! #explain: tut_tone
-
Sifu: Very good. You chose a line, said it out loud, and rated yourself. The card above shows the same idea at other levels. #explain: tut_choices
Sifu: Now, remember this: my favourite tea is jasmine tea. #note: tea=jasmine tea #explain: tut_notepad #vocab: favourite
-> ask_loop

= ask_loop
{stopping:
- Master: Now ask me a question back. People like it when you show interest. #loop: tut_ask #stretch #explain: tut_loop
- Master: Try again: ask me something about myself. #loop: tut_ask #stretch
}
* [OK. #tone: neutral #lvl: 1]
  Sifu: "OK" isn't a question! When the other person asks again, your answer hasn't worked yet. #explain: tut_loop
  -> ask_loop
* [I don't know. #tone: neutral #lvl: 1]
  Sifu: Don't worry. Any simple question will do.
  -> ask_loop
+ {band == 1} [How are you? #tone: warm #lvl: 1 #ladder: tut_ask_back #speak]
  -> asked
+ {band <= 2} [How long have you been a teacher? #tone: warm #lvl: 2 #ladder: tut_ask_back #speak]
  -> asked
+ {band >= 2} [What do you enjoy most about teaching? #tone: warm #lvl: 3 #ladder: tut_ask_back #speak]
  -> asked
+ {band >= 3} [I'm curious: what do you enjoy most about teaching, and how long have you been doing it? #tone: warm #lvl: 4 #ladder: tut_ask_back #speak #vocab: curious]
  -> asked

= asked
Sifu: Wonderful question! I love it when students find their own voice.
You greeted, answered, and asked back: the start of every good conversation. #pattern: small_talk #framework: greet_name_detail
-> DONE

=== t2_tools ===
Sifu: Now let's try the tools. First, a memory check.
-> tea_check

= tea_check
Sifu: What's my favourite tea? #recall: tea
* [Green tea]
  Sifu: Not quite. Your notepad 📝 at the top keeps the key details. Have a look! #explain: tut_recall
  -> tea_check
* [Teh tarik]
  Sifu: Ha! I do love teh tarik, but that's not what I said. #explain: tut_recall
  -> tea_check
+ [Jasmine tea #correct]
  Sifu: Exactly! Good listening.
  -> game

= game
Sifu: Next, a minigame. Build the sentence: tap the words in order. #game: sentence_builder:tut_builder_front #explain: tut_games
Sifu: Last, the buttons at the top. ⚙ changes options during a scene. Aa makes the text bigger. End finishes and shows your results. #explain: tut_options
Sifu: After every scene, the Evaluator shows your level and a next step. From Home you can also train vocabulary, play a random scene, collect frameworks and check your progress. #explain: tut_home
* {band <= 2} [Thank you. That was helpful. #tone: warm #lvl: 1 #ladder: tut_thanks #speak #vocab: helpful]
* {band <= 3} [Thank you! That was really helpful. #tone: warm #lvl: 2 #ladder: tut_thanks #speak #vocab: helpful]
* {band >= 3} [Thanks so much. That was really clear, and I feel ready to try a real scene. #tone: warm #lvl: 3 #ladder: tut_thanks #speak]
* {band == 4} [Thank you, that was a really clear introduction. I feel ready to jump into a real scene now. #tone: warm #lvl: 4 #ladder: tut_thanks #speak #vocab: jump into]
-
Sifu: One more thing: on the next screen, try the Level check. It takes about ten minutes, and I'll suggest the best level for you to start. #explain: tut_levelcheck
Sifu: You're ready. Go and practise, and remember: mistakes are how we learn.
You thanked someone for something specific. That's the end of the tutorial! #pattern: thanks #framework: thank_specific_impact
-> DONE
