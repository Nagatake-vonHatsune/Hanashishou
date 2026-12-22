# Hanashishou 話匠: the learning science behind it

This page maps each well-established learning strategy to the part of the app that uses it. It also says how strong the evidence is and what we do not claim.

Citations were checked on 31 October 2026 against publisher, PubMed or author pages. Details that only appeared in secondary summaries are marked *(secondary)*. Read the originals before quoting effect sizes.

## At a glance

| Strategy | Evidence | Where it is in Hanashishou |
|---|---|---|
| **Retrieval practice** (testing effect) | High utility (Dunlosky et al., 2013); Roediger & Karpicke (2006) | Recall checks in every episode; vocabulary quizzes; Redo my mistakes; Level Check; Focus grammar rounds |
| **Spaced (distributed) practice** | High utility (Dunlosky et al., 2013); Cepeda et al. (2006) | SM-2 vocabulary deck; **spaced review of whole conversations on Home** (1, 3, 7, 21, 60 days) |
| **Interleaving** | Moderate utility (Dunlosky et al., 2013); Kornell & Bjork (2008) | Mixed quiz mode; Random scene; Redo my mistakes mixes recall questions and minigames; Focus Mixed rounds shuffle topics and item types |
| **Elaborative interrogation and self-explanation** | Moderate utility (Dunlosky et al., 2013) | 🦁 Why? explainers; ladder cards that show what changes between levels; pattern and framework cards; Focus: a one-line reason for every option, and model answers at three bands |
| **Pretesting** (trying before being taught) | Richland, Kornell & Kao (2009) | Prediction at the start of many scenes ("Make a guess") |
| **Feedback: feed up, feed back, feed forward** | Hattie & Timperley (2007) | **Goal card at the start of each scene** (feed up); recall and minigame feedback (feed back); the Evaluator's next step and Keep talking links (feed forward) |
| **Confidence judgements** (metacognition) | Butterfield & Metcalfe (2001): high-confidence errors are corrected more often after feedback | **Level Check asks "knew it or guessed?"**; guesses score half |
| **Spacing and quizzing in instruction** | Pashler et al. (2007), IES practice guide | Spaced reviews; quizzes with correct-answer feedback |
| **Motivation: autonomy, competence, relatedness** | Ryan & Deci (2000) | Choices of tone and level, settings and skip (autonomy); bands, stretch lines, progress (competence); pair mode and familiar recurring characters (relatedness) |

## How each one works in the app

**Retrieval practice.** Students recall details from the conversation (a time, a plate number, a dose) instead of rereading them. Roediger and Karpicke (2006) found that students who were tested on a passage remembered more of it after two days and a week than students who restudied it, even though restudying made them feel more confident. Missed recall questions come back in *Redo my mistakes*.

**Spacing.** Words are reviewed on an SM-2 schedule. Since this release, whole conversations are spaced too: after you finish an episode, Home suggests replaying it after 1, then 3, 7, 21 and 60 days. Cepeda et al. (2006) reviewed 839 assessments in 317 experiments. They found that the best gap between study sessions grows with how long you need to remember. The exact gaps here are a reasonable default, not a value taken from that review.

**Interleaving.** Practice that mixes kinds of problem helps learners tell them apart. In Kornell and Bjork's (2008) painting study, interleaving helped induction, even though learners believed massed study worked better. Mixed quizzes, Random scenes and the mistakes round all interleave.

**Explaining why.** The 🦁 Why? explainers and the ladder cards ask the learner to notice *why* a line works ("acknowledge, reason, alternative"). This draws on elaborative interrogation and self-explanation, both rated moderate utility (Dunlosky et al., 2013).

**Pretesting.** Many scenes open with a guess about what will happen. Richland, Kornell and Kao (2009) found that attempting test questions before reading improved later learning. This held even for questions the learner got wrong, and it was the attempt, not simply seeing the questions, that helped.

**Feedback.** Hattie and Timperley (2007) frame good feedback as three questions: where am I going, how am I going, where to next. Each scene now opens with its goal (the pattern and framework it practises). Recall checks and minigames give immediate feedback, and the Evaluator ends with a concrete next step. A wrong vocabulary answer now shows what your choice means next to what the answer means, in your own language too. You can then take a 3 to 5 question practice on those words straight away, and again at the end of the round. Minigames no longer lock a tile in place: you build the whole sentence, press Check, and fix the places marked ✗. This keeps feedback about the task rather than about trial and error (Hattie & Timperley, 2007). Every step also starts with a plain instruction and the situation (who is speaking, and what they want), with ❓ for the full explanation. The amount of help can be set from Full to Minimal. After five scenes on Full, the results screen asks once whether to switch to Standard; the student decides. Conversation replies get the same treatment as vocabulary: a blunt reply, or a vague one that makes the other person ask again, is followed by a card saying why and showing a reply that works. A 3 to 5 question round follows, at the reply and again at the end of the scene. One of its questions asks *why* the better reply works, and "because it is longer" is always a wrong option, to break the longest-answer habit. Each key moment also offers a wrong reply with its reason: plain slips at the lower bands, and correct language used the wrong way at the higher ones, because learners outside an English-speaking country notice grammar errors more readily than pragmatic ones (Schauer, 2006; see `ADVANCED-REPLIES.md`).

