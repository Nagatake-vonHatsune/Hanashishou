// Lesson mode (Sam's brief of 28 November 2026): a 25 to 30 minute lesson built on a Focus pack, teacher-led in class
// view (TV and clicker) or self-paced on a phone or PC. Pure rules only (verdicts, steps, scoring and the content
// checker), so the build script and the unit tests use exactly the same code as the app.

import {
  errorTypesFor, FOCUS_BANDS, LESSON_FORMATS, LESSON_GROUPS, MEANING_MAX_WORDS, STAGE_IDS, VERDICTS,
  type ErrorType, type FocusBand, type Lesson, type LessonFormat, type LessonItem, type LessonStep, type StageId, type Text3, type VerdictFields,
} from './types';

/** Planned minutes per part, as briefed: warm-up 3, model and input 5, controlled 8 to 10, freer 8 to 10, wrap-up 3. */
export const STAGE_MINUTES: Record<StageId, [number, number]> = {
  warmup: [3, 3],
  input: [5, 5],
  controlled: [8, 10],
  freer: [8, 10],
  wrapup: [3, 3],
};
export const MIN_ITEMS = 30;
export const MIN_WRONG_SHARE = 0.25;
export const NOTE_MAX_WORDS = 25;
export const EXIT_CHECK: [number, number] = [3, 5];
/** The brief's letters for the four formats. */
export const FORMAT_LETTER: Record<LessonFormat, string> = { choice: 'a', spot: 'b', pair: 'c', slip: 'd' };

export interface Verdict {
  ok: boolean;
  blunt?: boolean; // good English, too direct for the situation (scored as not right)
  band?: FocusBand;
  error?: ErrorType;
  note?: Text3;
  fix?: string;
}

/**
 * The verdict of an option. With an explicit verdict, that verdict. Without one (every grammar-pack item written before
 * Lesson mode), the old rule: the first option is right, at the item's band, and the others are wrong (untyped).
 */
export function optionVerdict(o: VerdictFields, index: number, itemBand: FocusBand): Verdict {
  if (o.verdict === 'correct') return { ok: true, band: o.band ?? itemBand };
  if (o.verdict === 'wrong') return { ok: false, error: o.error, note: o.note, fix: o.fix };
  if (o.verdict === 'blunt') return { ok: false, blunt: true, note: o.note, fix: o.fix };
  return index === 0 ? { ok: true, band: itemBand } : { ok: false };
}

/** Not right for this item: wrong, or blunt (both score as a miss). */
export const notRight = (o: { verdict?: string }) => o.verdict === 'wrong' || o.verdict === 'blunt';

/**
 * The meaning rule (every option in a lesson, grammar pack or email, right or wrong): English text of 20 words or fewer
 * that names the key word or phrase with " = " ("until = continuing up to a time; for a deadline use 'by'").
 * Returns the problem, or undefined when the meaning is fine.
 */
export function meaningProblem(m: Text3 | undefined): string | undefined {
  const en = m?.en?.trim();
  if (!en) return 'has no meaning (the key word and what it means here)';
  const n = wordCount(en);
  if (n > MEANING_MAX_WORDS) return `the meaning has ${n} words (${MEANING_MAX_WORDS} at most)`;
  if (!/\S\s*(=|≠)\s*\S/.test(en)) return 'the meaning must name the key word: "word = what it means here; why"';
  return undefined;
}

export const isItem = (s: LessonStep): s is LessonItem => (LESSON_FORMATS as readonly string[]).includes(s.kind);
export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

// ---------- the player's step list ----------

/** One screen of the lesson: each part opens with its intro card, then its steps in order. */
export type FlatStep = { stage: number; stageId: StageId; step: LessonStep | { kind: 'intro'; id: string } };

export function flatten(lesson: Lesson): FlatStep[] {
  const out: FlatStep[] = [];
  lesson.stages.forEach((st, stage) => {
    out.push({ stage, stageId: st.id, step: { kind: 'intro', id: `${st.id}-intro` } });
    for (const step of st.steps) out.push({ stage, stageId: st.id, step });
  });
  return out;
}

// ---------- a lesson done before ----------

/** One item of a repeat run: which item, and the format it is asked in when that is not its own. */
export interface PlanStep {
  id: string;
  as?: LessonFormat;
}
/** The items of a repeat run, part by part, in order. Kept with the learner's place, so a reload shows the same run. */
export type LessonPlan = Partial<Record<StageId, PlanStep[]>>;

