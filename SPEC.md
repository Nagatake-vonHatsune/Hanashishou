---
title: "Hanashishou 話匠: Product Spec"
subtitle: "Handover brief for Claude Code, v3 (30 October 2026): adds name and identity; v2 added Evaluator mode and Vocabulary Trainer"
---

# 1. Purpose

A free, offline, browser-based game for practising spoken English. Students play through short chat-style conversations, choose how to respond, say their lines aloud, and get explanations of why one response works better than another.

The goal is fast adaptation. Students should learn to recognise conversational patterns, use reusable speech frameworks, predict where a conversation is going, and gain the confidence to improvise.

**Primary use:** practice at home, on a commute, or in flight (no internet).

## 1.1 Name and identity

- **Name:** Hanashishou, always shown with its kanji **話匠** on the title screen and app icon. 話 (*hanashi*) means talk or story; 匠 (*shō*) means master craftsman, as in 巨匠 (*kyoshō*, maestro). Together: "craftsman of speech."
- **Why the kanji must always appear:** written in romaji alone, *hanashishou* could be read by Japanese speakers as 話し症 ("talking condition"). The kanji fixes the meaning.
- **Spelling:** "Hanashishou" everywhere in English text (not Hanashisho or Hanashishō). Repo and code identifiers: `hanashishou`.
- **Tagline:** *Train with the master. Speak like a lion.*
- **Mascot:** a lion master who coaches the student, representing confidence. The lion links both cultures: Japan's 獅子舞 (shishimai) and the lion dance students see at Chinese New Year in Malaysia. The mascot appears on the title screen, in explainer cards and in the Evaluator. Simple or ASCII art for the MVP. Mascot name: **Sifu Shishi-ou** (Cantonese 師父 "master" + Japanese 獅子王 "king of the lions"; 獅子王師匠 in the Japanese interface), chosen by Sam on 31 Oct 2026.
- **To check:** a native Japanese speaker should confirm the name reads naturally before any public release.

# 2. Audience

- Japanese working adults living in Malaysia, taught by Sam.
- Mixed English levels: beginner, intermediate, and those pushing towards advanced.
- Support language for explanations: Japanese (from the MVP). Malay comes in a later phase.
- Scenarios reflect their real lives in Malaysia, including Malaysian English they will hear (for example "can or not?", "lah"), explained but not taught for production.

# 3. Non-negotiable principles

1. **Free to run.** No paid APIs, no paid services, no runtime server. Hosting on free static tiers.
2. **Offline-first.** After the first visit, the full game works in airplane mode.
3. **Modular.** Content, languages, minigames and the level system are separate modules with clear interfaces, so each can grow without rewriting the others.
4. **Scalable later.** Data collection, classroom mode and more languages bolt on in later phases without restructuring the MVP.
5. **Speak aloud, no fail state.** The game prompts speech but does not listen or grade pronunciation. Mistakes lead to explanation and retry, never a game over.

# 4. Core experience

## 4.1 Look and feel

- Chat-app interface, inspired by the dialogue-driven style of Antioch: Scarlet Bay, The Walking Dead and The Wolf Among Us.
- Simple graphics: character avatars as initials, emoji or ASCII art. No illustrated scenes in the MVP.
- Must work well one-handed on a phone and also on a PC browser.

## 4.2 Structure

- **Settings** (for example Office, Daily Life, Home and Condo, Health) contain **Chapters**, which contain **Episodes** (10 to 15 minutes), which contain **Scenes** (2 to 4 minutes, so a short commute is enough).
- Characters remember how the student treated them (relationship values), so tone has consequences rather than simple right or wrong answers.

## 4.3 Navigation (MVP)

- Home: Continue, Browse, Random, Focus (section 8.2), First steps (beginner chapters, section 8.4), Vocabulary, Framework Library, My Level, Settings.
- During any scenario: an **End and evaluate** button, available at all times, which stops the scenario and opens the Evaluator (section 6.4).
- Browse: Setting, then Chapter, then Episode, with completion markers.
- **Random picker:** picks an unplayed or least-recently-played scene. Optional filters: setting, length, and difficulty band.

## 4.4 Clear instructions and the gentle nudge (Sam's request of 22 December 2026)

Sam: "clearer notation that they are to pick", "the student should be guided on what to read and then act clearer", and "a way to blink or highlight the next step or surface a tooltip if the student is taking too long once in a while".

- **Action line:** every exercise opens with one bold line that says what to do ("Read the sentence, then tap what fits the gap."), in the interface language, above the question. `<ActionLine kind="..." />` in `src/nudge/ActionLine.tsx`; strings `action.*`. A new exercise starts with one.
- **The path of a turn:** in a scene the step guide shows 1 Scene, 2 Their line, 3 Your turn, with the current step marked (Instructions Full and Standard; Minimal leaves it out). The line or narration to read now is outlined, and at a reply the instruction names the person: "Read what {who} said (outlined), then tap the reply you would say." `src/nodes/Guide.tsx`, `readNow` in `src/nodes/Interaction.tsx`.
- **Gentle nudge:** when a student has paused for a long time, the next step gets an outline (three slow pulses; still with reduced motion) and a short tip. It waits 20 seconds without a tap, key or scroll, longer where there is more to read (a tenth of a second for each character past 120), 60 seconds at most; then none for 2 minutes, or for 10 after the student closes one with ✕ or Escape. It outlines where to act (all the choices, the tiles, Check, Next), never the right answer. Focus never moves; a live region reads the tip. None in timed tests, with the conversation timer on, while speaking, in class view or a step of a class lesson (the teacher sets the pace), or in pair mode; a screen can ask for quiet with `data-no-nudge`. Settings → "Tip after a long pause" switches it off. `src/nudge/nudge.ts` is the same file as Kata-Kata's `src/core/nudge.ts` (change both together); what it points at is in `src/nudge/steps.ts`. Tests: `tests/unit/nudge.test.ts`, `tests/e2e/nudge.mjs`.

# 5. Scene building blocks

Every scene is assembled from these node types. Each is implemented as a separate UI component.

| Node | What happens | Trains |
|---|---|---|
| Dialogue line | A character speaks (text + text-to-speech). | Listening |
| Explainer card | Optional "why" panel: context, culture, tone. English + support language. | Nuance |
| Choice | Branching options, each tagged by tone (warm, neutral, blunt, formal) and level. | Register, judgement |
| Speak-aloud prompt | Student says the line aloud, then self-rates: smooth, hesitated, skipped. | Fluency, confidence |
| Loop | The conversation circles a topic until handled well. Wording changes each pass; the theme stays. | Topic control |
| Recall check | A character returns to something said earlier. Student must recall the detail or the phrase. | Active recall, listening |
| Prediction | Before a scene, the student guesses what will be asked or what tone fits. Scored at the end. | Situational prediction |
| Minigame | See section 8. | Sentence structure |
| Pattern card | End-of-scene card naming the framework used. | Pattern recognition |

# 6. Adaptive difficulty

## 6.1 Levels

Four internal bands. CEFR labels are approximate guides only.

| Band | Label shown to student | Rough CEFR guide |
|---|---|---|
| 1 | Foundation | A2 |
| 2 | Developing | B1 |
| 3 | Confident | B2 |
| 4 | Advanced | C1 |

## 6.2 How the level moves (rules-based, offline)

- **Signals:** the level of choices picked, self-ratings on speak-aloud prompts, minigame accuracy, recall-check accuracy.
- The game keeps a rolling score over recent signals. Sustained strong performance moves the band up. Weak performance moves it down silently. The student never sees a demotion.
- **Stretch moments:** roughly one in five key exchanges is pitched one band higher. Handling it well counts double towards moving up. This is the "occasional rev up" so students grow organically.
- The current band is passed into the story script as a variable, so writers can vary character lines and choices by band.
- The student can manually set a starting band, and adjust it in Settings.

## 6.3 Level Ladder cards

After key exchanges, show the same intent at several levels, with notes on what makes each step higher. This teaches students to see the difference between a lower-level and a higher-level sentence.

Example (asking a colleague for a file):

| Band | Sentence | What changed |
|---|---|---|
| 1 | Can you send me the file? | Basic request |
| 2 | Could you send me the file when you have a moment? | Softer modal ("could"), time softener |
| 3 | Would you mind sending me the file before Thursday's meeting? I'd like to review it first. | Indirect request, deadline, reason |
| 4 | Month-end, I know! No rush today, but could I get the file before Thursday? Then I can flag anything before we meet. | Shows you understand their week, softening that fits the size of the request, purpose |

