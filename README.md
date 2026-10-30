# Hanashishou 話匠

*Train with the master. Speak like a lion.*

A free, offline, browser-based game for practising spoken English through branching, chat-style conversations set in everyday life in Malaysia. Built for Japanese working adults learning English, playable on phone and PC.

- **Spec:** [SPEC.md](SPEC.md) is the source of truth for scope and design.
- **Status:** Phase 1 (MVP) complete and live: eight episodes across Office, Home and Condo, Daily Life and Health, all node types, three minigames, the Vocabulary Trainer (116-word starter deck), Random picker, Framework Library and an Evaluator with an action list, all playable offline.
- **Learn English, Japanese or Malay:** every episode, ladder, minigame and the full vocabulary deck exist in all three. The Japanese versions are localised to Japan (station taxi pickup, ramen shop, Japanese office, マンション, 内科 and 薬局, dentist booking with a phone number); the Malay versions stay in Malaysia in standard Malay, with everyday spoken Malay from other characters explained. Each language keeps its own level, deck, save and history.
- **Languages:** interface and explanations in English, Japanese or Malay. All Japanese and Malay is a first draft pending native review: see [docs/translation-review.md](docs/translation-review.md).
- **Level guide:** each level shows rough CEFR, IELTS and JLPT equivalents so learners can place themselves.
- **Backup:** save progress to a local JSON file and restore it on any device (Settings → Backup and restore). Nothing is uploaded.
- **Play options** (Settings, or ⚙️ during a scene): help in stages (full, spoilers, partial, none), conversation timer (off, relaxed, natural, quick), notepad (assist, recall, off), listen-first line text, read-aloud, text size (Aa) and four colour themes.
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
npm test             # unit tests (level system, Evaluator, notepad, SM-2, quiz modes on every card, every story path at every band)
npm run build        # production build into dist/
npm run test:e2e     # after build: offline smoke test in Chromium (airplane mode: every episode in all three languages, vocab review, random, frameworks, notepad, backup and restore, reset)
```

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
src/random    Random picker (unplayed first, then least recently played)
src/store     on-device progress (IndexedDB)
```
