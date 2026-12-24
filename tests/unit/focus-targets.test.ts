// Focus for Malay and Japanese learners (content/focus/targets/<lang>/): the build writes each language's own index
// and packs, pack ids stay unique across languages, and the English-only lesson checks skip Malay and Japanese text.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildFocus, FOCUS_TARGETS } from '../../scripts/focus-content';
import { checkLesson } from '../../src/focus/lesson';
import { applyFix } from '../../src/focus/logic';
import { plain } from '../../src/i18n/text';
import { errorKey, errorTypesFor, type FocusIndex, type FocusPack, type GrammarPack, type Lesson, type LessonItem } from '../../src/focus/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const frameworks = JSON.parse(fs.readFileSync(path.join(CONTENT, 'shared', 'frameworks.json'), 'utf8')) as Record<string, unknown>;

function build() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'focus-'));
  const errors: string[] = [];
  const res = buildFocus({ src: CONTENT, out, frameworks, supportLangs: ['ja', 'ms'], err: (w, m) => errors.push(`${w}: ${m}`), warn: () => {} });
  return { out, errors, res };
}

describe('Focus for each learnt language', () => {
  const { out, errors } = build();
  const index = (lang: string) => JSON.parse(fs.readFileSync(path.join(out, 'focus', lang === 'en' ? '' : lang, 'index.json'), 'utf8')) as FocusIndex;

  it('builds without errors', () => expect(errors).toEqual([]));

  it('writes an index for English and for every other learnt language', () => {
    expect(index('en').packs.length).toBeGreaterThan(0);
    for (const t of FOCUS_TARGETS) expect(Array.isArray(index(t).packs)).toBe(true);
  });

  it('lists each language its own packs, written beside its index', () => {
    for (const t of FOCUS_TARGETS) {
      const src = path.join(CONTENT, 'focus', 'targets', t);
      const files = fs.existsSync(src) ? fs.readdirSync(src).filter((f) => f.endsWith('.json') && f !== 'self-check.json') : [];
      expect(index(t).packs.map((p) => p.id).sort()).toEqual(files.map((f) => f.replace('.json', '')).sort());
      for (const p of index(t).packs) {
        expect(p.id.startsWith(`${t}-`)).toBe(true);
        expect(fs.existsSync(path.join(out, 'focus', t, `${p.id}.json`))).toBe(true);
      }
    }
  });

  it('keeps pack ids unique across languages (progress is saved as <pack>/<item>)', () => {
    const ids = ['en', ...FOCUS_TARGETS].flatMap((t) => index(t).packs.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives titles in all three interface languages and explanations in English plus the other support language', () => {
    for (const t of FOCUS_TARGETS)
      for (const m of index(t).packs) {
        expect(m.title.en && m.title.ja && m.title.ms).toBeTruthy();
        const pk = JSON.parse(fs.readFileSync(path.join(out, 'focus', t, `${m.id}.json`), 'utf8')) as FocusPack;
        const other = t === 'ms' ? 'ja' : 'ms';
        const has = (x: unknown) => expect((x as Record<string, string> | undefined)?.[other]).toBeTruthy();
        if (pk.kind === 'email') for (const e of pk.emails) for (const g of e.gaps) for (const o of g.options) (has(o.why), has(o.meaning));
        if (pk.kind !== 'grammar') continue;
        const p = pk;
        for (const it of p.items) {
          expect((it.rule as unknown as Record<string, string>)[other]).toBeTruthy();
          if (it.type === 'choose' || it.type === 'fix' || it.type === 'listen') for (const o of it.options) expect((o.meaning as unknown as Record<string, string>)[other]).toBeTruthy();
        }
      }
  });

  it('fails a pack id used in two languages', () => {
    const src = fs.mkdtempSync(path.join(os.tmpdir(), 'focus-src-'));
    fs.cpSync(path.join(CONTENT, 'focus'), path.join(src, 'focus'), { recursive: true });
    const ms = path.join(src, 'focus', 'targets', 'ms');
    fs.mkdirSync(ms, { recursive: true });
    const tenses = JSON.parse(fs.readFileSync(path.join(src, 'focus', 'tenses.json'), 'utf8')) as GrammarPack;
    fs.writeFileSync(path.join(ms, 'tenses.json'), JSON.stringify(tenses));
    const errs: string[] = [];
    buildFocus({ src, out: fs.mkdtempSync(path.join(os.tmpdir(), 'focus-out-')), frameworks, supportLangs: ['ja', 'ms'], err: (w, m) => errs.push(`${w}: ${m}`), warn: () => {} });
    expect(errs.join('\n')).toMatch(/already used in focus/);
  });
});

// Trouble spots for the other two learnt languages (Sam, 22 Dec 2026: the three languages at equal content and quality).
describe('trouble spots in Japanese and Malay', () => {
  const SPOTS = {
    ja: { drills: ['ja-forms', 'ja-pairs', 'ja-counters', 'ja-giving', 'ja-joining', 'ja-passive', 'ja-negation', 'ja-must-might', 'ja-describing', 'ja-telling', 'ja-amounts', 'ja-names', 'ja-word-building', 'ja-idioms'], sounds: 'ja-sounds' },
    ms: { drills: ['ms-affixes', 'ms-passive', 'ms-linkers', 'ms-change', 'ms-giving', 'ms-negation', 'ms-amounts', 'ms-describing'], sounds: 'ms-sounds' },
  } as const;
  const read = (lang: string, id: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, 'focus', 'targets', lang, `${id}.json`), 'utf8')) as GrammarPack;
  it('drill packs: 45 items or more, 15 or more per band, all three item types, six or more per topic, on the trouble shelf', () => {
    for (const [lang, s] of Object.entries(SPOTS))
      for (const id of s.drills) {
        const g = read(lang, id);
        expect(g.group, id).toBe('trouble');
        expect(g.items.length, id).toBeGreaterThanOrEqual(45);
        for (const b of [2, 3, 4]) expect(g.items.filter((i) => i.band === b).length, `${id} band ${b}`).toBeGreaterThanOrEqual(15);
        for (const k of Object.keys(g.topics)) expect(g.items.filter((i) => i.topic === k).length, `${id} ${k}`).toBeGreaterThanOrEqual(6);
        expect(new Set(g.items.map((i) => i.type)), id).toEqual(new Set(['choose', 'fix', 'build']));
      }
  });
  it('sounds packs: practice only, hear-and-pick pairs of two different words and say-it sentences', () => {
    for (const [lang, s] of Object.entries(SPOTS)) {
      const g = read(lang, s.sounds);
      expect(g.practice, s.sounds).toBe(true);
      expect(g.items.length, s.sounds).toBeGreaterThanOrEqual(45);
      expect(new Set(g.items.map((i) => i.type)), s.sounds).toEqual(new Set(['listen', 'say']));
      for (const i of g.items) if (i.type === 'say') for (const f of i.focus) expect(i.text, i.id).toContain(f);
    }
  });
  it('no question is asked twice across a language’s packs', () => {
    for (const lang of Object.keys(SPOTS)) {
      const seen = new Map<string, string>();
      for (const f of fs.readdirSync(path.join(CONTENT, 'focus', 'targets', lang)).filter((x) => x.endsWith('.json') && x !== 'self-check.json')) {
        const g = read(lang, f.replace('.json', ''));
        if (g.kind !== 'grammar') continue;
        for (const i of g.items) {
          const q = i.type === 'choose' ? i.prompt : i.type === 'fix' ? i.sentence : i.type === 'build' ? i.target : i.type === 'say' ? i.text : i.options.map((o) => o.text).join('/');
          expect(seen.get(q), `${i.id} repeats`).toBeUndefined();
          seen.set(q, i.id);
        }
      }
    }
  });
});

