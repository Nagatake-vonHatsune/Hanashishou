// Hanashishou 話匠 — Social Life / On stage / Leeks for the hotpot
// Buy vegetables for the crew's hotpot, then politely fix a mix-up.

VAR band = 2
VAR rel_cook = 0

=== mk1_the_stall ===
Sunday. You're on the catering crew for tonight's concert. The crew's cook is making hotpot for everyone, and has sent you to the market with a list. At the top, underlined three times: LEEKS. #explain: leek_tip
Seller: Morning! What would you like?
* {band <= 2} [Three leeks, please. How much? #tone: neutral #lvl: 1 #ladder: buy_veg #speak]
* {band <= 3} [Can I have three leeks, please? How much are they? #tone: warm #lvl: 2 #ladder: buy_veg #speak]
* {band >= 3} [Morning! Could I get three leeks, nice big ones if you have them? How much are they? #tone: warm #lvl: 3 #ladder: buy_veg #speak]
* {band == 4} [Morning! I'm after three leeks, the bigger the better; they're for a hotpot. What do I owe you? #tone: warm #lvl: 4 #ladder: buy_veg #speak #vocab: I'm after]
* [Leeks. #tone: blunt #lvl: 1]
  Seller: How many? #explain: one_word_answers
-
Seller: Three bunches, six ringgit. Anything else? #note: price=six ringgit #explain: market_bunches
-> more_loop

= more_loop
{stopping:
- Seller: Anything else for your hotpot? Mushrooms are very fresh today. #loop: more #stretch
- Seller: So, mushrooms? Tofu? #loop: more #stretch
}
* [Hmm. #tone: neutral #lvl: 1]
  Seller: Hmm? Yes or no? #explain: one_word_answers
  -> more_loop
* [I don't know. #tone: neutral #lvl: 1]
  You check the cook's list. It says "mushrooms (one box)". #explain: one_word_answers
  -> more_loop
+ {band == 1} [Yes, one box of mushrooms, please. #tone: warm #lvl: 1 #ladder: add_item #speak]
  -> paid
+ {band <= 2} [Yes, please. One box of mushrooms, too. #tone: warm #lvl: 2 #ladder: add_item #speak]
  -> paid
+ {band >= 2} [Oh, good timing. One box of mushrooms as well, please. That's everything. #tone: warm #lvl: 3 #ladder: add_item #speak]
  -> paid
+ {band >= 3} [Perfect, they're on my list. One box of mushrooms as well, and that should be everything, thanks. #tone: warm #lvl: 4 #ladder: add_item #speak]
  -> paid

= paid
Seller: Leeks and mushrooms, ten ringgit altogether. Thank you!
You said what you wanted, how many, and finished politely. #pattern: request #framework: order_item_detail
-> DONE

=== mk2_the_mix_up ===
You send the cook a photo of your shopping. She replies at once.
Cook: Wait!! Those are spring onions, not leeks! Leeks are the big thick ones. 😭 #explain: leek_tip
You go back to the stall.
-> price_check

= price_check
How much did you pay for the "leeks"? #recall: price
* [Ten ringgit]
  That was the total with the mushrooms. Check your notes. #explain: check_notes
  -> price_check
* [Three ringgit]
  Not quite. Check your notes. #explain: check_notes
  -> price_check
+ [Six ringgit #correct]
  Six ringgit, for what turned out to be spring onions.
  -> exchange

= exchange
Seller: Back again? Something wrong?
* {band <= 2} [Sorry, these are spring onions. I want leeks. Can I change them? #tone: warm #lvl: 1 #ladder: exchange_item #speak]
* {band <= 3} [Sorry, I think these are spring onions. I wanted leeks. Could I change them, please? #tone: warm #lvl: 2 #ladder: exchange_item #speak]
* {band >= 3} [Sorry to bother you again. I think there was a mix-up: these are spring onions, but I asked for leeks. Could I swap them? #tone: warm #lvl: 3 #ladder: exchange_item #speak]
* {band == 4} [Sorry to come back, I think we got our wires crossed: these are spring onions, and I was after leeks. Would it be possible to swap them? #tone: warm #lvl: 4 #ladder: exchange_item #speak #vocab: get your wires crossed]
* [You gave me the wrong thing. #tone: blunt #lvl: 1]
  Seller: Hmm. Did I? #explain: blame_free
-
Seller: Ah, sorry, sorry! Here: real leeks. Big ones, no extra charge.
Thank him, and say what you'll make. Build it word by word. #game: sentence_builder:market_thanks_front
Cook: LEEKS! Perfect! Green room at seven: hotpot for the whole crew! 🥬
You started softly, said what was wrong without blaming him, and said what you'd asked for. #pattern: complaint #framework: polite_correction
-> DONE
