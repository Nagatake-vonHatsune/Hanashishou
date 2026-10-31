// Hanashishou 話匠 — Social Life / Catch-ups / Monday catch-up
// Small talk that calls back to an earlier conversation (the weekend hike), then a follow-up question loop.

VAR band = 2
VAR rel_aisyah = 0
VAR mem_hike_place = ""

=== mc1_how_was_it ===
Monday morning. You're queuing for coffee near the office when someone taps your shoulder. It's your friend Aisyah.
{mem_hike_place != "":
  Aisyah: Hey, you survived {mem_hike_place}! How are your legs today? #explain: callback_small_talk
- else:
  Aisyah: Hey! Long time no see. How was your weekend? #explain: callback_small_talk
}
* {band <= 2} [It was good. I was tired after. And you? #tone: neutral #lvl: 1 #ladder: share_weekend #speak]
* {band <= 3} [It was great, but my legs hurt today! How was your weekend? #tone: warm #lvl: 2 #ladder: share_weekend #speak]
  ~ rel_aisyah += 1
* {band >= 3} [Really good, thanks! The view was worth it, though my legs are complaining today. What about you? #tone: warm #lvl: 3 #ladder: share_weekend #speak]
  ~ rel_aisyah += 1
* {band == 4} [Loved it. The climb nearly finished me off, but the view made up for it. How about you? Anything fun? #tone: warm #lvl: 4 #ladder: share_weekend #speak #vocab: make up for]
  ~ rel_aisyah += 1
* [Fine. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Just "fine"? Come on, give me something! #explain: one_word_answers
-
Aisyah: I went to my cousin's wedding in Melaka. There was a whole table of kuih, I ate far too much! #note: wedding=Melaka #explain: msian_kuih #vocab: cousin
-> follow_loop

= follow_loop
{stopping:
- Aisyah: Anyway... #loop: follow_up #stretch #explain: follow_up_questions
- Aisyah: So yes, that was my weekend. #loop: follow_up #stretch
}
* [OK. #tone: neutral #lvl: 1]
  Aisyah: ...OK. Haha. #explain: follow_up_questions
  -> follow_loop
* [I don't like weddings. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Oh. Well, the food was good, at least. #explain: follow_up_questions
  -> follow_loop
+ {band == 1} [Oh, nice! What kuih did you eat? #tone: warm #lvl: 1 #ladder: follow_up_q #speak]
  -> warm_up
+ {band <= 2} [That sounds fun! Was it a big wedding? #tone: warm #lvl: 2 #ladder: follow_up_q #speak]
  -> warm_up
+ {band >= 2} [That sounds lovely! Which kuih was your favourite? I've only tried kuih lapis. #tone: warm #lvl: 3 #ladder: follow_up_q #speak]
  -> warm_up
+ {band >= 3} [Sounds like the best kind of wedding! Which one won you over? I'm still working my way through the kuih list. #tone: warm #lvl: 4 #ladder: follow_up_q #speak #vocab: win over]
  -> warm_up

= warm_up
~ rel_aisyah += 1
Aisyah: Onde-onde, definitely. The ones that burst when you bite them! Oh, my coffee's ready. Walk with me?
You answered with a detail, asked back, then followed up on her answer. That's how small talk keeps going. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== mc2_photos ===
You walk to the office together. Aisyah scrolls through her phone, looking for photos.
-> wedding_check

= wedding_check
Aisyah: Wait, where did I say the wedding was? I've been to three this year! #recall: wedding
* [Penang]
  Aisyah: No, not Penang. That was June! #explain: check_notes
  -> wedding_check
* [Ipoh]
  Aisyah: Ipoh? No... #explain: check_notes
  -> wedding_check
+ [Melaka #correct]
  Aisyah: Melaka, yes! See, you were listening.
  -> next_time

= next_time
Aisyah: We should do something again soon. Any ideas?
Warm up first: build a suggestion word by word. #game: sentence_builder:catchup_next_front
* {band <= 2} [Let's go to Melaka together next month! #tone: warm #lvl: 1 #ladder: next_plan #speak]
* {band <= 3} [Why don't we go to Melaka next month? You can show me the best kuih. #tone: warm #lvl: 2 #ladder: next_plan #speak]
* {band >= 3} [How about a day trip to Melaka next month? You could be my kuih guide. #tone: warm #lvl: 3 #ladder: next_plan #speak]
* {band == 4} [Fancy a day trip to Melaka next month? You'd make an excellent kuih guide, and I'll handle the driving. #tone: warm #lvl: 4 #ladder: next_plan #speak]
* [Maybe. #tone: neutral #lvl: 1]
  Aisyah: Maybe? You're hard to plan with! #explain: one_word_answers
-
{rel_aisyah >= 2: Aisyah: Deal! I'll make a list. See you at lunch!|Aisyah: OK, let me know. See you!}
You kept the chat going and turned it into a plan: answer, detail, ask back. #pattern: small_talk #framework: answer_detail_askback
-> DONE
