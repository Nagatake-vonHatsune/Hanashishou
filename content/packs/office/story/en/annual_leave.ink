// Hanashishou 話匠 — Office / Working with colleagues / The leave request
// Ask for annual leave in a busy month: propose dates, give a reason, offer a handover, and confirm.

VAR band = 2
VAR rel_lim = 0

=== al1_the_request ===
Your cousin is getting married in Melbourne. You want to take leave from the 14th to the 18th of next month. But next month is the busiest month for your team: the big product launch is on the 10th. #note: launch=the 10th
Mr Lim: Yes? You wanted to talk?
* {band <= 2} [Yes. Can I take leave from the 14th to the 18th next month? #tone: neutral #lvl: 1 #ladder: ask_leave #speak]
* {band <= 3} [Yes, Mr Lim. I'd like to take leave from the 14th to the 18th next month, for my cousin's wedding. #tone: warm #lvl: 2 #ladder: ask_leave #speak]
* {band >= 3} [Yes, thanks. I wanted to ask about taking leave from the 14th to the 18th next month. My cousin's getting married in Melbourne. #tone: warm #lvl: 3 #ladder: ask_leave #speak]
* {band == 4} [Thanks for making time. I was hoping to take annual leave from the 14th to the 18th next month; my cousin's getting married in Melbourne. #tone: warm #lvl: 4 #ladder: ask_leave #speak]
* [I'm going on holiday next month. #tone: blunt #lvl: 1]
  ~ rel_lim -= 1
  Mr Lim: You're... telling me, or asking me? #explain: ask_dont_announce
-
-> busy_loop

= busy_loop
{stopping:
- Mr Lim: Hmm. Next month is very busy. The launch, remember? #loop: busy #stretch #explain: ask_dont_announce
- Mr Lim: I'm worried about the launch week. #loop: busy #stretch
}
* [OK, never mind. #tone: neutral #lvl: 1]
  It's your cousin's wedding. Don't give up yet: show how the work will be covered. #explain: ask_dont_announce
  -> busy_loop
* [But I already bought the tickets. #tone: neutral #lvl: 1]
  Mr Lim: Already? Before asking? #explain: ask_dont_announce
  -> busy_loop
+ {band == 1} [I know. The launch is on the 10th. I go after it. Daniel can help. #tone: warm #lvl: 1 #ladder: propose_cover #speak]
  -> approved
+ {band <= 2} [I know. But the launch is on the 10th, and I'll leave after it. Daniel can cover my work. #tone: warm #lvl: 2 #ladder: propose_cover #speak]
  -> approved
+ {band >= 2} [I understand. The launch is on the 10th, so I'd be back from leave well after it. I'll do a full handover to Daniel before I go. #tone: warm #lvl: 3 #ladder: propose_cover #speak #vocab: handover]
  -> approved
+ {band >= 3} [That's fair. The dates fall after the launch on the 10th, so the crunch will be over. I'll make sure Daniel has a full handover before I go. #tone: warm #lvl: 4 #ladder: propose_cover #speak #vocab: crunch]
  -> approved

= approved
~ rel_lim += 1
Mr Lim: OK, after the launch is fine. Put it in the system, and copy me on the handover.
You proposed the dates, gave your reason, and showed how the work would be covered. #pattern: request #framework: propose_reason_confirm
-> DONE

=== al2_the_system ===
You open the leave system. Daniel stops by your desk.
Daniel: Mr Lim says you're off next month. Is that before or after the launch? When's the launch again?
-> launch_check

= launch_check
When is the launch? #recall: launch
* [The 14th]
  That's when your leave starts. Check your notes. #explain: check_notes
  -> launch_check
* [The 18th]
  That's when your leave ends. Check your notes. #explain: check_notes
  -> launch_check
+ [The 10th #correct]
  Daniel: The 10th. So you're here for it. Great.
  -> confirm

= confirm
Write the leave note in the system. Put it in order. #game: phrase_fit:leave_note
* {band <= 2} [Thank you, Daniel. I will give you my notes before I go. #tone: warm #lvl: 1 #ladder: thank_daniel #speak]
* {band <= 3} [Thanks, Daniel. I'll send you all my notes before I go. #tone: warm #lvl: 2 #ladder: thank_daniel #speak]
* {band >= 3} [Thanks, Daniel. I'll walk you through everything the week before, so nothing falls through the cracks. #tone: warm #lvl: 3 #ladder: thank_daniel #speak #vocab: fall through the cracks]
* {band == 4} [Daniel, you're a star. I'll walk you through it all the week before, and I'm bringing you something from Melbourne. #tone: warm #lvl: 4 #ladder: thank_daniel #speak #vocab: fall through the cracks]
-
Daniel: No problem. Have fun in Melbourne!
You confirmed the dates, gave the handover plan, and thanked your colleague. #pattern: request #framework: summarise_propose_check
-> DONE
