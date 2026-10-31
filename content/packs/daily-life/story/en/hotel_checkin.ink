// Hanashishou 話匠 — Daily Life / Travel / Checking in
// Check in at a hotel in Penang, ask for a quieter room, catch breakfast, and ask for a late check-out.

VAR band = 2
VAR rel_hotel = 0

=== h1_arrival ===
You arrive at a hotel in Penang for a weekend away. Guess: what will the front desk ask first? #predict: checkin_first #vocab: front desk
* [Your name or booking. #correct]
* [Where you're from.]
* [How long the drive was.]
-
Front desk: Good evening, welcome! Checking in?
* {band <= 2} [Yes. My name is Kenji Tanaka. #tone: neutral #lvl: 1 #ladder: check_in #speak]
* {band <= 3} [Yes, I have a booking under Tanaka. #tone: warm #lvl: 2 #ladder: check_in #speak #vocab: booking]
  ~ rel_hotel += 1
* {band >= 3} [Yes, I have a reservation for two nights, under Kenji Tanaka. #tone: warm #lvl: 3 #ladder: check_in #speak #vocab: reservation]
  ~ rel_hotel += 1
* {band == 4} [Good evening. Yes, I've got a reservation under Tanaka for two nights. I booked online last week. #tone: warm #lvl: 4 #ladder: check_in #speak #vocab: reservation]
  ~ rel_hotel += 1
* [Room. Tanaka. #tone: blunt #lvl: 1]
  ~ rel_hotel -= 1
  Front desk: ...Of course. Let me find your booking.
-
Front desk: Thank you, Mr Tanaka. Two nights. Breakfast is from 7 to 10.30am, on the first floor. #note: breakfast=7 to 10.30am
Front desk: Your room is on the third floor, right next to the lift. #explain: hotel_requests
-> room_loop

= room_loop
{stopping:
- Front desk: Is that room OK for you? #loop: room #stretch
- Front desk: Sorry, is there a problem with the room? #loop: room #stretch
}
* [OK. #tone: neutral #lvl: 1]
  You remember: you're a light sleeper, and lifts are noisy all night. Better to ask now. #explain: dont_agree_if_you_cant #vocab: light sleeper
  -> room_loop
* [No. Bad room. #tone: blunt #lvl: 1]
  ~ rel_hotel -= 1
  Front desk: I'm sorry. What's the problem with it?
  -> room_loop
+ {band == 1} [Can I have a quiet room, please? #tone: neutral #lvl: 1 #ladder: ask_room #speak]
  -> room
+ {band <= 2} [Sorry, is there a quieter room? I'm a light sleeper. #tone: warm #lvl: 2 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room
+ {band >= 2} [If possible, could I have a room away from the lift? I'm a light sleeper. #tone: warm #lvl: 3 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room
+ {band >= 3} [Would it be possible to have a room further from the lift, maybe on a higher floor? I'm a light sleeper. If not, that's fine. #tone: warm #lvl: 4 #ladder: ask_room #speak]
  ~ rel_hotel += 1
  -> room

= room
Front desk: No problem. Room 1208, on the twelfth floor, at the end of the corridor. Very quiet. #note: room=1208
Practise your request. Build it word by word. #game: sentence_builder:hotel_quiet_front
You asked for exactly what you needed, with a reason. #pattern: request #framework: order_item_detail
-> DONE

=== h2_morning ===
Next morning, you wake up at 10.15. You're hungry.
-> breakfast_check

= breakfast_check
Is breakfast still open? What time did the front desk say? #recall: breakfast
* [7 to 9.30am]
  You check your notes. It closes later than that. #explain: check_notes
  -> breakfast_check
* [6 to 10am]
  You check your notes. That's not right. #explain: check_notes
  -> breakfast_check
+ [7 to 10.30am #correct]
  You have fifteen minutes. You hurry downstairs.
  -> checkout

= checkout
Your bus leaves at 3pm, but check-out is at 12. You call the front desk.
* {band <= 2} [Can I check out at 1pm? #tone: neutral #lvl: 1 #ladder: late_checkout #speak]
* {band <= 3} [Hello, this is room 1208. Can I check out a little late, at 1pm? #tone: warm #lvl: 2 #ladder: late_checkout #speak #vocab: check out]
* {band >= 3} [Hi, this is room 1208. Would it be possible to have a late check-out, around 1pm? My bus isn't until 3. #tone: warm #lvl: 3 #ladder: late_checkout #speak #vocab: late check-out]
* {band == 4} [Hi, it's Mr Tanaka in 1208. I was wondering if a late check-out might be possible, say 1pm? My bus doesn't leave until 3. #tone: warm #lvl: 4 #ladder: late_checkout #speak #vocab: late check-out]
-
Front desk: Yes, 1pm is fine, no charge. Enjoy the rest of your stay!
You asked for one thing, said when, and gave the reason. #pattern: request #framework: request_reason_deadline
-> DONE
