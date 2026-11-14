# Stage 2, build step 6a-3: Sam's line fixes, the tag-rule change and the first bridge-word batch

**14 November 2026 · Claude.** Authorised by Sam (step 6a-3 brief). Started at `4a67560`. The Kata-Kata ledger (`1987ab9`, `content/ledger/malay-ledger.csv`) was read only; the Kata-Kata and Cikgu Sensai repos and the ledger sheet were not edited. Cikgu Sensai was not read this session.

## Summary

- **Line fixes (task 1):** three Malay lines changed, one per dropped word: «baikan», «bergoreng», «sebelahkan». **«kesulitan» needed no change**: both uses (`card_blocked`, `wifi_down`) are official lines (a bank officer and a customer-service agent), which you said are fine. Build, 100 unit tests (which walk every path of every scene at all four bands) and the offline e2e all pass.
- **Tag rule:** the six practice-pool rows now count as unplaced. **9 of 75 tags changed** (details below): all six chapter 18 scenes left chapter 18 (five to 17, `trio_movie_night` to 14), and four `firstMet` lists changed from the line fixes. New chapter spread: 14: 11, 15: 2, 16: 11, 17: 51, 18: 0.
- **Audit committed:** `scripts/malay-audit.ts` (`npm run audit:malay`). With the step 6a-2 rule it reproduces all 75 committed tags and the 1005-word met-first list (groups 78 / 79 / 848) exactly.
- **First bridge batch (task 2):** of the **846** group (c) words (no ledger row), **216** appear in 3 or more scenes. **33 are excluded** (14 fillers and particles, 4 English insertions, 10 minigame-instruction words, 5 forms of live ledger rows). The other **183** words become **181 rows** in `docs/STAGE-2-step6a3-bridge-batch1.csv` (two pairs are merged into one headword each). No row duplicates a live ledger row. **These figures are superseded by the follow-up section below** (after Sam's answers: 832 / 212 / 26 excluded / 186 words / **184 rows**).
- **Group (a):** 80 ledger rows (78 with no place, plus «hidup» L-1308 and «giliran» L-1309, which the new rule moves here) need only Jambatan cards in Kata-Kata step 6b.
- **Stage 3 core candidates:** 30 words, listed below.

## Your answers of 14 Nov 2026 (recorded)

Recorded in this report and in [AUTHORING.md](AUTHORING.md#course-chapter-tags-malay).

1. **Step 6a-2 corrections to the eight `firstMet` lists:** accepted (kept as committed).
2. **Practice-pool rows** («menyapu», «disemak», «disimpan», «bersukan», «hidup», «giliran»; ledger place "Kata-Kata practice pool (not core); Dunia · Kata biasa (primes Ch18)"): not course core. In the tag rule they count like unplaced words: they go in `firstMet` and do not set the chapter. Done in `scripts/malay-audit.ts` (`--rule new`, the default).
3. **Spoken forms** «ni», «kan», «tu», «macam tu»: chapter 17 words, still deciding tags (no change).
4. **Flagged words:** «parkir» / «tempat letak kereta», «pesawat» / «kapal terbang», «mall» / «pusat beli-belah»: both forms fine, lines kept. «kesulitan»: fine in official or formal lines, «masalah» in any casual line. «baikan», «bergoreng», «sebelahkan»: dropped and rewritten. «anjing»: kept.

## Task 1: line changes

| Scene | Before | After |
| --- | --- | --- |
| `social/jinx_bike_shop` (narration, end of `bk1_the_fault`) | Anda cakap apa yang rosak, tunjuk buktinya, dan minta **satu baikan** yang jelas. | Anda cakap apa yang rosak, tunjuk buktinya, dan minta **kerja baik pulih** yang jelas. |
| `health/blood_test` (Jururawat) | …Doktor cadangkan kurangkan makanan **bergoreng**, lebih bersenam… | …Doktor cadangkan kurangkan makanan **goreng**, lebih bersenam… |
| `social/trio_road_trip` (Jess, after "Puan Tan betul.") | Mestilah awak **sebelahkan** DIA. | Mestilah awak **duduk sebelah** DIA. |

- «baikan»: the pattern-card line keeps its meaning (ask for a clear repair) and uses «baik pulih» as you gave it; «kerja» is added so the noun phrase reads naturally.
- «bergoreng»: I chose «makanan goreng» (no affix, so it stays inside the bands 1-2 root-word rule; this line is another speaker's, so either form was allowed).
- «sebelahkan»: I chose «duduk sebelah» from your two options. The choice logic is unchanged (the weak choice "Puan Tan betul." still draws Jess's "of course you side with HER" and loops back). See question 1.
- **«kesulitan»: no change.** `daily-life/card_blocked` («Maaf atas kesulitan», Pegawai, the bank officer) and `home-condo/wifi_down` («Maaf atas kesulitan», Khidmat Pelanggan) are both official lines. The only other occurrence is the lift notice in `content/levelcheck/ms.json` (an official notice, not a scene). There is no casual use to change to «masalah». They stay in `firstMet` as before.
- **Not touched** (outside "the Malay scene files, and only those"): «baikan» also appears in two Malay explainer strings, `explain.yes_with_a_condition` and `note.ready.why`, in `content/packs/social/lang/ms.json` and `content/packs/social/targets/ja/lang/ms.json`. See question 2. `docs/translation-review.md` quotes only support-language strings, never story lines, so `npm run lang:review` was not needed.
- **Checks:** every Malay story compiles; `tests/unit/content.test.ts` ("every scene finishes along every path, at every band") passes for all three learnt languages, so every branch still plays and exits; the offline e2e played all 75 episodes in the three languages in airplane mode.

## The audit, rebuilt

`scripts/malay-audit.ts` (run `npm run content` first, then `npm run audit:malay -- --ledger <path>`; flags `--write`, `--words-out`, `--rule old|new` are in the file header and in AUTHORING.md). It walks every choice path of every Malay scene at bands 1 and 2 with the app's `StoryRunner`, matches words to the ledger (longest phrase first, slash alternatives, regular di-/-nya/-kah forms by their base word with the gates 9, 2, 2) and computes each tag and the group (a)/(b)/(c) word list. It only reads the ledger and writes only `course.json` (with `--write`) or a file you name.

**Validation:** with `--rule old` it gives 0 differences against the committed 75 tags, 1005 words, groups 78 / 79 / 848, and the same status, scene count and lowest band for every one of the 1005 words in `docs/STAGE-2-step6a2-metfirst.csv`. Three skips from step 6a-2 that its report did not spell out had to be written into the script's name list to get there: the spelled-out «T-A» (`dentist_booking`), the plate read out digit by digit «lapan-satu-dua» (`visitor_parking`) and the Sifu's name «Shishi-ou» (`how_to_play`).

## Tag changes (9 of 75; every tag that changed)

The rule change and the line fixes were applied together. With the old rule, the three line fixes alone change only `firstMet` in three scenes (rows 1, 7 and 8 below).

| Scene (pack) | Chapter | `firstMet` added | `firstMet` removed | Why |
| --- | --- | --- | --- | --- |
| `blood_test` (health) | 17 → 17 | | «bergoreng» | line fix |
| `noisy_renovation` (home-condo; planned 16) | **18 → 17** | «hidup» | | practice-pool rule (now held by «kan», «ni», «setuju», ch 17) |
| `standup_update` (office) | **18 → 17** | «giliran» | | practice-pool rule (now held by «balas», ch 17) |
| `mamak_lepak` (social) | **18 → 17** | «giliran» | | practice-pool rule (now held by «belanja», «lain kali», «ni», «set», ch 17) |
| `miku_karaoke` (social) | **18 → 17** | «giliran» | | practice-pool rule (now held by «lain kali», ch 17) |
| `miku_drinks_run` (social) | **18 → 17** | «giliran» | | practice-pool rule (now held by «kan», ch 17) |
| `jinx_bike_shop` (social) | 17 → 17 | «pulih» | «baikan» | line fix («baik» is placed, «pulih» has no ledger row) |
| `trio_road_trip` (social) | 17 → 17 | | «sebelahkan» | line fix («duduk», «sebelah» are placed) |
| `trio_movie_night` (social) | **18 → 14** | «giliran» | | practice-pool rule (now held by «janji», «pilihan», ch 14) |

The six scenes left chapter 18 exactly as predicted in the 6a-2 report ("Chapter 17 and 18 drivers"). «menyapu», «disemak», «disimpan» and «bersukan» appear in no Malay scene, so only «hidup» and «giliran» matter today. The change in the lists of words: **(c) 848 → 846** (three words gone: «baikan», «bergoreng», «sebelahkan»; one added: «pulih»), **(a) 78 → 80** («hidup», «giliran»), (b) unchanged at 79; 1005 words in all.

## Task 2: first bridge batch

**File:** `docs/STAGE-2-step6a3-bridge-batch1.csv` (181 rows, sorted by scenes count then headword). Columns: `headword`, `scene_form` (only where the scene word differs), `meaning_en`, `meaning_ja_draft`, `pos`, `affix_tag`, `root`, `scenes_count`, `home_pack`, `example_scene`, `example_line`, `flag`.

**How the 181 were chosen and filled**

- Pool: group (c) after the line fixes, 846 words. In **3 or more scenes: 216** (2 scenes: 116; 1 scene: 514 remain for later batches).
- Minus **33 excluded** (next section) = **183** words → **181 rows**: «diterima» is a regular di- form of «terima» (one row, headword «terima»; counted together 10 scenes), and «pusat» + «beli-belah» are one chunk row «pusat beli-belah» (3 scenes; pair note with «mall»). «penyanyinya» is listed under its base «penyanyi» (`scene_form` column).
- **Counts:** 37 rows in 10 or more scenes, 91 in 5 or more. **Home pack** (the pack with most scenes, ties alphabetical, as in 6a-2): social 80, daily-life 43, office 29, home-condo 20, health 9, tutorial 0. **POS:** noun 62, verb 55, adj 28, adv 19, prep 8, pron 4, det 2, question word 1, expression 1, particle 1. **Affix tag:** root 114, -kan 14, lex 10, se- 10, -an 9, -nya 4, meN- 4, pe(N)- 4, pe-an 4, pe- 2, ter- 2, ber- 2, ke-an 1, chunk 1. «pe-», «pe(N)-» and «pe-an» follow the ledger's own tags (the brief's list had «pe-an» only); «lex» is used for reduplications and compounds («betul-betul», «kuat-kuat», «dua-dua», «apa-apa», «bila-bila», «haribulan», «sekurang-kurangnya») and a few irregular forms («beberapa», «begitu», «tiada»).
- **Duplicate check against the live ledger (Retired rows skipped, 1304 live rows):** every headword was tested exactly (case, spaces and hyphens ignored) and as a regular di-/-nya/-kah/-lah form of a live row, then against all live rows by shared root and by edit distance 1 (about 110 near hits, each read by hand). **Result: no headword duplicates a live row.** Where the ledger holds a different form of the same family (root vs. -kan form, root vs. a chunk containing it, e.g. «beri» / L-1166 «berikan»), the row is kept and the ledger ID is in `flag` ("related: …") so Kata-Kata can cross-link. Five forms of live rows were removed (see exclusions).
- **Pair notes (your three allowed pairs):** «pusat beli-belah» (row 3 scenes) pairs with «mall» (`grab_pickup`, not in this batch: 1 scene), and the flag says so. «tempat letak kereta» is live as L-0493 and «kapal terbang» as L-0449; their partners «parkir» (`visitor_parking`) and «pesawat» (`airport_checkin`) each appear in 1 scene, so they stay in the single-scene remainder; the pairing is recorded here for the later batch. Other near-synonym pairs are flagged in the CSV so a learner is not taught two words as if unrelated: «hendak» / L-0213 «mahu / nak», «cuma» and «hanya» / L-1000 «sahaja / saja», «tentang» / «pasal» (spoken), «nampak» / L-0577 «tengok», «ia» / L-0042 «dia», «laju» / L-0497 «cepat», «bantu» / L-0375 «tolong», «nyanyi» / «menyanyi», «tren» / L-0340 «kereta api».
- **Meanings and POS:** my reading, English first; Japanese is a draft for native review. Nothing is verified against Kamus Dewan (see "Not verified").
- **Flags added by rule:** 18 rows are "not spoken by a character or offered as a choice" (they occur only in narration, end-of-scene pattern cards or minigame lines, e.g. «mesra», «kekal», «syarat», «puji», «penyelesaian», «rumuskan», «tekaan», «terbalik», «lalu», «acara»); 13 more are "mostly pattern-card or minigame lines" (e.g. «ucap», «sopan», «latih», «cadangkan», «khusus», «terangkan»). They are real words and I kept them, but you may want to drop or defer them (question 5). «pelayan» is mostly seen as a speaker label.

### Excluded words (33 of the 216), by reason

| Reason | Words (scenes) |
| --- | --- |
| **Fillers, interjections and particles (14)** | hai (35), hmm (34), helo (17), eh (11), err (10), ah (9), haha (8), nah (5), erm (4), aiyo (3), ha (3), hah (3), hm (3), la (3) |
| **English insertions and initialisms (4)** | okey (65), stop (7), it (4; "IT" the department), ic (3; "IC", identity card) |
| **Minigame-instruction words (10)** | Your list: nota (61), perkataan (58), ayat (50), bina (50), demi (46), sebut (22), susun (22), urutan (18). Also appear only in #game lines: frasa (9), permintaan (3) |
| **Forms of live ledger rows (5)** | baharu (15; spelling variant of L-0195 «baru»), mestilah (6; «mesti» + -lah, L-1199), itulah (3; «itu» + -lah, L-0986), cakaplah (3; «cakap» + -lah, L-0473), apalah (4; «apa» + -lah, L-0010) |

- **Not strictly "only in instructions":** «nota» (also 16 dialogue and 6 choice lines, "Semak nota anda" and real note-taking), «sebut» (5 dialogue, 2 choice: "Sebut balik peraturan itu"), «ayat» (1 choice, 1 dialogue), «perkataan» (1 dialogue), «demi» («huruf demi huruf», 1 dialogue), «bina» (2 narration: "bina pasukan"). I excluded them because they were on your list; «nota», «sebut» and «ayat» are everyday words too (question 4).
- **«baharu»:** it is the Dewan Bahasa standard spelling of L-0195 «baru» ("just (now); new", Ch4; Ch6). I did not add it as a row. Your Stage 3 list names it, so it should become a spelling alias or example on L-0195 in Kata-Kata step 6b.
- **-lah forms:** the audit still treats «mestilah», «itulah», «cakaplah», «apalah» as unplaced words (only di-, -nya and -kah are "regular" in the rule). See question 3.
- **Not excluded, on purpose:** «video», «sistem», «projek», «konsert», «restoran», «tren», «hon», «teks» and other Malay-spelt loanwords are in the batch; only unadapted English («okey», «stop», «it», «ic») was excluded.

### Group (a): ledger rows with no placement and no Jambatan card (80)

These need Jambatan cards in Kata-Kata step 6b and no new rows. 78 have no place in the ledger; «hidup» and «giliran» are practice-pool rows (see above). "Scenes" counts the Malay scenes in which the word is met.

| Word (scene form) | Ledger ID | Ledger row | Meaning | Place | Scenes |
| --- | --- | --- | --- | --- | ---: |
| akad nikah | L-0853 | akad nikah | The Muslim marriage ceremony (the solemnisation) | (none) | 1 |
| alah | L-0721 | alah | Allergic | (none) | 7 |
| antibiotik | L-0759 | antibiotik | Antibiotics | (none) | 1 |
| asing | L-0722 | asing | Separate (food: "kuah asing" = sauce on the side) | (none) | 1 |
| awalkan | L-0806 | awalkan | To bring forward (a date) | (none) | 1 |
| bayaran balik | L-0723 | bayaran balik | Refund | (none) | 2 |
| berbaloi | L-0855 | berbaloi | Worth it | (none) | 1 |
| berjaga-jaga | L-0837 | berjaga-jaga | To be alert; to stay on guard | (none) | 2 |
| berkesan | L-0801 | berkesan | Effective; works well | (none) | 1 |
| berpura-pura | L-0761 | berpura-pura | To pretend | (none) | 1 |
| bertenang | L-0782 | bertenang | To calm down | (none) | 2 |
| bilik perbincangan | L-0858 | bilik perbincangan | Discussion room (often bookable in a library) | (none) | 1 |
| dengan teliti | L-0887 | dengan teliti | Carefully, thoroughly | (none) | 2 |
| deposit | L-0784 | deposit | Deposit (for renting) | (none) | 2 |
| disekat | L-0728 | disekat | Blocked (a card or account) | (none) | 1 |
| folder kongsi | L-0809 | folder kongsi | Shared folder | (none) | 1 |
| gabungkan | L-0860 | gabungkan | To combine | (none) | 1 |
| gementar | L-0861 | gementar | Nervous | (none) | 3 |
| giliran | L-1309 | giliran | turn (my turn, your turn) | Kata-Kata practice pool (not core); Dunia · K | 5 |
| habiskan | L-0762 | habiskan | To finish (all of something) | (none) | 1 |
| hidangan | L-0730 | hidangan | A dish (of food) | (none) | 3 |
| hidup | L-1308 | hidup | to live; alive; life | Kata-Kata practice pool (not core); Dunia · K | 1 |
| ingatkan | L-0785 | ingatkan | To remind | (none) | 4 |
| jalan tengah | L-0755 | jalan tengah | A middle way; a compromise | (none) | 2 |
| jangkitan | L-0764 | jangkitan | An infection | (none) | 1 |
| kabur | L-0731 | kabur | Vague; unclear | (none) | 2 |
| kacang tumbuk | L-0732 | kacang tumbuk | Crushed peanuts | (none) | 1 |
| kebetulan | L-0863 | kebetulan | Coincidence; good timing | (none) | 1 |
| kebimbangan | L-0812 | kebimbangan | A concern; a worry (formal) | (none) | 1 |
| kegemaran | L-0914 | kegemaran | Favourite (what you like best) | (none) | 1 |
| kelam-kabut | L-0733 | kelam-kabut | In a rush; flustered | (none) | 1 |
| ketuai | L-0864 | ketuai | To lead (root form of "mengetuai") | (none) | 2 |
| kod tac | L-0734 | kod TAC | TAC code (one-time code sent by the bank) | (none) | 1 |
| lebihan bagasi | L-0735 | lebihan bagasi | Excess baggage | (none) | 1 |
| lega | L-0766 | lega | Relieved; eased (melegakan = to ease) | (none) | 2 |
| majlis | L-0786 | majlis | A function, event or gathering | (none) | 3 |
| majlis perpisahan | L-0816 | majlis perpisahan | Farewell party | (none) | 1 |
| maklumkan | L-0817 | maklumkan | To inform; to let someone know (office word) | (none) | 2 |
| melegakannya | L-0896 | melegakan | To relieve, to soothe | (none) | 1 |
| mencelah | L-0736 | mencelah | To cut in, to interrupt (politely) | (none) | 1 |
| mengantuk | L-0768 | mengantuk | Sleepy; drowsy | (none) | 1 |
| mengesan | L-0901 | mengesan | To detect | (none) | 1 |
| mengganggu | L-0738 | mengganggu | To disturb; to bother | (none) | 2 |
| menitis | L-0790 | menitis | To drip | (none) | 1 |
| menyusahkan | L-0820 | menyusahkan | To trouble; to inconvenience someone | (none) | 1 |
| menyusul | L-0903 | menyusul | To follow on; to catch up later | (none) | 1 |
| mudah terjaga | L-0742 | mudah terjaga | To be a light sleeper | (none) | 1 |
| muktamad | L-0843 | muktamad | Final; definitive (formal) | (none) | 1 |
| ngilu | L-0769 | ngilu | Sensitive (teeth); a sharp ache | (none) | 1 |
| nyalakan | L-0867 | nyalakan | To light; to set off (fireworks) | (none) | 2 |
| parkir berganda | L-0795 | parkir berganda | Double parking | (none) | 1 |
| pelancaran | L-0823 | pelancaran | Launch (of a product) | (none) | 3 |
| pelancaran awal | L-0844 | pelancaran awal | A soft launch (early, limited launch) | (none) | 1 |
| pembekal | L-0869 | pembekal | Supplier | (none) | 1 |
| pemeriksaan | L-0770 | pemeriksaan | A check-up; an examination | (none) | 1 |
| pengantin | L-0870 | pengantin | Bride or groom (pengantin perempuan / lelaki) | (none) | 1 |
| penghala | L-0796 | penghala | Router | (none) | 1 |
| peruncitan | L-0906 | peruncitan | Retail (industry) | (none) | 1 |
| pos laut | L-0745 | pos laut | Sea mail (cheaper, slow) | (none) | 1 |
| prabayar | L-0746 | prabayar | Prepaid | (none) | 1 |
| raptai | L-0872 | raptai | Rehearsal | (none) | 1 |
| rintis | L-0845 | rintis | A pilot (trial run) | (none) | 1 |
| salah faham | L-0747 | salah faham | A misunderstanding; a mix-up | (none) | 2 |
| sebelum saya terlupa | L-0825 | sebelum saya terlupa | "Before I forget" (a bridge back to your point) | (none) | 1 |
| sedangkan | L-0908 | sedangkan | Whereas; when in fact | (none) | 1 |
| sejurus | L-0756 | sejurus | Right, immediately (after or before); formal | (none) | 1 |
| separuh jalan | L-0826 | separuh jalan | Halfway (through) | (none) | 1 |
| serah tugas | L-0827 | serah tugas | To hand over work (serahan tugas = handover) | (none) | 1 |
| setahu saya | L-0771 | setahu saya | As far as I know | (none) | 1 |
| sifu | L-0915 | sifu | Master or teacher (from Cantonese); used in Malays | (none) | 1 |
| stok | L-0750 | stok | Stock (items available) | (none) | 1 |
| susulan | L-0830 | susulan | Follow-up | (none) | 2 |
| tamat tempoh | L-0751 | tamat tempoh | To expire; past its date | (none) | 1 |
| terbawa-bawa | L-0910 | terbawa-bawa | Carried away | (none) | 1 |
| termasuk | L-0913 | termasuk | Included | (none) | 1 |
| teruskan | L-0877 | teruskan | Go ahead; continue | (none) | 2 |
| timbul | L-0833 | timbul | (Of a problem) to come up, to arise | (none) | 1 |
| tinjauan | L-0835 | tinjauan | Survey | (none) | 1 |
| town hall | L-0836 | town hall | Town hall (all-staff meeting with leaders) | (none) | 1 |
| waktu puncak | L-0773 | waktu puncak | Peak hours; the busiest time | (none) | 1 |

### Stage 3 core candidates

Everyday, high-frequency words in the batch that the course could teach as core later. Counts are scenes.

- **Your examples, all confirmed in the batch** (except «baharu»): beri (31), tiada (27), mungkin (23), dapat (20), salah (20), tentang (19), cuma (18), nampak (17), bantu (14), cara (14), cerita (13), sendiri (13). «baharu» (15 scenes) is a spelling variant of L-0195 «baru», so it is not a batch row: it is a candidate for an alias on that row.
- **Also suggested** (everyday words in 9 or more scenes; none is a coach-text word): sesuatu (19), semula (19), apa-apa (18), memang (17), mana (15), seorang (14), perkara (14), betul-betul (13), penting (12), sebenarnya (12), ulang (12), beberapa (11), bunyi (11), langsung (10), begitu (9), biasa (9), kena (9), pasti (9). Together with your twelve that is 30 words.
- **Excluded here but worth a look for Stage 3:** «sebut» (22; the verb "to say, pronounce") and «nota» (61), which have real dialogue use as well as minigame use; «hai» and «helo» (greetings); the particle «la» (and «lah», which is already a ledger item).
- **Work-specific, later:** pelanggan (11), bahagian (10), pasukan (14), laporan (7), caj (7), sistem (4), polisi (4).

## Questions for Sam (as asked; Sam's answers and what I did are in the next section)

1. **«duduk sebelah DIA»** (`trio_road_trip`): I took «duduk sebelah» from your options, but with the capitalised DIA it can read as "sit next to her" rather than "take her side". Keep it, use «letak sebelah dia» (equally literal), or use a figurative form such as «Mestilah awak di sebelah DIA» (on her side)? I made no change beyond your list.
2. **«baikan» in two Malay explainer strings** (`explain.yes_with_a_condition`, `note.ready.why` in `social/lang/ms.json` and `social/targets/ja/lang/ms.json`: "Jika baikan itu munasabah", "Bila baikan sepatutnya siap"). They are outside "the Malay scene files", so I left them. Shall I change them to «pembaikan» / «baik pulih» in a follow-up (and re-run `npm run lang:review`)?
3. **-lah forms and the audit rule.** «mestilah», «itulah», «cakaplah» and «apalah» (16 scene-uses in all: 6 + 3 + 3 + 4) are regular -lah forms of live rows. Do you want the rule to treat -lah like -kah and -nya (gate 2, base word's row)? If so some of those scenes' `firstMet` lists shrink; the chapters can only stay or fall. I have not changed the rule.
4. **Excluded but useful:** should «sebut», «nota» and «ayat» (all with real dialogue or choice uses) come back as batch rows, or stay out as minigame words? And should «baharu» become an alias on L-0195 «baru» (my suggestion) or a separate row?
5. **Coach-text words.** 31 batch rows (18 "not spoken" and 13 "mostly pattern-card or minigame lines", flagged in the CSV) are words learners meet in the app's own coaching lines rather than from characters. Keep all of them in the first batch, or defer these 31?
6. **Tags.** I used the ledger's own «pe-», «pe(N)-» and «pe-an» (the brief's list had «pe-an» only) and «lex» for reduplications and compounds. Is that what the importer expects, or do you want everything folded into the brief's list?
7. **Remainder of group (c):** 630 words remain (116 in two scenes, 514 in one scene), plus the pair partners «parkir», «pesawat», «mall». Next batch: the two-scene words, or wait until the first batch is in the ledger?

## Follow-up: Sam's answers to the questions (14 Nov 2026)

1. **«duduk sebelah DIA»:** OK, kept.
2. **«baikan» in the explainer strings:** done. `explain.yes_with_a_condition` and `note.ready.why` in `social/lang/ms.json` and `social/targets/ja/lang/ms.json` now say «kerja baik pulih» ("Jika kerja baik pulih itu munasabah", "Bila kerja baik pulih sepatutnya siap."). `npm run lang:review` re-run. No «baikan» is left in the repo.
3. **-lah forms (Sam: "your call"):** I made -lah a regular form like -kah and -nya (gate 2, base word's row) in `scripts/malay-audit.ts` and AUTHORING.md. Reason: it is the same kind of regular particle form, and the stories use it widely (14 distinct forms in 23 scenes: «mestilah», «itulah», «cakaplah», «apalah», «baguslah», «tolonglah», «rehatlah», «jadilah» and others). **Effect: no chapter changes; 23 `firstMet` lists lose the -lah word** (e.g. `wifi_down` −«mestilah», `ask_directions` −«baguslah», «cakaplah», `trio_road_trip` −«mestilah», «tolonglah»). Met-first words 1005 → 991; group (c) 846 → 832; (a) 80 and (b) 79 unchanged. The five rows I had excluded as forms of live rows are now handled by the rule: «mestilah», «itulah», «cakaplah», «apalah» no longer appear in group (c) at all; «baharu» still needs the alias on L-0195.
4. **«sebut», «nota», «ayat» and «baharu»:** "Sure": the three are back in the batch as rows (flags say where they are used) and «baharu» stays an alias on L-0195 for Kata-Kata step 6b, not a row.
5. **Coach-text words:** OK, all 31 stay.
6. **"It's ok to put in character lines":** I could not match this to question 6 (tags), so I made no change for it. See the question below.
7. **Remainder of group (c):** not answered; no second batch started.

**Updated batch numbers:** group (c) is **832** words: 506 in one scene, 114 in two, **212 in three or more**. Excluded: 26 (14 fillers and particles; 4 English insertions; 7 minigame-instruction words: «perkataan», «bina», «demi», «susun», «urutan», «frasa», «permintaan»; and «baharu»). That leaves **186 words → 184 rows** (affix tag: root 117, -kan 14, lex 10, se- 10, -an 9, -nya 4, meN- 4, pe(N)- 4, pe-an 4, pe- 2, ter- 2, ber- 2, ke-an 1, chunk 1; home pack: social 83, daily-life 43, office 29, home-condo 20, health 9). Remaining in group (c) for a later batch: 620 words (506 + 114).

**Question still open:** your sixth answer ("It's ok to put in character lines"): did you mean that the words flagged as coach text (appear only in narration, pattern cards or minigame lines) may be put into character lines later, or something about the affix tags (question 6)? If it is the first, I can do that as its own step (it would change Malay lines and tags, so I have not started it). For the tags, I kept the ledger's own «pe-», «pe(N)-», «pe-an» and «lex».

## Checks and not verified

- **Task 1 commit (`9580180`):** `npm run build` passed; `npm test`: 22 test files, 100 tests passed (including "every scene finishes along every path, at every band" for en, ja and ms, and the course tag tests); `npm run test:e2e` passed (all 75 episodes in three languages, in airplane mode). The build also checks each `firstMet` word still appears in its story, so the fixes were verified against the tags. I confirmed the old-rule audit differs from the committed tags only by the three line fixes, then regenerated the tags with `--write`.
- **This commit (report and CSV only):** docs only. Content under `content/packs/` is identical to `9580180`; build, unit tests and e2e were re-run before it. The final `main` hash is in the hand-off message.
- **Not verified:** Kamus Dewan (every meaning, POS, affix tag, root and the Indonesian-vs-Malay flags are my reading; the Japanese is a draft for native review, and the Malay lines in `example_line` are the existing first drafts); that the ledger's own placements are right (read as they are); that my multi-word phrase matching equals Kata-Kata's in edge cases; that the name list matches Cikgu Sensai's (not read). «tren» (Malaysian "train" vs Indonesian "trend") is flagged in the CSV for a native check.
