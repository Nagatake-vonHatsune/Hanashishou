// Hanashishou 話匠 — Home and Condo / Living in a condo / The new neighbour
// You've just moved in: introduce yourself to a neighbour, then ask how rubbish and recycling work.

VAR band = 2
VAR rel_hassan = 0

=== nb1_hello ===
You moved into unit 12-3A last week. In the lift lobby, you meet the neighbour from 12-3C. Guess: what's a good way to start? #predict: greet_first #vocab: lift lobby
* [Greet them, then say your name and unit. #correct]
* [Ask about the rubbish rules straight away.]
* [Just nod and wait for the lift.]
-
Mr Hassan: Oh, hello! You're the new one in 12-3A, is it? #explain: msian_is_it
* {band <= 2} [Hello. I'm Kenji. I live in 12-3A. #tone: neutral #lvl: 1 #ladder: introduce_self #speak]
* {band <= 3} [Hello, yes, I'm Kenji. I just moved into 12-3A. Nice to meet you. #tone: warm #lvl: 2 #ladder: introduce_self #speak #vocab: move in]
  ~ rel_hassan += 1
* {band >= 3} [Hi, yes, that's me. I'm Kenji. I moved into 12-3A last week. Nice to meet you. #tone: warm #lvl: 3 #ladder: introduce_self #speak]
  ~ rel_hassan += 1
* {band == 4} [Hi, yes, I'm Kenji. I moved into 12-3A last week, so I'm still finding my way around. Nice to meet you. #tone: warm #lvl: 4 #ladder: introduce_self #speak #vocab: find my way around]
  ~ rel_hassan += 1
* [Yes. #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Mr Hassan: ...OK. Welcome, then.
-
Mr Hassan: I'm Hassan, from 12-3C. Welcome! So, where are you from? #note: neighbour=Hassan #remember: neighbour=Hassan #explain: small_talk_questions
* {band <= 2} [I'm from Japan. I work in KL. #tone: neutral #lvl: 1 #ladder: small_talk_answer #speak]
* {band <= 3} [I'm from Osaka, in Japan. I work at a company near KL Sentral. #tone: warm #lvl: 2 #ladder: small_talk_answer #speak]
* {band >= 3} [I'm from Osaka. I came over for work, at an office near KL Sentral. How about you? #tone: warm #lvl: 3 #ladder: small_talk_answer #speak #vocab: how about you]
* {band == 4} [Osaka, originally. I came over with my company about a month ago. Have you lived here long? #tone: warm #lvl: 4 #ladder: small_talk_answer #speak #vocab: originally]
-
Mr Hassan: Oh, Japan, nice! I've been here five years. If you need anything, just ask, OK?
You said hello, gave your name and one detail, and kept the talk going. #pattern: small_talk #framework: greet_name_detail
-> DONE

=== nb2_rubbish ===
That evening, your kitchen bin is full, and you can't find where the rubbish goes. You message Mr Hassan. #vocab: rubbish
Mr Hassan: Hi Kenji! What's up?
-> rubbish_loop

= rubbish_loop
{stopping:
- Mr Hassan: Need help with something? #loop: rubbish #stretch
- Mr Hassan: Sorry, I'm not sure what you need. The rubbish chute, or recycling? #loop: rubbish #stretch #vocab: recycling
}
* [Rubbish. Where? #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Mr Hassan: Normal rubbish or recycling? #explain: vague_home
  -> rubbish_loop
* [So sorry to disturb you so late! So sorry! #tone: formal #lvl: 1]
  Mr Hassan: No problem lah, it's only 8pm! What do you need? #explain: apology_brief
  -> rubbish_loop
+ {band == 1} [Where do I put my rubbish? #tone: neutral #lvl: 1 #ladder: ask_rules #speak]
  -> rules
+ {band <= 2} [Sorry to bother you. Where do I throw my rubbish? #tone: warm #lvl: 2 #ladder: ask_rules #speak]
  ~ rel_hassan += 1
  -> rules
+ {band >= 2} [Sorry to bother you. Could you tell me where the rubbish goes, and how recycling works here? #tone: warm #lvl: 3 #ladder: ask_rules #speak]
  ~ rel_hassan += 1
  -> rules
+ {band >= 3} [Sorry to bother you. I'm still figuring out the building: where should the rubbish go, and is there a day for recycling? #tone: warm #lvl: 4 #ladder: ask_rules #speak #vocab: figure out]
  ~ rel_hassan += 1
  -> rules

= rules
Mr Hassan: Normal rubbish goes in the chute, next to the lift. Recycling goes in the blue bins downstairs. They collect it on Tuesday. #note: rubbish=the chute #note: recycling=Tuesday #explain: condo_rubbish #vocab: chute
-> day_check

= day_check
On Monday night you have a bag of bottles. Which day is recycling collected? #recall: recycling
* [Thursday]
  You check your notes. That's not what Mr Hassan said. #explain: check_notes
  -> day_check
* [Saturday]
  You check your notes. That's not what Mr Hassan said. #explain: check_notes
  -> day_check
+ [Tuesday #correct]
  Right: Tuesday, tomorrow. You take the bottles down tonight.
  -> thanks

= thanks
Send Mr Hassan a thank-you message. Build it word by word. #game: sentence_builder:neighbour_thanks_front
{rel_hassan >= 2: Mr Hassan: Anytime! See you around, Kenji.|Mr Hassan: OK. See you around.} #vocab: see you around
You said sorry for interrupting, asked one clear question, and thanked him. #pattern: clarification #framework: excuse_ask_thank
-> DONE
