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
  packs/<setting>/minigames.json        minigame data
  packs/<setting>/vocab.json            vocabulary cards
  packs/<setting>/lang/<lang>.json      titles, explainers, note labels, feature notes...
```

`npm run content` compiles every `.ink` file with inkjs's own compiler (free, runs at build time)
and checks every tag. It fails with a line number when a reference is broken.
`npm run lang:sync` adds any missing support-language keys as `【JA placeholder】`.

## Scenes

Each scene is an ink knot named after its `id` in `pack.json`, ending with `-> DONE`.
Lines that start with `Name:` are spoken by that character (add them to `characters` in `pack.json`).
Lines without a name are narration. Use `You:` for a scripted line of the student's.

The student's band (1 to 4) is available as the ink variable `band`. Relationship values are ordinary
ink variables (for example `VAR rel_driver = 0`), so tone has consequences.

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
| `#vocab: word` | line or choice | Adds the word to the student's deck (card in `vocab.json`) |
| `#speaker: Name` | line | Optional; overrides the `Name:` prefix |

## Patterns that work well

- **Band-gated choices.** Show options around the student's level:
  normal exchange `L1 {band <= 2}`, `L2 {band <= 3}`, `L3 {band >= 3}`, `L4 {band == 4}`;
  stretch exchange `L1 {band == 1}`, `L2 {band <= 2}`, `L3 {band >= 2}`, `L4 {band >= 3}`.
  Add a blunt or over-formal option to give tone consequences.
- **Loops.** Put weak answers on once-only `*` choices that divert back to the loop, and good answers on
  sticky `+` choices that exit, so the loop always resolves. Vary the wording with `{stopping: ...}`.
- **No fail state.** Wrong recall answers explain and divert back for another try.
- Keep key choices (with ladders) to a few per scene: each needs all four bands written.

## Japanese

Never put Japanese in `.ink` files. Support-language text lives only in `lang/` files. Every Japanese
string must be reviewed by a native speaker before release; until then keep the `【JA placeholder】` marker.
