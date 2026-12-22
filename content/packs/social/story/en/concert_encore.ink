// Hanashishou 話匠 — Social Life / Special guests / The encore
// Help a singer backstage before her concert, then give her an honest opinion on the encore.

VAR band = 2
VAR rel_singer = 0

=== k1_backstage ===
You're volunteering backstage at a concert. Twenty minutes before the show, the singer is searching every table, looking worried. Guess: what's a good first thing to do? #predict: check_in #explain: about_singer #vocab: backstage
* [Ask if she's OK, and offer to help. #correct]
* [Ask her for a photo.]
* [Say nothing; she's busy.]
-
Singer: Oh no, oh no... I've lost my setlist! The show starts in twenty minutes! #vocab: setlist
* {band <= 2} [I will help you look. #tone: warm #lvl: 1 #ladder: offer_help_now #speak]
* {band <= 3} [Don't worry, I'll help you look. Where did you last have it? #tone: warm #lvl: 2 #ladder: offer_help_now #speak]
  ~ rel_singer += 1
* {band >= 3} [Don't worry, we'll find it. Where did you last see it? Let's start there. #tone: warm #lvl: 3 #ladder: offer_help_now #speak]
  ~ rel_singer += 1
* {band == 4} [Don't panic, we've got twenty minutes. Where did you last have it? I'll check the dressing room while you check the stage. #tone: warm #lvl: 4 #ladder: offer_help_now #speak #vocab: dressing room]
  ~ rel_singer += 1
* [I'm busy too. #tone: blunt #lvl: 1]
  ~ rel_singer -= 1
  Singer: Oh... sorry, of course. #explain: kind_words_backstage
  You feel bad, and help her look anyway.
-
You find it under a chair in the dressing room.
Singer: You found it! Thank you so much! Let's see: the show opens at 7pm, and the encore is song 12. #note: encore=song 12
Singer: But I still can't decide: should the encore be a fast song or a slow song?
-> opinion_loop

= opinion_loop
{stopping:
- Singer: Fast or slow? What do you think? #loop: opinion #stretch
- Singer: I really want your honest opinion! #loop: opinion #stretch #vocab: honest
- Singer: Just tell me which one you'd choose, and why! #loop: opinion #stretch
}
* [Both are good. #tone: neutral #lvl: 1]
  Singer: Hehe, that's kind, but I need you to choose! #explain: give_an_opinion
  -> opinion_loop
* [I don't know. #tone: neutral #lvl: 1]
  Singer: Hmm... no ideas at all? #explain: give_an_opinion
  -> opinion_loop
+ {band == 1} [A fast song. Everyone can dance. #tone: warm #lvl: 1 #ladder: give_opinion #speak]
  -> decided
+ {band <= 2} [I think a fast song is better. Everyone can sing along. #tone: warm #lvl: 2 #ladder: give_opinion #speak #vocab: sing along]
  ~ rel_singer += 1
  -> decided
+ {band >= 2} [I'd go with a fast one. Everyone will want to sing along at the end. What do you think? #tone: warm #lvl: 3 #ladder: give_opinion #speak #vocab: sing along]
  ~ rel_singer += 1
  -> decided
+ {band >= 3} [Personally, I'd end on a fast song: people will leave on a high, remembering singing together. But it's your show; what feels right to you? #tone: warm #lvl: 4 #ladder: give_opinion #speak #vocab: on a high]
  ~ rel_singer += 1
  -> decided

= decided
Singer: A fast song, so everyone sings together. Yes! That's what I wanted too. Thank you for being honest!
Practise giving your opinion. Put the chunks in order. #game: phrase_fit:encore_opinion
You gave a clear opinion, a reason, and asked for hers. #pattern: small_talk #framework: opinion_reason_invite
-> DONE

=== k2_after_show ===
The concert ends. The whole hall is singing. Then the lighting crew calls you on the radio. #vocab: crew
-> encore_check

= encore_check
Lighting crew: Quick, which song is the encore? We need to set the lights! #recall: encore
* [Song 2]
  Lighting crew: Song 2? That was the second song of the night! #explain: check_notes
  -> encore_check
* [Song 21]
  Lighting crew: There are only fourteen songs tonight! #explain: check_notes
  -> encore_check
+ [Song 12 #correct]
  Lighting crew: Song 12, got it. Lights ready!
  -> thanks

= thanks
After the show, the singer runs over to you, still glowing.
Singer: Did you see? Everyone sang the encore with me! Thank you for helping today.
* {band <= 2} [It was a great show! #tone: warm #lvl: 1 #ladder: compliment_show #speak]
* {band <= 3} [The show was great. The encore was my favourite part. #tone: warm #lvl: 2 #ladder: compliment_show #speak]
* {band >= 3} [That was amazing. Hearing the whole hall sing the encore with you was the best part! #tone: warm #lvl: 3 #ladder: compliment_show #speak]
* {band == 4} [That was incredible. Ending on a fast song brought the whole hall together; I don't think anyone will forget it. #tone: warm #lvl: 4 #ladder: compliment_show #speak]
-
{rel_singer >= 2: Singer: Hehe, you helped make it happen! Come again next time, OK? I'll save you a spot by the stage!|Singer: Thank you! See you next time!}
You thanked her with something specific, so it meant more. #pattern: thanks #framework: thank_specific_impact
-> DONE
