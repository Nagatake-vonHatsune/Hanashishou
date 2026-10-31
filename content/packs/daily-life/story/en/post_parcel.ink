// Hanashishou 話匠 — Daily Life / Errands / Posting a parcel
// Send a parcel home to Japan: what's inside, where it goes, how fast. Then follow it up by phone.

VAR band = 2
VAR rel_post = 0

=== p1_counter ===
You're sending a box of snacks and books to your family in Japan. At the post office, guess what the clerk will ask first. #predict: parcel_first
* [Where it's going, and what's inside. #correct]
* [What your job is.]
* [How old the books are.]
-
Clerk: Next! Sending a parcel? Where to? #vocab: parcel
* {band <= 2} [To Japan, please. #tone: neutral #lvl: 1 #ladder: send_parcel #speak]
* {band <= 3} [Yes, I'd like to send this parcel to Japan, please. #tone: warm #lvl: 2 #ladder: send_parcel #speak]
  ~ rel_post += 1
* {band >= 3} [Hi, I'd like to send this to Japan, please. It's snacks and books. #tone: warm #lvl: 3 #ladder: send_parcel #speak #vocab: snacks]
  ~ rel_post += 1
* {band == 4} [Hi, I'd like to send this parcel to Osaka, Japan, please. It's just snacks and a few books, nothing fragile. #tone: warm #lvl: 4 #ladder: send_parcel #speak #vocab: fragile]
  ~ rel_post += 1
* [Japan. Fast. #tone: blunt #lvl: 1]
  ~ rel_post -= 1
  Clerk: OK... what's inside?
  You tell the clerk: snacks and books.
-
Clerk: Air or surface? Air is about one week, RM98. Surface is about two months, RM45. #note: air=one week #explain: air_surface #vocab: by air #vocab: surface mail
-> speed_loop

= speed_loop
{stopping:
- Clerk: So, air or surface? #loop: speed #stretch
- Clerk: Which one you want, boss? Air or surface? #loop: speed #stretch #explain: msian_boss
}
* [The cheap one is fast? #tone: neutral #lvl: 1]
  Clerk: No lah, the cheap one is slow. Two months. #explain: dont_fake_understanding
  -> speed_loop
* [Whatever. #tone: blunt #lvl: 1]
  ~ rel_post -= 1
  Clerk: I can't choose for you, boss.
  -> speed_loop
+ {band == 1} [Air, please. #tone: neutral #lvl: 1 #ladder: choose_speed #speak]
  -> form
+ {band <= 2} [Air, please. My family needs it soon. #tone: warm #lvl: 2 #ladder: choose_speed #speak]
  -> form
+ {band >= 2} [I'll go with air, please. The snacks might expire if it takes two months. #tone: warm #lvl: 3 #ladder: choose_speed #speak #vocab: expire]
  -> form
+ {band >= 3} [Air, please. Two months is a bit long: some of the snacks would expire by then. #tone: warm #lvl: 4 #ladder: choose_speed #speak #vocab: expire]
  -> form

= form
Clerk: OK, fill in this customs form: what's inside, how many, and the value. #explain: customs_form #vocab: customs form
Write the contents line. Build it word by word. #game: sentence_builder:parcel_contents_front
Clerk: Done. Your tracking number is EM 0427 MY. #note: tracking=EM 0427 MY #vocab: tracking number
You said what you were sending, where to, and how fast. #pattern: request #framework: what_where_how
-> DONE

=== p2_follow_up ===
Ten days later, your mother says the parcel hasn't arrived. You call the post office.
Clerk: Pos Malaysia, good morning. How can I help?
* {band <= 2} [My parcel is not there. #tone: neutral #lvl: 1 #ladder: follow_up #speak]
* {band <= 3} [Hello, I sent a parcel to Japan, but it hasn't arrived yet. #tone: warm #lvl: 2 #ladder: follow_up #speak]
* {band >= 3} [Hi, I sent a parcel to Japan by air ten days ago, and it still hasn't arrived. Could you check where it is? #tone: warm #lvl: 3 #ladder: follow_up #speak]
* {band == 4} [Hi, I'm following up on a parcel I sent to Japan by air ten days ago. It hasn't arrived yet. Could you check its status? #tone: warm #lvl: 4 #ladder: follow_up #speak #vocab: follow up #vocab: status]
-
-> tracking_check

= tracking_check
Clerk: Sure. What's the tracking number? #recall: tracking
* [EM 0472 MY]
  Clerk: Sorry, I can't find that one. #explain: check_notes
  -> tracking_check
* [ME 0427 MY]
  Clerk: Hmm, that number doesn't exist. #explain: check_notes
  -> tracking_check
+ [EM 0427 MY #correct]
  Clerk: OK, found it. It's at customs in Osaka. It should be delivered in two days. #note: delivery=in two days
  -> done

= done
You message your mother: it should arrive in two days.
You said what the problem was, gave the key detail, and found out what happens next. #pattern: complaint #framework: problem_place_time
-> DONE
