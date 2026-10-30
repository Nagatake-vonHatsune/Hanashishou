# Instructions for Claude Code

This project is **Hanashishou 話匠**, an offline English speaking-practice game. Read SPEC.md in full before doing anything. It is the product spec and the source of truth.

Naming: always spell it "Hanashishou" in English text, use `hanashishou` for identifiers, and show the kanji 話匠 wherever the name appears in the UI (SPEC.md section 1.1).

## Current task: Phase 1 (MVP, SPEC.md section 14)

1. Start in plan mode. Propose the stack, folder structure, module boundaries (section 12.2) and the ink compile pipeline (section 16). Wait for Sam's approval before writing code.
2. Build a vertical slice first: the Daily Life "Grab pickup" episode running end to end on a phone, in airplane mode, with text-to-speech, one minigame, the notepad and the Evaluator. Sam tests it on his phone before anything else is built.
3. Then build the remaining MVP features and sample episodes against the acceptance criteria in section 14.
4. Deploy to Cloudflare using Workers static assets (free plan).

## Rules

- Zero running cost. No paid services, no runtime server, no runtime network calls, no analytics.
- Offline-first: everything bundled and cached by the service worker. No external fonts or scripts at runtime.
- All text stored by language from day one. Content (ink stories, language files) kept separate from code.
- Support languages (Japanese, Malay): Sam asked on 30 Oct 2026 for full first-draft translations instead of placeholders. Keep `docs/translation-review.md` current (`npm run lang:review`, with JA back-translations in `content/review/ja.backtranslation.json`). All Japanese and Malay still needs native-speaker review before public release.
- Text-to-speech: follow SPEC.md section 11 exactly (prefer local voices, start speech from a tap on iOS, text-only fallback).
- If anything in the spec is ambiguous or contradicts itself, ask Sam rather than guessing.
