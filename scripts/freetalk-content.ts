// The free talk arena: content/freetalk/<learnt language>/<NN>-<place>.json → public/content/freetalk/<lang>/index.json.
// Checks every partner so writers find mistakes before learners do: links between beats, facts used in a line, two
// ways to say each idea, key words, and a meaning in every support language. Called from build-content.ts.
// Authoring rules: docs/AUTHORING.md, "Free talk arena".

import fs from 'node:fs';
import path from 'node:path';
import { goalItem } from '../src/freetalk/engine';
import { PARTNER_KINDS, TONES, type Ask, type Beat, type FreeTalkIndex, type Line, type Partner, type Place, type Say, type Topic } from '../src/freetalk/types';
import type { Text3 } from '../src/focus/types';

interface Ctx {
  src: string; // content/
  out: string; // public/content/
  languages: string[]; // en and the support languages
  err: (where: string, msg: string) => void;
  warn: (where: string, msg: string) => void;
}

/** Limits that keep a partner worth talking to more than once. */
export const FREETALK_LIMITS = { situations: 2, topics: 3, replies: 2, greet: 2, goodbye: 2, floor: 2, lost: 2 } as const;
/** Every line is said aloud and read in a chat bubble, so keep it short. Japanese is counted in characters. */
export const MAX_WORDS = 32;
export const MAX_CHARS_JA = 60;
const tooLong = (text: string, lang: string) => (lang === 'ja' ? text.length > MAX_CHARS_JA : text.split(/\s+/).length > MAX_WORDS);

function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'ja_en').map(([k, x]) => [k, strip(x)]));
  return v;
}

/** Everything wrong with one partner, as "where: message" pairs. Exported for the tests. What is spoken and what the interface
 *  shows need every language in `need`; explanations and cues need those a learner of `lang` can choose, so not `lang` itself.
 *  English is always there, as the language everything falls back to. */
