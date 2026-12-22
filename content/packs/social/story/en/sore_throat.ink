// Hanashishou 話匠 — Social Life / On stage / A sore throat
// The singer you assist on tour loses her voice before a show: check what she needs, then describe her symptoms at a pharmacy.

VAR band = 2
VAR rel_singer = 0

=== st1_the_call ===
You're an assistant on a singer's concert tour. Saturday morning, your phone rings. It's the singer, whispering.
Singer: My throat hurts... and I have a show tomorrow. Can you buy me something for it? But not anything with honey. I'm allergic. #note: allergy=honey #explain: about_singer
Singer: And it started last night, after rehearsal. No fever, I think. #note: since=last night
-> check_loop

= check_loop
{stopping:
- Singer: ...did you get all that? #loop: check_back #stretch #explain: repeat_back
- Singer: Sorry, my voice... can you say it back to me? #loop: check_back #stretch
}
* [Yes. #tone: neutral #lvl: 1]
  Singer: Are you sure? Say it back, please. #explain: repeat_back
  -> check_loop
* [Medicine. OK. #tone: neutral #lvl: 1]
  Singer: What kind? And remember the... the thing I'm allergic to! #explain: repeat_back
  -> check_loop
+ {band == 1} [OK. Medicine for your throat, no honey. #tone: warm #lvl: 1 #ladder: repeat_needs #speak]
  -> got_it
+ {band <= 2} [OK, so something for your throat, but no honey. Right? #tone: warm #lvl: 2 #ladder: repeat_needs #speak]
  -> got_it
+ {band >= 2} [Got it: something for a sore throat, nothing with honey, and it started last night. Is that right? #tone: warm #lvl: 3 #ladder: repeat_needs #speak]
  -> got_it
+ {band >= 3} [Let me check I've got this: something to soothe your throat, absolutely no honey, and it's been sore since last night with no fever. Anything else? #tone: warm #lvl: 4 #ladder: repeat_needs #speak #vocab: soothe]
  -> got_it

= got_it
~ rel_singer += 1
Singer: Yes! Thank you, thank you. I'll rest my voice until you get here.
You repeated the key points back and checked them. No wrong medicine today. #pattern: clarification #framework: summarise_and_check
-> DONE

=== st2_the_pharmacy ===
At the pharmacy.
Pharmacist: Good morning. How can I help?
* {band <= 2} [My colleague has a sore throat. Do you have medicine? #tone: neutral #lvl: 1 #ladder: describe_symptoms #speak]
* {band <= 3} [Hi. My colleague has a sore throat since last night. She has no fever. What do you recommend? #tone: warm #lvl: 2 #ladder: describe_symptoms #speak]
* {band >= 3} [Hi, I'm buying for a colleague. She's had a sore throat since last night, no fever. She's a singer, so she needs her voice tomorrow. #tone: warm #lvl: 3 #ladder: describe_symptoms #speak]
* {band == 4} [Morning. I'm here on behalf of a colleague: she's had a sore throat since last night, no fever, and she has to sing tomorrow. What would you suggest? #tone: warm #lvl: 4 #ladder: describe_symptoms #speak #vocab: on behalf of]
* [Throat medicine. #tone: blunt #lvl: 1]
  Pharmacist: For you? Can you tell me a bit more? #explain: describe_for_someone
-
Pharmacist: These lozenges work well. Oh, wait: is she allergic to anything?
-> allergy_check

= allergy_check
What is the singer allergic to? #recall: allergy
* [Lemon]
  You're not sure. Check your notes before you answer. #explain: check_notes
  -> allergy_check
* [Ginger]
  You're not sure. Check your notes before you answer. #explain: check_notes
  -> allergy_check
+ [Honey #correct]
  Pharmacist: Honey? Then not these ones. These are honey-free.
  -> buy

= buy
Ask for the right ones. Build it word by word. #game: sentence_builder:pharmacy_honey_front
{rel_singer >= 1: Later, the singer sends a voice message: a tiny, happy "thank you!" and a heart.|Later, the singer sends a message: "Got them, thanks."}
You described the main symptom, when it started, and one detail that mattered. #pattern: description #framework: symptom_since_detail
-> DONE
