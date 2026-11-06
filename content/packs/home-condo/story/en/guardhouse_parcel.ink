// Hanashishou 話匠 — Home and Condo / Living in a condo / A parcel at the guardhouse (Starter)
// Collect a parcel: give your unit number clearly, then check that you got everything.

VAR band = 2
VAR rel_guard = 0

=== gp1_the_parcel ===
Your phone beeps: "Your parcel was delivered to the guardhouse." You walk down after dinner.
Guard: Yes? Can I help?
* {band <= 2} [Hello. My parcel is here. Can I take it? #tone: warm #lvl: 1 #ladder: ask_parcel #speak]
* {band <= 3} [Hi, I think my parcel is here. Can I collect it? #tone: warm #lvl: 2 #ladder: ask_parcel #speak #vocab: collect]
* {band >= 3} [Hi, I got a message that my parcel was dropped off here. Could I collect it? #tone: warm #lvl: 3 #ladder: ask_parcel #speak #vocab: collect]
* {band == 4} [Hi there, I got a notification that a parcel was left here for me. Would I be able to pick it up? #tone: warm #lvl: 4 #ladder: ask_parcel #speak #vocab: notification]
* [Parcel. Give me. #tone: blunt #lvl: 1]
  ~ rel_guard -= 1
  Guard: Give you what? Whose parcel? #explain: give_your_unit
-
-> unit_loop

= unit_loop
{stopping:
- Guard: OK. Which unit? #loop: unit #stretch #explain: give_your_unit
- Guard: I need the unit number, boss. #loop: unit #stretch
}
* [The tall building. #tone: neutral #lvl: 1]
  Guard: We have four tall buildings here!
  -> unit_loop
* [My name is on it. #tone: neutral #lvl: 1]
  Guard: Got one hundred parcels here. Unit number, please.
  -> unit_loop
+ {band == 1} [Unit B-12-3. #tone: warm #lvl: 1 #ladder: give_unit #speak #vocab: unit]
  -> found
+ {band <= 2} [It's for Unit B-12-3, please. #tone: warm #lvl: 2 #ladder: give_unit #speak #vocab: unit]
  -> found
+ {band >= 2} [It's for Unit B-12-3. That's Block B, twelfth floor. #tone: warm #lvl: 3 #ladder: give_unit #speak #vocab: unit]
  -> found
+ {band >= 3} [It should be under Unit B-12-3; that's Block B, twelfth floor, unit three. #tone: warm #lvl: 4 #ladder: give_unit #speak #vocab: unit]
  -> found

= found
~ rel_guard += 1
Guard: B-12-3... yes! You have two parcels: one big box, one small box. #note: parcels=two parcels
You gave the one detail he needed, clearly. #pattern: request #framework: what_where_how
-> DONE

=== gp2_the_boxes ===
The guard gives you the big box. Then he sits down again.
-> parcel_check

= parcel_check
How many parcels do you have? #recall: parcels
* [One parcel]
  He said more. Check your notes. #explain: check_notes
  -> parcel_check
* [Three parcels]
  He said fewer. Check your notes. #explain: check_notes
  -> parcel_check
+ [Two parcels #correct]
  -> second

= second
* {band <= 2} [Sorry. I have two parcels, right? #tone: warm #lvl: 1 #ladder: ask_second #speak]
* {band <= 3} [Excuse me, I think there are two parcels. Where is the small one? #tone: warm #lvl: 2 #ladder: ask_second #speak]
* {band >= 3} [Sorry, I think there were two parcels for me: a big box and a small one? #tone: warm #lvl: 3 #ladder: ask_second #speak]
* {band == 4} [Sorry, just checking: I think there should be two, the big box and a smaller one? #tone: warm #lvl: 4 #ladder: ask_second #speak]
* [Where's my other one? #tone: blunt #lvl: 1]
  Guard: Aiyo, relax, I'm looking.
-
Guard: Ah yes, sorry! Small one here. Have a good night!
Say goodnight to the guard. Build it word by word, from the end. #game: sentence_builder:guard_goodnight_back
You reminded him what he said and asked for one clear thing. #pattern: request #framework: acknowledge_remind_ask
-> DONE
