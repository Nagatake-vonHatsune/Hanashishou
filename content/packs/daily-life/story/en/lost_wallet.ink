// Hanashishou 話匠 — Daily Life / Getting around / The lost wallet
// Report a wallet lost on the train with enough detail to identify it, then pick out yours when the station calls back.

VAR band = 2
VAR rel_staff = 0

=== lw1_the_report ===
You left your wallet on the LRT to KL Sentral, around 8.15 this morning. It's brown leather, with your IC and a photo of your cat inside. You go to the station office. #note: colour=brown #vocab: leather
Station staff: Morning. How can I help?
* {band <= 2} [I lost my wallet on the train this morning. #tone: neutral #lvl: 1 #ladder: report_lost #speak]
* {band <= 3} [Hi, I think I left my wallet on the train this morning, around 8.15. #tone: warm #lvl: 2 #ladder: report_lost #speak]
* {band >= 3} [Hi, I left my wallet on the train to KL Sentral this morning, at about 8.15. Has anyone handed one in? #tone: warm #lvl: 3 #ladder: report_lost #speak #vocab: hand in]
* {band == 4} [Hi, I'm afraid I left my wallet on the 8.15 train to KL Sentral this morning. I was wondering if anyone's handed one in. #tone: warm #lvl: 4 #ladder: report_lost #speak #vocab: hand in]
* [Wallet gone! #tone: blunt #lvl: 1]
  Station staff: Gone where? Slowly, please. #explain: one_word_answers
-
-> describe_loop

= describe_loop
{stopping:
- Station staff: OK. What does it look like? #loop: describe #stretch #explain: describe_lost_item
- Station staff: We get a lot of wallets. Anything special about it? #loop: describe #stretch
}
* [A normal wallet. #tone: neutral #lvl: 1]
  Station staff: Hmm, most wallets are normal. Colour? What's inside? #explain: describe_lost_item
  -> describe_loop
* [Mine! #tone: neutral #lvl: 1]
  Station staff: Yes, but how will I know it's yours? #explain: describe_lost_item
  -> describe_loop
+ {band == 1} [It is brown. It has my IC and a photo of my cat. #tone: warm #lvl: 1 #ladder: describe_wallet #speak]
  -> logged
+ {band <= 2} [It's a brown wallet. My IC is inside, and a photo of my cat. #tone: warm #lvl: 2 #ladder: describe_wallet #speak]
  -> logged
+ {band >= 2} [It's a small brown leather wallet. Inside there's my IC, two bank cards and a photo of my cat. #tone: warm #lvl: 3 #ladder: describe_wallet #speak]
  -> logged
+ {band >= 3} [It's a small brown leather one, a bit worn at the corners. My IC's in it, along with two bank cards and, er, a photo of my cat. #tone: warm #lvl: 4 #ladder: describe_wallet #speak]
  -> logged

= logged
~ rel_staff += 1
Station staff: A photo of a cat. That helps! I'll call you if it turns up. #explain: msian_ic
You said what you lost, where and when, then described it so it could be recognised. #pattern: description #framework: problem_place_time
-> DONE

=== lw2_the_call ===
5pm. Your phone rings.
Station staff: Hello, the station here. Two wallets were handed in today. One black, one brown. #explain: describe_lost_item
-> colour_check

= colour_check
Station staff: Which colour is yours? #recall: colour
* [Black]
  Careful: that's someone else's. Check your notes. #explain: check_notes
  -> colour_check
* [Red]
  There's no red one. Check your notes. #explain: check_notes
  -> colour_check
+ [Brown #correct]
  Station staff: The brown one has a cat photo in it. I think it's yours!
  -> pickup

= pickup
* {band <= 2} [Thank you so much! When can I come? #tone: warm #lvl: 1 #ladder: arrange_pickup #speak]
* {band <= 3} [Oh, thank you so much! When can I come and get it? #tone: warm #lvl: 2 #ladder: arrange_pickup #speak]
* {band >= 3} [That's such a relief, thank you! What time is the office open until? I could come by after work. #tone: warm #lvl: 3 #ladder: arrange_pickup #speak #vocab: come by]
* {band == 4} [What a relief, thank you so much for calling! Would it be all right if I came by after work to collect it? #tone: warm #lvl: 4 #ladder: arrange_pickup #speak #vocab: come by]
-
Station staff: We're open until 10pm. Bring your... well, bring something with your name on it.
Tell her when you'll come. Build it word by word. #game: sentence_builder:pickup_time_front
You thanked her, accepted, and asked the one thing you needed to know. #pattern: thanks #framework: thank_accept_ask
-> DONE