describe('Japanese fix items', () => {
  it('compare with spaces between tiles, and show without them', () => {
    expect(applyFix('毎朝 電車 [を] 乗って 会社に 来ます。', 'に')).toBe(applyFix('毎朝 電車 に 乗って 会社に 来ます。', ''));
    expect(plain('毎朝 電車 に 乗って 会社に 来ます。')).toBe('毎朝電車に乗って会社に来ます。');
  });
});

describe('lesson checks for another learnt language', () => {
  const lesson = JSON.parse(fs.readFileSync(path.join(CONTENT, 'focus', 'lessons', 'tenses-lesson.json'), 'utf8')) as Lesson;
  const withColor = () => {
    const l = JSON.parse(JSON.stringify(lesson)) as Lesson;
    const item = l.stages.flatMap((s) => s.steps).find((s) => 'options' in s) as LessonItem;
    item.options[0].text = `${item.options[0].text.replace(/\.$/, '')} in color.`;
    return l;
  };
  it('English: an American spelling in a sentence fails', () => expect(checkLesson(withColor()).errors.join('\n')).toMatch(/American spelling/));
  it('Malay or Japanese learners: the practised sentences are not checked as English', () =>
    expect(checkLesson(withColor(), { target: 'ms' }).errors.join('\n')).not.toMatch(/American spelling/));

  const withError = (error: string) => {
    const l = JSON.parse(JSON.stringify(lesson)) as Lesson;
    const opt = l.stages.flatMap((s) => s.steps).flatMap((s) => ('options' in s ? (s as LessonItem).options : [])).find((o) => o.error);
    opt!.error = error as never;
    return l;
  };
  it('each learnt language has its own slip types', () => {
    expect(checkLesson(withError('particle'), { target: 'ja' }).errors.join('\n')).not.toMatch(/unknown error type "particle"/);
    expect(checkLesson(withError('particle')).errors.join('\n')).toMatch(/unknown error type "particle"/);
    expect(checkLesson(withError('article'), { target: 'ms' }).errors.join('\n')).toMatch(/unknown error type "article"/);
  });
});

describe('slip type labels', () => {
  const ui = (l: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, 'lang', l, 'ui.json'), 'utf8')) as Record<string, string>;
  it('every slip type of every learnt language has a label and an explanation in each interface language', () => {
    for (const l of ['en', 'ja', 'ms']) {
      const strings = ui(l);
      for (const target of ['en', ...FOCUS_TARGETS]) for (const e of errorTypesFor(target)) {
        expect(strings[errorKey(e, target)], `${l} ${errorKey(e, target)}`).toBeTruthy();
        expect(strings[`${errorKey(e, target)}.why`], `${l} ${errorKey(e, target)}.why`).toBeTruthy();
      }
      for (const k of ['lesson.slip.how.ja', 'lesson.slip.l1.ja']) expect(strings[k], `${l} ${k}`).toBeTruthy();
    }
  });
});
