// Focus packs: content/focus/<pack>.json → public/content/focus/<pack>.json + focus/index.json (English learners), and
// content/focus/targets/<lang>/<pack>.json → public/content/focus/<lang>/... (Malay and Japanese learners, the same
// formats with the practised sentences in that language). Checks every pack so writers find mistakes before learners
// do. Called from build-content.ts.

import fs from 'node:fs';
import path from 'node:path';
import { lengthBias, MAX_LONGEST_SHARE } from '../src/levelcheck';
import { applyFix, parseFix } from '../src/focus/logic';
import { tiles } from '../src/i18n/text';
import { buildHomes } from './home-content';
import { buildLessons } from './lesson-content';
import { errorTypesFor, VERDICTS } from '../src/focus/types';
import { meaningProblem } from '../src/focus/lesson';
import {
  FOCUS_BANDS, GAP_PARTS, PACK_GROUPS, type Email, type FocusBand, type FocusIndex, type FocusPack, type FocusPackMeta, type GrammarPack, type Text3,
} from '../src/focus/types';

interface Ctx {
  src: string; // content/
  out: string; // public/content/
  frameworks: Record<string, unknown>;
  supportLangs: string[]; // non-English support languages (ja, ms)
  err: (where: string, msg: string) => void;
  warn: (where: string, msg: string) => void;
}

const KINDS = ['grammar', 'email', 'talk'];
/** The other learnt languages, each with its own Focus under content/focus/targets/<lang>/. */
export const FOCUS_TARGETS = ['ms', 'ja'] as const;
/** Pack ids that would clash with a route or an output folder. */
const RESERVED_IDS = ['lesson', 'topic', 'homes', 'targets', 'en', ...FOCUS_TARGETS];

/** Remove reviewer-only fields (ja_en) from every Text3 in the output. */
function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) if (k !== 'ja_en') o[k] = strip(x);
    return o;
  }
  return v;
}

export function buildFocus(ctx: Ctx): { packs: number; units: number; lessons: number } {
  const total = { packs: 0, units: 0, lessons: 0 };
  allIds.clear();
  const add = (r: typeof total) => ((total.packs += r.packs), (total.units += r.units), (total.lessons += r.lessons));
  add(buildFocusFor(ctx, 'en', path.join(ctx.src, 'focus'), path.join(ctx.out, 'focus')));
  // Every other learnt language gets an index, empty until it has packs, so the app can tell "none yet" from a failed load.
  for (const t of FOCUS_TARGETS) add(buildFocusFor(ctx, t, path.join(ctx.src, 'focus', 'targets', t), path.join(ctx.out, 'focus', t)));
  return total;
}

/** Pack ids across every learnt language: progress is saved as "<pack>/<unit>", so a pack id may be used once only. */
const allIds = new Map<string, string>();

