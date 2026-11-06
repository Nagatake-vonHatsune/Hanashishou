// Hanashishou 話匠 — Home and Condo / Living in a condo / Booking the BBQ pit
// Book a condo facility with the details the office needs, then collect the deposit.

VAR band = 2
VAR rel_office = 0

=== bb1_the_booking ===
It's your birthday on Saturday. You'd like to have a small barbecue at your condo, so you go down to the management office. #vocab: barbecue
Management: Good morning. How can I help?
* {band <= 2} [I want to book the BBQ pit. Saturday night. #tone: neutral #lvl: 1 #ladder: book_facility #speak]
* {band <= 3} [Good morning. Can I book the BBQ pit for Saturday evening? #tone: warm #lvl: 2 #ladder: book_facility #speak]
* {band >= 3} [Good morning. I'd like to book the BBQ pit for this Saturday evening, if it's free. #tone: warm #lvl: 3 #ladder: book_facility #speak]
* {band == 4} [Morning! I was wondering if the BBQ pit is available this Saturday evening. I'd like to book it for a small birthday get-together. #tone: warm #lvl: 4 #ladder: book_facility #speak #vocab: get-together]
* [BBQ pit. Saturday. #tone: blunt #lvl: 1]
  Management: Saturday... morning or evening? #explain: facility_booking
-
Management: Saturday evening is free. The deposit is RM100. You get it back if the area is clean. And quiet hours start at 10 pm. #note: bbq_deposit=RM100 #explain: refundable_deposit #vocab: deposit
-> details_loop

= details_loop
{stopping:
- Management: So, how many people, and what time until? I need it for the form. #loop: details #stretch #explain: facility_booking
- Management: Sorry, I still need a number and an end time. #loop: details #stretch
}
* [Not many. #tone: neutral #lvl: 1]
  Management: "Not many" is how many? The limit is 20.
  -> details_loop
* [Until late. #tone: neutral #lvl: 1]
  Management: Late is not OK. Quiet hours start at 10 pm.
  -> details_loop
+ {band == 1} [15 people. From 6 to 10 pm. #tone: warm #lvl: 1 #ladder: give_details #speak]
  -> booked
+ {band <= 2} [About 15 people, from 6 pm to 10 pm. #tone: warm #lvl: 2 #ladder: give_details #speak]
  -> booked
+ {band >= 2} [There'll be about 15 of us, from 6 until 10, when quiet hours start. #tone: warm #lvl: 3 #ladder: give_details #speak]
  -> booked
+ {band >= 3} [We'll be around 15 people, from 6 pm until 10 at the latest, so we'll be done before quiet hours. #tone: warm #lvl: 4 #ladder: give_details #speak #vocab: at the latest]
  -> booked

= booked
~ rel_office += 1
Management: OK, booked: Saturday, 6 to 10 pm, 15 people. Please pay the deposit before Friday.
You gave the office everything for the form: what, when, how many and until what time. #pattern: request #framework: order_item_detail
-> DONE

=== bb2_the_deposit ===
Sunday morning. The party was great, and everyone helped clean up before 10. You go back to the office for your deposit. #vocab: clean up
-> deposit_check

= deposit_check
How much is your deposit? #recall: bbq_deposit
* [RM50]
  It was more than that. Check your notes. #explain: check_notes
  -> deposit_check
* [RM150]
  It was less than that. Check your notes. #explain: check_notes
  -> deposit_check
+ [RM100 #correct]
  -> refund

= refund
* {band <= 2} [Hi. Can I have my deposit back? We cleaned up. #tone: warm #lvl: 1 #ladder: ask_refund #speak]
* {band <= 3} [Hi, I'd like my RM100 deposit back, please. We cleaned the BBQ area last night. #tone: warm #lvl: 2 #ladder: ask_refund #speak]
* {band >= 3} [Hi, I'm here for my RM100 deposit. We cleaned up the BBQ area last night, and I've got photos if you need them. #tone: warm #lvl: 3 #ladder: ask_refund #speak]
* {band == 4} [Morning! I've come to collect my RM100 deposit. We cleaned up the BBQ area before 10, and I took a few photos, just in case. #tone: warm #lvl: 4 #ladder: ask_refund #speak]
* [Give me my money back. #tone: blunt #lvl: 1]
  Management: Your... deposit, you mean? Let me check the form first. #explain: refundable_deposit
-
Management: Let me see... the cleaner says the area was clean. Here's your RM100. Thank you!
Thank the office. Build it word by word. #game: sentence_builder:bbq_thanks_front
You reminded them what was agreed and asked for one clear thing. #pattern: request #framework: acknowledge_remind_ask
-> DONE
