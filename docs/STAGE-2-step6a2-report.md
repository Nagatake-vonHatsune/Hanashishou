# Stage 2, build step 6a-2: tags for every Malay scene, and the met-first word list

**14 November 2026 · Claude.** Authorised by Sam (step 6a-2 brief). Started at `15bbe5d`. Kata-Kata (`1987ab9`, the ledger copy `content/ledger/malay-ledger.csv`) was read only. Cikgu Sensai was not read this session (see "Not verified"). No Malay line, no ledger row and no other repo was edited.

## Summary

- **All 75 Malay scenes are tagged** (the 15 from step 6a plus 60 new), one `content/packs/<pack>/targets/ms/course.json` per pack, six files (the tutorial pack gets one too). The 60 new tags have `plannedChapter: null`. The build now fails if any Malay scene has no tag, and `tests/unit/course.test.ts` pins all 75 and the 15 plan links.
- **Tag chapters (band 1):** chapter 14: 10, chapter 15: 2, chapter 16: 11, chapter 17: 46, chapter 18: 6. Chapter 17 is where most scenes land (46), because the spoken forms «ni», «kan» and «tu» are placed there; chapter 18 is held by two Kata-Kata practice-pool words (question 4).
- **Met-first words:** 1005 distinct words across the 75 scenes (band 1 and band 2). **(a)** ledger row, no placement, no Jambatan card: **78**. **(b)** ledger row that already has a Jambatan card: **79**. **(c)** no ledger row at all: **848**. The (c) list, grouped by pack with meanings and example lines, is for your approval as bridge-only rows (not course core).
- **Corrections to step 6a (8 `firstMet` lists, no chapter changed):** names I had left in are now skipped, and seven ordinary words step 6a had skipped as "names" are now listed. Details in "Method".
- Starting band: your answer is recorded below; Hanashishou changes no app behaviour in this step.

## Your answers to the step 6a questions (recorded)

1. **Words met first in a scene** are pre-taught through Kata-Kata's Jambatan pack: every `firstMet` word should have a Jambatan card. Words with no ledger row at all come to you as a list to approve, as bridge-only rows (not course core). *Section "Group (c)" below; also in [AUTHORING.md](AUTHORING.md#course-chapter-tags-malay).*
2. **«pintu masuk» importer:** Kata-Kata step 6b will make its importer match each slash alternative («pintu masuk / pintu keluar»). No change in Hanashishou.
3. **Starting band:** suggest **band 1 after Stage 1** and **band 1 after Stage 2**; band 2 is left to the adaptive rule. Kata-Kata step 6b changes its suggestion. Hanashishou changes no app behaviour in this step.
4. **Tag every Malay scene:** done in this step (75 of 75).

Questions 4 and 5 of the step 6a report (keep «noisy_renovation» at the chapter its own words give; keep «ni», «kan», «tu» as chapter 17 drivers) were not answered in the brief. I kept the step 6a rules unchanged and the new evidence is in questions 4 and 5 below.

## Method

Same as step 6a, which I could not re-run from a script (it was never committed), so I rebuilt it and checked it against the committed result: **with step 6a's own skip list the rebuilt audit reproduces all 15 tags (chapter and `firstMet`) exactly.** I then made the two deliberate corrections listed below, which touch eight of those lists and no chapter.

- **Text:** the repo's own `StoryRunner` walks every path of every Malay episode at bands 1 and 2 and collects every line (narration and other speakers) and every choice, including ⚡ stretch choices and the `#game` instruction lines and pattern-card lines. Minigame tiles in `minigames.json` are not counted (the same as step 6a; counting them would have changed three of the 15 lists).
- **Ledger:** `malay-ledger.csv` at `1987ab9`, Retired rows skipped (5). Slash alternatives each match («tidak / tak»), brackets are ignored, longest phrase first. Chapter = the lowest explicit `ChN` in the Kata-Kata place column ("moved from", "reviewed in" and "reused" notes ignored; a `Dunia · … (primes ChN)` place counts as that ChN; `Jambatan · …` or an empty place means no chapter). A regular `di-`, `-nya` or `-kah` form takes its base word's row, with the gates 9, 2 and 2.
- **Tag:** `chapter` is the earliest chapter at which every band 1 word the ledger places is placed (never below `plannedChapter` where there is one); `firstMet` is the band 1 words with no placement (a ledger row with no chapter, or no row), lower case and sorted.
- **Names skipped:** people (Aini, Aisyah, Arif, Daniel, Faiz, Farah, Hassan, Jess, Jie, Ken, Kenji, Kumar, Lee, Lily, Lim, Ling, Mila, Mina, Mira, Nira, Ong, Priya, Raju, Rina, Siti, Tan, Tanaka, Wei, Wong), characters (Azula, Jinx, Miku), places (Gasing, Ipoh, KL, Kyoto, LRT, Malaysia, Melaka, Melbourne, Osaka, Pinang, Sabah, Sentral, Tokyo), business and product names (Bakery, Co, Dental, Grab, Hanashishou, MyNet, Myvi, Parts, Skybox, Smile, Sunny, Unlimited, Seri, Melayu, Thai, Pad, Mochi the dog), the spelling alphabet (Alpha, Kilo, Tango, Victor, Whiskey), number plates and parcel codes (VBK, VKB, WVA, EM, ME, MY, JX), the app's own button labels («Aa», «End»), «RM» and single letters. Spelled-out letters and syllables («T-A-N-A-K-A», «TA-NA-KA») are skipped. Real words that look like names stay in: «Mac», «Januari» and «Jun» (months), «puncak», «bukit», «semakan», «sifu», «perai» (leek), «perak» (silver), «melati» (jasmine).
- **Corrections to the 15 (no chapter changed):** «arif» and «seri» (`team_dinner`) and «gasing» (`weekend_plans`) are names and are removed from `firstMet`. Seven ordinary words that step 6a had skipped as "names" are now listed because they have no ledger row at all: «terminal» (`missed_bus`), «pelayan» (`wrong_order`), «jururawat» (`clinic_registration`), «pembantu» (`clinic_visit`), «pengurusan» (`ceiling_leak`), «kewangan» (`report_deadline`), «pemasaran» (`team_dinner`).
- **Met-first table:** every word that is in a band 1 or band 2 line or choice of any scene, has no chapter placement, and is not a name. "Band" is the lowest band at which it appears (2 means band 2 only).

## Tag table (all 75 scenes)

"Plan" is the chapter the Stage 2 plan names (— where it names none). "Band 2" is the chapter the same walk gives at band 2. "firstMet" is the band 1 count, split into **(a)** ledger row without Jambatan card, **(b)** already has a Jambatan card, **(c)** no ledger row. "Held by" lists the placed words at the tag chapter (the ones that decide it); "(plan chapter)" means the tag equals the plan chapter.

| # | Scene | Pack | Plan | **Tag** | Band 2 | firstMet | (a) | (b) | (c) | Held by |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | `how_to_play` | tutorial | — | **14** | 14 | 77 | 2 | 1 | 74 | «begini», «ikut», «jadi», «kata», «keputusan», «mula-mula» (+3) |
| 2 | `report_deadline` | office | 11 | **17** | 17 | 46 | 1 | 8 | 37 | «balas», «kan», «macam tu», «ni», «singgah» |
| 3 | `extra_task` | office | — | **17** | 17 | 36 | 0 | 6 | 30 | «balas», «lain kali», «ni», «setuju», «singgah», «tu» |
| 4 | `team_dinner` | office | 17 | **17** | 17 | 28 | 1 | 3 | 24 | (plan chapter) |
| 5 | `sick_day` | office | — | **17** | 17 | 28 | 1 | 2 | 25 | «cadangan», «set» |
| 6 | `new_joiner` | office | — | **17** | 17 | 38 | 1 | 2 | 35 | «ajak» |
| 7 | `feedback_junior` | office | — | **14** | 14 | 42 | 2 | 1 | 39 | «jadi», «perubahan» |
| 8 | `annual_leave` | office | — | **16** | 16 | 28 | 2 | 1 | 25 | «masalah» |
| 9 | `handover_notes` | office | — | **17** | 17 | 29 | 1 | 1 | 27 | «kan» |
| 10 | `meeting_disagree` | office | — | **17** | 17 | 41 | 3 | 4 | 34 | «cadangan», «setuju» |
| 11 | `standup_update` | office | — | **18** | 18 | 29 | 2 | 2 | 25 | «giliran» |
| 12 | `azula_town_hall` | office | — | **14** | 14 | 38 | 4 | 2 | 32 | «ikut», «jadi», «jika», «seterusnya», «supaya» |
| 13 | `meeting_room` | office | — | **17** | 17 | 28 | 0 | 3 | 25 | «lain kali», «setuju» |
| 14 | `chatty_colleague` | office | — | **17** | 17 | 39 | 3 | 1 | 35 | «lain kali» |
| 15 | `azula_coffee` | office | — | **17** | 17 | 30 | 0 | 4 | 26 | «balas» |
| 16 | `pantry_banter` | office | — | **17** | 17 | 49 | 1 | 3 | 45 | «balas», «belanja», «macam tu», «ni», «tu» |
| 17 | `ceiling_leak` | home-condo | 12 | **17** | 17 | 35 | 3 | 2 | 30 | «lapang», «ni» |
| 18 | `noisy_renovation` | home-condo | 16 | **18** | 18 | 33 | 1 | 8 | 24 | «hidup» |
| 19 | `new_neighbour` | home-condo | 10 | **17** | 17 | 33 | 0 | 7 | 26 | «kan» |
| 20 | `lift_chat` | home-condo | — | **17** | 17 | 42 | 0 | 2 | 40 | «kan» |
| 21 | `visitor_parking` | home-condo | — | **14** | 14 | 26 | 0 | 1 | 25 | «semasa» |
| 22 | `moving_out` | home-condo | — | **17** | 17 | 33 | 2 | 1 | 30 | «setuju» |
| 23 | `aircon_repair` | home-condo | 12 | **17** | 17 | 30 | 1 | 0 | 29 | «kan», «lah», «setuju» |
| 24 | `blocked_car` | home-condo | — | **16** | 16 | 31 | 1 | 2 | 28 | «masalah» |
| 25 | `barking_dog` | home-condo | — | **17** | 17 | 42 | 2 | 4 | 36 | «lain kali» |
| 26 | `bbq_booking` | home-condo | — | **17** | 17 | 26 | 1 | 3 | 22 | «setuju» |
| 27 | `guardhouse_parcel` | home-condo | 12 | **17** | 17 | 18 | 0 | 2 | 16 | «kan» |
| 28 | `wifi_down` | home-condo | — | **17** | 17 | 28 | 1 | 1 | 26 | «setuju» |
| 29 | `grab_pickup` | daily-life | — | **17** | 17 | 43 | 3 | 8 | 32 | «kat», «ni» |
| 30 | `grab_ride_chat` | daily-life | 10 | **17** | 17 | 44 | 0 | 5 | 39 | «ni» |
| 31 | `lost_wallet` | daily-life | 15 | **16** | 16 | 30 | 0 | 0 | 30 | «tertinggal» |
| 32 | `ask_directions` | daily-life | — | **14** | 14 | 22 | 0 | 3 | 19 | «ikut», «jadi» |
| 33 | `mamak_order` | daily-life | — | **17** | 17 | 22 | 0 | 3 | 19 | «kan», «kat», «tu» |
| 34 | `food_allergy` | daily-life | — | **16** | 16 | 35 | 4 | 1 | 30 | «bengkak», «masalahnya» |
| 35 | `wrong_order` | daily-life | 16 | **16** | 16 | 35 | 2 | 4 | 29 | — |
| 36 | `return_item` | daily-life | — | **17** | 17 | 26 | 1 | 5 | 20 | «kan», «ni», «tu» |
| 37 | `price_haggle` | daily-life | — | **17** | 17 | 28 | 1 | 1 | 26 | «lah» |
| 38 | `shoe_size` | daily-life | — | **17** | 17 | 19 | 1 | 2 | 16 | «setuju» |
| 39 | `post_parcel` | daily-life | — | **17** | 17 | 27 | 1 | 4 | 22 | «ni», «tu» |
| 40 | `card_blocked` | daily-life | — | **16** | 16 | 52 | 2 | 4 | 46 | «masalah» |
| 41 | `phone_plan` | daily-life | — | **14** | 14 | 53 | 2 | 4 | 47 | «jadi», «kata» |
| 42 | `hotel_checkin` | daily-life | — | **16** | 16 | 29 | 1 | 5 | 23 | «masalah», «masalahnya» |
| 43 | `missed_bus` | daily-life | 16 | **16** | 16 | 32 | 1 | 2 | 29 | (plan chapter) |
| 44 | `airport_checkin` | daily-life | — | **15** | 15 | 38 | 1 | 2 | 35 | «barang», «beg tangan» |
| 45 | `clinic_visit` | health | 13 | **17** | 17 | 44 | 6 | 6 | 32 | «ni», «tu» |
| 46 | `dentist_booking` | health | — | **17** | 17 | 31 | 2 | 3 | 26 | «setuju» |
| 47 | `pharmacy_advice` | health | 13 | **16** | 16 | 22 | 1 | 3 | 18 | «masalahnya», «tertinggal» |
| 48 | `clinic_registration` | health | 13 | **16** | 17 | 22 | 0 | 2 | 20 | «masalah» |
| 49 | `gym_membership` | health | — | **16** | 16 | 34 | 3 | 1 | 30 | «masalah» |
| 50 | `blood_test` | health | — | **17** | 17 | 42 | 0 | 3 | 39 | «kan», «lain kali» |
| 51 | `physio_session` | health | — | **14** | 14 | 33 | 1 | 4 | 28 | «jadi», «sejak», «seterusnya» |
| 52 | `weekend_plans` | social | 14 | **17** | 17 | 20 | 0 | 2 | 18 | «balas», «set», «setuju», «tu» |
| 53 | `borrowed_money` | social | — | **17** | 17 | 29 | 1 | 2 | 26 | «set» |
| 54 | `wedding_invite` | social | — | **17** | 17 | 34 | 3 | 2 | 29 | «kan», «setuju» |
| 55 | `mamak_lepak` | social | — | **18** | 18 | 42 | 1 | 1 | 40 | «giliran» |
| 56 | `miku_encore` | social | — | **15** | 15 | 48 | 0 | 8 | 40 | «hilang» |
| 57 | `jinx_fireworks` | social | — | **17** | 17 | 50 | 2 | 7 | 41 | «macam tu», «set», «setuju» |
| 58 | `azula_speech` | social | — | **17** | 17 | 54 | 1 | 3 | 50 | «balas» |
| 59 | `family_dinner` | social | — | **17** | 17 | 57 | 2 | 5 | 50 | «setuju» |
| 60 | `monday_catchup` | social | — | **17** | 17 | 33 | 1 | 0 | 32 | «cadangan» |
| 61 | `miku_karaoke` | social | — | **18** | 18 | 42 | 2 | 3 | 37 | «giliran» |
| 62 | `miku_sore_throat` | social | — | **14** | 14 | 39 | 2 | 0 | 37 | «jadi», «sejak» |
| 63 | `miku_market` | social | — | **17** | 17 | 30 | 0 | 2 | 28 | «balas» |
| 64 | `miku_drinks_run` | social | — | **18** | 18 | 30 | 1 | 4 | 25 | «giliran» |
| 65 | `jinx_library` | social | — | **17** | 17 | 48 | 1 | 3 | 44 | «kan» |
| 66 | `jinx_board_game` | social | — | **14** | 14 | 47 | 0 | 1 | 46 | «jadi», «janji», «kata», «supaya» |
| 67 | `jinx_bike_shop` | social | — | **17** | 17 | 44 | 0 | 3 | 41 | «setuju» |
| 68 | `jinx_demo_day` | social | — | **17** | 17 | 50 | 0 | 2 | 48 | «singgah» |
| 69 | `jinx_late_parts` | social | — | **17** | 17 | 43 | 1 | 2 | 40 | «belanja» |
| 70 | `azula_restaurant` | social | — | **17** | 17 | 48 | 1 | 2 | 45 | «lain kali» |
| 71 | `azula_group_project` | social | — | **17** | 17 | 52 | 0 | 2 | 50 | «balas», «kan», «setuju» |
| 72 | `azula_interview` | social | — | **14** | 14 | 63 | 1 | 4 | 58 | «baiklah», «jadi», «seterusnya» |
| 73 | `trio_road_trip` | social | — | **17** | 17 | 53 | 0 | 3 | 50 | «setuju», «singgah», «tu» |
| 74 | `trio_movie_night` | social | — | **18** | 18 | 46 | 1 | 0 | 45 | «giliran» |
| 75 | `trio_surprise_party` | social | — | **17** | 17 | 42 | 0 | 6 | 36 | «jemputan», «setuju» |

Totals: the 75 scenes have 2790 band 1 `firstMet` entries (scene by word), of which 90 (a), 219 (b) and 2481 (c).

### Corrections to the 15 step 6a lists

| Scene | Added to `firstMet` | Removed from `firstMet` |
| --- | --- | --- |
| `missed_bus` | «terminal» | |
| `wrong_order` | «pelayan» | |
| `clinic_registration` | «jururawat» | |
| `clinic_visit` | «pembantu» | |
| `ceiling_leak` | «pengurusan» | |
| `report_deadline` | «kewangan» | |
| `team_dinner` | «pemasaran» | «arif», «seri» |
| `weekend_plans` | | «gasing» |

## Starting band (no app change)

Scenes whose every ledger-placed word is placed by the end of a chapter ("playable" in the step 6a sense: no ledger-placed word is ahead of the learner; every scene still has `firstMet` words):

| After chapter | Band 1 | Band 2 |
| --- | ---: | ---: |
| 9 | 0 of 75 | 0 of 75 |
| 13 | 0 of 75 | 0 of 75 |
| 14 | 10 of 75 | 10 of 75 |
| 15 | 12 of 75 | 12 of 75 |
| 16 | 23 of 75 | 22 of 75 |
| 17 | 69 of 75 | 69 of 75 |
| 18 | 75 of 75 | 75 of 75 |

So after Stage 1 (chapter 9) **no** scene is playable at either band, and after Stage 2 (chapter 17) 69 of 75 are, at both bands. As you decided: suggest **band 1 after Stage 1 and band 1 after Stage 2**, with band 2 left to the adaptive rule. That is Kata-Kata step 6b; nothing here changes.

## Chapter 17 and 18 drivers (for questions 4 and 5)