/** One learnt language's Focus: packs in `dir`, lessons in `dir`/lessons, everything written to `outDir`. */
function buildFocusFor(base: Ctx, target: string, dir: string, outDir: string): { packs: number; units: number; lessons: number } {
  const label = path.relative(base.src, dir).split(path.sep).join('/');
  // The learnt language is never a support language for its own packs.
  const ctx = { ...base, supportLangs: base.supportLangs.filter((l) => l !== target) };
  const empty: FocusIndex = { packs: [], selfCheck: [], lessons: [] };
  if (!fs.existsSync(dir)) {
    if (target !== 'en') {
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(empty));
    }
    return { packs: 0, units: 0, lessons: 0 };
  }
  const { err, warn } = ctx;
  const missing: Record<string, number> = {};
  const text = (where: string, t: Text3 | undefined, what: string, needed = true) => {
    if (!t?.en?.trim()) {
      if (needed) err(where, `${what} needs English text`);
      return;
    }
    for (const l of ctx.supportLangs) if (!(t as unknown as Record<string, string>)[l]?.trim()) missing[l] = (missing[l] ?? 0) + 1;
    if (ctx.supportLangs.includes('ja') && t.ja && !t.ja_en) missing.ja_en = (missing.ja_en ?? 0) + 1;
  };
  const band = (where: string, b: unknown) => {
    if (!(FOCUS_BANDS as number[]).includes(b as number)) err(where, `band must be 2, 3 or 4 (got ${String(b)})`);
  };
  const models = (where: string, m: Record<string, string> | undefined) => {
    for (const b of FOCUS_BANDS) if (!m?.[b]?.trim()) err(where, `needs a model answer at band ${b}`);
  };

  const selfCheckFile = path.join(dir, 'self-check.json');
  const selfCheck = fs.existsSync(selfCheckFile) ? (JSON.parse(fs.readFileSync(selfCheckFile, 'utf8')) as Text3[]) : [];
  selfCheck.forEach((t, i) => text(`${label}/self-check.json ${i + 1}`, t, 'self-check line'));

  const metas: FocusPackMeta[] = [];
  let units = 0;
  const ids = new Set<string>();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'self-check.json').sort()) {
    const where = `${label}/${file}`;
    const pack = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as FocusPack;
    if (`${pack.id}.json` !== file) err(where, `id "${pack.id}" does not match the file name`);
    if (ids.has(pack.id)) err(where, 'duplicate pack id');
    else if (allIds.has(pack.id)) err(where, `pack id "${pack.id}" is already used in ${allIds.get(pack.id)} (ids must differ across languages)`);
    allIds.set(pack.id, label);
    if (RESERVED_IDS.includes(pack.id)) err(where, `the id "${pack.id}" is reserved (a route or an output folder)`);
    ids.add(pack.id);
    if (!KINDS.includes(pack.kind)) err(where, `unknown kind "${pack.kind}"`);
    if (pack.group !== undefined && !(PACK_GROUPS as readonly string[]).includes(pack.group)) err(where, `unknown group "${pack.group}"`);
    if (pack.practice !== undefined && (pack.practice !== true || pack.kind !== 'grammar')) err(where, '"practice" may only be true, on a grammar pack');
    text(where, pack.title, 'title');
    text(where, pack.summary, 'summary');
    const unitIds = new Set<string>();
    const unit = (id: string) => {
      if (!id) err(where, 'a unit has no id');
      if (unitIds.has(id)) err(where, `duplicate id "${id}"`);
      unitIds.add(id);
    };
    let list: { band: FocusBand }[] = [];

    if (pack.kind === 'grammar') {
      const g = pack as GrammarPack;
      for (const [k, t] of Object.entries(g.topics ?? {})) text(`${where} topic ${k}`, t, 'topic');
      for (const it of g.items) {
        const w = `${where} ${it.id}`;
        unit(it.id);
        band(w, it.band);
        if (!g.topics?.[it.topic]) err(w, `unknown topic "${it.topic}"`);
        if (!it.context?.trim()) err(w, 'needs a work context');
        text(w, it.rule, 'rule note');
        if (it.type === 'listen') {
          if (!g.practice) err(w, 'listen items belong in a practice pack ("practice": true)');
          if (it.options.length < 2 || it.options.length > 4) err(w, 'needs 2 to 4 options (a minimal set)');
          if (new Set(it.options.map((o) => o.text.toLowerCase())).size !== it.options.length) err(w, 'options must differ');
          if (it.frame !== undefined && (it.frame.match(/___/g) ?? []).length !== 1) err(w, 'frame needs exactly one ___');
          it.options.forEach((o, i) => {
            if (!o.text.trim()) err(`${w} option ${i + 1}`, 'needs a word');
            text(`${w} option ${i + 1}`, o.why, 'tip on the sound');
            const mp = meaningProblem(o.meaning);
            if (mp) err(`${w} option ${i + 1} "${o.text}"`, mp);
            else text(`${w} option ${i + 1}`, o.meaning, 'meaning');
          });
        }
        if (it.type === 'say') {
          if (!g.practice) err(w, 'say items belong in a practice pack ("practice": true)');
          if (!it.text?.trim()) err(w, 'needs the sentence to say');
          if (!it.focus?.length) err(w, 'needs the focus words (the ones with the sound)');
          // Japanese has no word boundaries to match on.
          for (const f of it.focus ?? []) if (target === 'ja' ? !it.text.includes(f) : !new RegExp(`\\b${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(it.text)) err(w, `focus word "${f}" is not in the sentence`);
        }
        if (it.type === 'choose' || it.type === 'fix') {
          if (it.options.length < 3 || it.options.length > 4) err(w, 'needs 3 or 4 options');
          if (new Set(it.options.map((o) => o.text)).size !== it.options.length) err(w, 'options must differ');
          it.options.forEach((o, i) => {
            text(`${w} option ${i + 1}`, o.why, 'explanation');
            // Every option, right or wrong: the key word and what it means here (the same rule as in lessons).
            const mp = meaningProblem(o.meaning);
            if (mp) err(`${w} option ${i + 1} "${o.text}"`, mp);
            else text(`${w} option ${i + 1}`, o.meaning, 'meaning');
            // Optional verdicts (Lesson mode format): the same rules as in lessons. Items without them load unchanged.
            if (o.verdict === 'correct' && ![2, 3, 4].includes(o.band as number)) err(`${w} option ${i + 1}`, 'a correct option needs a level tag (band 2, 3 or 4)');
            if (o.verdict === 'wrong' && !errorTypesFor(target).includes(o.error as string)) err(`${w} option ${i + 1}`, 'a wrong option has no (known) error type');
            if (o.verdict === 'wrong' && !o.note?.en?.trim()) err(`${w} option ${i + 1}`, 'a wrong option has no note');
            if (o.verdict === 'blunt' && (!o.note?.en?.trim() || !o.fix?.trim())) err(`${w} option ${i + 1}`, 'a blunt option needs a note and its fix (the softer version)');
            if (o.verdict !== undefined && !(VERDICTS as readonly string[]).includes(o.verdict)) err(`${w} option ${i + 1}`, `verdict must be ${VERDICTS.map((v) => `"${v}"`).join(', ')}`);
          });
          if (it.options.some((o) => o.verdict) && it.options[0].verdict !== 'correct') err(w, 'with verdicts, the first option must still be the correct one (the screen marks it)');
        }
        if (it.type === 'choose' && (it.prompt.match(/___/g) ?? []).length !== 1) err(w, 'prompt needs exactly one ___');
        if (it.type === 'fix') {
          const p = parseFix(it.sentence);
          if (p.wrong < 0 || (it.sentence.match(/\[/g) ?? []).length !== 1) err(w, 'sentence needs exactly one [wrong part]');
          if (!it.corrected?.trim()) err(w, 'needs the corrected sentence');
          if (it.options.some((o) => o.text === p.tokens[p.wrong])) err(w, 'an option repeats the wrong part');
          if (applyFix(it.sentence, it.options[0].text) !== applyFix(it.corrected, '')) err(w, `the first option does not turn the sentence into "corrected" (got "${applyFix(it.sentence, it.options[0].text)}")`);
        }
        if (it.type === 'build') {
          if (tiles(it.target).length < 4) err(w, 'build items need at least 4 tiles');
          if (it.hint) text(w, it.hint, 'hint');
        }
        if (!['choose', 'fix', 'build', 'listen', 'say'].includes((it as { type: string }).type)) err(w, `unknown type "${(it as { type: string }).type}"`);
      }
      // Test-wise guessing: the right option should not usually be the longest (or the shortest).
      const choice = g.items.filter((i) => i.type === 'choose').map((i) => ({ kind: 'choice', options: i.options.map((o) => o.text) }));
      const bias = lengthBias(choice as never);
      if (bias.total && bias.longest / bias.total > MAX_LONGEST_SHARE + 0.1) err(where, `the right option is the longest in ${bias.longest} of ${bias.total} choose items (max ${(MAX_LONGEST_SHARE + 0.1) * 100}%)`);
      if (bias.total && bias.shortest / bias.total > MAX_LONGEST_SHARE + 0.1) err(where, `the right option is the shortest in ${bias.shortest} of ${bias.total} choose items (max ${(MAX_LONGEST_SHARE + 0.1) * 100}%)`);
      list = g.items;
    } else if (pack.kind === 'email') {
      for (const e of pack.emails as Email[]) {
        const w = `${where} ${e.id}`;
        unit(e.id);
        band(w, e.band);
        text(w, e.topic, 'topic');
        text(w, e.brief?.who, 'brief (who)');
        text(w, e.brief?.why, 'brief (why)');
        text(w, e.brief?.relationship, 'brief (relationship)');
        if (!e.subject?.trim()) err(w, 'needs a subject line');
        if (e.gaps.length < 3 || e.gaps.length > 5) err(w, 'needs 3 to 5 gaps');
        const inBody = [...e.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
        for (const gap of e.gaps) {
          const gw = `${w} gap ${gap.id}`;
          if (inBody.filter((x) => x === gap.id).length !== 1) err(gw, 'must appear exactly once in the body as {{id}}');
          if (!(GAP_PARTS as readonly string[]).includes(gap.part)) err(gw, `unknown part "${gap.part}"`);
          const regs = gap.options.map((o) => o.register).sort().join(',');
          if (regs !== 'casual,right,stiff') err(gw, 'needs three options: one casual, one right, one stiff');
          gap.options.forEach((o) => {
            text(`${gw} ${o.register}`, o.why, 'note');
            const mp = meaningProblem(o.meaning);
            if (mp) err(`${gw} ${o.register} "${o.text}"`, mp);
            else text(`${gw} ${o.register}`, o.meaning, 'meaning');
          });
        }
        for (const id of inBody) if (!e.gaps.some((g) => g.id === id)) err(w, `body has {{${id}}} but no gap with that id`);
        if (!(GAP_PARTS as readonly string[]).includes(e.write?.part)) err(w, 'write-your-own needs a part');
        text(w, e.write?.task, 'write-your-own task');
        models(`${w} write`, e.write?.models as never);
      }
      list = pack.emails;
    } else if (pack.kind === 'talk') {
      for (const c of pack.cards) {
        const w = `${where} ${c.id}`;
        unit(c.id);
        band(w, c.band);
        text(w, c.topic, 'topic');
        if (c.questions?.length !== 3) err(w, 'needs 3 guiding questions');
        if (!ctx.frameworks[c.framework]) err(w, `framework "${c.framework}" is not in content/shared/frameworks.json`);
        if (c.phrases.length < 4 || c.phrases.length > 6) err(w, 'needs 4 to 6 useful phrases');
        models(w, c.models as never);
      }
      list = pack.cards;
    }

    const perBand: Partial<Record<FocusBand, number>> = {};
    for (const u of list) perBand[u.band] = (perBand[u.band] ?? 0) + 1;
    units += list.length;
    metas.push({
      id: pack.id, kind: pack.kind, icon: pack.icon, order: pack.order, ...(pack.group ? { group: pack.group } : {}), ...(pack.practice ? { practice: true } : {}), title: pack.title, summary: pack.summary,
      bands: FOCUS_BANDS.filter((b) => perBand[b]), count: list.length, perBand,
    });
    const outFile = path.join(outDir, `${pack.id}.json`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, JSON.stringify(strip(pack)));
  }
  if (!selfCheck.length && metas.some((m) => m.kind === 'email')) err(`${label}/self-check.json`, 'the email packs need a self-check list');
  for (const [l, n] of Object.entries(missing)) warn(label, `${n} text(s) without ${l === 'ja_en' ? 'a JA → EN back-translation' : `a "${l}" translation`}`);
  metas.sort((a, b) => a.order - b.order);
  // Lesson mode: content/focus/lessons/ (checked by the same rules as npm run check:lessons).
  const lessons = buildLessons({ src: ctx.src, out: ctx.out, focusDir: dir, outDir, target, packIds: metas.map((m) => m.id), supportLangs: ctx.supportLangs, err, warn });
  // Topic homes: content/focus/homes/ (scripts/home-content.ts).
  const homes = buildHomes({ dir, outDir, text, strip, err });
  const index: FocusIndex = { packs: strip(metas) as FocusPackMeta[], ...(homes.length ? { homes: strip(homes) as never } : {}), selfCheck: strip(selfCheck) as Text3[], lessons: strip(lessons) as never };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index));
  return { packs: metas.length, units, lessons: lessons.length };
}
