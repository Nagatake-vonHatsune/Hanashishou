# Spaced-repetition scheduler

The Vocabulary Trainer schedules reviews through the `Scheduler` interface in `types.ts`.
The default implementation is **SM-2** (`sm2.ts`), the algorithm published by Piotr Woźniak in 1987
and used by early SuperMemo and by Anki's original scheduler.

Why SM-2:

- Simple and well understood: about 20 lines, no parameters to train.
- Free to use and fully offline. No library or network needed.
- Good enough for a deck of a few hundred words.

How it works here:

- A wrong answer (grade 0) resets the card; it comes back about 10 minutes later.
- Correct answers grow the interval: 1 day, 6 days, then the previous interval times the card's ease.
- Ease starts at 2.5, drops when answers are hard, and never goes below 1.3.

To swap it (for example to FSRS later), implement `Scheduler` in a new file and change the export in
`index.ts`. Saved cards keep their `SrsState`; a new scheduler should accept that shape or migrate it.
