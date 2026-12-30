# Writing content for Hanashishou 話匠

Story content lives in `content/`, separate from the code. New scenes never need code changes.

```
content/
  lang/en/ui.json                       UI strings (English UI)
  lang/<lang>/shared.json               bands, tones, patterns, frameworks, ladder features
  shared/frameworks.json                framework keys → exchange type
  packs/<setting>/pack.json             chapters → episodes → scenes, characters
  packs/<setting>/story/en/<story>.ink  the scenes, one knot per scene
  packs/<setting>/ladders.json          Level Ladder entries (all four bands)
  packs/<setting>/traps.json            wrong replies for each key moment, with reasons (see "Wrong replies")
  packs/<setting>/minigames.json        minigame data
  packs/<setting>/vocab.json            vocabulary cards
  packs/<setting>/lang/<lang>.json      titles, explainers, note labels, feature notes...
  packs/<setting>/targets/<t>/          the same pack for learners of Japanese (ja) or Malay (ms):
                                        story/*.ink, characters.json, ladders.json, traps.json,
                                        minigames.json, vocab.json, lang/en.json + lang/<support>.json
  packs/<setting>/targets/ms/course.json  Malay only: the course chapter each linked episode suits (see below)
  targets/<t>/<lang>.json               shared strings for that learnt language: feature labels with
                                        examples in that language, explainer overrides, framework examples
```

`npm run content` compiles every `.ink` file with inkjs's own compiler (free, runs at build time)
and checks every tag. It fails with a line number when a reference is broken.
`npm run lang:sync` adds any missing support-language keys as `【JA placeholder】`.

## The tutorial pack

`packs/tutorial/` ("Start here") is the guided first episode. Home offers it to new students until a scene of it is
finished, then shows a smaller "How to play (tutorial)" link at the bottom of the menu. The Random picker and Home's suggestion skip it. It uses
every node type once and its explainers (`explain.tut_*`) describe the app, so when a button or label changes in the
UI, update the tutorial text in all three languages too.

## Recurring roles

Episodes use ordinary characters (for example Ms Tan, Mira, Jess, Siti). A few recurring roles are unnamed and
generic, so no character from a film, game or other work appears in the app (Sam, 22 Dec 2026, before the repository
went public; this replaced the earlier character cameos):
- **The chairperson** (`Chairperson`; Malay `Pengerusi`, Japanese `会長`): sharp, demanding, quick-tempered. Address
  her as "Madam Chair" (Malay «Puan Pengerusi», Japanese 「会長」). Episodes: `chair_speech`, `chair_coffee`,
  `town_hall`, and a passing mention in `meeting_disagree` and `new_joiner`.
- **The singer** (`Singer`; `Penyanyi`, `歌手`): a cheerful performer who loves music. Episodes: `concert_encore`,
  `drinks_run`, `sore_throat`.
- **The inventor** (`Inventor`; `Pereka`, `発明家`): a friend who tinkers with gadgets and builds drones. Episodes:
  `demo_day`, `late_parts`.
- **The fireworks maker** (`Fireworks maker`; `Pembuat bunga api`, `花火職人`): runs a small family fireworks business.
  Episode: `rooftop_fireworks`.
- **Keep out:** names, looks, catchphrases, signature items or powers of any existing character (no twin tails, leeks
  as a running joke, blue fire, braids, explosives obsession and so on), and anything from the private Imperial
  Singularity lore. Write new roles the same way.
- Old episode IDs (before 22 Dec 2026) still open: `src/content/renamed.ts` maps them to the new ones for saved
  progress and links from Kata-Kata.

## Linked conversations (long sessions)

**Memory callbacks**
- `#remember: key=value` on a line saves a fact when the student hears it. The value must appear in the line. Facts are stored per learnt language.
- A later story declares `VAR mem_<key> = ""` and branches on it with a block conditional:
  `{mem_key != "":` (newline) callback line `- else:` (newline) generic line `}`.
- Don't put tags inside inline `{a|b}` conditionals; the linter can't read them.
- The build fails if a story reads a `mem_` key that no episode remembers.

**Keep talking**
- In `pack.json`, an episode can list `"links": [{"episodeId": "...", "packId": "..."}]`. Leave out `packId` for an episode in the same pack.
- The results screen offers those links as "Keep talking", so students can chain conversations into a long session.

**Diversions and circular talk**
- Use a `{stopping: ...}` loop where the other person keeps drifting to other topics. Use `#loop` and `#stretch`.
- Passive replies ("Wow, nice.") loop again; a rude one costs relationship.
- The way out is acknowledge, bridge, return: pattern `steer_back`, framework `acknowledge_bridge_return`.

## Level Check questions (`content/levelcheck/<target>.json`)

One bank per learnt language. The plan (what is asked, how marks turn into a level, what the result may claim) is
`docs/LEVEL-CHECK.md`: read it before you change a question. Each question has an `id`, a `skill`, a `level` and an `idea`:
- **Skills:** `words`, `reading`, `listening` or `situations`.
- **Levels:** `A1` to `C1`.
- **Idea:** what the question tests, from the list in `src/levelcheck/ideas.ts` (its name is `lc.idea.<id>` in the interface
  files). The result turns missed ideas into "Work on these first", each with a link to practise.

Other fields:
- `prompt` and exactly four `options`. **The first option is the right answer**; the screen shuffles them.
- `form` (words only): absent is a gap; `meaning` closest meaning, `usage` the sentence that uses the word properly, `text` a gap in
  a short text, `wrong` the sentence with a mistake (no prompt: the first option is the one with the mistake).
- `kind: "order"` with `order`: accepted sentences, tiles separated by spaces, and no options.
- `passage` (required for reading); `script` (required for listening: lines with an optional `who`, read by the device's voice and
  never shown); `who` (optional for situations: who is speaking).

The build needs 20 questions for each level of words and of listening, 16 for reading and for situations, and at least four ideas in
each. Pitch Japanese questions at JLPT N5 (A1) to N1 (C1) grammar and vocabulary.

Writing good questions:
- Wrong options should be clearly wrong to someone at that level. In situations, they can be grammatical but rude, off-topic or the wrong register.
- Avoid options that are substrings of each other where you can.
- The right answer must not stand out: not the longest or shortest too often, and not the only reply that asks a question back. The build
  checks all three.
- Answer the question yourself with the options shuffled and the key hidden. For reading and listening, try it without the text too.
- A new check starts with the questions the student did not meet in their last two checks (Sam, 12 Dec 2026), so the
  questions at one skill and level must be of matching difficulty: any of them can stand in for another.
- No screen may say that the check is certified or its levels proven. A unit test looks for such words.
- After a change to the rules in `src/levelcheck`, run `npx tsx scripts/levelcheck-sim.ts` and update the figures in the plan.
- `node scripts/furigana.mjs` rewrites readings that were corrected by hand in `content/targets/ja/furigana.json`: keep the old lines and
  take only the new ones.

## Emoji strips

Every episode and scene in `pack.json` has an `emoji` field: a short strip of 2 to 4 emoji that sets the scene. Example: `"emoji": "🌙🍽️🍵"`.

Every episode also has a `level`: `"starter"`, `"core"` or `"stretch"` (the build fails without it). Browse uses it for the difficulty filter and for the "Start here" picks (band 1 gets Starter, band 2 Starter then Core, band 3 Core then Stretch, band 4 Stretch then Core).
- **Starter:** short, everyday exchanges, simple replies, one small problem at most. Good for building confidence.
- **Core:** everyday work and life with a problem to fix or a detail to check.
- **Stretch:** more at stake, people who push back, longer replies (negotiation, disagreement, senior people).

