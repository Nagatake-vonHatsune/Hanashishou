// Hanashishou 話匠 — Social Life / Big nights / Team dinner
// Mira, who runs the team's events, asks you to help plan the team dinner. Jess and Ms Tan want very different things.

VAR band = 2
VAR rel_family = 0

=== f1_planning ===
Mira, who organises your team's events, has asked you to help plan the team dinner on Sunday with Jess from IT and your manager, Ms Tan. They like each other, loudly, and they rarely agree. Guess: what's your best role? #predict: mediator #explain: about_family
* [Listen to everyone, then suggest one plan with something from each. #correct]
* [Choose one person's plan.]
* [Stay out of it.]
-
Ms Tan: Dinner starts at 6pm sharp. Three courses. A seating plan. Obviously.
Jess: Boring! Barbecue on the roof. With fireworks. Obviously.
Mira: And I'd love us all to sing together after dinner! But everyone wants something different... Can you help us? #vocab: help out
-> mediate_loop

= mediate_loop
{stopping:
- Ms Tan: Well? Whose plan is better? #loop: mediate #stretch
- Jess: Pick! Pick me! #loop: mediate #stretch
- Mira: What do you think we should do? #loop: mediate #stretch
}
* [Ms Tan's plan is best. #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  Jess: Ugh. Of course it is. #explain: picking_sides
  -> mediate_loop
* [Jess's plan! Fireworks! #tone: neutral #lvl: 1]
  ~ rel_family -= 1
  Ms Tan: Unbelievable. #explain: picking_sides
  -> mediate_loop
* [I don't know. You decide. #tone: neutral #lvl: 1]
  Mira: Hmm... but we asked you! #explain: picking_sides
  -> mediate_loop
+ {band == 1} [Dinner at 6pm. Then dessert on the roof. Then songs. #tone: warm #lvl: 1 #ladder: combine_plans #speak]
  -> agreed
+ {band <= 2} [How about dinner at 6pm, then dessert on the roof, and songs after that? #tone: warm #lvl: 2 #ladder: combine_plans #speak]
  ~ rel_family += 1
  -> agreed
+ {band >= 2} [What if we combine them? A proper dinner at 6, dessert on the roof with a few sparklers, then everyone sings. Does that work? #tone: warm #lvl: 3 #ladder: combine_plans #speak #vocab: combine]
  ~ rel_family += 1
  -> agreed
+ {band >= 3} [So Ms Tan wants it done properly, Jess wants something exciting, and Mira wants us all together. What if we have a proper dinner at 6, go up to the roof for dessert and sparklers, then finish with songs? Would that work for everyone? #tone: warm #lvl: 4 #ladder: combine_plans #speak #vocab: work for]
  ~ rel_family += 1
  -> agreed

= agreed
Ms Tan: ...Acceptable.
Jess: Sparklers count as fireworks. I'm counting them.
Mira: Perfect! Dinner at 6, the roof at 7.30, and songs at 8.30! #note: dinner=6 #note: roof=7.30 #note: songs=8.30
Practise the plan. Put the chunks in order. #game: phrase_fit:family_plan
You summed up what each person wanted, offered one plan with something for everyone, and checked. #pattern: negotiation #framework: summarise_propose_check
-> DONE

=== f2_sunday ===
Sunday evening. Dinner was excellent, and Ms Tan's seating plan worked. Jess tugs your sleeve. #vocab: sparklers
-> roof_check

= roof_check
Jess: When do we go up to the roof? I've been waiting all day! #recall: roof
* [7pm]
  Jess: 7? It's already past 7! #explain: check_notes
  -> roof_check
* [8.30]
  Jess: That's when Mira wants to sing! #explain: check_notes
  -> roof_check
+ [7.30 #correct]
  Jess: Five minutes! Yesss!
  -> roof

= roof
On the roof, Jess and Ms Tan reach for the box of sparklers at the same time.
Jess: I light them. I'm the fireworks expert!
Ms Tan: You'll set the building on fire. I'll do it.
Mira looks at you and smiles. #explain: keep_the_peace
* {band <= 2} [Jess first, then Ms Tan. #tone: warm #lvl: 1 #ladder: take_turns #speak]
* {band <= 3} [Jess, you light the first one, and Ms Tan, you light the last one? #tone: warm #lvl: 2 #ladder: take_turns #speak]
  ~ rel_family += 1
* {band >= 3} [How about taking turns? Jess starts the show, and Ms Tan lights the finale, the big one at the end. #tone: warm #lvl: 3 #ladder: take_turns #speak #vocab: finale #vocab: take turns]
  ~ rel_family += 1
* {band == 4} [Why don't you take turns? Jess opens the show, since she's the expert, and Ms Tan gets the finale, which is the most important one anyway. #tone: warm #lvl: 4 #ladder: take_turns #speak #vocab: finale #vocab: take turns]
  ~ rel_family += 1
-
Jess lights the first sparkler with a grin. At the end, Ms Tan doesn't reach for the lighter. She snaps her fingers, and a small blue flame appears, and the last sparkler bursts into light.
Jess: Show-off!
Ms Tan: Expert.
{rel_family >= 2: Mira: Thank you for helping. This is what our team feels like at its best. Now, everyone: time to sing!|Mira: Thank you for coming. Now, let's sing!}
You suggested a fair way to share, so nobody had to lose. #pattern: negotiation #framework: propose_reason_confirm
-> DONE
