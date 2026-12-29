# Level Check: test plan

What the check is for, what it asks, how marks turn into a level, how sure the result is, and what it cannot claim.
Written 29 December 2026, before the new questions. Rules: `src/levelcheck/`. Questions: `content/levelcheck/`. Simulation:
`npx tsx scripts/levelcheck-sim.ts`.

**In one line:** it is built the way exam bodies say a test should be built, and it is still an estimate. Nobody can call it
certified, or its levels proven, until real learners have taken it and a panel has judged it. No screen or report may say so.

## Sources

| Source | Read on 29 Dec 2026? | Used for |
|---|---|---|
| Council of Europe, *Relating Language Examinations to the CEFR: A Manual* (January 2009), [rm.coe.int](https://rm.coe.int/1680667a2d) | Opened; first 100,000 characters read in summary, not the chapters on standard setting and validation | The five sets of procedures (familiarisation, specification, standardisation, standard setting, validation); that the Manual gives no label or accreditation; at least 12 to 15 judges |
| Council of Europe and ALTE, *Manual for Language Test Development and Examining* (new revised edition, March 2026), [rm.coe.int](https://rm.coe.int/new-revised-manual-for-language-test-development-and-examining-joint-p/48802cc30d) | Opened; chapters 1 and 2 in summary | What a specification holds; reporting as a profile by skill; score reports that carry caveats; reliability 0.6 to 1 often acceptable, above 0.8 desirable |
| Council of Europe and ALTE, the 2011 edition of the same manual, [rm.coe.int](https://rm.coe.int/1680667a2b) | Opened; chapter 3 in summary | Items checked by someone other than the writer, answered without the key; reading questions tried without the text; trials with fewer than 50 people still show some faults |
| Cambridge English, *Principles of Good Practice*, [cambridgeenglish.org](https://www.cambridgeenglish.org/Images/22695-principles-of-good-practice.pdf) (current edition, cites work to 2026) | Opened, in summary | Item writer guidelines on access, culture and topic; pretesting on people like the real candidates; checks for bias between groups |
| CEFR self-assessment grid, [Europass copy](https://europass.europa.eu/system/files/2020-05/CEFR%20self-assessment%20grid%20EN.pdf) | Opened | What each level can do in listening, reading, spoken interaction, spoken production and writing. Our statements are our own words |
| JLPT, *N1 composition of test items*, [jlpt.jp](https://www.jlpt.jp/e/guideline/pdf/n1_e_revised.pdf) | Opened | Kinds of question: words in context, paraphrase, usage, grammar form, sentence building, text grammar; reading from short notices to long argument; listening for the task, the key point, the outline and a quick reply |
| JLPT test guide 2024, [copy at cbs.dk](https://cbs.dk/files/cbs.dk/guide_2024b.pdf) | Opened, in summary | Two pass marks: the whole test and every section |
| JLPT level summaries and CEFR reference, [jlpt.jp](https://jlpt.jp/e/about/levelsummary.html) | **No.** The site shows a maintenance notice | The JLPT guide on the result still rests on search results from 31 Oct 2026 |
| SKBMW format and rules, Majlis Peperiksaan Malaysia, [mpm.edu.my](https://www.mpm.edu.my/en/skbmw) | **No.** The format papers did not open | Only that it exists, from the listing. Third-party pages say four skills, each reported on seven levels; not confirmed |

"In summary" means that a reading tool gave the main points of the page, not that every page was read word for word.

## Who and what for

Adults learning English, Malay or Japanese, mostly Japanese speakers living and working in Malaysia, on a phone or a PC,
alone or with their teacher. Three uses:

1. **Find my level** (placement and diagnosis). Where to start, by skill, and what to work on.
2. **Checkpoint** (capstone). At the end of a stage: has this level been reached?
3. **Check my progress** (review). The same measure again, with other questions, compared with last time.

Not for: hiring, visas, university entry, grades that count, or any decision that costs someone something.

## What it asks

360 questions per language (120 before), at five levels, A1 to C1. All original.

| Skill | Per level | Per language | What it covers |
|---|---:|---:|---|
| Words and grammar | 20 | 100 | Words in context, closest meaning, using a word properly, grammar in a sentence and in a short text, finding the mistake, word order |
| Reading | 16 | 80 | Notices, messages, emails, reviews, articles, opinion. Finding a detail, the main point, using a rule, what is meant but not said, the writer's view |
| Listening | 20 | 100 | Announcements, messages, conversations, talks. A detail, a number or time, the main point, what happens next, what is meant |
| Everyday situations | 16 | 80 | Choosing the reply that fits: greetings, requests, offers, problems, news, disagreeing, hints |
| Speaking | 2 tasks | 10 tasks | Marked by the teacher or by the learner against four statements for the level |
| Writing | 2 tasks | 10 tasks | The same |

- Every question names one **idea** (`src/levelcheck/ideas.ts`), such as "small words" or "what is meant but not said". Ideas
  give the diagnosis and link to the practice for each gap. Each skill and level has at least four ideas.
- The speaking and writing tasks are shared by the three languages, so every learner meets the same task at a level.
- Topics are everyday and working life in Malaysia and Japan. No faith, politics, or anything that needs special knowledge.

**Text length:** short, for a phone. Planned for reading: A1 10 to 35 words, A2 25 to 50, B1 35 to 70, B2 45 to 90, C1 60 to 120.
Written, in English: the middle text has 14, 29, 37, 40 and 46 words, and the longest 83. So B2 and C1 came out shorter than planned,
and far shorter than the pages a B2 or C1 exam gives. They test close reading, not stamina. Listening runs from 6 to 66 words.

## Lengths

| | Quick | Medium | Thorough |
|---|---|---|---|
| Find my level, Check my progress | 3 skills (no reading), 4 to 8 questions each | 4 skills, 7 to 12 each | 4 skills, 12 to 20 each |
| Checkpoint | 16 questions, 4 per skill | 24, 6 per skill | 32, 8 per skill |

Speaking and writing can be added to any of them, and are offered first after a thorough check.

## How marks turn into a level

**Find my level and Check my progress.** For each skill the app holds how likely each level is, from below A1 to C1. After every answer
it updates that, and next asks at the level whose answer would tell it most, never more than one level away from the last question.
After a right answer the learner says whether they knew it; a guess counts as half the evidence. "I'm not sure" counts as wrong.

- A skill ends when one level is likely enough (75%, 85% or 92%) and has been shown: at least 2, 3 or 5 questions at that level
  with 60% of the points. Otherwise it ends at the longest number of questions.
- A level that the answers at that level do not support is never reported; the next one down is.
- In a class, the class record holds one line for the check: its purpose and its result. The questions stay out of the record, the
  student's mistakes and the homework, so that they can still measure something next time. A checkpoint appears in a student's report
  as the level asked about and whether it was reached («A2: not yet»), never as a level found.
- **Overall** is the middle skill, or the lower of the two in the middle. The profile by skill is shown first-class beside it, because
  a learner is often B1 in one skill and A2 in another.

The chance of a right answer is a working assumption: 78% at the learner's own level, 90% one level below it, 42% one level above
(some of that is luck with four options). A trial would replace these with measured values.

**Checkpoint.** All questions at one level, the same number from each skill, the clock off, no "did you guess" question.
Reached: 70% of the whole set **and** 50% of every skill. Nearly: 60% or more, or a skill below half. Otherwise: not yet. The two
marks follow the shape of the JLPT's rule (the whole test and every section); the figures are ours.

**Speaking and writing.** Four statements per task, each marked "yes", "partly" or "not yet" (2, 1, 0). Shown at this level: 6 of 8 and no
"not yet". They never change the overall level, because who marks them differs, and the result says who did.

## How sure a result is

Each skill says how clear its level is (clear, likely, or on the border) and which other levels stay possible. When two checks are
compared, a change counts only when the two results do not overlap; anything less is shown as "about the same". A level stays possible
while it is at least an eighth as likely as the likeliest one.

A simulation of 4,000 learners per line (`scripts/levelcheck-sim.ts`) shows how well the **rules** work if the questions sit at the
right levels. It says nothing about the questions themselves.

| | Quick | Medium | Thorough |
|---|---:|---:|---:|
| Questions asked, on average | 22 | 44 | 70 |
| Overall level exactly right | 69 to 79% | 75 to 83% | 79 to 87% |
| Overall within one level | 99% or more | about 100% | about 100% |
| One skill exactly right | 57 to 69% | 64 to 74% | 71 to 80% |

Progress check, one skill compared with last time (1,000 pairs of checks per figure):

| The learner has really moved | Quick | Medium | Thorough |
|---|---:|---:|---:|
| Not at all: shown as changed anyway | 2% | 6% | 11% |
| Half a level: shown as up | 2% | 10% | 22% |
| A whole level: shown as up | 6% | 23% | 50% |

So a rise that is shown is usually real, but most real rises are not shown yet, above all by the quick check. The app says that the
thorough check sees changes best, and a teacher should look at two or three checks before concluding anything.

Checkpoint: a learner halfway through the level passes 74%, 82% or 83% of the time; one who has only just reached it about a quarter of
the time; one a full level below it, almost never. So "reached" means settled in the level, not newly arrived.

## Not the same questions again

Questions from the last two checks in a language come back only after the fresh ones run out. A skill and level holds 16 or 20, so two
thorough checkpoints share none. In a review, ideas missed last time come first. The app never shows which answer was right,
because the question will be used again; it names the idea and links to practice instead.

## How questions are checked

1. **Build** (`npm run content`): four different options, one key, a known idea, a passage or script where needed, at least the numbers
   above, at least four ideas per skill and level, no two questions alike. The right answer is the longest option in at most 30% of
   questions, the shortest in at most 30%, and the longest in at most 40% of any skill. The right reply is the only one that asks a
   question in at most 15% of the situations (it was 24 to 39% in the first draft).
2. **Without the key:** every new question is printed with its options shuffled and answered as a candidate would. Where the answer and the
   key differ, or two options could be right, the question is changed.
3. **Without the text:** reading and listening questions that can be answered from common sense alone are changed.
4. **Still to do, by people:** a teacher who did not write them (levels, fairness), and native readers of the Malay and Japanese.
   Steps 2 and 3 were done by the writer (the new 240 per language, on 29 December 2026), which the ALTE manual says is not enough.

## Speaking and listening on a phone

- Listening uses the device's voice. It is clearer and more even than people are, and some phones read Malay with an
  Indonesian voice; the question says so. With no voice, listening is left out and the result says it was not checked.
- The app does not record, and cannot mark speech or free writing. That is why a person marks them.

## Against the standards, point by point

| What the manuals ask for | Here | State |
|---|---|---|
| A stated purpose, and who the test is for | "Who and what for" above | Met |
| A written specification before the questions | This page | Met |
| Coverage of the skills the level describes | Six skills; two marked by a person | Mostly met: mediation, online interaction and phonology are not covered, and C2 is not offered |
| Tasks taken from real use | Notices, messages, talks, replies | Mostly met: texts are written for the check, and B2 and C1 texts are much shorter than the "long, complex texts" those levels describe |
| Items checked by someone other than the writer | Not yet | **Missing** |
| Items tried out on learners like the real ones | Not yet | **Missing** |
| Levels set by a trained panel (12 to 15 judges at least) | Not yet; levels are the author's judgement | **Missing** |
| Known reliability | Simulation only | **Missing** |
| Equal versions of the test | Drawn by skill, level and idea; difficulty not measured | Partly met |
| Speaking and writing marked by trained markers | The teacher or the learner, against statements | Partly met |
| Results by skill, with what they do and do not mean | Yes | Met |
| Checks for bias between groups | Topics chosen with care; no figures | Partly met |

## What a trial would need

Sam's to decide; nothing here is needed to use the check as an estimate.

1. **A second pair of eyes** (days): one teacher per language reads the 360 questions blind, notes the level they would give each, and
   answers it. Change or drop what they and the key disagree on.
2. **A small trial** (weeks): 30 to 50 learners per language, spread over the levels, take a thorough check; their teacher's own judgement or a
   recent IELTS, JLPT or SKBMW result is written beside it. That finds broken questions and shows how often the two agree. It is
   too few to prove a level.
3. **A panel** (a day or two per language): 12 to 15 teachers trained on the CEFR levels set the pass marks.
4. **A larger trial**: usually a few hundred learners per language, for measured difficulty.

Taking learners' results out of the app needs their agreement, and a decision on where the results are kept.