Mix the minigames: use `phrase_fit` and `vocab_quiz` as well as `sentence_builder`.
- They show at the top of each scene, in Browse, on Home and in Random.
- They are visual support only, so screen readers skip them.
- Keep them language-neutral (the same strip serves English, Japanese and Malay) and literal: place, objects, mood.
- The build warns when a scene has none.

## Scenes

Each scene is an ink knot named after its `id` in `pack.json`, ending with `-> DONE`.
Lines that start with `Name:` are spoken by that character (add them to `characters` in `pack.json`).
Lines without a name are narration. Use `You:` for a scripted line of the student's.

The student's band (1 to 4) is available as the ink variable `band`. Relationship values are ordinary
ink variables (for example `VAR rel_driver = 0`), so tone has consequences.

## Openers (`openers.json`; Sam's brief of 12 Dec 2026)

Each episode can open with a short passage that builds context before the conversation: read on screen, or heard
(the 🔊 button and "Listen without the text" use the device's text-to-speech, as the rest of the app does; no audio
files). One comprehension question follows; the Start button waits on it, but the student can start without answering.
The opener shows only when the episode starts at its first scene (not on resume or a later scene).

- Files: `content/packs/<pack>/openers.json` (English) and `content/packs/<pack>/targets/<ms|ja>/openers.json`,
  keyed by episode id. Each language's opener follows that language's version of the story (the Japanese stories are
  localised to Japan, so their openers are too).
- Fields: `kind` (`scene`, `message`, `notice`, `email`, `announcement`), optional `title` and `from`, `easy` (bands 1
  and 2) and `text` (bands 3 and 4), `check` (`q` and three or four `options`, the right one first; the screen shuffles
  them) and optional `easyCheck`. A `\n` starts a new paragraph (email lines, a notice's points).
- `alts` (Sam, 12 Dec 2026): more questions on the same passage, in the same shape as `check`. Each time the opener
  shows, one question is drawn from `check` (or `easyCheck` for bands 1 and 2) and the `alts`, so a replayed episode asks
  something new. Every alt must be answerable from both `easy` and `text`, ask about a different detail from the other
  questions, and keep the right option first.
- Keep the check answerable from both versions. Add context the scene doesn't give (why you are there, a rule that
  matters) without answering the scene's own prediction or recall questions, and never contradict a later scene.
- Shape some openers like exam texts (TOEIC Part 4 talks and announcements, Part 7 notices and emails; SKBMW reading)
  where it fits the scenario; the format is meant to serve later exam-style practice. The result is kept in the session
  record (`opener.correct`).
- Malay: standard forms in notices, emails and announcements; Malaysian, not Indonesian; no «set», «lupakan» or «fon»
  (the build checks these and the Indonesian forms listed under Malay content). Malay and Japanese openers are drafts
  for native review. Japanese openers get furigana like the stories: run `node scripts/furigana.mjs` after changing
  one (a unit test fails when a part with kanji has no readings). The same command writes the readings for everything
  outside the scenes (Focus packs, lessons, emails, talk cards, the Level Check, the word deck, ladders, warm-ups, and the
  Japanese quoted in English and Malay notes) to `content/targets/ja/furigana.json`; `src/app/readings.tsx` draws them
  on every screen, so a new screen needs nothing. Correct a wrong reading in `OVERRIDES` or `COUNTERS` in the script,
  never in the JSON. The one exception is the five Japanese trouble-spot packs (`ja-forms`, `ja-pairs`, `ja-counters`,
  `ja-giving`, `ja-sounds`): their readings are written by hand and the script keeps them. New Japanese content in a new file: add the file to `jaFiles` in `scripts/ja-texts.mjs`.
  The readings come from a tool and were read through once by Claude; they are drafts for native review.
- The build checks that each opener belongs to an episode, has a kind, text and a check with three or four different
  options, and warns when only some of a pack's episodes have one.

## Role-plays (`content/roleplays/<pack>.json`; Sam, 22 Dec 2026)

After an episode the learner plays the same kind of situation again, aloud (SPEC 8.7). One file per pack, keyed by episode
id, holding every learnt language, because the situation and the goals are shared.

