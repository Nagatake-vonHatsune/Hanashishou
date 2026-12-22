// Question variety (Sam, 22 Dec 2026: "increase the variation of questions and content for all drills ... so that it's
// comprehensive and it can be varied"): docs/variety.md lists every concept and its number of different questions.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { VARIETY_DOC, varietyDoc } from '../../scripts/variety-doc';

describe('question variety', () => {
  it('docs/variety.md is up to date (npm run variety:doc)', () => {
    expect(fs.readFileSync(VARIETY_DOC, 'utf8')).toBe(varietyDoc() + '\n');
  });
});
