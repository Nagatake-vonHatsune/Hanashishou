// Hanashishou 話匠 — Social Life / All three / Movie night (singer, inventor, perfectionist)
// Choose a film for four people with three opinions, then buy seats together at a busy cinema.

VAR band = 2
VAR rel_family = 0

=== mv1_which_film ===
Friday night after work. Four colleagues, one film. You're outside the cinema. #explain: about_family
Mira: The musical! Everyone sings at the end!
Jess: The action one. A whole city explodes. In the first five minutes!
Ms Tan: The documentary about chess champions. It's the only intelligent choice.
Mira: You decide! You're the fairest. #explain: picking_sides
-> film_loop

= film_loop
{stopping:
- Jess: Explosions. Say explosions. #loop: film #stretch
- Ms Tan: Choose carefully. #loop: film #stretch
}
* [I don't mind. #tone: neutral #lvl: 1]
  Mira: That's what everyone says! Please choose! #explain: give_an_opinion
  -> film_loop
* [All of them are bad. #tone: blunt #lvl: 1]
  ~ rel_family -= 1
  Jess: Wow. Harsh. #explain: give_an_opinion
  -> film_loop
+ {band == 1} [The musical tonight. Next week, the action film. OK? #tone: warm #lvl: 1 #ladder: film_choice #speak]
  -> chosen
+ {band <= 2} [Let's see the musical tonight, because it's Mira's turn. Next week, Jess chooses. Is that OK? #tone: warm #lvl: 2 #ladder: film_choice #speak]
  -> chosen
+ {band >= 2} [How about the musical tonight, since Mira hasn't picked in ages, then Jess's film next week and Ms Tan's the week after? What do you think? #tone: warm #lvl: 3 #ladder: film_choice #speak #vocab: in ages]
  -> chosen
+ {band >= 3} [I'd go for the musical tonight; Mira hasn't had a pick in ages. Then we take turns: Jess next week, Ms Tan after that. Fair enough? #tone: warm #lvl: 4 #ladder: film_choice #speak #vocab: fair enough]
  -> chosen

= chosen
~ rel_family += 1
Jess: Next week, explosions. I'm holding you to that.
Ms Tan: The week after, chess. Obviously.
You gave your view, your reason, and asked what they thought. #pattern: small_talk #framework: opinion_reason_invite
-> DONE

=== mv2_the_counter ===
At the ticket counter. The musical starts in fifteen minutes.
Box office: Hi! Which film, and how many?
* {band <= 2} [Four tickets for the musical, please. Seats together. #tone: neutral #lvl: 1 #ladder: buy_tickets #speak]
* {band <= 3} [Four tickets for the musical at 8pm, please. Can we sit together? #tone: warm #lvl: 2 #ladder: buy_tickets #speak]
* {band >= 3} [Hi, could we get four for the 8pm musical? Ideally four seats together, near the middle. #tone: warm #lvl: 3 #ladder: buy_tickets #speak]
* {band == 4} [Hi, four for the 8 o'clock musical, please. Four together if possible; middle rows would be ideal. #tone: warm #lvl: 4 #ladder: buy_tickets #speak]
* [Four. Musical. #tone: blunt #lvl: 1]
  Box office: ...OK. #explain: one_word_answers
-
Box office: Sorry, there's no row with four together near the middle. Row K has four together, at the side. Or two and two in row F. #note: row=Row K #explain: cinema_seats
* {band <= 2} [Row K, please. We want to sit together. #tone: warm #lvl: 1 #ladder: choose_seats #speak]
* {band <= 3} [Row K is fine, thanks. We'd like to sit together. #tone: warm #lvl: 2 #ladder: choose_seats #speak]
* {band >= 3} [We'll take row K, thanks. Sitting together matters more than the view. #tone: warm #lvl: 3 #ladder: choose_seats #speak #vocab: matter]
* {band == 4} [Row K would be great, thanks; being together's more important to us than the perfect view. #tone: warm #lvl: 4 #ladder: choose_seats #speak]
-
-> row_check

= row_check
Jess: I'm back with popcorn! Which row are we in? #recall: row
* [Row F]
  Jess: F? That was the two-and-two option. Check. #explain: check_notes
  -> row_check
* [Row A]
  Jess: Row A? Front row? Our necks! Check your notes. #explain: check_notes
  -> row_check
+ [Row K #correct]
  Jess: K! Side seats. Perfect for throwing popcorn. Kidding!
  -> enjoy

= enjoy
Tell them where to go. Build it word by word. #game: sentence_builder:cinema_row_front
{rel_family >= 1: At the end of the musical, Mira sings along. So does Jess. Ms Tan pretends she doesn't, but her foot is tapping.|The film starts. For two hours, everyone is quiet.}
You asked for what you wanted with the details, and chose sensibly when it wasn't available. #pattern: request #framework: order_item_detail
-> DONE
