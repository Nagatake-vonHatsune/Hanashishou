// Hanashishou 話匠 — Social Life / Friends / Weekend plans
// A friend invites you hiking on a day you can't make: suggest another day, agree a time, then message when you're late.

VAR band = 2
VAR rel_aisyah = 0

=== w1_invite ===
Thursday evening. A message arrives from your friend Aisyah. #vocab: weekend
Aisyah: Hey! Want to go hiking at Bukit Gasing on Sunday morning? A few of us are going. #explain: msian_hiking #vocab: hiking
You'd love to go, but on Sunday morning you have a video call with your family in Japan.
* {band <= 2} [Sorry, I can't on Sunday. Saturday is OK. #tone: neutral #lvl: 1 #ladder: counter_offer #speak]
* {band <= 3} [Sounds fun, but I'm busy on Sunday. Can we go on Saturday? #tone: warm #lvl: 2 #ladder: counter_offer #speak]
  ~ rel_aisyah += 1
* {band >= 3} [I'd love to, but I have a call with my family on Sunday morning. Would Saturday work for you? #tone: warm #lvl: 3 #ladder: counter_offer #speak]
  ~ rel_aisyah += 1
* {band == 4} [That sounds great! Unfortunately, I've got a video call with my family on Sunday morning. Any chance we could go on Saturday instead? I'm free all day. #tone: warm #lvl: 4 #ladder: counter_offer #speak #vocab: any chance]
  ~ rel_aisyah += 1
* [No. Sunday is bad. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Oh... OK. #explain: soften_no_friends
-
-> time_loop

= time_loop
{stopping:
- Aisyah: Saturday could work! What time is good for you? #loop: time #stretch
- Aisyah: Hmm, so what time? It gets hot after ten. #loop: time #stretch
}
* [Any time. #tone: neutral #lvl: 1]
  Aisyah: Any time? It gets really hot, you know. #explain: vague_friends
  -> time_loop
* [Late. I like sleeping. #tone: neutral #lvl: 1]
  Aisyah: Haha, me too, but not at noon, it's too hot! #explain: vague_friends
  -> time_loop
+ {band == 1} [7.30am is good. #tone: neutral #lvl: 1 #ladder: suggest_time #speak]
  -> agreed
+ {band <= 2} [How about 7.30am, before it gets hot? #tone: warm #lvl: 2 #ladder: suggest_time #speak]
  -> agreed
+ {band >= 2} [How about 7.30am? We'd finish before it gets too hot, and we could have breakfast after. #tone: warm #lvl: 3 #ladder: suggest_time #speak]
  -> agreed
+ {band >= 3} [Shall we say 7.30am? That way we beat the heat, and we could grab breakfast nearby afterwards. #tone: warm #lvl: 4 #ladder: suggest_time #speak #vocab: beat the heat]
  -> agreed

= agreed
Aisyah: Deal! Saturday, 7.30am, at the Bukit Gasing car park. Bring water! #note: plan=7.30am #note: place=Bukit Gasing car park #remember: hike_place=Bukit Gasing
Reply to confirm. Build it word by word. #game: sentence_builder:weekend_confirm_front
You couldn't make her day, so you suggested another with a reason, and agreed a clear time and place. #pattern: negotiation #framework: propose_reason_confirm
-> DONE

=== w2_late ===
Saturday, 7.20am. The traffic is terrible. #vocab: traffic
-> plan_check

= plan_check
What time did you agree to meet? #recall: plan
* [7am]
  You check your notes. It was a bit later. #explain: check_notes
  -> plan_check
* [8am]
  You check your notes. It was earlier. #explain: check_notes
  -> plan_check
+ [7.30am #correct]
  Right: 7.30am. You're going to be about ten minutes late.
  -> sorry

= sorry
* {band <= 2} [Sorry, I am late. 10 minutes. #tone: neutral #lvl: 1 #ladder: sorry_late #speak]
* {band <= 3} [Sorry, the traffic is bad. I'll be there in 10 minutes. #tone: warm #lvl: 2 #ladder: sorry_late #speak]
  ~ rel_aisyah += 1
* {band >= 3} [So sorry, I'm stuck in traffic. I'll be there in about 10 minutes. Feel free to start without me! #tone: warm #lvl: 3 #ladder: sorry_late #speak #vocab: stuck]
  ~ rel_aisyah += 1
* {band == 4} [Really sorry, I'm stuck in traffic on the highway. I should be there by 7.40. Don't wait for me if you're ready; I'll catch up. #tone: warm #lvl: 4 #ladder: sorry_late #speak #vocab: catch up]
  ~ rel_aisyah += 1
* [Coming. #tone: blunt #lvl: 1]
  ~ rel_aisyah -= 1
  Aisyah: Coming when? We're all here. #explain: give_a_time
-
{rel_aisyah >= 2: Aisyah: No worries! We'll wait at the start. See you soon!|Aisyah: OK, see you.}
You apologised once, said when you'd arrive, and made it easy for them. #pattern: apology #framework: acknowledge_apologise_thank
-> DONE
