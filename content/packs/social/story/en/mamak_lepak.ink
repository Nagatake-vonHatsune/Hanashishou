// Hanashishou 話匠 — Social / Friends / Jom lepak! (Starter)
// Late-night mamak with futsal friends: join in, answer with a detail and ask back, accept a treat graciously,
// and remember your housemate's takeaway.

VAR band = 2
VAR rel_arif = 0

=== ml1_jom_lepak ===
Thursday, 9.45pm. Futsal has just finished. A message from Ken, your housemate: "If you go mamak, tapau one roti telur for me pls 🙏" #note: tapau=one roti telur #explain: msian_tapau #vocab: takeaway
Arif: Good game, guys! Jom lepak? The mamak near the LRT? #explain: msian_jom_lepak
Wei Jie: You coming?
* {band <= 2} [Yes, I'm coming! #tone: warm #lvl: 1 #ladder: join_in #speak]
* {band <= 3} [Sure, count me in! I'm starving. #tone: warm #lvl: 2 #ladder: join_in #speak]
* {band >= 3} [Count me in! After that game, I could eat three roti canai. #tone: warm #lvl: 3 #ladder: join_in #speak]
* {band == 4} [Wouldn't miss it. After the way you two ran me around that pitch, the least you can do is let me refuel. #tone: warm #lvl: 4 #ladder: join_in #speak]
* [Maybe. I don't know. #tone: neutral #lvl: 1]
  Wei Jie: Maybe means yes! Come, come.
-
Ten minutes later, you're all sitting under a ceiling fan at the mamak. Three teh tarik arrive.
-> catch_up

= catch_up
{stopping:
- Arif: So, how's the new job? OK or not? #loop: chat #stretch
- Arif: Come on, tell us more. How's work? #loop: chat #stretch #explain: one_word_answers
- Wei Jie: Aiyo, so secretive! One story at least lah. #loop: chat #stretch #explain: msian_lah
}
* [OK. #tone: neutral #lvl: 1]
  Arif waits. Wei Jie stirs his teh tarik. One word leaves them nothing to talk about. #explain: one_word_answers
  -> catch_up
* [It's fine. #tone: neutral #lvl: 1]
  Wei Jie: "Fine" only? 🙄
  -> catch_up
* [Why do you want to know? #tone: blunt #lvl: 1]
  ~ rel_arif -= 1
  Arif: Wah, sorry, just asking only.
  -> catch_up
+ {band == 1} [It's good! The people are nice. And you? Busy? #tone: warm #lvl: 1 #ladder: answer_askback #speak]
  -> stories
+ {band <= 2} [Pretty good! My team is really friendly. How about you? Still busy with the new project? #tone: warm #lvl: 2 #ladder: answer_askback #speak]
  -> stories
+ {band >= 2} [Not bad at all. My team's great, though the deadlines are tight. What about you? Did that big project go live? #tone: warm #lvl: 3 #ladder: answer_askback #speak]
  -> stories
+ {band >= 3} [Boleh tahan, as you'd say! Great team, slightly terrifying deadlines. Anyway, enough about me: did your project launch in the end? #tone: warm #lvl: 4 #ladder: answer_askback #speak]
  -> stories

= stories
~ rel_arif += 1
Arif tells a long, funny story about his project. Wei Jie orders another round of roti canai.
You answered with one detail, then asked about him, and the conversation took off. #pattern: small_talk #framework: answer_detail_askback
-> DONE

=== ml2_the_bill ===
11pm. The waiter brings the bill: RM 27.40. You reach for your wallet.
Arif: Eh, put that away! Today I belanja. I got my bonus! #explain: msian_belanja #vocab: my treat
-> pay_loop

= pay_loop
{stopping:
- Arif: Really, it's my treat. #loop: bill #stretch #explain: bill_ping_pong
- Arif: Come on, let me. It's bonus money! #loop: bill #stretch
- Arif: Last time I'm saying it: my treat! 😄 #loop: bill #stretch
}
* [No, I'll pay. Let me pay. #tone: neutral #lvl: 1]
  Arif laughs and pushes your hand away. #explain: bill_ping_pong
  -> pay_loop
* [Let's split the bill. #tone: neutral #lvl: 2 #vocab: split the bill]
  Arif: Split what? Bonus money must be spent!
  -> pay_loop
* [OK. #tone: blunt #lvl: 1]
  ~ rel_arif -= 1
  Arif: Er... just "OK"? A thank you would be nice. 😅
  -> pay_loop
+ {band == 1} [Thank you, Arif! Next time, I pay. #tone: warm #lvl: 1 #ladder: accept_treat #speak]
  -> takeaway
+ {band <= 2} [Thanks so much! Congrats on the bonus. Next time it's my treat. #tone: warm #lvl: 2 #ladder: accept_treat #speak]
  -> takeaway
+ {band >= 2} [That's really kind, thank you! Congrats on the bonus. The next round is definitely on me. #tone: warm #lvl: 3 #ladder: accept_treat #speak]
  -> takeaway
+ {band >= 3} [Well, I can't argue with a bonus. Thanks, Arif, that's really generous, and the next round's on me, no arguments. #tone: warm #lvl: 4 #ladder: accept_treat #speak]
  -> takeaway

= takeaway
~ rel_arif += 1
Arif: Deal!
As you stand up, you remember Ken's message.
-> tapau_check

= tapau_check
What did Ken ask you to tapau? #recall: tapau
* [Two roti canai]
  Not quite. Check your notes. #explain: check_notes
  -> tapau_check
* [One teh tarik]
  That's what you drank. Check your notes. #explain: check_notes
  -> tapau_check
+ [One roti telur #correct]
  -> order

= order
Order it at the counter. Put the pieces in order. #game: phrase_fit:tapau_order
Waiter: One roti telur, tapau. OK, five minutes!
You accepted the treat with real thanks and offered the next round, so everyone stays even. #pattern: thanks #framework: thank_specific_impact
-> DONE
