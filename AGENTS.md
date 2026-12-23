# Instructions for AI builders (Claude Code, Codex and others)

This project is **Hanashishou 話匠**, an offline English speaking-practice game. Read SPEC.md in full before doing anything. It is the product spec and the source of truth.

Naming: always spell it "Hanashishou" in English text, use `hanashishou` for identifiers, and show the kanji 話匠 wherever the name appears in the UI (SPEC.md section 1.1).

## History: Phase 1 (MVP, SPEC.md section 14), done

Kept for the record; Phase 1 is finished.

1. Start in plan mode. Propose the stack, folder structure, module boundaries (section 12.2) and the ink compile pipeline (section 16). Wait for Sam's approval before writing code.
2. Build a vertical slice first: the Daily Life "Grab pickup" episode running end to end on a phone, in airplane mode, with text-to-speech, one minigame, the notepad and the Evaluator. Sam tests it on his phone before anything else is built.
3. Then build the remaining MVP features and sample episodes against the acceptance criteria in section 14.
4. Deploy to Cloudflare using Workers static assets (free plan).

## Git workflow

- **Structural changes (format, engine, routes) go on a branch with a PR; content-only changes may go straight to
  `main`.** (Sam, 28 Nov 2026. This replaces the 11 Nov rule that all of Claude's work goes straight to `main`.)
- **Codex delivers a pull request into `main`**, which Sam merges.
- Either way, a brief from Sam in the conversation can say otherwise for that task; follow it.
- Before committing: `npm run build` and `npm test` must pass; run `npm run test:e2e` for changes to the scene
  player, navigation or content.
- Before pushing to `main`: `git fetch origin main` and rebase if `main` has moved, so nothing on GitHub is overwritten.
- Cloudflare Workers Builds deploys `main`, so every push or merge to `main` goes live (see DEPLOY.md).

## Rules

- Zero running cost. No paid services, no runtime server, no runtime network calls, no analytics.
  One exception (Sam, 22 Dec 2026): the ⚑ feedback button posts a report to the teacher's Google Form, only when someone
  presses Send, with the six fields in [docs/FEEDBACK-LEDGER.md](docs/FEEDBACK-LEDGER.md) and nothing else. Keep it that way:
  no other address, no automatic sending, no learner data. Fixes from that sheet are made only when Sam says "review the ledger".
- Offline-first: everything bundled and cached by the service worker. No external fonts or scripts at runtime.
- All text stored by language from day one. Content (ink stories, language files) kept separate from code.
- Support languages (Japanese, Malay): Sam asked on 30 Oct 2026 for full first-draft translations instead of placeholders. Keep `docs/translation-review.md` current (`npm run lang:review`, with JA back-translations in `content/review/ja.backtranslation.json`). All Japanese and Malay still needs native-speaker review before public release.
- Link parameters from Kata-Kata (`target`, `topic`, the return chip; SPEC 8.2): `target` never changes the learner's language without the confirm card, parameters write nothing to the profile, and the chip's `back` goes only through the allowlist in `src/app/links.ts` (no other host, no `javascript:`). Any new parameter gets unit tests for hostile values and an e2e in all three interface languages.
- Text-to-speech: follow SPEC.md section 11 exactly (prefer local voices, start speech from a tap on iOS, text-only fallback).
- If anything in the spec is ambiguous or contradicts itself, ask Sam rather than guessing.

## Malay content

The full authoring rules are in [docs/AUTHORING.md](docs/AUTHORING.md) ("Learnt languages" and "Course chapter tags (Malay)"). In short:

- Malaysian forms only, never Indonesian: no «nol», «Maret», «Juni», «Juli», «Agustus», «Desember», «persen»
  (write «kosong» or «sifar», «Mac», «Jun», «Julai», «Ogos», «Disember», «peratus»).
- «dari» for places and times, «daripada» for people and organisations.
- No faith-specific greetings.
- «hari bulan» is two words, number first («10 hari bulan»).
- «tandatangan» and «kakitangan» are written joined.
- Address people as Cik, Puan or Encik, not «saudara» / «saudari».
- Casual forms (je, tau, kejap, takkan, mak...) are fine in casual scenes; keep formal scenes (letters, announcements,
  a manager's formal email) standard.
- The Kata-Kata ledger copy is `docs/katakata-malay-ledger.csv`, a byte copy of Kata-Kata `content/ledger/malay-ledger.csv` (Sam's decision of 11 Dec 2026). Copy it again whenever Kata-Kata's changes, with the four tab copies; never edit it by hand here.
  `npm run audit:malay` reads it by default.