- **Spoken forms.** In 9 of the 46 chapter 17 scenes the only chapter 17 words are «ni», «kan», «tu» or «macam tu» (spoken forms in other speakers' lines). Graded out of the check, those nine would drop to chapter 14 to 16. Scenes: `handover_notes` (16), `new_neighbour` (15), `lift_chat` (14), `guardhouse_parcel` (15), `grab_ride_chat` (15), `return_item` (16), `post_parcel` (16), `clinic_visit` (16), `jinx_library` (16).
- **Practice-pool words.** All six chapter 18 scenes are held there by one Kata-Kata practice-pool word each (L-1308 «hidup», L-1309 «giliran»; ledger place "practice pool (not core); Dunia · Kata biasa (primes Ch18)"). If those two count as "no chapter" like the Jambatan words, the six would be: `standup_update` 17, `noisy_renovation` 17, `mamak_lepak` 17, `miku_karaoke` 17, `miku_drinks_run` 17, `trio_movie_night` 14.

## Met-first table (all Malay scenes)

One row per distinct word (lemma as it appears in the lines), alphabetical. **Status:** (a) ledger row, no course placement, no Jambatan card (ledger ID); (b) ledger row that already has a Jambatan card (ledger ID · card ID); (c) no ledger row at all (meaning and example in the group (c) section). Scenes are listed in full up to 12; longer lists show the first 12 and the count, and the complete list is in [STAGE-2-step6a2-metfirst.csv](STAGE-2-step6a2-metfirst.csv). A word in the table can also be a name-like or colloquial form: flags are in their own section.

| Word | Scenes | Band | Status |
| --- | --- | :-: | --- |
| «acara» | `family_dinner`, `miku_karaoke`, `team_dinner`, `trio_road_trip` | 1 | (c) |
| «adil» | `azula_group_project`, `family_dinner`, `missed_bus`, `moving_out`, `pantry_banter`, `price_haggle`, `trio_movie_night` | 1 | (c) |
| «aduh» | `mamak_lepak`, `meeting_room` | 1 | (c) |
| «agak» | `aircon_repair`, `blood_test`, `clinic_visit`, `how_to_play`, `mamak_lepak`, `miku_karaoke`, `team_dinner` | 1 | (c) |
| «agaknya» | `jinx_bike_shop` | 1 | (c) |
| «agensi» | `new_joiner` | 1 | (c) |
| «ah» | `azula_coffee`, `blocked_car`, `grab_ride_chat`, `guardhouse_parcel`, `jinx_late_parts`, `lift_chat`, `miku_market`, `pharmacy_advice`, `phone_plan` | 1 | (c) |
| «ahli» | `physio_session` | 1 | (c) |
| «aiyo» | `guardhouse_parcel`, `noisy_renovation`, `wrong_order` | 1 | (c) |
| «ajar» | `jinx_board_game` | 1 | (c) |
| «akad nikah» | `wedding_invite` | 1 | (a) L-0853 |
| «akal» | `barking_dog`, `family_dinner` | 1 | (c) |
| «akhir» | `family_dinner`, `how_to_play`, `miku_encore`, `report_deadline`, `trio_movie_night` | 1 | (c) |
| «aksi» | `trio_movie_night` | 1 | (c) |
| «akui» | `blocked_car`, `grab_pickup` | 1 | (c) |
| «alah» | `food_allergy`, `grab_pickup`, `jinx_fireworks`, `mamak_lepak`, `miku_karaoke`, `miku_sore_throat`, `pantry_banter` | 1 | (a) L-0721 |
| «alat» | `aircon_repair`, `jinx_bike_shop` | 1 | (c) |
| «alatan» | `how_to_play` | 1 | (c) |
| «alih» | `blocked_car` | 1 | (b) L-0675 · ms-j-home-condo-27 |
| «alihkan» | `blocked_car` | 2 | (c) |
| «alu-aluan» | `new_joiner` | 1 | (c) |
| «aman» | `trio_road_trip` | 1 | (c) |
| «amboi» | `ask_directions` | 1 | (c) |
| «analisis» | `standup_update` | 1 | (c) |
| «anggap» | `shoe_size`, `trio_surprise_party` | 1 | (c) |
| «angguk» | `azula_restaurant`, `new_joiner`, `new_neighbour` | 1 | (c) |
| «angka» | `azula_group_project`, `report_deadline`, `standup_update` | 1 | (b) L-0677 · ms-j-office-01 |
| «angkat» | `blocked_car`, `jinx_late_parts`, `jinx_library` | 1 | (c) |
| «anjing» | `barking_dog` | 1 | (c) |
| «antibiotik» | `clinic_visit` | 1 | (a) L-0759 |
| «apa-apa» | `azula_coffee`, `azula_group_project`, `barking_dog`, `clinic_visit`, `food_allergy`, `handover_notes`, `lost_wallet`, `meeting_disagree`, `miku_drinks_run`, `miku_sore_throat`, `new_joiner`, `new_neighbour` … (18 scenes) | 1 | (c) |
| «apa-apalah» | `post_parcel` | 1 | (c) |
| «apalah» | `annual_leave`, `azula_town_hall`, `barking_dog`, `new_neighbour` | 1 | (c) |
| «api» | `family_dinner`, `jinx_fireworks` | 1 | (c) |
| «arah» | `ask_directions`, `grab_ride_chat`, `jinx_library`, `miku_encore`, `new_joiner` | 1 | (b) L-0625 · ms-j-daily-life-36 |
| «asa» | `aircon_repair`, `annual_leave` | 1 | (c) |
| «asing» | `chatty_colleague` | 1 | (a) L-0722 |
| «asingkan» | `food_allergy` | 1 | (c) |
| «asyik» | `barking_dog` | 1 | (c) |
| «atas nama» | `hotel_checkin` | 1 | (b) L-0613 · ms-j-daily-life-24 |
| «atm» | `card_blocked` | 1 | (c) |
| «awaklah» | `extra_task` | 1 | (c) |
| «awalkan» | `meeting_disagree` | 1 | (a) L-0806 |
| «awam» | `meeting_disagree` | 1 | (c) |
| «ayah» | `visitor_parking` | 1 | (c) |
| «ayat» | `aircon_repair`, `airport_checkin`, `azula_coffee`, `azula_group_project`, `azula_interview`, `azula_restaurant`, `barking_dog`, `bbq_booking`, `blocked_car`, `blood_test`, `borrowed_money`, `card_blocked` … (50 scenes) | 1 | (c) |
| «babak» | `dentist_booking`, `how_to_play` | 1 | (c) |
| «bagasi» | `airport_checkin` | 1 | (c) |
| «baguslah» | `ask_directions`, `lift_chat` | 1 | (c) |
| «bahagian» | `aircon_repair`, `azula_group_project`, `ceiling_leak`, `extra_task`, `feedback_junior`, `meeting_disagree`, `miku_encore`, `pantry_banter`, `report_deadline`, `team_dinner` | 1 | (c) |
| «baharu» | `aircon_repair`, `airport_checkin`, `azula_town_hall`, `barking_dog`, `borrowed_money`, `card_blocked`, `dentist_booking`, `feedback_junior`, `food_allergy`, `grab_pickup`, `meeting_disagree`, `missed_bus` … (15 scenes) | 1 | (c) |
| «baikan» | `jinx_bike_shop` | 1 | (c) |
| «bajet» | `phone_plan`, `price_haggle` | 1 | (c) |
| «bakar» | `family_dinner` | 1 | (c) |
| «balasan» | `lift_chat` | 1 | (c) |
| «baling» | `jinx_board_game`, `jinx_library`, `trio_movie_night` | 1 | (c) |
| «balkoni» | `jinx_demo_day`, `jinx_fireworks` | 1 | (b) L-0718 · ms-j-social-17 |
| «bandar» | `jinx_library`, `trio_movie_night` | 1 | (c) |
| «bangga» | `azula_speech` | 1 | (c) |
| «bangunan» | `blocked_car`, `ceiling_leak`, `family_dinner`, `grab_ride_chat`, `guardhouse_parcel`, `jinx_demo_day`, `jinx_library`, `lift_chat` | 1 | (c) |
| «bantu» | `azula_restaurant`, `barking_dog`, `bbq_booking`, `card_blocked`, `ceiling_leak`, `dentist_booking`, `gym_membership`, `lost_wallet`, `miku_sore_throat`, `pharmacy_advice`, `post_parcel`, `return_item` … (14 scenes) | 1 | (c) |
| «bapa» | `visitor_parking` | 1 | (c) |
| «barbeku» | `family_dinner` | 1 | (c) |
| «baris» | `how_to_play` | 1 | (c) |
| «barisan» | `miku_drinks_run`, `missed_bus`, `monday_catchup`, `trio_movie_night` | 1 | (c) |
| «barulah» | `azula_group_project` | 2 | (c) |
| «baunya» | `lift_chat` | 1 | (c) |
| «bayangkan» | `lift_chat`, `physio_session` | 1 | (c) |
| «bayar sendiri» | `clinic_visit` | 1 | (b) L-0628 · ms-j-health-02 |
| «bayaran balik» | `missed_bus`, `return_item` | 1 | (a) L-0723 |
| «bbq» | `bbq_booking` | 1 | (c) |
| «beberapa» | `ceiling_leak`, `clinic_registration`, `extra_task`, `meeting_disagree`, `meeting_room`, `miku_drinks_run`, `noisy_renovation`, `report_deadline`, `team_dinner`, `weekend_plans`, `wifi_down` | 1 | (c) |
| «begitu» | `airport_checkin`, `azula_interview`, `azula_speech`, `chatty_colleague`, `miku_sore_throat`, `missed_bus`, `moving_out`, `phone_plan`, `trio_movie_night` | 1 | (c) |
| «begitulah» | `monday_catchup` | 1 | (c) |
| «bekukan» | `gym_membership` | 1 | (c) |
| «belakang bawah» | `physio_session` | 1 | (b) L-0645 · ms-j-health-19 |
| «belakang pentas» | `miku_encore` | 1 | (b) L-0705 · ms-j-social-04 |
| «beli-belah» | `grab_ride_chat`, `phone_plan`, `return_item` | 1 | (c) |
| «belon» | `trio_surprise_party` | 1 | (c) |
| «benar» | `blood_test`, `feedback_junior` | 1 | (c) |
| «benarkan» | `airport_checkin` | 1 | (c) |
| «benda» | `azula_coffee`, `azula_group_project`, `family_dinner`, `jinx_demo_day`, `miku_sore_throat`, `trio_road_trip` | 1 | (c) |
| «bengkel» | `jinx_late_parts` | 1 | (c) |
| «bentang» | `azula_group_project` | 1 | (c) |
| «bentangkan» | `azula_group_project` | 2 | (c) |
| «berada» | `ceiling_leak` | 2 | (c) |
| «berakhir» | `card_blocked` | 1 | (c) |
| «berbaloi» | `gym_membership` | 1 | (a) L-0855 |
| «berbesar» | `report_deadline` | 1 | (c) |
| «berbincang» | `jinx_library` | 1 | (c) |
| «berduet» | `miku_karaoke` | 2 | (c) |
| «bergaya» | `pantry_banter` | 1 | (c) |
| «bergoreng» | `blood_test` | 1 | (c) |
| «beri» | `airport_checkin`, `annual_leave`, `azula_speech`, `barking_dog`, `card_blocked`, `ceiling_leak`, `clinic_visit`, `dentist_booking`, `extra_task`, `feedback_junior`, `grab_pickup`, `grab_ride_chat` … (31 scenes) | 1 | (c) |
| «berita» | `jinx_bike_shop`, `jinx_demo_day`, `jinx_late_parts`, `pantry_banter` | 1 | (c) |
| «berjaga-jaga» | `clinic_visit`, `new_joiner` | 1 | (a) L-0837 |
| «berjaya» | `azula_speech`, `azula_town_hall`, `meeting_room`, `report_deadline` | 1 | (c) |
| «berkali-kali» | `blocked_car` | 1 | (c) |
| «berkesan» | `miku_sore_throat` | 1 | (a) L-0801 |
| «berkilau» | `jinx_fireworks` | 1 | (c) |
| «bermaksud» | `jinx_board_game` | 2 | (c) |
| «berpura-pura» | `clinic_visit` | 1 | (a) L-0761 |
| «bersama» | `azula_restaurant`, `family_dinner`, `miku_encore` | 1 | (c) |
| «bersebelahan» | `trio_movie_night` | 1 | (c) |
| «berseri-seri» | `miku_encore` | 1 | (c) |
| «bersetuju» | `azula_speech` | 2 | (c) |
| «bersorak» | `jinx_fireworks` | 1 | (c) |
| «bertahan» | `trio_road_trip` | 1 | (c) |
| «bertenang» | `azula_restaurant`, `ceiling_leak` | 1 | (a) L-0782 |
| «bertih» | `jinx_board_game`, `trio_movie_night` | 1 | (c) |
| «bertuah» | `pantry_banter` | 1 | (c) |
| «bertulis» | `azula_restaurant` | 1 | (c) |
| «berubah» | `report_deadline` | 1 | (c) |
| «berulang» | `blocked_car` | 2 | (c) |
| «besarkan» | `how_to_play` | 1 | (c) |
| «betul-betul» | `azula_interview`, `azula_speech`, `borrowed_money`, `feedback_junior`, `grab_pickup`, `grab_ride_chat`, `hotel_checkin`, `jinx_board_game`, `meeting_room`, `miku_encore`, `pantry_banter`, `sick_day` … (13 scenes) | 1 | (c) |
| «betulkan» | `azula_group_project`, `mamak_order`, `phone_plan` | 1 | (c) |
| «bezanya» | `jinx_fireworks` | 1 | (c) |
| «biar» | `azula_interview`, `azula_restaurant`, `azula_town_hall`, `family_dinner`, `food_allergy`, `jinx_board_game`, `mamak_lepak`, `moving_out` | 1 | (c) |
| «biarlah» | `mamak_lepak` | 1 | (c) |
| «biasa» | `aircon_repair`, `azula_coffee`, `lift_chat`, `lost_wallet`, `mamak_lepak`, `miku_drinks_run`, `monday_catchup`, `new_neighbour`, `pantry_banter` | 1 | (c) |
| «bidang» | `azula_interview` | 2 | (c) |
| «bijak» | `aircon_repair`, `jinx_demo_day`, `trio_movie_night` | 1 | (c) |
| «bil» | `mamak_lepak`, `mamak_order`, `wrong_order` | 1 | (b) L-0602 · ms-j-daily-life-13 |
| «bila-bila» | `gym_membership`, `how_to_play`, `weekend_plans` | 1 | (c) |
| «bilangan» | `bbq_booking` | 1 | (c) |
| «bilik mesyuarat» | `meeting_room`, `pantry_banter` | 1 | (b) L-0699 · ms-j-office-23 |
| «bilik perbincangan» | `jinx_library` | 1 | (a) L-0858 |
| «bilik persalinan» | `miku_encore`, `miku_market`, `return_item` | 1 | (b) L-0605 · ms-j-daily-life-16 |
| «bina» | `aircon_repair`, `airport_checkin`, `azula_coffee`, `azula_group_project`, `azula_interview`, `azula_restaurant`, `barking_dog`, `bbq_booking`, `blocked_car`, `blood_test`, `borrowed_money`, `card_blocked` … (50 scenes) | 1 | (c) |
| «bincang» | `jinx_demo_day` | 1 | (c) |
| «bip» | `jinx_demo_day` | 1 | (c) |
| «bisnes» | `missed_bus` | 1 | (c) |
| «bocor» | `aircon_repair`, `ceiling_leak` | 1 | (c) |
| «bonus» | `mamak_lepak` | 1 | (c) |
| «borang cuti» | `chatty_colleague` | 1 | (b) L-0694 · ms-j-office-18 |
| «boss» | `guardhouse_parcel`, `wrong_order` | 1 | (c) |
| «brek» | `grab_ride_chat` | 1 | (c) |
| «bro» | `extra_task` | 1 | (c) |
| «buang» | `new_neighbour`, `wrong_order` | 1 | (c) |
| «buatan» | `jinx_fireworks`, `price_haggle` | 1 | (c) |
| «bubble» | `miku_drinks_run` | 1 | (c) |
| «bucu» | `mamak_order` | 1 | (c) |
| «budi» | `report_deadline` | 1 | (c) |
| «buka sekatan» | `card_blocked` | 1 | (b) L-0611 · ms-j-daily-life-22 |
| «bukti» | `azula_group_project`, `moving_out`, `phone_plan`, `return_item` | 1 | (c) |
| «buktikan» | `jinx_board_game` | 1 | (c) |
| «buktinya» | `jinx_bike_shop` | 1 | (c) |
| «bumbung» | `family_dinner`, `jinx_fireworks` | 1 | (c) |
| «bunga api» | `family_dinner`, `jinx_fireworks`, `trio_surprise_party` | 1 | (b) L-0709 · ms-j-social-08 |
| «bunga api tangan» | `family_dinner` | 1 | (b) L-0713 · ms-j-social-12 |
| «bunyi» | `card_blocked`, `feedback_junior`, `grab_pickup`, `handover_notes`, `jinx_bike_shop`, `jinx_demo_day`, `jinx_fireworks`, `jinx_library`, `lost_wallet`, `miku_sore_throat`, `noisy_renovation` | 1 | (c) |
| «bunyikan» | `grab_ride_chat` | 1 | (c) |
| «bunyinya» | `azula_coffee`, `chatty_colleague` | 1 | (c) |
| «buruk» | `jinx_bike_shop`, `pantry_banter` | 1 | (c) |
| «butiran» | `azula_coffee`, `clinic_registration`, `clinic_visit`, `dentist_booking`, `feedback_junior`, `how_to_play`, `jinx_bike_shop`, `jinx_late_parts`, `mamak_lepak`, `miku_karaoke`, `miku_sore_throat`, `monday_catchup` … (19 scenes) | 1 | (c) |
| «bye» | `grab_ride_chat`, `jinx_bike_shop` | 1 | (c) |
| «cabut» | `wifi_down` | 2 | (c) |
| «cadang» | `azula_group_project`, `azula_speech`, `ceiling_leak`, `extra_task`, `family_dinner`, `how_to_play`, `jinx_board_game`, `meeting_disagree`, `trio_road_trip`, `weekend_plans` | 1 | (c) |
| «cadangkan» | `aircon_repair`, `airport_checkin`, `annual_leave`, `barking_dog`, `blood_test`, `feedback_junior` | 1 | (c) |
| «caj» | `airport_checkin`, `gym_membership`, `hotel_checkin`, `missed_bus`, `moving_out`, `trio_road_trip`, `visitor_parking` | 1 | (c) |
| «cajnya» | `gym_membership` | 1 | (c) |
| «cakaplah» | `ask_directions`, `azula_group_project`, `pantry_banter` | 1 | (c) |
| «call» | `jinx_late_parts` | 1 | (c) |
| «campur» | `family_dinner` | 1 | (c) |
| «capai» | `family_dinner` | 1 | (c) |
| «cara» | `azula_speech`, `borrowed_money`, `card_blocked`, `ceiling_leak`, `chatty_colleague`, `clinic_visit`, `extra_task`, `family_dinner`, `grab_pickup`, `how_to_play`, `meeting_disagree`, `miku_encore` … (14 scenes) | 1 | (c) |
| «cat» | `lift_chat`, `moving_out` | 1 | (c) |
| «catur» | `trio_movie_night` | 1 | (c) |
| «cendawan» | `miku_market` | 1 | (c) |
| «cepat-cepat» | `hotel_checkin` | 1 | (c) |
| «cerita» | `chatty_colleague`, `grab_ride_chat`, `jinx_late_parts`, `lift_chat`, `mamak_lepak`, `miku_drinks_run`, `miku_sore_throat`, `monday_catchup`, `new_neighbour`, `noisy_renovation`, `physio_session`, `sick_day` … (13 scenes) | 1 | (c) |
| «ceritakan» | `azula_interview`, `clinic_visit` | 1 | (c) |
| «ceritalah» | `mamak_lepak` | 1 | (c) |
| «chute» | `new_neighbour` | 1 | (c) |
| «cool» | `jinx_fireworks` | 1 | (c) |
| «cuma» | `aircon_repair`, `azula_speech`, `barking_dog`, `borrowed_money`, `card_blocked`, `ceiling_leak`, `clinic_registration`, `extra_task`, `feedback_junior`, `gym_membership`, `jinx_board_game`, `jinx_demo_day` … (18 scenes) | 1 | (c) |
| «cuti tahunan» | `annual_leave` | 1 | (b) L-0697 · ms-j-office-21 |
| «daftar keluar» | `hotel_checkin` | 1 | (b) L-0615 · ms-j-daily-life-26 |
| «daftarkan» | `gym_membership`, `phone_plan` | 1 | (c) |
| «dapat» | `azula_group_project`, `bbq_booking`, `borrowed_money`, `clinic_visit`, `dentist_booking`, `extra_task`, `hotel_checkin`, `jinx_bike_shop`, `jinx_board_game`, `jinx_late_parts`, `lost_wallet`, `mamak_lepak` … (20 scenes) | 1 | (c) |
| «dapatkan» | `dentist_booking`, `jinx_late_parts`, `miku_drinks_run` | 1 | (c) |
| «darah» | `blood_test` | 1 | (c) |
| «data» | `feedback_junior`, `phone_plan` | 1 | (c) |
| «datanya» | `feedback_junior` | 1 | (c) |
| «date» | `pantry_banter` | 1 | (c) |
| «daun» | `miku_market` | 1 | (c) |
| «debit» | `card_blocked` | 1 | (c) |
| «demi» | `aircon_repair`, `airport_checkin`, `azula_coffee`, `azula_group_project`, `azula_interview`, `azula_restaurant`, `barking_dog`, `bbq_booking`, `blocked_car`, `blood_test`, `borrowed_money`, `card_blocked` … (46 scenes) | 1 | (c) |
| «demo» | `jinx_demo_day`, `jinx_late_parts` | 1 | (c) |
| «denda» | `trio_road_trip` | 1 | (c) |
| «dengan teliti» | `trio_movie_night`, `wrong_order` | 1 | (a) L-0887 |
| «deposit» | `bbq_booking`, `moving_out` | 1 | (a) L-0784 |
| «desak» | `extra_task` | 1 | (c) |
| «dewan» | `azula_speech`, `azula_town_hall`, `jinx_demo_day`, `miku_encore`, `wedding_invite` | 1 | (c) |
| «diam» | `azula_interview`, `azula_speech`, `card_blocked`, `meeting_disagree`, `miku_encore`, `noisy_renovation`, `pantry_banter`, `trio_movie_night` | 1 | (c) |
| «diamlah» | `jinx_library` | 1 | (c) |
| «digit» | `card_blocked` | 1 | (c) |
| «diletupkan» | `jinx_library` | 1 | (c) |
| «dimaafkan» | `azula_interview` | 1 | (c) |
| «dingin» | `aircon_repair`, `how_to_play` | 1 | (c) |
| «diperbaharui» | `phone_plan` | 1 | (c) |
| «diperlukan» | `report_deadline` | 1 | (c) |
| «disahkan» | `report_deadline` | 1 | (c) |
| «disekat» | `card_blocked` | 1 | (a) L-0728 |
| «diterima» | `azula_interview`, `azula_restaurant`, `family_dinner`, `trio_road_trip` | 1 | (c) |
| «ditetapkan» | `airport_checkin` | 1 | (c) |
| «dokumentari» | `trio_movie_night` | 1 | (c) |
| «dron» | `jinx_demo_day`, `jinx_late_parts` | 1 | (c) |
| «dua-dua» | `azula_group_project`, `extra_task`, `miku_encore`, `report_deadline`, `trio_movie_night` | 1 | (c) |
| «duet» | `miku_karaoke` | 1 | (c) |
| «duga» | `azula_interview` | 1 | (c) |
| «durian» | `lift_chat`, `trio_road_trip` | 1 | (c) |
| «e-hailing» | `grab_ride_chat` | 1 | (c) |
| «eee» | `family_dinner` | 1 | (c) |
| «eh» | `ask_directions`, `chatty_colleague`, `extra_task`, `jinx_board_game`, `mamak_lepak`, `meeting_room`, `monday_catchup`, `new_neighbour`, `noisy_renovation`, `pantry_banter`, `return_item` | 1 | (c) |
| «eja» | `dentist_booking`, `trio_surprise_party`, `visitor_parking` | 1 | (b) L-0639 · ms-j-health-13 |
| «ejaannya» | `dentist_booking`, `trio_surprise_party` | 1 | (c) |
| «ejakan» | `dentist_booking` | 1 | (c) |
| «ekspres» | `missed_bus` | 1 | (c) |
| «elok-elok» | `jinx_late_parts` | 1 | (c) |
| «emm» | `standup_update` | 1 | (c) |
| «encore» | `miku_encore` | 1 | (c) |
| «er» | `mamak_lepak` | 1 | (c) |
| «erm» | `extra_task`, `handover_notes`, `miku_drinks_run`, `shoe_size` | 1 | (c) |
| «err» | `azula_town_hall`, `card_blocked`, `gym_membership`, `jinx_fireworks`, `lost_wallet`, `new_joiner`, `return_item`, `standup_update`, `team_dinner`, `trio_road_trip` | 1 | (c) |
| «fakta» | `azula_town_hall`, `jinx_demo_day`, `standup_update` | 1 | (c) |
| «faktanya» | `food_allergy` | 1 | (c) |
| «fikir» | `azula_interview`, `azula_speech`, `blood_test`, `phone_plan`, `sick_day`, `team_dinner` | 1 | (c) |
| «fikiran» | `azula_interview` | 1 | (c) |
| «fine» | `jinx_fireworks` | 1 | (c) |
| «fisioterapi» | `physio_session` | 1 | (c) |
| «folder» | `sick_day` | 1 | (c) |
| «folder kongsi» | `sick_day` | 1 | (a) L-0809 |
| «fon» | `azula_group_project`, `phone_plan` | 1 | (c) |
| «formalnya» | `report_deadline` | 1 | (c) |
| «forum» | `azula_speech` | 1 | (c) |
| «frasa» | `azula_speech`, `ceiling_leak`, `extra_task`, `family_dinner`, `meeting_disagree`, `miku_encore`, `report_deadline`, `return_item`, `team_dinner` | 1 | (c) |
| «futsal» | `mamak_lepak` | 1 | (c) |
| «gabungkan» | `family_dinner` | 2 | (a) L-0860 |
| «gaduh» | `blocked_car`, `card_blocked` | 1 | (c) |
| «galakkan» | `feedback_junior` | 1 | (c) |
| «game» | `mamak_lepak` | 1 | (c) |
| «ganda» | `phone_plan` | 2 | (c) |
| «ganggu» | `barking_dog`, `grab_ride_chat`, `new_neighbour`, `noisy_renovation` | 1 | (b) L-0700 · ms-j-office-24 |
| «garang» | `noisy_renovation` | 1 | (c) |
| «garis» | `miku_market` | 1 | (c) |
| «gas» | `aircon_repair` | 1 | (c) |
| «gb» | `phone_plan` | 1 | (c) |
| «gear» | `jinx_bike_shop` | 1 | (b) L-0716 · ms-j-social-15 |
| «gelas» | `mamak_lepak` | 1 | (c) |
| «geleng» | `grab_pickup` | 1 | (c) |
| «gementar» | `feedback_junior`, `miku_karaoke`, `new_joiner` | 1 | (a) L-0861 |
| «gergasi» | `trio_road_trip` | 1 | (c) |
| «gerudi» | `noisy_renovation` | 1 | (b) L-0663 · ms-j-home-condo-15 |
| «gigit» | `azula_town_hall`, `monday_catchup` | 1 | (c) |
| «gila» | `mamak_lepak` | 1 | (c) |
| «gim» | `gym_membership` | 1 | (c) |
| «glukosa» | `blood_test` | 1 | (c) |
| «gogal» | `jinx_late_parts` | 1 | (c) |
| «gula perang» | `miku_drinks_run` | 1 | (b) L-0720 · ms-j-social-19 |
| «gula-gula» | `miku_sore_throat` | 1 | (c) |
| «gurau» | `jinx_bike_shop`, `jinx_library`, `pantry_banter`, `trio_movie_night` | 1 | (c) |
| «gurauan» | `pantry_banter` | 1 | (c) |
| «ha» | `new_joiner`, `pantry_banter`, `wedding_invite` | 1 | (c) |
| «haa» | `how_to_play` | 1 | (c) |
| «habiskan» | `clinic_visit` | 1 | (a) L-0762 |
| «habuk» | `jinx_demo_day` | 1 | (c) |
| «had» | `airport_checkin`, `bbq_booking`, `trio_surprise_party` | 1 | (c) |
| «hadiah» | `jinx_bike_shop` | 1 | (c) |
| «hadnya» | `airport_checkin` | 1 | (c) |
| «hah» | `ask_directions`, `clinic_visit`, `mamak_order` | 1 | (c) |
| «haha» | `grab_ride_chat`, `how_to_play`, `jinx_library`, `lift_chat`, `monday_catchup`, `pantry_banter`, `report_deadline`, `weekend_plans` | 1 | (c) |
| «hahaha» | `pantry_banter` | 1 | (c) |
| «hai» | `barking_dog`, `bbq_booking`, `blocked_car`, `chatty_colleague`, `clinic_registration`, `clinic_visit`, `dentist_booking`, `feedback_junior`, `guardhouse_parcel`, `gym_membership`, `handover_notes`, `how_to_play` … (35 scenes) | 1 | (c) |
| «hal» | `grab_pickup` | 1 | (c) |
| «halau» | `grab_pickup` | 1 | (c) |
| «halia» | `miku_sore_throat` | 1 | (c) |
| «hampir» | `azula_interview`, `azula_restaurant`, `grab_ride_chat`, `how_to_play`, `jinx_bike_shop`, `jinx_board_game`, `meeting_room`, `pantry_banter` | 1 | (c) |
| «hanya» | `chatty_colleague`, `gym_membership`, `shoe_size` | 1 | (c) |
| «harap» | `wedding_invite` | 2 | (c) |
| «haribulan» | `annual_leave`, `dentist_booking`, `jinx_late_parts`, `phone_plan` | 1 | (c) |
| «hati» | `azula_group_project`, `barking_dog`, `blocked_car`, `miku_encore`, `report_deadline`, `wrong_order` | 1 | (c) |
| «hatilah» | `shoe_size`, `wrong_order` | 1 | (c) |
| «hb» | `jinx_late_parts` | 1 | (c) |
| «hebat» | `azula_speech`, `borrowed_money`, `jinx_fireworks`, `mamak_lepak`, `miku_encore`, `phone_plan`, `trio_road_trip` | 1 | (c) |
| «hehe» | `miku_encore` | 1 | (c) |
| «helo» | `barking_dog`, `borrowed_money`, `card_blocked`, `ceiling_leak`, `dentist_booking`, `guardhouse_parcel`, `hotel_checkin`, `how_to_play`, `jinx_demo_day`, `jinx_late_parts`, `lift_chat`, `lost_wallet` … (17 scenes) | 1 | (c) |
| «hendak» | `dentist_booking`, `gym_membership`, `mamak_order` | 1 | (c) |
| «hero» | `miku_drinks_run` | 1 | (c) |
| «hiasan» | `trio_surprise_party` | 1 | (c) |
| «hidangan» | `family_dinner`, `food_allergy`, `wrong_order` | 1 | (a) L-0730 |
| «hidung sumbat» | `pharmacy_advice` | 1 | (b) L-0642 · ms-j-health-16 |
| «hm» | `azula_coffee`, `azula_interview`, `azula_restaurant` | 1 | (c) |
| «hmm» | `aircon_repair`, `annual_leave`, `ask_directions`, `azula_interview`, `azula_speech`, `blood_test`, `chatty_colleague`, `dentist_booking`, `extra_task`, `family_dinner`, `feedback_junior`, `grab_pickup` … (34 scenes) | 1 | (c) |
| «hoi» | `azula_restaurant` | 1 | (c) |
| «hon» | `blocked_car`, `grab_ride_chat`, `jinx_bike_shop` | 1 | (c) |
| «hr» | `chatty_colleague` | 1 | (c) |
| «hubungan» | `meeting_room` | 1 | (c) |
| «hubungkan» | `jinx_demo_day` | 1 | (c) |
| «hujung» | `hotel_checkin` | 1 | (c) |
| «hujung bulan» | `phone_plan`, `report_deadline` | 1 | (b) L-0679 · ms-j-office-03 |
| «huruf» | `dentist_booking`, `trio_surprise_party`, `visitor_parking` | 1 | (c) |
| «hutang» | `borrowed_money` | 1 | (c) |
| «ia» | `airport_checkin`, `azula_group_project`, `azula_restaurant`, `azula_town_hall`, `blocked_car`, `clinic_visit`, `feedback_junior`, `food_allergy`, `jinx_bike_shop`, `jinx_board_game`, `jinx_demo_day`, `miku_sore_throat` … (20 scenes) | 1 | (c) |
| «ic» | `clinic_registration`, `clinic_visit`, `lost_wallet` | 1 | (c) |
| «idea» | `azula_group_project`, `azula_speech`, `feedback_junior`, `how_to_play`, `jinx_bike_shop`, `meeting_disagree`, `miku_encore`, `monday_catchup`, `sick_day` | 1 | (c) |
| «ideanya» | `jinx_fireworks` | 1 | (c) |
| «ikat» | `miku_market` | 1 | (c) |
| «ikhlas» | `azula_speech` | 1 | (c) |
| «ilmu» | `azula_group_project` | 1 | (c) |
| «ingatan» | `how_to_play` | 1 | (c) |
| «ingatkan» | `borrowed_money`, `food_allergy`, `gym_membership`, `noisy_renovation` | 1 | (a) L-0785 |
| «invois» | `handover_notes` | 1 | (c) |
| «ish» | `jinx_board_game`, `trio_surprise_party` | 1 | (c) |
| «isi borang» | `clinic_registration`, `post_parcel` | 1 | (b) L-0647 · ms-j-health-21 |
| «istimewa» | `lost_wallet` | 1 | (c) |
| «isyarat» | `handover_notes` | 1 | (c) |
| «it» | `azula_town_hall`, `family_dinner`, `trio_road_trip`, `trio_surprise_party` | 1 | (c) |
| «itulah» | `grab_pickup`, `how_to_play`, `monday_catchup` | 1 | (c) |
| «izin» | `annual_leave` | 1 | (c) |
| «jadiii» | `jinx_late_parts` | 1 | (c) |
| «jadikan» | `jinx_board_game`, `monday_catchup` | 1 | (c) |
| «jadilah» | `mamak_lepak` | 1 | (c) |
| «jadual» | `trio_surprise_party` | 1 | (c) |
| «jaga» | `meeting_room` | 1 | (c) |
| «jagung» | `jinx_board_game`, `trio_movie_night` | 1 | (c) |
| «jaket» | `grab_ride_chat` | 1 | (c) |
| «jalan sesak» | `missed_bus`, `weekend_plans` | 1 | (b) L-0704 · ms-j-social-03 |
| «jalan tengah» | `barking_dog`, `price_haggle` | 1 | (a) L-0755 |
| «jambatan» | `chatty_colleague`, `lift_chat` | 1 | (c) |
| «jangkitan» | `clinic_visit` | 1 | (a) L-0764 |
| «jarak» | `azula_town_hall` | 1 | (c) |
| «jatuh» | `jinx_library` | 1 | (c) |
| «je» | `mamak_lepak`, `pantry_banter` | 1 | (c) |
| «jelaga» | `jinx_late_parts` | 1 | (c) |
| «jelajah» | `miku_sore_throat` | 1 | (c) |
| «jelas» | `airport_checkin`, `ask_directions`, `azula_coffee`, `azula_group_project`, `azula_interview`, `azula_restaurant`, `bbq_booking`, `blood_test`, `borrowed_money`, `dentist_booking`, `extra_task`, `feedback_junior` … (38 scenes) | 1 | (b) L-0596 · ms-j-daily-life-07 |
| «jelaskan» | `jinx_bike_shop` | 1 | (c) |
| «jerit» | `wrong_order` | 1 | (c) |
| «jualan» | `azula_interview`, `extra_task`, `handover_notes`, `meeting_disagree`, `pantry_banter`, `phone_plan`, `report_deadline` | 1 | (b) L-0685 · ms-j-office-09 |
| «jujur» | `jinx_fireworks`, `miku_encore` | 1 | (b) L-0707 · ms-j-social-06 |
| «jururawat» | `clinic_registration` | 1 | (c) |
| «juruwang» | `card_blocked` | 1 | (c) |
| «kabur» | `azula_speech`, `grab_pickup` | 1 | (a) L-0731 |
| «kacang» | `food_allergy` | 1 | (c) |
| «kacang tumbuk» | `food_allergy` | 1 | (a) L-0732 |
| «kacau» | `mamak_lepak` | 1 | (c) |
| «kadar» | `standup_update` | 1 | (c) |
| «kagum» | `azula_interview` | 1 | (c) |
| «kahwin» | `annual_leave`, `monday_catchup`, `wedding_invite` | 1 | (c) |
| «kaji» | `jinx_library` | 1 | (c) |
| «kajian» | `azula_group_project` | 1 | (c) |
| «kali pertama» | `clinic_registration`, `clinic_visit`, `grab_ride_chat` | 1 | (b) L-0646 · ms-j-health-20 |
| «kanak-kanak» | `azula_interview` | 1 | (c) |
| «kanvas» | `price_haggle` | 1 | (c) |
| «kasarnya» | `jinx_library` | 1 | (c) |
| «kastam» | `post_parcel` | 1 | (c) |
| «katering» | `miku_market` | 1 | (c) |
| «kawasan» | `ask_directions`, `bbq_booking`, `jinx_library` | 1 | (c) |
| «keadaan» | `blocked_car` | 1 | (c) |
| «keadilan» | `azula_group_project` | 1 | (c) |
| «keahlian» | `gym_membership` | 1 | (c) |
| «kebaikannya» | `blocked_car` | 1 | (c) |
| «kebanyakan» | `lost_wallet` | 1 | (c) |
| «kebanyakannya» | `azula_coffee`, `azula_interview`, `blood_test` | 1 | (c) |
| «kebetulan» | `miku_market` | 2 | (a) L-0863 |
| «kebimbangan» | `meeting_disagree` | 1 | (a) L-0812 |
| «kecewa» | `azula_speech` | 1 | (c) |
| «kecilkan» | `azula_town_hall` | 1 | (c) |
| «kecuali» | `blood_test`, `jinx_library` | 1 | (c) |
| «kedua-dua» | `airport_checkin`, `barking_dog` | 1 | (c) |
| «kegemaran» | `how_to_play` | 1 | (a) L-0914 |
| «kejamnya» | `trio_movie_night` | 1 | (c) |
| «kejap» | `grab_pickup` | 1 | (c) |
| «kejuruteraan» | `jinx_library` | 1 | (c) |
| «kejutan» | `trio_surprise_party` | 1 | (c) |
| «kekal» | `borrowed_money`, `mamak_order`, `noisy_renovation`, `price_haggle`, `wedding_invite` | 1 | (c) |
| «kelam-kabut» | `grab_pickup` | 1 | (a) L-0733 |
| «kelemahan» | `azula_interview` | 1 | (c) |
| «kelewatan» | `report_deadline` | 1 | (b) L-0683 · ms-j-office-07 |
| «kelingking» | `jinx_bike_shop`, `jinx_fireworks` | 1 | (c) |
| «kelip-kelip» | `wifi_down` | 1 | (c) |
| «keliru» | `grab_pickup` | 1 | (b) L-0599 · ms-j-daily-life-10 |
| «keluarkan» | `airport_checkin` | 1 | (c) |
| «kemajuan» | `how_to_play` | 1 | (c) |
| «kembali» | `chatty_colleague` | 1 | (c) |
| «kena» | `borrowed_money`, `card_blocked`, `extra_task`, `jinx_board_game`, `jinx_fireworks`, `jinx_library`, `pantry_banter`, `trio_road_trip`, `visitor_parking` | 1 | (c) |
| «kenaikan» | `azula_interview` | 1 | (c) |
| «kenal» | `handover_notes`, `lost_wallet`, `miku_karaoke`, `sick_day`, `wedding_invite` | 1 | (c) |
| «kenalkan» | `new_joiner` | 1 | (c) |
| «kenduri» | `monday_catchup` | 1 | (c) |
| «kepastian» | `azula_restaurant` | 1 | (c) |
| «kepimpinan» | `azula_speech` | 1 | (c) |
| «kerangka» | `how_to_play` | 1 | (c) |
| «kerani» | `post_parcel` | 1 | (c) |
| «kerap» | `physio_session` | 1 | (c) |
| «kerisauan» | `jinx_demo_day` | 1 | (c) |
| «kerjasama» | `report_deadline` | 1 | (b) L-0682 · ms-j-office-06 |
| «kesan» | `moving_out` | 1 | (b) L-0674 · ms-j-home-condo-26 |
| «kesan-kesan» | `moving_out` | 1 | (c) |
| «kesannya» | `barking_dog`, `noisy_renovation` | 1 | (b) L-0674 · ms-j-home-condo-26 |
| «keselamatan» | `card_blocked`, `jinx_demo_day` | 1 | (c) |
| «kesian» | `grab_pickup` | 1 | (c) |
| «kesilapan» | `mamak_order` | 1 | (c) |
| «kesulitan» | `card_blocked`, `wifi_down` | 1 | (c) |
| «ketawa» | `lift_chat`, `mamak_lepak`, `pantry_banter` | 1 | (c) |
| «ketegangan» | `physio_session` | 1 | (c) |
| «ketik» | `azula_interview` | 1 | (c) |
| «ketua» | `azula_interview`, `chatty_colleague` | 1 | (c) |
| «ketuai» | `azula_group_project`, `azula_interview` | 1 | (a) L-0864 |
| «ketuk» | `barking_dog`, `grab_pickup`, `meeting_room`, `noisy_renovation` | 1 | (b) L-0597 · ms-j-daily-life-08 |
| «kewangan» | `azula_town_hall`, `handover_notes`, `report_deadline` | 1 | (c) |
| «keyakinan» | `azula_speech` | 1 | (c) |
| «khidmat» | `wifi_down` | 1 | (c) |
| «khusus» | `azula_speech`, `azula_town_hall`, `how_to_play`, `lift_chat`, `miku_encore`, `report_deadline` | 1 | (c) |
| «kilang» | `jinx_late_parts` | 1 | (c) |
| «kilogram» | `airport_checkin` | 1 | (c) |
| «kimpal» | `jinx_late_parts` | 1 | (c) |
| «kini» | `azula_interview`, `grab_pickup` | 1 | (c) |
| «kira-kira» | `post_parcel`, `weekend_plans` | 1 | (c) |
| «kisah» | `azula_interview`, `lift_chat`, `trio_movie_night` | 1 | (c) |
| «kitar semula» | `new_neighbour` | 1 | (b) L-0670 · ms-j-home-condo-22 |
| «klien» | `extra_task` | 1 | (b) L-0687 · ms-j-office-11 |
| «klik» | `jinx_bike_shop` | 1 | (c) |
| «klip» | `azula_interview` | 1 | (c) |
| «kod» | `card_blocked` | 1 | (c) |
| «kod tac» | `card_blocked` | 1 | (a) L-0734 |
| «koir» | `trio_surprise_party` | 1 | (c) |
| «kolesterol» | `blood_test` | 1 | (c) |
| «komplen» | `meeting_disagree` | 1 | (c) |
| «konfeti» | `jinx_board_game`, `trio_surprise_party` | 1 | (c) |
| «kongsi» | `family_dinner`, `mamak_lepak` | 1 | (c) |
| «konsert» | `borrowed_money`, `miku_drinks_run`, `miku_encore`, `miku_market`, `miku_sore_throat` | 1 | (c) |
| «korek» | `pantry_banter` | 1 | (c) |
| «koridor» | `azula_coffee`, `hotel_checkin`, `lift_chat` | 1 | (c) |
| «korusnya» | `miku_karaoke` | 1 | (c) |
| «kos» | `aircon_repair` | 2 | (c) |
| «kosa» | `how_to_play` | 1 | (c) |
| «krew» | `miku_encore`, `miku_market` | 1 | (b) L-0708 · ms-j-social-07 |
| «kualiti» | `phone_plan`, `price_haggle` | 1 | (c) |
| «kuat» | `how_to_play`, `jinx_bike_shop`, `jinx_library`, `noisy_renovation` | 1 | (c) |
| «kuat-kuat» | `grab_ride_chat`, `jinx_library`, `noisy_renovation` | 1 | (c) |
| «kumpul» | `how_to_play`, `standup_update` | 1 | (c) |
| «kumpulan» | `jinx_library`, `wedding_invite` | 1 | (c) |
| «kurang dengar» | `clinic_visit` | 2 | (b) L-0629 · ms-j-health-03 |
| «kurangkan» | `blood_test`, `feedback_junior` | 1 | (c) |
| «la» | `chatty_colleague`, `miku_karaoke`, `monday_catchup` | 1 | (c) |
| «lagu-lagu» | `trio_road_trip` | 1 | (c) |
| «lahir» | `azula_interview` | 1 | (c) |
| «laju» | `azula_speech`, `miku_encore`, `visitor_parking` | 1 | (c) |
| «lalu» | `borrowed_money`, `lift_chat`, `missed_bus`, `pantry_banter`, `visitor_parking` | 1 | (c) |
| «laluan» | `jinx_demo_day` | 2 | (c) |
| «laman» | `how_to_play` | 1 | (c) |
| «lambai» | `grab_pickup` | 1 | (b) L-0598 · ms-j-daily-life-09 |
| «lancar» | `azula_coffee`, `extra_task`, `meeting_disagree` | 1 | (b) L-0693 · ms-j-office-17 |
| «langkah» | `aircon_repair`, `blood_test`, `how_to_play`, `jinx_demo_day`, `noisy_renovation`, `post_parcel` | 1 | (c) |
| «langsir» | `jinx_fireworks` | 1 | (c) |
| «langsung» | `azula_restaurant`, `azula_speech`, `chatty_colleague`, `clinic_registration`, `feedback_junior`, `food_allergy`, `miku_encore`, `pantry_banter`, `team_dinner`, `trio_road_trip` | 1 | (c) |
| «lapis» | `monday_catchup` | 2 | (c) |
| «laporan» | `azula_coffee`, `barking_dog`, `blood_test`, `extra_task`, `phone_plan`, `sick_day`, `standup_update` | 1 | (c) |
| «lari» | `miku_encore` | 1 | (c) |
| «latih» | `azula_speech`, `card_blocked`, `ceiling_leak`, `clinic_visit`, `dentist_booking`, `extra_task`, `family_dinner`, `hotel_checkin`, `how_to_play`, `jinx_fireworks`, `meeting_disagree`, `miku_encore` … (15 scenes) | 1 | (c) |
| «lauk» | `team_dinner` | 1 | (b) L-0691 · ms-j-office-15 |
| «lawan» | `jinx_board_game`, `missed_bus` | 1 | (c) |
| «layan» | `pantry_banter` | 1 | (c) |
| «lebihan bagasi» | `airport_checkin` | 1 | (a) L-0735 |
| «lega» | `handover_notes`, `physio_session` | 1 | (a) L-0766 |
| «leher» | `trio_movie_night` | 1 | (c) |
| «lemah» | `azula_group_project` | 1 | (c) |
| «lembaga» | `new_joiner`, `standup_update` | 1 | (c) |
| «lembut» | `azula_restaurant`, `borrowed_money`, `miku_market`, `physio_session` | 1 | (c) |
| «lemon» | `miku_sore_throat` | 1 | (c) |
| «lepas makan» | `clinic_visit`, `family_dinner`, `guardhouse_parcel`, `pharmacy_advice` | 1 | (b) L-0635 · ms-j-health-09 |
| «lepaskan» | `airport_checkin`, `azula_town_hall`, `moving_out` | 1 | (c) |
| «letupan» | `jinx_board_game`, `jinx_fireworks`, `trio_movie_night`, `trio_surprise_party` | 1 | (c) |
| «lipat» | `jinx_library` | 1 | (c) |
| «lobi lif» | `new_neighbour` | 1 | (b) L-0666 · ms-j-home-condo-18 |
| «lokasi» | `grab_pickup` | 1 | (c) |
| «lorong» | `grab_ride_chat` | 1 | (c) |
| «lumba» | `jinx_board_game` | 1 | (c) |
| «lupakan» | `borrowed_money`, `jinx_board_game` | 1 | (c) |
| «maaflah» | `pantry_banter` | 1 | (c) |
| «madu» | `miku_sore_throat` | 1 | (c) |
| «mainan» | `jinx_fireworks` | 1 | (c) |
| «majalah» | `missed_bus` | 1 | (c) |
| «majlis» | `annual_leave`, `azula_town_hall`, `wedding_invite` | 1 | (a) L-0786 |
| «majlis perpisahan» | `team_dinner` | 1 | (a) L-0816 |
| «mak» | `wedding_invite` | 1 | (c) |
| «makanan ringan» | `post_parcel` | 1 | (b) L-0606 · ms-j-daily-life-17 |
| «makin» | `grab_ride_chat` | 1 | (c) |
| «maklum» | `azula_speech`, `standup_update` | 1 | (c) |
| «maklumat» | `bbq_booking`, `clinic_registration`, `guardhouse_parcel`, `wifi_down` | 1 | (c) |
| «maklumkan» | `ceiling_leak`, `report_deadline` | 1 | (a) L-0817 |
| «makna» | `miku_encore` | 1 | (c) |
| «maknanya» | `jinx_late_parts` | 1 | (c) |
| «maksimum» | `airport_checkin`, `bbq_booking`, `clinic_visit`, `visitor_parking` | 1 | (c) |
| «maksud» | `clinic_visit`, `trio_road_trip` | 1 | (c) |
| «maksudnya» | `azula_group_project`, `bbq_booking`, `blood_test`, `clinic_visit`, `how_to_play`, `mamak_lepak`, `meeting_room`, `trio_road_trip` | 1 | (c) |
| «malam-malam» | `new_neighbour` | 1 | (c) |
| «mall» | `grab_pickup` | 1 | (c) |
| «malu» | `azula_town_hall`, `miku_karaoke` | 1 | (c) |
| «mana» | `ask_directions`, `azula_group_project`, `ceiling_leak`, `food_allergy`, `grab_pickup`, `grab_ride_chat`, `guardhouse_parcel`, `jinx_late_parts`, `lift_chat`, `miku_karaoke`, `missed_bus`, `new_neighbour` … (15 scenes) | 1 | (c) |
| «mana-mana» | `grab_pickup` | 1 | (c) |
| «markah» | `jinx_board_game` | 1 | (c) |
| «masukkan» | `annual_leave` | 1 | (c) |
| «mati» | `wifi_down` | 1 | (c) |
| «matlamat» | `meeting_disagree` | 1 | (c) |
| «medium» | `azula_restaurant` | 1 | (c) |
| «medium-rare» | `azula_restaurant` | 1 | (c) |
| «mee» | `wrong_order` | 1 | (c) |
| «mekaniknya» | `jinx_bike_shop` | 1 | (c) |
| «melalui» | `card_blocked` | 2 | (c) |
| «melampau» | `jinx_fireworks` | 1 | (c) |
| «melati» | `how_to_play` | 1 | (c) |
| «melegakannya» | `physio_session` | 2 | (a) L-0896 |
| «melenting» | `azula_group_project` | 1 | (c) |
| «meletup» | `jinx_bike_shop`, `monday_catchup`, `trio_movie_night`, `trio_surprise_party` | 1 | (c) |
| «memahami» | `azula_interview` | 2 | (c) |
| «memandu» | `pharmacy_advice` | 2 | (c) |
| «memang» | `azula_coffee`, `azula_speech`, `blocked_car`, `chatty_colleague`, `feedback_junior`, `food_allergy`, `how_to_play`, `jinx_late_parts`, `lift_chat`, `lost_wallet`, `mamak_lepak`, `monday_catchup` … (17 scenes) | 1 | (c) |
| «membantu» | `barking_dog`, `handover_notes`, `lost_wallet`, `physio_session`, `wifi_down` | 1 | (c) |
| «memberi» | `card_blocked` | 2 | (c) |
| «membosankan» | `chatty_colleague` | 1 | (c) |
| «membuang» | `new_neighbour` | 2 | (c) |
| «menangis» | `price_haggle` | 1 | (c) |
| «menarik» | `azula_group_project`, `chatty_colleague`, `gym_membership`, `jinx_demo_day`, `phone_plan` | 1 | (c) |
| «mencelah» | `grab_ride_chat` | 2 | (a) L-0736 |
| «mencurigakan» | `pantry_banter` | 1 | (c) |
| «mengampu» | `azula_speech` | 1 | (c) |
| «mengantuk» | `pharmacy_advice` | 1 | (a) L-0768 |
| «mengecewakan» | `azula_speech` | 1 | (c) |
| «mengesan» | `jinx_demo_day` | 2 | (a) L-0901 |
| «mengetuai» | `azula_interview` | 2 | (c) |
| «mengganggu» | `azula_restaurant`, `new_neighbour` | 2 | (a) L-0738 |
| «menitis» | `ceiling_leak` | 1 | (a) L-0790 |
| «menjalankan» | `azula_coffee` | 2 | (c) |
| «menunjuk-nunjuk» | `family_dinner` | 1 | (c) |
| «menunjukkan» | `azula_speech` | 1 | (c) |
| «menyanyi» | `family_dinner`, `miku_encore`, `miku_karaoke`, `trio_movie_night` | 1 | (c) |
| «menyebabkan» | `pharmacy_advice` | 2 | (c) |
| «menyertai» | `new_joiner` | 2 | (c) |
| «menyiapkannya» | `sick_day` | 2 | (c) |
| «menyusahkan» | `phone_plan` | 1 | (a) L-0820 |
| «menyusul» | `azula_town_hall` | 1 | (a) L-0903 |
| «merata» | `jinx_board_game` | 1 | (c) |
| «merepek» | `azula_interview` | 1 | (c) |
| «meriah» | `jinx_fireworks` | 1 | (c) |
| «meriam» | `trio_surprise_party` | 1 | (c) |
| «mesin» | `azula_coffee`, `card_blocked` | 1 | (c) |
| «mesra» | `barking_dog`, `borrowed_money`, `chatty_colleague`, `grab_ride_chat`, `mamak_order`, `meeting_room`, `noisy_renovation`, `price_haggle`, `wedding_invite` | 1 | (c) |
| «mestilah» | `borrowed_money`, `jinx_demo_day`, `monday_catchup`, `trio_road_trip`, `wedding_invite`, `wifi_down` | 1 | (c) |
| «mewah» | `azula_restaurant` | 1 | (c) |
| «mikrofon» | `miku_karaoke` | 1 | (c) |
| «minat» | `chatty_colleague`, `how_to_play` | 1 | (c) |
| «mini» | `how_to_play` | 1 | (c) |
| «minta tolong» | `azula_interview`, `extra_task` | 1 | (b) L-0686 · ms-j-office-10 |
| «misteri» | `lift_chat` | 1 | (c) |
| «mm» | `new_joiner` | 1 | (c) |
| «motor» | `jinx_late_parts` | 1 | (c) |
| «muat» | `shoe_size` | 1 | (b) L-0626 · ms-j-daily-life-37 |
| «mudah terjaga» | `hotel_checkin` | 1 | (a) L-0742 |
| «muktamad» | `report_deadline` | 2 | (a) L-0843 |
| «mulai» | `trio_surprise_party` | 1 | (c) |
| «mungkin» | `aircon_repair`, `barking_dog`, `blocked_car`, `blood_test`, `ceiling_leak`, `extra_task`, `feedback_junior`, `food_allergy`, `jinx_demo_day`, `jinx_late_parts`, `mamak_lepak`, `miku_karaoke` … (23 scenes) | 1 | (c) |
| «musim» | `grab_ride_chat` | 1 | (c) |
| «mustahil» | `meeting_disagree` | 1 | (c) |
| «muzikal» | `trio_movie_night` | 1 | (c) |
| «nada» | `how_to_play` | 1 | (c) |
| «nah» | `chatty_colleague`, `clinic_registration`, `miku_karaoke`, `miku_market`, `wrong_order` | 1 | (c) |
| «nampak» | `ask_directions`, `azula_coffee`, `azula_group_project`, `azula_speech`, `barking_dog`, `blood_test`, `chatty_colleague`, `feedback_junior`, `grab_pickup`, `jinx_demo_day`, `lift_chat`, `miku_encore` … (17 scenes) | 1 | (c) |
| «nampaknya» | `clinic_visit`, `physio_session`, `wifi_down` | 1 | (c) |
| «nanas» | `food_allergy` | 1 | (c) |
| «nasib» | `blocked_car`, `grab_ride_chat` | 1 | (c) |
| «ngantuk» | `pharmacy_advice` | 1 | (c) |
| «ngilu» | `dentist_booking` | 1 | (a) L-0769 |
| «nilai» | `how_to_play` | 1 | (c) |
| «nilainya» | `post_parcel` | 1 | (c) |
| «nota» | `aircon_repair`, `airport_checkin`, `annual_leave`, `ask_directions`, `azula_coffee`, `azula_group_project`, `azula_restaurant`, `azula_speech`, `azula_town_hall`, `barking_dog`, `bbq_booking`, `blocked_car` … (61 scenes) | 1 | (c) |
| «nyala» | `family_dinner` | 1 | (c) |
| «nyalakan» | `family_dinner`, `jinx_fireworks` | 1 | (a) L-0867 |
| «nyanyi» | `family_dinner`, `jinx_board_game`, `jinx_library`, `miku_drinks_run`, `miku_encore`, `miku_karaoke`, `wedding_invite` | 1 | (c) |
| «nyanyilah» | `miku_karaoke` | 1 | (c) |
| «oh ya» | `borrowed_money`, `lift_chat`, `team_dinner`, `wrong_order` | 1 | (b) L-0673 · ms-j-home-condo-25 |
| «okey» | `aircon_repair`, `airport_checkin`, `annual_leave`, `azula_group_project`, `barking_dog`, `bbq_booking`, `blood_test`, `borrowed_money`, `card_blocked`, `ceiling_leak`, `chatty_colleague`, `clinic_registration` … (65 scenes) | 1 | (c) |
| «okeylah» | `ask_directions`, `pantry_banter` | 1 | (c) |
| «onde-onde» | `monday_catchup` | 1 | (c) |
| «ooh» | `jinx_bike_shop`, `jinx_board_game` | 1 | (c) |
| «order» | `team_dinner` | 1 | (c) |
| «orientasi» | `new_joiner` | 1 | (c) |
| «otot» | `physio_session` | 1 | (c) |
| «outstation» | `extra_task` | 1 | (c) |
| «padam» | `lift_chat` | 1 | (c) |
| «pagi-pagi» | `pantry_banter` | 1 | (c) |
| «pakar» | `family_dinner` | 1 | (c) |
| «pakej» | `gym_membership` | 1 | (c) |
| «palang» | `visitor_parking` | 1 | (c) |
| «pandai» | `price_haggle` | 1 | (c) |
| «pandang» | `family_dinner`, `new_joiner` | 1 | (c) |
| «pandu» | `hotel_checkin` | 1 | (c) |
| «panel» | `clinic_visit` | 1 | (c) |
| «panggilan» | `extra_task`, `meeting_room`, `noisy_renovation`, `phone_plan`, `weekend_plans`, `wifi_down` | 1 | (c) |
| «pangkat» | `azula_interview` | 1 | (c) |
| «pantri» | `azula_coffee`, `pantry_banter` | 1 | (b) L-0695 · ms-j-office-19 |
| «papan» | `azula_interview`, `jinx_board_game` | 1 | (c) |
| «paracetamol» | `clinic_visit` | 1 | (c) |
| «parkir» | `visitor_parking` | 1 | (c) |
| «parkir berganda» | `blocked_car` | 1 | (a) L-0795 |
| «parti» | `bbq_booking`, `jinx_fireworks`, `lift_chat`, `miku_karaoke`, `trio_surprise_party` | 1 | (b) L-0676 · ms-j-home-condo-28 |
| «pas» | `airport_checkin` | 1 | (c) |
| «pasal» | `azula_interview`, `blocked_car`, `borrowed_money`, `chatty_colleague`, `food_allergy`, `lift_chat`, `miku_karaoke` | 1 | (c) |
| «pasti» | `ceiling_leak`, `clinic_visit`, `gym_membership`, `handover_notes`, `jinx_demo_day`, `miku_sore_throat`, `standup_update`, `trio_road_trip`, `wedding_invite` | 1 | (c) |
| «pasukan» | `annual_leave`, `azula_coffee`, `azula_interview`, `azula_town_hall`, `chatty_colleague`, `family_dinner`, `mamak_lepak`, `meeting_disagree`, `meeting_room`, `miku_karaoke`, `new_joiner`, `pantry_banter` … (14 scenes) | 1 | (c) |
| «patung» | `trio_road_trip` | 1 | (c) |
| «pawagam» | `trio_movie_night` | 1 | (c) |
| «payah» | `grab_pickup`, `miku_market`, `wrong_order` | 1 | (c) |
| «payahlah» | `noisy_renovation` | 1 | (c) |
| «peduli» | `chatty_colleague` | 1 | (c) |
| «pegang» | `azula_interview`, `azula_speech`, `trio_movie_night` | 1 | (c) |
| «pegawai» | `card_blocked` | 1 | (c) |
| «pekan» | `azula_interview` | 1 | (c) |
| «pekat» | `mamak_order` | 1 | (c) |
| «pelabur» | `jinx_demo_day` | 1 | (c) |
| «pelan» | `azula_group_project`, `family_dinner`, `phone_plan`, `trio_road_trip` | 1 | (c) |
| «pelancaran» | `annual_leave`, `azula_coffee`, `meeting_disagree` | 1 | (a) L-0823 |
| «pelancaran awal» | `meeting_disagree` | 2 | (a) L-0844 |
| «pelanggan» | `azula_group_project`, `azula_interview`, `azula_restaurant`, `feedback_junior`, `handover_notes`, `jinx_late_parts`, `meeting_disagree`, `meeting_room`, `sick_day`, `standup_update`, `wifi_down` | 1 | (c) |
| «pelayan» | `azula_restaurant`, `mamak_lepak`, `mamak_order`, `wrong_order` | 1 | (c) |
| «pelik» | `trio_road_trip` | 1 | (c) |
| «pemanggil» | `card_blocked` | 1 | (c) |
| «pemasa» | `azula_interview` | 1 | (c) |
| «pemasaran» | `azula_town_hall`, `meeting_disagree`, `new_joiner`, `team_dinner` | 1 | (c) |
| «pembaharuan» | `phone_plan` | 1 | (c) |
| «pembantu» | `clinic_visit`, `jinx_demo_day`, `miku_sore_throat`, `return_item`, `shoe_size` | 1 | (c) |
| «pembawa» | `barking_dog` | 1 | (c) |
| «pembekal» | `jinx_late_parts` | 1 | (a) L-0869 |
| «pembentangan» | `azula_group_project` | 1 | (c) |
| «pembesar» | `phone_plan` | 1 | (c) |
| «pemeriksaan» | `dentist_booking` | 1 | (a) L-0770 |
| «pemetik» | `family_dinner` | 1 | (c) |
| «pemula» | `jinx_fireworks` | 1 | (c) |
| «pemutar» | `jinx_demo_day` | 1 | (c) |
| «pencetak» | `new_joiner` | 1 | (c) |
| «pencuci» | `family_dinner` | 1 | (c) |
| «pendapat» | `azula_speech`, `miku_encore`, `trio_movie_night` | 1 | (c) |
| «penduduk» | `jinx_fireworks` | 1 | (c) |
| «penemu» | `azula_interview` | 1 | (c) |
| «penerangan» | `how_to_play` | 1 | (c) |
| «penerbangan» | `airport_checkin` | 1 | (c) |
| «pengantin» | `wedding_invite` | 1 | (a) L-0870 |
| «pengarah» | `new_joiner`, `standup_update` | 1 | (c) |
| «pengasas» | `jinx_fireworks`, `missed_bus` | 1 | (c) |
| «pengerusi» | `azula_coffee`, `azula_speech`, `azula_town_hall`, `meeting_disagree`, `new_joiner` | 1 | (c) |
| «penggera» | `trio_surprise_party` | 1 | (c) |
| «pengguna» | `azula_coffee` | 2 | (c) |
| «penghala» | `wifi_down` | 1 | (a) L-0796 |
| «penghantaran» | `jinx_demo_day`, `lift_chat` | 1 | (c) |
| «penghawa» | `aircon_repair` | 1 | (c) |
| «penghujung» | `how_to_play` | 1 | (c) |
| «pengunjung» | `jinx_demo_day` | 1 | (c) |
| «pengurusan» | `ceiling_leak`, `lift_chat` | 1 | (c) |
| «penilai» | `how_to_play` | 1 | (c) |
| «penimbang» | `airport_checkin` | 1 | (c) |
| «penipu» | `card_blocked` | 1 | (c) |
| «pentas» | `azula_town_hall` | 1 | (c) |
| «penting» | `azula_group_project`, `azula_town_hall`, `blood_test`, `dentist_booking`, `handover_notes`, `how_to_play`, `miku_sore_throat`, `pharmacy_advice`, `physio_session`, `post_parcel`, `report_deadline`, `sick_day` | 1 | (c) |
| «penulisan» | `azula_group_project` | 1 | (c) |
| «penyanyi» | `miku_sore_throat` | 1 | (c) |
| «penyanyinya» | `miku_encore`, `miku_market`, `miku_sore_throat` | 1 | (c) |
| «penyelesaian» | `airport_checkin`, `food_allergy`, `phone_plan` | 1 | (c) |
| «peperiksaan» | `jinx_library` | 1 | (c) |
| «perai» | `miku_market` | 1 | (c) |
| «perak» | `grab_pickup` | 1 | (c) |
| «peranan» | `family_dinner` | 1 | (c) |
| «peraturan» | `jinx_board_game`, `missed_bus`, `new_neighbour` | 1 | (c) |
| «peraturannya» | `jinx_board_game` | 1 | (c) |
| «perbualan» | `grab_ride_chat`, `how_to_play` | 1 | (c) |
| «percaya» | `moving_out` | 1 | (c) |
| «percayalah» | `jinx_demo_day`, `moving_out` | 1 | (c) |
| «percuma» | `miku_karaoke`, `phone_plan`, `wrong_order` | 1 | (c) |
| «percutian» | `chatty_colleague` | 1 | (c) |
| «perfeksionis» | `azula_interview` | 1 | (c) |
| «perhentian» | `ask_directions` | 1 | (c) |
| «periksa» | `ceiling_leak`, `clinic_visit`, `jinx_bike_shop`, `moving_out` | 1 | (c) |
| «perjalanan» | `grab_pickup`, `jinx_bike_shop`, `jinx_demo_day`, `trio_road_trip` | 1 | (b) L-0600 · ms-j-daily-life-11 |
| «perjanjian» | `moving_out` | 1 | (c) |
| «perkara» | `azula_coffee`, `azula_group_project`, `azula_speech`, `bbq_booking`, `chatty_colleague`, `feedback_junior`, `guardhouse_parcel`, `handover_notes`, `hotel_checkin`, `jinx_late_parts`, `lost_wallet`, `miku_sore_throat` … (14 scenes) | 1 | (c) |
| «perkataan» | `aircon_repair`, `airport_checkin`, `azula_coffee`, `azula_group_project`, `azula_interview`, `azula_restaurant`, `barking_dog`, `bbq_booking`, `blocked_car`, `blood_test`, `borrowed_money`, `card_blocked` … (58 scenes) | 1 | (c) |
| «perlahan-lahan» | `lost_wallet` | 1 | (c) |
| «perlukan» | `card_blocked`, `clinic_visit`, `extra_task`, `jinx_late_parts`, `meeting_disagree`, `miku_karaoke`, `sick_day` | 1 | (c) |
| «perlukannya» | `chatty_colleague`, `clinic_registration` | 1 | (c) |
| «permainan» | `how_to_play`, `jinx_board_game` | 1 | (c) |
| «permintaan» | `card_blocked`, `hotel_checkin`, `jinx_fireworks` | 1 | (c) |
| «permohonan» | `azula_restaurant`, `blocked_car` | 1 | (c) |
| «permulaan» | `how_to_play`, `jinx_demo_day`, `missed_bus`, `price_haggle` | 1 | (c) |
| «perniagaan» | `azula_interview` | 2 | (c) |
| «perpustakaan» | `jinx_library` | 1 | (c) |
| «persembahan» | `miku_sore_throat` | 1 | (c) |
| «pertandingan» | `pantry_banter` | 1 | (c) |
| «pertukaran» | `airport_checkin` | 1 | (c) |
| «peruncitan» | `azula_interview` | 2 | (a) L-0906 |
| «pesakit» | `clinic_registration` | 1 | (c) |
| «pesan» | `azula_restaurant`, `food_allergy`, `jinx_bike_shop`, `mamak_lepak`, `mamak_order`, `miku_drinks_run`, `trio_surprise_party`, `wrong_order` | 1 | (c) |
| «pesanan» | `jinx_late_parts`, `miku_drinks_run`, `trio_surprise_party`, `wrong_order` | 1 | (b) L-0601 · ms-j-daily-life-12 |
| «pesawat» | `airport_checkin` | 1 | (c) |
| «petak» | `jinx_board_game`, `visitor_parking` | 1 | (c) |
| «petik» | `family_dinner` | 1 | (c) |
| «pihak» | `barking_dog`, `ceiling_leak`, `report_deadline`, `wedding_invite` | 1 | (c) |
| «pin» | `card_blocked` | 1 | (b) L-0610 · ms-j-daily-life-21 |
| «pindahkan» | `airport_checkin`, `missed_bus`, `moving_out` | 1 | (c) |
| «plag» | `wifi_down` | 2 | (c) |
| «platform» | `ask_directions`, `missed_bus` | 1 | (c) |
| «polis» | `noisy_renovation` | 1 | (c) |
| «polisi» | `azula_town_hall`, `missed_bus`, `return_item`, `trio_road_trip` | 1 | (c) |
| «ponteng» | `wedding_invite` | 1 | (c) |
| «pos» | `post_parcel` | 1 | (c) |
| «pos laut» | `post_parcel` | 1 | (a) L-0745 |
| «pos udara» | `post_parcel` | 1 | (b) L-0607 · ms-j-daily-life-18 |
| «prabayar» | `phone_plan` | 1 | (a) L-0746 |
| «prestasi» | `azula_group_project` | 1 | (c) |
| «produk» | `annual_leave`, `azula_coffee` | 1 | (c) |
| «profesional» | `azula_interview` | 1 | (c) |
| «projek» | `jinx_bike_shop`, `mamak_lepak`, `standup_update` | 1 | (c) |
| «puas» | `azula_group_project` | 1 | (c) |
| «puasa» | `blood_test` | 1 | (b) L-0643 · ms-j-health-17 |
| «puji» | `azula_speech`, `borrowed_money`, `feedback_junior` | 1 | (c) |
| «pujian» | `azula_restaurant`, `azula_speech` | 1 | (c) |
| «puncanya» | `jinx_bike_shop` | 1 | (c) |
| «punya» | `lost_wallet`, `miku_drinks_run` | 1 | (c) |
| «pusat» | `grab_ride_chat`, `miku_karaoke`, `phone_plan`, `return_item` | 1 | (c) |
| «pusing» | `new_joiner` | 1 | (c) |
| «pustakawan» | `jinx_library` | 1 | (c) |
| «putus» | `aircon_repair`, `annual_leave`, `monday_catchup` | 1 | (c) |
| «radio» | `miku_encore`, `trio_road_trip` | 1 | (c) |
| «rahsia» | `mamak_lepak` | 1 | (c) |
| «ramen» | `chatty_colleague`, `grab_ride_chat` | 1 | (c) |
| «rancak» | `mamak_lepak` | 1 | (c) |
| «rancang» | `family_dinner`, `jinx_library`, `trio_road_trip`, `trio_surprise_party` | 1 | (c) |
| «rapat» | `family_dinner` | 1 | (c) |
| «raptai» | `miku_drinks_run` | 1 | (a) L-0872 |
| «rata» | `mamak_lepak` | 1 | (c) |
| «rawak» | `how_to_play` | 1 | (c) |
| «raya» | `card_blocked` | 1 | (c) |
| «regangan» | `physio_session` | 1 | (c) |
| «rehatkan» | `miku_sore_throat` | 1 | (c) |
| «rehatlah» | `sick_day` | 1 | (c) |
| «reka» | `azula_group_project` | 1 | (c) |
| «rekod» | `moving_out` | 1 | (c) |
| «relaks» | `blocked_car`, `pantry_banter` | 1 | (c) |
| «renung» | `azula_interview` | 1 | (c) |
| «resit» | `return_item` | 1 | (b) L-0603 · ms-j-daily-life-14 |
| «restoran» | `azula_restaurant`, `food_allergy`, `team_dinner` | 1 | (c) |
| «ringkas» | `azula_interview`, `azula_restaurant`, `standup_update` | 1 | (c) |
| «ringkasan» | `meeting_disagree` | 1 | (c) |
| «rintis» | `azula_town_hall` | 1 | (a) L-0845 |
| «robot» | `missed_bus` | 1 | (c) |
| «roket» | `jinx_bike_shop` | 1 | (c) |
| «ruang» | `barking_dog` | 1 | (c) |
| «rujuk» | `handover_notes` | 2 | (c) |
| «rumus» | `family_dinner`, `trio_road_trip` | 1 | (c) |
| «rumuskan» | `aircon_repair`, `azula_town_hall`, `moving_out` | 1 | (c) |
| «sabar» | `borrowed_money`, `card_blocked`, `guardhouse_parcel` | 1 | (c) |
| «sahkan» | `annual_leave`, `azula_town_hall`, `borrowed_money`, `ceiling_leak`, `grab_pickup`, `jinx_bike_shop`, `price_haggle`, `trio_surprise_party` | 1 | (c) |
| «sajalah» | `report_deadline` | 1 | (c) |
| «salah» | `azula_group_project`, `azula_interview`, `azula_restaurant`, `blood_test`, `card_blocked`, `feedback_junior`, `grab_pickup`, `hotel_checkin`, `how_to_play`, `jinx_library`, `mamak_order`, `meeting_disagree` … (20 scenes) | 1 | (c) |
| «salah faham» | `azula_restaurant`, `moving_out` | 1 | (a) L-0747 |
| «salahkan» | `azula_restaurant`, `miku_market` | 1 | (c) |
| «salam» | `how_to_play`, `new_neighbour`, `noisy_renovation` | 1 | (c) |
| «salinkan» | `annual_leave` | 1 | (c) |
| «salur» | `aircon_repair` | 1 | (c) |
| «sambut» | `new_joiner` | 1 | (c) |
| «sampah» | `new_neighbour` | 1 | (b) L-0669 · ms-j-home-condo-21 |
| «sangat-sangat» | `grab_pickup` | 1 | (c) |
| «sanggup» | `barking_dog`, `missed_bus` | 1 | (c) |
| «sangka» | `jinx_board_game` | 1 | (c) |
| «santai» | `pantry_banter` | 1 | (c) |
| «saringan» | `blood_test` | 1 | (c) |
| «sate» | `food_allergy` | 1 | (c) |
| «satu-satu» | `visitor_parking` | 1 | (c) |
| «satu-satunya» | `trio_movie_night` | 1 | (c) |
| «saudari» | `report_deadline` | 1 | (c) |
| «sebagai» | `azula_town_hall`, `how_to_play`, `lift_chat` | 1 | (c) |
| «sebahagian» | `azula_town_hall`, `new_joiner` | 1 | (c) |
| «sebaik» | `report_deadline`, `wifi_down` | 1 | (c) |
| «sebanyak» | `price_haggle` | 1 | (c) |
| «sebelah-sebelah» | `trio_movie_night` | 1 | (c) |
| «sebelahkan» | `trio_road_trip` | 1 | (c) |
| «sebelum saya terlupa» | `chatty_colleague` | 1 | (a) L-0825 |
| «sebenar» | `azula_interview`, `how_to_play`, `lift_chat` | 1 | (c) |
| «sebenarnya» | `aircon_repair`, `azula_group_project`, `azula_town_hall`, `blood_test`, `borrowed_money`, `extra_task`, `jinx_bike_shop`, `jinx_demo_day`, `jinx_library`, `noisy_renovation`, `pharmacy_advice`, `trio_road_trip` | 1 | (c) |
| «sebut» | `azula_group_project`, `azula_interview`, `azula_restaurant`, `azula_speech`, `barking_dog`, `bbq_booking`, `clinic_registration`, `dentist_booking`, `food_allergy`, `handover_notes`, `how_to_play`, `jinx_board_game` … (22 scenes) | 1 | (c) |
| «secara» | `azula_town_hall`, `card_blocked`, `trio_road_trip` | 1 | (c) |
| «secawan» | `mamak_order` | 1 | (c) |
| «secepat» | `azula_town_hall` | 1 | (c) |
| «secukupnya» | `clinic_visit` | 1 | (c) |
| «sedangkan» | `azula_restaurant` | 2 | (a) L-0908 |
| «sedap-sedap» | `miku_drinks_run` | 1 | (c) |
| «sedia» | `azula_interview`, `food_allergy`, `how_to_play`, `jinx_board_game`, `meeting_room`, `miku_encore`, `miku_karaoke` | 1 | (c) |
| «sediakan» | `azula_group_project`, `azula_interview`, `miku_encore` | 1 | (c) |
| «segera» | `card_blocked` | 1 | (b) L-0612 · ms-j-daily-life-23 |
| «sehala» | `grab_pickup` | 1 | (b) L-0594 · ms-j-daily-life-05 |
| «sehelai» | `return_item` | 1 | (c) |
| «sehingga» | `gym_membership` | 1 | (c) |
| «sejam» | `azula_interview`, `ceiling_leak`, `feedback_junior`, `jinx_fireworks`, `new_joiner` | 1 | (c) |
| «sejurus» | `standup_update` | 2 | (a) L-0756 |
| «sekat» | `card_blocked` | 1 | (c) |
| «sekatan» | `card_blocked` | 1 | (c) |
| «sekeliling» | `grab_ride_chat` | 1 | (c) |
| «sekitar» | `gym_membership`, `lost_wallet`, `physio_session` | 1 | (c) |
| «sekotak» | `blocked_car`, `post_parcel` | 1 | (c) |
| «sekurang-kurangnya» | `azula_group_project`, `extra_task`, `monday_catchup` | 1 | (c) |
| «selama» | `azula_interview`, `blood_test`, `card_blocked`, `ceiling_leak`, `gym_membership`, `jinx_board_game`, `trio_movie_night`, `wifi_down` | 1 | (c) |
| «selesai» | `azula_restaurant`, `lift_chat` | 1 | (c) |
| «seluruh» | `lift_chat`, `miku_encore` | 1 | (c) |
| «semakan» | `how_to_play` | 1 | (c) |
| «sembuh» | `sick_day` | 1 | (c) |
| «seminit» | `wifi_down` | 2 | (c) |
| «semoga» | `grab_ride_chat`, `meeting_room`, `moving_out`, `report_deadline` | 1 | (c) |
| «semoga cepat sembuh» | `clinic_visit`, `pharmacy_advice`, `sick_day` | 1 | (b) L-0637 · ms-j-health-11 |
| «sempat» | `blocked_car`, `chatty_colleague`, `feedback_junior` | 1 | (c) |
| «sempurna» | `azula_group_project`, `azula_restaurant`, `azula_speech`, `miku_drinks_run`, `miku_market`, `trio_surprise_party` | 1 | (c) |
| «semula» | `azula_interview`, `azula_restaurant`, `azula_speech`, `bbq_booking`, `blood_test`, `ceiling_leak`, `clinic_visit`, `dentist_booking`, `feedback_junior`, `guardhouse_parcel`, `jinx_board_game`, `lift_chat` … (19 scenes) | 1 | (c) |
| «senaman» | `blood_test` | 1 | (c) |
| «senarai» | `chatty_colleague`, `handover_notes`, `miku_encore`, `miku_karaoke`, `miku_market` | 1 | (c) |
| «senarai lagu» | `miku_encore` | 1 | (b) L-0706 · ms-j-social-05 |
| «sendiri» | `azula_group_project`, `azula_interview`, `azula_restaurant`, `card_blocked`, `food_allergy`, `how_to_play`, `jinx_bike_shop`, `jinx_board_game`, `jinx_fireworks`, `jinx_library`, `lift_chat`, `pharmacy_advice` … (13 scenes) | 1 | (c) |
| «sengaja» | `card_blocked` | 1 | (c) |
| «sengih» | `family_dinner` | 1 | (c) |
| «sentuh» | `trio_road_trip` | 1 | (c) |
| «senyap» | `azula_speech`, `azula_town_hall`, `barking_dog`, `bbq_booking`, `grab_pickup`, `hotel_checkin`, `jinx_fireworks`, `jinx_library`, `new_joiner`, `standup_update` | 1 | (b) L-0593 · ms-j-daily-life-04 |
| «senyuman» | `jinx_fireworks` | 1 | (c) |
| «seorang» | `airport_checkin`, `ask_directions`, `azula_group_project`, `azula_interview`, `barking_dog`, `card_blocked`, `clinic_registration`, `family_dinner`, `jinx_board_game`, `jinx_library`, `mamak_order`, `miku_karaoke` … (14 scenes) | 1 | (c) |
| «sepanjang» | `barking_dog`, `family_dinner`, `hotel_checkin`, `miku_drinks_run`, `trio_road_trip`, `visitor_parking` | 1 | (c) |
| «separuh jalan» | `miku_karaoke` | 1 | (a) L-0826 |
| «sepasang» | `shoe_size` | 1 | (c) |
| «sepatutnya» | `jinx_late_parts` | 1 | (c) |
| «serah tugas» | `annual_leave` | 2 | (a) L-0827 |
| «serahan» | `annual_leave`, `sick_day` | 1 | (c) |
| «serentak» | `trio_road_trip` | 1 | (c) |
| «serius» | `pantry_banter` | 1 | (c) |
| «seriusnya» | `pantry_banter` | 1 | (c) |
| «seronok-seronok» | `annual_leave` | 1 | (c) |
| «serumah» | `mamak_lepak` | 1 | (c) |
| «servis» | `aircon_repair` | 1 | (c) |
| «sesat» | `ask_directions` | 1 | (c) |
| «seseorang» | `trio_road_trip`, `trio_surprise_party` | 1 | (c) |
| «sesiapa» | `azula_restaurant`, `trio_surprise_party` | 1 | (c) |
| «sesuatu» | `azula_speech`, `barking_dog`, `blocked_car`, `family_dinner`, `feedback_junior`, `grab_ride_chat`, `handover_notes`, `how_to_play`, `jinx_late_parts`, `lift_chat`, `meeting_disagree`, `miku_encore` … (19 scenes) | 1 | (c) |
| «setahu saya» | `clinic_visit` | 1 | (a) L-0771 |
| «setahun» | `azula_interview`, `grab_ride_chat` | 1 | (c) |
| «setimbun» | `jinx_fireworks` | 1 | (c) |
| «siang» | `barking_dog` | 1 | (c) |
| «siapkan» | `feedback_junior`, `jinx_bike_shop`, `sick_day` | 1 | (c) |
| «sifat» | `azula_group_project` | 1 | (c) |
| «sifu» | `how_to_play` | 1 | (a) L-0915 |
| «silakan» | `azula_coffee`, `azula_interview`, `azula_restaurant`, `clinic_visit` | 1 | (b) L-0701 · ms-j-office-25 |
| «silap» | `lift_chat` | 1 | (c) |
| «simpan tempat» | `wedding_invite` | 1 | (b) L-0692 · ms-j-office-16 |
| «sistem» | `airport_checkin`, `annual_leave`, `gym_membership`, `phone_plan` | 1 | (c) |
| «situasi» | `ceiling_leak` | 1 | (c) |
| «skala» | `physio_session` | 1 | (c) |
| «skru» | `jinx_demo_day` | 1 | (c) |
| «snek» | `jinx_library` | 1 | (c) |
| «solo» | `miku_karaoke` | 1 | (c) |
| «sopan» | `aircon_repair`, `airport_checkin`, `azula_speech`, `azula_town_hall`, `ceiling_leak`, `extra_task`, `food_allergy`, `grab_ride_chat`, `mamak_order`, `meeting_disagree`, `miku_market`, `missed_bus` … (16 scenes) | 1 | (c) |
| «sori» | `grab_pickup`, `mamak_order` | 1 | (c) |
| «staf» | `airport_checkin`, `meeting_disagree` | 1 | (c) |
| «steamboat» | `miku_market` | 1 | (c) |
| «stesen minyak» | `grab_ride_chat` | 1 | (b) L-0616 · ms-j-daily-life-27 |
| «stik» | `azula_restaurant` | 1 | (c) |
| «stok» | `shoe_size` | 1 | (a) L-0750 |
| «stop» | `azula_group_project`, `chatty_colleague`, `grab_ride_chat`, `gym_membership`, `jinx_demo_day`, `noisy_renovation`, `trio_road_trip` | 1 | (c) |
| «suara» | `how_to_play`, `jinx_library`, `miku_drinks_run`, `miku_karaoke`, `miku_sore_throat`, `phone_plan` | 1 | (c) |
| «suaranya» | `miku_karaoke` | 2 | (c) |
| «suasana» | `mamak_order` | 1 | (c) |
| «sukarelawan» | `miku_encore` | 1 | (c) |
| «sumbat» | `pharmacy_advice` | 1 | (c) |
| «sungguh» | `wedding_invite` | 2 | (c) |
| «suruh» | `azula_restaurant`, `card_blocked`, `ceiling_leak`, `team_dinner` | 1 | (c) |
| «susu» | `mamak_order`, `miku_drinks_run` | 1 | (c) |
| «susulan» | `barking_dog`, `standup_update` | 1 | (a) L-0830 |
| «susun» | `annual_leave`, `ask_directions`, `azula_coffee`, `azula_speech`, `azula_town_hall`, `ceiling_leak`, `chatty_colleague`, `extra_task`, `family_dinner`, `mamak_lepak`, `meeting_disagree`, `miku_encore` … (22 scenes) | 1 | (c) |
| «syabas» | `azula_speech` | 1 | (c) |
| «syarat» | `extra_task`, `jinx_bike_shop`, `jinx_fireworks`, `meeting_room`, `wifi_down` | 1 | (c) |
| «syaratnya» | `wedding_invite` | 1 | (c) |
| «tahan» | `jinx_demo_day` | 1 | (c) |
| «tahap» | `how_to_play`, `miku_drinks_run` | 1 | (c) |
| «tahniah» | `mamak_lepak` | 1 | (c) |
| «tahunan» | `azula_town_hall`, `blood_test` | 1 | (c) |
| «tajam» | `physio_session` | 1 | (c) |
| «tajuk» | `feedback_junior` | 1 | (c) |
| «takkan» | `blocked_car` | 2 | (c) |
| «taklah» | `post_parcel` | 1 | (c) |
| «tamat» | `bbq_booking`, `how_to_play`, `phone_plan` | 1 | (c) |
| «tamat tempoh» | `post_parcel` | 2 | (a) L-0751 |
| «tamatkan» | `grab_ride_chat`, `how_to_play`, `miku_market` | 1 | (c) |
| «tambahan» | `hotel_checkin`, `phone_plan` | 1 | (c) |
| «tambang» | `airport_checkin` | 1 | (c) |
| «tanah» | `food_allergy` | 1 | (c) |
| «tanda» | `grab_ride_chat` | 1 | (c) |
| «tanda harga» | `price_haggle` | 1 | (b) L-0622 · ms-j-daily-life-33 |
| «tangkap layar» | `phone_plan` | 1 | (b) L-0617 · ms-j-daily-life-28 |
| «tangki» | `trio_road_trip` | 1 | (c) |
| «tanpa» | `azula_restaurant`, `blood_test`, `food_allergy`, `mamak_order`, `miku_market`, `standup_update`, `trio_surprise_party`, `wrong_order` | 1 | (c) |
| «tanpa ais» | `miku_drinks_run` | 1 | (b) L-0719 · ms-j-social-18 |
| «tatabahasa» | `how_to_play` | 1 | (c) |
| «tau» | `phone_plan`, `weekend_plans` | 1 | (c) |
| «tauhu» | `miku_market` | 1 | (c) |
| «tawaran» | `gym_membership`, `price_haggle` | 1 | (c) |
| «tawarkan» | `azula_interview`, `lift_chat`, `miku_karaoke` | 1 | (c) |
| «tea» | `miku_drinks_run` | 1 | (c) |
| «tegas» | `azula_interview`, `new_joiner` | 1 | (c) |
| «tegur» | `airport_checkin`, `missed_bus`, `wedding_invite`, `wrong_order` | 1 | (c) |
| «teka» | `azula_speech`, `card_blocked`, `ceiling_leak`, `clinic_visit`, `dentist_booking`, `extra_task`, `family_dinner`, `grab_pickup`, `hotel_checkin`, `how_to_play`, `jinx_fireworks`, `mamak_order` … (24 scenes) | 1 | (b) L-0590 · ms-j-daily-life-01 |
| «tekaan» | `clinic_visit`, `how_to_play`, `trio_road_trip` | 1 | (c) |
| «teks» | `azula_group_project`, `feedback_junior`, `how_to_play` | 1 | (c) |
| «tempahkan» | `dentist_booking` | 1 | (c) |
| «tempat kerja» | `blocked_car`, `ceiling_leak`, `physio_session` | 1 | (b) L-0657 · ms-j-home-condo-09 |
| «temu» | `azula_interview` | 1 | (c) |
| «tenang» | `azula_restaurant`, `card_blocked`, `handover_notes` | 1 | (c) |
| «tenangkan» | `feedback_junior` | 1 | (c) |
| «tengoklah» | `team_dinner` | 1 | (c) |
| «tentang» | `annual_leave`, `azula_interview`, `azula_town_hall`, `blocked_car`, `card_blocked`, `clinic_visit`, `handover_notes`, `how_to_play`, `jinx_demo_day`, `jinx_fireworks`, `jinx_late_parts`, `mamak_lepak` … (19 scenes) | 1 | (c) |
| «tentu» | `family_dinner`, `jinx_demo_day`, `trio_movie_night`, `trio_surprise_party` | 1 | (c) |
| «tentunya» | `miku_karaoke` | 1 | (c) |
| «tepat» | `airport_checkin`, `azula_speech`, `azula_town_hall`, `blood_test`, `family_dinner`, `grab_ride_chat`, `hotel_checkin`, `jinx_late_parts`, `noisy_renovation`, `return_item`, `standup_update`, `trio_road_trip` … (13 scenes) | 1 | (b) L-0712 · ms-j-social-11 |
| «tepatnya» | `physio_session` | 1 | (b) L-0712 · ms-j-social-11 |
| «tepi» | `trio_movie_night`, `trio_road_trip` | 1 | (c) |
| «tepuk» | `azula_speech`, `jinx_board_game`, `monday_catchup` | 1 | (c) |
| «terakhir» | `azula_interview`, `card_blocked`, `family_dinner`, `handover_notes`, `mamak_lepak`, `miku_encore` | 1 | (c) |
| «terang» | `family_dinner` | 1 | (c) |
| «terangkan» | `clinic_visit`, `jinx_demo_day`, `lost_wallet`, `miku_sore_throat`, `missed_bus`, `trio_road_trip` | 1 | (c) |
| «terasa» | `barking_dog`, `standup_update` | 1 | (c) |
| «teratur» | `family_dinner` | 2 | (c) |
| «terbalik» | `aircon_repair`, `airport_checkin`, `clinic_registration` | 1 | (c) |
| «terbang» | `jinx_demo_day` | 1 | (c) |
| «terbaru» | `miku_karaoke` | 1 | (c) |
| «terbawa-bawa» | `chatty_colleague` | 1 | (a) L-0910 |
| «tercampur» | `moving_out` | 1 | (c) |
| «terhenti» | `new_joiner` | 1 | (c) |
| «terima» | `blood_test`, `chatty_colleague`, `lost_wallet`, `mamak_lepak`, `meeting_room`, `pantry_banter` | 1 | (c) |
| «terkejut» | `trio_surprise_party` | 1 | (c) |
| «termasuk» | `aircon_repair` | 1 | (a) L-0913 |
| «terminal» | `missed_bus` | 1 | (c) |
| «terpaksa» | `moving_out` | 1 | (c) |
| «terpulang» | `blood_test` | 1 | (c) |
| «tersalah» | `lift_chat` | 2 | (c) |
| «tertera» | `moving_out` | 2 | (c) |
| «tertinggi» | `azula_restaurant` | 1 | (c) |
| «tertulis» | `airport_checkin` | 1 | (c) |
| «teruk» | `blocked_car`, `blood_test`, `feedback_junior`, `food_allergy`, `hotel_checkin`, `physio_session`, `return_item`, `weekend_plans` | 1 | (c) |
| «teruskan» | `feedback_junior`, `monday_catchup` | 1 | (a) L-0877 |
| «tetap» | `aircon_repair`, `azula_interview`, `jinx_demo_day`, `pantry_banter` | 1 | (c) |
| «tiada» | `azula_coffee`, `azula_group_project`, `azula_speech`, `blood_test`, `clinic_visit`, `dentist_booking`, `family_dinner`, `food_allergy`, `grab_pickup`, `grab_ride_chat`, `gym_membership`, `handover_notes` … (27 scenes) | 1 | (c) |
| «tiba» | `miku_drinks_run`, `trio_surprise_party` | 1 | (c) |
| «tiba-tiba» | `jinx_fireworks` | 1 | (c) |
| «tik-tik» | `jinx_fireworks` | 1 | (c) |
| «timbul» | `handover_notes` | 2 | (a) L-0833 |
| «tingkat atas» | `ceiling_leak`, `jinx_library` | 1 | (b) L-0659 · ms-j-home-condo-11 |
| «tinjauan» | `standup_update` | 1 | (a) L-0835 |
| «titis» | `aircon_repair` | 1 | (c) |
| «tolonglah» | `miku_karaoke`, `trio_road_trip` | 1 | (c) |
| «tong» | `new_neighbour` | 1 | (b) L-0671 · ms-j-home-condo-23 |
| «tonton» | `how_to_play`, `phone_plan` | 1 | (c) |
| «topeng» | `jinx_late_parts` | 1 | (c) |
| «topik» | `chatty_colleague` | 1 | (c) |
| «topiknya» | `chatty_colleague` | 1 | (c) |
| «town hall» | `azula_town_hall` | 1 | (a) L-0836 |
| «tren» | `azula_speech`, `lost_wallet`, `phone_plan` | 1 | (c) |
| «tuduh» | `wrong_order` | 1 | (c) |
| «tugas» | `annual_leave`, `sick_day` | 1 | (c) |
| «tukang» | `azula_restaurant`, `bbq_booking`, `wrong_order` | 1 | (c) |
| «tumpuannya» | `jinx_library` | 1 | (c) |
| «tunjuk» | `airport_checkin`, `annual_leave`, `azula_interview`, `barking_dog`, `chatty_colleague`, `feedback_junior`, `gym_membership`, `how_to_play`, `jinx_bike_shop`, `monday_catchup`, `pantry_banter`, `phone_plan` … (14 scenes) | 1 | (c) |
| «tunjuk jalan» | `ask_directions` | 1 | (b) L-0624 · ms-j-daily-life-35 |
| «tutorial» | `how_to_play` | 1 | (c) |
| «ubah» | `blood_test`, `food_allergy` | 1 | (c) |
| «ubah suai» | `feedback_junior`, `noisy_renovation` | 1 | (b) L-0664 · ms-j-home-condo-16 |
| «ucap» | `airport_checkin`, `annual_leave`, `ask_directions`, `azula_restaurant`, `barking_dog`, `bbq_booking`, `blocked_car`, `blood_test`, `clinic_registration`, `grab_pickup`, `guardhouse_parcel`, `how_to_play` … (27 scenes) | 1 | (c) |
| «ucapan» | `azula_speech`, `azula_town_hall`, `grab_pickup`, `lift_chat`, `meeting_room`, `new_joiner` | 1 | (c) |
| «udara» | `jinx_demo_day`, `post_parcel` | 1 | (c) |
| «uji» | `azula_coffee` | 1 | (c) |
| «ujian» | `azula_coffee`, `blood_test`, `how_to_play`, `meeting_disagree` | 1 | (c) |
| «ukuran» | `azula_group_project` | 1 | (c) |
| «ulang» | `ask_directions`, `ceiling_leak`, `clinic_visit`, `handover_notes`, `jinx_board_game`, `jinx_library`, `meeting_disagree`, `miku_drinks_run`, `miku_sore_throat`, `pharmacy_advice`, `physio_session`, `visitor_parking` | 1 | (c) |
| «umumkan» | `meeting_disagree` | 1 | (c) |
| «urus» | `trio_road_trip` | 1 | (c) |
| «uruskan» | `azula_restaurant`, `family_dinner`, `jinx_fireworks`, `sick_day`, `trio_surprise_party` | 1 | (c) |
| «urutan» | `annual_leave`, `ask_directions`, `azula_coffee`, `azula_speech`, `ceiling_leak`, `extra_task`, `family_dinner`, `how_to_play`, `mamak_lepak`, `meeting_disagree`, `miku_encore`, `moving_out` … (18 scenes) | 1 | (c) |
| «utama» | `azula_coffee`, `azula_speech`, `feedback_junior`, `how_to_play`, `miku_sore_throat` | 1 | (c) |
| «utamanya» | `azula_speech` | 1 | (c) |
| «versi» | `jinx_late_parts`, `pharmacy_advice` | 1 | (c) |
| «versi akhir» | `report_deadline` | 1 | (b) L-0681 · ms-j-office-05 |
| «video» | `how_to_play`, `jinx_library`, `phone_plan`, `weekend_plans` | 1 | (c) |
| «wajar» | `jinx_demo_day` | 2 | (c) |
| «waktu puncak» | `gym_membership` | 1 | (a) L-0773 |
| «well-done» | `azula_restaurant` | 1 | (c) |
| «wujud» | `post_parcel` | 1 | (c) |
| «yakin» | `azula_speech` | 2 | (c) |
| «yay» | `wedding_invite` | 1 | (c) |
| «yeay» | `miku_karaoke`, `trio_road_trip` | 1 | (c) |
| «yelah» | `jinx_board_game`, `jinx_library` | 1 | (c) |
| «yesss» | `family_dinner` | 1 | (c) |
| «yuran» | `gym_membership` | 1 | (b) L-0640 · ms-j-health-14 |
| «zaman» | `azula_interview` | 1 | (c) |

## Group (c): words with no ledger row, for your approval as bridge-only rows

**848 words**, grouped by the pack where the word appears in most scenes (ties go to the first pack in the order below); "also in" lists the other packs. The meanings are my glosses from the scene context, **not checked against Kamus Dewan**. Examples are the shortest line in a scene of that pack that has the word on its own; long lines are shortened with "…". A mark in the last column points to the flags section. Packs: daily-life (182), health (53), home-condo (93), office (133), social (367), tutorial (20).

### daily-life (182 words)

| Word | Meaning | Example (scene) | Scenes | Also in | Flag |
| --- | --- | --- | ---: | --- | :-: |
| «akui» | admit, acknowledge | Perjalanan habis dengan baik. Anda akui masalah, minta maaf sekali dan ucap terima kasih. (`grab_pickup`) | 2 | home-condo |  |
| «amboi» | exclamation of mock surprise | Amboi, cakaplah "maaf" dulu. (`ask_directions`) | 1 | — |  |
| «anggap» | assume, regard as | Erm... saya anggap itu ya? (`shoe_size`) | 2 | social |  |
| «apa-apalah» | whatever (dismissive) | Apa-apalah. (`post_parcel`) | 1 | — |  |
| «asingkan» | set aside, separate | Okey, saya asingkan. (`food_allergy`) | 1 | — |  |
| «atm» | ATM, cash machine | Pagi tadi ada tiga kali PIN salah di mesin ATM, jadi kad itu disekat untuk keselamatan. (`card_blocked`) | 1 | — |  |
| «bagasi» | baggage, luggage | Beg awak 23 kilo. Hadnya 20. Caj lebihan bagasi RM150. (`airport_checkin`) | 1 | — |  |
| «baguslah» | good, great (bagus + -lah) | Baguslah. Hati-hati! (`ask_directions`) | 2 | home-condo |  |
| «baharu» | new | Mesej baharu masuk. (`grab_pickup`) | 15 | health, home-condo, office, social |  |
| «bajet» | budget | Ya. Saya perlu banyak data. Bajet saya RM50. (`phone_plan`) | 2 | — |  |
| «bantu» | help | Hai, boleh saya bantu? (`return_item`) | 14 | health, home-condo, social |  |
| «beli-belah» | shopping | Selepas pusat beli-belah (`grab_ride_chat`) | 3 | — |  |
| «benarkan» | allow | Maaf, tak boleh. Sistem tak benarkan. (`airport_checkin`) | 1 | — |  |
| «berakhir» | end (with) | Untuk keselamatan, boleh berikan empat digit terakhir kad anda? Terima kasih, kad yang berakhir dengan 4821. (`card_blocked`) | 1 | — |  |
| «betulkan» | correct, fix | Anda betulkan kesilapan dengan sopan, dan suasana kekal mesra. (`mamak_order`) | 3 | social |  |
| «bisnes» | business | …laki di sebelah anda dalam barisan sedang baca majalah bisnes. Di kulit depan ada pengasas syarikat permulaan, Jinx, den… (`missed_bus`) | 1 | — |  |
| «boss» | boss (informal address) | Nah, boss! (`wrong_order`) | 2 | home-condo |  |
| «brek» | brake | Pemandu tekan brek kuat-kuat. Kereta di belakang bunyikan hon. (`grab_ride_chat`) | 1 | — |  |
| «buang» | throw away | Oh ya, maaf! Saya buang. Dan teh tarik percuma untuk boss, okey? (`wrong_order`) | 2 | home-condo |  |
| «buatan» | made ("buatan tangan" = handmade) | Pandai pilih! Buatan tangan. RM80. (`price_haggle`) | 2 | social |  |
| «bucu» | corner | Pukul 10 malam. Anda dan seorang kawan duduk di sebuah kedai mamak yang sibuk, di meja 12 (nombornya ada di bucu meja). (`mamak_order`) | 1 | — |  |
| «bukti» | evidence, proof | Anda cakap apa yang salah, tunjuk bukti, dan minta satu penyelesaian yang jelas. (`phone_plan`) | 4 | home-condo, social |  |
| «bunyikan» | sound, make ring (the horn) | Pemandu tekan brek kuat-kuat. Kereta di belakang bunyikan hon. (`grab_ride_chat`) | 1 | — |  |
| «bye» | bye | Bye. (`grab_ride_chat`) | 2 | social |  |
| «caj» | charge, fee | Okey. Bas seterusnya pukul 11.30. Caj tukar RM10. (`missed_bus`) | 7 | health, home-condo, social |  |
| «cakaplah» | say it (cakap + -lah) | Amboi, cakaplah "maaf" dulu. (`ask_directions`) | 3 | office, social |  |
| «cepat-cepat» | quickly, hurriedly | Ada lima belas minit lagi. Anda cepat-cepat turun. (`hotel_checkin`) | 1 | — |  |
| «daftarkan» | register (something) | Jadi, saya daftarkan sekarang? (`phone_plan`) | 2 | health |  |
| «data» | data | Murah... untuk panggilan atau data? (`phone_plan`) | 2 | office |  |
| «debit» | debit | Helo, kad debit saya tak boleh guna. Tadi kedai tolak kad saya. (`card_blocked`) | 1 | — |  |
| «digit» | digit | Untuk keselamatan, boleh berikan empat digit terakhir kad anda? Terima kasih, kad yang berakhir dengan 4821. (`card_blocked`) | 1 | — |  |
| «diperbaharui» | be renewed | Kalau begitu, pelan RM45: 60GB sebulan. Pelan ini diperbaharui setiap 1 haribulan. (`phone_plan`) | 1 | — |  |
| «ditetapkan» | be fixed, be set | Itu harga yang ditetapkan, maaf. (`airport_checkin`) | 1 | — |  |
| «e-hailing» | e-hailing (ride-hailing) | Anda dalam kereta e-hailing ke satu mesyuarat. Pejabat anda ialah bangunan biru yang tinggi, betul-betul selepas stesen minyak. (`grab_ride_chat`) | 1 | — |  |
| «ekspres» | express | Terminal bas. Bas ekspres anda ke Pulau Pinang pukul 10 pagi sudah jalan lima minit lalu. Jalan sangat sesak. (`missed_bus`) | 1 | — |  |
| «faktanya» | the fact is | Anda sopan, tapi anda tak biar "sikit saja" ubah faktanya. (`food_allergy`) | 1 | — |  |
| «fon» | phone; headphones (here "fon" = font on the screen) | Wah, fon telinga percuma! (`phone_plan`) | 2 | social |  |
| «gaduh» | quarrel, argue | Gaduh dengan juruwang. (`card_blocked`) | 2 | home-condo |  |
| «ganda» | fold, times ("dua kali ganda" = double) | Fon telinga itu menarik, tapi RM99 dua kali ganda bajet saya. Pelan data apa yang terbaik bawah RM50? (`phone_plan`) | 1 | — |  |
| «gb» | GB (gigabyte) | Data saya tak jalan. Tapi saya ada 35GB lagi. Tengok. (`phone_plan`) | 1 | — |  |
| «geleng» | shake (one's head) | Anda ketuk tingkap. Lelaki di dalam geleng kepala. Itu bukan kereta anda. (`grab_pickup`) | 1 | — |  |
| «had» | limit | Lebih kurang 4 kilo, jadi kalau saya pindahkan 3 kilo buku, kedua-dua beg tepat pada had. Boleh begitu? (`airport_checkin`) | 3 | home-condo, social |  |
| «hadnya» | its limit | Beg awak 23 kilo. Hadnya 20. Caj lebihan bagasi RM150. (`airport_checkin`) | 1 | — |  |
| «hah» | hah? (interjection) | Hah? (`ask_directions`) | 3 | health |  |
| «hal» | matter ("tak ada hal" = no problem) | Tak ada hal, bos. (`grab_pickup`) | 1 | — |  |
| «halau» | chase away, drive off | Sori bos, Pintu A jalan sehala. Saya tak boleh berhenti situ, nanti pengawal halau. (`grab_pickup`) | 1 | — |  |
| «hanya» | only | Hanya ada putih (`shoe_size`) | 3 | health, office |  |
| «haribulan» | day of the month, date | 1 haribulan (`phone_plan`) | 4 | health, office, social |  |
| «hatilah» | as in "suka hatilah": suit yourself | Suka hatilah. (`shoe_size`) | 2 | — |  |
| «hon» | horn | Pemandu tekan brek kuat-kuat. Kereta di belakang bunyikan hon. (`grab_ride_chat`) | 3 | home-condo, social |  |
| «hujung» | end, tip | Tiada masalah. Bilik 1208, di tingkat dua belas, di hujung koridor. Sangat senyap. (`hotel_checkin`) | 1 | — |  |
| «istimewa» | special | Kami dapat banyak dompet. Ada apa-apa yang istimewa? (`lost_wallet`) | 1 | — |  |
| «itulah» | that's it, that's the one | VBK 2391. Itulah kereta anda. (`grab_pickup`) | 3 | social, tutorial |  |
| «jaket» | jacket | Terima kasih! Semoga seronok di Osaka. Jangan lupa beli jaket tebal! (`grab_ride_chat`) | 1 | — |  |
| «jerit» | shout | Aiyo, tak payah jerit, boss... (`wrong_order`) | 1 | — |  |
| «juruwang» | cashier | Gaduh dengan juruwang. (`card_blocked`) | 1 | — |  |
| «kacang» | nut, peanut, bean | Tak nak kacang. (`food_allergy`) | 1 | — |  |
| «kanvas» | canvas | Pasar malam. Anda suka sebuah beg kanvas di satu gerai. Tiada tanda harga. Bajet anda lebih kurang RM60. (`price_haggle`) | 1 | — |  |
| «kastam» | customs | Okey, isi borang kastam ni: barang apa, berapa banyak, dan nilainya. (`post_parcel`) | 1 | — |  |
| «kawasan» | area | Anda baru pindah ke kawasan ini. Anda perlu ke stesen LRT, tapi bateri telefon habis. Ada seorang mak cik di perhentian bas. (`ask_directions`) | 3 | home-condo, social |  |
| «kebanyakan» | most, mostly | Hmm, kebanyakan dompet memang biasa. Warna? Apa di dalam? (`lost_wallet`) | 1 | — |  |
| «kedua-dua» | both | Lebih kurang 4 kilo, jadi kalau saya pindahkan 3 kilo buku, kedua-dua beg tepat pada had. Boleh begitu? (`airport_checkin`) | 2 | home-condo |  |
| «kejap» | a moment (spoken, for "sekejap") | Oh, Pintu A? Tak apa, tunggu kejap. (`grab_pickup`) | 1 | — |  |
| «kekal» | remain, stay | Anda ambil jalan tengah, sahkan harga, dan kekal mesra. (`price_haggle`) | 5 | home-condo, social |  |
| «keluarkan» | take out | RM150? Mahal. Boleh saya keluarkan sikit barang? (`airport_checkin`) | 1 | — |  |
| «kerani» | clerk | Anda nak hantar sekotak makanan ringan dan buku kepada keluarga di Jepun. Di pejabat pos, teka apa kerani akan tanya dulu. (`post_parcel`) | 1 | — |  |
| «keselamatan» | safety, security | Pagi tadi ada tiga kali PIN salah di mesin ATM, jadi kad itu disekat untuk keselamatan. (`card_blocked`) | 2 | social |  |
| «kesian» | pity, poor thing (spoken) | Sori ya, sana tak boleh berhenti. Kesian bos jalan jauh. (`grab_pickup`) | 1 | — |  |
| «kesilapan» | mistake | Anda betulkan kesilapan dengan sopan, dan suasana kekal mesra. (`mamak_order`) | 1 | — |  |
| «kesulitan» | inconvenience | Maaf atas kesulitan. Saya semak sekarang. (`card_blocked`) | 2 | home-condo | ⚑ |
| «kilogram» | kilogram | …g. Syarikat penerbangan tambang murah anda benarkan 20 kilogram bagasi daftar masuk. Beg anda 23 kilogram. Di dalamnya a… (`airport_checkin`) | 1 | — |  |
| «kini» | now, at present | Anda mula jalan. Rancangan yang kabur kini jadi satu tempat jumpa yang jelas. (`grab_pickup`) | 2 | social |  |
| «kira-kira» | about, roughly | Pos udara atau pos laut? Pos udara kira-kira seminggu, RM98. Pos laut kira-kira dua bulan, RM45. (`post_parcel`) | 2 | social |  |
| «kod» | code | Encik, sabar. Beri kod itu saja. (`card_blocked`) | 1 | — |  |
| «koridor» | corridor | Tiada masalah. Bilik 1208, di tingkat dua belas, di hujung koridor. Sangat senyap. (`hotel_checkin`) | 3 | home-condo, office |  |
| «kualiti» | quality | RM80 sudah murah, bos. Kualiti bagus. (`price_haggle`) | 2 | — |  |
| «kuat-kuat» | loudly, hard | Pemandu tekan brek kuat-kuat. Kereta di belakang bunyikan hon. (`grab_ride_chat`) | 3 | home-condo, social |  |
| «lawan» | fight, oppose | Anda terangkan dalam satu ayat, tak lawan peraturan, dan minta apa yang dia boleh buat. (`missed_bus`) | 2 | social |  |
| «lepaskan» | let go, release | Boleh lepaskan saja kali ini? (`airport_checkin`) | 3 | home-condo, office |  |
| «lokasi» | location | Pemandu senyap sekejap. Anda sudah cakap lokasi anda dengan jelas dan cepat. (`grab_pickup`) | 1 | — |  |
| «lorong» | lane | Ah, ya, ya! Nasib baik awak cakap. Lorong kiri, okey. (`grab_ride_chat`) | 1 | — |  |
| «majalah» | magazine | …RM10. Lelaki di sebelah anda dalam barisan sedang baca majalah bisnes. Di kulit depan ada pengasas syarikat permulaan, J… (`missed_bus`) | 1 | — |  |
| «makin» | more and more (spoken, for "semakin") | Stesen minyak makin dekat. (`grab_ride_chat`) | 1 | — |  |
| «mall» | shopping mall | Mana-mana? Mall ni besar sangat, bos. (`grab_pickup`) | 1 | — | ⚑ |
| «mana» | where, which | LRT mana? (`ask_directions`) | 15 | health, home-condo, office, social |  |
| «mana-mana» | anywhere, any | Mana-mana pun boleh. (`grab_pickup`) | 1 | — |  |
| «mee» | noodles | Mee goreng, tak pedas (`wrong_order`) | 1 | — |  |
| «melalui» | through, via | Saya tidak selesa memberi PIN melalui telefon. Saya akan telefon nombor pada kad saya. (`card_blocked`) | 1 | — |  |
| «memberi» | give | Saya tidak selesa memberi PIN melalui telefon. Saya akan telefon nombor pada kad saya. (`card_blocked`) | 1 | — |  |
| «menangis» | cry | RM20?! Alamak, awak nak saya menangis? (`price_haggle`) | 1 | — |  |
| «mesin» | machine | Pagi tadi ada tiga kali PIN salah di mesin ATM, jadi kad itu disekat untuk keselamatan. (`card_blocked`) | 2 | office |  |
| «mesra» | friendly | Anda ambil jalan tengah, sahkan harga, dan kekal mesra. (`price_haggle`) | 9 | home-condo, office, social |  |
| «musim» | season | Tahun depan saya nak pergi jumpa dia. Musim sejuk sana sejuk sangat ke? Saya tak ada jaket tebal... (`grab_ride_chat`) | 1 | — |  |
| «nanas» | pineapple | Nasi goreng nanas (`food_allergy`) | 1 | — |  |
| «nasib» | luck, fate ("nasib baik" = luckily) | Ah, ya, ya! Nasib baik awak cakap. Lorong kiri, okey. (`grab_ride_chat`) | 2 | home-condo |  |
| «nilainya» | its value | Okey, isi borang kastam ni: barang apa, berapa banyak, dan nilainya. (`post_parcel`) | 1 | — |  |
| «okeylah» | okay then | Hmm. Okeylah. (`ask_directions`) | 2 | office |  |
| «pandai» | clever, good at | Pandai pilih! Buatan tangan. RM80. (`price_haggle`) | 1 | — |  |
| «pandu» | drive | Berapa lama anda pandu kereta. (`hotel_checkin`) | 1 | — |  |
| «pas» | pass ("pas masuk" = boarding pass) | Pintu berapa yang tertulis pada pas masuk anda? (`airport_checkin`) | 1 | — |  |
| «payah» | difficult ("tak payah" = no need to) | Aiyo, tak payah jerit, boss... (`wrong_order`) | 3 | social |  |
| «pegawai» | officer, official | berapa lama pegawai suruh tunggu? (`card_blocked`) | 1 | — |  |
| «pekat» | thick, strong (of tea) | Lima minit kemudian, pelayan bawa makanan anda dan secawan teh pekat tanpa susu. Itu teh O, bukan teh tarik. (`mamak_order`) | 1 | — |  |
| «pelayan» | waiter, server | Teka apa pelayan akan tanya. (`mamak_order`) | 4 | social |  |
| «pemanggil» | caller | Pemanggil itu letak telefon. Anda telefon nombor pada kad, dan bank kata: mereka tak pernah telefon anda. (`card_blocked`) | 1 | — |  |
| «pembaharuan» | renewal | Bila tarikh pembaharuan pelan anda? (`phone_plan`) | 1 | — |  |
| «pembantu» | assistant ("pembantu klinik" = clinic assistant) | Pembantu kedai itu datang semula dengan sebuah kotak. (`shoe_size`) | 5 | health, social |  |
| «pembesar» | amplifier ("pembesar suara" = loudspeaker) | Sebuah kedai telefon di pusat beli-belah. Pembesar suara sedang main lagu baharu Miku, kali ketiga dalam sepuluh minit.… (`phone_plan`) | 1 | — |  |
| «penerbangan» | flight | Maaf. Penerbangan saya di Pintu 12. Sekarang di mana? (`airport_checkin`) | 1 | — |  |
| «pengasas» | founder | …barisan sedang baca majalah bisnes. Di kulit depan ada pengasas syarikat permulaan, Jinx, dengan lengan robot. (`missed_bus`) | 2 | social |  |
| «penimbang» | weighing scale | Letak atas penimbang, ya. (`airport_checkin`) | 1 | — |  |
| «penipu» | cheat, fraudster | Penipu! (`card_blocked`) | 1 | — |  |
| «penyelesaian» | solution | Anda cadangkan penyelesaian, beri nombor, dan semak sama ada okey. (`airport_checkin`) | 3 | — |  |
| «perak» | silver (colour) | Myvi warna perak, nombor plat VBK 2391. (`grab_pickup`) | 1 | — |  |
| «peraturan» | rule, regulation | Saya faham, tapi saya tak boleh. Itu peraturan. (`missed_bus`) | 3 | home-condo, social |  |
| «perbualan» | conversation | Anda tamatkan perbualan dengan mesra dan ingat sesuatu yang dia cerita. (`grab_ride_chat`) | 2 | tutorial |  |
| «percuma» | free of charge | Wah, fon telinga percuma! (`phone_plan`) | 3 | social |  |
| «perhentian» | stop ("perhentian bas" = bus stop) | Anda baru pindah ke kawasan ini. Anda perlu ke stesen LRT, tapi bateri telefon habis. Ada seorang mak cik di perhentian bas. (`ask_directions`) | 1 | — |  |
| «perlahan-lahan» | slowly | Hilang di mana? Perlahan-lahan, ya. (`lost_wallet`) | 1 | — |  |
| «permintaan» | request | Latih permintaan ini. Bina ayat satu demi satu perkataan. (`card_blocked`) | 3 | social |  |
| «permulaan» | beginning | Di pasar malam, harga pertama selalunya cuma permulaan. Cuba tawar. (`price_haggle`) | 4 | social, tutorial |  |
| «pertukaran» | change, exchange | Empat puluh minit kemudian, di Pintu 12, skrin tunjuk: PERTUKARAN PINTU. Ada pengumuman, tapi susah dengar. (`airport_checkin`) | 1 | — |  |
| «pesawat» | aircraft | Tepat 20. Bagus. Ini pas masuk awak. Pintu 12, naik pesawat pukul 9.40. (`airport_checkin`) | 1 | — | ⚑ |
| «pindahkan» | move, transfer | Adil. Kalau begitu, boleh saya pindahkan tiket ke bas seterusnya? Saya sanggup bayar caj kecil. (`missed_bus`) | 3 | home-condo |  |
| «platform» | platform | Platform 7. Terima kasih banyak! (`missed_bus`) | 2 | — |  |
| «polisi» | policy | Maaf, tiada bayaran balik kalau terlepas bas. Polisi. (`missed_bus`) | 4 | office, social |  |
| «pos» | post, mail | Pos udara, ya. (`post_parcel`) | 1 | — |  |
| «punya» | belonging to ("orang lain punya" = someone else's; spoken) | itu orang lain punya. Semak nota anda. (`lost_wallet`) | 2 | social |  |
| «pusat» | centre | Selepas pusat beli-belah (`grab_ride_chat`) | 4 | social |  |
| «ramen» | ramen | Makanannya pula! Setiap malam dia hantar gambar ramen. Saya lapar dah ni. (`grab_ride_chat`) | 2 | office |  |
| «raya» | big ("pasar raya" = supermarket) | tadi, di pasar raya. (`card_blocked`) | 1 | — |  |
| «restoran» | restaurant | Restoran Thai dengan rakan sekerja. Anda alah kepada kacang tanah: sikit pun boleh buat tekak anda bengkak. (`food_allergy`) | 3 | office, social |  |
| «robot» | robot | …n ada pengasas syarikat permulaan, Jinx, dengan lengan robot. (`missed_bus`) | 1 | — |  |
| «sabar» | patient | Encik, sabar. Beri kod itu saja. (`card_blocked`) | 3 | home-condo, social |  |
| «sangat-sangat» | very very much | Maaf sangat-sangat. Saya betul-betul minta maaf. Maaf, saya buat susah. (`grab_pickup`) | 1 | — |  |
| «sanggup» | willing, dare to | Adil. Kalau begitu, boleh saya pindahkan tiket ke bas seterusnya? Saya sanggup bayar caj kecil. (`missed_bus`) | 2 | home-condo |  |
| «sate» | satay | Sate (`food_allergy`) | 1 | — |  |
| «sebanyak» | as much as | Tak sebanyak itu. Semak nota anda. (`price_haggle`) | 1 | — |  |
| «secara» | in the manner of ("secara khusus" = specifically) | pagi tadi anda tekan PIN lama secara tak sengaja. (`card_blocked`) | 3 | office, social |  |
| «secawan» | a cup of | Lima minit kemudian, pelayan bawa makanan anda dan secawan teh pekat tanpa susu. Itu teh O, bukan teh tarik. (`mamak_order`) | 1 | — |  |
| «sehelai» | one piece (of clothing) | Semalam anda beli sehelai baju di pusat beli-belah. Di rumah, baju itu kecil sangat. Hari ini anda bawa balik ke kedai.… (`return_item`) | 1 | — |  |
| «sekat» | block | Bank awak sekat kad saya! Baiki sekarang. (`card_blocked`) | 1 | — |  |
| «sekatan» | block, restriction | Tolong buka sekatan kad ini. (`card_blocked`) | 1 | — |  |
| «sekeliling» | around | Anda tengok sekeliling. Tiada masjid di sini. Semak nota anda. (`grab_ride_chat`) | 1 | — |  |
| «sekotak» | a box of | Anda nak hantar sekotak makanan ringan dan buku kepada keluarga di Jepun. Di pejabat pos, teka apa kerani akan tanya dulu. (`post_parcel`) | 2 | home-condo |  |
| «sengaja» | on purpose | pagi tadi anda tekan PIN lama secara tak sengaja. (`card_blocked`) | 1 | — |  |
| «sepasang» | a pair of | Anda suka sepasang kasut sukan putih. Anda cuba saiz 41, tapi kecil. (`shoe_size`) | 1 | — |  |
| «sesat» | lost | Betul ke? Ramai orang sesat di sini. (`ask_directions`) | 1 | — |  |
| «setahun» | a year | Saya dari Jepun, tapi dah setahun tinggal di KL. (`grab_ride_chat`) | 2 | social |  |
| «sistem» | system | Maaf, tak boleh. Sistem tak benarkan. (`airport_checkin`) | 4 | health, office |  |
| «sopan» | polite | Anda sopan, tapi anda tak biar "sikit saja" ubah faktanya. (`food_allergy`) | 16 | home-condo, office, social |  |
| «sori» | sorry (spoken) | Oh, sori! (`mamak_order`) | 2 | — |  |
| «staf» | staff | Ya, Pintu 12, dan sekarang ia sudah tukar. Anda tanya seorang staf. (`airport_checkin`) | 2 | office |  |
| «suasana» | atmosphere, mood | Anda betulkan kesilapan dengan sopan, dan suasana kekal mesra. (`mamak_order`) | 1 | — |  |
| «suruh» | tell (someone to), order | berapa lama pegawai suruh tunggu? (`card_blocked`) | 4 | home-condo, office, social |  |
| «susu» | milk | Lima minit kemudian, pelayan bawa makanan anda dan secawan teh pekat tanpa susu. Itu teh O, bukan teh tarik. (`mamak_order`) | 2 | social |  |
| «taklah» | not really (spoken) | Taklah, yang murah tu lambat. Dua bulan. (`post_parcel`) | 1 | — |  |
| «tamat» | end, finish | 1 haribulan, ya. Jadi pelan itu tak patut tamat. Saya betulkan sekarang. (`phone_plan`) | 3 | home-condo, tutorial |  |
| «tamatkan» | end (something) | Anda tamatkan perbualan dengan mesra dan ingat sesuatu yang dia cerita. (`grab_ride_chat`) | 3 | social, tutorial |  |
| «tambahan» | additional | Ya, pukul 1 boleh, tiada caj tambahan. Selamat bercuti! (`hotel_checkin`) | 2 | — |  |
| «tambang» | fare | Lapangan terbang. Syarikat penerbangan tambang murah anda benarkan 20 kilogram bagasi daftar masuk. Beg anda 23 kilogram… (`airport_checkin`) | 1 | — |  |
| «tanah» | ground ("kacang tanah" = peanut) | Ya, tapi saya alah kacang tanah. Hidangan mana yang tiada kacang? (`food_allergy`) | 1 | — |  |
| «tanda» | sign, mark | Anda potong cakap dengan sopan, beri tanda tempat, dan cakap apa yang anda perlu. (`grab_ride_chat`) | 1 | — |  |
| «tanpa» | without | Boleh. Yang baharu, tanpa kacang, dan saya semak sendiri. (`food_allergy`) | 8 | health, office, social |  |
| «tau» | know (spoken, for "tahu") | Fon telinga percuma, tau! Kualiti sangat bagus! (`phone_plan`) | 2 | social |  |
| «tawaran» | offer | Anda tunjuk anda suka, beri tawaran yang adil, dan beri sebab. (`price_haggle`) | 2 | health |  |
| «tegur» | point out; reprimand | Anda tegur dengan sopan, tanya satu soalan yang jelas, dan ucap terima kasih. (`airport_checkin`) | 4 | social |  |
| «tenang» | calm | Anda tolak dengan tenang, beri sebab, dan pilih cara yang selamat. (`card_blocked`) | 3 | office, social |  |
| «terbalik» | upside down, reversed | Nombornya terbalik. Semak nota anda. (`airport_checkin`) | 3 | health, home-condo |  |
| «terminal» | terminal (bus terminal) | Terminal bas. Bas ekspres anda ke Pulau Pinang pukul 10 pagi sudah jalan lima minit lalu. Jalan sangat sesak. (`missed_bus`) | 1 | — |  |
| «tertulis» | written | Pintu berapa yang tertulis pada pas masuk anda? (`airport_checkin`) | 1 | — |  |
| «teruk» | bad, serious | Tak nak. Bilik teruk. (`hotel_checkin`) | 8 | health, home-condo, office, social |  |
| «tiada» | there is no, none | Tiada dompet merah. Semak nota anda. (`lost_wallet`) | 27 | health, home-condo, office, social |  |
| «tonton» | watch | Ya. Saya selalu tonton video dalam tren, jadi saya perlu banyak data. Bajet saya lebih kurang RM50. (`phone_plan`) | 2 | tutorial |  |
| «tren» | train | Dompet saya hilang dalam tren pagi tadi. (`lost_wallet`) | 3 | social |  |
| «tuduh» | accuse | Anda sebut apa yang salah tanpa tuduh orang, sebut apa yang anda pesan, dan pilih satu cara yang jelas. (`wrong_order`) | 1 | — |  |
| «tukang» | craftsman, worker ("tukang masak" = cook) | Okey, tak pedas, saya sendiri cakap dengan tukang masak. Maaf ya! (`wrong_order`) | 3 | home-condo, social |  |
| «tunjuk» | show | Rosak macam mana? Boleh tunjuk? (`phone_plan`) | 14 | health, home-condo, office, social, tutorial |  |
| «ubah» | change | Anda sopan, tapi anda tak biar "sikit saja" ubah faktanya. (`food_allergy`) | 2 | health |  |
| «ucap» | say, express | Anda ucap terima kasih untuk apa yang dia buat. (`ask_directions`) | 27 | health, home-condo, office, social, tutorial |  |
| «udara» | air | Pos udara, ya. (`post_parcel`) | 2 | social |  |
| «wujud» | exist | Hmm, nombor tu tak wujud. (`post_parcel`) | 1 | — |  |

### health (53 words)

| Word | Meaning | Example (scene) | Scenes | Also in | Flag |
| --- | --- | --- | ---: | --- | :-: |
| «agak» | rather, quite | Mari saya periksa... Tekak awak agak merah. Nampaknya jangkitan tekak. Saya beri antibiotik. (`clinic_visit`) | 7 | home-condo, office, social, tutorial |  |
| «ahli» | member; specialist | …a. Paling teruk waktu petang. Doktor hantar anda jumpa ahli fisioterapi. (`physio_session`) | 1 | — |  |
| «babak» | scene (of a play) | Dalam babak ini, nama keluarga anda Tanaka. Anda sebut sekali. (`dentist_booking`) | 2 | tutorial |  |
| «bayangkan» | imagine | Pada skala 0 hingga 10, teruk mana? 0 tiada sakit, 10 sakit paling teruk yang awak boleh bayangkan. (`physio_session`) | 2 | home-condo |  |
| «bekukan» | freeze (an account) | Tiada masalah. Kami boleh bekukan sehingga dua bulan. Cajnya RM20. (`gym_membership`) | 1 | — |  |
| «benar» | true, real | Anda cakap benar, tanya apa maksudnya, dan pilih langkah seterusnya yang jelas. (`blood_test`) | 2 | office |  |
| «bergoreng» | fried (of food) | …gak tinggi sedikit. Doktor cadangkan kurangkan makanan bergoreng, lebih bersenam, dan ujian semula dalam enam bulan. (`blood_test`) | 1 | — | ⚑ |
| «bila-bila» | any time ("bila-bila masa") | Ada dua pakej. Penuh: RM150 sebulan, bila-bila masa. Luar Waktu Puncak: RM90, tapi hanya sebelum 5 petang. (`gym_membership`) | 3 | social, tutorial |  |
| «cajnya» | the charge is | Tiada masalah. Kami boleh bekukan sehingga dua bulan. Cajnya RM20. (`gym_membership`) | 1 | — |  |
| «ceritakan» | tell (a story) | Sakit macam mana? Demam? Batuk? Ceritakan lagi. (`clinic_visit`) | 2 | social |  |
| «darah» | blood | …kan atau minum kecuali air selama 10 jam sebelum ujian darah. Pagi ini, tanpa fikir, anda minum kopi manis. (`blood_test`) | 1 | — |  |
| «ejaannya» | its spelling | Maaf, saya masih tak dapat ejaannya. (`dentist_booking`) | 2 | social |  |
| «ejakan» | spell (out) | Maaf, Tanaka dengan... T-A? Boleh ejakan? (`dentist_booking`) | 1 | — |  |
| «fisioterapi» | physiotherapy | …ling teruk waktu petang. Doktor hantar anda jumpa ahli fisioterapi. (`physio_session`) | 1 | — |  |
| «gim» | gym | Pakej Penuh, RM150 sebulan. Selamat datang ke gim kami! (`gym_membership`) | 1 | — |  |
| «glukosa» | glucose | Nanti bacaan glukosa mungkin salah, dan anda risau tanpa sebab. (`blood_test`) | 1 | — |  |
| «hendak» | want, wish to | Saya hendak jumpa doktor gigi. (`dentist_booking`) | 3 | daily-life |  |
| «huruf» | letter (of the alphabet) | Sekali lagi, huruf demi huruf? (`dentist_booking`) | 3 | home-condo, social |  |
| «ic» | IC (identity card) | IC atau pasport anda. (`clinic_visit`) | 3 | daily-life |  |
| «jururawat» | nurse | Dua puluh minit kemudian, seorang jururawat panggil satu nombor. (`clinic_registration`) | 1 | — |  |
| «keahlian» | membership | Hai, selamat datang! Berminat dengan keahlian? (`gym_membership`) | 1 | — |  |
| «kebanyakannya» | most of them | Keputusan awak kebanyakannya okey. Kolesterol awak agak tinggi sedikit. Doktor cadangkan kurangkan makanan bergoreng, le… (`blood_test`) | 3 | office, social |  |
| «kecuali» | except | …hatan tahunan. Surat itu kata: jangan makan atau minum kecuali air selama 10 jam sebelum ujian darah. Pagi ini, tanpa fi… (`blood_test`) | 2 | social |  |
| «kerap» | often | Berapa kerap anda perlu buat regangan itu? (`physio_session`) | 1 | — |  |
| «ketegangan» | tension | Terima kasih, itu sangat membantu. Ini ketegangan otot sebab duduk. Buat regangan ini: 10 kali, dua kali sehari. (`physio_session`) | 1 | — |  |
| «kolesterol» | cholesterol | Keputusan awak kebanyakannya okey. Kolesterol awak agak tinggi sedikit. Doktor cadangkan kurangkan makanan bergoreng, le… (`blood_test`) | 1 | — |  |
| «kurangkan» | reduce | …Kolesterol awak agak tinggi sedikit. Doktor cadangkan kurangkan makanan bergoreng, lebih bersenam, dan ujian semula dal… (`blood_test`) | 2 | office |  |
| «maksud» | meaning, what is meant | Maksud saya, syarikat yang bayar, atau awak bayar sendiri? (`clinic_visit`) | 2 | social |  |
| «memandu» | drive | Ah, saya memandu untuk kerja, jadi saya tak boleh mengantuk. Ada versi yang tidak menyebabkan rasa mengantuk? (`pharmacy_advice`) | 1 | — |  |
| «menyebabkan» | cause | Ah, saya memandu untuk kerja, jadi saya tak boleh mengantuk. Ada versi yang tidak menyebabkan rasa mengantuk? (`pharmacy_advice`) | 1 | — |  |
| «nampaknya» | it seems | Sekitar 5 waktu petang, mungkin 2 waktu pagi. Berjalan nampaknya melegakannya. (`physio_session`) | 3 | home-condo |  |
| «ngantuk» | sleepy (spoken, for "mengantuk") | Itu untuk ubat yang buat ngantuk. Semak nota anda. (`pharmacy_advice`) | 1 | — |  |
| «otot» | muscle | Terima kasih, itu sangat membantu. Ini ketegangan otot sebab duduk. Buat regangan ini: 10 kali, dua kali sehari. (`physio_session`) | 1 | — |  |
| «pakej» | package | Err, untuk pakej yang mana? (`gym_membership`) | 1 | — |  |
| «panel» | panel (a clinic on an insurance panel) | Panel ke bayar sendiri? (`clinic_visit`) | 1 | — |  |
| «paracetamol» | paracetamol | Bukan, empat kali tu maksimum untuk paracetamol. Antibiotik lain. (`clinic_visit`) | 1 | — |  |
| «penting» | important | Anda ulang arahan dan tanya satu soalan yang penting. (`physio_session`) | 12 | daily-life, office, social, tutorial |  |
| «perlukannya» | need it | Kami perlukannya untuk daftar pesakit baru. Semua orang bagi. (`clinic_registration`) | 2 | office |  |
| «pesakit» | patient | Kami perlukannya untuk daftar pesakit baru. Semua orang bagi. (`clinic_registration`) | 1 | — |  |
| «regangan» | stretch (exercise) | Berapa kerap anda perlu buat regangan itu? (`physio_session`) | 1 | — |  |
| «saringan» | screening | Syarikat anda bayar untuk saringan kesihatan tahunan. Surat itu kata: jangan makan atau minum kecuali air selama 10 jam… (`blood_test`) | 1 | — |  |
| «secukupnya» | enough | Okey, MC untuk hari ini dan esok. Berehat secukupnya, dan minum banyak air. (`clinic_visit`) | 1 | — |  |
| «sehingga» | until, up to | Tiada masalah. Kami boleh bekukan sehingga dua bulan. Cajnya RM20. (`gym_membership`) | 1 | — |  |
| «sekitar» | around (a time or place) | Sekitar 5 waktu petang, mungkin 2 waktu pagi. Berjalan nampaknya melegakannya. (`physio_session`) | 3 | daily-life |  |
| «senaman» | exercise | Tak perlu risau. Tiada ubat buat masa ini. Makan dan senaman dulu. (`blood_test`) | 1 | — |  |
| «skala» | scale | Pada skala 0 hingga 10, teruk mana? 0 tiada sakit, 10 sakit paling teruk yang awak boleh bayangkan. (`physio_session`) | 1 | — |  |
| «sumbat» | blocked | Saya batuk dan hidung sumbat. Sudah tiga hari. (`pharmacy_advice`) | 1 | — |  |
| «tahunan» | annual | Syarikat anda bayar untuk saringan kesihatan tahunan. Surat itu kata: jangan makan atau minum kecuali air selama 10 jam… (`blood_test`) | 2 | office |  |
| «tajam» | sharp | Regangan yang lembut itu bagus. Kalau sakit tajam, berhenti dan telefon saya. Dan bangun setiap jam di tempat kerja! (`physio_session`) | 1 | — |  |
| «tekaan» | guess | Anda tidak berpura-pura faham. Anda tanya, dan semak tekaan anda. (`clinic_visit`) | 3 | social, tutorial |  |
| «tempahkan» | book (for someone) | Hari ini penuh, tapi saya boleh tempahkan hari lain. (`dentist_booking`) | 1 | — |  |
| «terpulang» | up to you | Terpulang. Sekarang, atau hari lain? (`blood_test`) | 1 | — |  |
| «versi» | version | Ah, saya memandu untuk kerja, jadi saya tak boleh mengantuk. Ada versi yang tidak menyebabkan rasa mengantuk? (`pharmacy_advice`) | 2 | social |  |

### home-condo (93 words)

| Word | Meaning | Example (scene) | Scenes | Also in | Flag |
| --- | --- | --- | ---: | --- | :-: |
| «ah» | ah (interjection) | Ah... baguslah. (`lift_chat`) | 9 | daily-life, health, office, social |  |
| «aiyo» | oh dear (colloquial interjection) | Aiyo, saya tahu, saya tahu... (`noisy_renovation`) | 3 | daily-life |  |
| «akal» | reason, sense ("masuk akal" = makes sense) | Masuk akal; mungkin dia cuma sunyi. Kalau ada pembawa anjing berjalan waktu tengah hari, boleh membantu? Saya pun boleh… (`barking_dog`) | 2 | social |  |
| «alat» | tool, fitting | Jadi, servis dan alat salur air dulu. Itu RM270, betul? (`aircon_repair`) | 2 | social |  |
| «alihkan» | move, shift (something) | Encik memang betul, dan saya minta maaf kerana buat encik lewat. Ia takkan berulang. Saya alihkan sekarang. (`blocked_car`) | 1 | — |  |
| «angguk» | nod | Angguk saja dan tunggu lif. (`new_neighbour`) | 3 | office, social |  |
| «anjing» | dog | Anjing puan bising sangat. (`barking_dog`) | 1 | — | ⚑ |
| «apalah» | as in "tak apalah": never mind | Okey, tak apalah. (`barking_dog`) | 4 | office |  |
| «asa» | hope ("putus asa" = give up) | Encik Raju sudah ada di sini. Tanya apa yang termasuk sebelum putus asa. (`aircon_repair`) | 2 | office |  |
| «asyik» | keep on, engrossed | …tiap hari, dari pukul 9 hingga 6, anjing jiran sebelah asyik bising. Anda ketuk pintu Puan Lee pada pagi Sabtu. (`barking_dog`) | 1 | — |  |
| «ayah» | father | Hari Sabtu. Ayah anda telefon dari kereta. Ayah: Berapa lama kami boleh parkir? (`visitor_parking`) | 1 | — |  |
| «balasan» | return, in exchange ("sebagai balasan") | Anda ucap terima kasih untuk sesuatu yang khusus dan tawarkan sesuatu sebagai balasan. (`lift_chat`) | 1 | — |  |
| «bangunan» | building | Bangunan yang tinggi. (`guardhouse_parcel`) | 8 | daily-life, social |  |
| «bapa» | father ("ibu bapa" = parents) | Ibu bapa saya datang hari Sabtu. Boleh mereka parkir sini? (`visitor_parking`) | 1 | — |  |
| «baunya» | its smell | Lepas itu, parti durian di Tingkat 5 minggu lepas! Baunya sampai ke tempat letak kereta. (`lift_chat`) | 1 | — |  |
| «bbq» | BBQ, barbecue | Tempat BBQ. Sabtu. (`bbq_booking`) | 1 | — |  |
| «berada» | be located, be present | Maaf, saya berada di tempat kerja masa itu. Bolehkah datang selepas pukul 6 petang, atau pada pagi Sabtu? (`ceiling_leak`) | 1 | — |  |
| «berkali-kali» | many times over | …ke atas. Dua puluh minit kemudian, ada orang tekan hon berkali-kali. Itu Encik Hassan dari rumah sebelah. Dia sudah lewa… (`blocked_car`) | 1 | — |  |
| «berulang» | repeat, recur | Encik memang betul, dan saya minta maaf kerana buat encik lewat. Ia takkan berulang. Saya alihkan sekarang. (`blocked_car`) | 1 | — |  |
| «biasa» | usual, ordinary | Mahal? Ini harga biasa, bos. (`aircon_repair`) | 9 | daily-life, office, social |  |
| «bilangan» | number, count | Maaf, saya masih perlu bilangan orang dan masa tamat. (`bbq_booking`) | 1 | — |  |
| «bocor» | leak, leaky | Bangunan awak bocor. Baiki sekarang. (`ceiling_leak`) | 2 | — |  |
| «cabut» | pull out, unplug | Ya, saya sudah cabut plag selama seminit dan hidupkan semula dua kali, tapi lampu masih merah. (`wifi_down`) | 1 | — |  |
| «cadangkan» | suggest, propose | Cadangkan langkah pertama. Bina ayat satu demi satu perkataan. (`aircon_repair`) | 6 | daily-life, health, office |  |
| «cat» | paint | Saya tak kisah pasal cat itu. (`lift_chat`) | 2 | — |  |
| «chute» | (rubbish) chute | Maaf, saya kurang faham. Chute sampah, atau kitar semula? (`new_neighbour`) | 1 | — |  |
| «dingin» | cold ("penghawa dingin" = air-conditioner) | Penghawa dingin bilik tidur anda bocor: air titis ke lantai. Encik Raju, juruteknik, datang tengok. (`aircon_repair`) | 2 | tutorial |  |
| «durian» | durian | Lepas itu, parti durian di Tingkat 5 minggu lepas! Baunya sampai ke tempat letak kereta. (`lift_chat`) | 2 | social |  |
| «garang» | fierce, stern | Aiyo, tak payahlah garang sangat... (`noisy_renovation`) | 1 | — |  |
| «gas» | gas | RM450 untuk semua. Tapi gas mungkin tak perlu. (`aircon_repair`) | 1 | — |  |
| «hati» | heart; "murah hati" = generous | Puan Lee nampak terasa hati. Tunjuk anda faham dulu. (`barking_dog`) | 6 | daily-life, office, social |  |
| «helo» | hello | Oh, helo! Ada apa-apa masalah? (`barking_dog`) | 17 | daily-life, health, social, tutorial |  |
| «jambatan» | bridge (here: the "bridge" phrases technique) | Anda ketawa sama, guna jambatan ("oh ya") dan tanya soalan sebenar anda. (`lift_chat`) | 2 | office |  |
| «keadaan» | situation, condition | Gaduh pasal minit buat keadaan lebih teruk. Akui masalah itu. (`blocked_car`) | 1 | — |  |
| «kebaikannya» | their kindness | Anda minta maaf lagi, tanya tentang harinya, dan ucap terima kasih atas kebaikannya. (`blocked_car`) | 1 | — |  |
| «kelip-kelip» | blinking | …8 pagi tadi internet tak ada. Lampu pada penghala itu kelip-kelip merah. Anda telefon khidmat pelanggan MyNet. (`wifi_down`) | 1 | — |  |
| «kesan-kesan» | marks, traces | Hmm. Kesan-kesan di dinding ini. Saya terpaksa tolak RM800 untuk cat semula. (`moving_out`) | 1 | — |  |
| «ketawa» | laugh | Anda ketawa sama, guna jambatan ("oh ya") dan tanya soalan sebenar anda. (`lift_chat`) | 3 | office, social |  |
| «khidmat» | service ("khidmat pelanggan" = customer service) | Selamat petang, khidmat pelanggan MyNet. Boleh saya bantu? (`wifi_down`) | 1 | — |  |
| «kos» | cost | Ya, saya faham. Cuma saya nak tahu kos setiap bahagian sebelum buat keputusan. (`aircon_repair`) | 1 | — |  |
| «lalu» | past ("dua bulan lalu" = two months ago); then | Semasa keluar, anda lalu di pondok pengawal. (`visitor_parking`) | 5 | daily-life, office, social |  |
| «langkah» | step | Cadangkan langkah pertama. Bina ayat satu demi satu perkataan. (`aircon_repair`) | 6 | daily-life, health, social, tutorial |  |
| «maklumat» | information | Saya cuba, tapi saya perlu beberapa maklumat dulu. (`wifi_down`) | 4 | health |  |
| «maksimum» | maximum | "Tak ramai" itu berapa orang? Had maksimum 20. (`bbq_booking`) | 4 | daily-life, health |  |
| «malam-malam» | late at night | Maaf sangat ganggu malam-malam! Maaf sangat! (`new_neighbour`) | 1 | — |  |
| «mati» | dead; stopped working ("internet mati" = the internet is down) | Hai, internet rumah saya tak jalan. Ia mati pagi tadi. (`wifi_down`) | 1 | — |  |
| «membantu» | help | hari yang panjang untuk anjing. Jalan tengah hari itu membantu. (`barking_dog`) | 5 | daily-life, health, office |  |
| «membuang» | throw away | Maaf mengganggu. Boleh encik beritahu di mana saya perlu membuang sampah, dan bagaimana dengan kitar semula? (`new_neighbour`) | 1 | — |  |
| «misteri» | mystery | 12-3C: pintu Encik Hassan. Misteri selesai. (`lift_chat`) | 1 | — |  |
| «padam» | go out (of lights); erase | Lampu tempat letak kereta padam lagi. Kali ketiga bulan ini! (`lift_chat`) | 1 | — |  |
| «palang» | barrier (gate) | Pelawat parkir di petak V1 hingga V10. Maksimum 4 jam. Lepas itu, palang akan caj RM20. (`visitor_parking`) | 1 | — |  |
| «panggilan» | call (phone call) | Sebelum letak telefon, semak beberapa perkataan daripada panggilan ini. (`wifi_down`) | 6 | daily-life, office, social |  |
| «parkir» | parking | Parkir. Sabtu. (`visitor_parking`) | 1 | — | ⚑ |
| «payahlah» | no need (payah + -lah) | Tak apa, tak payahlah. (`noisy_renovation`) | 1 | — |  |
| «pembawa» | carrier | Awak sanggup? Baiknya awak. Saya akan tempah pembawa anjing untuk hari lain. (`barking_dog`) | 1 | — |  |
| «penghantaran» | delivery | Pintu mana yang ada dalam gambar penghantaran? (`lift_chat`) | 2 | social |  |
| «penghawa» | air ("penghawa dingin" = air-conditioner) | Penghawa dingin bilik tidur anda bocor: air titis ke lantai. Encik Raju, juruteknik, datang tengok. (`aircon_repair`) | 1 | — |  |
| «pengurusan» | management | Anda beri nombor unit apa kepada pejabat pengurusan? (`ceiling_leak`) | 2 | — |  |
| «percaya» | believe, trust | Percaya? Saya perlu tengok sesuatu. (`moving_out`) | 1 | — |  |
| «percayalah» | trust me (percaya + -lah) | Betul. Percayalah. (`moving_out`) | 2 | social |  |
| «periksa» | check, examine | Lepas dua hari, saya datang periksa lagi. (`ceiling_leak`) | 4 | health, social |  |
| «perjanjian» | agreement | Rumuskan perjanjian ini supaya tiada salah faham nanti. Susun ikut urutan. (`moving_out`) | 1 | — |  |
| «permohonan» | application, request ("permohonan maaf" = an apology) | Mungkin betul, tapi itu bukan permohonan maaf. (`blocked_car`) | 2 | social |  |
| «petak» | square (on a board) | Terima kasih sebab daftar kereta itu. Ibu bapa saya senang jumpa petak parkir. (`visitor_parking`) | 2 | social |  |
| «pihak» | party, side | Anda sebut kesannya pada anda, dengar, dan cadangkan sesuatu yang bantu kedua-dua pihak. (`barking_dog`) | 4 | office, social |  |
| «plag» | plug | Ya, saya sudah cabut plag selama seminit dan hidupkan semula dua kali, tapi lampu masih merah. (`wifi_down`) | 1 | — |  |
| «polis» | police | Telefon polis. (`noisy_renovation`) | 1 | — |  |
| «putus» | break off, cut ("putus asa" = give up) | Encik Raju sudah ada di sini. Tanya apa yang termasuk sebelum putus asa. (`aircon_repair`) | 3 | office, social |  |
| «rekod» | record | Terima kasih, Puan Ong. Boleh hantar itu dalam mesej, supaya kita berdua ada rekod? (`moving_out`) | 1 | — |  |
| «relaks» | relax | Relaks, lima minit saja. (`blocked_car`) | 2 | office |  |
| «ruang» | space, room | Anda beri laporan, ucap terima kasih kerana dia cepat buat sesuatu, dan buka ruang untuk lain kali. (`barking_dog`) | 1 | — |  |
| «rumuskan» | sum up | Anda rumuskan jumlah dan tarikh, kemudian minta dia tulis dalam mesej. (`moving_out`) | 3 | office |  |
| «salam» | greeting | Beri salam, kemudian sebut nama dan nombor unit. (`new_neighbour`) | 3 | tutorial |  |
| «salur» | pipe ("salur air" = water pipe) | Jadi, servis dan alat salur air dulu. Itu RM270, betul? (`aircon_repair`) | 1 | — |  |
| «satu-satu» | one by one | Perlahan sikit, bos. Satu-satu huruf. (`visitor_parking`) | 1 | — |  |
| «sebagai» | as | Anda ucap terima kasih untuk sesuatu yang khusus dan tawarkan sesuatu sebagai balasan. (`lift_chat`) | 3 | office, tutorial |  |
| «sebaik» | as good as ("sebaik mungkin" = as best as possible) | Kami akan cuba sebaik mungkin... (`wifi_down`) | 2 | office |  |
| «sebenar» | real, actual | Anda ketawa sama, guna jambatan ("oh ya") dan tanya soalan sebenar anda. (`lift_chat`) | 3 | social, tutorial |  |
| «selesai» | finished, settled | 12-3C: pintu Encik Hassan. Misteri selesai. (`lift_chat`) | 2 | social |  |
| «seluruh» | entire, whole | Awak dengar tak? Pengurusan nak cat semula seluruh bangunan. Warna merah jambu! Bayangkan! (`lift_chat`) | 2 | social |  |
| «seminit» | a minute | Ya, saya sudah cabut plag selama seminit dan hidupkan semula dua kali, tapi lampu masih merah. (`wifi_down`) | 1 | — |  |
| «semula» | again, anew | Sejam kemudian, Aini telefon anda semula. (`ceiling_leak`) | 19 | daily-life, health, office, social |  |
| «servis» | service | Jadi, servis dan alat salur air dulu. Itu RM270, betul? (`aircon_repair`) | 1 | — |  |
| «siang» | daytime | Helo, Puan Lee. Maaf ganggu. Anjing puan selalu bising waktu siang. (`barking_dog`) | 1 | — |  |
| «silap» | mistake | Merah jambu, wah! Oh ya, ada bungkusan saya sampai ke rumah encik tak? Silap hantar. (`lift_chat`) | 1 | — |  |
| «situasi» | situation | Sebelum dia pergi, semak beberapa perkataan untuk situasi ini. (`ceiling_leak`) | 1 | — |  |
| «takkan» | surely not; won't | Encik memang betul, dan saya minta maaf kerana buat encik lewat. Ia takkan berulang. Saya alihkan sekarang. (`blocked_car`) | 1 | — |  |
| «terasa» | feel; "terasa hati" = feel hurt | Puan Lee nampak terasa hati. Tunjuk anda faham dulu. (`barking_dog`) | 2 | office |  |
| «tercampur» | mixed up | Nombornya tercampur. Semak nota anda. (`moving_out`) | 1 | — |  |
| «terpaksa» | forced to, have to | Hmm. Kesan-kesan di dinding ini. Saya terpaksa tolak RM800 untuk cat semula. (`moving_out`) | 1 | — |  |
| «tersalah» | wrongly, by mistake | …Bercakap pasal penghantaran, saya rasa bungkusan saya tersalah hantar ke pintu encik. Encik ada nampak? (`lift_chat`) | 1 | — |  |
| «tertera» | printed, stated | Saya ambil gambar pada hari masuk. Ini, kesan yang sama, dan tarikhnya tertera pada gambar. (`moving_out`) | 1 | — |  |
| «titis» | drip | Penghawa dingin bilik tidur anda bocor: air titis ke lantai. Encik Raju, juruteknik, datang tengok. (`aircon_repair`) | 1 | — |  |

### office (133 words)

| Word | Meaning | Example (scene) | Scenes | Also in | Flag |
| --- | --- | --- | ---: | --- | :-: |
| «aduh» | ouch, oh dear (interjection) | Aduh. Okey, betul juga. (`meeting_room`) | 2 | social |  |
| «agensi» | agency | Saya dulu di agensi kecil di Pulau Pinang! Ini syarikat besar pertama saya. Err... pencetak di mana? Saya perlu cetak borang. (`new_joiner`) | 1 | — |  |
| «alu-aluan» | welcome (as in "ucapan alu-aluan", welcome speech) | Terima kasih. Pengerusi syarikat, Puan Azula, beri ucapan alu-aluan masa orientasi. Dia... sangat tegas. (`new_joiner`) | 1 | — |  |
| «analisis» | analysis; analyse | …. Anda habis kumpul jawapan hari Jumaat. Sekarang anda analisis jawapan itu. Laporan perlu siap hari Jumaat. (`standup_update`) | 1 | — |  |
| «apa-apa» | anything | Apa-apa pun boleh. (`meeting_disagree`) | 18 | daily-life, health, home-condo, social |  |
| «awaklah» | awak + -lah: "that's your (manager)!" | Encik Lim? Itu pengurus awaklah! (`extra_task`) | 1 | — |  |
| «awam» | public | Staf 1 Mac. Awam 15 Mac. (`meeting_disagree`) | 1 | — |  |
| «bahagian» | part, section | Isnin, 8.50 pagi. Anda sedang buat kopi di pantri, pakai baju batik baru. Daniel dari bahagian Jualan masuk. (`pantry_banter`) | 10 | home-condo, social |  |
| «beberapa» | several, a few | Semak beberapa perkataan minggu ini. (`extra_task`) | 11 | health, home-condo, social |  |
| «berbesar» | as in "berbesar hati": delighted | Saya amat berbesar hati atas kerjasama dan budi baik saudari. (`report_deadline`) | 1 | — |  |
| «bergaya» | stylish | Wah, bergaya hari ni! Baju baru ke? (`pantry_banter`) | 1 | — |  |
| «berjaya» | succeed, successful | Semoga berjaya dengan panggilan itu! (`meeting_room`) | 4 | social |  |
| «bertuah» | lucky | Alah, cakaplah. Siapa orang yang bertuah tu? (`pantry_banter`) | 1 | — |  |
| «berubah» | change (intransitive) | Saya boleh hantar draf dulu, tapi angka mungkin berubah. Macam mana? (`report_deadline`) | 1 | — |  |
| «bro» | bro (informal) | Mungkin? Saya perlukan jawapan yang jelas, bro. (`extra_task`) | 1 | — |  |
| «budi» | kindness ("budi baik") | Saya amat berbesar hati atas kerjasama dan budi baik saudari. (`report_deadline`) | 1 | — |  |
| «bunyinya» | how it sounds | Dua kali "ya" bunyinya macam "tidak". (`azula_coffee`) | 2 | — |  |
| «buruk» | bad | Tak, baju ni buruk. Murah je. (`pantry_banter`) | 2 | social |  |
| «datanya» | the data | Boleh! Datanya sangat bagus. Tapi teks banyak sangat. (`feedback_junior`) | 1 | — |  |
| «date» | date (romantic) | Bergaya hari Isnin... ada date lepas kerja ke? (`pantry_banter`) | 1 | — |  |
| «desak» | press, push (someone) | Maaf desak, saya cuma perlu tahu hari ni. (`extra_task`) | 1 | — |  |
| «diperlukan» | be needed | apa yang diperlukan, mengapa, dan bila. (`report_deadline`) | 1 | — |  |
| «disahkan» | be confirmed | Maaf sangat, angka belum disahkan lagi. Bos saya masih semak. (`report_deadline`) | 1 | — |  |
| «eh» | eh (interjection, spoken) | Eh... okey. (`meeting_room`) | 11 | daily-life, home-condo, social |  |
| «emm» | emm (hesitation) | Err... emm... (`standup_update`) | 1 | — |  |
| «erm» | erm (hesitation) | Erm... mungkin? (`extra_task`) | 4 | daily-life, social |  |
| «err» | err (hesitation) | Err... emm... (`standup_update`) | 10 | daily-life, health, social |  |
| «fakta» | fact | Anda semak fakta, rumuskan, dan biar dia sahkan. (`azula_town_hall`) | 3 | social |  |
| «fikir» | think | Cakap "mungkin" dan fikir nanti. (`team_dinner`) | 6 | daily-life, health, social |  |
| «folder» | folder | Daniel boleh buat. Nota saya ada dalam folder kongsi. (`sick_day`) | 1 | — |  |
| «formalnya» | how formal (formal + -nya) | Haha, formalnya! Sama-sama. (`report_deadline`) | 1 | — |  |
| «frasa» | phrase | Latih ayat ini. Susun frasa ikut urutan yang betul. (`report_deadline`) | 9 | daily-life, home-condo, social |  |
| «galakkan» | encourage | Galakkan dia tunjuk kepada Encik Lim. Bina ayat satu demi satu perkataan. (`feedback_junior`) | 1 | — |  |
| «gigit» | bite | Ada soalan? Jangan malu. Saya tak gigit. Biasanya. (`azula_town_hall`) | 2 | social |  |
| «gurauan» | a joke, jokes | Sebelum pergi, susun gurauan Daniel dari belakang. (`pantry_banter`) | 1 | — |  |
| «ha» | ha, right? (interjection) | Ha, ya! Dulu awak kerja di mana? (`new_joiner`) | 3 | social |  |
| «hahaha» | hahaha | Hahaha, tengok muka awak! Saya gurau je. Jangan ambil hati, makan tengah hari tetap jadi. (`pantry_banter`) | 1 | — |  |
| «hr» | HR (human resources) | Pukul 4.40 petang. Anda jalan ke HR. (`chatty_colleague`) | 1 | — |  |
| «hubungan» | relationship | Anda terima ucapan terima kasih dengan mesra dan jaga hubungan baik dengan rakan sekerja. (`meeting_room`) | 1 | — |  |
| «invois» | invoice | Okey. Invois dulu. Sebelum hari Khamis. (`handover_notes`) | 1 | — |  |
| «isyarat» | signal | Saya mendaki di Sabah, tiada isyarat! Siapa lagi awak boleh tanya? (`handover_notes`) | 1 | — |  |
| «izin» | permission | Awak... beritahu saya, atau minta izin? (`annual_leave`) | 1 | — |  |
| «jaga» | look after, keep | Anda terima ucapan terima kasih dengan mesra dan jaga hubungan baik dengan rakan sekerja. (`meeting_room`) | 1 | — |  |
| «jarak» | distance ("jarak jauh" = remote) | Selamat pagi, Puan Azula. Saya dari Pemasaran. Boleh saya tanya tentang polisi kerja jarak jauh? (`azula_town_hall`) | 1 | — |  |
| «je» | just (spoken, for "saja") | Oh... maaf, maaf. Gurau je. (`pantry_banter`) | 2 | social |  |
| «kadar» | rate | Bagus. Kadar maklum balas berapa? (`standup_update`) | 1 | — |  |
| «kecilkan» | narrow down, make smaller | Anda ada soalan yang penting. Jangan lepaskan: kecilkan soalan itu. (`azula_town_hall`) | 1 | — |  |
| «kembali» | return, go back | Anda kembali ke topiknya kemudian, jadi tukar topik tadi tidak rasa macam awak tak peduli. (`chatty_colleague`) | 1 | — |  |
| «kenal» | know (a person) | Saya perlukan satu nama. Siapa kenal pelanggan ini? (`sick_day`) | 5 | daily-life, social |  |
| «kenalkan» | introduce | Anda sambut dia, kenalkan diri, dan tanya soalan supaya dia selesa sembang. (`new_joiner`) | 1 | — |  |
| «ketua» | head, leader | …pukul 4.15 petang. Borang cuti anda perlu tandatangan ketua pasukan, Mei Ling. HR hanya terima borang sampai pukul 5 pe… (`chatty_colleague`) | 2 | social |  |
| «kewangan» | finance | Daniel di Kewangan (`handover_notes`) | 3 | — |  |
| «khusus» | specific | Anda ucap terima kasih untuk satu perkara yang khusus, dan cakap kenapa ia penting. (`report_deadline`) | 6 | home-condo, social, tutorial |  |
| «komplen» | complain (spoken) | Diam, kemudian komplen nanti. (`meeting_disagree`) | 1 | — |  |
| «korek» | dig out, pry (information) | Okey, okey, nanti masa makan tengah hari saya korek. (`pantry_banter`) | 1 | — |  |
| «kumpul» | collect, gather | …atu minit. Projek anda: tinjauan pelanggan. Anda habis kumpul jawapan hari Jumaat. Sekarang anda analisis jawapan itu. L… (`standup_update`) | 2 | tutorial |  |
| «langsung» | at all ("langsung tidak" = not at all) | Tak adil langsung! (`pantry_banter`) | 10 | daily-life, health, social |  |
| «laporan» | report | Ah. Laporan saya. (`azula_coffee`) | 7 | daily-life, health, home-condo |  |
| «latih» | practise, train | Latih ayat ini. Susun frasa ikut urutan yang betul. (`report_deadline`) | 15 | daily-life, health, home-condo, social, tutorial |  |
| «layan» | entertain, indulge (someone) | Jangan layan dia sangat. Pagi-pagi pun dah mulut murai. (`pantry_banter`) | 1 | — |  |
| «lembaga» | board ("lembaga pengarah" = board of directors) | Itu bilik lembaga pengarah. Semak nota anda. (`new_joiner`) | 2 | — |  |
| «maaflah» | sorry (maaf + -lah) | Alah, maaflah. Jangan ambil hati. (`pantry_banter`) | 1 | — |  |
| «maklum» | know, inform ("maklum balas" = feedback) | Bagus. Kadar maklum balas berapa? (`standup_update`) | 2 | social |  |
| «malu» | shy, embarrassed | Ada soalan? Jangan malu. Saya tak gigit. Biasanya. (`azula_town_hall`) | 2 | social |  |
| «masukkan» | put in, enter | Okey, lepas pelancaran boleh. Masukkan dalam sistem, dan salinkan saya dalam e-mel serahan tugas. (`annual_leave`) | 1 | — |  |
| «matlamat» | goal | Setuju dengan matlamat, cakap kebimbangan, dan beri pilihan lain. (`meeting_disagree`) | 1 | — |  |
| «memang» | indeed, really | ...Memang betul. (`azula_coffee`) | 17 | daily-life, home-condo, social, tutorial |  |
| «membosankan» | boring | Oh. Maaf, saya membosankan. (`chatty_colleague`) | 1 | — |  |
| «mencurigakan» | suspicious | Hmm, diam je... mencurigakan ni. 😏 (`pantry_banter`) | 1 | — |  |
| «menjalankan» | carry out, run | Kebanyakannya aplikasi tempahan baru. Saya menjalankan ujian pengguna sebelum pelancaran bulan depan. Puan pula, minggu ini sibuk? (`azula_coffee`) | 1 | — |  |
| «menyertai» | join | Dia memang buat semua orang berjaga-jaga! Jadi, awak buat kerja apa sebelum menyertai kami? (`new_joiner`) | 1 | — |  |
| «menyiapkannya» | finish it | Daniel kenal pelanggan itu, jadi dia boleh menyiapkannya. Draf dan nota saya ada dalam folder kongsi. (`sick_day`) | 1 | — |  |
| «minat» | interest | Anda tunjuk minat, guna jambatan ("sebelum saya terlupa"), dan kembali kepada perkara anda. (`chatty_colleague`) | 2 | tutorial |  |
| «mm» | mm | Mm. (`new_joiner`) | 1 | — |  |
| «mustahil» | impossible | Itu mustahil. (`meeting_disagree`) | 1 | — |  |
| «nampak» | see, appear | Hai! Seminggu tak nampak awak. Apa khabar? (`chatty_colleague`) | 17 | daily-life, health, home-condo, social |  |
| «order» | order (English) | Datang pukul berapa? Kami dah nak order ni... (`team_dinner`) | 1 | — |  |
| «orientasi» | orientation | Terima kasih. Pengerusi syarikat, Puan Azula, beri ucapan alu-aluan masa orientasi. Dia... sangat tegas. (`new_joiner`) | 1 | — |  |
| «outstation» | outstation, away on business | Bro, boleh tolong tak? Jumaat pukul 3, ada panggilan dengan klien, Encik Tan. Hari tu saya kena outstation. (`extra_task`) | 1 | — |  |
| «pagi-pagi» | early in the morning | Jangan layan dia sangat. Pagi-pagi pun dah mulut murai. (`pantry_banter`) | 1 | — |  |
| «pandang» | look at | Sembang terhenti. Farah pandang skrin. Tanya dia sesuatu. (`new_joiner`) | 2 | social |  |
| «pasukan» | team | Jadi, bila makan tengah hari pasukan? (`pantry_banter`) | 14 | social |  |
| «peduli» | care ("tak peduli" = don't care) | Anda kembali ke topiknya kemudian, jadi tukar topik tadi tidak rasa macam awak tak peduli. (`chatty_colleague`) | 1 | — |  |
| «pelanggan» | customer | pelanggan akan tunggu. Semak nota anda. (`sick_day`) | 11 | home-condo, social |  |
| «pemasaran» | marketing | Hai, Farah! Saya dari Pemasaran. Selamat datang! (`new_joiner`) | 4 | — |  |
| «pencetak» | printer | Maaf, pencetak di tingkat berapa tadi? (`new_joiner`) | 1 | — |  |
| «pengarah» | director | Itu bilik lembaga pengarah. Semak nota anda. (`new_joiner`) | 2 | — |  |
| «pengerusi» | chairperson | Susun e-mel terima kasih anda kepada pejabat pengerusi. (`azula_town_hall`) | 5 | social |  |
| «pengguna» | user | Kebanyakannya aplikasi tempahan baru. Saya menjalankan ujian pengguna sebelum pelancaran bulan depan. Puan pula, minggu ini sibuk? (`azula_coffee`) | 1 | — |  |
| «pentas» | stage | …is town hall tahunan. Tiga ratus orang dalam dewan. Di pentas, pengerusi syarikat, Puan Azula, baru habis ucapan. Pasuka… (`azula_town_hall`) | 1 | — |  |
| «percutian» | holiday | Kemudian, Mei Ling hantar mesej: "Maaf pasal cerita percutian tadi 😅". Susun cara yang mesra untuk kembali ke topik, unt… (`chatty_colleague`) | 1 | — |  |
| «perkara» | matter, thing | Anda ucap terima kasih untuk satu perkara yang khusus, dan cakap kenapa ia penting. (`report_deadline`) | 14 | daily-life, home-condo, social |  |
| «perlukan» | need | Mungkin? Saya perlukan jawapan yang jelas, bro. (`extra_task`) | 7 | daily-life, health, social |  |
| «pertandingan» | competition | …di kedai mamak bawah. Daniel belanja, sebab dia menang pertandingan jualan! (`pantry_banter`) | 1 | — |  |
| «produk» | product | Terima kasih. Awak dalam pasukan produk, bukan? (`azula_coffee`) | 2 | — |  |
| «pusing» | turn around, spin | Sejam kemudian, Farah pusing ke arah anda lagi. (`new_joiner`) | 1 | — |  |
| «rehatlah» | rest! (rehat + -lah) | Tak ada masalah! Saya dah buka folder itu. Rehatlah, saya uruskan. (`sick_day`) | 1 | — |  |
| «ringkasan» | summary | Anda beri ringkasan yang pendek dan jelas, dengan tarikh dan siapa buat apa. (`meeting_disagree`) | 1 | — |  |
| «rujuk» | refer to | Kalau timbul masalah dengan invois semasa awak cuti, siapa yang patut saya rujuk? (`handover_notes`) | 1 | — |  |
| «sajalah» | just (saja + -lah) | Hmm. Kalau macam tu, saya tunggu bos sajalah? (`report_deadline`) | 1 | — |  |
| «salinkan» | copy (someone in) | Okey, lepas pelancaran boleh. Masukkan dalam sistem, dan salinkan saya dalam e-mel serahan tugas. (`annual_leave`) | 1 | — |  |
| «sambut» | welcome, receive | Anda sambut dia, kenalkan diri, dan tanya soalan supaya dia selesa sembang. (`new_joiner`) | 1 | — |  |
| «santai» | casual, relaxed | Anda jawab gurauan itu dengan santai, kemudian tanya dia semula. (`pantry_banter`) | 1 | — |  |
| «saudari» | Miss, Ms (formal, in letters) | Saya amat berbesar hati atas kerjasama dan budi baik saudari. (`report_deadline`) | 1 | — |  |
| «sebahagian» | part, some | Anda cakap apa, di mana dan bagaimana, kemudian buat dia rasa sebahagian daripada pasukan. (`new_joiner`) | 2 | — |  |
| «secepat» | as fast as | Tak secepat itu. Semak nota anda. (`azula_town_hall`) | 1 | — |  |
| «sejam» | an hour | Sejam kemudian, Farah pusing ke arah anda lagi. (`new_joiner`) | 5 | home-condo, social |  |
| «sembuh» | recover, heal | Set! Sembuh dulu! (`sick_day`) | 1 | — |  |
| «semoga» | may, hopefully ("semoga seronok" = have fun) | Semoga berjaya dengan panggilan itu! (`meeting_room`) | 4 | daily-life, home-condo |  |
| «sempat» | have time to, manage to | Lewat sangat itu, nanti tak sempat. Semak nota anda. (`chatty_colleague`) | 3 | home-condo |  |
| «serahan» | handover | Susun mesej serahan tugas ini. (`sick_day`) | 2 | — |  |
| «serius» | serious | Pukul 11.45, Daniel pula datang dengan muka serius. (`pantry_banter`) | 1 | — |  |
| «seriusnya» | how serious | Wah, seriusnya! Relaks, saya gurau je. (`pantry_banter`) | 1 | — |  |
| «seronok-seronok» | enjoy yourselves | Tak ada masalah. Seronok-seronok di Melbourne! (`annual_leave`) | 1 | — |  |
| «siapkan» | finish, get ready | Semoga cepat sembuh. Tapi laporan pelanggan perlu dihantar pukul 3 petang ini. Siapa boleh siapkan? (`sick_day`) | 3 | social |  |
| «susun» | arrange, put in order | Susun mesej serahan tugas ini. (`sick_day`) | 22 | daily-life, home-condo, social |  |
| «syarat» | condition | Anda setuju tolong, dengan satu syarat yang jelas. (`extra_task`) | 5 | home-condo, social |  |
| «tajuk» | title, heading | Sejam kemudian, Farah hantar slaid baharu: 8 slaid, tajuk yang jelas, nombor yang besar. (`feedback_junior`) | 1 | — |  |
| «tegas» | firm, strict | Terima kasih. Pengerusi syarikat, Puan Azula, beri ucapan alu-aluan masa orientasi. Dia... sangat tegas. (`new_joiner`) | 2 | social |  |
| «teks» | text | Teks banyak sangat. (`feedback_junior`) | 3 | social, tutorial |  |
| «tenangkan» | calm (someone) down | Farah nampak risau. Tak perlu buat semula. Tenangkan dia. (`feedback_junior`) | 1 | — |  |
| «tengoklah» | have a look; we'll see | Mungkin. Tengoklah nanti. (`team_dinner`) | 1 | — |  |
| «terhenti» | stopped, broke off | Sembang terhenti. Farah pandang skrin. Tanya dia sesuatu. (`new_joiner`) | 1 | — |  |
| «terima» | receive, accept | Setuju. Terima kasih! (`meeting_room`) | 6 | daily-life, health, social |  |
| «topik» | topic | Anda kembali ke topiknya kemudian, jadi tukar topik tadi tidak rasa macam awak tak peduli. (`chatty_colleague`) | 1 | — |  |
| «topiknya» | its topic | Anda kembali ke topiknya kemudian, jadi tukar topik tadi tidak rasa macam awak tak peduli. (`chatty_colleague`) | 1 | — |  |
| «tugas» | duty, task | Susun mesej serahan tugas ini. (`sick_day`) | 2 | — |  |
| «ucapan» | speech | Anda terima ucapan terima kasih dengan mesra dan jaga hubungan baik dengan rakan sekerja. (`meeting_room`) | 6 | daily-life, home-condo, social |  |
| «uji» | test | Aplikasi tempahan baru. Saya uji aplikasi itu. (`azula_coffee`) | 1 | — |  |
| «ujian» | test | Saya rasa terlalu awal. Ujian belum siap. (`meeting_disagree`) | 4 | health, tutorial |  |
| «umumkan» | announce | …awal, pada 1 Mac, sebab pengerusi syarikat, Azula, nak umumkan pada hari ulang tahun syarikat. Anda tahu ujian baru sepa… (`meeting_disagree`) | 1 | — |  |
| «urutan» | order, sequence | Sekarang tulis laporan itu. Susun ikut urutan. (`azula_coffee`) | 18 | daily-life, home-condo, social, tutorial |  |
| «utama» | main | Hm. Dan kerja utama awak? (`azula_coffee`) | 5 | social, tutorial |  |

### social (367 words)

| Word | Meaning | Example (scene) | Scenes | Also in | Flag |
| --- | --- | --- | ---: | --- | :-: |
| «acara» | event, programme | …nda sedang rancang perjalanan kereta dengan Mira (urus acara pasukan), Jess (IT) dan Puan Tan (pengurus anda). Semua cak… (`trio_road_trip`) | 4 | office |  |
| «adil» | fair | Itu tak adil! (`azula_group_project`) | 7 | daily-life, home-condo, office |  |
| «agaknya» | I guess, probably | …. Baik: saya jumpa puncanya. Ia hampir meletup. Gurau! Agaknya. (`jinx_bike_shop`) | 1 | — |  |
| «ajar» | teach | …n papan. Pekerja kafe, Rina, datang ke meja anda untuk ajar satu permainan lumba yang mudah. Dia baca peraturan selama t… (`jinx_board_game`) | 1 | — |  |
| «akhir» | end, last | Muzikal! Semua orang menyanyi di akhir cerita! (`trio_movie_night`) | 5 | office, tutorial |  |
| «aksi» | action (film genre) | Malam ini muzikal. Minggu depan, filem aksi. Okey? (`trio_movie_night`) | 1 | — |  |
| «aman» | peaceful, calm | Semua sudah dalam kereta. Kita tengok berapa lama aman ini bertahan. (`trio_road_trip`) | 1 | — |  |
| «angkat» | lift, raise | Lily nyanyi kecil. Kuat. Lelaki di meja sebelah angkat muka. (`jinx_library`) | 3 | home-condo |  |
| «api» | fire ("bunga api" = fireworks) | Rancangan Jess! Bunga api! (`family_dinner`) | 2 | — |  |
| «ayat» | sentence | Sahkan. Bina ayat perkataan demi perkataan. (`jinx_bike_shop`) | 50 | daily-life, health, home-condo, office, tutorial |  |
| «baikan» | a repair, a fix | Anda cakap apa yang rosak, tunjuk buktinya, dan minta satu baikan yang jelas. (`jinx_bike_shop`) | 1 | — | ⚑ |
| «bakar» | burn; grill, bake | Kau akan bakar bangunan ini. Biar aku. (`family_dinner`) | 1 | — |  |
| «baling» | throw | K! Tepi. Sesuai untuk baling bertih jagung. Gurau! (`trio_movie_night`) | 3 | — |  |
| «bandar» | town, city | Filem aksi itu. Satu bandar meletup. Dalam lima minit pertama! (`trio_movie_night`) | 2 | — |  |
| «bangga» | proud | Aku berhenti sekejap. Dua kali. ...Berjaya. Jangan bangga sangat. (`azula_speech`) | 1 | — |  |
| «barbeku» | barbecue | Bosan! Barbeku atas bumbung. Dengan bunga api. Sudah tentu. (`family_dinner`) | 1 | — |  |
| «barisan» | queue, row | Barisan F (`trio_movie_night`) | 4 | daily-life |  |
| «barulah» | only then (baru + -lah) | Betul juga. Boleh puan beritahu slaid mana yang paling lemah, dan kenapa? Barulah saya boleh betulkan perkara yang betul. (`azula_group_project`) | 1 | — |  |
| «begitu» | like that, so | Sebab saya kata begitu. (`azula_speech`) | 9 | daily-life, home-condo, office |  |
| «begitulah» | that is how it is | Anda jawab dengan satu butiran, tanya balik, kemudian tanya lagi tentang jawapannya. Begitulah sembang tidak putus. (`monday_catchup`) | 1 | — |  |
| «belon» | balloon | Jess, tolong buat belon dan konfeti. Puan Tan, tolong cakap masanya kepada tetamu. Saya pesan kek. (`trio_surprise_party`) | 1 | — |  |
| «benda» | thing | Hai. Benda ini buat apa? (`jinx_demo_day`) | 6 | office |  |
| «bengkel» | workshop | Bengkel Jinx. Dua ratus motor kecil untuk dron dia sepatutnya sampai hari Isnin. Sekarang hari Rabu. Jinx sibuk kimpal s… (`jinx_late_parts`) | 1 | — |  |
| «bentang» | present (a talk or slides) | Saya nak tolong. Puan buat kajian. Saya buat slaid, dan kita bentang sama-sama. Boleh? (`azula_group_project`) | 1 | — |  |
| «bentangkan» | present (formal) | …alau puan ketuai kajian, saya sediakan slaid, dan kita bentangkan separuh setiap seorang? (`azula_group_project`) | 1 | — |  |
| «berbincang» | discuss | Kalau nak berbincang, boleh tempah bilik perbincangan di tingkat atas. Tutup pukul 8 malam. (`jinx_library`) | 1 | — |  |
| «berduet» | sing a duet | Saya gementar kalau menyanyi seorang, tapi saya suka kalau kita berduet. (`miku_karaoke`) | 1 | — |  |
| «beri» | give | Hmm. Beri aku sebab yang boleh aku guna. (`azula_speech`) | 31 | daily-life, health, home-condo, office, tutorial |  |
| «berita» | news | Beritahu Jinx berita baik itu. Bina ayat satu demi satu perkataan. (`jinx_demo_day`) | 4 | office |  |
| «berkilau» | sparkle, shiny | …Saya buat lebih untuk parti awak! Buatan tangan, lebih berkilau. Saya cuba satu dalam dapur awak, okey? (`jinx_fireworks`) | 1 | — |  |
| «bermaksud» | mean | Biar saya semak: enam bermaksud baling sekali lagi, berhenti di petak awak bermaksud konfeti, dan yang kalah membuat ber… (`jinx_board_game`) | 1 | — |  |
| «bersama» | together, with | Dan saya nak kita semua nyanyi bersama lepas makan! Tapi semua nak benda lain... Boleh tolong kami? (`family_dinner`) | 3 | — |  |
| «bersebelahan» | next to each other | Maaf, tiada barisan tengah dengan empat tempat bersebelahan. Barisan K ada empat bersebelahan, di tepi. Atau dua dan dua… (`trio_movie_night`) | 1 | — |  |
| «berseri-seri» | radiant, beaming | Lepas konsert, Miku lari ke arah anda, masih berseri-seri. (`miku_encore`) | 1 | — |  |
| «bersetuju» | agree | Laju memang nampak yakin. Tapi kalau orang terlepas isi terbaik puan, mereka tak boleh bersetuju dengannya. (`azula_speech`) | 1 | — |  |
| «bersorak» | cheer | biru, merah jambu, dan satu yang tulis nama anda. Semua orang bersorak. Lepas itu, Jinx datang, tiba-tiba senyap. (`jinx_fireworks`) | 1 | — |  |
| «bertahan» | last, hold out | Semua sudah dalam kereta. Kita tengok berapa lama aman ini bertahan. (`trio_road_trip`) | 1 | — |  |
| «bertih» | puffed grain ("bertih jagung" = popcorn) | Buat bertih jagung (`jinx_board_game`) | 2 | — |  |
| «bertulis» | written | Ini tidak boleh diterima. Saya mahu pengurus, tukang masak, dan permohonan maaf bertulis. (`azula_restaurant`) | 1 | — |  |
| «betul-betul» | really, truly | ...Itu saja? Sekali lagi. Betul-betul. (`azula_interview`) | 13 | daily-life, office |  |
| «bezanya» | the difference (its difference) | Dapur, balkoni, apa bezanya? (`jinx_fireworks`) | 1 | — |  |
| «biar» | let (it be) | Lain kali, biar saya uruskan. (`azula_restaurant`) | 8 | daily-life, home-condo, office |  |
| «biarlah» | let it be, never mind | Alah, biarlah aku. Duit bonus ni! (`mamak_lepak`) | 1 | — |  |
| «bidang» | field (of work) | Buat masa ini saya dalam bidang jualan, kebanyakannya dengan pelanggan perniagaan kecil. Sebelum itu, tiga tahun dalam p… (`azula_interview`) | 1 | — |  |
| «bijak» | clever, wise | Oh, bijak. Sebenarnya saya pelabur. Boleh saya tanya lagi? (`jinx_demo_day`) | 3 | home-condo |  |
| «bina» | build, form | Sahkan. Bina ayat perkataan demi perkataan. (`jinx_bike_shop`) | 50 | daily-life, health, home-condo, office, tutorial |  |
| «bincang» | discuss | Saya nak bincang lagi. Ada kad? (`jinx_demo_day`) | 1 | — |  |
| «bip» | beep | …ghantaran, SkyBox. Anda tolong di gerai dia. Ada bunyi bip. Jinx di bawah meja dengan pemutar skru. (`jinx_demo_day`) | 1 | — |  |
| «bonus» | bonus | Alah, biarlah aku. Duit bonus ni! (`mamak_lepak`) | 1 | — |  |
| «bubble» | bubble (as in bubble tea) | Di kedai bubble tea, barisan panjang. Akhirnya tiba giliran anda. (`miku_drinks_run`) | 1 | — |  |
| «buktikan» | prove | Betul ke? Buktikan! (`jinx_board_game`) | 1 | — |  |
| «buktinya» | the proof is | Anda cakap apa yang rosak, tunjuk buktinya, dan minta satu baikan yang jelas. (`jinx_bike_shop`) | 1 | — |  |
| «bumbung» | roof | Bila kita naik bumbung? Aku dah tunggu sepanjang hari! (`family_dinner`) | 2 | — |  |
| «bunyi» | sound; ring | Ada bunyi bila saya tukar gear. Dengar. Boleh baiki? (`jinx_bike_shop`) | 11 | daily-life, home-condo, office |  |
| «butiran» | details | Selasa MANA? Selasa ini? Pagi? Butiran, butiran! (`jinx_late_parts`) | 19 | daily-life, health, home-condo, office, tutorial |  |
| «cadang» | suggest, propose | Anda tolak "sekarang", beri sebab, dan cadang masa yang jelas. (`jinx_board_game`) | 10 | home-condo, office, tutorial |  |
| «call» | call (phone) | Selamat pagi. Saya call tentang pesanan JX-42. Patut sampai hari Isnin, tapi belum sampai lagi. (`jinx_late_parts`) | 1 | — |  |
| «campur» | mix ("masuk campur" = get involved) | Tak masuk campur. (`family_dinner`) | 1 | — |  |
| «capai» | reach for, grab | Atas bumbung, Jess dan Puan Tan capai kotak bunga api tangan pada masa yang sama. (`family_dinner`) | 1 | — |  |
| «cara» | way, method | Anda sahkan jumlah, beritahu cara bayar, dan kekal mesra. (`borrowed_money`) | 14 | daily-life, health, home-condo, office, tutorial |  |
| «catur» | chess | Minggu selepasnya, catur. Sudah tentu. (`trio_movie_night`) | 1 | — |  |
| «cendawan» | mushroom | Jadi, cendawan? Tauhu? (`miku_market`) | 1 | — |  |
| «cerita» | story; tell | "Biasa" saja? Cerita la sikit! (`monday_catchup`) | 13 | daily-life, health, home-condo, office |  |
| «ceritalah» | go on, tell me (cerita + -lah) | Alah, ceritalah sikit. Kerja macam mana? (`mamak_lepak`) | 1 | — |  |
| «cool» | cool (English) | Okey. Cool. (`jinx_fireworks`) | 1 | — |  |
| «cuma» | only, just | Peraturan tak pernah terlalu banyak. Yang kurang cuma letupan. (`jinx_board_game`) | 18 | daily-life, health, home-condo, office |  |
| «dapat» | get, obtain; manage to | ...awak dapat semua itu? (`miku_sore_throat`) | 20 | daily-life, health, home-condo, office |  |
| «dapatkan» | get, obtain | Boleh saya dapatkan satu teh susu gula perang? Kurang manis dan tanpa ais. (`miku_drinks_run`) | 3 | health |  |
| «daun» | leaf ("daun bawang" = spring onion) | Enam ringgit, untuk daun bawang. (`miku_market`) | 1 | — |  |
| «demi» | for the sake of ("satu demi satu" = one by one) | Sahkan. Bina ayat perkataan demi perkataan. (`jinx_bike_shop`) | 46 | daily-life, health, home-condo, office |  |
| «demo» | demo | 20hb ialah hari demo. Semak nota anda. (`jinx_late_parts`) | 2 | — |  |
| «denda» | fine, penalty | Dan bila mesti pulangkan? Saya tak akan bayar denda lewat. (`trio_road_trip`) | 1 | — |  |
| «dewan» | hall | Konsert habis. Seluruh dewan sedang nyanyi. Kemudian krew lampu panggil anda guna radio. (`miku_encore`) | 5 | office |  |
| «diam» | quiet, silent | Diam saja; dia sibuk. (`miku_encore`) | 8 | daily-life, home-condo, office |  |
| «diamlah» | be quiet (diam + -lah) | Diamlah, Lily. (`jinx_library`) | 1 | — |  |
| «diletupkan» | be blown up | Lily tengok video bangunan diletupkan, dengan bunyi kuat. (`jinx_library`) | 1 | — |  |
| «dimaafkan» | be forgiven | Salah. Awak lewat sejam. Tak boleh dimaafkan. (`azula_interview`) | 1 | — |  |
| «diterima» | be accepted | ...Boleh diterima. (`family_dinner`) | 4 | — |  |
| «dokumentari» | documentary | Dokumentari tentang juara catur. Itu satu-satunya pilihan yang bijak. (`trio_movie_night`) | 1 | — |  |
| «dron» | drone | Hai! Ini dron. Ia hantar barang kecil ke rumah. (`jinx_demo_day`) | 2 | — |  |
| «dua-dua» | both | Dua-dua bagus. (`miku_encore`) | 5 | office |  |
| «duet» | duet | Saya agak malu. Boleh kita nyanyi duet? (`miku_karaoke`) | 1 | — |  |
| «duga» | test, probe (as in "temu duga", interview) | Soalan terakhir: temu duga sebenar pukul berapa? (`azula_interview`) | 1 | — |  |
| «eee» | eee (expressive interjection) | Eee. Sudah tentu. (`family_dinner`) | 1 | — |  |
| «elok-elok» | carefully, properly | Nombor pesanan JX-42! Cakap elok-elok, tapi dapatkan tarikh. Tarikh yang betul! (`jinx_late_parts`) | 1 | — |  |
| «encore» | encore | Cepat, lagu encore yang mana? Kami nak sediakan lampu! (`miku_encore`) | 1 | — |  |
| «er» | er (hesitation) | Er... "okey" je? Terima kasih pun jadilah. 😅 (`mamak_lepak`) | 1 | — |  |
| «fikiran» | mind, thoughts | Fikiran anda kosong. Puan Tan tunggu, renung anda. (`azula_interview`) | 1 | — |  |
| «fine» | fine (English; spoken) | ...Fine. Saya bawa balik mainan saya, kalau macam tu. (`jinx_fireworks`) | 1 | — |  |
| «forum» | forum | Pengerusi syarikat, Azula, akan beri ucapan di sebuah forum kepimpinan esok, dan dia minta anda tengok latihannya. Ucapa… (`azula_speech`) | 1 | — |  |
| «futsal» | futsal | Khamis, 9.45 malam. Futsal baru habis. Ada mesej dari Ken, kawan serumah anda: "Kalau pergi mamak, tapau roti telur satu… (`mamak_lepak`) | 1 | — |  |
| «game» | game (English; spoken) | Game best tadi! Jom lepak? Mamak dekat LRT? (`mamak_lepak`) | 1 | — |  |
| «garis» | line, underline | …a krew, dan anda ke pasar dengan senarai. Paling atas, garis tiga kali: BAWANG PERAI. (`miku_market`) | 1 | — |  |
| «gelas» | glass (for drinking) | Sepuluh minit kemudian, anda semua duduk bawah kipas di kedai mamak. Tiga gelas teh tarik sampai. (`mamak_lepak`) | 1 | — |  |
| «gergasi» | giant | Patung durian gergasi! Wajib! (`trio_road_trip`) | 1 | — |  |
| «gila» | crazy; very (spoken "lapar gila" = starving) | Boleh, saya ikut! Saya lapar gila. (`mamak_lepak`) | 1 | — |  |
| «gogal» | goggles | Jinx angkat topeng dia. Gogal di atas kepala, dan ada jelaga di hidung. (`jinx_late_parts`) | 1 | — |  |
| «gula-gula» | sweets, candy | Gula-gula ubat ini berkesan. Oh, sekejap: dia alah pada apa-apa? (`miku_sore_throat`) | 1 | — |  |
| «gurau» | joke | K! Tepi. Sesuai untuk baling bertih jagung. Gurau! (`trio_movie_night`) | 4 | office |  |
| «habuk» | dust | Jinx keluar dari bawah meja, rambut penuh habuk. (`jinx_demo_day`) | 1 | — |  |
| «hadiah» | gift, prize | Mekaniknya, Siti, tengok basikal anda macam dapat hadiah hari jadi. (`jinx_bike_shop`) | 1 | — |  |
| «haha» | haha | Haha, Lily. (`jinx_library`) | 8 | daily-life, home-condo, office, tutorial |  |
| «hai» | hi | Hai. Benda ini buat apa? (`jinx_demo_day`) | 35 | daily-life, health, home-condo, office, tutorial |  |
| «halia» | ginger | Halia (`miku_sore_throat`) | 1 | — |  |
| «hampir» | almost, nearly | Hampir, tapi bukan. Semak nota anda. (`azula_restaurant`) | 8 | daily-life, office, tutorial |  |
| «harap» | hope | Saya pun harap boleh, sungguh. Tapi saya terus datang ke makan malam, dan saya pasti tegur mak awak. (`wedding_invite`) | 1 | — |  |
| «hb» | abbreviation of haribulan ("20hb" = the 20th) | 20hb ialah hari demo. Semak nota anda. (`jinx_late_parts`) | 1 | — |  |
| «hebat» | great, impressive | Konsert yang hebat! (`miku_encore`) | 7 | daily-life |  |
| «hehe» | hehe | Hehe, baiknya awak, tapi saya nak awak pilih! (`miku_encore`) | 1 | — |  |
| «hero» | hero | Hero saya! Yang mana satu saya punya? (`miku_drinks_run`) | 1 | — |  |
| «hiasan» | decoration | Saya buat hiasan! Meriam konfeti. Bunga api dalam bilik. Letupan kecil bila dia masuk. (`trio_surprise_party`) | 1 | — |  |
| «hm» | hm | Hm. Itu... boleh diterima. (`azula_restaurant`) | 3 | office |  |
| «hmm» | hmm | Hmm. (`miku_market`) | 34 | daily-life, health, home-condo, office, tutorial |  |
| «hoi» | hey! (shout) | Hoi! Ini salah! (`azula_restaurant`) | 1 | — |  |
| «hubungkan» | connect, link | Anda ucap terima kasih, beri langkah seterusnya, dan hubungkan dia dengan orang yang betul. (`jinx_demo_day`) | 1 | — |  |
| «hutang» | debt; owe | Awak hutang saya. (`borrowed_money`) | 1 | — |  |
| «ia» | it, he, she | Hai! Ini dron. Ia hantar barang kecil ke rumah. (`jinx_demo_day`) | 20 | daily-life, health, home-condo, office |  |
| «idea» | idea | Hmm... langsung tak ada idea? (`miku_encore`) | 9 | office, tutorial |  |
| «ideanya» | the idea, her idea | Anda setuju dengan ideanya, dengan syarat yang jelas. (`jinx_fireworks`) | 1 | — |  |
| «ikat» | bunch (of vegetables); tie | Tiga ikat, enam ringgit. Ada lagi? (`miku_market`) | 1 | — |  |
| «ikhlas» | sincere | Anda puji satu perkara yang khusus, jadi dia tahu pujian itu ikhlas. (`azula_speech`) | 1 | — |  |
| «ilmu» | knowledge | Anda tak akan dapat ilmu baru, dan anda pun mahu pelanggan nampak kerja anda. (`azula_group_project`) | 1 | — |  |
| «ish» | ish (annoyed interjection) | Ish. (`trio_surprise_party`) | 2 | — |  |
| «it» | IT (information technology) | …jalanan kereta dengan Mira (urus acara pasukan), Jess (IT) dan Puan Tan (pengurus anda). Semua cakap serentak. (`trio_road_trip`) | 4 | office |  |
| «jadiii» | so? (stretched-out spoken "jadi") | Jadiii? Cerita semua. Versi pendek! (`jinx_late_parts`) | 1 | — |  |
| «jadikan» | make (it), turn into | Jadikan ia janji. Bina ayat perkataan demi perkataan. (`jinx_board_game`) | 2 | — |  |
| «jadilah» | as in "pun jadilah": will do | Aduh, rahsia betul! Satu cerita pun jadilah. (`mamak_lepak`) | 1 | — |  |
| «jadual» | schedule | Jadual sebelum Khamis. Sudah tentu. (`trio_surprise_party`) | 1 | — |  |
| «jagung» | corn | Buat bertih jagung (`jinx_board_game`) | 2 | — |  |
| «jatuh» | fall | Lily lipat kapal terbang kertas dan baling ke seberang bilik. Satu jatuh dalam kopi orang. (`jinx_library`) | 1 | — |  |
| «jelaga» | soot | Jinx angkat topeng dia. Gogal di atas kepala, dan ada jelaga di hidung. (`jinx_late_parts`) | 1 | — |  |
| «jelajah» | tour | Anda pembantu dalam jelajah konsert seorang penyanyi. Sabtu pagi, telefon anda bunyi. Itu penyanyinya, Miku, dia cakap p… (`miku_sore_throat`) | 1 | — |  |
| «jelaskan» | explain | Anda setuju dan jelaskan satu syarat anda. (`jinx_bike_shop`) | 1 | — |  |
| «kacau» | stir; disturb | Arif tunggu. Wei Jie kacau teh tarik dia. Satu perkataan saja, jadi tak ada apa nak sembang. (`mamak_lepak`) | 1 | — |  |
| «kagum» | impressed, amazed | Sekarang, dulu, akan datang. Jelas. Ringkas. Saya hampir kagum. (`azula_interview`) | 1 | — |  |
| «kahwin» | marry ("majlis kahwin" = wedding) | Saya tak suka kenduri kahwin. (`monday_catchup`) | 3 | office |  |
| «kaji» | study ("ulang kaji" = revise) | Lily, tolong senyap. Orang tengah ulang kaji. (`jinx_library`) | 1 | — |  |
| «kajian» | study, research | Saya nak tolong. Puan buat kajian. Saya buat slaid, dan kita bentang sama-sama. Boleh? (`azula_group_project`) | 1 | — |  |
| «kanak-kanak» | children | Berhenti. Mereka tak perlu tahu zaman kanak-kanak awak. (`azula_interview`) | 1 | — |  |
| «kasarnya» | how rude (kasar + -nya) | Wah. Okey. Kasarnya. (`jinx_library`) | 1 | — |  |
| «katering» | catering | Ahad. Anda dalam krew katering untuk konsert malam ini. Penyanyinya, Miku, minta steamboat untuk semua krew, dan anda ke… (`miku_market`) | 1 | — |  |
| «keadilan» | fairness, justice | Keadilan bukan ukuran prestasi. Yang penting keputusan. (`azula_group_project`) | 1 | — |  |
| «kecewa» | disappointed | Cakap ucapan itu sempurna, supaya dia tak kecewa. (`azula_speech`) | 1 | — |  |
| «kejamnya» | how cruel | Wah. Kejamnya. (`trio_movie_night`) | 1 | — |  |
| «kejuruteraan» | engineering | …mpulan belajar anda. Salah seorang ialah Lily, pelajar kejuruteraan yang boleh baiki apa saja kecuali tumpuannya sendiri… (`jinx_library`) | 1 | — |  |
| «kejutan» | surprise | …i IT dan pengurus anda, Puan Tan, sedang rancang parti kejutan di kafe pejabat, semasa Mira pergi latihan koir. (`trio_surprise_party`) | 1 | — |  |
| «kelemahan» | weakness | Apakah kelemahan terbesar anda? (`azula_interview`) | 1 | — |  |
| «kelingking» | little finger | Sabtu sebelum pukul 3. Janji. Janji jari kelingking pun boleh. (`jinx_bike_shop`) | 2 | — |  |
| «kena» | have to; get (something unpleasant) | yang kalah kena buat apa? (`jinx_board_game`) | 9 | daily-life, home-condo, office |  |
| «kenaikan» | rise ("kenaikan pangkat" = promotion) | Anda ada temu duga kenaikan pangkat hari Isnin. Pengurus anda, Puan Tan, tawarkan diri untuk "sediakan" anda. Dia pegang… (`azula_interview`) | 1 | — |  |
| «kenduri» | feast, celebratory meal | Saya tak suka kenduri kahwin. (`monday_catchup`) | 1 | — |  |
| «kepastian» | certainty | Untuk kepastian kali ini: dia nak stik itu macam mana tadi? (`azula_restaurant`) | 1 | — |  |
| «kepimpinan» | leadership | …rusi syarikat, Azula, akan beri ucapan di sebuah forum kepimpinan esok, dan dia minta anda tengok latihannya. Ucapan itu… (`azula_speech`) | 1 | — |  |
| «kerisauan» | worry, concern | Anda terangkan dalam satu ayat, kemudian jawab kerisauan itu dengan fakta. (`jinx_demo_day`) | 1 | — |  |
| «ketik» | click, tap | Puan Tan ketik pennya. (`azula_interview`) | 1 | — |  |
| «keyakinan» | confidence | Perlahan? Laju menunjukkan keyakinan. Kenapa aku perlu perlahan? (`azula_speech`) | 1 | — |  |
| «kilang» | factory | Saya pun nak cepat, tapi kilang itu kilang. (`jinx_late_parts`) | 1 | — |  |
| «kimpal» | weld | …tnya sampai hari Isnin. Sekarang hari Rabu. Jinx sibuk kimpal sesuatu, jadi dia bagi telefon kepada anda untuk call pemb… (`jinx_late_parts`) | 1 | — |  |
| «kisah» | story; care ("tak kisah" = don't mind) | Saya tak kisah. (`trio_movie_night`) | 3 | home-condo |  |
| «klik» | click | Ada bunyi klik bila saya tukar gear. Cuba dengar. Boleh tolong baiki? (`jinx_bike_shop`) | 1 | — |  |
| «klip» | clip ("papan klip" = clipboard) | …tawarkan diri untuk "sediakan" anda. Dia pegang papan klip dan pemasa. (`azula_interview`) | 1 | — |  |
| «koir» | choir | …rti kejutan di kafe pejabat, semasa Mira pergi latihan koir. (`trio_surprise_party`) | 1 | — |  |
| «konfeti» | confetti | Konfeti tanpa had. Setuju. (`trio_surprise_party`) | 2 | — |  |
| «kongsi» | share | Kita kongsi bil, ya. (`mamak_lepak`) | 2 | — |  |
| «konsert» | concert | Konsert yang hebat! (`miku_encore`) | 5 | — |  |
| «korusnya» | its chorus | Bilik 7. Mira sudah separuh jalan lagu ketiganya: lagu terbaru Miku, tentunya. Semua orang tahu korusnya. (`miku_karaoke`) | 1 | — |  |
| «kuat» | strong; loud | Lily tengok video bangunan diletupkan, dengan bunyi kuat. (`jinx_library`) | 4 | home-condo, tutorial |  |
| «kumpulan» | group | …bunga. Anda duduk sebelah tetamu yang anda tak kenal. Kumpulan muzik sedang main lagu Miku, dan separuh dewan ikut nyan… (`wedding_invite`) | 2 | — |  |
| «la» | la (spoken particle, as in "nanti la": later) | Nanti la... (`miku_karaoke`) | 3 | office |  |
| «lagu-lagu» | songs | Yeay! Lagu-lagu hebat Miku sepanjang jalan! 🎶 (`trio_road_trip`) | 1 | — |  |
| «lahir» | be born | Hmm, saya lahir di pekan kecil, dan masa umur enam tahun... (`azula_interview`) | 1 | — |  |
| «laju» | fast | Lagu laju. Semua orang boleh nyanyi. (`miku_encore`) | 3 | home-condo |  |
| «laluan» | route, path | Kerisauan yang wajar. Ia cuma terbang ikut laluan tetap atas bangunan, dan ia berhenti di udara jika mengesan orang di bawah. (`jinx_demo_day`) | 1 | — |  |
| «langsir» | curtain | Set! Taman, pukul 9, jauh dari langsir. Janji jari kelingking! (`jinx_fireworks`) | 1 | — |  |
| «lapis» | layer ("kuih lapis" = layered cake) | Seronoknya! Kuih apa yang paling sedap? Saya baru pernah cuba kuih lapis. (`monday_catchup`) | 1 | — |  |
| «lari» | run | Lepas konsert, Miku lari ke arah anda, masih berseri-seri. (`miku_encore`) | 1 | — |  |
| «leher» | neck | Barisan A? Paling depan? Sakit leher! Semak nota. (`trio_movie_night`) | 1 | — |  |
| «lemah» | weak | Tak lemah pun! (`azula_group_project`) | 1 | — |  |
| «lembut» | soft, gentle | Anda puji telefonnya, ingatkan dia dengan lembut, dan minta satu tarikh yang jelas. (`borrowed_money`) | 4 | health |  |
| «lemon» | lemon | Lemon (`miku_sore_throat`) | 1 | — |  |
| «letupan» | explosion | Letupan. Cakap letupan. (`trio_movie_night`) | 4 | — |  |
| «lipat» | fold | Lily lipat kapal terbang kertas dan baling ke seberang bilik. Satu jatuh dalam kopi orang. (`jinx_library`) | 1 | — |  |
| «lumba» | race | …e, Rina, datang ke meja anda untuk ajar satu permainan lumba yang mudah. Dia baca peraturan selama tiga saat, kemudian b… (`jinx_board_game`) | 1 | — |  |
| «lupakan» | forget (it) | Lupakan saja. (`borrowed_money`) | 2 | — |  |
| «madu» | honey | Madu (`miku_sore_throat`) | 1 | — |  |
| «mainan» | toy | ...Fine. Saya bawa balik mainan saya, kalau macam tu. (`jinx_fireworks`) | 1 | — |  |
| «mak» | mum (spoken) | Mak saya betul-betul nak jumpa awak... (`wedding_invite`) | 1 | — |  |
| «makna» | meaning | Anda ucap terima kasih dengan sesuatu yang khusus, jadi lebih ada makna. (`miku_encore`) | 1 | — |  |
| «maknanya» | so that means; its meaning | apa yang jadi, tarikh baru, dan apa maknanya. (`jinx_late_parts`) | 1 | — |  |
| «maksudnya» | it means | Mungkin maksudnya ya! Jom, jom. (`mamak_lepak`) | 8 | health, home-condo, office, tutorial |  |
| «markah» | mark, score | Markah penuh! Awak seorang saja yang dengar peraturan saya. (`jinx_board_game`) | 1 | — |  |
| «medium» | medium | Medium (`azula_restaurant`) | 1 | — |  |
| «medium-rare» | medium-rare (steak) | Medium-rare (`azula_restaurant`) | 1 | — |  |
| «mekaniknya» | the mechanic | Mekaniknya, Siti, tengok basikal anda macam dapat hadiah hari jadi. (`jinx_bike_shop`) | 1 | — |  |
| «melampau» | excessive, over the top | Jadi... melampau sangat ke? Cakap jujur. (`jinx_fireworks`) | 1 | — |  |
| «melenting» | flare up, snap | Cepat melenting. Menarik. (`azula_group_project`) | 1 | — |  |
| «meletup» | explode | Filem aksi itu. Satu bandar meletup. Dalam lima minit pertama! (`trio_movie_night`) | 4 | — |  |
| «memahami» | understand | …Sebelum itu, tiga tahun dalam peruncitan mengajar saya memahami pelanggan. Kini saya bersedia untuk mengetuai pasukan. (`azula_interview`) | 1 | — |  |
| «menarik» | interesting | Cepat melenting. Menarik. (`azula_group_project`) | 5 | daily-life, health, office |  |
| «mengampu» | flatter, suck up to | Tiada apa yang sempurna. Kau cuma mengampu. Cuba lagi, betul-betul. (`azula_speech`) | 1 | — |  |
| «mengecewakan» | disappointing | Jadi kau tak ada sebab langsung? Mengecewakan. (`azula_speech`) | 1 | — |  |
| «mengetuai» | lead | …ajar saya memahami pelanggan. Kini saya bersedia untuk mengetuai pasukan. (`azula_interview`) | 1 | — |  |
| «menunjuk-nunjuk» | show off | Menunjuk-nunjuk! (`family_dinner`) | 1 | — |  |
| «menunjukkan» | show | Perlahan? Laju menunjukkan keyakinan. Kenapa aku perlu perlahan? (`azula_speech`) | 1 | — |  |
| «menyanyi» | sing | Muzikal! Semua orang menyanyi di akhir cerita! (`trio_movie_night`) | 4 | — |  |
| «merata» | everywhere ("merata tempat") | Dua jam kemudian. Tak sangka, anda menang. Konfeti di merata tempat. (`jinx_board_game`) | 1 | — |  |
| «merepek» | talk nonsense | Awak merepek. Mula semula. Sekarang, dulu, akan datang. (`azula_interview`) | 1 | — |  |
| «meriah» | lively, festive | Parti itu meriah. Pukul 8.55 malam, tetamu mula tanya tentang bunga api. (`jinx_fireworks`) | 1 | — |  |
| «meriam» | cannon | Saya buat hiasan! Meriam konfeti. Bunga api dalam bilik. Letupan kecil bila dia masuk. (`trio_surprise_party`) | 1 | — |  |
| «mestilah» | of course, naturally | Mestilah awak sebelahkan DIA. (`trio_road_trip`) | 6 | home-condo |  |
| «mewah» | luxurious | Makan malam dengan pelanggan di restoran mewah, bersama pengurus anda, Puan Tan. Dia pesan stik medium-rare. Yang sampai… (`azula_restaurant`) | 1 | — |  |
| «mikrofon» | microphone | Giliran awak! Nah, mikrofon. Nyanyilah! (`miku_karaoke`) | 1 | — |  |
| «motor» | motorbike | Bila motor itu akan sampai? (`jinx_late_parts`) | 1 | — |  |
| «mulai» | starting from | Mulai pukul 1 (`trio_surprise_party`) | 1 | — |  |
| «mungkin» | maybe, perhaps | Mungkin. (`monday_catchup`) | 23 | daily-life, health, home-condo, office |  |
| «muzikal» | musical | Empat. Muzikal. (`trio_movie_night`) | 1 | — |  |
| «nah» | here you go | Giliran awak! Nah, mikrofon. Nyanyilah! (`miku_karaoke`) | 5 | daily-life, health, office |  |
| «nota» | note | Bukan. Semak nota anda. (`miku_market`) | 61 | daily-life, health, home-condo, office, tutorial |  |
| «nyala» | glow, burn | …i, api biru kecil keluar, dan bunga api terakhir terus nyala terang. (`family_dinner`) | 1 | — |  |
| «nyanyi» | sing (spoken) | Nyanyi lagu (`jinx_board_game`) | 7 | — |  |
| «nyanyilah» | do sing! (nyanyi + -lah) | Giliran awak! Nah, mikrofon. Nyanyilah! (`miku_karaoke`) | 1 | — |  |
| «okey» | okay | Okey. (`mamak_lepak`) | 65 | daily-life, health, home-condo, office, tutorial |  |
| «onde-onde» | onde-onde (sweet glutinous rice balls) | Onde-onde, mestilah! Yang meletup dalam mulut bila gigit. Eh, kopi saya dah siap. Jalan sama-sama? (`monday_catchup`) | 1 | — |  |
| «ooh» | ooh | Ooh, projek baru! Apa masalahnya? (`jinx_bike_shop`) | 2 | — |  |
| «pakar» | expert, specialist | Pakar. (`family_dinner`) | 1 | — |  |
| «pangkat» | rank | Anda ada temu duga kenaikan pangkat hari Isnin. Pengurus anda, Puan Tan, tawarkan diri untuk "sediakan" anda. Dia pegang… (`azula_interview`) | 1 | — |  |
| «papan» | board ("papan klip" = clipboard) | …n Tan, tawarkan diri untuk "sediakan" anda. Dia pegang papan klip dan pemasa. (`azula_interview`) | 2 | — |  |
| «pasal» | about, because of (spoken) | Mereka tak kisah pasal kopi. (`azula_interview`) | 7 | daily-life, home-condo, office |  |
| «pasti» | sure, certain | Pasti? Cuba ulang, tolong. (`miku_sore_throat`) | 9 | health, home-condo, office |  |
| «patung» | statue, figure | Patung durian dikira satu! (`trio_road_trip`) | 1 | — |  |
| «pawagam» | cinema | Jumaat malam selepas kerja. Empat rakan sekerja, satu filem. Anda di luar pawagam. (`trio_movie_night`) | 1 | — |  |
| «pegang» | hold | Minggu depan, letupan. Saya pegang janji itu. (`trio_movie_night`) | 3 | — |  |
| «pekan» | small town | Hmm, saya lahir di pekan kecil, dan masa umur enam tahun... (`azula_interview`) | 1 | — |  |
| «pelabur» | investor | Oh, bijak. Sebenarnya saya pelabur. Boleh saya tanya lagi? (`jinx_demo_day`) | 1 | — |  |
| «pelan» | plan (e.g. a phone plan) | Makan malam mula tepat pukul 6. Tiga hidangan. Pelan tempat duduk. Sudah tentu. (`family_dinner`) | 4 | daily-life |  |
| «pelik» | strange, odd | Saya nak singgah setiap benda pelik tepi jalan. Patung gergasi! (`trio_road_trip`) | 1 | — |  |
| «pemasa» | timer | …diri untuk "sediakan" anda. Dia pegang papan klip dan pemasa. (`azula_interview`) | 1 | — |  |
| «pembentangan» | presentation | Ini rancangannya. Saya buat kajian, penulisan, reka bentuk dan pembentangan. Awak boleh... pilih fon. (`azula_group_project`) | 1 | — |  |
| «pemetik» | lighter ("pemetik api") | …ng pertama sambil sengih. Di akhir, Puan Tan tak ambil pemetik api. Dia petik jari, api biru kecil keluar, dan bunga api… (`family_dinner`) | 1 | — |  |
| «pemula» | starter ("syarikat pemula" = start-up) | …g anda uruskan. Jinx sendiri sampai, pengasas syarikat pemula yang membuat bunga api itu, dengan senyuman lebar dan sebu… (`jinx_fireworks`) | 1 | — |  |
| «pemutar» | turner ("pemutar skru" = screwdriver) | …di gerai dia. Ada bunyi bip. Jinx di bawah meja dengan pemutar skru. (`jinx_demo_day`) | 1 | — |  |
| «pencuci» | cleaner ("pencuci mulut" = dessert) | Makan malam pukul 6. Lepas itu pencuci mulut atas bumbung. Lepas itu nyanyi. (`family_dinner`) | 1 | — |  |
| «pendapat» | opinion | Saya betul-betul nak pendapat jujur awak! (`miku_encore`) | 3 | — |  |
| «penduduk» | resident | Sabtu petang, sejam sebelum parti atas bumbung untuk penduduk kondo yang anda uruskan. Jinx sendiri sampai, pengasas sya… (`jinx_fireworks`) | 1 | — |  |
| «penemu» | interviewer (in "penemu duga") | Semua orang cakap begitu. Penemu duga sudah bosan dengar. (`azula_interview`) | 1 | — |  |
| «penggera» | alarm | Mulai pukul 1. Kita ambil pukul 1.15. Saya pasang penggera. (`trio_surprise_party`) | 1 | — |  |
| «pengunjung» | visitor | Pengunjung datang! Cakap dengan dia! Saya perlu dua minit. Mungkin lima. Bateri empat puluh minit, beritahu dia! (`jinx_demo_day`) | 1 | — |  |
| «penulisan» | writing | Ini rancangannya. Saya buat kajian, penulisan, reka bentuk dan pembentangan. Awak boleh... pilih fon. (`azula_group_project`) | 1 | — |  |
| «penyanyi» | singer | Anda pembantu dalam jelajah konsert seorang penyanyi. Sabtu pagi, telefon anda bunyi. Itu penyanyinya, Miku, dia cakap p… (`miku_sore_throat`) | 1 | — |  |
| «penyanyinya» | the singer | …seorang penyanyi. Sabtu pagi, telefon anda bunyi. Itu penyanyinya, Miku, dia cakap perlahan sangat. (`miku_sore_throat`) | 3 | — |  |
| «peperiksaan» | exam | …u petang di perpustakaan bandar. Anda ulang kaji untuk peperiksaan dengan kumpulan belajar anda. Salah seorang ialah Lil… (`jinx_library`) | 1 | — |  |
| «perai» | leek ("bawang perai") | Bawang perai. (`miku_market`) | 1 | — |  |
| «peranan» | role | …Puan Tan. Mereka rapat, tapi jarang setuju. Teka: apa peranan terbaik anda? (`family_dinner`) | 1 | — |  |
| «peraturannya» | its rules | Anda ulang peraturannya dengan perkataan sendiri dan semak semula. (`jinx_board_game`) | 1 | — |  |
| «perfeksionis» | perfectionist | Saya seorang yang perfeksionis. (`azula_interview`) | 1 | — |  |
| «perkataan» | word | Sahkan. Bina ayat perkataan demi perkataan. (`jinx_bike_shop`) | 58 | daily-life, health, home-condo, office, tutorial |  |
| «permainan» | game | Malam permainan di sebuah kafe permainan papan. Pekerja kafe, Rina, datang ke meja anda untuk ajar satu permainan lumba… (`jinx_board_game`) | 2 | tutorial |  |
| «perniagaan» | business | …ya dalam bidang jualan, kebanyakannya dengan pelanggan perniagaan kecil. Sebelum itu, tiga tahun dalam peruncitan mengaj… (`azula_interview`) | 1 | — |  |
| «perpustakaan» | library | Sabtu petang di perpustakaan bandar. Anda ulang kaji untuk peperiksaan dengan kumpulan belajar anda. Salah seorang ialah… (`jinx_library`) | 1 | — |  |
| «persembahan» | performance | Tekak saya sakit... esok saya ada persembahan. Boleh tolong belikan ubat? Tapi jangan yang ada madu. Saya alah pada madu. (`miku_sore_throat`) | 1 | — |  |
| «pesan» | order; leave a message | Pesan di kaunter. Susun ikut urutan. (`mamak_lepak`) | 8 | daily-life |  |
| «petik» | snap (fingers); pluck | …sengih. Di akhir, Puan Tan tak ambil pemetik api. Dia petik jari, api biru kecil keluar, dan bunga api terakhir terus n… (`family_dinner`) | 1 | — |  |
| «ponteng» | skip (class), play truant | Okey, saya ponteng latihan. (`wedding_invite`) | 1 | — |  |
| «prestasi» | performance | Keadilan bukan ukuran prestasi. Yang penting keputusan. (`azula_group_project`) | 1 | — |  |
| «profesional» | professional | Tutup latihan ini dengan profesional. Bina ayat perkataan demi perkataan. (`azula_interview`) | 1 | — |  |
| «projek» | project | Ooh, projek baru! Apa masalahnya? (`jinx_bike_shop`) | 3 | office |  |
| «puas» | satisfied ("tak puas hati" = dissatisfied) | Awak masih tak puas hati. Jadi cakaplah, apa sebenarnya yang awak mahu? (`azula_group_project`) | 1 | — |  |
| «puji» | praise | Anda puji satu perkara yang khusus, jadi dia tahu pujian itu ikhlas. (`azula_speech`) | 3 | office |  |
| «pujian» | compliment | Jadi? Cakap dengan tepat. Aku tak ada masa untuk pujian yang kabur. (`azula_speech`) | 2 | — |  |
| «puncanya» | the cause | …t, dan siap hari Sabtu, bukan Khamis. Baik: saya jumpa puncanya. Ia hampir meletup. Gurau! Agaknya. (`jinx_bike_shop`) | 1 | — |  |
| «pustakawan» | librarian | Dah lambat. Pustakawan sedang jalan ke arah anda. (`jinx_library`) | 1 | — |  |
| «radio» | radio | Konsert habis. Seluruh dewan sedang nyanyi. Kemudian krew lampu panggil anda guna radio. (`miku_encore`) | 2 | — |  |
| «rahsia» | secret | Aduh, rahsia betul! Satu cerita pun jadilah. (`mamak_lepak`) | 1 | — |  |
| «rancak» | lively | Anda jawab dengan satu butiran, kemudian tanya tentang dia. Sembang pun jadi rancak. (`mamak_lepak`) | 1 | — |  |
| «rancang» | plan | Sekejap, tutup pukul berapa? Saya kena rancang snek. (`jinx_library`) | 4 | — |  |
| «rapat» | close | …rsama Jess dari IT dan pengurus anda, Puan Tan. Mereka rapat, tapi jarang setuju. Teka: apa peranan terbaik anda? (`family_dinner`) | 1 | — |  |
| «rata» | flat, even ("sama rata" = equal) | Anda terima belanja itu dengan terima kasih, dan janji lain kali giliran anda. Semua sama rata. (`mamak_lepak`) | 1 | — |  |
| «rehatkan» | rest (something) | Ya! Terima kasih, terima kasih. Saya rehatkan suara sampai awak datang. (`miku_sore_throat`) | 1 | — |  |
| «reka» | design, invent ("reka bentuk" = design) | Ini rancangannya. Saya buat kajian, penulisan, reka bentuk dan pembentangan. Awak boleh... pilih fon. (`azula_group_project`) | 1 | — |  |
| «renung» | stare at | Fikiran anda kosong. Puan Tan tunggu, renung anda. (`azula_interview`) | 1 | — |  |
| «ringkas» | brief, concise | Sekarang, dulu, akan datang. Jelas. Ringkas. Saya hampir kagum. (`azula_interview`) | 3 | office |  |
| «roket» | rocket | ...roket? Tak boleh? Okey. Saya simpan idea itu dulu. (`jinx_bike_shop`) | 1 | — |  |
| «rumus» | formula | Anda rumus apa yang setiap orang mahu, cadang satu pelan, dan semak semua setuju. (`trio_road_trip`) | 2 | — |  |
| «sahkan» | confirm | Sahkan. Bina ayat perkataan demi perkataan. (`jinx_bike_shop`) | 8 | daily-life, home-condo, office |  |
| «salah» | wrong | Hoi! Ini salah! (`azula_restaurant`) | 20 | daily-life, health, home-condo, office, tutorial |  |
| «salahkan» | blame | Anda mula dengan lembut, cakap apa yang salah tanpa salahkan dia, dan cakap apa yang anda minta. (`miku_market`) | 2 | — |  |
| «sangka» | suppose ("tak sangka" = never expected) | Dua jam kemudian. Tak sangka, anda menang. Konfeti di merata tempat. (`jinx_board_game`) | 1 | — |  |
| «satu-satunya» | the only one | Dokumentari tentang juara catur. Itu satu-satunya pilihan yang bijak. (`trio_movie_night`) | 1 | — |  |
| «sebelah-sebelah» | side by side | Empat tiket muzikal. Tempat duduk sebelah-sebelah. (`trio_movie_night`) | 1 | — |  |
| «sebelahkan» | put next to, seat beside | Mestilah awak sebelahkan DIA. (`trio_road_trip`) | 1 | — | ⚑ |
| «sebenarnya» | actually | Okey, sebenarnya boleh tahan juga. (`jinx_library`) | 12 | health, home-condo, office |  |
| «sebut» | say, mention, pronounce | Sebut semua masalah. (`azula_speech`) | 22 | daily-life, health, home-condo, office, tutorial |  |
| «sedap-sedap» | as one pleases, enjoy | Buat sedap-sedap. (`miku_drinks_run`) | 1 | — |  |
| «sedia» | ready | Lagu ke-12, faham. Lampu sedia! (`miku_encore`) | 7 | daily-life, office, tutorial |  |
| «sediakan» | prepare | Cepat, lagu encore yang mana? Kami nak sediakan lampu! (`miku_encore`) | 3 | — |  |
| «sekurang-kurangnya» | at least | Khamis? Salah, tapi sekurang-kurangnya awal. (`azula_group_project`) | 3 | office |  |
| «selama» | for (a duration) | Filem mula. Selama dua jam, semua diam. (`trio_movie_night`) | 8 | daily-life, health, home-condo |  |
| «sempurna» | perfect | Sempurna! (`azula_speech`) | 6 | — |  |
| «senarai» | list | Anda jumpa senarai itu di bawah kerusi di bilik persalinan. (`miku_encore`) | 5 | office |  |
| «sendiri» | oneself, own | Bunga api yang dia buat sendiri. (`jinx_fireworks`) | 13 | daily-life, health, home-condo, tutorial |  |
| «sengih» | grin | Jess pasang yang pertama sambil sengih. Di akhir, Puan Tan tak ambil pemetik api. Dia petik jari, api biru kecil keluar,… (`family_dinner`) | 1 | — |  |
| «sentuh» | touch | Kita bertolak pukul 7 pagi tepat, paling banyak dua kali berhenti, dan tiada siapa sentuh radio. (`trio_road_trip`) | 1 | — |  |
| «senyuman» | smile | …sas syarikat pemula yang membuat bunga api itu, dengan senyuman lebar dan sebuah kotak besar yang bunyi tik-tik sikit. T… (`jinx_fireworks`) | 1 | — |  |
| «seorang» | one person; alone | Pilih rancangan seorang saja. (`family_dinner`) | 14 | daily-life, health, home-condo |  |
| «sepanjang» | throughout, all along | Yeay! Lagu-lagu hebat Miku sepanjang jalan! 🎶 (`trio_road_trip`) | 6 | daily-life, home-condo |  |
| «sepatutnya» | supposed to, should have | Bengkel Jinx. Dua ratus motor kecil untuk dron dia sepatutnya sampai hari Isnin. Sekarang hari Rabu. Jinx sibuk kimpal s… (`jinx_late_parts`) | 1 | — |  |
| «serentak» | at the same time | …), Jess (IT) dan Puan Tan (pengurus anda). Semua cakap serentak. (`trio_road_trip`) | 1 | — |  |
| «serumah» | housemate; in the same house | …45 malam. Futsal baru habis. Ada mesej dari Ken, kawan serumah anda: "Kalau pergi mamak, tapau roti telur satu untuk aku… (`mamak_lepak`) | 1 | — |  |
| «seseorang» | someone | Err... boleh tak seseorang buat keputusan? (`trio_road_trip`) | 2 | — |  |
| «sesiapa» | anyone | Anda mula dengan lembut, cakap apa yang salah tanpa salahkan sesiapa, dan sebut apa yang dia pesan. (`azula_restaurant`) | 2 | — |  |
| «sesuatu» | something | Semua orang buat sesuatu. (`trio_surprise_party`) | 19 | daily-life, home-condo, office, tutorial |  |
| «setimbun» | a pile of | Setimbun buku. (`jinx_fireworks`) | 1 | — |  |
| «sifat» | quality; adjective ("kata sifat") | Slaid 3 dan 5: terlalu banyak teks, tiada angka. Satu idea satu slaid. Bukti, bukan kata sifat. (`azula_group_project`) | 1 | — |  |
| «skru» | screw | …dia. Ada bunyi bip. Jinx di bawah meja dengan pemutar skru. (`jinx_demo_day`) | 1 | — |  |
| «snek» | snack | Lapan! Banyak masa untuk snek. (`jinx_library`) | 1 | — |  |
| «solo» | solo | Seronok! Lain kali, solo, okey? (`miku_karaoke`) | 1 | — |  |
| «steamboat» | steamboat (hotpot) | Untuk steamboat, cendawan pun segar hari ini. Nak? (`miku_market`) | 1 | — |  |
| «stik» | steak | Maaf. Stik ini well-done. Dia pesan medium-rare. (`azula_restaurant`) | 1 | — |  |
| «stop» | stop | Anda stop, cakap apa yang anda tak faham, dan beri tekaan terbaik anda. (`trio_road_trip`) | 7 | daily-life, health, home-condo, office |  |
| «suara» | voice | Ais tak bagus untuk suara dia. Semak nota anda. (`miku_drinks_run`) | 6 | daily-life, tutorial |  |
| «suaranya» | her/his voice | Maaf, satu lagi: ada minuman panas? Rakan sekerja saya perlukan minuman panas untuk suaranya. (`miku_karaoke`) | 1 | — |  |
| «sukarelawan» | volunteer | Anda jadi sukarelawan di belakang pentas sebuah konsert. Dua puluh minit sebelum konsert mula, penyanyinya, Miku, cari s… (`miku_encore`) | 1 | — |  |
| «sungguh» | truly, really | Saya pun harap boleh, sungguh. Tapi saya terus datang ke makan malam, dan saya pasti tegur mak awak. (`wedding_invite`) | 1 | — |  |
| «syabas» | well done | Syabas, Azula. (`azula_speech`) | 1 | — |  |
| «syaratnya» | its condition | Anda kata ya untuk apa yang anda boleh, beri syaratnya, dan kekal mesra. (`wedding_invite`) | 1 | — |  |
| «tahan» | last, endure | Bateri tahan berapa lama? (`jinx_demo_day`) | 1 | — |  |
| «tahap» | level | Seterusnya! Nak apa? Tahap gula berapa? (`miku_drinks_run`) | 2 | tutorial |  |
| «tahniah» | congratulations | Terima kasih banyak! Tahniah dapat bonus. Lain kali saya belanja pula. (`mamak_lepak`) | 1 | — |  |
| «tangki» | tank | Maaf, apa itu "penuh ke penuh"? Kami pulang dengan tangki penuh? (`trio_road_trip`) | 1 | — |  |
| «tauhu» | tofu | Jadi, cendawan? Tauhu? (`miku_market`) | 1 | — |  |
| «tawarkan» | offer | Anda tolak untuk nyanyi seorang, beri sebab, dan tawarkan sesuatu yang anda boleh buat. (`miku_karaoke`) | 3 | home-condo |  |
| «tea» | tea (as in bubble tea) | Di kedai bubble tea, barisan panjang. Akhirnya tiba giliran anda. (`miku_drinks_run`) | 1 | — |  |
| «temu» | meet (in "temu duga", interview) | Soalan terakhir: temu duga sebenar pukul berapa? (`azula_interview`) | 1 | — |  |
| «tentang» | about | Ceritakan tentang diri anda. Mula. (`azula_interview`) | 19 | daily-life, health, home-condo, office, tutorial |  |
| «tentu» | certain ("sudah tentu" = of course) | Eee. Sudah tentu. (`family_dinner`) | 4 | — |  |
| «tentunya» | certainly | Bilik 7. Mira sudah separuh jalan lagu ketiganya: lagu terbaru Miku, tentunya. Semua orang tahu korusnya. (`miku_karaoke`) | 1 | — |  |
| «tepi» | side, edge | K! Tepi. Sesuai untuk baling bertih jagung. Gurau! (`trio_movie_night`) | 2 | — |  |
| «tepuk» | clap, pat ("tepuk tangan" = applaud) | Oh, dan peraturan empat: setiap kali orang sebut "jalan", semua tepuk tangan. Faham? (`jinx_board_game`) | 3 | — |  |
| «terakhir» | last, final | Kali terakhir aku cakap: aku belanja! 😄 (`mamak_lepak`) | 6 | daily-life, office |  |
| «terang» | bright | …biru kecil keluar, dan bunga api terakhir terus nyala terang. (`family_dinner`) | 1 | — |  |
| «terangkan» | explain | Anda terangkan simptom utama, bila ia mula, dan satu butiran penting. (`miku_sore_throat`) | 6 | daily-life, health |  |
| «teratur» | orderly | Apa kata kita gabungkan semuanya? Makan malam yang teratur pukul 6, pencuci mulut atas bumbung dengan sedikit bunga api… (`family_dinner`) | 1 | — |  |
| «terbang» | fly | Soalan bagus. Ia terbang atas bangunan saja. Ia stop kalau nampak orang. (`jinx_demo_day`) | 1 | — |  |
| «terbaru» | latest | Bilik 7. Mira sudah separuh jalan lagu ketiganya: lagu terbaru Miku, tentunya. Semua orang tahu korusnya. (`miku_karaoke`) | 1 | — |  |
| «terkejut» | surprised, shocked | Hari Sabtu tiba. Kek itu sempurna. Mira sangat terkejut. (`trio_surprise_party`) | 1 | — |  |
| «tertinggi» | highest | Puan Tan potong stik itu. Sempurna. Dia angguk sekali: pujian tertinggi. (`azula_restaurant`) | 1 | — |  |
| «tetap» | fixed; still | Salah. Datang sejam awal lebih baik daripada sejam lewat, tapi tetap salah. (`azula_interview`) | 4 | home-condo, office |  |
| «tiba» | arrive | Hari Sabtu tiba. Kek itu sempurna. Mira sangat terkejut. (`trio_surprise_party`) | 2 | — |  |
| «tiba-tiba» | suddenly | biru, merah jambu, dan satu yang tulis nama anda. Semua orang bersorak. Lepas itu, Jinx datang, tiba-tiba senyap. (`jinx_fireworks`) | 1 | — |  |
| «tik-tik» | tick-tick | …engan senyuman lebar dan sebuah kotak besar yang bunyi tik-tik sikit. Teka: apa dalam kotak itu? (`jinx_fireworks`) | 1 | — |  |
| «tolonglah» | please help (tolong + -lah) | Jadi... minuman panas? Tolonglah! (`miku_karaoke`) | 2 | — |  |
| «topeng» | mask | (dari balik topeng) "Minggu depan" bukan tarikh! Isnin? Jumaat? Tanya! (`jinx_late_parts`) | 1 | — |  |
| «tumpuannya» | her/his concentration | …pelajar kejuruteraan yang boleh baiki apa saja kecuali tumpuannya sendiri. Lima minit kemudian, dia sudah bosan. (`jinx_library`) | 1 | — |  |
| «ukuran» | measure, yardstick | Keadilan bukan ukuran prestasi. Yang penting keputusan. (`azula_group_project`) | 1 | — |  |
| «ulang» | repeat | Pasti? Cuba ulang, tolong. (`miku_sore_throat`) | 12 | daily-life, health, home-condo, office |  |
| «urus» | manage | …an. Anda sedang rancang perjalanan kereta dengan Mira (urus acara pasukan), Jess (IT) dan Puan Tan (pengurus anda). Semu… (`trio_road_trip`) | 1 | — |  |
| «uruskan» | handle, take care of | Lain kali, biar saya uruskan. (`azula_restaurant`) | 5 | office |  |
| «utamanya» | the main (point) | Azula mula cakap. Lepas isi utamanya, dia diam sekejap. Dewan jadi senyap, kemudian semua orang tepuk tangan. Selepas it… (`azula_speech`) | 1 | — |  |
| «video» | video | Lily tengok video bangunan diletupkan, dengan bunyi kuat. (`jinx_library`) | 4 | daily-life, tutorial |  |
| «wajar» | reasonable | Kerisauan yang wajar. Ia cuma terbang ikut laluan tetap atas bangunan, dan ia berhenti di udara jika mengesan orang di bawah. (`jinx_demo_day`) | 1 | — |  |
| «well-done» | well-done (steak) | Well-done (`azula_restaurant`) | 1 | — |  |
| «yakin» | confident, sure | Laju memang nampak yakin. Tapi kalau orang terlepas isi terbaik puan, mereka tak boleh bersetuju dengannya. (`azula_speech`) | 1 | — |  |
| «yay» | yay | Yay! Okey, makan malam. Saya simpan tempat untuk awak. (`wedding_invite`) | 1 | — |  |
| «yeay» | yeay | Yeay! Lagu-lagu hebat Miku sepanjang jalan! 🎶 (`trio_road_trip`) | 2 | — |  |
| «yelah» | yes, all right (spoken) | Yelah. Esok. (`jinx_board_game`) | 2 | — |  |
| «yesss» | yes! | Lima minit lagi! Yesss! (`family_dinner`) | 1 | — |  |
| «zaman» | era, period | Berhenti. Mereka tak perlu tahu zaman kanak-kanak awak. (`azula_interview`) | 1 | — |  |

### tutorial (20 words)

| Word | Meaning | Example (scene) | Scenes | Also in | Flag |
| --- | --- | --- | ---: | --- | :-: |
| «alatan» | tools, equipment | Sekarang, mari cuba alatan. Mula-mula, semak ingatan. (`how_to_play`) | 1 | — |  |
| «baris» | row, line | Bagus. Awak pilih satu baris, sebut dengan kuat, dan nilai diri sendiri. Kad di atas tunjuk idea yang sama pada tahap lain. (`how_to_play`) | 1 | — |  |
| «besarkan» | enlarge, make bigger | …di atas. ⚙ untuk tukar pilihan semasa babak. Aa untuk besarkan teks. End (Tamat) untuk tamatkan babak dan tengok keputu… (`how_to_play`) | 1 | — |  |
| «haa» | haa (interjection) | Haa, hai. (`how_to_play`) | 1 | — |  |
| «ingatan» | memory | Sekarang, mari cuba alatan. Mula-mula, semak ingatan. (`how_to_play`) | 1 | — |  |
| «kemajuan» | progress | …a, pilih babak rawak, kumpul kerangka ayat, dan tengok kemajuan. (`how_to_play`) | 1 | — |  |
| «kerangka» | framework | …juga boleh latih kosa kata, pilih babak rawak, kumpul kerangka ayat, dan tengok kemajuan. (`how_to_play`) | 1 | — |  |
| «kosa» | as in "kosa kata": vocabulary | …gkah seterusnya. Di laman utama, awak juga boleh latih kosa kata, pilih babak rawak, kumpul kerangka ayat, dan tengok ke… (`how_to_play`) | 1 | — |  |
| «laman» | page, site ("laman utama" = home page) | …, penilai tunjuk tahap awak dan langkah seterusnya. Di laman utama, awak juga boleh latih kosa kata, pilih babak rawak,… (`how_to_play`) | 1 | — |  |
| «melati» | jasmine | Teh melati (`how_to_play`) | 1 | — |  |
| «mini» | mini | Seterusnya, permainan mini. Bina ayat: tekan perkataan ikut urutan. (`how_to_play`) | 1 | — |  |
| «nada» | tone | Hmm. Pendek, dan agak dingin. Tengok label nada! (`how_to_play`) | 1 | — |  |
| «nilai» | value; evaluate | Bagus. Awak pilih satu baris, sebut dengan kuat, dan nilai diri sendiri. Kad di atas tunjuk idea yang sama pada tahap lain. (`how_to_play`) | 1 | — |  |
| «penerangan» | explanation, description | …Tekan 🦁 di bawah satu baris bila-bila masa untuk baca penerangan dalam bahasa anda. (`how_to_play`) | 1 | — |  |
| «penghujung» | end | Anda ucap terima kasih untuk sesuatu yang khusus. Itulah penghujung tutorial! (`how_to_play`) | 1 | — |  |
| «penilai» | evaluator | Selepas setiap babak, penilai tunjuk tahap awak dan langkah seterusnya. Di laman utama, awak juga boleh latih kosa kata,… (`how_to_play`) | 1 | — |  |
| «rawak» | random | …an utama, awak juga boleh latih kosa kata, pilih babak rawak, kumpul kerangka ayat, dan tengok kemajuan. (`how_to_play`) | 1 | — |  |
| «semakan» | check, review | Satu lagi: di skrin seterusnya, cuba Semakan Tahap. Lebih kurang sepuluh minit, dan saya akan cadang tahap yang sesuai u… (`how_to_play`) | 1 | — |  |
| «tatabahasa» | grammar | Ambil ujian tatabahasa. (`how_to_play`) | 1 | — |  |
| «tutorial» | tutorial | Anda ucap terima kasih untuk sesuatu yang khusus. Itulah penghujung tutorial! (`how_to_play`) | 1 | — |  |

## Flags: Indonesian-looking, misspelt or sensitive

Nothing in the Malay lines was changed. These are for you (or a native reader) to check; I have not verified any of them against Kamus Dewan.

| Word | Where | Why flagged |
| --- | --- | --- |
| «anjing» | `barking_dog` | cultural check: "anjing" can offend some Malay-Muslim listeners, and is also an insult; here it means a neighbour's pet, so you may prefer to keep it out of a pre-taught list or add a note |
| «baikan» | `jinx_bike_shop` | check: the usual nouns are "pembaikan" or "baik pulih"; "baikan" may be a coined form |
| «bergoreng» | `blood_test` | check: usual form is "makanan yang digoreng" or "makanan goreng"; "bergoreng" looks non-standard |
| «kesulitan» | `card_blocked`, `wifi_down` | check: Indonesian also uses "kesulitan" for "difficulty"; in Malaysian apologies "ketidakselesaan" or "kesulitan" are both seen, so you may want to confirm the preferred form |
| «mall» | `grab_pickup` | check: "mall" is English; the Indonesian spelling is "mal", and the Malay term is "pusat beli-belah" (used elsewhere in these scenes) |
| «parkir» | `visitor_parking` | looks Indonesian: the usual Malaysian forms are "tempat letak kereta" or the English "parking"; ledger L-0795 «parkir berganda» uses the same stem, so you may want both checked together |
| «pesawat» | `airport_checkin` | looks Indonesian: Malaysians usually say "kapal terbang" for the aeroplane ("pesawat" is more formal or technical in Malaysian Malay) |
| «sebelahkan» | `trio_road_trip` | check: looks like a coined verb; the usual way to say it is "duduk sebelah dia" or "letak sebelah dia" |

Also worth a glance, though I believe they are acceptable Malaysian usage: «diperbaharui» and «pembaharuan» (`phone_plan`) follow «baharu» rather than the Indonesian «diperbarui»; «polisi», «prestasi» and «tren» are common in Malaysia. «pesakit» and «restoran» were named in step 6a as Stage 3 backlog examples; both are in group (c) here. Informal or spoken forms (for example «je», «la», «kejap», «tau», «sori», «komplen», «ngantuk», «makin», «pasal», «kesian», «yelah») follow the authoring rule that other characters may use spoken forms if an explainer points them out; I did not check that each has one. A scan of all text for common Indonesian-only markers (bisa, nggak, mau, kantor, mobil, udah, banget and similar) found none.

## Questions for Sam

1. **Group (c) is large: 848 words**, against 82 Jambatan cards today. 516 of them appear in one scene only; 332 appear in two or more, and 216 in three or more. Do you want all 848 as bridge-only rows, or a first batch (for example the words in three or more scenes), leaving single-scene words for later? The most widely met are «okey» (65 scenes), «nota» (61), «perkataan» (58), «bina» and «ayat» (50 each), «demi» (46).
2. **What is a word?** About 28 of the (c) words are fillers or interjections («hmm», «haha», «eh», «aduh»…), and others are English insertions («call», «date», «cool», «fine», «game», «order»…). Should these get Jambatan cards, or be excluded from the "every firstMet word has a card" rule?
3. **The corrections to the 15 step 6a lists** (names out, seven ordinary words in; no chapter changed). Accept? If you would rather keep step 6a's lists exactly, say so and I will revert those eight entries.
4. **Practice-pool words.** Should «hidup» (L-1308) and «giliran» (L-1309), the two "not core" Kata-Kata practice-pool rows, hold six scenes at chapter 18, or count as no chapter like the Jambatan words (then the six scenes tag as shown in "Chapter 17 and 18 drivers")? (This carries step 6a question 4 forward with more evidence.)
5. **Spoken forms.** Nine chapter 17 scenes are at 17 only because of «ni», «kan», «tu» or «macam tu». Keep them as chapter 17 drivers (as tagged), or ask step 6 to grade them out? (Step 6a question 5, still open.)
6. **The tutorial scene.** `how_to_play` is tagged too ("every Malay scene"). Its 77 `firstMet` words include app vocabulary («tutorial», «tahap», «semakan», «kosa», «babak»…) and the pack has no Jambatan theme. Keep its tag, or leave it out of the Kata-Kata bridge?
7. **Names list.** The skip list above is my own; Cikgu Sensai's proper-noun list was not available to me this session (the attach was refused, and this brief only authorised the Kata-Kata ledger). Do you want me to re-run with that list? The two lists should agree on the names; I expect no chapter would change.

## Checks and not verified

- Before the tags commit: `npm run build` passed; `npm test`: 22 test files, 100 tests passed; `npm run test:e2e` passed (all 75 episodes, three learnt languages, in airplane mode). I also broke `course.json` five ways on purpose (a missing episode, a missing `plannedChapter`, chapter 19, a stale `firstMet` word, a chapter below the plan) and the build failed each time with a clear message; the file was restored.
- **Hashes for step 6b:** tags commit **`cf44462`** (adds `course.json` for all 75 scenes, the build check and the test); the final `main` hash is the commit that adds this report and the CSV, given in the hand-off message. It is docs only, and the content under `content/packs/` is identical at both. Build, unit tests and e2e were re-run before it.
- Not verified: Kamus Dewan (all meanings and flags are my reading); the ledger's own placements (read as they are); that my grouping of multi-word ledger phrases matches Kata-Kata's own in edge cases; whether names I skipped match Cikgu Sensai's list; Kata-Kata step 6b has not run, so nothing downstream is confirmed.
- The audit script is not committed (it reads another repo's ledger). The method above and the tables reproduce it; the full per-word data is in the companion CSV.