**Confidence and honest placement.** The Level Check asks after each answer whether the student knew it or guessed. A right guess scores half, so luck or tricks such as "pick the longest option" cannot carry a level. Item writing was also checked: the right option is now the longest in only 11-15% of questions, below the 25% you would get by chance, and the build fails if that rises above 30%. Butterfield and Metcalfe (2001) found that errors made with high confidence were more likely to be corrected after feedback. This supports showing feedback right after confident mistakes, as the mistakes round does. *(Secondary: the attention-based explanation.)*

**Focus packs.** The Focus grammar rounds are retrieval practice with feedback on every option, right or wrong, not only the answer (Hattie & Timperley, 2007). Mixed rounds interleave topics and item types and favour the learner's band and the one above. The email self-check list and the free-talk self-rating ask the learner to judge their own output against stated criteria; this is a design choice, and the app does not claim these self-judgements are accurate. As with the Evaluator, Focus measures chosen and recognised language and the learner's own rating, not free speech or writing.

**Motivation.** Self-determination theory (Ryan & Deci, 2000) links motivation to autonomy, competence and relatedness. Students choose their tone and level, can skip the tutorial, and can turn help on or off. Bands, stretch lines and the progress dashboard show competence growing. Pair mode and recurring characters (Aisyah, Farah, Mr Lim) add relatedness.

## What we do not claim

- The app measures **chosen and recognised** language, not free speech. The Evaluator says so on every result.
- Dunlosky et al. (2013) note that these techniques help motivated students and are not a cure-all. The same applies here.
- The review gaps, the half-point for guesses, and the 30% length-bias limit are **design choices informed by** the studies above. The studies did not test these exact values.
- A teacher review of the Level Check is still on the 1.0 checklist.

## Possible next steps (not built yet)

- **Self-explanation prompts:** after a ladder card, occasionally ask "What makes the next level up better?" and let the student pick the feature.
- **Confidence in recall checks:** a "sure / not sure" tap before the answer is shown, with a highlight on confident errors (hypercorrection).
- **Teacher dashboard export:** classroom-level spacing reminders, which would need a privacy review.

## References

Butterfield, B., & Metcalfe, J. (2001). Errors committed with high confidence are hypercorrected. *Journal of Experimental Psychology: Learning, Memory, and Cognition, 27*(6), 1491–1494. https://doi.org/10.1037/0278-7393.27.6.1491

Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354

Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques: Promising directions from cognitive and educational psychology. *Psychological Science in the Public Interest, 14*(1), 4–58. https://doi.org/10.1177/1529100612453266

Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research, 77*(1), 81–112. https://doi.org/10.3102/003465430298487

Kornell, N., & Bjork, R. A. (2008). Learning concepts and categories: Is spacing the "enemy of induction"? *Psychological Science, 19*(6), 585–592. https://doi.org/10.1111/j.1467-9280.2008.02127.x

Pashler, H., Bain, P. M., Bottge, B. A., Graesser, A., Koedinger, K., McDaniel, M., & Metcalfe, J. (2007). *Organizing instruction and study to improve student learning* (NCER 2007-2004). National Center for Education Research, Institute of Education Sciences, U.S. Department of Education. https://ies.ed.gov/ncee/WWC/Docs/PracticeGuide/20072004.pdf

Richland, L. E., Kornell, N., & Kao, L. S. (2009). The pretesting effect: Do unsuccessful retrieval attempts enhance learning? *Journal of Experimental Psychology: Applied, 15*(3), 243–257. https://doi.org/10.1037/a0016496

Roediger, H. L., III, & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. *Psychological Science, 17*(3), 249–255. https://doi.org/10.1111/j.1467-9280.2006.01693.x

Ryan, R. M., & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. *American Psychologist, 55*(1), 68–78. https://doi.org/10.1037/0003-066X.55.1.68

> Verification note: the Dunlosky et al. (2013), Kornell and Bjork (2008), Richland et al. (2009) and Ryan and Deci (2000) DOIs, the Kornell and Bjork page range, and the full Pashler et al. (2007) author list were not shown in the search results checked on 31 October 2026. They are given from the standard published records and are **[UNVERIFIED]** until checked against the publisher pages.
