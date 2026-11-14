# Stage 2, build step 6a: chapter tags for the Malay scenes

**14 November 2026 · Claude.** Authorised by Sam (step 6a brief). Started at `55fd4ed`. Cikgu Sensai (`843c1fb`) and Kata-Kata (`1987ab9`) were read only; neither repo, the ledger sheet nor any Malay line was edited.

> **Update, step 6a-2 (14 Nov 2026):** all 75 Malay scenes are now tagged and Sam answered questions 1, 2, 3 and 6 below; see [STAGE-2-step6a2-report.md](STAGE-2-step6a2-report.md). Eight of the `firstMet` lists in this report were corrected there (three names removed, seven ordinary words added); no chapter changed.

## Summary

- **Tags written** for the 15 Malay scenes the plan links to a chapter (the 12 named in 18E plus the three optional chapter 16 anchors), as Sam chose: a sidecar `content/packs/<pack>/targets/ms/course.json` per pack with `chapter`, `plannedChapter` and `firstMet`. Format and rules: [AUTHORING.md](AUTHORING.md#course-chapter-tags-malay). The build validates the files; `tests/unit/course.test.ts` pins them.
- **No scene passes at its planned chapter.** Twelve of the 15 use words the ledger places later than the plan's chapter (1 to 12 each), and all 15 use 18 to 45 band 1 words the ledger does not place at all (no chapter, or no row). So, as Sam chose, each tag is the earliest chapter where every *placed* word is placed (16, 17 or 18), and the unplaced words are listed in `firstMet` ("met first in this scene"). A tag does **not** claim the `firstMet` words are taught by that chapter.
- **L-0592:** Hanashishou holds no ledger IDs anywhere, so there was nothing to repoint (details below). One related finding for Sam (question 2).
- **Starting band:** after chapter 9 no tagged scene is playable at band 1 or 2; after chapter 17, 14 of 15 are. Recommendation below.

## Method

For each scene, at band 1 and band 2, the repo's own `StoryRunner` walked every path (the same walk as `tests/unit/content.test.ts`) and collected every line (narration and other speakers) and every choice the player can see, including the ⚡ stretch choices. Each Malay word was looked up in `malay-ledger.csv` (Retired rows skipped; longest phrase first). Placement is the ledger's lowest explicit `ChN` in the Kata-Kata place column ("moved from", "reviewed in" and "reused" notes ignored; a `Dunia · … (primes ChN)` place counts as ChN; `Jambatan · …` or an empty place is *no chapter*). A regular `di-`, `-nya` or `-kah` form takes its base's row, with Cikgu Sensai's gates 9, 2 and 2. Names (the Cikgu Sensai proper-noun list, the scene characters, Hassan, Jinx, KL Sentral, Pinang, LRT, RM) and single letters are skipped. Minigame prompts and pattern-card lines are included because the player sees them. Full lists, with ledger IDs: [STAGE-2-step6a-words.md](STAGE-2-step6a-words.md).

## Tag table (band 1)

"Placed after plan" lists words the ledger places later than the plan's chapter (word, chapter). "No chapter" counts words that have a ledger row but no chapter (mostly Jambatan); "not in ledger" counts words with no row. Together they are the `firstMet` list. Band 2 is the chapter the same walk gives at band 2.

| Scene | Pack | Plan ch | **Tag** | Band 2 | Placed after plan | No chapter | Not in ledger |
| --- | --- | ---: | ---: | ---: | --- | ---: | ---: |
| `grab_ride_chat` | daily-life | 10 | **17** | 17 | «semak» 11, «perlahankan» 12, «perlu» 13, «jadi» 14, «kata» 14, «perempuan» 15, «ni» 17 | 5 | 39 |
| `new_neighbour` | home-condo | 10 | **17** | 17 | «kepada» 11, «mesej» 11, «semak» 11, «unit» 12, «perlu» 13, «barang» 15, «kan» 17 | 7 | 26 |
| `report_deadline` | office | 11 | **17** | 17 | «perlu» 13, «sesuai» 13, «ikut» 14, «jadi» 14, «kata» 14, «supaya» 14, «masalah» 16, «balas» 17, «kan» 17, «macam tu» 17, «ni» 17, «singgah» 17 | 9 | 36 |
| `guardhouse_parcel` | home-condo | 12 | **17** | 17 | «perlu» 13, «kata» 14, «barang» 15, «kan» 17 | 2 | 16 |
| `ceiling_leak` | home-condo | 12 | **17** | 17 | «arahan» 13, «perlu» 13, «sesuai» 13, «ikut» 14, «jadi» 14, «mula-mula» 14, «sejak» 14, «supaya» 14, «masalahnya» 16, «lapang» 17, «ni» 17 | 5 | 29 |
| `aircon_repair` | home-condo | 12 | **17** | 17 | «beritahu» 13, «perlu» 13, «jadi» 14, «kan» 17, «lah» 17, «setuju» 17 | 1 | 29 |
| `clinic_visit` | health | 13 | **17** | 17 | «jadi» 14, «sejak» 14, «supaya» 14, «walaupun» 14, «masalahnya» 16, «ni» 17, «tu» 17 | 12 | 31 |
| `pharmacy_advice` | health | 13 | **16** | 16 | «jadi» 14, «sejak» 14, «supaya» 14, «masalahnya» 16, «tertinggal» 16 | 4 | 18 |
| `clinic_registration` | health | 13 | **16** | 17 | «jadi» 14, «sambil» 14, «sejak» 14, «masalah» 16 | 2 | 19 |
| `weekend_plans` | social | 14 | **17** | 17 | «balas» 17, «set» 17, «setuju» 17, «tu» 17 | 2 | 19 |
| `lost_wallet` | daily-life | 15 | **16** | 16 | «tertinggal» 16 | 0 | 30 |
| `missed_bus` | daily-life | 16 | **16** | 16 | none | 3 | 28 |
| `wrong_order` | daily-life | 16 | **16** | 16 | none | 6 | 28 |
| `noisy_renovation` | home-condo | 16 | **18** | 18 | «kan» 17, «ni» 17, «setuju» 17, «hidup» 18 | 9 | 24 |
| `team_dinner` | office | 17 | **17** | 17 | none | 4 | 25 |

By construction no placed word is later than its tag. Notes:

- **Chapter 17 is driven by spoken forms in four scenes.** `ni`, `kan` and `tu` in other speakers' lines are the only Ch17 words in `grab_ride_chat`, `new_neighbour`, `guardhouse_parcel` and `clinic_visit`; graded out, those four would tag 15, 15, 15 and 16. I did not touch the lines (the plan says to tag and teach those forms or grade the input, never waive them).
- **`lost_wallet`** is held at 16 by «tertinggal» (L-0619), as the plan's audit predicted; «perlu» (L-1185, Ch13) shows up in six scenes (the Ch10 to Ch12 ones).
- **`noisy_renovation` is 18** only because of «hidup» (L-1308), a Kata-Kata practice-pool row the checker reads as Ch18 (not core). It is an optional anchor.
- Band 2 differs from band 1 in one scene (`clinic_registration`, 16 to 17) and adds 0 to 6 distinct words elsewhere.

## L-0592 → L-0330

- **Nothing in Hanashishou pointed at L-0592.** A search of the whole repo (content, `src`, `scripts`, `tests`, `docs`, build input) finds no ledger ID at all. Hanashishou's data is keyed by the Malay word: the daily-life card is `"pintu masuk"` in `content/packs/daily-life/targets/ms/vocab.json`, and the Kata-Kata importer (`src/bridge/katakata.ts`) matches by word. **No change was made**, and the visible Malay is untouched.
- The pointer lives on the Kata-Kata side. In the ledger copy, L-0592 is Retired and carries `daily-life · band 1` in its Hanashishou column; L-0330 «pintu masuk / pintu keluar» (Ch7, card ms-c07-036) has that column empty. With Retired rows skipped, «pintu masuk» resolves to **L-0330 only** (checked: two rows have it as a variant, one is Retired). **Step 6b should write `daily-life · band 1` onto L-0330 and clear it on L-0592.**
- Same check on the other four Retired rows: only L-1045 «hujung minggu» appears in Hanashishou's Malay vocabulary, and its live twin L-0702 already carries `social · band 1`.

## Hanashishou starting band after Stage 2 (no app change made)

"Playable" below means every word the ledger places is placed at or before the chapter, from the tag table. Every tagged scene still carries 18 to 45 `firstMet` words at band 1, so read it as "no ledger-placed word is ahead of the learner", not "all words are known".

| After | Band 1 | Band 2 |
| --- | --- | --- |
| Chapter 9 (Stage 1) | **0 of 15** | **0 of 15** |
| Chapter 17 (Stage 2) | **14 of 15** (all but `noisy_renovation`, which needs 18) | **14 of 15** (same) |

For reference: after chapter 16, band 1 has 5 playable (`pharmacy_advice`, `clinic_registration`, `lost_wallet`, `missed_bus`, `wrong_order`) and band 2 has 4 (`clinic_registration` needs 17 there). Across **all 75** Malay episodes, untagged and only for scale: 0 are playable after chapter 9, and 69 after chapter 17 at either band; the lowest need is chapter 14 (for example `ask_directions`, `visitor_parking`, `wrong_order`); none has fewer than 18 words outside the ledger's placed set.

**Recommendation.** After Stage 2, suggest **band 1**; leave band 2 to the adaptive rule and the manual setting. Why: (1) the tags cannot tell band 1 from band 2, since the two need the same chapter in 14 of 15 scenes, so the choice is about sentence difficulty, and the charter maps band 1 to roughly A2, which is where Stage 2 ends; (2) a band 1 start adds the fewest unseen words, and every scene still has 18 or more; (3) SPEC section 6 moves the band up on sustained strong play and never shows a demotion. Separately, the tags give no support to the current Kata-Kata rule that suggests **band 2** once Stage 1 is done (no scene is covered at either band after chapter 9, and band 2 would be a higher band for an A1 learner than the one proposed for an A2 learner). I would suggest band 1 there too, or none until the Jambatan words are in. This is Sam's call (question 3); Kata-Kata's `suggestedBand` and Hanashishou's import are unchanged.

## Questions for Sam

1. **The `firstMet` words (18 to 45 per scene).** The tags are honest about them but do not fix them. For each scene, which route: (a) the 0 to 12 words per scene that already have a ledger row (mostly Jambatan) stay as they are; (b) propose ledger rows for the rest, as a Stage 3 backlog like «pesakit» and «restoran»; (c) graded or deferred branches in step 6 proper (the plan's "graded extract"), which would change Malay lines; or (d) accept them as met first in the scene? The lists are in [STAGE-2-step6a-words.md](STAGE-2-step6a-words.md); no ledger row was invented.
2. **«pintu masuk» in the importer.** Kata-Kata exports a learner's word as the card term, «pintu masuk / pintu keluar» (card ms-c07-036, L-0330), and `planImport` matches only the whole word, so that learner's card will not join Hanashishou's «pintu masuk». Should the importer also match slash alternatives (a few lines and a test in `src/bridge/katakata.ts`), or will Kata-Kata export the variants? I changed nothing.
3. **Starting band.** Accept the recommendation (band 1 after Stage 2), and what for Stage 1 (band 1, none, or leave band 2)?
4. **`noisy_renovation` at 18.** Keep 18 (one practice-pool word), or tag 17 and move «hidup» to `firstMet`?
5. **Chapter 17 spoken forms.** Keep `ni`/`kan`/`tu` as chapter 17 drivers (as tagged), or ask step 6 to grade them out of the four scenes above?
6. **Scope.** Only the 15 plan-linked scenes are tagged. The plan's step 6 also says "every Malay scene". Tag the other 60 the same way (the script exists; about the same effort), or leave them untagged?

## Checks and not verified

- `npm run build`, `npm test` and `npm run test:e2e` passed before each commit (results below). The build also confirms every `firstMet` word still appears in its story; I broke a file on purpose to confirm it fails (chapter below plan, a word not in the story, an unknown episode) and restored it.
- Results at the tags commit `bf9fcce`: build passed; 22 test files, 99 tests passed; the e2e offline smoke test passed (all 75 episodes, three learnt languages, in airplane mode). The report commit that follows is docs only (build and unit tests re-run).
- **Hashes for step 6b:** tags commit `bf9fcce`; the final `main` hash is the commit that adds this line, given in the hand-off message. Step 6b should rebuild from that final hash (the content under `content/packs/` is identical at both).
- Not verified: Kamus Dewan (end of project); the ledger's own placements (read as they are); that the audit script's grouping of multi-word ledger phrases matches Kata-Kata's own reading in a few edge cases (for example «kali pertama» counts as one Jambatan unit, not as «kali» Ch3 plus «pertama» Ch3); Kata-Kata step 6b has not run, so nothing downstream is confirmed.
- The audit script is not committed (it reads another repo's ledger). The method above and the lists reproduce it.
