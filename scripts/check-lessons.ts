// npm run check:lessons: check the Lesson mode content on its own, print the counts per lesson, and rewrite
// docs/lesson-review.csv. Exits 1 if any rule fails (the content build runs the same checks and fails too).
//
// Fails when: an option (right, wrong or blunt) has no meaning (20 words at most, "word = what it means here; why"),
// a wrong option has no error type or no note (or a note over 25 words), a blunt option has no note or no softer
// version (its fix), a correct option has no level tag,
// a lesson is missing any of the four formats, has fewer than 30 items or fewer than 25% wrong options, the five parts
// or their minutes are off, or the exit check is not 3 to 5 items. Arguably acceptable wrong options are written to
// docs/lesson-review.csv for Sam and kept in the lesson.

import path from 'node:path';
import fs from 'node:fs';
import { checkAllLessons, meaningCounts, reviewFile, writeReview } from './lesson-content';
import { FORMAT_LETTER } from '../src/focus/lesson';
import { LESSON_FORMATS } from '../src/focus/types';

const SRC = path.resolve(import.meta.dirname, '..', 'content');
const langs = fs.readdirSync(path.join(SRC, 'lang')).filter((l) => l !== 'en');
const res = checkAllLessons(SRC, langs);

console.log('Lesson               items  options  wrong  blunt  not right  minutes  ' + LESSON_FORMATS.map((f) => `(${FORMAT_LETTER[f]}) ${f}`).join('  '));
for (const l of res.lessons) {
  const s = res.stats[l.id];
  const share = s.options ? Math.round(((s.wrong + s.blunt) / s.options) * 100) : 0;
  console.log(
    `${l.id.padEnd(20)} ${String(s.items).padStart(5)}  ${String(s.options).padStart(7)}  ${String(s.wrong).padStart(5)}  ${String(s.blunt).padStart(5)}  ${`${share}%`.padStart(9)}  ${String(s.minutes).padStart(7)}  ` +
      LESSON_FORMATS.map((f) => String(s.formats[f]).padStart(`(${FORMAT_LETTER[f]}) ${f}`.length)).join('  '),
  );
}
console.log('\nOptions with a meaning (the build fails on any option without one)');
for (const m of meaningCounts(SRC, res.lessons)) console.log(`  ${m.where.padEnd(28)} ${String(m.withMeaning).padStart(4)} of ${String(m.options).padStart(4)}${m.withMeaning < m.options ? '  ← missing' : ''}`);
writeReview(SRC, res.reviews);
console.log(`\n${res.reviews.length} review row(s) written to ${path.relative(process.cwd(), reviewFile(SRC))}.`);
for (const [l, n] of Object.entries(res.missing)) console.log(`  note: ${n} text(s) without ${l === 'ja_en' ? 'a JA → EN back-translation' : `a "${l}" translation`}`);
if (res.errors.length) {
  for (const e of res.errors) console.error(`  ERROR ${e}`);
  console.error(`\nLesson check failed with ${res.errors.length} error(s).`);
  process.exit(1);
}
console.log('Lesson check passed.');
