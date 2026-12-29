# Exam practice (試験対策): authoring guide

Exam practice gives learners of English, Malay and Japanese reading and listening practice in exam formats. English follows the layout of the TOEIC Listening & Reading test (Parts 1 to 7); Malay and Japanese use the same seven formats as general practice, with no exam named. It is reached from Home (the "Exam practice" tile) and from `#/exam`.

## Ground rules

- **Original items only.** Every passage, question and option is written for Hanashishou. Never copy, adapt or paraphrase questions from ETS, IIBC, official guides, prep books or websites, and never type in items from a past paper.
- **Trademark.** TOEIC is a registered trademark of ETS. Call the feature "TOEIC-style practice", and keep the line "Not affiliated with or endorsed by ETS" on the screen (`exam.disclaimer`). The items themselves never name the test, ETS or IIBC (a unit test checks this). The Malay and Japanese banks name no exam either, and their screens claim none: check the official format of SKBMW, JLPT or BJT before saying that a part follows it.
- **Not a score.** Results show right answers, a percentage and a plain guide (strong, solid, developing, building). They never show a number on the 10 to 990 scale, and the results card says "not an official TOEIC score".
- **On the device.** Runs are saved in the profile's `exam` section (the last 30) and nowhere else.
- **Settings.** Use Malaysian workplaces, towns and names, in the voice of ordinary office life.

## Files

- `content/exam/<language>/part1.json` to `part7.json`: each `{ "sets": [...] }`. The build (`scripts/exam-content.ts`, called by `npm run content`) checks them and writes `public/content/exam/<language>/bank.json`. Malay and Japanese set ids start with `ms-` and `ja-`.
- `content/exam/pictures.json`: the Part 1 pictures with their alt text; see "Pictures" below.
- `content/exam/ja/furigana.json`: the readings shown over the Japanese. Generated: after changing a Japanese text run `npx tsx scripts/exam-furigana.ts` (`--list` prints every word with its reading, to check by eye). It takes readings from the app's other Japanese texts, then from `scripts/exam-readings.json`, and stops at a kanji it cannot read. A unit test fails when a kanji has no reading.
- Types: `src/exam/types.ts`. Logic (picking, timing, scoring): `src/exam/logic.ts`. Records: `src/exam/record.ts`. Screen: `src/screens/Exam.tsx`.

## A set

```json
{ "id": "p7-009", "part": 7, "band": 3,
  "docs": [{ "kind": "email", "title": "…", "head": ["From: …", "To: …"], "body": "Paragraph one.\n\nParagraph two." }],
  "questions": [{ "id": "p7-009-q1", "prompt": "Why did …?", "options": ["…", "…", "…", "…"], "answer": 2,
                  "skill": "purpose", "why": { "en": "…", "ja": "…", "ms": "…" } }] }
```

- `band` 2 to 4 (about B1 to C1), as elsewhere in the app.
- `docs[].kind`: email, notice, ad, article, chat, schedule, form, letter, memo, review, invoice, web. Paragraphs are split by a blank line.
- `skill`: see `EXAM_SKILLS` in `src/exam/types.ts`. Shared: word-form, tense, agreement, preposition, conjunction, pronoun, vocabulary, comparison, passive, quantity, negation, insert, main-idea, detail, inference, not-true, synonym, purpose, cross-reference. Malay: affix, aspect. Malay and Japanese: classifier. Japanese: particle, verb-form, pattern, keigo. Listening: photo-people, photo-things, respond, listen-main, listen-detail, listen-inference, listen-next. The skill is the question's concept (`exam:<skill>`, or `exam:<language>:<skill>` for Malay and Japanese, src/concepts): a wrong answer goes to Redo my mistakes, which asks another question of the same skill, so keep at least 6 questions per skill in each language (`tests/unit/variety.test.ts`, `docs/variety.md`). An optional `concept` on a question overrides it.
- `why`: the English bank has English, Japanese and Malay; the Malay bank has English and Japanese; the Japanese bank has English and Malay (`WHY_LANGS`; a unit test checks them; Japanese and Malay are drafts for native review).
- Listening sets have `script` (lines with `text`, and `who` in a conversation) and, for Parts 3 and 4, `scene`: who is talking and where, in the support languages. Write for the ear: short sentences, one idea a line, names that are easy to tell apart. No recordings; the device's voice reads it.
- In a Malay reason, keep quoted English in English, with its meaning in brackets where it is long. Explain the rule or point to the line in the text, in a sentence or two.

## Rules the build checks

- **Part 5:** one question, no docs, a prompt with exactly one `___`.
- **Part 6:** one doc with blanks `{{1}}` to `{{4}}` in order, four questions with no prompt, and at least one `insert` question (a whole sentence that fits the gap).
- **Part 7:** one to three docs, two to five questions, each with a prompt. A set with two or more docs needs at least one `cross-reference` question that can only be answered from both texts.
- **Part 1:** a `picture` (its name in `content/exam/pictures.json`), one question with no prompt and no script, four options (spoken, not shown until answered). Each picture has one question per language.
- **Part 2:** one spoken line, one question with no prompt, three options (spoken, not shown until answered).
- **Part 3:** a conversation of four lines or more with two or more named speakers; **Part 4:** a talk by one person. Both: a scene line and three questions.
- Four different options (three in Part 2); unique set and question ids.
- **Spread:** in each part, each answer letter is right in 15 to 35 percent of questions, and the right option is the single longest option in at most 40 percent. In Part 2 each letter is right in 22 to 45 percent. Shuffle options or lengthen wrong ones to stay inside.

## Pictures