/** Every item of a lesson: the plan's own and the spare exit check. */
export const allItems = (lesson: Lesson) => [...lessonItems(lesson), ...(lesson.spare ?? []).map((item) => ({ stage: 'wrapup' as StageId, item }))];

const words = (s: string) => new Set((/[\u3040-\u30ff\u4e00-\u9fff]/.test(s) ? [...s] : s.toLowerCase().split(/\s+/)).filter(Boolean));
/** How much of two sentences is the same (0 to 1), to find the nearest miss. */
function overlap(a: string, b: string): number {
  const [x, y] = [words(a), words(b)];
  return [...x].filter((w) => y.has(w)).length / Math.max(1, new Set([...x, ...y]).size);
}

/**
 * The other formats an item's own options can be asked in. A choice item holds a near-miss pair and a sentence to spot;
 * a pair can be spotted; a sentence to spot can be a pair, or a choice when it has right answers at two levels. A slip is
 * one line of a message, so it stays as it is.
 */
export function recastFormats(item: LessonItem): LessonFormat[] {
  if (item.kind === 'choice') return ['pair', 'spot'];
  if (item.kind === 'pair') return ['spot'];
  if (item.kind === 'spot') return new Set(item.options.filter((o) => !notRight(o)).map((o) => o.band)).size >= 2 ? ['pair', 'choice'] : ['pair'];
  return [];
}

/** The item asked in another format, with its own options, notes and id (so the answer counts for the same question). */
export function recast(item: LessonItem, as: LessonFormat): LessonItem {
  if (as === item.kind || !recastFormats(item).includes(as)) return item;
  const right = item.options.filter((o) => !notRight(o));
  const pairs = right.flatMap((r) => item.options.filter(notRight).map((w) => ({ r, w, near: overlap(r.text, w.text) })));
  const near = pairs.reduce((best, p) => (p.near > best.near ? p : best));
  if (as === 'choice') return { ...item, kind: 'choice' };
  const { prompt: _prompt, ...rest } = item;
  if (as === 'pair') return { ...rest, kind: 'pair', options: [near.r, near.w] };
  return { ...rest, kind: 'spot', options: [near.w, ...right] };
}

/**
 * A lesson done before (Again on the summary, or a lesson finished on another day; self-paced). The parts, model cards and
 * talk steps stay as written; the questions don't come back the same (Sam, 12 and 29 Dec 2026):
 *   - the exit check draws from its own items and the spare ones, never met first, then the longest ago;
 *   - controlled practice comes in a new order;
 *   - about half of the items met before are asked in another format.
 * The first run always follows the lesson plan.
 */
export function planAgain(lesson: Lesson, last: (id: string) => number, rng: () => number = Math.random): LessonPlan {
  const mix = <T,>(list: T[]) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const step = (item: LessonItem): PlanStep => {
    const others = last(item.id) ? recastFormats(item) : [];
    return others.length && rng() < 0.5 ? { id: item.id, as: others[Math.floor(rng() * others.length)] } : { id: item.id };
  };
  const plan: LessonPlan = {};
  for (const st of lesson.stages) {
    const own = st.steps.filter(isItem);
    if (!own.length) continue;
    if (st.id === 'wrapup') {
      const pool = mix([...own, ...(lesson.spare ?? [])]).sort((a, b) => last(a.id) - last(b.id));
      plan[st.id] = mix(pool.slice(0, own.length)).map(step);
    } else plan[st.id] = (st.id === 'controlled' ? mix(own) : own).map(step);
  }
  return plan;
}

/** The lesson as a plan has it. A plan that no longer fits the lesson (an update changed it) is dropped. */
export function applyPlan(lesson: Lesson, plan: LessonPlan | undefined): Lesson {
  if (!plan) return lesson;
  const byId = new Map(allItems(lesson).map(({ item }) => [item.id, item]));
  const fits = lesson.stages.every((st) => {
    const steps = plan[st.id];
    return (steps?.length ?? 0) === st.steps.filter(isItem).length && (steps ?? []).every((p) => byId.has(p.id));
  });
  if (!fits) return lesson;
  return {
    ...lesson,
    stages: lesson.stages.map((st) => {
      const queue = [...(plan[st.id] ?? [])];
      return { ...st, steps: st.steps.map((s) => {
        if (!isItem(s)) return s;
        const p = queue.shift()!;
        const item = byId.get(p.id)!;
        return p.as ? recast(item, p.as) : item;
      }) };
    }),
  };
}