- **Fields:** `setup` (who you are, what has happened, what you want) and `goals` (one per turn), each with `en`, `ja` and
  `ms`; `targets.<en|ms|ja>` with `who` (a character key of that language's pack), `turns` (`them`, `keys`, `easy`,
  `full`), `end` (the other person's last line) and `catch` (`q` and three `options`, the right one first).
- A language whose version is set elsewhere gives its own `setup`, or `goals` for single turns (`"3": {...}`), in the two
  other languages.
- **New details, same skill.** Another evening at the mamak, a different lost item, the next problem with the same
  neighbour. Never copy a line from the scene (a unit test checks the ladder sentences).
- **The app cannot hear.** The other person's next line must make sense after any reply that meets the goal, so the goal
  fixes every choice that line depends on ("Say half past seven, and why"), and the line repeats it back.
- **`easy` and `full`:** the full line is not a longer easy line. It does something a skilled speaker does: reads the
  other person, softens, gives a reason, offers a way out, or says less. Keep both sayable in one breath.
- **`keys`:** two to four words or chunks that carry the meaning, taken from the easy line where possible.
- **`catch`:** asks for a detail the other person said, usually in `end`, that is in no goal and no learner line.
- Only the first turn may have no `them`: then the learner speaks first.
- Malay: the learner's lines are everyday standard Malay, the other person's may be colloquial. Malay and Japanese are
  drafts for native review (`npm run lang:review`). After changing Japanese, run `node scripts/furigana.mjs`.
- The build (`scripts/roleplay-content.ts`) checks all of the above that a script can.

## Scene pictures (`content/visuals/scenes.json`; Sam, 22 Dec 2026)

A text-free picture can sit at the top of an episode's opener card, to set the scene before the passage. Sam's rule: Canva
only makes the pictures; every word stays in the app, and no lesson or slide is kept in Canva. The pictures live in the
Canva folder "Teaching apps visuals (Kata-Kata, Hanashishou)".

- One entry per episode id: `file` (lowercase, `_` or `-`), `canva` (the Canva media id, to remake or replace it),
  `ready`, and `alt` in `en`, `ms` and `ja` (the interface languages). Describe what is in the picture, plainly; the
  passage itself still carries the facts the question asks about.
- Files: `public/visuals/scenes/<file>-640.webp` and `<file>-1280.webp`, 16:9 (1280×720 and 640×360), under 250 KB each.
- Set `ready` to true only once both files are in. Until then the card shows no picture. The build fails a ready entry
  with a missing file, an oversized file or a missing alt text, and warns about a file with no entry.
- The card loads the picture lazily with its size set (no jump), picks the width for the screen, and hides it if it
  fails to load. The service worker precaches the files, so they work offline.
- What a good picture is: no text, letters, numbers or logos; people that suit Japanese working adults in Malaysia; no
  recognisable real people, brands or known characters (so the cameo episodes get none).
- Kata-Kata has the same set-up for its chapter readings (`content/visuals/bacaan.json` there).
- Batch 1 (22 Dec 2026), in and ready: grab_pickup, mamak_order, airport_checkin, clinic_visit, team_dinner,
  pantry_banter. Made from Canva's full-size image, checked for stray text, cropped 16:9, WebP quality 80 (17 to 95 KB).

## Tags

Line tags go at the end of the line. **Choice tags go inside the brackets**:
`* [Sorry, I'm at Gate A. #tone: warm #lvl: 2 #ladder: tell_location #speak]`

| Tag | On | Meaning |
|---|---|---|
| `#tone: warm/neutral/blunt/formal` | choice | Tone shown on the choice |
| `#lvl: 1-4` | choice | Level of the sentence (feeds the level system) |
| `#ladder: key` | choice | Key choice; links to `ladders.json` (all four bands required). Shows a Level Ladder card and feeds the Evaluator |
| `#speak` | choice or `You:` line | Speak-aloud prompt with self-rating |
| `#stretch` | line before choices | Stretch moment: choices above the student's band are marked ⚡ and count double |
| `#explain: key` | line | "Why?" explainer, text in `lang/<lang>.json` as `explain.key` |
| `#note: label=value` | line | Key detail for the notepad. The value must appear in the line. Needs `note.label` and `note.label.why` strings |
| `#recall: label` | line before choices | Recall check against an earlier `#note`. Mark the right option `#correct` |
| `#predict: key` | line before choices | Prediction, scored on the pattern card. Mark the right option `#correct`. Needs `predict.key.why` |
| `#loop: key` | line | Marks a loop pass (shown as ↻ again) |
| `#game: type:id` | line | Launches a minigame from `minigames.json`; the line text is the instruction |
| `#pattern: type` + `#framework: key` | last line of a scene | Pattern card naming the framework |
| `#vocab: word` | line or choice | Adds the word to the student's deck (card in `vocab.json`). On a spoken band 4 reply it may name the formal twin of what the reply says |
| `#speaker: Name` | line | Optional; overrides the `Name:` prefix |

## Minigames (`minigames.json`)

```json
"grab_wait_front":  { "type": "sentence_builder", "direction": "front", "target": "Could you wait for me at Gate B, please?", "distractors": ["can"] },
"office_draft":     { "type": "phrase_fit", "chunks": [ { "text": "No problem.", "role": "opener" }, { "text": "Could you send the draft today,", "role": "request" } ], "distractors": ["can or not?"] },
"office_words":     { "type": "vocab_quiz", "words": ["deadline", "draft", "revert"], "count": 3 }
```

- `direction`: optional, and only `front` (build from the first word). Building from the back was dropped on 22 Dec 2026 (Sam); the build rejects `back`.
- Phrase Fit roles: `opener`, `request`, `reason`, `softener`, `detail`, `time`, `condition`, `check` (shown as slot labels).
- A hint line can be added as `game.<id>.hint` in the pack's language files.

## Vocabulary cards (`vocab.json`)

Each word lives in exactly one pack (the student's deck is keyed by word). The meaning goes in the language
files as `vocab.<word>.meaning`. Starter decks are simply a pack's cards grouped by `band`.

```json
"deadline": {
  "band": 2, "pos": "noun",
  "synonyms": ["due date", "cut-off"], "antonyms": [], "notes": { "cut-off": "optional nuance note" },
  "collocations": ["meet a deadline", "miss a deadline"],
  "examples": { "2": "The deadline is Wednesday.", "4": "We're on a tight deadline, so the draft will have to do." },
  "gap":      { "sentence": "Can you meet the ___?", "distractors": ["headline", "dateline"], "answer": "optional, if the form differs", "why": "optional" },
  "usage":    { "wrong": ["The deadline of me is Friday.", "I deadlined the report."], "why": "required" },
  "opposite": { "sentence": "...", "answer": "...", "distractors": ["...", "..."], "why": "optional" },
  "nuance":   { "options": ["deadline", "schedule", "appointment"], "situation": "...", "why": "required" }
}
```

Every card needs `gap` and examples at two bands. The other quiz modes are used when the card has the data:
synonym (`synonyms`), antonym (`antonyms`), correct usage (`usage`; the first example is the right answer),
opposite sentence (`opposite`), nuance finder (`nuance`). Mixed draws from all of them, weighted towards the
student's weakest mode. Synonym distractors are other headwords of the same part of speech, so write
synonyms carefully: two headwords that share a synonym are never used as distractors for each other.
About nine words in ten have a synonym in each language. Leave the list empty when there is no true one (passport, knee), and
say in `notes` when a synonym is casual, formal or only fits some cases.

## Action lists

A `#note` becomes an item on the student's end-of-episode action list when the pack's language files have
`action.<label>`, for example `"action.visit": "Be at home on {value} for the technician."` (`{value}` is the
note's value). Aim for every episode to end on a concrete outcome: an agreed time, a place, an instruction.

## Rules the build checks

- Every episode has at least one `#loop`, one `#recall`, one `#game` and one `#pattern` (SPEC 14.12).
- Explainers can live in the pack's language file or in `content/lang/<lang>/shared.json` (use shared for
  Malaysian English notes that appear in several settings, such as `msian_can_or_not`).

## Patterns that work well

- **Band-gated choices.** Show options around the student's level:
  normal exchange `L1 {band <= 2}`, `L2 {band <= 3}`, `L3 {band >= 3}`, `L4 {band == 4}`;
  stretch exchange `L1 {band == 1}`, `L2 {band <= 2}`, `L3 {band >= 2}`, `L4 {band >= 3}`.
  Add a blunt or over-formal option to give tone consequences.
- **Loops.** Put weak answers on once-only `*` choices that divert back to the loop, and good answers on
  sticky `+` choices that exit, so the loop always resolves. Vary the wording with `{stopping: ...}`.
- **No fail state.** Wrong recall answers explain and divert back for another try.
- Keep key choices (with ladders) to a few per scene: each needs all four bands written.

## Graded replies

What makes band 4 advanced is set out, with sources, in [`ADVANCED-REPLIES.md`](ADVANCED-REPLIES.md). In short, a band 4 reply must
beat band 3 on at least one of these and fail none: it fits this person and moment; the softening matches the size of the
request; it is as sure as it should be; it says less and trusts the listener; it is shaped and timed like a real turn; its
words are plain and natural. If the only difference is a rarer word or one more clause, it is still band 3. Shorter is fine.

## Wrong replies

`traps.json` (next to `ladders.json`, in every learnt language) holds wrong replies by ladder key. One is mixed in with the
choices whenever a moment carries that `#ladder`, in a random place. Nothing goes in the ink file.

```json
"ask_file": [
  { "text": "Can you send me file?", "bands": [1, 2], "tone": "neutral", "kind": "grammar",
    "why": { "en": "...", "ja": "...", "ms": "..." } },
  { "text": "...", "bands": [3, 4], "tone": "warm", "kind": "implication", "why": { "en": "...", "ja": "...", "ms": "..." } }
]
```

- **Bands 1 and 2, plainly wrong:** `meaning`, `grammar`, `rude`, `unclear`.
- **Bands 3 and 4, correct language and still wrong:** `register` (formality), `face` (hurts or corners the listener),
  `implication` (says more than you mean), `timing`, `overdone`, `literal` (word for word from another language), `stance`
  (too sure, or not sure enough). No grammar slips here: the language itself must be right.
- The reason says what the listener would hear, then what to do instead, in 28 words of English or fewer. Give it in every
  support language (English always; for Malay add `ja`, for Japanese add `ms`).
- Only one reply on screen may be wrong in a way nobody could defend. If you can argue for it, it is not a trap.
- `tone` is how it sounds on the surface, so the label does not give it away.
- Vary the length: at band 4 the trap must not usually be the shortest or the longest (`tests/unit/traps.test.ts`).
- Write Malay and Japanese ones from how people go wrong *in that language*, not as translations of the English.
- Never add `#speak`: wrong replies are not read aloud. More than one per level is welcome; one is drawn each time.
- The tutorial has none.

## Learnt languages (English, Japanese, Malay)

Each pack can exist once per learnt language. English lives at the pack root; Japanese and Malay live in
`packs/<setting>/targets/ja/` and `targets/ms/`. Use the same episode and scene ids as `pack.json` (the
scenarios are equivalent, localised to where that language is used), and the same tags and band rules.
The build links them up and the student picks one in Settings ("I'm learning"). Notes:

- Speakers: `Name: line` works for Malay; Japanese uses a full-width colon, `運転手：お待たせしました。`.
  Every speaker needs an entry in that target's `characters.json`. `You: ...` stays as written in every language.
- Minigame tiles are separated by spaces in every language. For Japanese, the tiles join without spaces for
  display and speech, so write `北口 の タクシー乗り場 で 待って いただけますか？`.
- Explanations are always English plus one support language: Malay for the Japanese version (`lang/ms.json`),
  Japanese for the Malay version (`lang/ja.json`, with back-translations in `content/review/ja.backtranslation.json`
  under `ms:<pack>`).
- Ladder features can be any key in `content/lang/en/shared.json` or `content/targets/<t>/en.json`; the target file
  also overrides the bracketed English examples so the "what this adds" notes show examples in the learnt language.
- Malay, bands 1-2: no affixed verbs in the learner's lines or the narration (no be-/ber-, me-/meN-, meN-...-kan).
  Use root words as people speak: jalan, tunggu, hantar, cakap, tolong, tak apa. Use the everyday loanword where
  Malaysians do ("deadline", not "tarikh akhir"). Dates: «hari bulan» is two words, number first («10 hari bulan»), per Dewan Bahasa dan Pustaka (was «haribulan» until 28 Nov 2026). Bands 3-4 bring in the affixed standard forms, tagged with the
  `affixed_verbs` feature. Spelling follows Dewan Bahasa dan Pustaka. Other characters may use everyday spoken
  forms (dah, kat, tak, boleh ... tak?) as long as an explainer points them out. Vocabulary cards at bands 1-2 are
  root words.
- Japanese: band 1 uses only grammar from Minna no Nihongo Shokyu I (Lessons 1-25, e.g. 〜てください, 〜たいです,
  〜てもいいですか); band 2 adds Shokyu II (〜んです, 〜ていただけますか, potential forms); bands 3-4 follow the TRY!
  N3-N1 grammar (cushion phrases, 〜ていただけないでしょうか, humble keigo).
- Sources and their limits: [docs/sources.md](sources.md).

## Course chapter tags (Malay)

`packs/<setting>/targets/ms/course.json` says after which chapter of the Malay course (Cikgu Sensai, Kata-Kata; chapters 1 to 18) a learner can play an episode **at band 1**. It is read by Kata-Kata's bridge, not by the app, and it shows in no UI text, so the support-language files and `docs/translation-review.md` are unaffected. (These are course chapters, not the pack "chapters" in `pack.json`.)

```json
"grab_ride_chat": { "chapter": 17, "plannedChapter": 10, "firstMet": ["bangunan", "hampir", "jaket"] },
"ask_directions": { "chapter": 14, "plannedChapter": null, "firstMet": ["amboi", "arah", "baguslah"] }
```

- `plannedChapter`: the chapter the Stage 2 plan links the episode to (Cikgu Sensai `docs/stage-2-plan.md` section 5), or `null` where the plan names none. The build requires the key.
- `chapter`: the earliest chapter at which every word of the band 1 lines and choices that the Kata-Kata ledger places is placed (the ledger's lowest `ChN` in its Kata-Kata place column; a regular di-, -nya, -kah or -lah form uses its base's row, with the gates 9, 2, 2 and 2). Never below `plannedChapter`. **⚡ rows** (ledger place "ChN (extension)", for example "Ch4 (extension)"; card IDs `ms-x…`) are Kata-Kata's optional extension words for chapter N, not course core: like practice-pool rows they count as unplaced, so they go in `firstMet` and never set the chapter (Stage 3 alignment, 28 Nov 2026). **Practice-pool rows** (ledger place "Kata-Kata practice pool (not core); Dunia · Kata biasa (primes Ch18)": menyapu, disemak, disimpan, bersukan, hidup, giliran) are not course core (Sam, 14 Nov 2026): they count as unplaced, so they go in `firstMet` and never set the chapter. The spoken forms «ni», «kan», «tu» and «macam tu» are chapter 17 words and keep deciding tags.
- `firstMet`: band 1 words the ledger does not place (no chapter, or no row at all), lower case, sorted: "met first in this episode". The tag does not claim these are taught by `chapter`. Names (people, places, brands, number plates), spelled-out letters and single letters are left out.
- **What happens to `firstMet` words (Sam, 14 Nov 2026; ⚡ route added 28 Nov 2026):** they are pre-taught in Kata-Kata through either a **Jambatan card** (ledger place "Jambatan · …", card IDs `ms-j-…`) or a **⚡ card** (ledger place "ChN (extension)", card IDs `ms-x…`). A word with a ledger row but neither card needs a card; a word with no ledger row at all goes to Sam as a list to approve, as a bridge-only row (not course core). The lists are in `docs/STAGE-2-step6a2-report.md` (group (c)) and `docs/STAGE-2-step6a2-metfirst.csv`; the first bridge batch written for the ledger (181 rows), the group (a) list and the exclusions are in `docs/STAGE-2-step6a3-report.md` and `docs/STAGE-2-step6a3-bridge-batch1.csv`. Sam accepted the step 6a-2 corrections to the eight `firstMet` lists on 14 Nov 2026.
- The Malay lines are never edited to fit a tag. When the story changes, redo the check (`docs/STAGE-2-step6a-report.md` and `docs/STAGE-2-step6a2-report.md` give the method and the lists); the build fails if a Malay episode has no tag or a `firstMet` word no longer appears in the story. A new Malay episode therefore needs its tag in the same change.
- **Re-running the check:** `npm run content`, then `npm run audit:malay` (add `--write` to rewrite every `course.json`; `--words-out <file>` dumps the per-word data; `--status-out <file.csv>` writes the `firstMet` word status table with each word's Kata-Kata route, as in `docs/STAGE-3-alignment-words.csv`; `--rule old` is the step 6a-2 rule; `--ledger <path>` reads another copy). The ledger defaults to `docs/katakata-malay-ledger.csv`, a byte copy of the Kata-Kata ledger (copied again whenever Kata-Kata's changes; never edit it by hand here), then `$KATAKATA_LEDGER` and the sibling-folder paths. The script is `scripts/malay-audit.ts`; its ledger rules (places, ⚡ and practice-pool rows, routes) are in `scripts/malay-ledger.ts`, tested in `tests/unit/malay-ledger.test.ts`. It walks every choice path of every Malay episode at bands 1 and 2 with the app's own `StoryRunner`, and with the step 6a-2 rule and the step 6a-2 ledger (Kata-Kata `1987ab9`) it reproduced the 75 tags and the 1005-word met-first list exactly. It only reads the ledger; it never writes outside this repo. Its name list (people, places, brands, spelling alphabet, number plates) is in the script.
- **Wording decisions (Sam, 14 Nov 2026):** «parkir» / «tempat letak kereta», «pesawat» / «kapal terbang» and «mall» / «pusat beli-belah» are all fine; keep both forms where they are used. «anjing» stays. «kesulitan» is fine in official or formal lines (a bank officer, customer service, a notice) and must be «masalah» in any casual line. Do not use «baikan» (write «baik pulih»), «bergoreng» (write «makanan goreng» or «makanan yang digoreng») or «sebelahkan» (write «duduk sebelah dia» or «letak sebelah dia»).
- **Every Malay episode is tagged** (75 of 75, Sam's decision of 14 Nov 2026; 15 carry a `plannedChapter`, the rest `null`). The ledger is Kata-Kata `content/ledger/malay-ledger.csv`; this repo reads its byte copy, `docs/katakata-malay-ledger.csv`.
- **Shared meanings (11 Dec 2026, Sam's choice):** word cards and the vocabulary quiz show a «Shared meaning» line under a word's own meaning: each meaning from Kata-Kata's multilingual ledger, with the words for it in the other two languages (exact links only). The tab copies are `docs/katakata-{senses,english,japanese,links}.csv`, byte copies of Kata-Kata `content/ledger/*.csv`: copy them again whenever those change, never edit them by hand here. Since 11 Dec 2026 (Sam's decision) the ledger copy, `docs/katakata-malay-ledger.csv`, is kept the same way. `npm run audit:links` checks the links (IDs, merged senses, «/» forms, link types) and that every deck word has a meaning; `-- --write` rebuilds `src/vocab/shared-meanings.json`, which `tests/unit/shared-meanings.test.ts` keeps current. Where the two apps' notes for a word differed but agreed, both now carry one merged note (44 Malay words, ledger Journal of 11 Dec). Later the same day Sam made the ledger the one word reference for both apps: a meaning changes in the sheet first, then here. «beg tangan» is «Handbag» in both apps (Sam, 11 Dec), so the airport scene's carry-on is now «bagasi tangan» at bands 2 and 3 and «bagasi kabin» at band 4, synonyms of each other (Sam: «Use both bagasi tangan / bagasi kabin»; ledger L-0753 «bagasi kabin / bagasi tangan»). «bagasi tangan» has its shared line since the ledger copy was refreshed the same day.
- The Kata-Kata importer's handling of slash alternatives («pintu masuk / pintu keluar») and its suggested starting band (band 1 after Stage 1 and after Stage 2, band 2 left to the adaptive rule) are Kata-Kata step 6b work; Hanashishou's app behaviour is unchanged.

## Focus packs (`content/focus/`)

Focus packs (集中練習) are short, targeted practice outside the scenes (SPEC 8.2). One JSON file per pack; the file
name is the pack `id`. `npm run content` checks them and writes `public/content/focus/`. This section describes the
English learners' packs; Malay and Japanese learners have their own (see "Focus for Malay and Japanese learners" below).

- **Bands:** every item, email and card has a `band` of 2, 3 or 4 (Developing ≈ B1, Confident ≈ B2, Advanced ≈ C1).
  The pack's band chips and per-band counts come from these. Aim for about 15 grammar items per band (rounds draw 10, so a repeat round mostly differs; Sam, 12 Dec 2026).
- **Explanations are inline**, as `{ "en": "...", "ja": "...", "ja_en": "...", "ms": "..." }`: the English, the
  Japanese and Malay drafts, and a literal back-translation of the Japanese (`ja_en`, for reviewers; the build removes
  it). `npm run lang:review` lists them all under "Focus packs". The English the learner practises (prompts, options,
  emails, questions, phrases, model answers) is English only.
- **Work contexts** are set in Malaysia with Japanese and Malaysian companies. The company names are invented:
  Aozora Electronics, Tsubame Components, Kenari Foods, Seri Mas Logistics, Hoshizora Trading, Mutiara Digital,
  Midori Engineering. Keep grammar rules to mainstream modern usage, as in standard learner grammars.

**Concepts and variety** (Sam, 22 Dec 2026): every question has a concept (`src/concepts`), and Redo my mistakes asks a
different question of the concept the learner missed. Most concepts come from data you already write: a grammar item's
`<pack>:<topic>`, a lesson item's slip (`slip:<lang>:<error type>`, the type most of its wrong options share; `register`
when only blunt options miss), an email gap's part (`email:<lang>:<part>`), an exam question's `skill`, a scene
minigame's type. So pick topics, error types and parts with care: they decide which questions stand in for each other.
An item, lesson item, gap or exam question may set `"concept"` to override the derived key (rarely needed). Give every
concept at least 6 different questions; `tests/unit/variety.test.ts` fails below that unless the concept is in
`VARIETY_ALLOWLIST` (scripts/variety-lib.ts) with a reason. After adding questions run `npm run variety:doc` to refresh
`docs/variety.md`.

**Grammar** (`kind: "grammar"`): `topics` (key → label) and `items`. Each item has `id`, `band`, `topic`, `context`
(one line: the work situation) and `rule` (the short rule note), plus one of:

| `type` | Fields | Notes |
|---|---|---|
| `choose` | `prompt` with one `___`, `options` (3 or 4) | **The first option is right**; the screen shuffles them. Every option has a one-line `why`. The build fails if the right option is the longest (or the shortest) in more than 40% of a pack's choose items. |
| `fix` | `sentence` with one `[wrong part]`, `options` (3 or 4), `corrected` | The learner taps the wrong part, then picks the correction. The first option is right; an empty `text` means "delete it". The build checks that the first option turns `sentence` into `corrected`. |
| `build` | `target`, `distractors`, optional `direction` (`front` only), optional `hint` | Played with the Sentence Builder minigame. |
| `listen` | `options` (2 to 4, a minimal set), optional `frame` with one `___` | Practice packs only. The device voice says one option, drawn at random each showing (inside `frame` if given); the learner taps the one they heard. Every option is a real word with a `meaning`, and its `why` is the tip on making its sound. Not in the length-bias check. |
| `say` | `text`, `focus` (the words with the sound, each in `text`) | Practice packs only. Listen (normal or slow), say it aloud, then rate it (clear, nearly, needs more practice: 1, 0.5, 0). Nothing is recorded or uploaded; the `rule` is the tip. |

**A question that comes back is asked another way** (Sam, 29 Dec 2026; `src/focus/forms.ts`): once a learner has met an item, it may come
back as "Does this sentence work here?" (the sentence, right or with one of the item's own wrong answers in it) or as a dictation (hear the
right sentence, build it from tiles). Nothing extra is written for these, so the `context` line must be enough to say why a wrong answer
is wrong when it stands in the sentence alone.

**Topic homes** (`content/focus/homes/<id>.json`; Sam, 30 Dec 2026: "all tenses together and with their dedicated section ... and also the
all in one version"): one topic in one place, at `#/focus/topic/<id>`. A home has no questions of its own. Its `sections` point at the items
of its `packs` (`from`: a pack with `topics`, `ids`, both, or neither for the whole pack), so an answer counts the same in the pack, the home,
Redo my mistakes and homework. A section has a `part` (`forms`: one form alone; `contrasts`: forms side by side; `advanced`: harder uses), a
`title`, an English `pattern`, a `use` (what it is for, read before the drill), `signals`, `examples` and a `slip` to watch for. `map` is the
forms at a glance. The all-in-one run draws one question from each section in turn (20 when Mixed). The home's `id` must be one of its packs,
which the all-in-one run counts as. The build fails when a section has fewer than 6 questions, points at a question that isn't there, or when
a question of the home's packs is in no section (`scripts/home-content.ts`). Packs in a home are no longer listed one by one on Focus home;
their own addresses, class plans and links keep working. To give a topic more questions, write a new pack and add it to `packs`: `tense-forms`,
`tense-contrasts` and `tense-advanced` do this for `tenses`, `prep-forms`, `prep-contrasts` and `prep-advanced` for `prepositions`,
`noun-quantity` for `articles`, `modal-more` for `must-might`, `questions` for `joining`, `comparing` for `describing`, `verb-patterns` for
`giving`. `idioms`, `people`, `sounds` and `word-building` are not one grammar topic each, so they stay as packs of their own.

**Trouble spots for Japanese speakers** (`group: "trouble"`; Sam, 12 Dec 2026): a pack may set `group`, and Focus
home then lists it under that group's heading after the other packs. The trouble-spot packs are ordinary grammar packs
on the English that Japanese speakers most often get wrong: `articles` (a, an, the, no article), `countables`
(plurals, uncountable nouns, many/much, fewer/less, verb agreement), `in-on-at` (in, on, at for time, place and
transport, and no preposition before next, last, every, this) and `present-perfect` (present perfect or past simple,
since/for/ago, yet/already, ever and been/gone, with have been doing and had done at band 4). Each has 45 items or more,
15 to 18 per band (45 and 15 at first; more since the variety pass of 22 Dec 2026). Keep them apart from
`tenses` and `prepositions`: reuse none of those packs' sentences, and point the rule notes at why the slip happens for
a Japanese speaker (no articles, no plural marking, no countable/uncountable split, one particle に for in/on/at,
and 〜しています covering both is doing and has done).

**Ideas carried across the languages** (Sam, 24 Dec 2026): when a pack in one language checks a new idea, ask whether the
other two languages need it as well, and write it there too in that language's own way, not as a translation. Leave out only
what the language doesn't have (articles in Malay, particles in English). English has ten such packs on the trouble-spot
shelf: `joining`, `passive`, `giving`, `negation`, `must-might`, `describing`, `amounts`, `word-building`, `idioms`, `people`.
Malay has five: `ms-change`, `ms-giving`, `ms-negation`, `ms-amounts`, `ms-describing`. Japanese has ten:
`ja-joining`, `ja-passive`, `ja-negation`, `ja-must-might`, `ja-describing`, `ja-telling`, `ja-amounts`, `ja-names`,
`ja-word-building`, `ja-idioms`; Japanese order is free, so join words into one tile until only one order works. In a `build` item, check that no other
order and no distractor also makes a good sentence: the Sentence Builder takes one order only.
The `context` line carries the facts that make one answer right (who doesn't know what, what day it is, what the figures are).

**Trouble spots in Malay and Japanese** (Sam, 22 Dec 2026): `content/focus/targets/<lang>/` packs with `group: "trouble"`, at the
same size (45 items or more, 15 or more per band, six or more per topic; `tests/unit/focus-targets.test.ts`). The notes fit
who is learning: Japanese packs explain in English and Malay why a Malay speaker slips (verbs that change, を or が, に or
から, 二つ or 二人), Malay packs in English and Japanese why a Japanese speaker does (one ん for -n, -ng and -m, the
person as subject in 財布を盗まれた, the linking word at the end). Aim for one clear right answer: a sentence that is only less
usual (三個のお弁当を買う, 工事は進めております) is not a wrong one, so change the sentence until the slip is a slip. Write
Japanese sentences to fix, build or say with spaces between the tiles; the app shows them without. Malay below B1 belongs in
Kata-Kata: link to it (`KATAKATA_SILAP` in `src/primer/katakata.ts`).

The `sounds` pack (L, R and TH; `practice: true`) uses `listen` and `say` items and the device voice only: no audio files.
A practice pack saves tries and Redo my mistakes but sends no level signal, and its pack card and rounds say so. Pick
minimal pairs that are both real words, and where a `frame` is used, both words should make sense in it, so the sentence
gives nothing away. Keep away from pairs that turn rude or embarrassing when misheard. "(no article)" may be a wrong
`choose` option; a right answer with no article goes in a `fix` item with an empty option.

**Finish the email** (`kind: "email"`): `emails`, each with `topic`, `brief` (`who`, `why`, `relationship`), `subject`,
`body` (lines separated by `\n`, gaps written `{{id}}`), 3 to 5 `gaps` and `write`. A gap has a `part` (`opening`,
`purpose`, `request`, `softener` or `closing`) and exactly three options with `register` `right`, `casual` and `stiff`,
each with a `why`. `write` names the `part` the learner types, a `task`, and `models` at bands 2, 3 and 4. The
self-check list shared by all emails is `content/focus/self-check.json`. What the learner types is saved on the
device only (it goes into a backup file only if the learner makes one).

**Free talk** (`kind: "talk"`): `cards`, each with `topic`, three `questions`, a `framework` (a key in
`content/shared/frameworks.json`), 4 to 6 `phrases` and `models` at bands 2, 3 and 4. Buy-time phrases come from
`content/buytime/en.json`. A framework used only by talk cards shows in the Framework Library with links to the cards.

**Class view and the keys** (SPEC 8.2): nothing to author, but items must work with the clicker. Every grammar item,
email gap and talk card is reachable with next (→ / Space / PageDown), back, 1 to 4, R, P and H. Number the options
mentally 1 to 4: a `choose` or `fix` item has 3 or 4 options, a gap has exactly 3. Keep a prompt to about two lines at
class size; the screen scales with the viewport and the question and its answers must fit above the fold, from a phone
held sideways (844×390) to a TV (1920×1080). `H` hides the support language (`ja` / `ms`), so the English alone must make
sense without it. Class runs record nothing for the device's learner unless "Record for this learner" is on.

**What feeds the level:** a grammar item or an email (gap choices, right register first time) counts as minigame
accuracy; a talk card counts as a speak-aloud self-rating (first attempt only). Only work at or above the learner's band
counts, and work above it that goes well counts double (a stretch). Grammar items and emails that were not perfect go
to Redo my mistakes.

### Focus for Malay and Japanese learners (`content/focus/targets/<lang>/`)

Malay learners' packs are in `content/focus/targets/ms/`, Japanese learners' in `content/focus/targets/ja/` (lessons in
a `lessons/` folder inside each). The formats and checks are the ones above, with these differences:

- **The learnt language is Malay or Japanese**: prompts, options, sentences, `corrected`, build `target`s, emails,
  questions, phrases and model answers. `context` stays a one-line English work situation.
- **Explanations** (`why`, `rule`, `meaning`, titles, topics) are English plus the other support language: Malay
  learners' packs carry `{ en, ja, ja_en }` (the learner is Japanese or reads English), Japanese learners' packs carry
  `{ en, ms }` (the learner is Malaysian or reads English). Titles, summaries and topic labels carry all three
  (`en`, `ja`, `ms`), because they follow the interface language. In a Japanese `meaning`, write ＝ (full width).
- **Japanese sentences are written with a space between tiles** (as in the minigames): `毎朝 電車 [を] 乗って 会社に 来ます。`
  The app joins Japanese tiles without spaces for display and speech; the build compares a fix with `corrected` the same way.
- **Pack ids start with the language** (`ms-aspect`, `ja-particles`): progress is saved as `<pack>/<item>`, so the
  build fails if an id is used in two languages. The ids `ms`, `ja`, `en`, `targets` and `lesson` are reserved.
- **Malay** follows the shared ledger (`docs/katakata-malay-ledger.csv`) and Sam's decisions: standard (DBP) forms
  first, no Indonesian forms, and none of the dropped words (set, lupakan, fon; lepaskan for "let it go"; headphone and
  earphone stay in English). Everyday English loans «cek» (beside «semak») and «sain» («Sain di mana?», beside «menandatangani») are fine in
  spoken lines and casual messages (Sam, 12 Dec 2026).
- Everything here is a **draft for native review**, like the other Malay and Japanese text.
- **Lessons** (`content/focus/targets/<lang>/lessons/`, ids `ms-aspect-lesson`, `ja-particles-lesson`, ...) follow the
  lesson rules below, with the learnt language's own slip types in `error`:
  - Malay learners: `affix` (meN-, ber-, di-, -kan, -i), `aspect` (sudah, sedang, akan, pernah), `preposition`
    (di, ke, dari, pada, kepada), `word_order`, `plural` (doubling, numbers, banyak), `passive` (di- and saya + root),
    `negation` (tidak, bukan, belum, jangan), `false_friend` (loanwords, Indonesian forms).
  - Japanese learners: `particle`, `conjugation`, `aspect` (〜ている and 〜た), `transitivity` (開ける / 開く),
    `keigo`, `counter`, `word_order`, `false_friend` (katakana words).
  - Their labels are the interface strings `lesson.error.<lang>.<type>` (and `.why`); English learners' stay
    `lesson.error.<type>`. A `slip` in a Japanese learners' lesson is one a Malay speaker makes (🇲🇾, strings
    `lesson.slip.how.ja` and `lesson.slip.l1.ja`); in a Malay learners' lesson, one a Japanese speaker makes.
  - Japanese in lessons is written normally, without spaces between tiles. Arguable wrong options go to
    `docs/lesson-review-<lang>.csv`.
  - The Business and Daily life lessons are ported too, as `<lang>-<English id>` (`ms-biz-calls`, `ja-daily-home`,
    ...), keeping the English lesson's `group` and `order` and no `pack`. Malay learners are a Japanese professional
    in Malaysia; Japanese learners are a Malaysian at or with a Japanese company (Business) or living in Japan
    (Daily life), with halal and prayer realities where natural.

The app builds `public/content/focus/<lang>/` (an `index.json` is written even when a language has no packs yet, and
Focus then says so).

### Lessons (`content/focus/lessons/`, Lesson mode)

A lesson is a 25 to 30 minute plan built on a Focus pack (Sam's brief of 28 November 2026), played self-paced on a
phone or PC, or teacher-led in class view with the clicker. One JSON file per lesson; the file name is its `id`
(`tenses-lesson`, ...). `pack` names the pack it deepens; the pack's screen then offers "Start the lesson". The build
runs `npm run check:lessons`'s rules and fails on any error; run that command on its own for the counts per lesson.
A lesson with `"group": "business"` or `"group": "daily"` (and no `pack`) is listed on Focus home under a "Business"
or "Daily life" heading, in that order, after the Focus lessons; `order` sets the order within the list. The seven
Business lessons (`biz-meetings`, `biz-calls`, `biz-numbers`, `biz-negotiating`; Sam's brief of 28 November 2026, then
`biz-team-presentation`, `biz-workshop-change`, `biz-uncertain-finding`, B1 to C1 scenarios ported from Cikgu Sensai) are
set in a Japanese company's office in Malaysia. The four Daily life lessons (`daily-home`, `daily-services`,
`daily-health`, `daily-social`; Sam's brief of 28 November 2026) follow a Japanese professional living in Klang Valley:
the condo, services and complaints, health, and socialising with colleagues.

**Five parts, in this order, with these minutes:** `warmup` 3, `input` 5, `controlled` 8 to 10, `freer` 8 to 10,
`wrapup` 3. Each part has an `intro` (what to do), an optional `teacher` tip (shown in class view only) and `steps`.
The items in `wrapup` are the exit check: 3 to 5 of them.

**Steps:** `model` (a `title`, optional `lines` of `{ speaker, text }` with target forms in `**bold**`, and `points`;
without lines it is a recap), `talk` (`band`, `task`, three `questions`, 4 to 6 `phrases`, `models` at bands 2 to 4),
or an item in one of four formats:

| `kind` | Format | Options |
|---|---|---|
| `choice` | (a) Tap every sentence that works | 3 or 4: correct answers at two or more levels plus 1 or 2 wrong ones. |
| `spot` | (b) Spot the error: say the fixed sentence aloud, then see the model answer | exactly 1 wrong or blunt (shown), 1 or more correct (the model answers). |
| `pair` | (c) Near-miss pair | exactly 2: one correct, one wrong or blunt. |
| `slip` | (d) Find the slip a Japanese speaker makes | 3 or 4 lines, exactly 1 wrong or blunt with its `fix`; plus `l1`, why Japanese speakers say it. |

**Every option has a verdict**, one of three (Sam, 28 Nov 2026):

- `{ "text", "verdict": "correct", "band": 2|3|4 }`: right (the level ladder: ≈ B1, B2, C1; optional `why`). Green.
- `{ "text", "verdict": "wrong", "error", "note" }`: not good English. `error` is one of `article`, `plural` (plurals
  and countable nouns), `tense` (tense and aspect), `preposition`, `word_order`, `dropped_subject`, `agreement`
  (subject–verb agreement: "costs is", "the toilet don't", "it hurt"; added 28 Nov 2026), `false_friend` (wasei-eigo
  and false friends). Red.
- `{ "text", "verdict": "blunt", "note", "fix" }`: good English, but wrong for the situation (too direct for this person).
  No error type; `fix` is the softer version and is required. Amber, and it scores as not right for the item. (This
  replaces the old `too_direct` error type, which the checker now rejects.)

`note` is a `{ en, ja, ja_en, ms }` text; the English is 25 words or fewer. Optional on wrong options: `fix` (the
corrected sentence) and `review` (see below). The same verdict fields may be added to grammar-pack options; items
without them load as before (the first option is right).

**Every option has a meaning** (lessons, grammar packs and email gaps, right or wrong): `"meaning": { en, ja, ja_en, ms }`,
the key word or phrase and what it means as used in this sentence, then why it works or does not fit, in 20 English
words or fewer, written `key = what it means here; why` (`≠` is fine too). Examples:
`until = continuing up to a time; for a deadline use 'by'.` · `attend to = deal with; to be present at it, say 'attend
the briefing'.` · `Send them today = a bare order; good English, but too blunt for an important supplier.` After an
answer, the screen shows the meaning and the explanation of every option, whatever the learner picked, in all four
formats, the grammar packs and the emails. Malay drafts of every meaning were added on 11 Dec 2026 (key phrase kept in English, grammar terms in English as in the notes); they need a native check like the rest of the Malay.

**A second exit check** (`spare`, Sam, 29 Dec 2026): items for a lesson done again, in the same four formats and by the same rules, at
least as many as the exit check. The first run always follows the lesson as written. When a learner does the lesson again on their own
(Again, or on another day), the exit check draws the items met longest ago or never, controlled practice comes in a new order, and about
half of the items met before are asked in another format from their own options (`planAgain`, `recast` in `src/focus/lesson.ts`). So write
every option to stand alone: a choice item's wrong option may be shown by itself, or next to the nearest right one.

**Rules the build checks:** at least 30 items per lesson, all four formats present, at least 25% of all options wrong or
blunt, every wrong option with an error type and a note, every blunt option with a note and a softer fix, every correct
option with a level, every option (lessons, grammar packs, emails) with a meaning that passes the rule above, British
spelling (-ise, -our, -re) in the English.

**Wrong must be clearly wrong in standard English**, not a matter of style. Keep one error per wrong sentence. Wrong
sentences are never read aloud. If a wrong option is arguably acceptable (another variety, another meaning, a register
choice), keep it and add `"review": "why"`; it goes to `docs/lesson-review.csv` for Sam. Sam's answer goes in the
option's `"decision"` field (reviewer-only, never shipped), which the checker writes to the CSV's `decision` column, so
the CSV can be regenerated without losing it. The checker adds rows by itself for wordings standard in another variety
(`on the weekend`, `if you will...`, ...) and for any wrong sentence marked right elsewhere; a `blunt` option goes there
only with the author's own `review`. It never removes anything.

**What it records:** in phone view, items feed the level as minigame accuracy and talk steps as a speak-aloud rating
(results saved as `<lesson id>/<step id>`). A lesson item that did not go perfectly (a wrong or a blunt pick) goes to
Redo my mistakes, where it is played again in place. Reloading mid-lesson resumes at the start of the current part (the
earlier parts' scores are kept). In class view nothing is recorded unless "Record for this learner" is on; the place in
the lesson is then kept for that browser tab only.

## First steps (`content/primer/<en|ja>/`, `content/kana/ja.json`)

Short beginner chapters for English and Japanese learners (SPEC 8.4). This describes the English ones; the Japanese differences follow. One file per chapter, `NN-<id>.json` (NN = its order). `scripts/primer-content.ts` checks every chapter; the build fails on any error.

- **Who it is for:** Sam's lowest-level students (A1 to A2): Japanese working adults in Malaysia. Keep sentences short, everyday and set in Malaysia (condo, mamak, Grab, the office). Use words the learner can say tomorrow.
- **Fields:** `id`, `order`, `icon`, `title`, `summary`, `goal` ("You can …"), `phrases` (6 to 14: `text`, `gloss` with `en` a plain note on when to use it and `ja`, `ms` its meaning, optional `note`), `patterns` (1 to 3: a `frame` with one `___`, 2 to 4 `examples` that follow it, a `note`), `dialogue` (`title` = the situation, 4 to 10 `lines` with `speaker`, `text` and `gloss` in `ja` and `ms`, at least two speakers), `practice` (6 to 12 tasks, at least three kinds; ids start with the chapter id), `talk` (`task`, 2 to 6 `phrases`, 2 or 3 `models`) and `next`.
- **Practice tasks** use the Focus grammar item formats without `band`, `topic` or `context`: `choose` (3 or 4 options, the first right, a `why` on every option; put the situation in brackets at the start of the prompt), `fix`, `build` (at least 3 tiles), `listen` (2 to 4 options that sound close, each a real phrase with a `why` on how it sounds; optional `frame`), `say` (`text` and its `focus` words). Every task has a `rule` note. `meaning` on options is optional here. The right option must not usually be the longest or the shortest (checked across all chapters).
- **next:** at least one `{"kind": "episode", "pack", "episode"}`; `{"kind": "focus", "pack", "topic"}` links a Focus grammar pack (English learners), opened at band 2, so pick a topic with band 2 items. The build checks that each exists and adds its titles and icon.
- **Text:** every title, meaning, note, rule and `why` needs `en`, `ja` and `ms`; explanations (not phrase or line meanings) also carry `ja_en`, a literal back-translation of the Japanese for reviewers, which the build strips. Japanese and Malay are drafts until a native speaker has read them. Malay follows the rules in "Learnt languages" (Malaysian forms).

### Japanese chapters (`content/primer/ja/`)

- **Ids** start with `ja-` (`01-ja-hello.json`, tasks `ja-hello-1`): progress is saved by chapter id, so an id is used in one language only.
- **Readings are written inline**, `{漢字|かんじ}`, over the kanji only (`お{願|ねが}いします`). The build turns them into plain text and the chapter's `ruby` map, and fails on a kanji with no reading. In notes, whys and rules (English and Malay) write the reading in brackets instead: 薬(くすり).
- **Build and fix sentences** have a space between tiles, as in the Focus packs. `focus` words of a say-it task keep their readings.
- **Meanings and explanations** are `en` and `ms` (`gloss.en` is the English meaning); titles and summaries carry `ja` too. No `ja_en`. A task's situation goes in `cue` (`en`, `ms`), not in the Japanese prompt, so the voice reads only Japanese.
- `romaji` on phrases and lines in chapters 1 to 3 only.
- **Grammar:** Minna no Nihongo Shokyu I (lessons 1 to 25), as for band 1. Explain by comparing with Malay where that helps (word order in noun phrases, "naik tren", "makan ubat").
- **next** links go to Japanese Focus packs (`ja-…`).

### Kana and first kanji (`content/kana/ja.json`)

`sets`, in teaching order: `id` (a letter and a number), `script` (`hiragana`, `katakana`, `kanji`), `title`, optional `note` (`en`, `ms`), `chars` (`c`, `r`; kanji also `en`, `ms`), `words` (`t`, `r`, `en`, `ms`; at least 8) and `look` (look-alikes, one string per group). `r` is romaji for kana (`(stop)` for small っ, `(long)` for ー) and hiragana for kanji. The build checks that a kana set's words use only characters taught by then, and that a kanji set's words use its kanji. Two words in a set must not sound the same.

## Free talk arena (`content/freetalk/<learnt language>/`)

People to have an open conversation with (SPEC 8.8). One file per place, `NN-<id>.json`. `scripts/freetalk-content.ts` checks every file and the build fails on any error; types and field notes are in `src/freetalk/types.ts`.

- **Place:** `id`, `order`, `icon`, `title`, `scene`, `partners` (two or more, as different from each other as the place allows: a waiter, a stranger, a colleague and a friend are four different ways of talking at one table).
- **Partner:** `name`, `avatar`, `kind` (`friend`, `work`, `service` or `meet`: who they are to the learner, for the filter on the list of places), `role`, `about` (who they are, what they care about), `style` (how to talk to them), `situations` (two or more; `hello` or a topic to open with, `without` for topics that do not fit), `topics`, and their own lines for the moments every talk has: `floor` (your turn to bring something up), `lost`, `moveOn`, `wait`, `dropped` (coming back to a question you put off), `wrap`, `hold`, `goodbye`.
- **Goals:** two per partner: `id`, `text` (all three languages) and `hits`, the lines that reach it, as `<topic>/open`, `<topic>/<question>` or `<topic>/<beat>/<reply>`. One hit is enough. At least one must be possible in every situation (`without`), and none may be a line with an `off` note. Aim at a way of talking (ask back, say no kindly, make a plan), not at a fact.
- **Topic:** `open` is how the learner raises it; `beats` are the partner's lines, each with replies; `asks` are questions the learner can ask at any time; `later` are beats that only make sense after something has happened; `back` is how the partner picks it up again. `start` says who may raise it.
- **Replies:** two to five per beat that lead to different places, not one right answer and two wrong ones. `react` is what the partner says straight back. `set` stores a fact, used as `{food}` in later lines; a line that uses one must list it in `needs`. `later: true` marks a reply that puts the question off. `tone: "blunt"` or a too-formal line gets an `off` note saying what the listener hears and what to say instead.
- **Levels in `say`:** 1 is a short correct line, 2 everyday, 3 what a fluent speaker would choose with this person, 4 (optional) finer still. Higher is not longer or rarer. If level 3 only adds words, rewrite it. Say why it works in `note`.
- **`keys`:** words or short phrases that show the idea in a line typed freely. Prefer words that only this idea would use; give the simple words too.
- **Stage directions** go in `*asterisks*`: shown, never read aloud. The partner speaks in short turns. Malaysian English particles are fine for the partner and never for the learner's model lines.
- **Text:** every partner line, place, role and label needs `en`, `ja` and `ms`; `en` is always the fallback. What explains or prompts (`cue`, `about`, `style`, `note`, `off`) needs `en` and the other support languages, not the learnt one: a Japanese file has no `ja` there. English files 01 to 03 also carry `ja_en`; the later ones do not, so their JA → EN cells in the translation review are empty. Japanese and Malay are drafts until a native speaker has read them.
- **Malay and Japanese files** have the same places, partners, topics and number of ideas as English, but they are not translations of it. `say` and `keys` are in the learnt language, `note` and `off` explain that language (name instead of «awak» to a boss, ちょっと… as a no), and a line that jars in English may be fine elsewhere and the other way round. Quote Malay in «», Japanese as it is. Length limits: 32 words a line, 60 characters in Japanese. Japanese `keys` are matched anywhere in the text, so give the shortest form that is still clear (冷め, not 冷めています).
- **Readings:** after any change to a Japanese file run `node scripts/furigana.mjs` (it needs kuromoji: see the top of the script). It fills in every fact a line may hold and splits off the actions, as the screen does. Look over the new readings; wrong ones go in its `OVERRIDES`. The readings of places 04 to 12 were first worked out from the readings already in the file and read over by hand, without kuromoji, so after the first run compare its changes to those lines before you keep them.

## Support languages (Japanese, Malay)

Never put support-language text in English `.ink` files. Support-language text lives only in `lang/` files
(`content/lang/<lang>/shared.json` and `content/packs/<pack>/lang/<lang>.json`). Framework example sentences
(`framework.*.example`) stay in English: they are what students learn to say.

The current Japanese and Malay are first drafts. After changing any English or support-language string, run
`npm run lang:review` to regenerate `docs/translation-review.md` for the native-speaker reviewers. When you add
or change a sentence-level Japanese string, update its literal back-translation in
`content/review/ja.backtranslation.json`. To add another language: `npm run lang:sync -- <code>` creates the
files with `【XX placeholder】` markers to fill in, and the language then appears automatically once added to
`SUPPORT_LANGS` in `src/store/index.ts` with a `settings.support.<code>` / `lang.<code>` label in `ui.json`.