Band 4 is not band 3 with rarer words or longer sentences (Sam, 22 December 2026). The standard, its sources and the check of every
band 4 reply are in `docs/ADVANCED-REPLIES.md`.

**Wrong replies (22 December 2026).** Every key moment outside the tutorial also offers one wrong reply (`traps.json`). At bands 1 and
2 it is plainly wrong: meaning, grammar, rude or unclear. At bands 3 and 4 the language is correct and the move is wrong:
formality, face, implication, timing, too much, word-for-word, or too sure or unsure. Picking it says nothing aloud and ends
nothing: the reason shows in its place and the student chooses again. It counts as a choice that did not work (value 0) and
comes back in the reply practice at the end of the scene. After the right pick, the Level Ladder card explains every option
that did not work, whichever was picked.

## 6.4 Evaluator mode

Runs automatically at the end of a session, or whenever the student taps **End and evaluate**.

**What it shows:**

1. **Your level for this session:** a band (Foundation, Developing, Confident, Advanced) based on the choices made, minigame and recall results, and speaking self-ratings in this session. Shown next to the student's overall level across all sessions.
2. **Sentences at your level:** 2 to 4 sentences the student actually chose this session that best represent the band they reached.
3. **One level below and one level above:** for each of those sentences, the equivalent sentence one band lower and one band higher, with short notes on what changes between them (for example "adds a reason", "softer modal", "indirect request").
4. **Next step:** the one or two sentence features that most separate the student from the next band, with a link to a scene that practises them.

**Rules:**

- **Honest about what it measures.** The game does not hear the student. The level reflects the sentences they chose and recognised, not their spoken accuracy. The results screen states this plainly in one line.
- **Small samples are marked provisional.** If a session was ended early with too few signals, the result says "provisional" instead of overstating confidence.
- **Never discouraging.** A session level lower than the overall level is framed as "this scene stretched you", not as a drop.
- Results save locally and feed the My Level history screen (a simple trend over recent sessions).
- The results screen is designed so it can later be exported or shared for classroom use (Phase 3), without changing its layout.

**What's next** (Sam, 29 December 2026: «say the user me or student finishes chapter the end screen will prompt them to continue with another related exercise»). Every end screen offers one related exercise as its main button, with Home beside it: episode results, role-play, Focus round, lesson, the three kinds of exam practice, games, Redo my mistakes, vocabulary review, free talk and the last kana set (emails and talk cards already had their next one; First steps too).
- **Which one** (`src/next/index.ts`, pure): straight after an episode its role-play; then Redo my mistakes when something is due, once a visit; a lesson and the round of the same pack lead to each other; then what is still open in the chapter, in the order its class lessons take it (`chapterSteps`, from `src/classlesson/plan.ts`), another kind than the one just done where there is one; then the next chapter of the setting; then an episode for the learner's level (`recommend`). A screen with no chapter goes on in the chapter of the last episode. When every episode of the chapter is done, the card says so.
- **No circles:** what was finished since the app was opened is not offered again. This is kept in memory only, so nothing new is stored in the profile (`forgetDone` clears it for another learner).
- **On screen** (`src/next/NextCard.tsx`): under 60 % right (`PASS_ON`) «again» stays the main button and the next exercise waits beside it. Nothing shows in class view or while a class lesson is open: the teacher sets the pace. The tutorial leads to the level check, an episode left half-way to its own Continue.
- The «← Kata-Kata» chip of an episode stays on its results.
- Tests: `tests/unit/next.test.ts`, `tests/e2e/next.mjs`. The `next.*` texts in Japanese and Malay are drafts for a native reader (`docs/translation-review.md`).

**Content requirement:** every key choice in a script links to a Level Ladder entry (`#ladder: key`) holding the same intent at all four bands. The Evaluator pulls its below/above sentences from these entries, so writers must supply all four bands for every key choice.

# 7. Notepad

An optional panel beside the chat.

- **Assist mode:** key details (names, times, amounts, places, what is being asked) are added automatically as they are spoken, and highlighted in the line.
- **Recall mode (minigame):** the student taps the words they think matter. Their picks are compared with the key points marked in the script. Feedback shows what they missed and why it mattered.
- **Off:** no notepad.

Purpose: teach students what to pay attention to in spoken sentences.

# 8. Minigames

Each minigame is a self-contained module with a standard interface (input: prompt data from the script; output: score and mistakes). New minigames can be added without touching the story engine.

**MVP minigames:**

1. **Sentence Builder:** assemble a sentence from word tiles, front to back (the first word first). The build-from-the-back variant was dropped on 22 December 2026 (Sam: "Only have it front to back").
2. **Phrase Fit:** fit phrase chunks together to complete a longer sentence (for example opener + request + reason + softener).

3. **Vocabulary Trainer:** see section 8.1. Runs both as a standalone mode from Home and as a short minigame inside scenes.

**Later candidates:** tone sorting (arrange lines from casual to formal), level-up rewrite (pick the upgrade for a weak sentence), odd one out (which reply is inappropriate here), listening dictation from text-to-speech.

## 8.1 Vocabulary Trainer

A flashcard-and-quiz trainer in the style of Anki, using spaced repetition: words the student gets wrong come back sooner, words they know come back less often. Fully offline.

**Where words come from:**

- **From play:** key words in each scene are tagged (`#vocab: word`) and added to the student's deck automatically when the scene is played. The card keeps the sentence where the student met it.
- **Starter decks:** a core deck per setting and per band, so students can train before playing.

**Quiz modes:**

| Mode | What the student does | Example |
|---|---|---|
| Synonym | Pick the word closest in meaning. | "urgent": pressing / casual / optional |
| Antonym | Pick the opposite. | "reluctant": eager / unwilling / hesitant |
| Best word | Choose the word that best fits a gap in a sentence. | "Could you ___ the meeting to Friday?" move / push / postpone |
| Correct usage | Pick the sentence where the word is used correctly. | Which sentence uses "afford" correctly? |
| Opposite sentence | Pick the sentence that means the opposite of the given one. | "I'm not against the idea." |
| Nuance finder | Choose between near-synonyms by shade of meaning, tone or formality, with an explanation. | ask / request / demand |
| Mixed | A blend of all modes, weighted towards the student's weakest. | |

**Card content (per word):** the word, its band, a meaning in English plus the support language, the scene sentence where it was met, synonyms and antonyms with nuance notes, common word combinations (for example "make a request", not "do a request"), and one sentence at each of two bands showing it in use.

**Session design:** short daily reviews (about 5 minutes) with a "due today" count on Home. Every answer, right or wrong, shows a one-line explanation, so the quiz teaches as well as tests.

**Scheduling:** a simple, free, open-source spaced-repetition method that runs on the device. Claude Code to choose and document it, and keep it swappable as its own module.

**Link to levels:** vocabulary results feed the level system (section 6) as one more signal, and the deck favours words from the student's current band and the band above.

## 8.2 Focus packs (集中練習; Sam's brief of 15 November 2026, phase 1 built 28 November 2026)

Focused activity packs outside the scene mode, for targeted practice in class (often on a laptop or a TV) and at home on a phone. Each learnt language has its own Focus: the English packs and lessons below, and (since 11 December 2026, Sam: "All four, and include English if possible") Malay and Japanese packs in the same formats, where the sentences practised are Malay or Japanese and the explanations are English plus the other support language (drafts for native review). Focus shows the packs of the language set in "I'm learning". Aim (English): move an intermediate (B1) working adult towards upper intermediate (B2) and business English, with C1 as a stretch. Proficient (C2) comes later.

