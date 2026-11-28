# Stage 3: aligning the Malay content with Kata-Kata (⚡ rows, «hari bulan», AGENTS.md)

**28 November 2026 · Claude.** Started at `5e82597` (`main`). Ledger: `docs/katakata-malay-ledger.csv`, Sam's copy of Kata-Kata main `3388527` (rows L-0001 to L-2034: 2028 live, 6 retired). Kata-Kata and the ledger sheet were not reached or edited. Delivered as one pull request into `main`, as the brief asked.

## Summary

- **Task 0:** `AGENTS.md` now holds the project rules (Phase 1 marked as history, the two git workflows, a "Malay content" section). `CLAUDE.md` points to it.
- **Task 1:** the audit reads the ledger copy first and treats ⚡ rows ("ChN (extension)") as unplaced, like practice-pool rows. Unit test added. **No chapter rose.** 33 of 75 tags changed: 2 chapters fell (`standup_update` 17 → 15, `azula_speech` 17 → 16) and 31 changed only their `firstMet` lists. Without the fix, the refreshed ledger would have raised 12 tags (list below).
- **Task 2:** 46 «haribulan» in the stories, ladders and minigames became «hari bulan», plus 4 `firstMet` entries rewritten by the audit (50 in all). No alternatives were added, because no code compares a learner's spoken or typed answer with a target (details below).
- **Task 3:** `docs/STAGE-3-alignment-words.csv`: 933 `firstMet` words. Routes: Jambatan 502, ⚡ 357, no row 74, core 0, practice pool 0.
- **Task 4:** 44 casual-form occurrences in the Malay stories (plus 37 in ladders, minigames, vocabulary cards and explainers). **22 band 1 lines in 9 episodes** are flagged under rule 1. **No casual form is in a formal scene.**
- **Checks:** `npm run build`, `npm test` (23 files, 105 tests, 5 of them new), `npm run lang:review` and `npm run test:e2e` (all 75 episodes in the three learnt languages, airplane mode) pass.

## Task 0: AGENTS.md

- `AGENTS.md` (new) holds everything `CLAUDE.md` held: project, naming, git workflow, rules. The Phase 1 brief is kept under "History: Phase 1 (MVP, SPEC.md section 14), done".
- Git workflow: Claude Code sessions commit and push to `main` (Sam, 11 Nov 2026); Codex delivers a pull request into `main`, which Sam merges; both must pass `npm run build` and `npm test`, and run `npm run test:e2e` for changes to the scene player, navigation or content. **One line is mine, for you to keep or strike:** "a brief from Sam in the conversation can say otherwise for that task; follow it." I added it because this task (a Claude session asked for a pull request) is exactly that case.
- "Malay content" section: the eight rules from the brief, with the Malaysian forms written out next to the Indonesian ones («kosong»/«sifar», «Mac», «Jun», «Julai», «Ogos», «Disember», «peratus»), and a pointer to `docs/AUTHORING.md`.
- `CLAUDE.md` now reads only: "Read and follow AGENTS.md. It holds the rules for every AI builder on this repository, so that ChatGPT and Claude work to the same instructions."
- `DEPLOY.md` said "All work is pushed straight to `main` (see CLAUDE.md)". It now says "Work reaches `main` by a push or a merged pull request (see AGENTS.md)".
- **Spotted while writing the rules (not changed):** «saudari» appears once, in a formal closing choice of `office/report_deadline` (`report_deadline.ink:104`, "…budi baik saudari. #tone: formal #lvl: 2"). Under the new rule it would become «Cik» or «Puan». No Indonesian forms, faith-specific greetings or split «tanda tangan» / «kaki tangan» were found in the Malay content.

## Task 1: the audit reads the ⚡ rows

**Code.** The ledger rules moved out of `scripts/malay-audit.ts` into `scripts/malay-ledger.ts` (no side effects, so a unit test can load it). The audit imports them.

- **Default ledger path:** `docs/katakata-malay-ledger.csv` first, then `$KATAKATA_LEDGER`, then the two sibling-folder paths. `--ledger` still overrides.
- **⚡ rows:** `placeChapter("Ch4 (extension)")` now returns `null` (it used to return 4: the old code dropped the bracket and kept "Ch4"). A row whose place has a "ChN (extension)" part is unplaced under both `--rule new` and `--rule old` (the old rule predates ⚡ rows). If a ⚡ part ever sits beside a core place ("Ch13 (extension); Ch15"), the core chapter still counts. No such row exists today: all 374 ⚡ rows are exactly "ChN (extension)".
- **Retired rows:** still ignored.
- **New option:** `--status-out <file.csv>` writes the task 3 table.
- **Unit test:** `tests/unit/malay-ledger.test.ts` (5 tests): core places, primes and the moved/reviewed/reused notes; ⚡ places never give a chapter; ⚡ rows unplaced like practice-pool rows (under both rules); the route names; reading the CSV by header name with quoted cells.

**Run.** `npm run content`, then `npm run audit:malay -- --write` (with the task 2 lines already changed). A second run reports 0 differences. Chapter spread: 14: 11, 15: 3, 16: 12, 17: 49 (was 14: 11, 15: 2, 16: 11, 17: 51).

