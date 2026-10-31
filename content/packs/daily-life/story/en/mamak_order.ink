// Hanashishou 話匠 — Daily Life / Eating out / At the mamak
// Ordering at a mamak restaurant, answering the waiter's questions, and fixing a wrong drink politely.

VAR band = 2
VAR rel_waiter = 0
VAR iced = false

=== m1_order ===
It's 10pm. You and a friend sit down at a busy mamak restaurant, at table 12 (the number is painted on the corner of the table).
Guess what the waiter will ask. #predict: mamak_first #explain: mamak
* [What you want to eat and drink. #correct]
* [How many people are coming.]
* [If you have a booking.]
-
Waiter: Boss, makan apa? Minum apa? #explain: msian_makan_apa
* {band <= 2} [Roti canai and teh tarik. #tone: neutral #lvl: 1 #ladder: order_food #speak #vocab: order]
* {band <= 3} [Can I have one roti canai and a teh tarik, please? #tone: warm #lvl: 2 #ladder: order_food #speak #vocab: order]
* {band >= 3} [Could I get one roti canai with dhal, and a teh tarik, less sweet, please? #tone: warm #lvl: 3 #ladder: order_food #speak #vocab: less sweet]
* {band == 4} [I'll have a roti canai with dhal on the side, please, and a teh tarik, less sweet. #tone: warm #lvl: 4 #ladder: order_food #speak #vocab: less sweet]
* [Teh tarik. Fast. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
-
-> drink_loop

= drink_loop
{stopping:
- Waiter: Teh tarik panas or ais? #loop: drink #explain: teh_words
- Waiter: Hot or ice, boss? #loop: drink
- Waiter: Hot one or cold one? #loop: drink
}
* [Yes. #tone: neutral]
  Waiter: Yes... hot or cold? #explain: dont_fake_understanding
  -> drink_loop
* [Huh? #tone: blunt]
  -> drink_loop
+ [Iced, please. #tone: warm]
  ~ iced = true
  -> confirmed
+ [Hot, please. #tone: warm]
  -> confirmed

= confirmed
Waiter: OK! One roti canai, one teh tarik {iced: ais|panas}. Table 12, right? #note: table=Table 12
You ordered clearly and answered the waiter's question. #pattern: request #framework: order_item_detail
-> DONE

=== m2_wrong_drink ===
Five minutes later, the waiter brings your food and a dark tea with no milk. That's a teh O, not a teh tarik. #explain: teh_words
* {band <= 2} [This is wrong. I ordered teh tarik. #tone: neutral #lvl: 1 #ladder: fix_order #speak]
  Waiter: Oh, sorry!
* {band <= 3} [Sorry, I think this is teh O. I ordered teh tarik. #tone: warm #lvl: 2 #ladder: fix_order #speak]
  ~ rel_waiter += 1
  Waiter: Aiyo, sorry boss!
* {band >= 3} [Excuse me, I think there's been a mix-up. I ordered a teh tarik, not a teh O. #tone: warm #lvl: 3 #ladder: fix_order #speak]
  ~ rel_waiter += 1
  Waiter: Aiyo, sorry, sorry!
* {band == 4} [Sorry to bother you, I think this might be someone else's. I ordered a teh tarik, less sweet. #tone: warm #lvl: 4 #ladder: fix_order #speak #vocab: bother]
  ~ rel_waiter += 1
  Waiter: Ah, that one is for the next table. Sorry ah!
* [Wrong drink! Change it. #tone: blunt #lvl: 1]
  ~ rel_waiter -= 1
  Waiter: OK, OK.
-
-> table_check

= table_check
Waiter: Which table are you again? #recall: table
* [Table 21]
  Waiter: 21 is outside, boss. #explain: check_notes
  -> table_check
* [Table 2]
  Waiter: Table 2? That one is near the kitchen. #explain: check_notes
  -> table_check
+ [Table 12 #correct]
  Waiter: OK, table 12. Coming!
  -> bill

= bill
Your teh tarik arrives. When you finish, you want to pay. Ask for the bill. #game: sentence_builder:mamak_bill_front #vocab: bill
Waiter: Total RM8.50. Pay at the counter, boss. #note: bill=RM8.50
You fixed the mistake politely and kept it friendly. #pattern: complaint #framework: polite_correction
-> DONE
