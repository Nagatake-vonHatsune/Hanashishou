// Hanashishou 話匠 — Daily Life / Getting around / Asking the way (Starter)
// Ask a stranger the way to the station, check the directions, then thank her.

VAR band = 2
VAR rel_aunty = 0

=== ad1_the_question ===
You are new in this area. You need the LRT station, but your phone battery is dead. An aunty is waiting at the bus stop.
* {band <= 2} [Excuse me. Where is the LRT station? #tone: warm #lvl: 1 #ladder: ask_way #speak]
* {band <= 3} [Excuse me, sorry. Can you tell me the way to the LRT station? #tone: warm #lvl: 2 #ladder: ask_way #speak]
* {band >= 3} [Sorry to bother you. Could you tell me how to get to the LRT station? #tone: warm #lvl: 3 #ladder: ask_way #speak]
* {band == 4} [Sorry to bother you, but would you happen to know the way to the LRT station? My phone's just died. #tone: warm #lvl: 4 #ladder: ask_way #speak]
* [LRT where? #tone: blunt #lvl: 1]
  ~ rel_aunty -= 1
  Aunty: Aiyo, say "excuse me" first lah. #explain: ask_a_stranger
-
Aunty: LRT? Easy. Go straight, then turn left at the bank. About five minutes. #note: way=turn left at the bank #vocab: straight #vocab: turn
-> check_loop

= check_loop
{stopping:
- Aunty: You understand or not? #loop: check_way #stretch #explain: say_it_back
- Aunty: Tell me back. Where do you turn? #loop: check_way #stretch
}
* [Yes, yes. #tone: neutral #lvl: 1]
  Aunty: Sure ah? Many people get lost here.
  -> check_loop
* [Huh? #tone: blunt #lvl: 1]
  Aunty: I say again: straight, then left at the bank.
  -> check_loop
+ {band == 1} [Straight, then left at the bank? #tone: warm #lvl: 1 #ladder: check_way #speak]
  -> correct
+ {band <= 2} [So I go straight, and turn left at the bank? #tone: warm #lvl: 2 #ladder: check_way #speak]
  -> correct
+ {band >= 2} [Just to check: straight ahead, then left at the bank, right? #tone: warm #lvl: 3 #ladder: check_way #speak]
  -> correct
+ {band >= 3} [So I keep going straight and take a left at the bank. Have I got that right? #tone: warm #lvl: 4 #ladder: check_way #speak]
  -> correct

= correct
~ rel_aunty += 1
Aunty: Yes, correct! The station is next to the bank.
You said sorry, asked one clear question, and said the directions back. #pattern: clarification #framework: excuse_ask_thank
-> DONE

=== ad2_the_station ===
You walk straight. There is a school, a bank and a shop.
-> way_check

= way_check
Where do you turn? #recall: way
* [Turn right at the bank]
  Not right. Check your notes. #explain: check_notes
  -> way_check
* [Turn left at the school]
  Not the school. Check your notes. #explain: check_notes
  -> way_check
+ [Turn left at the bank #correct]
  -> found

= found
You find the station. On the platform, you see the aunty again!
Aunty: Eh, you found it!
* {band <= 2} [Yes! Thank you, aunty! #tone: warm #lvl: 1 #ladder: thank_stranger #speak]
* {band <= 3} [Yes, thank you so much! Your directions were very clear. #tone: warm #lvl: 2 #ladder: thank_stranger #speak #vocab: directions]
* {band >= 3} [I did, thanks to you! It was really easy to find. #tone: warm #lvl: 3 #ladder: thank_stranger #speak]
* {band == 4} [I did! Your directions were perfect; I'd have been completely lost without you. #tone: warm #lvl: 4 #ladder: thank_stranger #speak #vocab: directions]
* [Yes. #tone: blunt #lvl: 1]
  Aunty: Hmm. OK lor.
-
Aunty: Good, good. Take care!
Your friend is coming later. Send her the directions. Put the pieces in order. #game: phrase_fit:directions_message
You thanked her for exactly what she did. #pattern: thanks #framework: thank_specific_impact
-> DONE