### course.json changes (33 of 75)

| Episode (pack) | Chapter | `firstMet` added | `firstMet` removed |
| --- | --- | --- | --- |
| `grab_pickup` (daily-life) | 17 → 17 | «tak ada hal» | «baharu», «hal» |
| `grab_ride_chat` (daily-life) | 17 → 17 | «nasib baik», «pusat beli-belah» | «beli-belah», «nasib», «pusat» |
| `ask_directions` (daily-life) | 14 → 14 | «perhentian bas» | «perhentian» |
| `food_allergy` (daily-life) | 16 → 16 | «kacang tanah» | «baharu», «tanah» |
| `return_item` (daily-life) | 17 → 17 | «pusat beli-belah» | «beli-belah», «pusat» |
| `card_blocked` (daily-life) | 16 → 16 | «pasar raya» | «baharu», «raya» |
| `phone_plan` (daily-life) | 14 → 14 | «hari bulan», «pembesar suara», «pusat beli-belah» | «baharu», «beli-belah», «haribulan», «pembesar», «pusat», «suara» |
| `missed_bus` (daily-life) | 16 → 16 |  | «baharu» |
| `airport_checkin` (daily-life) | 15 → 15 |  | «baharu» |
| `dentist_booking` (health) | 17 → 17 | «hari bulan» | «baharu», «haribulan» |
| `moving_out` (home-condo) | 17 → 17 |  | «baharu» |
| `aircon_repair` (home-condo) | 17 → 17 | «penghawa dingin», «putus asa» | «asa», «baharu», «dingin», «penghawa», «putus» |
| `blocked_car` (home-condo) | 16 → 16 | «nasib baik» | «nasib» |
| `barking_dog` (home-condo) | 17 → 17 |  | «baharu» |
| `wifi_down` (home-condo) | 17 → 17 | «khidmat pelanggan» | «khidmat», «pelanggan» |
| `report_deadline` (office) | 17 → 17 | «berbesar hati» | «berbesar», «hati» |
| `new_joiner` (office) | 17 → 17 | «lembaga pengarah» | «baharu», «lembaga», «pengarah» |
| `feedback_junior` (office) | 14 → 14 |  | «baharu» |
| `annual_leave` (office) | 16 → 16 | «hari bulan», «putus asa» | «asa», «haribulan», «putus» |
| `meeting_disagree` (office) | 17 → 17 |  | «baharu» |
| `standup_update` (office) | **17 → 15** | «lembaga pengarah», «maklum balas» | «lembaga», «maklum», «pengarah» |
| `azula_town_hall` (office) | 14 → 14 |  | «baharu» |
| `borrowed_money` (social) | 17 → 17 |  | «baharu» |
| `azula_speech` (social) | **17 → 16** | «maklum balas» | «maklum» |
| `family_dinner` (social) | 17 → 17 | «masuk akal», «pemetik api», «pencuci mulut» | «akal», «pemetik», «pencuci» |
| `miku_market` (social) | 17 → 17 | «bawang perai», «daun bawang» | «daun», «perai» |
| `jinx_board_game` (social) | 14 → 14 | «bertih jagung» | «bertih», «jagung» |
| `jinx_bike_shop` (social) | 17 → 17 | «baik pulih» | «pulih» |
| `jinx_demo_day` (social) | 17 → 17 | «pemutar skru» | «pemutar», «skru» |
| `jinx_late_parts` (social) | 17 → 17 | «hari bulan» | «haribulan» |
| `azula_interview` (social) | 14 → 14 | «kenaikan pangkat», «penemu duga», «temu duga» | «duga», «kenaikan», «pangkat», «penemu», «temu» |
| `trio_movie_night` (social) | 14 → 14 | «bertih jagung» | «bertih», «jagung» |
| `how_to_play` (tutorial) | 14 → 14 | «kosa kata» | «kosa» |

**Why each kind of change happened.** None of them comes from a ⚡ row setting a chapter.

1. **Multi-word rows in the refreshed ledger (24 episodes).** The audit matches the longest ledger phrase first, so a new chunk row replaces its parts in `firstMet`: «pusat beli-belah», «nasib baik», «perhentian bas», «kacang tanah», «pasar raya», «pembesar suara», «penghawa dingin», «putus asa», «khidmat pelanggan», «berbesar hati», «lembaga pengarah», «maklum balas», «masuk akal», «pemetik api», «pencuci mulut», «bawang perai», «daun bawang», «bertih jagung», «baik pulih», «pemutar skru», «kenaikan pangkat», «penemu duga», «temu duga», «kosa kata» (Jambatan rows), and «tak ada hal» (a ⚡ Ch17 row, L-1816).
2. **«baharu» (17 episodes).** L-0195 is now «baru / baharu» (Ch4; Ch6), the spelling alias you approved on 14 Nov, so «baharu» is placed and leaves every list. It never sets a tag: chapter 4 is below every episode's chapter.
3. **«hari bulan» (4 episodes, task 2).** `phone_plan`, `dentist_booking`, `annual_leave`, `jinx_late_parts`: «haribulan» out, «hari bulan» (L-1410, Jambatan · Daily life) in.
4. **The two chapters that fell.** `standup_update` (17 → 15, now held by «seperti», Ch15) and `azula_speech` (17 → 16, now held by «masalah», Ch16). Both were held at 17 by «balas» (L-1302, Ch17). In both stories «balas» only appears inside «maklum balas», which now has its own Jambatan row (L-1818), so the standalone «balas» row no longer matches. This is the longest-match rule working as designed; if you would rather «maklum balas» still counted «balas» as taught in Ch17, that needs a rule change (a question for you, below).