- **Where:** a Focus section on Home and its own route (`#/focus`). Labels: en "Focus", ja "集中練習", ms "Fokus".
- **Bands:** each pack shows the bands it covers, using the internal bands (2 Developing ≈ B1, 3 Confident ≈ B2, 4 Advanced ≈ C1); CEFR labels are guides only (6.1). A pack is played by band or Mixed; Mixed favours the learner's band and the band above, as the vocabulary deck does (8.1).
- **Results:** grammar items and emails feed the level as minigame accuracy, free talk as a speak-aloud self-rating (6.2). Only work at or above the learner's band counts; work above it that goes well counts double. Items that did not go perfectly go to Redo my mistakes (by concept; see below). A move up is shown; a move down never is.
- **Views:** Phone (compact; the talk timer starts at 60 s) and Class view (a laptop, a TV or projector, an iPad, or a phone held sideways; the talk timer starts off). Class view in detail:
  - **Records nothing by default.** A class run leaves the device's learner untouched: no level signals, no mistakes, no unit results, no talk-card attempts, no saved email text (and the learner's saved draft is not shown on the screen). A "Record for this learner" switch in the class bar (off by default; setting `focusRecord`) turns normal recording on. Redo my mistakes is the learner's own practice and always records.
  - **Keys and presenter clickers:** → / Space / PageDown next; ← / PageUp back; 1 to 4 choose; R reveal; P play audio; H hide or show the support-language text. Next reveals first and then moves on, so a two-button clicker is enough: on a grammar item it shows the answer, then goes to the next item; on an email gap it highlights the right option, then fills it; on a talk card it starts, stops and then shows the models. A revealed answer scores 0. Speech only ever starts inside the key press or tap (the iOS rule, section 11).
  - **Layout scales to the viewport**, not fixed pixels (one size unit from the viewport, about 15 px on a phone held sideways at 844×390, 24 px on an iPad at 1180×820 and a laptop at 1280×720, 34 px at most on a TV at 1920×1080). On a phone held upright, a short hint says to turn it sideways for the TV.
  - **Screen stays awake** (Screen Wake Lock API, asked again when the page is visible again, failing silently). Fullscreen is offered only where the API exists. On iPhone the class-view menu suggests adding Hanashishou to the Home Screen.
  - Audio plays through the device as usual, so over HDMI or AirPlay.
- **Privacy:** offline, no network calls and no accounts; nothing leaves the device unless the learner taps Send in the ⚑ feedback box. Typed email text is saved on the device only.

