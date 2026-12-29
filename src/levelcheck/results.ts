// The Level Check results for class and progress reports (see src/classrecord/format.ts, type LevelResult), oldest first.

import { levelName } from './index';
import { CHECK_SKILLS, type TargetLang } from '../content/types';
import type { LevelCheckRecord, Profile } from '../store';

type L3 = string | { en: string; ja?: string; ms?: string };
export interface LevelResult {
  at: string;
  lang: TargetLang;
  pace?: string;
  level: string;
  right: number;
  total: number;
  areas?: { name: L3; level?: string; right: number; total: number }[];
  /** Checkpoints only: the level that was checked is `level`, and this says whether it was reached. */
  verdict?: LevelCheckRecord['verdict'];
}

/** The skills' names for a report, which is drawn without this app's interface files. */
export const SKILL_NAMES: Record<(typeof CHECK_SKILLS)[number], L3> = {
  words: { en: 'Words and grammar', ja: '語彙・文法', ms: 'Perkataan dan tatabahasa' },
  reading: { en: 'Reading', ja: '読解', ms: 'Bacaan' },
  listening: { en: 'Listening', ja: '聴解', ms: 'Mendengar' },
  situations: { en: 'Everyday situations', ja: '場面での会話', ms: 'Situasi harian' },
};

const name = (l: number) => levelName(l as -1) ?? '<A1';

export function levelResults(learner: Pick<Profile, 'levelChecks'>): LevelResult[] {
  return [...(learner.levelChecks ?? [])]
    .sort((a, b) => a.at - b.at)
    .map((r) => {
      const areas = CHECK_SKILLS.filter((k) => r.parts?.[k]).map((k) => ({ name: SKILL_NAMES[k], ...(r.skills[k] !== undefined ? { level: name(r.skills[k]!) } : {}), ...r.parts![k]! }));
      return {
        at: new Date(r.at).toISOString(), lang: r.target, ...(r.length ? { pace: r.length } : {}), level: name(r.aim ?? r.overall), right: r.correct, total: r.asked,
        ...(areas.length ? { areas } : {}), ...(r.verdict ? { verdict: r.verdict } : {}),
      };
    });
}