The pictures of Part 1 are drawn in code (`scripts/exam-pictures/`: `kit.py` has the figures and props, `scenes.py` one function per picture), so they are original, cost nothing and stay small (about 12 KB each; the build stops at 60). Draw them with `python3 scripts/exam-pictures/scenes.py [name ...]` (needs Pillow); it writes `public/visuals/photos/<name>.webp`, 960 by 720. Canva, used for the scene pictures, had no free credits left for these (24 Dec 2026).

- Look at every picture before you write its sentences, and again after a change. Exactly one sentence may fit in each language.
- No words, letters or logos in a picture, and no real person or known character.
- The three languages share the pictures, and each has its own sentences and its own traps: sound-alikes in English («map» / «nap»), affixes and «sedang» against a finished state in Malay, ている / てある / ところ in Japanese. Do not translate word for word.
- `alt` (English, Malay, Japanese) says where it is and roughly what is there. It never says what the person is doing or what state things are in, because that is the answer.
- Skills: `photo-people` (what people are doing) and `photo-things` (where things are and what state they are in).

## Sessions

Practice one part (Part 5: 10 questions; Part 6: 2 texts; Part 7: 3 sets; Part 1: 6 pictures; Part 2: 10 questions; Parts 3 and 4: 3 sets), a mini test of the three reading parts or a short listening test. Sets the learner has not seen come first, then the ones seen longest ago. Each session shuffles every question's options, so a set met again is not answered from where the right option sat last time; the spread rules below still keep the bank itself balanced. Practice mode shows the answer and the why after each question; timed mode allows 45 seconds a question (the reading section's pace; 30 for Part 1, 25 for Part 2), plays each recording once, lets the learner move back and forward, and finishes by itself when time runs out.

## Full mock

200 questions in one sitting (`#/exam/mock`; `src/exam/mock.ts`, `src/screens/MockTest.tsx`, SPEC 8.3; Sam, 24 Dec 2026), for every learnt language. The shape is the one on IIBC's format page (read 24 Dec 2026): listening 6, 25, 39 and 30 questions in Parts 1 to 4 in 45 minutes, then reading 30, 16, 29 (single texts) and 25 (two or three texts) in 75.

- **State:** `exam.mocks[<language>]` in the profile: the set ids, a seed that orders the options, the answers, the recordings heard and the time left in each section. Every answer is saved as it is given, so the test can be paused, or left and finished another day. The clock runs only while a question is on screen. A recording cut off by a pause can be played again.
- **Which questions:** `pickMock` finds sets that add up to each number exactly, unseen sets first, then the ones seen longest ago, and looks one test ahead. A unit test checks that a second mock shares no question with the first in all three languages, and that three in a row share none in English and Malay (29 Dec 2026; Japanese still holds two). A fourth repeats: Parts 2, 3, 4 and 7 hold exactly three mocks, Parts 5 and 6 a little over three, Part 1 four.
- **To make room for one more whole mock** add, per language: 25 Part 2 questions, 13 conversations, 10 talks, 10 Part 5 sentences, 29 single-text questions, and 5 sets of two or three texts. Every set with more than one text has five questions; keep it so, because 25 must come out even. The single texts (sets of two, three or four questions) add up to exactly 87 in each language, three times 29, so whatever the first two mocks take, the third still fits: when you add some, add 29 at a time.
- **What differs from the real test:** the listening clock is the learner's to use (the device's voice reads each recording when they tap Listen), and no Part 3 or 4 question has a printed chart yet.
- Results: by section, by part and by idea, weakest first, every miss with its reason, and the line that it is not an official score.

## Mixed test

A timed set across concepts for pre-test revision: 20 questions in 12 minutes or 40 in 25 (`src/exam/mixed.ts`, `src/screens/MixedTest.tsx`, SPEC 8.3). It takes the choose and fix items of the learnt language's grammar packs (not the sounds pack) and every reading question of its exam bank; Part 6 and 7 questions come one at a time with their text (Part 6: the other blanks filled in) and take at most a fifth of the test. Concepts take turns, pending Redo concepts first; no question twice; the last test's questions only when a concept has nothing else; options shuffled. Results list each concept (`exam:<skill>` names are `exam.skill.<skill>` in the interface strings; grammar concepts use their pack's topic names) weakest first, then every miss with its reason.

So that every concept stays usable here, keep each exam skill at 6 or more questions (the variety check) and give a new skill an `exam.skill.<skill>` name in English, Japanese and Malay (`tests/unit/mixed.test.ts` checks it). A new grammar topic needs its topic name in all three languages.

## Size of the bank (29 Dec 2026)

1,727 questions in all.

| Questions | Part 1 | Part 2 | Part 3 | Part 4 | Part 5 | Part 6 | Part 7 | All |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| English | 24 | 75 | 117 | 90 | 104 | 52 | 162 | 624 |
| Malay | 24 | 75 | 117 | 90 | 104 | 52 | 162 | 624 |
| Japanese | 24 | 50 | 78 | 60 | 104 | 52 | 111 | 479 |

Part 5 sets 81 to 104 (24 Dec 2026) carry ideas that only another language's Part 5 tested: English the passive, quantity and negation; Malay aspect, negation and quantity; Japanese comparison, the passive, counting words and this/that. When a new skill is added in one language, ask whether the other two need it.

Set ids never change or move: new sets go at the end of each file with the next number, because saved runs and Redo my mistakes point to them.

## Next steps

Questions with a small printed chart in Parts 3 and 4, more items per part, and Malay (SKBMW) and Japanese (JLPT, BJT) layouts after their formats are checked against official pages.
