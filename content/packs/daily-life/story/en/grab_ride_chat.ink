// Hanashishou 話匠 — Daily Life / Getting around / The chatty driver
// Friendly small talk in a ride-hailing car; the driver keeps chatting as your turn comes up. Steer back in time.

VAR band = 2
VAR rel_driver = 0

=== gr1_small_talk ===
You're in a ride-hailing car on the way to a meeting. Your office is the tall blue building right after the petrol station. #note: landmark=petrol station #vocab: petrol station
Driver: So, where are you from? First time in KL? #explain: driver_small_talk
* {band <= 2} [I'm from Japan. I live here now. #tone: neutral #lvl: 1 #ladder: where_from #speak]
* {band <= 3} [I'm from Japan, but I've lived in KL for a year. #tone: warm #lvl: 2 #ladder: where_from #speak]
  ~ rel_driver += 1
* {band >= 3} [I'm from Japan, originally. I moved here about a year ago, so KL is starting to feel like home. #tone: warm #lvl: 3 #ladder: where_from #speak]
  ~ rel_driver += 1
* {band == 4} [Originally Japan, but I've been here a year now, long enough to have strong opinions about nasi lemak! #tone: warm #lvl: 4 #ladder: where_from #speak]
  ~ rel_driver += 1
* [Japan. #tone: blunt #lvl: 1]
  Driver: Oh. OK. #explain: one_word_answers
-
-> drift

= drift
{stopping:
- Driver: Japan! My daughter studies in Osaka. She says the trains are always on time. Always! #loop: steer #stretch #explain: diversions
- Driver: And the food! She sends me photos of ramen every night. I'm so hungry now. #loop: steer #stretch
- Driver: Next year I want to visit her. Is it very cold in winter? I have no proper jacket... #loop: steer #stretch
- Driver: ...sorry, sorry, I talk too much! Where were we? #loop: steer #stretch
}
* [Yes, that's true. #tone: neutral #lvl: 1]
  The petrol station is coming up fast. #explain: steer_back_politely
  -> drift
* [Haha. #tone: neutral #lvl: 1]
  You're getting close. The driver hasn't slowed down. #explain: steer_back_politely
  -> drift
* [Stop! Stop the car! #tone: blunt #lvl: 1]
  ~ rel_driver -= 1
  The driver brakes hard. A car behind you honks. #explain: steer_back_politely
  -> drift
+ {band == 1} [Sorry, my office is after the petrol station. Please turn left there. #tone: warm #lvl: 1 #ladder: direct_turn #speak]
  -> turned
+ {band <= 2} [Oh, sorry to interrupt! My office is just after the petrol station, on the left. #tone: warm #lvl: 2 #ladder: direct_turn #speak]
  -> turned
+ {band >= 2} [Sorry to cut in, but it's the blue building just after the petrol station. Could you keep left? #tone: warm #lvl: 3 #ladder: direct_turn #speak #vocab: cut in]
  -> turned
+ {band >= 3} [Sorry, hold that thought! It's the blue tower just past the petrol station, so if you could keep left, that would be perfect. #tone: warm #lvl: 4 #ladder: direct_turn #speak #vocab: hold that thought]
  -> turned

= turned
~ rel_driver += 1
Driver: Ah, yes, yes! Good thing you told me. Left lane, OK.
You interrupted politely, gave the landmark, and said what you needed. #pattern: steer_back #framework: acknowledge_bridge_return
-> DONE

=== gr2_the_turn ===
The car slows down near the building.
-> landmark_check

= landmark_check
Driver: So, here? Or after the next one? #recall: landmark
* [After the mosque]
  You look around. There's no mosque here. Check your notes. #explain: check_notes
  -> landmark_check
* [After the mall]
  The mall is the other way. Check your notes. #explain: check_notes
  -> landmark_check
+ [Right after the petrol station #correct]
  Driver: Right after the petrol station. Got it.
  -> goodbye

= goodbye
Ask him to stop. Build it word by word. #game: sentence_builder:ride_stop_front
* {band <= 2} [Thank you! Good luck with your trip to Osaka! #tone: warm #lvl: 1 #ladder: end_ride #speak]
* {band <= 3} [Thanks for the ride! I hope you enjoy Osaka. Buy a warm jacket! #tone: warm #lvl: 2 #ladder: end_ride #speak]
* {band >= 3} [Thanks so much, that was a fun ride. Say hi to your daughter, and don't forget a proper jacket for winter! #tone: warm #lvl: 3 #ladder: end_ride #speak]
* {band == 4} [Thanks, I enjoyed the chat. Have a wonderful trip, and do pack a proper jacket; Osaka winters are no joke. #tone: warm #lvl: 4 #ladder: end_ride #speak]
* [Bye. #tone: neutral #lvl: 1]
  Driver: OK, bye.
-
{rel_driver >= 2: Driver: Haha, thank you! Have a good meeting! Five stars, OK?|Driver: OK, thank you.}
You ended warmly and remembered something he told you. #pattern: thanks #framework: thank_specific_impact
-> DONE