/** Index of each part's intro card in the flat list (for the timeline and the clicker). */
export const stageStarts = (flat: FlatStep[]) => flat.map((f, i) => (f.step.kind === 'intro' ? i : -1)).filter((i) => i >= 0);

export const lessonItems = (lesson: Lesson) => lesson.stages.flatMap((st) => st.steps.filter(isItem).map((item) => ({ stage: st.id, item })));
export const exitCheck = (lesson: Lesson) => lesson.stages.find((s) => s.id === 'wrapup')?.steps.filter(isItem) ?? [];

export interface LessonStats {
  items: number;
  options: number;
  wrong: number;
  blunt: number;
  minutes: number;
  formats: Record<LessonFormat, number>;
  bands: FocusBand[];
  errors: Partial<Record<ErrorType, number>>;
}

export function lessonStats(lesson: Lesson): LessonStats {
  const formats = Object.fromEntries(LESSON_FORMATS.map((f) => [f, 0])) as Record<LessonFormat, number>;
  const errors: Partial<Record<ErrorType, number>> = {};
  const bands = new Set<FocusBand>();
  let options = 0;
  let wrong = 0;
  let blunt = 0;
  for (const { item } of lessonItems(lesson)) {
    formats[item.kind] = (formats[item.kind] ?? 0) + 1;
    bands.add(item.band);
    for (const o of item.options) {
      options++;
      if (o.verdict === 'wrong') {
        wrong++;
        if (o.error) errors[o.error] = (errors[o.error] ?? 0) + 1;
      }
      if (o.verdict === 'blunt') blunt++;
    }
  }
  return {
    items: lessonItems(lesson).length,
    options,
    wrong,
    blunt,
    minutes: lesson.stages.reduce((n, s) => n + (s.minutes || 0), 0),
    formats,
    bands: FOCUS_BANDS.filter((b) => bands.has(b)),
    errors,
  };
}

// ---------- scoring ----------

/** (a) Tap every sentence that works: the share of options judged right (selected exactly when correct). */
export function choiceScore(item: LessonItem, selected: number[]): number {
  if (!item.options.length) return 0;
  const right = item.options.filter((o, i) => (o.verdict === 'correct') === selected.includes(i)).length;
  return right / item.options.length;
}

/** (b) Spot the error: the learner's own rating of the sentence they said aloud. */
export const SPOT_VALUES = { right: 1, nearly: 0.5, notYet: 0 } as const;
export type SpotRating = keyof typeof SPOT_VALUES;

// ---------- the content checker (used by the build and by npm run check:lessons) ----------

export interface ReviewRow {
  lesson: string;
  stage: StageId;
  item: string;
  format: string; // "a choice", "b spot", ...
  option: string;
  error: string;
  note: string;
  reason: string;
  source: 'author' | 'auto';
  decision?: string; // Sam's decision, from the option's "decision" field
}

/** Wrong wordings that are standard in some variety of English or have an acceptable reading. A wrong option that
 *  matches one goes to the review list for Sam (it is never removed by the checker). */
