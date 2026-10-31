// Hanashishou 話匠 — Home and Condo / Moving out
// The landlord wants to keep part of your deposit for marks that were already there. Show proof, then confirm the refund.

VAR band = 2
VAR rel_ong = 0

=== mo1_the_inspection ===
Moving day. Your landlord, Mrs Ong, checks the empty unit before returning your deposit of RM2,400. On move-in day, you took photos of every room. #note: deposit=RM2,400 #vocab: deposit
Mrs Ong: Hmm. These marks on the wall. I'll have to take 800 ringgit off for repainting. #explain: deposit_deductions
* {band <= 2} [Sorry, but the marks were there before. #tone: warm #lvl: 1 #ladder: dispute_marks #speak]
* {band <= 3} [Sorry, Mrs Ong, but those marks were already there when I moved in. #tone: warm #lvl: 2 #ladder: dispute_marks #speak]
* {band >= 3} [I understand, but I'm fairly sure those marks were already there when I moved in. #tone: warm #lvl: 3 #ladder: dispute_marks #speak]
* {band == 4} [I can see why you'd think that, but those marks were actually there when I moved in. I think I can show you. #tone: warm #lvl: 4 #ladder: dispute_marks #speak]
* [That's not fair! #tone: blunt #lvl: 1]
  ~ rel_ong -= 1
  Mrs Ong: Not fair? It's my wall. #explain: deposit_deductions
-
-> proof_loop

= proof_loop
{stopping:
- Mrs Ong: Are you sure? I don't remember any marks. #loop: proof #stretch
- Mrs Ong: Hmm. I'd need to see something, really. #loop: proof #stretch
}
* [I'm sure. Trust me. #tone: neutral #lvl: 1]
  Mrs Ong: Trust you? I'd need to see something. #explain: deposit_deductions
  -> proof_loop
* [OK, take the money. #tone: neutral #lvl: 1]
  Wait: you have photos. Don't give up 800 ringgit so easily. #explain: deposit_deductions
  -> proof_loop
+ {band == 1} [I have photos from my first day. Look, the marks are here. #tone: warm #lvl: 1 #ladder: show_photos #speak]
  -> agreed
+ {band <= 2} [I took photos on my first day. Here, you can see the marks already. #tone: warm #lvl: 2 #ladder: show_photos #speak]
  -> agreed
+ {band >= 2} [I took photos on move-in day. Here, you can see the same marks, and the date is on the photo. #tone: warm #lvl: 3 #ladder: show_photos #speak]
  -> agreed
+ {band >= 3} [I actually took photos on move-in day. Here: the same marks, with the date stamped on them. So I'd rather not pay for those. #tone: warm #lvl: 4 #ladder: show_photos #speak]
  -> agreed

= agreed
~ rel_ong += 1
Mrs Ong: Oh. You're right, that's the same wall. OK, no repainting charge. Just 150 for cleaning.
You disagreed politely, then let the proof do the arguing. #pattern: negotiation #framework: problem_proof_request
-> DONE

=== mo2_the_refund ===
Mrs Ong: So I'll transfer the rest to you within 14 days. #note: refund=within 14 days #vocab: transfer
-> refund_check

= refund_check
Quick check: how much was your deposit? #recall: deposit
* [RM2,000]
  A bit more than that. Check your notes. #explain: check_notes
  -> refund_check
* [RM4,200]
  The numbers are mixed up. Check your notes. #explain: check_notes
  -> refund_check
+ [RM2,400 #correct]
  RM2,400 minus 150 for cleaning: you should get RM2,250 back.
  -> confirm

= confirm
Sum up the deal so there's no confusion later. Put it in order. #game: phrase_fit:refund_confirm
* {band <= 2} [Thank you, Mrs Ong. Can you send it in a message? #tone: warm #lvl: 1 #ladder: confirm_refund #speak]
* {band <= 3} [Thanks, Mrs Ong. Could you send me that in a message, just so we both have it? #tone: warm #lvl: 2 #ladder: confirm_refund #speak]
* {band >= 3} [Thanks, Mrs Ong. Would you mind putting that in a message, so we both have it in writing? #tone: warm #lvl: 3 #ladder: confirm_refund #speak #vocab: in writing]
* {band == 4} [Thank you, Mrs Ong. Would you mind confirming that by message, so we've both got it in writing? #tone: warm #lvl: 4 #ladder: confirm_refund #speak #vocab: in writing]
-
Mrs Ong: Of course. Good luck in the new place!
You summed up the amount and the deadline, then asked for it in writing. #pattern: negotiation #framework: summarise_and_check
-> DONE
