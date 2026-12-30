# Hanashishou 話匠

*Train with the master. Speak like a lion.*

A free, offline, browser-based game for practising spoken English through branching, chat-style conversations set in everyday life in Malaysia. Built for Japanese working adults learning English, playable on phone and PC.

- **Spec:** [SPEC.md](SPEC.md) is the source of truth for scope and design.
- **Status:** version 0.9.0, a 1.0 release candidate (see `docs/RELEASE-1.0.md`). Phase 1 (MVP) complete and live: a guided tutorial ("Start here", offered on Home to new students, hosted by the mascot Sifu Shishi-ou) that hands off to a Level Check (adaptive placement estimating CEFR A1 to C1, with IELTS or JLPT guides and a suggested starting level) plus 36 episodes across Office, Home and Condo, Daily Life, Health and Social Life (including 16 special-guest episodes with recurring generic roles such as the chairperson, the singer and the inventor, and linked conversations that remember earlier ones and offer "Keep talking" for long sessions), a feedback composer with reference codes, a buy-time quick-time event, a Game room for playing one game type at a time, a Progress dashboard with a printable report, pair mode for two students on one phone, an exportable results card, emoji strips that set each scene, separate levels per learnt language, all node types, three minigames, the Vocabulary Trainer (about 205 cards per language), Random picker, Framework Library (24 frameworks) and an Evaluator with an action list, all playable offline. **Focus packs** (集中練習, English learners, added 28 Nov 2026): three grammar packs of 30 items (tenses at work, prepositions, softening and conditionals), eight "finish the email" tasks and twelve free-talk cards at bands 2 to 4 (≈ B1 to C1), with a class view for a laptop, TV or iPad (presenter-clicker keys, records nothing for the device's learner unless switched on; SPEC 8.2). **Lesson mode** (added 28 Nov 2026): one 25 to 30 minute lesson per grammar pack in five timed parts, self-paced or teacher-led in class view, mixing right answers at three levels with deliberately wrong sentences, each typed by error and explained (`npm run check:lessons`; arguable ones listed in `docs/lesson-review.csv`). **Exam practice** (試験対策, English learners, added 12 Dec 2026): original TOEIC-style reading questions in the layout of Parts 5, 6 and 7, practice or timed, with reasons in English and Japanese and a plain result that is never shown as a TOEIC score (SPEC 8.3, `docs/EXAM.md`; not affiliated with ETS). A **Mixed test** (added 22 Dec 2026) times 20 or 40 questions drawn across 47 grammar and reading concepts and shows results by idea, weakest first, for pre-test revision. **Redo my mistakes by concept** (added 22 Dec 2026): every question has a concept (what it tests), and Redo my mistakes asks a different question of the concept that was missed, never the same one while another exists; every concept has at least 6 different questions (SPEC 8.2, `docs/variety.md`).
- **Learn English, Japanese or Malay:** every episode, ladder, minigame and vocabulary deck exists in all three. The Japanese versions are localised to Japan, with band 1 kept to Minna no Nihongo Shokyu I grammar. The Malay versions stay in Malaysia; bands 1-2 use root words (no be-/ber-/meN- verbs) and everyday loanwords such as "deadline", and bands 3-4 introduce the affixed standard forms. References and their limits: [docs/sources.md](docs/sources.md). Each language keeps its own level, deck, save and history.
- **Languages:** interface and explanations in English, Japanese or Malay. All Japanese and Malay is a first draft pending native review: see [docs/translation-review.md](docs/translation-review.md).
- **Level guide:** each level shows rough CEFR, IELTS and JLPT equivalents so learners can place themselves.
- **Backup:** save progress to a local JSON file and restore it on any device (Settings → Backup and restore). A file can also be combined with what is on a device, so a student's progress goes home in a file (Students → Classes and reports → Save progress file) and comes back into the teacher's copy (Students → Open a progress file). Nothing is uploaded.
- **Coming from Kata-Kata:** learners who studied Malay words in [Kata-Kata](https://katakata.vonhatsune.workers.dev/) (the Malay word trainer) export a word file there and bring it in here (`#/katakata`, also linked from Vocabulary and Settings). Matching words join the Malay deck with their review schedule (both apps use SM-2 with the same card state), Malay becomes the learnt language, and a starting band is suggested. Logic: `src/bridge/katakata.ts`. Kata-Kata also links into lessons, rounds and episodes with `?target=en|ms|ja` (confirm card first), `&topic=<topic>` and a `← Kata-Kata` return chip (`from=katakata&concept=<id>&back=<route>`, allowlisted): SPEC 8.2, `src/app/links.ts`.
- **Play options** (Settings, or ⚙️ during a scene): audio (listen and speak, no speaking, no listening, or silent for trains), help in stages (full, spoilers, partial, none), conversation timer (off, relaxed, natural, quick), notepad (assist, recall, off), listen-first line text, read-aloud, text size (Aa) and four colour themes (Royal Lion Gold, Sapphire Blue, Electric Neon, Ocean Teal).
- **Cost:** zero to run. Static Progressive Web App, no backend, hosted on Cloudflare (Workers static assets, free plan). See [DEPLOY.md](DEPLOY.md).
- **Writing content:** [docs/AUTHORING.md](docs/AUTHORING.md).

## Stack

Vite + TypeScript + Preact, ink stories run by inkjs, service worker via vite-plugin-pwa (Workbox),
saves in IndexedDB, speech via the browser's Web Speech API. No external fonts, scripts or runtime network calls.

## Commands

```
npm install
npm run dev          # compile content, start dev server (open on your phone via the LAN address)
npm run content      # compile and lint ink stories and language files
npm run lang:sync    # add missing support-language keys as placeholders (e.g. a new language)
npm run lang:review  # regenerate docs/translation-review.md (English | 日本語 | JA → EN | Bahasa Melayu)
npm run check:lessons # check the Lesson mode content, print counts per lesson, rewrite docs/lesson-review.csv
npm test             # unit tests (level system, Evaluator, notepad, SM-2, quiz modes on every card, every story path at every band)
npm run build        # production build into dist/
npm run test:e2e     # after build: offline smoke test in Chromium (airplane mode: every episode in all three languages, vocab review, random, frameworks, notepad, backup and restore, reset)
```

On GitHub, `.github/workflows/check.yml` runs the build, `npm test` and the four e2e scripts (Playwright 1.63.0, headless Chromium, added in CI only) on every pull request and every push to `main`, so a change made where no browser can run (Claude Duet) still has its screens checked. It maps the system font to Inter (`.github/fonts/56-prefer-inter.conf`, a stand-in for the phone's SF Pro), because Ubuntu's default DejaVu Sans is much wider than a phone's font and fails the sideways-phone fit checks.

`.github/workflows/a11y.yml` is the accessibility audit (RELEASE-1.0 item 12). `tests/e2e/a11y.mjs` runs axe-core (WCAG 2.1 A/AA and best practices) on 20 screens plus the first-run check, in all four themes light and dark, high contrast, and the Japanese and Malay interface; any serious or critical WCAG finding fails the check, and every colour pair below the minimum is listed in the log. Lighthouse then scores the start page (mobile and desktop). Colour rules: text uses `--accent-text`, `--warm` and `--formal` rather than fixed colours, and nothing readable is faded with `opacity`.

## Layout

```
content/      stories (ink), ladders, minigames, vocabulary, language files: no code
scripts/      build-time content compiler and linter, language sync, icon renderer
src/engine    ink runner and tag parser (the only code that touches inkjs)
src/app       app shell, routing, scene player
src/nodes     one UI component per scene node type
src/minigames plug-in minigames (Sentence Builder, Phrase Fit, Vocabulary check) with a standard interface
src/level     signals in, band out
src/evaluator session and overall results, ladder comparisons, next step
src/notepad   assist / recall / off
src/speech    voice selection, offline check
src/vocab     deck, seven quiz modes, swappable spaced-repetition scheduler (SM-2)
src/focus     Focus packs (集中練習): grammar rounds, finish the email, free talk; class view for a laptop or TV
src/exam      Exam practice (試験対策): reading and listening in exam formats for the three languages (English: TOEIC-style), practice and timed modes, and the mixed test
src/bridge    import from Kata-Kata (word file → Malay deck)
src/app/links.ts  deep-link parameters (target, topic, return chip) and the back-route allowlist
src/levelcheck Level Check rules (level by skill, checkpoint, progress, ideas to practise; plan in docs/LEVEL-CHECK.md)
src/random    Random picker and Home's rotating suggestion (unplayed first, then least recently played; skips the tutorial)
src/store     on-device progress (IndexedDB)
```