export const VARIANT_PATTERNS: [RegExp, string][] = [
  [/\bon the weekend\b/i, '"on the weekend" is standard American English'],
  [/\bdifferent than\b/i, '"different than" is common in American English'],
  [/\bgotten\b/i, '"gotten" is standard American English'],
  [/\bmeet with\b/i, '"meet with" is standard in American English'],
  [/\bwrite me\b/i, '"write me" is standard American English'],
  [/\b(monday|tuesday|wednesday|thursday|friday) through\b/i, '"Monday through Friday" is American English'],
  [/\bin the hospital\b/i, '"in the hospital" is American English'],
  [/\bif (i|you|we|they) will\b/i, '"if you will..." can mean "if you are willing to" (a polite request)'],
  [/\bappreciate if\b/i, '"appreciate if" is common in Asian and some American usage'],
  [/\b(did|didn't|did not)\b.*\b(yet|already|just)\b/i, 'past simple with yet, already or just is standard American English'],
  [/\bfeedback (to|you|me|us)\b/i, '"feedback" as a verb is common in Malaysian and business English'],
  [/\bcomply to\b/i, '"comply to" is occasionally used, though "comply with" is standard'],
];

/** American spellings in English text; the repo writes British English (-ise, -our, -re). */
const US_SPELLING = /\b(colou?r(?<!colour)|favor\w*|behavior\w*|center\w*|labor\b|honor(?!ific)\w*|neighbor\w*|catalog\b|\w+iz(?:e|ed|es|ing|ation|ations)\b)/gi;
const IZE_OK = new Set(['size', 'sizes', 'sized', 'prize', 'prizes', 'seize', 'seized', 'capsize', 'resize', 'resized', 'downsize', 'downsized', 'oversize', 'oversized']);
export function usSpellings(text: string): string[] {
  return [...text.matchAll(US_SPELLING)].map((m) => m[0]).filter((w) => !IZE_OK.has(w.toLowerCase()) && !/^colour/i.test(w) && !/^favour/i.test(w));
}

export const normalise = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:"“”]/g, '').replace(/\s+/g, ' ').trim();

export interface CheckOpts {
  /** Sentences known to be right elsewhere (grammar packs, other lessons): normalised text → where. */
  knownCorrect?: Map<string, string>;
  /** Called for every Text3, so the build can count missing translations. */
  onText?: (t: Text3 | undefined) => void;
  /** The learnt language (default English). Sentences in another learnt language skip the English-only checks. */
  target?: string;
}

/** Check one lesson. Errors fail the build; review rows go to docs/lesson-review.csv for Sam. */
export function checkLesson(lesson: Lesson, opts: CheckOpts = {}): { errors: string[]; reviews: ReviewRow[] } {
  const errors: string[] = [];
  const reviews: ReviewRow[] = [];
  const L = `lesson ${lesson.id ?? '?'}`;
  const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
  const english: [string, string][] = []; // [where, text] for the spelling check
  const isEn = (opts.target ?? 'en') === 'en';
  /** Text in the learnt language: spelling-checked only when that is English. */
  const learnt = (where: string, s: string) => isEn && english.push([where, s]);
  const text = (where: string, t: Text3 | undefined, what: string) => {
    opts.onText?.(t);
    if (!t?.en?.trim()) err(where, `${what} needs English text`);
    else english.push([where, t.en]);
  };

  if (!lesson.id || !/^[a-z0-9-]+$/.test(lesson.id)) err(L, 'needs an id of lower-case letters, digits and hyphens');
  if (!lesson.icon) err(L, 'needs an icon');
  if (lesson.group !== undefined && !(LESSON_GROUPS as readonly string[]).includes(lesson.group)) err(L, `unknown group "${String(lesson.group)}" (use ${LESSON_GROUPS.join(', ')}, or leave it out for a Focus lesson)`);
  text(L, lesson.title, 'title');
  text(L, lesson.summary, 'summary');
  text(L, lesson.goal, 'goal');

  const stageIds = (lesson.stages ?? []).map((s) => s.id).join(',');
  if (stageIds !== STAGE_IDS.join(',')) err(L, `needs the five parts in order: ${STAGE_IDS.join(', ')} (got ${stageIds || 'none'})`);
  const ids = new Set<string>();
  for (const st of lesson.stages ?? []) {
    const sw = `${L} ${st.id}`;
    const range = STAGE_MINUTES[st.id];
    if (range && !(st.minutes >= range[0] && st.minutes <= range[1])) err(sw, `minutes must be ${range[0] === range[1] ? range[0] : `${range[0]} to ${range[1]}`} (got ${st.minutes})`);
    text(sw, st.intro, 'intro');
    if (st.teacher) text(sw, st.teacher, 'teacher tip');
    if (!st.steps?.length) err(sw, 'has no steps');
    for (const step of st.steps ?? []) {
      const w = `${sw} ${step.id ?? '?'}`;
      if (!step.id) err(w, 'a step has no id');
      if (ids.has(step.id)) err(w, 'duplicate id');
      ids.add(step.id);
      if (step.kind === 'model') {
        text(w, step.title, 'title');
        if (!step.points?.length) err(w, 'needs at least one point');
        step.points?.forEach((p, i) => text(`${w} point ${i + 1}`, p, 'point'));
        for (const l of step.lines ?? []) {
          if (!l.speaker?.trim() || !l.text?.trim()) err(w, 'every line needs a speaker and text');
          learnt(w, l.text);
        }
      } else if (step.kind === 'talk') {
        if (!(FOCUS_BANDS as number[]).includes(step.band)) err(w, 'band must be 2, 3 or 4');
        text(w, step.task, 'task');
        if (step.questions?.length !== 3) err(w, 'needs 3 guiding questions');
        if (!step.phrases || step.phrases.length < 4 || step.phrases.length > 6) err(w, 'needs 4 to 6 useful phrases');
        for (const b of FOCUS_BANDS) if (!step.models?.[b]?.trim()) err(w, `needs a model answer at band ${b}`);
        for (const x of [...(step.questions ?? []), ...(step.phrases ?? []), ...Object.values(step.models ?? {})]) learnt(w, x);
      } else if (isItem(step)) {
        checkItem(step, st.id, w);
      } else {
        err(w, `unknown step kind "${(step as { kind: string }).kind}"`);
      }
    }
  }

  // The spare exit check: whole items, by the same rules, for a lesson done again.
  for (const item of lesson.spare ?? []) {
    const w = `${L} spare ${item.id ?? '?'}`;
    if (!item.id) err(w, 'an item has no id');
    if (ids.has(item.id)) err(w, 'duplicate id');
    ids.add(item.id);
    if (isItem(item)) checkItem(item, 'wrapup', w);
    else err(w, 'only question items can be spare');
  }
  if (lesson.spare && lesson.spare.length < exitCheck(lesson).length) err(L, `the spare exit check needs as many items as the exit check (${exitCheck(lesson).length}; has ${lesson.spare.length})`);

  function checkItem(item: LessonItem, stage: StageId, w: string) {
    if (!(FOCUS_BANDS as number[]).includes(item.band)) err(w, `band must be 2, 3 or 4 (got ${String(item.band)})`);
    if (item.context) english.push([w, item.context]);
    if (item.prompt) learnt(w, item.prompt);
    if (item.rule) text(w, item.rule, 'rule');
    const opts2 = item.options ?? [];
    if (opts2.length < 2 || opts2.length > 4) err(w, 'needs 2 to 4 options (keys 1 to 4)');
    if (new Set(opts2.map((o) => normalise(o.text))).size !== opts2.length) err(w, 'options must differ');
    const right = opts2.filter((o) => o.verdict === 'correct');
    const wrong = opts2.filter(notRight); // wrong or blunt: scored as not right
    opts2.forEach((o, i) => {
      const ow = `${w} option ${i + 1} "${o.text}"`;
      learnt(ow, o.text);
      if (!(VERDICTS as readonly string[]).includes(o.verdict)) return err(ow, `needs a verdict: ${VERDICTS.map((v) => `"${v}"`).join(', ')}`);
      opts.onText?.(o.meaning);
      const mp = meaningProblem(o.meaning);
      if (mp) err(ow, mp);
      else english.push([ow, o.meaning!.en]);
      if (o.verdict === 'correct') {
        if (!(FOCUS_BANDS as number[]).includes(o.band as number)) err(ow, 'a correct option needs a level tag (band 2, 3 or 4)');
        if (o.error || o.note) err(ow, 'a correct option cannot have an error type or a note');
        if (o.why) text(ow, o.why, 'why');
        return;
      }
      const kind = o.verdict === 'blunt' ? 'a blunt option' : 'a wrong option';
      if (o.verdict === 'blunt') {
        // Grammatical but too direct here: the verdict says why, so no error type; the fix is the softer version.
        if (o.error) err(ow, 'a blunt option has no error type (the verdict "blunt" is the reason)');
        if (!o.fix?.trim()) err(ow, 'a blunt option needs its fix (the softer version)');
      } else if (!o.error) err(ow, 'a wrong option has no error type');
      else if ((o.error as string) === 'too_direct') err(ow, '"too_direct" is now the verdict "blunt" (give the softer version as the fix)');
      else if (!errorTypesFor(opts.target ?? 'en').includes(o.error)) err(ow, `unknown error type "${o.error}" (use ${errorTypesFor(opts.target ?? 'en').join(', ')})`);
      opts.onText?.(o.note);
      if (!o.note?.en?.trim()) err(ow, `${kind} has no note`);
      else {
        english.push([ow, o.note.en]);
        const n = wordCount(o.note.en);
        if (n > NOTE_MAX_WORDS) err(ow, `the note has ${n} words (${NOTE_MAX_WORDS} at most)`);
      }
      if (o.fix !== undefined) {
        learnt(ow, o.fix);
        if (normalise(o.fix) === normalise(o.text)) err(ow, 'the fix is the same as the wrong sentence');
      }
      if (o.band !== undefined) err(ow, `${kind} has no level tag`);
      // Arguably acceptable English goes to the review list, never silently away. A blunt option is good English by
      // definition (the verdict is about the situation), so only the author's own review reasons send it there.
      const row = (reason: string, source: ReviewRow['source']) =>
        reviews.push({ lesson: lesson.id, stage, item: item.id, format: `${FORMAT_LETTER[item.kind]} ${item.kind}`, option: o.text, error: o.verdict === 'blunt' ? 'blunt' : (o.error ?? ''), note: o.note?.en ?? '', reason, source, decision: o.decision });
      if (o.review?.trim()) row(o.review.trim(), 'author');
      if (o.verdict === 'blunt') return;
      if (isEn) for (const [re, why] of VARIANT_PATTERNS) if (re.test(o.text)) row(why, 'auto');
      const known = opts.knownCorrect?.get(normalise(o.text));
      if (known) row(`The same sentence is marked right in ${known}`, 'auto');
    });
    switch (item.kind) {
      case 'choice': {
        if (opts2.length < 3) err(w, 'a choice item needs 3 or 4 options');
        if (right.length < 2) err(w, 'a choice item needs correct answers at two or more levels');
        if (new Set(right.map((o) => o.band)).size < 2) err(w, 'the correct answers must be at different levels');
        if (wrong.length < 1 || wrong.length > 2) err(w, 'a choice item needs 1 or 2 wrong options');
        break;
      }
      case 'spot':
        if (wrong.length !== 1) err(w, 'a spot-the-error item needs exactly one wrong (or blunt) sentence');
        if (right.length < 1) err(w, 'a spot-the-error item needs at least one model answer');
        break;
      case 'pair':
        if (opts2.length !== 2 || right.length !== 1 || wrong.length !== 1) err(w, 'a near-miss pair needs exactly two options, one correct and one wrong (or blunt)');
        break;
      case 'slip':
        if (opts2.length < 3) err(w, 'a find-the-slip item needs 3 or 4 lines');
        if (wrong.length !== 1) err(w, 'a find-the-slip item needs exactly one line with the slip (wrong or blunt)');
        if (wrong[0] && !wrong[0].fix?.trim()) err(w, 'the slip needs its fix (the corrected line)');
        text(w, item.l1, `note on why ${opts.target === 'ja' ? 'Malay' : 'Japanese'} speakers make this slip (l1)`);
        break;
    }
  }

  // Whole-lesson rules.
  const stats = lessonStats(lesson);
  if (stats.items < MIN_ITEMS) err(L, `needs at least ${MIN_ITEMS} items (has ${stats.items})`);
  for (const f of LESSON_FORMATS) if (!stats.formats[f]) err(L, `is missing format (${FORMAT_LETTER[f]}) ${f}`);
  const notRightN = stats.wrong + stats.blunt;
  if (stats.options && notRightN / stats.options < MIN_WRONG_SHARE) err(L, `only ${notRightN} of ${stats.options} options are wrong or blunt (needs at least ${MIN_WRONG_SHARE * 100}%)`);
  const exit = exitCheck(lesson).length;
  if (exit < EXIT_CHECK[0] || exit > EXIT_CHECK[1]) err(`${L} wrapup`, `the exit check needs ${EXIT_CHECK[0]} to ${EXIT_CHECK[1]} items (has ${exit})`);
  for (const [where, s] of english) {
    const us = usSpellings(s);
    if (us.length) err(where, `American spelling (the repo writes British English): ${us.join(', ')}`);
  }
  return { errors, reviews };
}

/** The review list as CSV (one row per wrong option and reason), sorted so it only changes when the content does. */
export function reviewCsv(rows: ReviewRow[]): string {
  const cols: (keyof ReviewRow)[] = ['lesson', 'stage', 'item', 'format', 'option', 'error', 'note', 'reason', 'source'];
  const q = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const sorted = [...rows].sort((a, b) => a.lesson.localeCompare(b.lesson) || a.item.localeCompare(b.item) || a.option.localeCompare(b.option) || a.reason.localeCompare(b.reason));
  return [[...cols, 'decision'].join(','), ...sorted.map((r) => [...cols.map((c) => q(r[c] ?? '')), q(r.decision ?? '')].join(','))].join('\n') + '\n';
}
