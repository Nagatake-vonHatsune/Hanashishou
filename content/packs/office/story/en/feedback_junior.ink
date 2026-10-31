// Hanashishou 話匠 — Office / Working with colleagues / Feedback on the slides
// Give a junior colleague useful feedback: praise something real, suggest one change with a reason, and keep her confidence.

VAR band = 2
VAR rel_farah = 0
VAR mem_farah_from = ""

=== fb1_the_slides ===
Farah, the new joiner, has made her first slide deck for a client meeting. She asks you to look at it. The data is good, but there are 14 slides, and each one is full of text.
{mem_farah_from != "":
Farah: You helped me so much on my first day. Could you check my slides too?
- else:
Farah: Hi! Could you look at my slides before I send them?
}
* {band <= 2} [Sure! The data is very good. But there is a lot of text. #tone: warm #lvl: 1 #ladder: give_feedback #speak]
* {band <= 3} [Sure! Your data is really good. Maybe use less text on each slide? #tone: warm #lvl: 2 #ladder: give_feedback #speak]
* {band >= 3} [Of course. The data's really strong. I'd suggest cutting the text down, so the client focuses on your numbers. #tone: warm #lvl: 3 #ladder: give_feedback #speak #vocab: cut down]
* {band == 4} [Happy to. The analysis is genuinely strong; I'd just trim the text so your numbers do the talking. #tone: warm #lvl: 4 #ladder: give_feedback #speak #vocab: cut down]
* [Too much text. #tone: blunt #lvl: 1]
  ~ rel_farah -= 1
  Farah: Oh. Sorry. #explain: feedback_sandwich
-
-> confidence_loop

= confidence_loop
{stopping:
- Farah: Oh... is it bad? Should I start again? #loop: confidence #stretch #explain: feedback_sandwich
- Farah: I knew it wasn't good enough. #loop: confidence #stretch
}
* [Yes, start again. #tone: neutral #lvl: 1]
  Farah looks worried. Starting again isn't needed. Reassure her. #explain: feedback_sandwich
  -> confidence_loop
* [Hmm, maybe. #tone: neutral #lvl: 1]
  "Maybe" makes it sound worse. Be clear: it's a small change. #explain: feedback_sandwich
  -> confidence_loop
+ {band == 1} [No, it is good! Just put one idea on each slide. #tone: warm #lvl: 1 #ladder: reassure_junior #speak]
  -> reassured
+ {band <= 2} [No, not at all! It's good. Just put one main idea on each slide. #tone: warm #lvl: 2 #ladder: reassure_junior #speak]
  -> reassured
+ {band >= 2} [Not at all, the hard part is done! It's just one tweak: one main point per slide, and the details in your notes. #tone: warm #lvl: 3 #ladder: reassure_junior #speak #vocab: tweak]
  -> reassured
+ {band >= 3} [Not at all; the hard part's done. It's one tweak: one key message per slide, with the detail in the speaker notes. It'll take you twenty minutes. #tone: warm #lvl: 4 #ladder: reassure_junior #speak #vocab: tweak]
  -> reassured

= reassured
~ rel_farah += 1
Farah: OK! That I can do. The client meeting is on Thursday at 10. #note: meeting=Thursday at 10
You praised something real, suggested one change, and gave the reason. #pattern: feedback #framework: praise_suggest_reason
-> DONE

=== fb2_the_new_version ===
An hour later, Farah sends you the new deck: 8 slides, clear headings, big numbers.
-> meeting_check

= meeting_check
Farah: Is there time to show Mr Lim before the client meeting? When was it again? #recall: meeting
* [Tuesday at 10]
  That's already passed! Check your notes. #explain: check_notes
  -> meeting_check
* [Thursday at 2]
  The day's right, the time isn't. Check your notes. #explain: check_notes
  -> meeting_check
+ [Thursday at 10 #correct]
  Thursday at 10: plenty of time.
  -> praise

= praise
* {band <= 2} [This is much better! The numbers are clear now. #tone: warm #lvl: 1 #ladder: praise_result #speak]
* {band <= 3} [This is so much better! The numbers really stand out now. #tone: warm #lvl: 2 #ladder: praise_result #speak #vocab: stand out]
* {band >= 3} [This is a big improvement. The numbers really stand out, and the headings tell the story on their own. #tone: warm #lvl: 3 #ladder: praise_result #speak #vocab: stand out]
* {band == 4} [That's a huge improvement; the numbers leap off the page, and you could follow the story from the headings alone. #tone: warm #lvl: 4 #ladder: praise_result #speak]
-
Farah: Thank you! I was so nervous.
Encourage her to show Mr Lim. Build it word by word. #game: sentence_builder:show_lim_front
You praised exactly what had improved, so she knows what to keep doing. #pattern: feedback #framework: praise_suggest_reason
-> DONE
