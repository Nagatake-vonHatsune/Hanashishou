// Hanashishou 話匠 — Office / Small talk / Coffee with the chairperson (Core)
// Small talk with the chairperson at the coffee machine: let her go first, answer "What are you working on?" with one clear thing, then confirm her request.

VAR band = 2
VAR rel_chair = 0

=== ac1_the_pantry ===
3 pm, the office pantry. You're next at the coffee machine. Then you notice who is waiting behind you: the chairperson herself.
* {band <= 2} [Please, you go first. #tone: warm #lvl: 1 #ladder: offer_turn #speak]
* {band <= 3} [Please go ahead, Madam Chair. #tone: warm #lvl: 2 #ladder: offer_turn #speak #vocab: go ahead]
* {band >= 3} [Oh, please go ahead. I'm not in a rush. #tone: warm #lvl: 3 #ladder: offer_turn #speak #vocab: in a rush]
* {band == 4} [Please, after you, Madam Chair. I'm in no rush at all. #tone: warm #lvl: 4 #ladder: offer_turn #speak]
* [I'm first. #tone: blunt #lvl: 1]
  ~ rel_chair -= 1
  Chairperson: ...Indeed you are. #explain: let_them_go_first
-
Chairperson: Thank you. You're in the product team, aren't you?
-> project_loop

= project_loop
{stopping:
- Chairperson: So, what are you working on these days? #loop: project #stretch #explain: answer_with_one_thing
- Chairperson: Hm. And the main thing you're working on? #loop: project #stretch
}
* [Many things. #tone: neutral #lvl: 1]
  Chairperson: "Many things" tells me nothing. Pick one. #explain: answer_with_one_thing
  -> project_loop
* [Just normal work. #tone: neutral #lvl: 1]
  Chairperson: There is no such thing as normal work.
  -> project_loop
+ {band == 1} [The new booking app. I test it. #tone: warm #lvl: 1 #ladder: say_project #speak]
  -> request
+ {band <= 2} [I'm testing the new booking app. We launch next month. #tone: warm #lvl: 2 #ladder: say_project #speak #vocab: launch]
  -> request
+ {band >= 2} [Mainly the new booking app. I'm running the user tests before the launch next month. And you, a busy week? #tone: warm #lvl: 3 #ladder: say_project #speak #vocab: launch]
  -> request
+ {band >= 3} [Mostly the new booking app: I'm running the user tests ahead of next month's launch. Has it been a busy week for you? #tone: warm #lvl: 4 #ladder: say_project #speak]
  -> request

= request
~ rel_chair += 1
Chairperson: Busy as always. Next month... good. Send me a one-page update by Friday. #note: update=a one-page update by Friday
She takes her coffee and leaves. You answered with one clear thing, added a detail, and asked back. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== ac2_the_corridor ===
Thursday afternoon. You pass the chairperson in the corridor.
Chairperson: Ah. My update.
-> update_check

= update_check
What did the chairperson ask for? #recall: update
* [A two-page report by Monday]
  Shorter, and sooner. Check your notes. #explain: check_notes
  -> update_check
* [A one-page update by Thursday]
  It's Thursday already: that's not the day. Check your notes. #explain: check_notes
  -> update_check
+ [A one-page update by Friday #correct]
  -> confirm

= confirm
* {band <= 2} [Yes. One page, by Friday. #tone: warm #lvl: 1 #ladder: confirm_update #speak]
* {band <= 3} [Yes, I'll send you the one-page update by Friday. #tone: warm #lvl: 2 #ladder: confirm_update #speak]
* {band >= 3} [Yes, it's on track; you'll have the one-page update by Friday morning. #tone: warm #lvl: 3 #ladder: confirm_update #speak #vocab: on track]
* {band == 4} [It's well on track; I'll have the one-page update in your inbox first thing on Friday. #tone: warm #lvl: 4 #ladder: confirm_update #speak #vocab: on track]
* [Yes, yes. #tone: blunt #lvl: 1]
  Chairperson: Two yeses sound like a no.
-
Chairperson: Good. I'll read it on the train.
Reply to her later. Build it word by word. #game: sentence_builder:chair_reply_front
Now write the update. Put the parts in order. #game: phrase_fit:chair_update_email
You repeated the request back: what, how long, and by when. #pattern: clarification #framework: summarise_and_check
-> DONE
