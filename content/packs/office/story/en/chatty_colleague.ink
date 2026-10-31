// Hanashishou 話匠 — Office / Small talk / The chatty colleague
// A diversion loop: your colleague keeps drifting to other topics. Acknowledge, bridge, and steer back to the form.

VAR band = 2
VAR rel_meiling = 0
VAR mem_dinner_place = ""

=== cc1_the_form ===
Wednesday, 4.15pm. Your leave form needs your team lead's signature, and HR only accepts forms until 5pm today. Your team lead is Mei Ling. #note: deadline=5pm #vocab: leave form
{mem_dinner_place != "":
  Mei Ling: Hey! Wasn't the food at {mem_dinner_place} amazing on Friday? I'm still thinking about the sambal. #explain: callback_small_talk
- else:
  Mei Ling: Hey! Haven't seen you all week. How are things?
}
* {band <= 2} [Hi! Yes, it was good. Can you sign my leave form, please? #tone: neutral #lvl: 1 #ladder: ask_signature #speak]
* {band <= 3} [Hi! It was great. Sorry to rush, but could you sign my leave form? HR needs it today. #tone: warm #lvl: 2 #ladder: ask_signature #speak]
* {band >= 3} [It really was! Sorry to jump straight in, but could you sign my leave form? HR needs it by five today. #tone: warm #lvl: 3 #ladder: ask_signature #speak]
* {band == 4} [It was! I'd love to chat, but I'm racing the clock: could you sign my leave form? HR closes the window at five. #tone: warm #lvl: 4 #ladder: ask_signature #speak #vocab: race the clock]
-
Mei Ling: Sure, sure, pass it here. Oh! Did I tell you I'm going to Japan next month? #explain: diversions
-> drift

= drift
{stopping:
- Mei Ling: Tokyo first, then Kyoto. I've made a spreadsheet of every ramen shop. Every single one. #loop: steer #stretch #explain: diversions
- Mei Ling: Oh, and my cat! My neighbour will feed her, but she hates strangers. Look, here's a photo. #loop: steer #stretch
- Mei Ling: Wait, have you had lunch? There's a new nasi lemak place downstairs... #loop: steer #stretch
- Mei Ling: ...so anyway, where was I? #loop: steer #stretch
}
* [Wow, nice. #tone: neutral #lvl: 1]
  The clock says 4.30pm. The form is still in your hand. #explain: steer_back_politely
  -> drift
* [Hmm. #tone: neutral #lvl: 1]
  Mei Ling keeps talking. The form is still unsigned. #explain: steer_back_politely
  -> drift
* [Can we stop talking about Japan? #tone: blunt #lvl: 1]
  ~ rel_meiling -= 1
  Mei Ling: Oh. Sorry for being boring. #explain: steer_back_politely
  -> drift
+ {band == 1} [That sounds fun! But first, can you sign my form? #tone: warm #lvl: 1 #ladder: steer_back #speak]
  -> signed
+ {band <= 2} [Wow, I want to hear about it! But first, could you sign my form? HR needs it by 5. #tone: warm #lvl: 2 #ladder: steer_back #speak]
  -> signed
+ {band >= 2} [That sounds amazing; tell me everything at lunch? Before I forget, could you sign the form? HR needs it by five. #tone: warm #lvl: 3 #ladder: steer_back #speak]
  -> signed
+ {band >= 3} [I'd love the full ramen tour, maybe over lunch tomorrow? Just so I don't miss HR's five o'clock cut-off, could you sign this first? #tone: warm #lvl: 4 #ladder: steer_back #speak #vocab: cut-off]
  -> signed

= signed
~ rel_meiling += 1
Mei Ling: Oh my goodness, yes, the form! Sorry, I get carried away. There. Signed. #explain: steer_back_politely
You showed interest, made a bridge ("before I forget"), and came back to your point. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== cc2_back_on_track ===
4.40pm. You're walking to HR.
-> deadline_check

= deadline_check
What time does HR stop accepting forms today? #recall: deadline
* [4pm]
  That would already be too late. Check your notes. #explain: check_notes
  -> deadline_check
* [6pm]
  A bit later than that, you'd miss it. Check your notes. #explain: check_notes
  -> deadline_check
+ [5pm #correct]
  5pm. You've got twenty minutes. Easy.
  -> lunch

= lunch
Later, Mei Ling messages you: "Sorry again for the travel talk 😅". Put a friendly steer-back reply in order, for next time. #game: phrase_fit:steer_back_order
* {band <= 2} [No problem! Tell me about Japan at lunch tomorrow. #tone: warm #lvl: 1 #ladder: offer_later #speak]
* {band <= 3} [No worries at all! I really want to hear about Japan. Lunch tomorrow? #tone: warm #lvl: 2 #ladder: offer_later #speak]
* {band >= 3} [Don't apologise, I was genuinely interested! Lunch tomorrow? I want the full ramen spreadsheet. #tone: warm #lvl: 3 #ladder: offer_later #speak]
* {band == 4} [Not at all, I was only rushing because of HR. Lunch tomorrow? I expect a full briefing on that ramen spreadsheet. #tone: warm #lvl: 4 #ladder: offer_later #speak]
-
{rel_meiling >= 1: Mei Ling: Deal! I'll bring the spreadsheet. 😄|Mei Ling: OK, maybe.}
You came back to her topic later, so steering back didn't feel like brushing her off. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE
