// Hanashishou 話匠 — Home and Condo / Lift chat
// Small talk with a neighbour you've met before, a circular diversion, then the real question: your missing parcel.

VAR band = 2
VAR rel_hassan = 0
VAR mem_neighbour = ""

=== lc1_in_the_lift ===
Saturday afternoon. Your parcel tracker says "Delivered", with a photo of a door. It isn't your door. The door in the photo says 12-3C. #note: door=12-3C #vocab: parcel tracker
You step into the lift. Your neighbour is already inside.
{mem_neighbour != "":
  Mr Hassan: Ah, hello again! So, settling in OK? Did you work out the recycling? #explain: callback_small_talk
- else:
  Mr Hassan: Hello! I'm Hassan, from 12-3C. You're new on our floor, right? Settling in OK? #explain: callback_small_talk
}
* {band <= 2} [Yes, thank you. It's nice here. #tone: neutral #lvl: 1 #ladder: settling_in #speak]
* {band <= 3} [Yes, thanks! Everyone here is very friendly. #tone: warm #lvl: 2 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* {band >= 3} [Getting there, thanks! It's a lot quieter than my last place. #tone: warm #lvl: 3 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* {band == 4} [Slowly but surely, thanks. It's much quieter than my last place, which I'm very grateful for. #tone: warm #lvl: 4 #ladder: settling_in #speak]
  ~ rel_hassan += 1
* [Yes. #tone: blunt #lvl: 1]
  Mr Hassan: Ah... good, good. #explain: one_word_answers
-
-> drift

= drift
{stopping:
- Mr Hassan: Did you hear? Management wants to repaint the whole building. Pink! Can you imagine? #loop: steer #stretch #explain: diversions
- Mr Hassan: And the durian party on Level 5 last week! The smell reached the car park. #loop: steer #stretch
- Mr Hassan: Then the car park lights went out again. Third time this month! #loop: steer #stretch
- Mr Hassan: ...where was I? Ah yes, the pink paint. #loop: steer #stretch
}
* [Haha, really? #tone: neutral #lvl: 1]
  The lift passes Level 8. You still haven't asked about the parcel. #explain: steer_back_politely
  -> drift
* [Oh no. #tone: neutral #lvl: 1]
  The lift passes Level 6. Mr Hassan is just getting started. #explain: steer_back_politely
  -> drift
* [I don't care about the paint. #tone: blunt #lvl: 1]
  ~ rel_hassan -= 1
  Mr Hassan: Oh. OK. #explain: steer_back_politely
  -> drift
+ {band == 1} [Haha! By the way, did a parcel come to your door? #tone: warm #lvl: 1 #ladder: steer_back #speak]
  -> asked
+ {band <= 2} [Pink, wow! Oh, by the way, did a parcel come to your unit by mistake? #tone: warm #lvl: 2 #ladder: steer_back #speak]
  -> asked
+ {band >= 2} [Pink would be something! Speaking of deliveries, I think a parcel of mine went to your door by mistake. Have you seen it? #tone: warm #lvl: 3 #ladder: steer_back #speak #vocab: speaking of]
  -> asked
+ {band >= 3} [I'd pay to see that! Actually, that reminds me: I think my parcel was left at your door by mistake. Have you come across a small brown box? #tone: warm #lvl: 4 #ladder: steer_back #speak #vocab: come across]
  -> asked

= asked
~ rel_hassan += 1
Mr Hassan: A box? Yes! It was at my door this morning. I kept it inside so nobody would take it. Come, it's at my place.
You laughed along, used a bridge ("by the way") and asked your real question. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== lc2_the_parcel ===
You follow Mr Hassan along the corridor.
-> door_check

= door_check
Which door was in the delivery photo? #recall: door
* [12-3A]
  That's two doors down. Check your notes. #explain: check_notes
  -> door_check
* [12-3B]
  That's your own door. Check your notes. #explain: check_notes
  -> door_check
+ [12-3C #correct]
  12-3C: Mr Hassan's door. Mystery solved.
  -> thanks

= thanks
Mr Hassan hands you the box. Build your thank-you word by word. #game: sentence_builder:parcel_thanks_front
* {band <= 2} [Thank you very much! You are very kind. #tone: warm #lvl: 1 #ladder: thank_neighbour #speak]
* {band <= 3} [Thank you so much for keeping it safe! Can I bring you some coffee later? #tone: warm #lvl: 2 #ladder: thank_neighbour #speak]
* {band >= 3} [Thanks so much for taking it in; someone could easily have walked off with it. Let me bring you some kuih later. #tone: warm #lvl: 3 #ladder: thank_neighbour #speak]
* {band == 4} [I really appreciate you looking after it; it could easily have gone missing. Let me drop off some kuih later as a thank-you. #tone: warm #lvl: 4 #ladder: thank_neighbour #speak]
* [OK, thanks. #tone: neutral #lvl: 1]
  Mr Hassan: OK... no problem.
-
{rel_hassan >= 2: Mr Hassan: Anytime! And if they paint it pink, you're coming to the meeting with me.|Mr Hassan: No problem.}
You thanked him for something specific and offered something back. #pattern: thanks #framework: thank_specific_impact
-> DONE
