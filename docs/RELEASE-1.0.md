# Hanashishou 話匠: road to 1.0

Sam chose this definition on 2 November 2026: **1.0 = release-ready, plus the classroom features.** Content keeps growing through 1.x, towards 139 episodes per learnt language.

The current version is **0.9.0** (release candidate). Bump `package.json` to 1.0.0 once every item below is ticked.

## Status

| # | Item | Status | Who |
|---|---|---|---|
| 1 | SPEC section 14 MVP acceptance criteria | ✅ Met; the offline e2e checks them on every change | Claude |
| 2 | Three learnt languages (English, Japanese, Malay) in parity: 61 episodes / 126 scenes each, with tutorial, Level Check, game room and progress | ✅ Done | Claude |
| 3 | Classroom: exportable results card (print/PDF, share) | ✅ Done | Claude |
| 4 | Classroom: two-student pair mode (one phone, take roles, swap each scene) | ✅ Done | Claude |
| 5 | Progress dashboard and shareable report | ✅ Done | Claude |
| 6 | Privacy statement in the app (Settings) | ✅ Done | Claude |
| 7 | **Native-speaker review of all Japanese**: UI, explainers, stories, Level Check questions, mascot name 獅子王師匠 | ⏳ To do | Sam to find a reviewer; work from `docs/translation-review.md` |
| 8 | **Native-speaker review of all Malay**: the same scope, plus the band 1-2 root-word rule | ⏳ To do | Sam to find a reviewer |
| 9 | **Teacher review of the Level Check**: are questions pitched at the right CEFR level, and are the guides (IELTS, JLPT) worded fairly? | ⏳ To do | A language teacher |
| 10 | **Real-phone test**: iPhone (Safari) and Android (Chrome) install to the home screen, airplane mode, voices (offline check, text-only fallback), pair mode, print/share | ⏳ To do: checklist in `docs/PHONE-TEST.md` | Sam |
| 11 | **Small pilot**: about 5 learners for a week; fix what the 💬 feedback codes report | ⏳ To do | Sam collects; Claude fixes |
| 12 | Accessibility and PWA audit (Lighthouse, screen reader spot check, contrast in all four themes) | ✅ Automated audit passes on every change (11 Dec 2026): axe finds nothing in any theme or language, Lighthouse Accessibility 100 and Best Practices 100. The screen reader spot check is in `docs/PHONE-TEST.md` (section 4) | Claude; spot check Sam |
| 13 | Cloudflare production deploy from `main` confirmed, including service worker updates | ⏳ To confirm | Sam (dashboard) |
| 14 | Name check: native reaction to "Hanashishou 話匠" (SPEC 16) | ⏳ To do | Sam |
| 15 | Character cameos (Miku, Jinx, Azula as role cameos): decided 2026-12-11 to keep them while the app is for Sam's own class use only; revisit before any public release, given the rights note in AUTHORING.md | ✅ Decided (class use) | Sam |
| 16 | Changelog and 1.0.0 version bump | ⏳ Last step | Claude |

## After 1.0 (1.x)

- **Content:** more episodes towards 139 per learnt language (currently 61), in batches of 3-4 in all three languages.
- **Recorded audio:** native volunteers record lines as static files. This stays free and works offline.
- **Contributor template:** teachers write scenes in a shared sheet and Claude converts them.
- **Out of scope while the app stays zero-cost:**
  - anonymised response logs and cloud sync, which need a server and consent (SPEC Phase 3);
  - comparisons with other learners, for the same reason.