**What the ⚡ fix prevented.** With the old parser and the refreshed ledger, 12 tags would have risen, each driven by a ⚡ word read as core: `lost_wallet` 16 → 17 («punya»), `phone_plan` 14 → 17 («tau»), `airport_checkin` 15 → 16 («tertulis»), `pharmacy_advice` 16 → 17 («mengantuk», «ngantuk»), `physio_session` 14 → 16, `feedback_junior` 14 → 16 (both «teruk»), `annual_leave` 16 → 17 («seronok-seronok»), `azula_town_hall` 14 → 16 («gigit»), `miku_sore_throat` 14 → 15 («apa-apa»), `azula_interview` 14 → 17 («merepek»), `trio_movie_night` 14 → 17 («sebelah-sebelah»), `how_to_play` 14 → 15 («sesuatu»). Hundreds of ⚡ words would also have dropped out of `firstMet`.

**Docs.** `docs/AUTHORING.md` ("Course chapter tags (Malay)"): ⚡ rows are unplaced like practice-pool rows; `firstMet` words are pre-taught in Kata-Kata through either a Jambatan card (ledger place "Jambatan · …") or a ⚡ card (place "ChN (extension)"); the default ledger path and the new `--status-out` option; the step 6a-2 reproduction claim is now tied to the step 6a-2 ledger.

## Task 2: «haribulan» → «hari bulan»

Every «haribulan» was already number first («1 haribulan», «20 haribulan»), so only the spelling changed. Meaning, speaker, tags and band gates are untouched.

| File | Changed |
| --- | ---: |
| `daily-life/targets/ms/story/phone_plan.ink` (one `#note` value included) | 6 |
| `health/targets/ms/story/dentist_booking.ink` (one `#note` value included) | 7 |
| `office/targets/ms/story/annual_leave.ink` (one `#note` value included) | 15 |
| `social/targets/ms/story/jinx_late_parts.ink` (one `#note` value included) | 6 |
| `office/targets/ms/ladders.json` (`ask_leave`, `propose_cover`) | 8 |
| `social/targets/ms/ladders.json` (`pin_down_date`) | 2 |
| `office/targets/ms/minigames.json` (two Phrase Fit chunks) | 2 |
| **Stories, ladders, minigames** | **46** |
| `course.json` `firstMet` (daily-life, health, office, social), via the audit | 4 |
| **All** | **50** |