export function checkPartner(p: Partner, where: string, need: string[], err: Ctx['err'], lang = 'en') {
  const help = need.filter((l) => l === 'en' || l !== lang);
  const text = (w: string, t: Text3 | undefined, what: string, langs = need) => {
    if (!t) return err(w, `${what} is missing`);
    for (const l of langs) if (!(t as unknown as Record<string, string>)[l]?.trim()) err(w, `${what} needs ${l} text`);
  };
  const facts = new Set<string>(p.situations.flatMap((s) => Object.keys(s.set ?? {})));
  for (const t of p.topics) for (const b of [...t.beats, ...(t.later ?? [])]) for (const r of b.replies) for (const k of Object.keys(r.set ?? {})) facts.add(k);
  const uses = (l: Line) => [...`${l.en} ${l.ja ?? ''} ${l.ms ?? ''}`.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
  const lines = (w: string, ls: Line[] | undefined, what: string, known: string[] = [], min = 1) => {
    if ((ls?.length ?? 0) < min) return err(w, `needs ${min} ${what}`);
    for (const l of ls!) {
      text(w, l, what);
      const spoken = (l as unknown as Record<string, string>)[lang] ?? l.en;
      if (tooLong(spoken, lang)) err(w, `${what} is too long to say in one breath: "${spoken}"`);
      for (const f of uses(l)) if (!known.includes(f)) err(w, `${what} uses {${f}}, which is not in "needs"`);
    }
  };
  const say = (w: string, s: Say) => {
    text(w, s.cue, 'cue', help);
    const lv = Object.entries(s.say);
    if (!lv.length) err(w, 'needs a line to say');
    for (const [k, v] of lv) {
      if (!['1', '2', '3', '4'].includes(k)) err(w, `unknown level "${k}"`);
      if (!v?.trim()) err(w, `level ${k} is empty`);
      if (tooLong(v ?? '', lang)) err(w, `level ${k} is too long to say in one breath`);
    }
    if (new Set(lv.map(([, v]) => v)).size !== lv.length) err(w, 'two levels have the same line');
    if (!s.keys?.length || s.keys.some((k) => !k.trim())) err(w, 'needs key words for typed answers');
    if (s.note) text(w, s.note, 'note', help);
  };
  text(where, p.role, 'role');
  text(where, p.about, 'about', help);
  text(where, p.style, 'style', help);
  if (!p.name?.trim() || !p.avatar?.trim()) err(where, 'needs a name and an avatar');
  if (!(PARTNER_KINDS as readonly string[]).includes(p.kind)) err(where, `kind "${p.kind}" must be one of ${PARTNER_KINDS.join(', ')}`);
  for (const g of p.goals ?? []) {
    text(`${where} goal ${g.id}`, g.text, 'text');
    if (!g.hits?.length) err(`${where} goal ${g.id}`, 'needs at least one line that reaches it');
    for (const h of g.hits ?? []) if (!goalItem(p, h)) err(`${where} goal ${g.id}`, `points at "${h}", which does not exist`);
  }
  if (p.situations.length < FREETALK_LIMITS.situations) err(where, `needs at least ${FREETALK_LIMITS.situations} situations`);
  if (p.topics.length < FREETALK_LIMITS.topics) err(where, `needs at least ${FREETALK_LIMITS.topics} topics`);
  const unique = (w: string, ids: string[], what: string) => {
    if (new Set(ids).size !== ids.length) err(w, `two ${what} share an id`);
  };
  unique(where, p.topics.map((t) => t.id), 'topics');
  unique(where, p.situations.map((s) => s.id), 'situations');
  for (const s of p.situations) {
    const w = `${where} situation ${s.id}`;
    text(w, s.label, 'label');
    text(w, s.scene, 'scene');
    lines(w, [s.hello], 'hello', Object.keys(s.set ?? {}));
    const t = p.topics.find((x) => x.id === s.topic);
    if (s.topic && !t) err(w, `topic "${s.topic}" does not exist`);
    if (t && (t.start === 'you' || !t.beats.length)) err(w, `topic "${s.topic}" cannot be raised by the partner`);
    if (s.topic && s.without?.includes(s.topic)) err(w, `leaves out its own topic "${s.topic}"`);
    for (const x of s.without ?? []) if (!p.topics.some((y) => y.id === x)) err(w, `leaves out unknown topic "${x}"`);
  }
  if (p.greet.length < FREETALK_LIMITS.greet) err(where, `needs at least ${FREETALK_LIMITS.greet} greetings`);
  if (p.goodbye.length < FREETALK_LIMITS.goodbye) err(where, `needs at least ${FREETALK_LIMITS.goodbye} goodbyes`);
  for (const [what, list] of [['greeting', p.greet], ['goodbye', p.goodbye]] as const) {
    unique(where, list.map((g) => g.id), `${what}s`);
    for (const g of list) {
      say(`${where} ${what} ${g.id}`, g);
      lines(`${where} ${what} ${g.id}`, g.react, 'reaction');
    }
  }
  for (const t of p.topics) checkTopic(t, `${where} topic ${t.id}`);
  lines(where, p.floor, 'floor lines', [], FREETALK_LIMITS.floor);
  lines(where, p.lost, '"lost" lines', [], FREETALK_LIMITS.lost);
  lines(where, p.moveOn, '"move on" line');
  lines(where, p.wait, '"wait" line');
  lines(where, [p.dropped], '"dropped" line');
  lines(where, [p.wrap], '"wrap" line');
  if (p.hold) lines(where, [p.hold], '"hold" line');

  function checkTopic(t: Topic, w: string) {
    text(w, t.label, 'label');
    if (!['them', 'you', 'both'].includes(t.start)) err(w, `start "${t.start}" must be them, you or both`);
    if (t.start !== 'them' && !t.open) err(w, 'the learner can raise it, so it needs "open"');
    if (t.start !== 'you' && !t.beats.length) err(w, 'the partner can raise it, so it needs a beat');
    for (const f of t.needs ?? []) if (!facts.has(f)) err(w, `needs "${f}", which nothing sets`);
    const all: Beat[] = [...t.beats, ...(t.later ?? [])];
    const ids = all.map((b) => b.id);
    unique(w, ids, 'beats');
    unique(w, t.asks.map((a) => a.id), 'questions');
    if (ids.some((id) => t.asks.some((a) => a.id === id))) err(w, 'a beat and a question share an id');
    const link = (x: string, next: string | undefined) => next && !t.beats.some((b) => b.id === next) && err(x, `leads to "${next}", which is not a beat of this topic`);
    if (t.open) {
      say(`${w} open`, t.open);
      lines(`${w} open`, t.open.react, 'reaction');
      link(`${w} open`, t.open.next);
    }
    if (t.back) lines(w, [t.back], '"back" line');
    for (const b of all) {
      const bw = `${w} beat ${b.id}`;
      for (const f of b.needs ?? []) if (!facts.has(f)) err(bw, `needs "${f}", which nothing sets`);
      lines(bw, b.say, 'line', b.needs);
      if (b.again) lines(bw, [b.again], '"again" line', b.needs);
      if (b.replies.length < FREETALK_LIMITS.replies) err(bw, `needs at least ${FREETALK_LIMITS.replies} replies`);
      unique(bw, b.replies.map((r) => r.id), 'replies');
      for (const r of b.replies) {
        const rw = `${bw} reply ${r.id}`;
        say(rw, r);
        lines(rw, r.react, 'reaction', b.needs);
        link(rw, r.next);
        if (r.tone && !(TONES as readonly string[]).includes(r.tone)) err(rw, `unknown tone "${r.tone}"`);
        if (r.off) text(rw, r.off, '"off" note', help);
        if (!r.off && Object.keys(r.say).length < 2) err(rw, 'needs at least two levels');
        for (const [k, v] of Object.entries(r.set ?? {})) text(rw, v, `fact "${k}"`);
      }
      if (b.replies.length && b.replies.every((r) => r.off)) err(bw, 'every reply jars with this partner');
    }
    for (const a of t.asks as Ask[]) {
      say(`${w} question ${a.id}`, a);
      lines(`${w} question ${a.id}`, a.answer, 'answer');
      link(`${w} question ${a.id}`, a.next);
    }
  }
}

export function buildFreeTalk(ctx: Ctx): { places: number; partners: number; lines: number } {
  const root = path.join(ctx.src, 'freetalk');
  let partners = 0;
  let lines = 0;
  let places = 0;
  for (const lang of ['en', 'ms', 'ja']) {
    const dir = path.join(root, lang);
    const index: FreeTalkIndex = { places: [] };
    const seen = new Set<string>();
    for (const file of fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort() : []) {
      const where = `freetalk/${lang}/${file}`;
      const place = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as Place;
      if (file !== `${String(place.order).padStart(2, '0')}-${place.id}.json`) ctx.err(where, `file name must be ${String(place.order).padStart(2, '0')}-${place.id}.json`);
      if (seen.has(place.id)) ctx.err(where, 'duplicate place id');
      seen.add(place.id);
      for (const t of [place.title, place.scene]) for (const l of ctx.languages) if (!(t as unknown as Record<string, string>)?.[l]?.trim()) ctx.err(where, `title and scene need ${l} text`);
      if (new Set(place.partners.map((p) => p.id)).size !== place.partners.length) ctx.err(where, 'two partners share an id');
      if (place.partners.length < 2) ctx.err(where, 'needs at least two partners, so the same place can feel different');
      for (const p of place.partners) {
        checkPartner(p, `${where} ${p.id}`, ctx.languages, ctx.err, lang);
        partners++;
        lines += JSON.stringify(p).split('"say":{').length - 1;
      }
      index.places.push(strip(place) as Place);
      places++;
    }
    index.places.sort((a, b) => a.order - b.order);
    const outDir = path.join(ctx.out, 'freetalk', lang);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index));
  }
  return { places, partners, lines };
}
