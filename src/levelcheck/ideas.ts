// The ideas the Level Check asks about, and where to practise each one. Every question names one idea; a result turns the
// missed ones into "Work on these first" with a link. Names: `lc.idea.<id>` in the interface files.

import { href } from '../app/hooks';
import type { CheckSkill, TargetLang } from '../content/types';

export const IDEAS = {
  words: ['vocab', 'colloc', 'tense', 'form', 'small', 'amount', 'article', 'ask', 'join', 'cond', 'passive', 'modal', 'order', 'polite', 'negative', 'compare', 'giving'],
  reading: ['r_detail', 'r_main', 'r_infer', 'r_purpose', 'r_view', 'r_apply'],
  listening: ['l_detail', 'l_number', 'l_main', 'l_next', 'l_infer', 'l_view', 'l_purpose'],
  situations: ['s_greet', 's_request', 's_offer', 's_service', 's_problem', 's_news', 's_disagree', 's_hint', 's_work'],
} as const satisfies Record<CheckSkill, readonly string[]>;

/** Focus packs that practise an idea, by learnt language (content/focus, content/focus/targets/<lang>). */
const PACKS: Record<string, Partial<Record<TargetLang, string>>> = {
  colloc: { en: 'idioms', ja: 'ja-idioms' },
  tense: { en: 'tenses', ms: 'ms-aspect', ja: 'ja-aspect' },
  form: { en: 'word-building', ms: 'ms-affixes', ja: 'ja-forms' },
  small: { en: 'prepositions', ms: 'ms-prepositions', ja: 'ja-particles' },
  amount: { en: 'countables', ms: 'ms-amounts', ja: 'ja-counters' },
  article: { en: 'articles' },
  join: { en: 'joining', ms: 'ms-linkers', ja: 'ja-joining' },
  cond: { en: 'joining', ms: 'ms-linkers', ja: 'ja-joining' },
  passive: { en: 'passive', ms: 'ms-passive', ja: 'ja-passive' },
  modal: { en: 'must-might', ms: 'ms-polite', ja: 'ja-must-might' },
  polite: { en: 'softening', ms: 'ms-polite', ja: 'ja-polite' },
  negative: { en: 'negation', ms: 'ms-negation', ja: 'ja-negation' },
  compare: { en: 'describing', ms: 'ms-describing', ja: 'ja-describing' },
  giving: { en: 'giving', ms: 'ms-giving', ja: 'ja-giving' },
  s_request: { en: 'softening', ms: 'ms-polite', ja: 'ja-polite' },
  s_disagree: { en: 'softening', ms: 'ms-polite', ja: 'ja-polite' },
};

/** Exam practice parts and other screens, the same in every learnt language. */
const PLACES: Record<string, () => string> = {
  order: () => href.games('sentence_builder'),
  r_apply: () => href.exam(7, 'practice'), r_detail: () => href.exam(7, 'practice'), r_main: () => href.exam(7, 'practice'),
  r_infer: () => href.exam(7, 'practice'), r_purpose: () => href.exam(7, 'practice'), r_view: () => href.exam(7, 'practice'),
  l_detail: () => href.exam(3, 'practice'), l_next: () => href.exam(3, 'practice'), l_infer: () => href.exam(3, 'practice'), l_view: () => href.exam(3, 'practice'),
  l_number: () => href.exam(4, 'practice'), l_main: () => href.exam(4, 'practice'), l_purpose: () => href.exam(4, 'practice'),
  s_greet: () => href.arena(), s_news: () => href.arena(), s_hint: () => href.exam(2, 'practice'),
  s_offer: () => href.rolePlay(), s_service: () => href.rolePlay(), s_problem: () => href.rolePlay(), s_work: () => href.rolePlay(),
};

export const packFor = (idea: string, target: TargetLang): string | undefined => PACKS[idea]?.[target];

/** Where to practise an idea. Words with no pack of their own go to the word cards. */
export function practiceFor(idea: string, target: TargetLang): string {
  const pack = packFor(idea, target);
  return pack ? href.focus(pack) : (PLACES[idea]?.() ?? href.vocab());
}

export const skillOfIdea = (idea: string): CheckSkill | undefined =>
  (Object.keys(IDEAS) as CheckSkill[]).find((k) => (IDEAS[k] as readonly string[]).includes(idea));