- **Alternatives: none accepted, because nothing compares a free answer.** The app has no speech recognition and no typed-answer field in play. The minigames are tap-the-tile games whose tiles come from the content itself: Sentence Builder splits the target at spaces (so «hari» and «bulan» become two tiles, checked by tile text, so the two «bulan» tiles in "18 hari bulan bulan depan" are interchangeable), and Phrase Fit uses whole chunks. Ladders show the model sentence for the chosen band. The `#note` values change with their lines, so the notepad and the recall checks still match.
- **Language files:** no English or Japanese key quotes «haribulan», so none changed. `npm run lang:review` regenerated `docs/translation-review.md` (the date line and the three ladder rows that quote the Malay).
- **Left as written:** «17hb» (the abbreviation, in `jinx_late_parts`' `brief_jinx` choices and ladder). For the native reviewer: "dari 14 hingga 18 hari bulan bulan depan" (`annual_leave`) is correct but «bulan bulan» may read better with a comma ("18 hari bulan, bulan depan"); I did not add one.
- **On devices:** a line a learner already starred keeps its old spelling in their Phrasebook (saved phrases store the text). Nothing breaks.
- **Source:** the DBP ruling is the one quoted in ledger row L-1410's notes (DBP Khidmat Nasihat, 5 Jan 2015, citing Kamus Dewan Edisi Keempat). I did not check it against DBP myself [UNVERIFIED].

## Task 3: word status table

`docs/STAGE-3-alignment-words.csv`, one row per `firstMet` word across all 75 Malay episodes (933 words). Columns: word, episodes (pack/episode, `; `-separated), band, ledger ID, Kata-Kata place, card ID, route. It is re-runnable: `npm run audit:malay -- --status-out docs/STAGE-3-alignment-words.csv`.

- **Routes:** Jambatan 502; ⚡ 357 (Ch1: 1, Ch2: 9, Ch3: 21, Ch4: 18, Ch5: 33, Ch6: 20, Ch7: 32, Ch8: 17, Ch9: 20, Ch10: 18, Ch11: 23, Ch12: 25, Ch13: 32, Ch14: 33, Ch15: 14, Ch16: 22, Ch17: 19); no row 74; core ChN 0; practice pool 0.
- **Band:** every row is band 1, because `firstMet` is by definition the band 1 list. Where a row is both a practice-pool row and a Jambatan card, the route says Jambatan (the pre-teaching route).
- **Every `firstMet` word with a ledger row now has a Jambatan or ⚡ card.** The step 6a-3 group (a) (rows with no card) is empty for `firstMet` words.

### The "no row" words (74; for you to decide)

Number of episodes in brackets.

| Group | Words |
| --- | --- |
| Fillers, interjections and sounds (32) | aduh (2), ah (8), aiyo (3), amboi (1), bip (1), eee (1), eh (11), emm (1), er (1), erm (4), err (10), ha (3), haa (1), hah (3), haha (8), hahaha (1), hai (35), hehe (1), helo (17), hm (3), hmm (34), hoi (1), ish (2), la (3), mm (1), nah (5), ooh (2), tik-tik (1), yay (1), yeay (2), yelah (2), yesss (1) |
| English words, loans and initialisms (30) | atm (1), bbq (1), boss (2), bro (1), bubble (1), bye (2), call (1), chute (1), cool (1), date (1), e-hailing (1), encore (1), fine (1), game (1), gb (1), hr (1), ic (3), it (4), medium (1), medium-rare (1), mini (1), okey (65), okeylah (2), order (1), outstation (1), sori (2), steamboat (1), stop (7), tea (1), well-done (1) |
| Minigame-instruction words (you excluded these in step 6a-3) (7) | bina (50), demi (46), frasa (9), perkataan (58), permintaan (3), susun (22), urutan (18) |
| Reduplicated or stretched forms of words that have rows (4) | kesan-kesan (1), lagu-lagu (1), satu-satu (1), jadiii (1) |
| Abbreviation (from «17hb») (1) | hb (1) |

Most of these were excluded on purpose in step 6a-3 (fillers, English insertions, instruction words). The ones that may want a row or an alias: «amboi», «yelah», «okeylah», «sori», «e-hailing», «steamboat», «outstation», and the reduplications «kesan-kesan» (L-0674 «kesan» is ⚡ Ch16), «lagu-lagu», «satu-satu».

## Task 4: casual forms and «takkan» (report only; no text changed)

Scope: the Malay episodes (`content/packs/*/targets/ms/`: stories, ladders, minigames, vocabulary cards, explainers). «mak cik» (auntie: `ask_directions`, its ladders, cards and character list) is a standard compound, not the «mak» / «emak» pair, so it is left out. "Bands shown" comes from walking every choice path at bands 1 to 4 with the app's `StoryRunner`. "Standard form in episode" checks the whole Malay story of that episode.

**Rule 1 flags (a band 1 line with a casual form whose standard form appears nowhere in that episode): 22 lines in 9 episodes.**

| Episode | Casual form (lines) | Standard form missing | Note |
| --- | --- | --- | --- |
| `grab_pickup` | «kesian» (1, Pemandu) | «kasihan» | |
| `grab_ride_chat` | «makin» (2, narration) | «semakin» | the narrator, not a character, uses the spoken form |
| `phone_plan` | «tau» (1, Kedai Telefon) | «tahu» | sentence-final "…, tau!" |
| `missed_bus` | «bisnes» (1, narration: «majalah bisnes») | «perniagaan» | «bisnes» has a Jambatan card; text left as it is, as you asked |
| `meeting_disagree` | «komplen» (1, a `#predict` option: "Diam, kemudian komplen nanti.") | «aduan» | a team meeting; the option is the learner's guess, not speech |
| `pantry_banter` | «je» (8: learner choices at levels 1-2, Daniel) | «sahaja» | «saja» does appear |
| `weekend_plans` | «tau» (1, Aisyah) | «tahu» | sentence-final "…, tau." |
| `wedding_invite` | «mak» (3: Aisyah, learner choices at levels 1-2) | «emak» | |
| `mamak_lepak` | «je» (4: a learner choice, Wei Jie, Arif) | «sahaja» | «saja» does appear (Wei Jie: «"Biasa je" saja?») |

**Rule 2 flags (a casual form in a formal scene: a letter, an announcement, a manager's formal email): none.** The Malay stories with written or announced texts (`airport_checkin`, `blood_test`, `blocked_car`, `extra_task`, `standup_update`, `azula_town_hall`, `azula_coffee`, `sick_day`, `annual_leave`) contain none of the eleven casual forms, apart from `blocked_car`'s «takkan», which is the learner's spoken apology to a neighbour, not a written text.

**Not flagged, on purpose:**

- **«motor» in `jinx_late_parts` (7 story lines, 5 ladder rows, 3 card lines)** means the drones' electric motors ("Two hundred tiny motors for her drones"), not a motorcycle, so the «motor» / «motosikal» pair does not apply. A literal rule-1 check would have flagged 5 band 1 lines.
- **«takkan»** (no Kata-Kata row, your choice): 4 story lines, all bands 2-4 (`blocked_car` level 3, next to «tidak akan» at level 4; `wedding_invite` levels 3-4; `mamak_lepak` level 4, where «Takkan saya nak lepaskan peluang!» is the rhetorical "no way would I…" sense). None is band 1. Texts left as they are.
- **Pairs done well, for reference:** `grab_pickup` («kejap» with «sekejap»), `pharmacy_advice` («ngantuk» with «mengantuk» and an explainer), `ceiling_leak` (the learner's band 4 «semakin teruk», echoed by Aini's «makin teruk»), `blocked_car` («takkan» / «tidak akan»).
- **Outside the Malay episodes:** «makin» appears in three Malay UI strings (`content/lang/ms/ui.json`: `lc.intro`, `lc.tooHard`, `lc.tooHard.last`) and once in each of two Malay explainers for the English and Japanese packs (`daily-life/lang/ms.json`, `daily-life/targets/ja/lang/ms.json`); «je», «motor» and «takkan» appear in a few Malay support-language explainers for the English and Japanese packs. These are interface and support text, not scenes; listed only so you know.

### Every occurrence in the Malay stories (44)

| # | File : line | Word | Speaker | Bands shown (choice level) | Scene | Standard form in episode | Flag |
| ---: | --- | --- | --- | --- | --- | --- | --- |
| 1 | `daily-life/targets/ms/story/grab_pickup.ink:23` | «kejap» | Pemandu | 1,2,3 | casual (Grab driver) | «sekejap»: yes |  |
| 2 | `daily-life/targets/ms/story/grab_pickup.ink:26` | «kejap» | Pemandu | 3,4 | casual (Grab driver) | «sekejap»: yes |  |
| 3 | `daily-life/targets/ms/story/grab_pickup.ink:29` | «kejap» | Pemandu | 4 | casual (Grab driver) | «sekejap»: yes |  |
| 4 | `daily-life/targets/ms/story/grab_pickup.ink:94` | «kesian» | Pemandu | 1,2,3,4 | casual (Grab driver) | «kasihan»: no | rule 1 |
| 5 | `daily-life/targets/ms/story/grab_ride_chat.ink:30` | «makin» | narration | 1,2,3,4 | casual (small talk in the car) | «semakin»: no | rule 1 |
| 6 | `daily-life/targets/ms/story/grab_ride_chat.ink:55` | «makin» | narration | 1,2,3,4 | casual (small talk in the car) | «semakin»: no | rule 1 |
| 7 | `daily-life/targets/ms/story/phone_plan.ink:21` | «tau» | Kedai Telefon | 1,2,3,4 | casual (phone-shop sales talk) | «tahu»: no | rule 1 |
| 8 | `daily-life/targets/ms/story/missed_bus.ink:46` | «bisnes» | narration | 1,2,3,4 | casual setting (bus station) | «perniagaan»: no | rule 1 |
| 9 | `health/targets/ms/story/pharmacy_advice.ink:7` | «ngantuk» | narration | 1,2,3,4 | spoken service (pharmacy counter) | «mengantuk»: yes |  |
| 10 | `health/targets/ms/story/pharmacy_advice.ink:25` | «ngantuk» | narration | 1,2,3,4 | spoken service (pharmacy counter) | «mengantuk»: yes |  |
| 11 | `health/targets/ms/story/pharmacy_advice.ink:30` | «ngantuk» | You (choice) | 1 (#lvl 1) | spoken service (pharmacy counter) | «mengantuk»: yes |  |
| 12 | `health/targets/ms/story/pharmacy_advice.ink:32` | «ngantuk» | You (choice) | 1,2 (#lvl 2) | spoken service (pharmacy counter) | «mengantuk»: yes |  |
| 13 | `health/targets/ms/story/pharmacy_advice.ink:55` | «ngantuk» | narration | 1,2,3,4 | spoken service (pharmacy counter) | «mengantuk»: yes |  |
| 14 | `home-condo/targets/ms/story/ceiling_leak.ink:26` | «makin» | Aini | 4 | spoken service (call to the management office) | «semakin»: yes |  |
| 15 | `home-condo/targets/ms/story/blocked_car.ink:34` | «takkan» | You (choice) | 2,3,4 (#lvl 3) | casual (angry neighbour) | «tidak akan»: yes |  |
| 16 | `office/targets/ms/story/meeting_disagree.ink:9` | «komplen» | You (choice) | 1,2,3,4 | spoken workplace (team meeting) | «aduan»: no | rule 1 |
| 17 | `office/targets/ms/story/pantry_banter.ink:11` | «je» | You (choice) | 1,2,3 (#lvl 2) | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 18 | `office/targets/ms/story/pantry_banter.ink:14` | «je» | You (choice) | 1,2,3,4 (#lvl 1) | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 19 | `office/targets/ms/story/pantry_banter.ink:23` | «je» | Daniel | 1,2,3,4 | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 20 | `office/targets/ms/story/pantry_banter.ink:30` | «je» | Daniel | 1,2,3,4 | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 21 | `office/targets/ms/story/pantry_banter.ink:34` | «je» | Daniel | 1,2,3,4 | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 22 | `office/targets/ms/story/pantry_banter.ink:36` | «je» | You (choice) | 1 (#lvl 1) | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 23 | `office/targets/ms/story/pantry_banter.ink:38` | «je» | You (choice) | 1,2 (#lvl 2) | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 24 | `office/targets/ms/story/pantry_banter.ink:62` | «je» | Daniel | 1,2,3,4 | casual (pantry teasing) | «sahaja»: no («saja» yes) | rule 1 |
| 25 | `social/targets/ms/story/weekend_plans.ink:29` | «tau» | Aisyah | 1,2,3,4 | casual (friends) | «tahu»: no | rule 1 |
| 26 | `social/targets/ms/story/wedding_invite.ink:11` | «takkan» | You (choice) | 3,4 (#lvl 3) | casual (a friend's invitation) | «tidak akan»: no |  |
| 27 | `social/targets/ms/story/wedding_invite.ink:12` | «takkan» | You (choice) | 4 (#lvl 4) | casual (a friend's invitation) | «tidak akan»: no |  |
| 28 | `social/targets/ms/story/wedding_invite.ink:22` | «mak» | Aisyah | 1,2,3,4 | casual (a friend's invitation) | «emak»: no | rule 1 |
| 29 | `social/targets/ms/story/wedding_invite.ink:30` | «mak» | You (choice) | 1 (#lvl 1) | casual (a friend's invitation) | «emak»: no | rule 1 |
| 30 | `social/targets/ms/story/wedding_invite.ink:32` | «mak» | You (choice) | 1,2 (#lvl 2) | casual (a friend's invitation) | «emak»: no | rule 1 |
| 31 | `social/targets/ms/story/wedding_invite.ink:34` | «mak» | You (choice) | 2,3,4 (#lvl 3) | casual (a friend's invitation) | «emak»: no |  |
| 32 | `social/targets/ms/story/wedding_invite.ink:36` | «mak» | You (choice) | 3,4 (#lvl 4) | casual (a friend's invitation) | «emak»: no |  |
| 33 | `social/targets/ms/story/mamak_lepak.ink:15` | «takkan» | You (choice) | 4 (#lvl 4) | casual (friends at the mamak) | «tidak akan»: no |  |
| 34 | `social/targets/ms/story/mamak_lepak.ink:31` | «je» | You (choice) | 1,2,3,4 (#lvl 1) | casual (friends at the mamak) | «sahaja»: no («saja» yes) | rule 1 |
| 35 | `social/targets/ms/story/mamak_lepak.ink:32` | «je» | Wei Jie | 1,2,3,4 | casual (friends at the mamak) | «sahaja»: no («saja» yes) | rule 1 |
| 36 | `social/targets/ms/story/mamak_lepak.ink:36` | «je» | Arif | 1,2,3,4 | casual (friends at the mamak) | «sahaja»: no («saja» yes) | rule 1 |
| 37 | `social/targets/ms/story/mamak_lepak.ink:72` | «je» | Arif | 1,2,3,4 | casual (friends at the mamak) | «sahaja»: no («saja» yes) | rule 1 |
| 38 | `social/targets/ms/story/jinx_late_parts.ink:8` | «motor» | narration | 1,2,3,4 | spoken business call (supplier) | «motosikal»: no | no: not the motosikal sense |
| 39 | `social/targets/ms/story/jinx_late_parts.ink:35` | «motor» | You (choice) | 1,2 (#lvl 2) | spoken business call (supplier) | «motosikal»: no | no: not the motosikal sense |
| 40 | `social/targets/ms/story/jinx_late_parts.ink:37` | «motor» | You (choice) | 2,3,4 (#lvl 3) | spoken business call (supplier) | «motosikal»: no |  |
| 41 | `social/targets/ms/story/jinx_late_parts.ink:53` | «motor» | narration | 1,2,3,4 | spoken business call (supplier) | «motosikal»: no | no: not the motosikal sense |
| 42 | `social/targets/ms/story/jinx_late_parts.ink:65` | «motor» | You (choice) | 1,2 (#lvl 1) | spoken business call (supplier) | «motosikal»: no | no: not the motosikal sense |
| 43 | `social/targets/ms/story/jinx_late_parts.ink:66` | «motor» | You (choice) | 1,2,3 (#lvl 2) | spoken business call (supplier) | «motosikal»: no | no: not the motosikal sense |
| 44 | `social/targets/ms/story/jinx_late_parts.ink:67` | «motor» | You (choice) | 3,4 (#lvl 3) | spoken business call (supplier) | «motosikal»: no |  |

### Occurrences in ladders, minigames, vocabulary cards and explainers (37)

| File : line | Word | What it is |
| --- | --- | --- |
| `health/targets/ms/ladders.json:310` | «ngantuk» | "text": "Maaf, saya bawa kereta untuk kerja. Ada ubat yang tak buat ngantuk?", |
| `health/targets/ms/ladders.json:317` | «ngantuk» | "text": "Sebenarnya, saya bawa kereta untuk kerja. Ada ubat yang tak buat saya ngantuk?", |
| `health/targets/ms/vocab.json:622` | «ngantuk» | "ngantuk", |
| `health/targets/ms/vocab.json:860` | «ngantuk» | "ngantuk" |
| `home-condo/targets/ms/ladders.json:681` | «takkan» | "text": "Encik memang betul, dan saya minta maaf kerana buat encik lewat. Ia takkan berulang. Saya alihkan sek |
| `office/targets/ms/ladders.json:1336` | «je» | "text": "Mana ada, biasa je! Tapi terima kasih.", |
| `office/targets/ms/ladders.json:1363` | «je» | "text": "Tak ada date! Kerja je. Awak pula? Hujung minggu okey?", |
| `office/targets/ms/ladders.json:1370` | «je» | "text": "Haha, mana ada date, mesyuarat dengan Encik Lim je! Awak pula? Hujung minggu best?", |
| `office/targets/ms/minigames.json:327` | «je» | "target": "Jangan ambil hati, saya gurau je.", |
| `office/targets/ms/lang/en.json:248` | «je» | "explain.banter": "Usik-mengusik (light teasing) is how Malaysian colleagues show they're comfortable with you |
| `office/targets/ms/lang/en.json:250` | «je» | "explain.joking": "\"Gurau je\" means \"just joking\", and \"Jangan ambil hati\" means \"don't take it to hear |
| `office/targets/ms/lang/en.json:252` | «je» | "game.banter_back.hint": "Start from the end: ...gurau je." |
| `office/targets/ms/lang/ja.json:248` | «je» | "explain.banter": "Usik-mengusik（軽いからかい）は、マレーシアの同僚が打ち解けていることを示すやり方です。ダニエルさんは日常のマレー語を話しています：「ni」（ini）、「ke」（疑問の印 |
| `office/targets/ms/lang/ja.json:250` | «je» | "explain.joking": "「Gurau je」は「冗談だよ」、「Jangan ambil hati」は「気にしないで（心に取らないで）」という意味です。笑って、気にしていないことを示し、できればからかい返しま |
| `office/targets/ms/lang/ja.json:252` | «je» | "game.banter_back.hint": "最後から：…gurau je。" |
| `social/targets/ms/ladders.json:1527` | «takkan» | "text": "Saya takkan lepaskan peluang ini! Cuma, saya ada latihan sampai pukul 5, jadi saya boleh hadir makan  |
| `social/targets/ms/ladders.json:1536` | «takkan» | "text": "Saya takkan lepaskan peluang ini! Malangnya, saya terikat dengan latihan sehingga pukul 5, jadi terpa |
| `social/targets/ms/ladders.json:1547` | «mak» | "text": "Maaf, saya tak boleh. Tapi saya datang makan malam, dan saya jumpa mak awak!", |
| `social/targets/ms/ladders.json:1554` | «mak» | "text": "Saya betul-betul minta maaf, saya tak boleh. Tapi saya ada untuk makan malam, dan saya nak sangat jum |
| `social/targets/ms/ladders.json:1562` | «mak» | "text": "Saya pun harap boleh, sungguh. Tapi saya terus datang ke makan malam, dan saya pasti tegur mak awak." |
| `social/targets/ms/ladders.json:1571` | «mak» | "text": "Saya benar-benar berharap boleh, tetapi ini urusan kerja yang tidak dapat dielakkan. Saya akan terus  |
| `social/targets/ms/ladders.json:1758` | «motor» | "text": "Boleh encik bagi satu hari? Kami perlu motor itu untuk demo.", |
| `social/targets/ms/ladders.json:1765` | «motor» | "text": "Boleh encik beri tarikh yang tepat? Kami perlukan motor itu sebelum demo pada 20 hari bulan.", |
| `social/targets/ms/ladders.json:1786` | «motor» | "text": "Motor sampai hari Selasa, 17hb. Sebelum tengah hari.", |
| `social/targets/ms/ladders.json:1793` | «motor» | "text": "Berita baik: motor sampai hari Selasa 17hb, sebelum tengah hari. Dia akan hantar nombor penjejakan.", |
| `social/targets/ms/ladders.json:1801` | «motor» | "text": "Versi pendek: barang dari kilang lambat, tapi motor akan tiba hari Selasa 17hb, sebelum tengah hari.  |
| `social/targets/ms/ladders.json:1943` | «takkan» | "text": "Takkan saya nak lepaskan peluang! Selepas penat dikejar kamu berdua satu padang, saya memang perlukan |
| `social/targets/ms/vocab.json:1577` | «takkan» | "takkan lepaskan peluang ini" |
| `social/targets/ms/vocab.json:1580` | «takkan» | "3": "Saya takkan lepaskan peluang ini!", |
| `social/targets/ms/vocab.json:1584` | «takkan» | "sentence": "Saya takkan lepaskan ___ ini!", |
| `social/targets/ms/vocab.json:1693` | «motor» | "sentence": "Tolong call ___ tentang motor itu.", |
| `social/targets/ms/vocab.json:1732` | «motor» | "3": "Ringkasnya, motor sampai Selasa.", |
| `social/targets/ms/vocab.json:1736` | «motor» | "sentence": "___, motor itu sampai hari Selasa.", |
| `social/targets/ms/lang/en.json:287` | «takkan» | "vocab.lepaskan peluang.meaning": "To miss a chance (takkan lepaskan peluang = wouldn't miss it).", |
| `social/targets/ms/lang/en.json:348` | «je» | "explain.lepak": "Close friends speak relaxed Malay: \"aku\" and \"kau\" (I and you), \"tak\" (tidak), \"je\"  |
| `social/targets/ms/lang/ja.json:287` | «takkan» | "vocab.lepaskan peluang.meaning": "チャンスを逃す（takkan lepaskan peluang＝絶対に逃さない）。", |
| `social/targets/ms/lang/ja.json:348` | «je» | "explain.lepak": "親しい友だちどうしは、くだけたマレー語を話します：「aku」と「kau」（おれ・おまえ）、「tak」（tidak）、「je」（saja）、「ni」（ini）。「Jom lepak?」は |

## Checks

- `npm run build`: passes (content compiles; 75 episodes in each of en, ja, ms).
- `npm test`: passes: 23 test files, 105 tests (5 new in `tests/unit/malay-ledger.test.ts`), including the content test that plays every scene along every path at every band.
- `npm run lang:review`: passes; `docs/translation-review.md` regenerated.
- `npm run test:e2e`: passes. Chromium was available in this environment; every episode was played offline to the Evaluator in the three learnt languages, plus the backup, silent-audio, browse/phrasebook and reset checks.
- `npm run audit:malay`: 0 differences after `--write`.
- **English content and English episodes are unchanged:** nothing under `content/` changed outside `content/packs/*/targets/ms/`.

### Files changed (`git diff --stat`)

```
 AGENTS.md                                          |  50 ++
 CLAUDE.md                                          |  32 +-
 DEPLOY.md                                          |   2 +-
 content/packs/daily-life/targets/ms/course.json    |  30 +-
 .../daily-life/targets/ms/story/phone_plan.ink     |  10 +-
 content/packs/health/targets/ms/course.json        |   3 +-
 .../health/targets/ms/story/dentist_booking.ink    |  12 +-
 content/packs/home-condo/targets/ms/course.json    |  14 +-
 content/packs/office/targets/ms/course.json        |  22 +-
 content/packs/office/targets/ms/ladders.json       |  16 +-
 content/packs/office/targets/ms/minigames.json     |   4 +-
 .../packs/office/targets/ms/story/annual_leave.ink |  26 +-
 content/packs/social/targets/ms/course.json        |  36 +-
 content/packs/social/targets/ms/ladders.json       |   4 +-
 .../social/targets/ms/story/jinx_late_parts.ink    |  10 +-
 content/packs/tutorial/targets/ms/course.json      |   2 +-
 docs/AUTHORING.md                                  |  10 +-
 docs/STAGE-3-alignment-report.md                   | 303 +++++++
 docs/STAGE-3-alignment-words.csv                   | 934 +++++++++++++++++++++
 docs/translation-review.md                         |   8 +-
 scripts/malay-audit.ts                             |  91 +-
 scripts/malay-ledger.ts                            |  94 +++
 tests/unit/malay-ledger.test.ts                    |  58 ++
 23 files changed, 1569 insertions(+), 202 deletions(-)
```

Outside `content/packs/*/targets/ms/`, `scripts/`, `docs/`, `AGENTS.md` and `CLAUDE.md`:

- `DEPLOY.md`: one sentence pointed to `CLAUDE.md` for the git workflow; it now points to `AGENTS.md` and mentions merged pull requests.
- `tests/unit/malay-ledger.test.ts`: the unit test task 1 asked for (the repo's tests live in `tests/unit/`).

## Questions for you

1. **«maklum balas» and «balas».** Should a chunk row stop its parts from counting? Today it does (longest match), which moved `standup_update` 17 → 15 and `azula_speech` 17 → 16. If «maklum balas» should still imply «balas» (Ch17), both go back to 17.
2. **The 74 "no row" words** (list above): which, if any, get a Kata-Kata row or an alias?
3. **The 22 rule 1 lines:** keep as they are (casual speech is intentional), or add the standard form somewhere in those 9 episodes (an explainer, or a line at bands 3-4)? Two are narration (`grab_ride_chat` «makin», `missed_bus` «bisnes»), which you may want to treat differently from characters' speech.
4. **«saudari»** in `report_deadline.ink:104` (formal closing, level 2): change to «Cik» or «Puan» under the new address rule?
5. **AGENTS.md:** keep or strike my line "a brief from Sam in the conversation can say otherwise for that task".

## Not done or not verified

- Kata-Kata and the ledger sheet were not reachable (as expected); everything used the ledger copy.
- The DBP ruling on «hari bulan» is taken from ledger row L-1410's notes, not checked against DBP by me [UNVERIFIED].
- No «haribulan» alternatives were added: there is no matching code that could take them.
- All Malay and Japanese text still needs native-speaker review before public release.
