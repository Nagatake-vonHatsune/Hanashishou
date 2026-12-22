// Question variety (Sam, 22 Dec 2026: "increase the variation of questions and content for all drills ... so that it's
// comprehensive and it can be varied"): docs/variety.md lists every concept and its number of different questions.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { VARIETY_DOC, varietyDoc } from '../../scripts/variety-doc';
import { allowlisted, conceptCounts, MIN_VARIANTS, VARIETY_ALLOWLIST } from '../../scripts/variety-lib';

describe('question variety', () => {
  const counts = conceptCounts();

  it(`every concept has at least ${MIN_VARIANTS} different questions, or a reason in VARIETY_ALLOWLIST`, () => {
    const thin = counts.filter((c) => c.questions < MIN_VARIANTS && !allowlisted(c.concept)).map((c) => `${c.concept}: ${c.questions}`);
    expect(thin, 'write more questions for these concepts (docs/AUTHORING.md, "Concepts and variety")').toEqual([]);
  });

  it('the allowlist gives a reason for each entry and every entry is still needed', () => {
    for (const [k, why] of Object.entries(VARIETY_ALLOWLIST)) {
      expect(why.trim().length, k).toBeGreaterThan(20);
      expect(counts.some((c) => allowlisted(c.concept) === k && c.questions < MIN_VARIANTS), `${k} no longer needed`).toBe(true);
    }
  });

  it('docs/variety.md is up to date (npm run variety:doc)', () => {
    expect(fs.readFileSync(VARIETY_DOC, 'utf8')).toBe(varietyDoc() + '\n');
  });
});