- **Redo my mistakes by concept** (Sam, 22 December 2026: "if they make a mistake, they can review that wrong question and choose the correct answer, and then it also tests them on that concept using a different question or questions in the future"). Every question has a concept: what it tests (`src/concepts`; a grammar item's pack and topic, a lesson item's slip, an email gap's part, an exam question's skill, a scene minigame's type, an English primer task's chapter (practice only, so counted for variety but never in Redo); each recall check is its own). After a miss the fix shows at once and the learner picks the right answer there and then, which clears nothing. Redo my mistakes keeps one record per concept with the questions missed on it, and asks a **different** question of that concept (a fresh sentence, options in a new order; lesson items in the same format first, from any lesson of the learnt language; an email gap of the same part from another email; an exam question of the same skill, the same part first). The missed question comes back only when its concept has no other (a recall check: the same question, options reshuffled). A right answer on a question of the concept the learner has not missed clears it: in Redo at once, in normal play once the last miss is at least 10 minutes old. **Spaced review** (Sam, 22 December 2026: "so what students missed comes back days later"): a cleared concept is not dropped but comes back in Redo for a quick check 2, 6 and 14 days later (`SPACING_DAYS` in `src/mistakes`; one question each time, a different one where the concept has others); a right answer moves it to the next gap, a miss starts it over, right answers before a check is due do not count, and after the last check it leaves the list. Until a check is due the record stays out of Redo; the Redo tile counts only what is due and shows how many are waiting for a check. Records saved before this get their concept from their ids. Class runs still record nothing unless the Record switch is on. Every concept should have at least 6 different questions; `tests/unit/variety.test.ts` checks it and `docs/variety.md` (`npm run variety:doc`) lists them all.
- **New ways to ask** (Sam, 29 December 2026): a grammar item the learner has met may come back as "Does this sentence work here?" (its sentence, right or with one of its own wrong answers in it; when it doesn't work, the learner then picks what does) or, on a device with a voice, as a dictation built from tiles. The first time, an item is always asked its own way (`src/focus/forms.ts`).
- **Fresh order:** options are shuffled every time a question is shown (Focus items, lessons, emails, Level Check, exam, recall redo), and the Sentence Builder and Phrase Fit lay out their tiles in a new order each showing.

**Pack A, grammar** (three packs of 30 items, 10 per band): tenses at work; prepositions; softening and conditionals. Item types: choose the right form (3 or 4 options, a one-line explanation for every option), fix the mistake (tap the wrong word, then choose the correction), build the sentence (the Sentence Builder). Every item has a band, a short rule note and a work context set in Malaysia.

**Topic homes** (Sam, 30 Dec 2026): a grammar topic in one place, first on Focus home. Tenses is the first: a section for each form (fifteen, with a teaching card, then its drill), eight that set forms side by side, five for advanced use (if, reported speech, wish, polite past forms, reports), and an all-in-one run that mixes every form (20 questions, or 10 at one level). The questions stay in their packs, so progress is shared, and the packs' own addresses still work. Prepositions is the second: twelve sections by use, four side by side, three advanced. Then articles, nouns and amounts (19 sections), can/must/should/might/would (12), building sentences (18: questions, no, the passive, joining), describing and comparing (10) and verb patterns (10). Routes `#/focus/topic/<id>`, `#/focus/topic/<id>/<section>?mode=2|3|4|mix`, `#/focus/topic/<id>/all?mode=…`. See docs/AUTHORING.md, "Topic homes".

**Trouble spots for Japanese speakers** (Sam, 12 Dec 2026): grammar packs on their own shelf on Focus home, after the other packs, in the same formats as Pack A: a, an and the (45 items); plurals and countable nouns (46 items); in, on and at for time and place (52 items); present perfect or past simple (50 items); L, R and TH sounds (47 items: 32 hear-and-pick minimal pairs spoken by the device voice, 15 say-it sentences with a self-rating; practice only, so no level signal, and nothing is recorded). Each rule note says why the slip is common for Japanese speakers. (45 each at first; the variety pass of 22 December 2026 added items to every topic with fewer than 6.)

**Ideas carried across the languages** (Sam, 24 December 2026: any concept one language's questions check goes into the others where it transfers): ten more English packs on the same shelf, 485 items, each for an idea that the Malay or Japanese questions already tested: joining ideas (`joining`, 48), the passive (`passive`, 48), giving, lending, letting and passing on what people said (`giving`, 51), saying no and answering a negative question (`negation`, 48), must, may, should and might (`must-might`, 49), describing (`describing`, 49), amounts, rates and limits (`amounts`, 49), building words (`word-building`, 48), idioms with body words (`idioms`, 47), and names, titles and formal words (`people`, 48). 15 to 18 items per band and 6 or more per topic, explained in English, Japanese (two depths) and Malay. The Japanese and Malay explanations are drafts for native review.

Malay has five such packs (24 December 2026), 255 items, for ideas that the English and Japanese questions already tested: whether something happens or someone does it (`ms-change`, 49), giving, lending, letting and passing on words (`ms-giving`, 51), saying no, not all, without, and must or needn't (`ms-negation`, 53), amounts and rates (`ms-amounts`, 50), and describing feelings, manner and degree (`ms-describing`, 52). All drafts for native review.

Japanese has ten (24 December 2026), 473 items, for ideas that the English and Malay questions already tested: joining ideas (`ja-joining`, 52), the passive (`ja-passive`, 49), saying no, without, and only (`ja-negation`, 48), must, may, had better and might (`ja-must-might`, 47), describing (`ja-describing`, 48), telling and passing on what people said (`ja-telling`, 46), amounts, big numbers and limits (`ja-amounts`, 47), names, titles and formal words (`ja-names`, 45), building words (`ja-word-building`, 46), and idioms with body words (`ja-idioms`, 45). Explained in Malay and English, with small kana on every line. All drafts for native review.

**Trouble spots in Malay and Japanese** (22 December 2026, Sam: the three languages at equal content and quality): the same shelf for the other learnt languages, aimed at the same ability per level and not at the same list. Japanese, written for Malay speakers: verb and adjective forms (`ja-forms`, 53 items), verb pairs such as 開く and 開ける with ている and てある (`ja-pairs`, 48), counting (`ja-counters`, 46), giving, receiving and favours (`ja-giving`, 46), and long sounds, small っ, ん and つ (`ja-sounds`, 49, practice only). Malay, written for Japanese speakers: affixes (`ms-affixes`, 46), the passive (`ms-passive`, 46), joining ideas (`ms-linkers`, 45), and l and r, the weak e and word endings (`ms-sounds`, 47, practice only). Malay's beginner trouble spots (A1 to A2) are Kata-Kata's eleven Jangan Silap! packs: the shelf links to them (`KATAKATA_SILAP`) and does not repeat them. No JLPT or other test format is claimed. All drafts for native review.

**Pack B, finish the email** (8 emails): ask for information, reschedule a meeting, chase a late reply, apologise for a delay, decline politely, confirm arrangements, introduce a colleague, reply to a complaint. Each has a brief (who, why, relationship), 3 to 5 gaps whose options differ in register (too casual / right / too stiff) with a note on each, a "write your own" step, model answers at bands 2, 3 and 4, and a self-check list the learner ticks.

**Pack C, free talk** (12 prompt cards, B1 to C1, mostly business): topic, 3 guiding questions, a framework from `content/shared/frameworks.json`, 4 to 6 useful phrases and buy-time phrases. Flow: optional speaking timer (30, 60, 90 or 120 s), self-rating, then model answers at bands 2, 3 and 4 read aloud with text-to-speech (replay and slow).

Authoring rules: docs/AUTHORING.md, "Focus packs".

**Lesson mode** (Sam's brief of 28 November 2026; Focus packs first, then business, then daily life). A 25 to 30 minute lesson alongside the short packs, which stay as they are. One lesson per grammar pack: tenses ("Giving a project update"), prepositions ("Arranging a visit"), softening and conditionals ("Asking for changes politely"). Route `#/focus/lesson/<id>`; listed on Focus home and on its pack's screen. **Business lessons** (four, listed under a "Business" heading after the Focus lessons; set in a Japanese company's office in Malaysia): meetings (opening, opinions, agreeing and disagreeing politely, summarising actions), phone and online calls (starting, checking understanding, asking to repeat, bad connections, closing), presenting numbers (trends, comparisons, approximations) and negotiating (proposing, conditions, conceding, saying no softly).
- **Five timed parts:** warm-up 3 min, model and input 5, controlled practice 8 to 10, freer speaking 8 to 10, wrap-up 3 with a 3 to 5 item exit check. A timeline shows every part's minutes and a clock for the current part (counting only; no sound). Tapping a part jumps to it.
- **Two ways, one lesson:** self-paced in phone view (records as Focus does); teacher-led in class view, where Next reveals and then moves on, Back goes back (a done item is shown answered and not recorded again), 1 to 4 choose, R reveals, P plays a right answer, and each part's opening card shows a teacher tip. "Record for this learner" stays off by default.
- **Right, wrong and too blunt:** every option has a verdict. Correct ones keep the level ladder (≈ B1, B2, C1); wrong ones have an error type (articles; plurals and countable nouns; tense and aspect; prepositions; word order; dropped subjects; wasei-eigo and false friends) and a note of 25 words or fewer; blunt ones (good English, wrong for the situation) show in amber, not red, with the softer version as their fix, and score as not right. Every option also has a meaning (the key word, what it means here, why it fits or not; 20 words or fewer), shown for all options after the answer. Wrong and blunt picks go to Redo my mistakes; a reload resumes at the start of the current part. Four formats in every lesson: (a) tap every sentence that works, (b) spot the error and say the fix aloud, (c) near-miss pairs, (d) find the slip a Japanese speaker makes, with why. Wrong sentences are never read aloud. Arguable wrong options go to `docs/lesson-review.csv` for Sam.
- **A lesson done again** (Sam, 29 December 2026: more questions and variety), self-paced: the parts, model cards and talk steps stay, but the exit check draws from a second set (`spare`, five per lesson in all 42 lessons), controlled practice comes in a new order, and about half of the items met before are asked in another of the four formats. The first run always follows the lesson as written; a class run always does.
- **Checks:** at least 30 items per lesson, all four formats, at least 25% of options wrong; the build fails otherwise (`npm run check:lessons`). Authoring rules: docs/AUTHORING.md, "Lessons".

**Deep-link parameters (Kata-Kata → Hanashishou; concept ladder plan section E, phase F5; 4 December 2026).** Kata-Kata links into Focus lessons, grammar rounds and episodes with optional query parameters in the hash. Grammar (all optional; anything malformed is ignored, never an error):

- `target=en|ms|ja` on `#/focus/lesson/<id>`, `#/focus/<pack>[/<unit>]` (Sam, 24 December 2026: the question sets on Kata-Kata's concept ladders), `#/primer/<chapter>` (First steps) and `#/play/<pack>/<episode>` only. If it differs from the learner's learnt language, a confirm card ("Switch to Malay for this?", in the interface language) comes before anything else; nothing changes until the learner taps Switch, which is the only profile write the parameters can cause. Cancel opens the route in the current language, or goes Home when the route needs the other one (a lesson, a Focus pack or a First steps chapter belongs to one learnt language). The card is shown after the first-run check; episodes skip that check as before.
- `topic=<topic id>` on `#/focus/<pack>?mode=2|3|4|mix` (grammar packs): the round draws only from that topic (all bands under `mix`, that band otherwise). An unknown topic, or one that is not a grammar topic, is ignored: the round uses the whole pack and a small note says so.
- `from=katakata&concept=<id>&back=<hash route>` on any route: a "← Kata-Kata" chip above the screen that opens `https://katakata.vonhatsune.workers.dev/<back>`. The host is fixed. `back` must match an allowlist of Kata-Kata hash routes (`#/kala[/…]`, `#/banding[/…]`, `#/sambung[/…]`, `#/sifat[/…]`, `#/nombor[/…]`, `#/sedia/N[/x]`, `#/konsep/<id>`, `#/main[/…]`, `#/jambatan`, `#/semak`, `#/en/sedia|bacaan|latihan/…` (the English course); segments of letters, digits, `_` and `-` only), otherwise no chip. The chip stays while the learner moves between routes of the same kind (e.g. Focus home, pack, round, lesson) and goes away when they leave. Logic and tests: `src/app/links.ts`, `tests/unit/links.test.ts`, `tests/e2e/link-params.mjs`.
- `up=1` on `#/play/<pack>/<episode>` is not a Kata-Kata parameter: it is the app's own "Play again, one level up" (section 8.9).
- First run: a deep link survives the first visit's two pages (they no longer send the learner Home); the chip appears once they are done.
- Class view and teacher views are unchanged.

## 8.3 Exam practice (試験対策; Sam's request of 12 December 2026)

Reading and listening practice in exam formats at `#/exam` (Home tile "Exam practice"), for all three learnt languages. Original items only, bands 2 to 4.

- **Seven question types**, each with its own bank per language: reading 5 (incomplete sentences), 6 (text completion, with one sentence-insertion question per text) and 7 (single and multiple texts); listening 1 (a picture and four spoken sentences; Sam, 24 December 2026), 2 (a line and three spoken replies), 3 (conversations) and 4 (talks and announcements), three questions each. The pictures are flat scenes of unnamed people and places drawn in code (`scripts/exam-pictures`), 24 of them, shared by the three languages with sentences written for each; they are kept offline with the app, and their alt text never gives the answer away.
- **English** follows the layout of the TOEIC Listening & Reading test, with its part numbers, in Malaysian workplaces. **Malay and Japanese** (22 December 2026, Sam: the three languages at equal content and quality) use the same formats as general practice: no part numbers and no exam named, because the official formats (JLPT, SKBMW) are not checked yet. Malay tests affixes, passives, classifiers and connectors; Japanese tests particles, verb forms, sentence patterns and keigo. Interface strings that name the test have a `.general` version for them (`examText`).
- **Listening** uses the device's voice (no recordings): each speaker gets their own voice, or their own pitch where the device has one voice. Practice: play as often as wanted, slowly too, and show the words on a tap; the sentences about a picture and the short replies show only as letters until answered. Timed: each plays once, with no words. With no voice for the language the words are shown, so nobody is stuck.
- Sessions: one part (5: 10 questions; 6: 2 texts; 7: 3 sets; 1: 6 pictures; 2: 10 questions; 3 and 4: 3 sets), a mini reading test or a short listening test. Unseen sets first, then those seen longest ago.
- Practice mode: feedback and the reason after each answer, in the learner's support language. Timed mode: 45 seconds a question (30 for a picture, 25 for a short spoken one), back and next allowed, ends itself at zero; feedback at the end.
- Results: right answers, percentage, a plain guide, a by-part line for the short tests, and a review of every miss with its reason (and what was said). Never a 10 to 990 number; the screen says it is practice, not an official score, and for English that the feature is not affiliated with or endorsed by ETS (TOEIC is ETS's trademark).
- **Mixed test** (Sam, 22 December 2026: pre-test drill and revision for TOEIC and other proficiency tests): a timed, exam-style set across concepts, offered in two sizes, 20 questions in 12 minutes and 40 questions in 25 minutes (route `#/exam/mixed-20`, `#/exam/mixed-40`; always timed). It draws on the choose-the-form and fix-the-mistake items of the learnt language's Focus grammar packs and trouble spots (not the sounds pack; a fix item shows the wrong part underlined and asks for the correction), Exam Part 5, and Part 6 and 7 questions one at a time with their text (at most a fifth of the test, placed after the sentences, as in the test). Concepts take turns: each pass asks one question of each concept, concepts with a Redo mistake due now first, the rest in a random order; never the same question twice in a test; the last test's questions only when a concept has nothing else; options shuffled. No feedback during the test, a visible countdown, Back and Next allowed; time up ends it and blank questions count as not right. Results: score, time used, **By idea** (each concept's name in the interface language with right/total, weakest first) and a review of every miss with the right answer and its reason. Never a 10 to 990 number. Answered misses go to Redo my mistakes through their concept (a grammar item as a Focus mistake, an exam question as an exam mistake; blanks count neither way); no level signal. In class view with the Record switch off it records nothing (the tab still avoids the last test's questions). Listening is left out. In English 94 concepts can appear (75 grammar topics, 19 exam skills). Logic: `src/exam/mixed.ts`; screen: `src/screens/MixedTest.tsx`; tests: `tests/unit/mixed.test.ts`, `tests/e2e/offline-smoke.mjs` (step 10c-2).
- **Full mock** (Sam, 24 December 2026): 200 questions in the shape of the TOEIC Listening & Reading test, for all three learnt languages (route `#/exam/mock`): listening 6 + 25 + 39 + 30 questions with 45 minutes, a break with the clock stopped, then reading 30 + 16 + 29 + 25 with 75 minutes. Pause at any time, or leave the app and finish another day; the answers and the time left stay on the device. Back, Next and a list of questions inside each section, no way back to listening, each recording once, no answers until the end. Time up moves on to reading, or ends the test. Results: right answers by section, by part and by idea (weakest first), every miss with its reason, folded by part, and the line that it is not an official score; never a 10 to 990 number. The last result stays until the next mock. Sets the learner has not seen come first, so three mocks in a row share no question (Sam, 29 December 2026). Malay and Japanese name no test. Logic: `src/exam/mock.ts`; screen: `src/screens/MockTest.tsx`; tests: `tests/unit/mock.test.ts`, `tests/e2e/exam.mjs`.
- Runs stay on the device (profile section `exam`, last 30). A question answered wrong goes to Redo my mistakes under its skill (`exam:<skill>`; Malay and Japanese `exam:<language>:<skill>`), where another question of that skill is asked on its own (Part 6: the other blanks filled in). Recent results are kept apart by language. Class view: not yet.
- Authoring rules and the build checks: `docs/EXAM.md`. Logic and tests: `src/exam`, `tests/unit/exam.test.ts`, `tests/e2e/exam.mjs`, `tests/e2e/offline-smoke.mjs` (step 10c).

## 8.4 First steps (はじめての英語 / はじめての日本語; Sam's request of 22 December 2026)

A gentle way in for the lowest-level learners of English and Japanese, playing the part that Kata-Kata's opening chapters play for Malay. Route `#/primer` (chapter list) and `#/primer/<chapter>`; Home tile "First steps" (named by learnt language): first among the practice tiles for a Foundation (band 1) learner, after Exam practice otherwise. English is described first; Japanese and Malay follow.

- **Ten chapters** (`content/primer/en/NN-<id>.json`): hello and goodbye, about me, asking for help, numbers and prices, time and days, ordering food and drinks, shopping, getting around, at work, feeling unwell. Each is one sitting (about 15 to 20 minutes) in six steps: **phrases** (10 or so, each read by the device voice, normal and slow, with its meaning in the support language), a **pattern** (one or two frames with examples and a note), a short **conversation** (play all, or line by line), **practice** (8 tasks in the Focus item formats without band or topic: choose, build the sentence, hear and pick, say it), **your turn** (a speaking task with useful phrases, a self-rating, then two model answers), and **next**: links to two real episodes and one trouble-spot or grammar pack topic (band 2) that use the chapter.
- **Practice only:** no level signal and nothing for Redo my mistakes. The chapter's best practice score is kept on the device (profile section `focus.primer`) so the list can show what is finished and where to start.
- **Phone or class view:** the Focus switch, class bar and keys (→ next step, ← back; during practice the task's own keys; P plays the conversation; H hides the support text). Class view records nothing unless the Record switch is on.
- **Support text:** Japanese and Malay for every meaning and explanation, first drafts for native review (`docs/translation-review.md`, "English primer").
- **Japanese** (Sam, 22 December 2026: the three languages at equal content and quality): ten chapters on the same topics (`content/primer/ja/NN-ja-<id>.json`), aimed at the same ability at A1 to A2 rather than the same sentences, set in Japan (the lift, the clinic, the ramen shop) for Malaysian learners: how to ask about pork and alcohol, name + さん, one-word refusals (ちょっと…), particles and counting where English has articles. Explanations are English and Malay and compare with Malay. Small kana show over every kanji (hand-written readings; the furigana setting's "off" hides them, whatever the band), and the first three chapters also show romaji. Practice tasks can carry a `cue`: the situation, in the support language.
- **Kana and first kanji** (`#/kana/<set>`, listed on First steps for Japanese): 6 hiragana sets, 5 katakana sets and 9 sets of about 10 everyday kanji (94 in all: numbers, days, time, people, directions, station and shop signs, food, actions, health and warning signs). A set has a chart (tap to hear; readings can be hidden), its look-alikes, words that use only what has been taught, and a 12-question round in several directions: read it, hear and pick, sound to character, word to reading or meaning, meaning to word. Wrong options are look-alikes first. Missed ones can be practised again. Practice only; the best score is kept as `kana-<set>` beside the chapters. No writing (stroke order) practice, and no JLPT list is claimed: the JLPT site was down when this was written.
- **Malay:** the beginner course is Kata-Kata, so First steps lists its 18 chapters with links to their study pages (`src/primer/katakata.ts`) and to "Bring words from Kata-Kata". Nothing is taught twice.
- Authoring rules and the build checks: docs/AUTHORING.md, "First steps". Logic and tests: `src/primer`, `src/kana`, `src/screens/Primer.tsx`, `src/screens/Kana.tsx`, `scripts/primer-content.ts`, `scripts/kana-content.ts`, `tests/unit/primer.test.ts`, `tests/unit/kana.test.ts`, `tests/e2e/offline-smoke.mjs` (step 10d), `tests/e2e/first-steps.mjs`.

## 8.5 Class lessons (授業プラン; Sam's request of 22 December 2026)

A ready-to-teach two-hour class for each part of every chapter, in each learnt language, so a whole Saturday class can run from the app on a TV (Sam: "run a full class just using the content built into this system"). Route `#/class` (Home tile "Class lessons") lists the lessons by setting; `#/class/<pack>/<chapter>/<part>` runs one. Plan: `src/classlesson/plan.ts` (pure); screen: `src/screens/ClassLesson.tsx`.

- **Lessons:** a chapter's episodes in twos (a lone last episode joins the lesson before it); the tutorial has none. Each lesson has seven timed parts, 120 minutes: warm-up 10 (a core grammar round: tenses, prepositions or softening, in turn), episode 1 with its opener 25, a Focus lesson that fits the chapter's situations 30 (`CHAPTER_FIT`; other chapters use `DEFAULT_FIT`), episode 2 (and 3) 20, a trouble-spot round 10 (`TROUBLE_PACKS`, in turn), a talk card that fits the chapter 15, and an exit check 10 (exam practice Part 5, practice mode). A one-episode chapter has no episode 2 part (100 minutes).
- **Malay and Japanese** (22 December 2026, Sam: the three languages at equal content and quality): the same lessons by route, on that language's own stories, Focus lessons (`ms-…`, `ja-…`), talk cards and core grammar packs (`CLASS_FIT`). The exit check is that language's own exam practice, the sentence questions (Part 5), as in English since 23 December 2026; no exam is named. The trouble-spot round takes the language's trouble-spot packs in turn, as in English. The level starts at about B1.
- **Screen:** a timeline of the parts with their minutes, a clock for the current part (counting only, no sound), a teacher tip, and the part's steps, each a link to an existing screen. Keys: 1 to 4 open a step, → / PageDown the next part, ← / PageUp the previous. A step's screen shows a "Back to the class lesson" chip that returns to the same part. The last part offers to finish the lesson.
- **Recording:** opening a lesson turns class view on (setting `focusView`), so its Focus steps record nothing unless the Record switch is on. Episodes and the exam check are the normal screens and count for the device's learner. The teacher's place in the lesson is kept in the tab's session storage only.
- **Tests:** `tests/unit/class-lesson.test.ts` (every episode in exactly one lesson, timings, every step names content that exists, route round trip, place handling), `tests/e2e/class-lesson.mjs` (in the `check` workflow).
- **Booklets** (Sam, 22 Dec 2026: "print out the lesson ala Cikgu Sensai so the digital class can also be made into printed materials"): `#/class/<pack>/<chapter>/<part>/print` is the lesson on A4 as a student booklet, `/print/teacher` as a teacher booklet, `-b` or `-c` for another version (the lesson screen links to it). Cikgu Sensai style worksheet sections for the seven parts: the warm-up and trouble-spot rounds as 8 items each (choose with lettered options, fix and build with writing lines, listen as «your teacher says one; circle it», say as read-aloud), each episode's opener with its check question and the episode as a script (narration and lines in order; at each choice every reply the app offers, lettered; recall questions as choices), the Focus lesson's steps (models with their target forms in bold, talk tasks, choice, spot, pair and slip items), the talk card with its questions and phrases, and 6 Part 5 questions. Learner copies: name, class and date lines, no answers. Teacher copy: each part's tip, every reply's level and tone (blunt and dead-end replies marked), answers marked, model answers, and the key on its own page. A version is drawn from a seed (lesson + letter), so a student copy and the key match. Every learnt language has them (23 December 2026); a Japanese booklet prints small kana over the kanji, on for both copies whatever the teacher's level, with a switch to print it without. Episode scripts are made at build time from each language's ink (`src/classlesson/paper.ts`, `scripts/paper-content.ts` → `public/content/paper/<lang>/<pack>.json`; main path only, first branches of alternatives, a memory callback's first-time branch). Draws: `src/classlesson/booklet.ts`; screen: `src/screens/ClassPrint.tsx`. Tests: `tests/unit/class-print.test.ts`, more checks in `tests/e2e/class-lesson.mjs`.

## 8.6 Help levels for speaking practice (Sam's request of 22 December 2026)

Role-plays and free talk share three help levels, picked before a round and changed at any time (Sam: "guided in class or solo play with the student given full aid some aid or no aid"). Code: `src/aid` (pure), picker `src/aid/AidPicker.tsx`, last choice in `settings.aid`; the first time, bands 1 and 2 start on Full and bands 3 and 4 on Some.

| Level | The other person's words | The learner's turn |
|---|---|---|
| Full aid | heard and written | what to say, key words, a whole line to read out |
| Some aid | heard; text on a tap | what to say, key words |
| No aid | heard; text on a tap | what to say only |

What to say always stays, because the other person's next line depends on it. With no usable voice, the other person's words are always written.

## 8.7 Role-plays after each scene (Sam's request of 22 December 2026)

After an episode, the learner plays the same kind of situation again, aloud, with new details, so the words have to be used and not repeated (Sam: "scenario play where it can be guided in class or solo play with the student given full aid some aid or no aid"). Route `#/roleplay` (Home tile "Role-play"; the list shows the least help each was finished with) and `#/roleplay/<pack>/<episode>`; the results screen invites the learner to it, and a class lesson has it as the step after each episode. All three learnt languages. Screen: `src/screens/RolePlay.tsx`; rules: `src/roleplay`; content: `content/roleplays/<pack>.json` (docs/AUTHORING.md, "Role-plays").

- **Flow:** the situation, the help level (8.6) and who plays the other person; then four to six turns; one listening question on what the other person said; then what to try next.
- **A turn:** the other person speaks (device voice, started inside the tap); the learner says their part aloud and taps "I said it". Below full aid a way to say it then shows, to compare, before the talk goes on. "Help me with this one" gives one more step of help for that turn only.
- **Why each turn has a goal:** the app does not listen (principle 5), so the turn says what to get across and the other person's next line follows from that, whatever words the learner chose. Below full aid the goal shows in the support language alone, so its English does not give the line away.
- **Two model lines:** easy (bands 1 and 2) and full (bands 3 and 4). The full line is better judged, not simply longer: it reads the other person, softens, gives a reason or leaves room to say no. A unit test caps how much longer it may be on average.
- **Listening question:** the talk so far is hidden until it is answered, since the answer is in it.
- **Solo or guided:** phone view for solo play. Class view (the Focus switch) is for the teacher: big text, only the turn in hand on screen, both model lines for a mixed class, a teacher tip, and the Focus keys (→ shows a line, then moves on; ← back; P plays the voice; R shows the words; 1 to 3 answer). "A classmate or teacher" plays the other person instead of the voice: the app stays silent and shows the line to read out.
- **Practice only:** no level signal, nothing for Redo my mistakes. A finished round is kept on the device (`focus.roleplays`: least help, times, date), counted at the most help picked during it. A class run records nothing unless the Record switch is on.
- **Tests:** `tests/unit/roleplay.test.ts`, `tests/unit/aid.test.ts`, `tests/e2e/roleplay.mjs`.

## 8.8 Free talk arena (フリートーク道場; Sam's request of 22 December 2026)

The learner picks a place and who is there, then has a conversation with no fixed route (Sam: "they can enter an arena per se and start a conversation ... Say they pick free talk mamak and then their 相手 is the staff or a stranger or a colleague or friend"). It works offline and uses no AI (Sam: "Let's keep that offline for now"). Routes: `#/arena` (Home tile), `#/arena/<place>/<partner>`, `#/arena/prompt?from=<place>/<partner>`. Screens: `src/screens/FreeTalk.tsx`, `src/screens/FreeTalkPrompt.tsx`; the rest is in `src/freetalk` (pure).

- **Content:** `content/freetalk/<learnt language>/<NN>-<place>.json`. Twelve places and 28 people (Sam, 23 December 2026: "expand the free talk considerably then have the same for the other three languages"). The mamak (waiter, stranger sharing the table, colleague, friend), the office pantry (boss, new colleague), the condo (neighbour, guard), the clinic (doctor, auntie in the queue), the airport (airline agent, traveller), the car (driver, colleague who gives you a lift), the café (old friend, language partner), a friend's house (host, grandfather, teenager), the meeting room (client, junior, interviewer), the weekend market (seller, maker), the park (badminton partner, dog walker) and your child's school (teacher, another parent). The same place feels different with each person: their own topics, manner, what they like and what jars with them. Malay has the same people in the same places; Japanese has them in Japan (an izakaya for the mamak, an apartment building with a caretaker for the condo, Japanese names, towns and food in the others), because who you call by name and when you drop です depends on where you are. The people, topics and choices match in number, and every line a learner says, every key word and every note is written for the language being learnt. A unit test compares the three.
- **Choosing someone:** the list of places can show only friends, people from work, staff and professionals, or neighbours and new faces (`kind` of a partner), and "Choose someone for me" picks at random, first among people the learner has not met.
- **Something to try:** each partner has two small aims (`goals`), such as asking a question back or leaving with a plan. They are shown before the talk and ticked after it, never needed to finish it, and not saved.
- **How a talk moves:** a partner has topics, each a few beats, questions the learner can ask, and lines for coming back to it. Either side can start, ask, change the subject, go back or wrap up. The partner remembers facts (what was ordered), comes back to a question the learner put off, opens a new topic when one rests, hands the learner the floor, and wraps up after about 7 turns (short) or 14 (long). Situation, start, topic order and wording vary, so no two talks need be alike.
- **The learner's turn:** say it aloud, then tap the idea; or type any line, which is matched to an idea by its key words, a yes or no, and whether it is a question. `src/freetalk/match.ts` has a small set of rules for each language: Malay everyday spellings (tak, nak, dah) count as the full words, and Japanese, which has no spaces, is compared by pairs of characters. A unit test types every written line back in and expects 97 in 100 to be understood. When nothing matches, the partner asks once more, then moves on. "Say that again", "Buy a moment", "Ask", "Change topic", "Go back" and "Say goodbye" are always one tap away. Help levels as in 8.6; "a little more help" lifts one turn only.
- **Levels:** each idea has up to four lines. Level 3 and 4 are what a fluent speaker would choose with this person (a hint, an easy way out, a shared joke), not longer or rarer words, and a `note` says why. A unit test fails if level 3 lines are on average more than 2.5 words longer than level 2 lines (6 characters in Japanese).
- **After a talk:** what the learner did to keep it going (asked back, changed topic, asked for a repeat ...), one thing to try next, and up to three of their lines with a more natural version or the reason one jarred. Practice only: it counts talks per partner (`focus.freetalk`), gives no level signal and never saves what was typed.
- **Swappable partner:** the screen talks to a `TalkPartner` (`start`, `respond`, `options`, `log`), which the scripted partner implements. Another kind of partner could replace it without changing the screen. None is built.
- **Prompt builder:** makes a practice prompt for whichever AI app the learner already uses, in the language of the interface: place, partner and situation (or their own), level, up to 12 words from their word cards or typed in, help level, and when to correct. The whole text is on screen and can be edited. It leaves the app only when the learner presses Copy or Share, and holds no name or progress data. Works for English, Japanese and Malay.
- **Tests:** `tests/unit/freetalk.test.ts` (random talks with every partner end with no dead end and no missing fact, circle-backs, matching, prompt text), `tests/e2e/free-talk.mjs` (in the `check` workflow, also checks that nothing is sent to another site).

## 8.9 The second run (Sam, 24 December 2026)

Sam: "after that they effectively have new game plus which is the drills and practices etc so that the app can still serve as a revision tool and the concept refining".

- **Play again, one level up:** the results of a finished episode offer the same episode with the replies of the band above the student's (`#/play/<pack>/<episode>?up=1`; not at the top band, not for the tutorial). The scene bar names the band. The student's level does not change by choosing it: replies above it count as stretch replies, as always. Continue keeps it (`SaveSlot.up`).
- **Words from Kata-Kata in three languages:** the word file of Kata-Kata's "To Hanashishou" also holds the words of its English and Japanese courses (`courses`), and each language goes into its own deck. A word that comes with a schedule is due on its review date, not counted as a new card (`isMet`). Brought in again later, a word not yet reviewed here takes its newer schedule; one reviewed here keeps its own. A file without `courses` reads as before.
- **One list of weak ideas:** the game room and the end of Redo my mistakes link to Kata-Kata's "Practise again", which lists what waits in both apps. The link carries only the names of Hanashishou's own question sets and topics and a count of the rest, after the `#`, so a browser sends nothing to a server (`src/bridge/weak.ts`). Kata-Kata keeps them on the device and drops any name it does not know.
- Tests: `tests/unit/katakata.test.ts`, `tests/unit/weak.test.ts`, `tests/e2e/second-run.mjs` (all three interface languages).

## 8.10 Quick class (クイック授業; Sam's request of 29 December 2026)

A revision class made on the spot (Sam: "create a random class lesson set so I could press kata kata or Hanashishou and the class length and pace and you can put together a revision style set of mixed exercises and tasks"). Kata-Kata has the same one at `#/kilat`. Route `#/quick` (Home tile "Quick class", also linked from the class lessons list). Planner: `src/quickclass/plan.ts` (pure); what it draws on: `src/quickclass/pool.ts`; what is kept: `src/quickclass/store.ts`; screens: `src/screens/QuickClass.tsx`. All three learnt languages.

- **Start page:** length (15, 30, 45, 60, 90 or 120 minutes), pace (gentle, steady, brisk), level (starts at the learner's own), what it is about (anything, everyday life, work, friends and people) and what there is more of (a bit of everything, speaking, grammar, words, reading and listening). All have a default, so one tap makes a class. The last settings are kept, but not the level.
- **The class:** a warm-up, then practice and use in turns, and an exit check. A part in the middle lasts about 13, 9 or 6 minutes by pace; the minutes always add up to the length; from 90 minutes there is a five-minute break after a speaking part near the middle. Speaking is in every class, whatever there is more of, because the app cannot correct free speech and the teacher can. The same kind never comes twice in a row.
- **What the parts are made of:** screens the app already has (Focus grammar rounds, exam practice Parts 1 to 4 and 6 to 7, emails, role-plays, free talk partners, episodes, the Game room, First steps for level 1, Redo my mistakes when four or more wait) and cards the class draws itself from the packs' own words, reply ladders and episodes: hello again, say the word, say it better (a reply at the class's level, then the next level up and what changed), explain the word, story chain, true or not, one minute on …, tell the story again, change one thing (after a role-play), today's words and lines, one to take home. New content needs nothing here.
- **Never the same twice:** what the last two classes used (packs, scenes, words, replies) is left out while there is anything else (`HISTORY_SKIP`); the general activities, like a story chain, can come back with other words.
- **The learner on the device:** grammar packs and exam parts with mistakes waiting, words due for review and episodes already played come up more often. It only reads the profile.
- **Changing it:** every part has "Another one" and, in the middle of the class, a list to make it another kind, before the class and during it. "Make a different class" draws all of it again.
- **Running it:** a timeline, a clock for the part and one for the whole class, a teacher tip and the steps, with the class lessons' keys. On a card → shows the answer, then moves on; 1 and 2 mark it. A "Back to the class" chip on every other screen returns to the same part. The end lists what was done and the cards to go over again.
- **Recording:** starting a class turns class view on, and closing it brings the phone view back if that was on. The Focus steps, role-plays and free talk then record nothing unless the Record switch is on; the games, exam practice and episodes count for the device's learner, as in a class lesson. The class in hand is in the tab's session storage and its chip goes by itself after six hours; the last settings and choices (ids only) are in local storage, one entry per learnt language. Nothing goes into the profile or a backup.
- **Drafts:** the Japanese and Malay interface text (`quick.*`) is a first draft, not yet read by a native speaker (docs/translation-review.md).
- **Tests:** `tests/unit/quick-class.test.ts`, `tests/e2e/quick-class.mjs` (in the `check` workflow), and four screens in `tests/e2e/a11y.mjs`.

# 9. Pattern cards and Framework Library

- Every scene is tagged with its exchange type: request, refusal, complaint, small talk, negotiation, apology, clarification, and so on.
- At scene end, a pattern card names the framework, for example "acknowledge, reason, offer an alternative" for a polite refusal, or PREP (point, reason, example, point) for giving an opinion.
- Cards are collected in a Framework Library, grouped by exchange type, each linking to every scene where it appeared. Seeing the same skeleton across office, clinic and condo is what builds adaptability.

# 10. Languages and explainers

- **All text is stored by language from day one** (story text, UI, explainers), even though the MVP ships English story content only.
- Explainers display in English plus the student's chosen support language. MVP support languages: English-only and Japanese.
- Adding Malay later is a content task: add a language file, no code changes.
- **Japanese review:** Sam drafts at N3 level. All Japanese explainer text must be checked by a native speaker before release (reviewer to be confirmed).

# 11. Text-to-speech

Use the browser's built-in Web Speech API (speech synthesis). Implementation requirements, based on verified current behaviour:

- **Prefer offline voices.** Each voice reports whether it runs locally (the `localService` flag). Filter for local English voices so audio works in flight.
- **Chrome on desktop:** its built-in Google voices need an internet connection, with no offline fallback. Fall back to an operating-system voice when offline.
- **iPhone and iPad:** every browser uses Safari's engine, so voice lists match Safari. Speech must start from a tap; speech triggered on a timer or on page load will be silent.
- **Chrome on Android:** the voice list can be unreliable. Provide a voice picker in Settings and remember the choice.
- Voices load asynchronously in some browsers. Wait for the voices-changed event before choosing.
- Controls on every line: replay, and slow (reduced speech rate).
- If no usable voice exists, the game still works with text only.
- **Voice check:** a "test your voice offline" screen (Settings) that tells the student whether their device can speak offline, and how to download a voice if not. The first visit has its short form: a Test voice button, and the download steps folded away.
- **First visit** (Sam, 30 December 2026: new users should manage "without my presence as facilitator", and people who only want to try it for fun should get a suggested activity): `src/screens/Welcome.tsx`, two short pages in the device's language. First the languages; then the level, the sound, and how to start: the tutorial, a short scene for fun, or a look around. Text size, colours, contrast, help and the timer are one tap away there and in Settings. Home then starts short (`settings.homeShort`): the tutorial, "Just for fun" with another on request, four or five tiles, and "Show all activities"; it opens up by itself after three scenes. Nobody who had the app before, and no student made by a teacher, gets the short Home. A link to one scene, lesson or pack still opens it: scenes at once, the others after the two pages.

# 12. Technical architecture

## 8.11 Students, class records and reports (Sam's request of 29 December 2026)

Several students on one device, each with their own progress; a record of every class (what was done, covered and got wrong); a progress report and a class report, brief or detailed, in the three interface languages, as PDF or Excel. Routes `#/students`, `#/students/<id>`, `#/students/<id>/<class>`, `#/class-in`. A homework set from the mistakes of a class or a student, as a worksheet or a link (`#/homework?d=…`). After a class, its page and the list of students say when classes are in no saved copy yet, with the button that saves a copy of all students (Sam's request of 30 December 2026). The top of Home has 👥 and, once there are students, 👤 with the name of the one in use, which switches there and then (the same day). No server: records leave the device only in a file or link the teacher makes. How it works, what counts and the files: docs/CLASS-REPORTS.md.

## 12.1 Stack (constraints for Claude Code)

- **Static Progressive Web App:** HTML, CSS and JavaScript. Installable to the home screen. A service worker caches the app and all content packs for offline play. A file missing during a release answers 404 (`wrangler.jsonc`), so a half-updated copy is never kept; a page whose script or style fails drops the kept copies and opens again (`index.html`, `tests/e2e/half-update.mjs`).
- **Framework:** Claude Code's choice, but keep it light and free of any runtime server. No external fonts or scripts loaded at runtime (everything bundled, so it works offline).
- **Story engine:** ink, inkle's open-source (MIT) scripting language for branching narrative, run in the browser by inkjs, its JavaScript port. Stories compile to JSON.
- **Saving:** on the device only (IndexedDB or localStorage). Include a "reset progress" option.
- **No analytics, no tracking, no network calls at runtime** in the MVP.

## 12.2 Modules

| Module | Responsibility |
|---|---|
| Story engine | Loads compiled ink, runs scenes, reads tags, passes variables (level band, relationships). |
| Content packs | One pack per setting/chapter. Compiled story JSON + language files. Loaded on demand, cached for offline. |
| UI components | One per node type (section 5). |
| Minigames | Plug-in modules with a standard interface (section 8). |
| Level system | Signals in, band out (section 6). Isolated so the rules can be tuned. |
| Evaluator | Session and overall results, ladder comparisons, next step (section 6.4). |
| Vocabulary | Word decks, quiz modes, spaced-repetition scheduler as a swappable sub-module (section 8.1). |
| Focus | Focus packs: grammar rounds, finish the email, free talk, class view (section 8.2). |
| Notepad | Assist and recall modes (section 7). |
| Speech | Voice selection, playback, offline check (section 11). |
| Localisation | UI and explainer strings per language. |
| Progress store | Local saves. Designed so a sync or export layer can be added in Phase 3. |

## 12.3 Hosting and cost

- Code in Sam's GitHub repository.
- Deploy to Cloudflare. Cloudflare now recommends Workers with static assets for new projects (Pages is in maintenance mode). Static asset requests are free and unlimited on the free plan, which covers this whole app.
- GitHub Pages is a free fallback.
- Expected running cost: zero.

# 13. Content authoring

## 13.1 Workflow

1. Claude drafts scenes in ink with Sam (chat or Claude Code).
2. Sam reviews for realism and teaching value.
3. Japanese explainers go to the native reviewer.
4. Compile to JSON, add to a content pack, deploy.

Story content stays separate from game code, so new scenarios never require code changes.

## 13.2 Tag conventions (draft, Claude Code to finalise)

ink lines and choices carry tags the game reads. Proposed tags:

| Tag | Meaning |
|---|---|
| `#speaker: Name` | Who is speaking |
| `#tone: warm/neutral/blunt/formal` | Tone of a choice |
| `#lvl: 1-4` | Level of a choice or line |
| `#explain: key` | Links to an explainer card in the language files |
| `#note: label=value` | Key point for the notepad |
| `#speak` | Turn this line into a speak-aloud prompt |
| `#recall: key` | Recall check against an earlier key point |
| `#game: type:id` | Launch a minigame |
| `#pattern: type` | Exchange type for the pattern card |
| `#stretch` | Stretch moment (one band higher) |
| `#ladder: key` | Links a key choice to its Level Ladder entry (all four bands), used by the Evaluator |
| `#vocab: word` | Adds a word to the student's vocabulary deck |

Illustrative example (exact ink syntax for choice tags to be confirmed by Claude Code):

```
=== grab_pickup ===
#speaker: Driver #note: pickup=Gate B #explain: msian_english_you_where
Driver: Hello, I'm at Gate B already. You where?
* [I'm coming now, two minutes.] #tone: neutral #lvl: 1
* [Sorry, I'm on my way down. I'll be there in about two minutes.] #tone: warm #lvl: 2
```

# 14. MVP scope and acceptance criteria

The MVP is done when:

1. It installs to the home screen on iPhone, Android and desktop, and plays fully in airplane mode after the first visit.
2. Browse (setting, chapter, episode) and the random picker (with filters) both work.
3. All node types in section 5 work.
4. Adaptive bands, stretch moments and Level Ladder cards work, and the starting band can be set manually.
5. Notepad works in assist, recall and off modes.
6. Sentence Builder (front and back variants) and Phrase Fit work.
7. Text-to-speech prefers offline voices, has replay and slow controls, a voice picker, the first-run offline check, and a text-only fallback.
8. English UI, with Japanese explainer display switchable (placeholder Japanese allowed until reviewed).
9. Progress saves locally and can be reset.
10. The Evaluator runs at session end and from End and evaluate, showing session and overall level, the student's own sentences at that level, the equivalents one band below and above, a next step, and a provisional flag for short sessions.
11. The Vocabulary Trainer works offline with all seven quiz modes, spaced-repetition scheduling, words added automatically from played scenes, and a starter deck of about 100 words drawn from the sample episodes.
12. 3 to 4 sample episodes, each using at least one loop, one recall check, one minigame and one pattern card:
    - Office: asking a colleague for something by a deadline
    - Home and Condo: reporting a leak to condo management
    - Daily Life: a Grab pickup that goes slightly wrong
    - Health: a clinic visit, describing symptoms and understanding instructions

# 15. Roadmap

| Phase | Scope |
|---|---|
| 1. MVP | Section 14. |
| 2. Content | Grow the scenario pool, more settings, more minigames, full Framework Library, native-reviewed Japanese. |
| 3. Data and classroom | Exportable results card, anonymised response logs to refine content, optional free sync layer, two-student classroom mode (each takes a role, as in Antioch), Malay support language. |

# 16. Open items and risks

- **Japanese reviewer:** not yet confirmed.
- **Name check:** native-speaker reaction to "Hanashishou 話匠" still to be gathered (section 1.1).
- **ink compiling:** confirm whether ink is compiled in the browser or at build time, and which tool is used, keeping the pipeline free.
- **Ladder authoring load:** the Evaluator needs four-band versions of every key choice, which roughly multiplies writing effort for those lines. Keep key choices to a few per scene.
- **Voice quality:** offline voices vary by device. The first-run check manages expectations.
- **Data and consent (Phase 3):** students are adults, but logs should still be anonymous, with consent obtained before collection.
- **Malaysian English:** treat local features respectfully, as something to understand, not mock.

# 17. Verification notes (as of 30 October 2026)

- Cloudflare hosting: Workers static assets recommended over Pages for new projects; static asset requests free. Sources: Cloudflare Pages-to-Workers migration guide (developers.cloudflare.com); flaviocopes.com hosting free tiers (checked September 2026); morphllm.com Pages vs Workers 2026.
- Text-to-speech: `localService` flag identifies offline voices; Chrome desktop voices are online-only; iOS browsers use Safari's engine; iOS requires speech to start from a user gesture. Sources: Readium "SpeechSynthesis in browsers and OSes"; MDN SpeechSynthesisVoice.localService; TestMu AI speech synthesis browser support (May 2026).
- ink and inkjs: MIT-licensed; inkjs is a community-maintained JavaScript port that runs compiled JSON stories. Sources: github.com/inkle/ink.
- Antioch: Scarlet Bay: two-player co-op detective game built around dialogue choices. Sources: videogamegeek.com; gamepressure.com.
