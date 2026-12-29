// Compiles content/ into public/content/ at build time.
//
//   content/packs/<pack>/story/<lang>/<story>.ink  → compiled with inkjs's own compiler (free, no inklecate)
//   content/packs/<pack>/{pack,ladders,minigames,vocab}.json, lang/<lang>.json
//   content/shared/frameworks.json, content/lang/<lang>/shared.json
//
// Output:
//   public/content/index.json             settings → chapters → episodes → scenes (+ derived scene metadata)
//   public/content/packs/<pack>.json      compiled stories, ladders, minigames, vocab
//   public/content/packs/<pack>.<lang>.json
//   public/content/shared.<lang>.json
//   public/content/ja/furigana.json          from content/targets/ja/furigana.json (small kana outside the scenes)
//   public/content/<target>/levelcheck.json  from content/levelcheck/<target>.json (Level Check questions)
//
// The linter fails the build on broken references so writers find mistakes before players do.
// Missing or placeholder support-language strings are reported as warnings only.

import { Compiler } from 'inkjs/full';
import fs from 'node:fs';
import path from 'node:path';
import { lengthBias, MAX_LONGEST_SHARE } from '../src/levelcheck';
import { IDEAS } from '../src/levelcheck/ideas';
import { buildFocus } from './focus-content';
import { buildExam } from './exam-content';
import { checkVisuals } from './visuals-check';
import { buildPrimer } from './primer-content';
import { buildRolePlays } from './roleplay-content';
import { buildKana } from './kana-content';
import { buildFreeTalk } from './freetalk-content';
import { HIGH_KINDS, LOW_KINDS } from '../src/replies/traps';
import { buildPaper } from './paper-content';
import { KNOWN_TAGS, TONES, parseGame, parseNote, parseTag, type Tag } from '../src/engine/tags';
import { isPlaceholder } from '../src/i18n/placeholder';
import { CHUNK_ROLES, CEFR_LEVELS, CHECK_FORMS, CHECK_SKILLS, OPENER_KINDS, type CheckBank } from '../src/content/types';
import type {
  Band, ContentIndex, Opener, EpisodeMeta, FrameworkMeta, Ladder, MinigameData, PackData, PackMeta, SceneMeta, Strings, Trap, VocabCard,
} from '../src/content/types';

/** Level Check questions per skill and level (docs/LEVEL-CHECK.md, "What it asks"). */
const CHECK_MIN = { words: 20, reading: 16, listening: 20, situations: 16 } as const;

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'content');
const OUT = path.join(ROOT, 'public', 'content');
const BASE_LANG = 'en';

const errors: string[] = [];
const warnings: string[] = [];
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
const warn = (where: string, msg: string) => warnings.push(`${where}: ${msg}`);

const readJson = <T>(file: string): T => JSON.parse(fs.readFileSync(file, 'utf8')) as T;
const readJsonIf = <T>(file: string, fallback: T): T => (fs.existsSync(file) ? readJson<T>(file) : fallback);
const TRAP_WHY_MAX = 28; // a reason is read between two turns of a conversation
const listDirs = (dir: string) =>
  fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [];
const writeJson = (file: string, data: unknown) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
};

// ---------- ink source scanning (for linting and scene metadata) ----------

interface TaggedLine {
  knot: string;
  lineNo: number;
  text: string; // visible text, tags removed
  tags: Tag[];
}

function scanInk(src: string): { lines: TaggedLine[]; knots: Set<string> } {
  const out: TaggedLine[] = [];
  const knots = new Set<string>();
  let knot = '';
  src.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\/\/.*$/, '');
    const k = /^\s*={2,}\s*(\w+)\s*=*\s*$/.exec(line);
    if (k) {
      knot = k[1];
      knots.add(knot);
      return;
    }
    const hash = line.indexOf('#');
    if (hash === -1) return;
    let text = line.slice(0, hash);
    const bracket = text.lastIndexOf('[');
    if (/^\s*[*+]/.test(text) && bracket !== -1) text = text.slice(bracket + 1);
    const tags = line
      .slice(hash + 1)
      .split('#')
      .map((t) => parseTag(t.replace(/\]\s*$/, '')))
      .filter((t) => t.key);
    out.push({ knot, lineNo: i + 1, text: text.trim(), tags });
  });
  return { lines: out, knots };
}

// ---------- shared ----------

const languages = listDirs(path.join(SRC, 'lang'));
if (!languages.includes(BASE_LANG)) err('content/lang', `missing base language "${BASE_LANG}"`);
const frameworks = readJson<Record<string, FrameworkMeta>>(path.join(SRC, 'shared', 'frameworks.json'));
const shared: Record<string, Strings> = {};
for (const lang of languages) shared[lang] = readJsonIf<Strings>(path.join(SRC, 'lang', lang, 'shared.json'), {});
const sharedEn = shared[BASE_LANG] ?? {};

for (const [key, fw] of Object.entries(frameworks)) {
  for (const part of ['name', 'summary', 'example']) {
    if (!sharedEn[`framework.${key}.${part}`]) err('frameworks', `framework "${key}" has no en "${part}"`);
  }
  if (!sharedEn[`pattern.${fw.type}`]) err('frameworks', `framework "${key}" uses unknown pattern type "${fw.type}"`);
}

// ---------- packs, once per target language (the language being learnt) ----------
//
// English (target "en") lives at the pack root: story/en/*.ink, ladders.json, minigames.json, vocab.json, lang/.
// Other targets live in packs/<pack>/targets/<lang>/: story/*.ink, characters.json, ladders.json, minigames.json,
// vocab.json, lang/. Episode and scene ids are shared across targets (equivalent, localised scenarios).
// content/targets/<lang>/<support>.json adds target-specific shared strings (features, explainers, examples).

const TARGETS = ['en', ...listDirs(path.join(SRC, 'targets'))];
// Cross-episode memory: #remember keys written per target, and mem_<key> variables stories read.
const remembered: Record<string, Set<string>> = {};
const memRead: Record<string, { key: string; where: string }[]> = {};
let vocabTotal = 0;
const index: ContentIndex = { builtAt: new Date().toISOString(), languages, targets: TARGETS, packs: [], byTarget: {}, frameworks };
fs.rmSync(OUT, { recursive: true, force: true });

type RawMeta = Omit<PackMeta, 'chapters'> & {
  characters?: PackData['characters'];
  chapters: { id: string; episodes: (Omit<EpisodeMeta, 'scenes' | 'bands'> & { scenes: { id: string; minutes: number; emoji?: string }[] })[] }[];
};

for (const target of TARGETS) {
  const tShared: Record<string, Strings> = {};
  for (const lang of languages) {
    tShared[lang] = { ...shared[lang], ...(target === 'en' ? {} : readJsonIf<Strings>(path.join(SRC, 'targets', target, `${lang}.json`), {})) };
  }
  const tSharedEn = tShared[BASE_LANG] ?? {};
  const vocabOwner = new Map<string, string>(); // the deck is keyed by word, so each word lives in one pack only
  const packsOut: PackMeta[] = [];

  for (const packId of listDirs(path.join(SRC, 'packs'))) {
    const root = path.join(SRC, 'packs', packId);
    const dir = target === 'en' ? root : path.join(root, 'targets', target);
    if (!fs.existsSync(dir)) {
      if (target !== 'en') warn(`packs/${packId}`, `no "${target}" version yet`);
      continue;
    }
    const where = target === 'en' ? `packs/${packId}` : `packs/${packId}/targets/${target}`;
    const meta = readJson<RawMeta>(path.join(root, 'pack.json'));
    if (meta.id !== packId) err(where, `pack.json id "${meta.id}" does not match folder name`);
    const characters = target === 'en' ? (meta.characters ?? {}) : readJsonIf<PackData['characters']>(path.join(dir, 'characters.json'), {});
    const ladders = readJsonIf<Record<string, Ladder>>(path.join(dir, 'ladders.json'), {});
    const minigames = readJsonIf<Record<string, MinigameData>>(path.join(dir, 'minigames.json'), {});
    const vocab = readJsonIf<Record<string, VocabCard>>(path.join(dir, 'vocab.json'), {});
    const storyDir = target === 'en' ? path.join(dir, 'story', 'en') : path.join(dir, 'story');
    const strings: Record<string, Strings> = {};
    for (const lang of languages) strings[lang] = readJsonIf<Strings>(path.join(dir, 'lang', `${lang}.json`), {});
    const en = strings[BASE_LANG] ?? {};
    const needEn = (key: string, ctx: string) => {
      if (!en[key]) err(ctx, `missing en string "${key}"`);
    };

    needEn('pack.title', where);
    for (const [key, ladder] of Object.entries(ladders)) {
      for (const b of ['1', '2', '3', '4'] as const) {
        const step = ladder[b];
        if (!step?.text) err(`${where}/ladders.json`, `"${key}" is missing band ${b} (every key choice needs all four bands)`);
        for (const f of step?.features ?? []) if (!tSharedEn[`feature.${f}`]) err(`${where}/ladders.json`, `"${key}" band ${b}: unknown feature "${f}"`);
      }
    }
    // Wrong replies beside the graded right ones (docs/AUTHORING.md "Wrong replies").
    const traps = readJsonIf<Record<string, Trap[]>>(path.join(dir, 'traps.json'), {});
    const tw = `${where}/traps.json`;
    for (const [key, list] of Object.entries(traps)) {
      if (!ladders[key]) err(tw, `"${key}" is not in ladders.json`);
      const right = new Set(Object.values(ladders[key] ?? {}).map((s) => s.text));
      const seen = new Set<string>();
      for (const trap of list) {
        const w = `${tw} "${key}" bands ${trap.bands?.join(',')}`;
        if (!trap.text?.trim()) err(w, 'has no text');
        if (right.has(trap.text) || seen.has(trap.text)) err(w, `"${trap.text}" is also a right reply or repeated`);
        seen.add(trap.text);
        const kinds = trap.bands?.every((b) => b <= 2) ? LOW_KINDS : trap.bands?.every((b) => b >= 3) ? HIGH_KINDS : [];
        if (!kinds.length || !trap.bands.length) err(w, 'bands must be from 1 and 2, or from 3 and 4');
        else if (!kinds.includes(trap.kind)) err(w, `kind "${trap.kind}" must be one of ${kinds.join(', ')}`);
        if (!(TONES as readonly string[]).includes(trap.tone)) err(w, `unknown tone "${trap.tone}"`);
        for (const lang of languages.filter((l) => l !== target || target === 'en')) if (!trap.why?.[lang]?.trim()) err(w, `has no reason in "${lang}"`);
        const n = trap.why?.en?.trim().split(/\s+/).length ?? 0;
        if (n > TRAP_WHY_MAX) err(w, `the English reason has ${n} words (max ${TRAP_WHY_MAX})`);
      }
      for (const b of [1, 2, 3, 4] as Band[]) if (!list.some((x) => x.bands.includes(b))) err(tw, `"${key}" has no wrong reply for band ${b}`);
    }
    if (packId !== 'tutorial') {
      const without = Object.keys(ladders).filter((k) => !traps[k]);
      if (without.length) warn(tw, `${without.length} of ${Object.keys(ladders).length} key moments have no wrong reply yet`);
    }
    for (const [id, g] of Object.entries(minigames)) {
      const mw = `${where}/minigames.json "${id}"`;
      if (g.type === 'sentence_builder') {
        if (!g.target) err(mw, 'has no target');
        if (g.direction !== undefined && g.direction !== 'front') err(mw, 'direction must be "front" (or left out): the Sentence Builder only builds front to back (Sam, 22 Dec 2026)');
      } else if (g.type === 'phrase_fit') {
        if (!Array.isArray(g.chunks) || g.chunks.length < 2) err(mw, 'needs at least two chunks');
        for (const c of g.chunks ?? []) if (!(CHUNK_ROLES as readonly string[]).includes(c.role)) err(mw, `unknown chunk role "${c.role}"`);
      } else if (g.type === 'vocab_quiz') {
        for (const w of g.words ?? []) if (!vocab[w]) err(mw, `word "${w}" not in vocab.json`);
        if (!g.words?.length) err(mw, 'needs words');
      } else {
        err(mw, `unknown minigame type "${(g as { type: string }).type}"`);
      }
    }
    for (const [word, card] of Object.entries(vocab)) {
      const vw = `${where}/vocab.json "${word}"`;
      if (vocabOwner.has(word)) err(vw, `also defined in ${vocabOwner.get(word)}; each word must live in one pack`);
      vocabOwner.set(word, where);
      needEn(`vocab.${word}.meaning`, vw);
      if (![1, 2, 3, 4].includes(card.band)) err(vw, 'band must be 1-4');
      if (Object.keys(card.examples ?? {}).length < 2) err(vw, 'needs example sentences at two bands');
      if (!card.gap?.sentence.includes('___')) err(vw, 'gap.sentence must contain ___');
      if ((card.gap?.distractors.length ?? 0) < 2) err(vw, 'gap needs two distractors');
      if (card.usage && (card.usage.wrong.length < 2 || !card.usage.why)) err(vw, 'usage needs two wrong sentences and a why');
      if (card.opposite && (card.opposite.distractors.length < 2 || !card.opposite.answer)) err(vw, 'opposite needs an answer and two distractors');
      if (card.nuance && (!card.nuance.options.includes(word) || card.nuance.options.length < 3 || !card.nuance.why)) {
        err(vw, 'nuance needs 3+ options including the word itself, and a why');
      }
    }

    vocabTotal += Object.keys(vocab).length;
    const packData: PackData = { id: packId, target, stories: {}, ladders, minigames, vocab, characters };
    const furiganaFile = path.join(dir, 'furigana.json');
    if (target === 'ja' && fs.existsSync(furiganaFile)) packData.furigana = JSON.parse(fs.readFileSync(furiganaFile, 'utf8'));
    const { characters: _drop, ...metaRest } = meta;
    void _drop;
    const packMeta: PackMeta = { ...metaRest, chapters: [] };
    const inkByEpisode = new Map<string, string>();

    for (const chapter of meta.chapters) {
      needEn(`chapter.${chapter.id}.title`, where);
      const episodes: EpisodeMeta[] = [];
      for (const ep of chapter.episodes) {
        const epWhere = `${where}/${ep.story}`;
        const file = path.join(storyDir, `${ep.story}.ink`);
        if (!fs.existsSync(file)) {
          if (target === 'en') err(epWhere, `missing ${path.relative(SRC, file)}`);
          else warn(epWhere, `no "${target}" story yet; episode hidden for this language`);
          continue;
        }
        needEn(`episode.${ep.id}.title`, epWhere);
        needEn(`episode.${ep.id}.blurb`, epWhere);
        packData.stories[ep.story] = {};
        const src = fs.readFileSync(file, 'utf8');
        inkByEpisode.set(ep.id, src);
        const compiler = new Compiler(src);
        try {
          const story = compiler.Compile();
          packData.stories[ep.story][target] = JSON.parse(story.ToJson() ?? '{}');
        } catch (e) {
          err(epWhere, `ink compile failed: ${(e as Error).message}`);
        }
        for (const e of compiler.errors) err(epWhere, e);
        for (const w of compiler.warnings) warn(epWhere, w);
        const { lines: scanned, knots } = scanInk(src);
        for (const m of src.matchAll(/^\s*VAR\s+mem_(\w+)\s*=\s*"/gm)) (memRead[target] ??= []).push({ key: m[1], where: epWhere });

        const notesSoFar = new Set<string>();
        const bands = new Set<Band>();
        const scenes: SceneMeta[] = [];
        const sceneIds = new Set(ep.scenes.map((s) => s.id));
        for (const line of scanned) {
          const lw = `${epWhere}.ink:${line.lineNo}`;
          for (const tag of line.tags) {
            if (!(KNOWN_TAGS as readonly string[]).includes(tag.key)) err(lw, `unknown tag "#${tag.key}"`);
            switch (tag.key) {
              case 'explain':
                if (!en[`explain.${tag.value}`] && !tSharedEn[`explain.${tag.value}`]) err(lw, `missing explainer "explain.${tag.value}" (pack or shared en)`);
                break;
              case 'note': {
                const n = parseNote(tag.value);
                if (!n) {
                  err(lw, `#note must be "label=value", got "${tag.value}"`);
                  break;
                }
                needEn(`note.${n.label}`, lw);
                needEn(`note.${n.label}.why`, lw);
                if (!line.text.toLowerCase().includes(n.value.toLowerCase())) err(lw, `#note value "${n.value}" does not appear in the line`);
                notesSoFar.add(n.label);
                break;
              }
              case 'remember': {
                const n = parseNote(tag.value);
                if (!n) err(lw, `#remember must be "key=value", got "${tag.value}"`);
                else {
                  if (!/^\w+$/.test(n.label)) err(lw, `#remember key "${n.label}" must be letters, digits or _ (it becomes the ink variable mem_${n.label})`);
                  if (!line.text.toLowerCase().includes(n.value.toLowerCase())) err(lw, `#remember value "${n.value}" does not appear in the line`);
                  (remembered[target] ??= new Set()).add(n.label);
                }
                break;
              }
              case 'recall':
                if (!notesSoFar.has(tag.value)) err(lw, `#recall: ${tag.value} has no earlier #note with that label`);
                break;
              case 'game': {
                const g = parseGame(tag.value);
                if (!g) err(lw, `#game must be "type:id"`);
                else if (!minigames[g.id]) err(lw, `#game id "${g.id}" not in minigames.json`);
                else if (minigames[g.id].type !== g.type) err(lw, `#game type "${g.type}" does not match minigames.json ("${minigames[g.id].type}")`);
                break;
              }
              case 'ladder':
                if (!ladders[tag.value]) err(lw, `#ladder "${tag.value}" not in ladders.json`);
                break;
              case 'vocab':
                if (!vocab[tag.value]) err(lw, `#vocab "${tag.value}" not in vocab.json`);
                break;
              case 'pattern':
                if (!tSharedEn[`pattern.${tag.value}`]) err(lw, `unknown pattern type "${tag.value}"`);
                break;
              case 'framework':
                if (!frameworks[tag.value]) err(lw, `framework "${tag.value}" not in shared/frameworks.json`);
                break;
              case 'predict':
                needEn(`predict.${tag.value}.why`, lw);
                break;
              case 'tone':
                if (!(TONES as readonly string[]).includes(tag.value)) err(lw, `unknown tone "${tag.value}"`);
                break;
              case 'lvl': {
                const n = Number(tag.value);
                if (![1, 2, 3, 4].includes(n)) err(lw, `#lvl must be 1-4`);
                else bands.add(n as Band);
                break;
              }
              case 'speaker':
                if (!characters[tag.value]) warn(lw, `speaker "${tag.value}" has no entry in characters`);
                break;
            }
          }
        }
        for (const s of ep.scenes) {
          const lines = scanned.filter((l) => l.knot === s.id);
          if (!knots.has(s.id)) err(epWhere, `scene "${s.id}" has no matching knot`);
          needEn(`scene.${s.id}.title`, epWhere);
          const tagsIn = (key: string) => lines.flatMap((l) => l.tags.filter((t) => t.key === key).map((t) => t.value));
          const ladderKeys = [...new Set(tagsIn('ladder'))];
          const sceneBands = [...new Set(tagsIn('lvl').map(Number))].filter((n) => n >= 1 && n <= 4).sort() as Band[];
          const features = [...new Set(ladderKeys.flatMap((k) => Object.values(ladders[k] ?? {}).flatMap((st) => st.features)))];
          if (!s.emoji) warn(epWhere, `scene "${s.id}" has no emoji strip in pack.json`);
          scenes.push({
            id: s.id,
            minutes: s.minutes,
            emoji: s.emoji,
            bands: sceneBands,
            pattern: tagsIn('pattern')[0],
            framework: tagsIn('framework')[0],
            ladders: ladderKeys,
            features: features.filter((f) => f !== 'basic_statement'),
            games: tagsIn('game').map((g) => parseGame(g)?.id ?? g),
            notes: tagsIn('note').map(parseNote).filter((n): n is NonNullable<typeof n> => !!n).map((n) => ({ label: n.label, value: n.value })),
          });
        }
        for (const knot of knots) {
          if (!sceneIds.has(knot)) warn(epWhere, `knot "${knot}" is not listed as a scene in pack.json`);
        }
        // SPEC 14.12: every sample episode uses at least one loop, recall check, minigame and pattern card.
        for (const need of ['loop', 'recall', 'game', 'pattern']) {
          if (!scanned.some((l) => l.tags.some((t) => t.key === need))) err(epWhere, `episode has no #${need} (each episode needs a loop, recall check, minigame and pattern card)`);
        }
        if (!ep.level || !['starter', 'core', 'stretch'].includes(ep.level)) err(epWhere, `episode needs "level": "starter", "core" or "stretch" in pack.json`);
        episodes.push({ ...ep, scenes, bands: [...bands].sort() });
      }
      if (episodes.length) packMeta.chapters.push({ id: chapter.id, episodes });
    }

    // Course chapter tags (Malay only): targets/ms/course.json says after which chapter of the Malay course an episode can be
    // played at band 1. Read by Kata-Kata's bridge, not by the app. Format and rules: docs/AUTHORING.md.
    // Every Malay episode needs a tag (plannedChapter is null where the Stage 2 plan names no chapter).
    const courseFile = path.join(dir, 'course.json');
    if (fs.existsSync(courseFile) || target === 'ms') {
      const cw = `${where}/course.json`;
      if (target !== 'ms') err(cw, 'course chapter tags are for the Malay course only');
      const course = fs.existsSync(courseFile)
        ? readJson<Record<string, { chapter?: number; plannedChapter?: number | null; firstMet?: string[] }>>(courseFile)
        : {};
      if (target === 'ms') {
        for (const epId of inkByEpisode.keys()) if (!(epId in course)) err(cw, `episode "${epId}" has no course tag (every Malay episode needs one, see docs/AUTHORING.md)`);
      }
      for (const [epId, tag] of Object.entries(course)) {
        const tw = `${cw} "${epId}"`;
        const ink = inkByEpisode.get(epId);
        if (ink === undefined) {
          err(tw, 'is not an episode of this pack with a Malay story');
          continue;
        }
        const chapterOk = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= 18;
        if (!chapterOk(tag.chapter)) err(tw, 'chapter must be a whole number from 1 to 18');
        if (tag.plannedChapter !== null && !chapterOk(tag.plannedChapter)) err(tw, 'plannedChapter must be a whole number from 1 to 18, or null where the plan names no chapter');
        if (chapterOk(tag.chapter) && chapterOk(tag.plannedChapter) && tag.chapter < tag.plannedChapter) err(tw, 'chapter cannot be earlier than plannedChapter');
        if (!Array.isArray(tag.firstMet)) {
          err(tw, 'firstMet must be a list (empty if every word is placed)');
          continue;
        }
        if (new Set(tag.firstMet).size !== tag.firstMet.length) err(tw, 'firstMet has duplicates');
        const text = ink.toLowerCase();
        for (const w of tag.firstMet) {
          const re = new RegExp(`(?<![\\p{L}'-])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![\\p{L}'-])`, 'u');
          if (w !== w.toLowerCase() || !re.test(text)) err(tw, `firstMet word "${w}" must be lower case and appear in the Malay story (the list is out of date)`);
        }
      }
    }

    // Support languages: report gaps and placeholders (warnings; native review happens before release).
    // A support language equal to the target is not needed (explanations of Japanese are not shown in Japanese).
    for (const lang of languages.filter((l) => l !== BASE_LANG && l !== target)) {
      const s = strings[lang];
      const missing = Object.keys(en).filter((k) => !(k in s));
      const placeholders = Object.keys(en).filter((k) => isPlaceholder(s[k]));
      if (missing.length) warn(`${where}/lang/${lang}.json`, `${missing.length} strings missing`);
      if (placeholders.length) warn(`${where}/lang/${lang}.json`, `${placeholders.length} placeholder strings awaiting translation and native review`);
    }

    // Openers: the passage read or heard before an episode's conversation starts (docs/AUTHORING.md "Openers").
    const openers = readJsonIf<Record<string, Opener>>(path.join(dir, 'openers.json'), {});
    const episodeIds = new Set(meta.chapters.flatMap((c) => c.episodes.map((e) => e.id)));
    for (const [id, o] of Object.entries(openers)) {
      const ow = `${where}/openers.json "${id}"`;
      if (!episodeIds.has(id)) err(ow, 'is not an episode in pack.json');
      if (!(OPENER_KINDS as readonly string[]).includes(o.kind)) err(ow, `unknown kind "${o.kind}"`);
      if (!o.text?.trim()) err(ow, 'has no text');
      if (o.alts !== undefined && !Array.isArray(o.alts)) err(ow, 'alts must be a list of questions');
      const qs = new Set([o.check?.q, o.easyCheck?.q].filter(Boolean));
      for (const [n, a] of (o.alts ?? []).entries()) {
        if (qs.has(a.q)) err(ow, `alts[${n}] repeats another question`);
        qs.add(a.q);
      }
      for (const [name, c] of [['check', o.check], ['easyCheck', o.easyCheck], ...(o.alts ?? []).map((a, n) => [`alts[${n}]`, a] as const)] as const) {
        if (!c) continue;
        if (!c.q?.trim()) err(ow, `${name} has no question`);
        if ((c.options?.length ?? 0) < 3 || c.options.length > 4) err(ow, `${name} needs three or four options (the right one first)`);
        if (new Set(c.options ?? []).size !== (c.options?.length ?? 0)) err(ow, `${name} has the same option twice`);
      }
      if (!o.check) err(ow, 'has no check question');
      if (target === 'ms') {
        // Malaysian, not Indonesian; and the words Sam dropped from the shared list (11 Dec 2026).
        const all = [o.title, o.from, o.easy, o.text, o.check?.q, ...(o.check?.options ?? []), o.easyCheck?.q, ...(o.easyCheck?.options ?? []), ...(o.alts ?? []).flatMap((a) => [a.q, ...a.options])].join(' ');
        for (const w of ['set', 'lupakan', 'fon', 'nol', 'Maret', 'Juni', 'Juli', 'Agustus', 'Desember', 'persen', 'saudara', 'saudari', 'bisa']) {
          if (new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, 'iu').test(all)) err(ow, `uses «${w}» (docs/AUTHORING.md, Malay content)`);
        }
      }
    }
    const withOpener = [...episodeIds].filter((id) => openers[id]).length;
    if (withOpener && withOpener < episodeIds.size) warn(`${where}/openers.json`, `${episodeIds.size - withOpener} of ${episodeIds.size} episodes have no opener yet`);
    if (withOpener) packData.openers = openers;

    if (Object.keys(traps).length) packData.traps = traps;
    writeJson(path.join(OUT, target, 'packs', `${packId}.json`), packData);
    for (const lang of languages) writeJson(path.join(OUT, target, 'packs', `${packId}.${lang}.json`), strings[lang]);
    if (packMeta.chapters.length) packsOut.push(packMeta);
  }

  for (const lang of languages) writeJson(path.join(OUT, target, `shared.${lang}.json`), tShared[lang]);

  // Buy-time phrases (quick-time event when the conversation timer runs out): good ones and weak ones with a why.
  const btFile = path.join(SRC, 'buytime', `${target}.json`);
  if (!fs.existsSync(btFile)) err(`buytime/${target}.json`, 'missing (each learnt language needs buy-time phrases)');
  else {
    const bt = readJson<{ phrases: { text: string; good: boolean; why?: Record<string, string> }[] }>(btFile);
    if (bt.phrases.filter((p) => p.good).length < 4) err(`buytime/${target}.json`, 'needs at least 4 good phrases');
    if (bt.phrases.filter((p) => !p.good).length < 2) err(`buytime/${target}.json`, 'needs at least 2 weak phrases');
    for (const p of bt.phrases) if (!p.good && !p.why?.en) err(`buytime/${target}.json`, `"${p.text}" needs a why in English`);
    writeJson(path.join(OUT, target, 'buytime.json'), bt);
  }

  // Level Check: enough questions for every skill and level, each with four different options and one known idea
  // (the plan is docs/LEVEL-CHECK.md).
  const bankFile = path.join(SRC, 'levelcheck', `${target}.json`);
  if (!fs.existsSync(bankFile)) err(`levelcheck/${target}.json`, 'missing (each learnt language needs a Level Check bank)');
  else {
    const bank = readJson<CheckBank>(bankFile);
    const ids = new Set<string>();
    const bodies = new Map<string, string>();
    for (const it of bank.items) {
      const w = `levelcheck/${target}.json ${it.id}`;
      if (ids.has(it.id)) err(w, 'duplicate id');
      ids.add(it.id);
      if (!(CHECK_SKILLS as readonly string[]).includes(it.skill)) err(w, `unknown skill "${it.skill}"`);
      if (!(CEFR_LEVELS as readonly string[]).includes(it.level)) err(w, `unknown level "${it.level}"`);
      if ((it.kind ?? 'choice') === 'order') {
        if (!it.order?.length || it.order.some((a) => a.split(' ').filter(Boolean).length < 3)) err(w, 'word-order questions need accepted sentences of 3+ tiles');
        const tiles = (a: string) => a.split(' ').filter(Boolean).sort().join(' ');
        if (it.order?.some((a) => tiles(a) !== tiles(it.order![0]))) err(w, 'every accepted order must use the same tiles');
      } else if (it.options.length !== 4 || new Set(it.options).size !== 4) err(w, 'needs four different options');
      if (it.skill === 'reading' && !it.passage) err(w, 'reading questions need a passage');
      if (it.skill === 'listening' && !it.script?.length) err(w, 'listening questions need a script');
      if (it.skill !== 'listening' && it.script) err(w, 'only listening questions have a script');
      if (!(IDEAS[it.skill] as readonly string[] | undefined)?.includes(it.idea)) err(w, `unknown idea "${it.idea}" for ${it.skill} (src/levelcheck/ideas.ts)`);
      if (it.form && !(CHECK_FORMS as readonly string[]).includes(it.form)) err(w, `unknown form "${it.form}"`);
      if (!it.prompt && it.form !== 'wrong' && it.kind !== 'order') err(w, 'needs a prompt');
      // The same question twice would give the answer away the second time.
      const body = JSON.stringify([it.passage, it.script, it.prompt, it.prompt && it.kind !== 'order' ? '' : [...it.options, ...(it.order ?? [])]]);
      if (bodies.has(body)) err(w, `the same question as ${bodies.get(body)}`);
      bodies.set(body, it.id);
    }
    for (const skill of CHECK_SKILLS)
      for (const level of CEFR_LEVELS) {
        const here = bank.items.filter((i) => i.skill === skill && i.level === level);
        if (here.length < CHECK_MIN[skill]) err(`levelcheck/${target}.json`, `${skill} ${level}: ${here.length} question(s), needs at least ${CHECK_MIN[skill]}`);
        const ideas = new Set(here.map((i) => i.idea)).size;
        if (ideas < 4) err(`levelcheck/${target}.json`, `${skill} ${level}: ${ideas} idea(s), needs at least 4 for a diagnosis`);
      }
    // Warm-up: at least two real words per level (verbs and phrases) and a few made-up ones to catch over-claiming.
    const warm = bank.warmup ?? [];
    for (const level of CEFR_LEVELS) if (warm.filter((w) => w.level === level).length < 2) err(`levelcheck/${target}.json`, `warmup ${level}: needs at least 2 words`);
    if (warm.filter((w) => w.level === null).length < 3) err(`levelcheck/${target}.json`, 'warmup: needs at least 3 made-up words');
    if (new Set(warm.map((w) => w.text)).size !== warm.length) err(`levelcheck/${target}.json`, 'warmup: duplicate words');
    // Test-wise guessing: the right option must not usually be the longest (chance is about 1 in 4).
    const bias = lengthBias(bank.items);
    if (bias.longest / bias.total > MAX_LONGEST_SHARE) err(`levelcheck/${target}.json`, `the right option is the longest in ${bias.longest} of ${bias.total} questions; lengthen distractors (max ${MAX_LONGEST_SHARE * 100}%)`);
    if (bias.shortest / bias.total > MAX_LONGEST_SHARE) err(`levelcheck/${target}.json`, `the right option is the shortest in ${bias.shortest} of ${bias.total} questions (max ${MAX_LONGEST_SHARE * 100}%)`);
    for (const skill of CHECK_SKILLS) {
      const b = lengthBias(bank.items.filter((i) => i.skill === skill));
      if (b.total && b.longest / b.total > 0.4) err(`levelcheck/${target}.json`, `${skill}: the right option is the longest in ${b.longest} of ${b.total} questions (max 40% per skill)`);
    }
    // The other giveaway: replies where only the right one asks a question back.
    const asks = (o: string) => /[?？]|か。/.test(o);
    const replies = bank.items.filter((i) => i.skill === 'situations' && i.options.length === 4);
    const cue = replies.filter((i) => asks(i.options[0]) && !i.options.slice(1).some(asks)).length;
    if (cue / replies.length > 0.15) err(`levelcheck/${target}.json`, `situations: the right reply is the only one that asks a question in ${cue} of ${replies.length} (max 15%); let a wrong reply ask one too`);
    writeJson(path.join(OUT, target, 'levelcheck.json'), bank);
  }
  packsOut.sort((a, b) => a.order - b.order);
  index.byTarget[target] = { packs: packsOut };
}

for (const lang of languages.filter((l) => l !== BASE_LANG)) {
  const placeholders = Object.keys(sharedEn).filter((k) => !/^framework\..+\.example$/.test(k) && (isPlaceholder(shared[lang][k]) || !(k in shared[lang])));
  if (placeholders.length) warn(`lang/${lang}/shared.json`, `${placeholders.length} strings missing or placeholder`);
}

// Long sessions: links must point at episodes that exist for the same learnt language; memory reads need a writer.
for (const target of TARGETS) {
  const packs = index.byTarget[target]?.packs ?? [];
  const exists = (p: string, e: string) => packs.some((pk) => pk.id === p && pk.chapters.some((c) => c.episodes.some((x) => x.id === e)));
  for (const pk of packs)
    for (const ep of pk.chapters.flatMap((c) => c.episodes))
      for (const l of ep.links ?? []) if (!exists(l.packId ?? pk.id, l.episodeId)) err(`packs/${pk.id} (${target})`, `episode ${ep.id} links to missing episode ${l.packId ?? pk.id}/${l.episodeId}`);
  for (const r of memRead[target] ?? []) if (!remembered[target]?.has(r.key)) err(r.where, `reads mem_${r.key}, but no episode in "${target}" has #remember: ${r.key}=...`);
}

index.packs = index.byTarget.en?.packs ?? [];
// Small kana for the Japanese outside the scenes, written by scripts/furigana.mjs. The unit test reports any text without them.
writeJson(path.join(OUT, 'ja', 'furigana.json'), JSON.parse(fs.readFileSync(path.join(SRC, 'targets', 'ja', 'furigana.json'), 'utf8')));

writeJson(path.join(OUT, 'index.json'), index);

// Focus packs (English only): grammar, finish the email, free talk.
const focus = buildFocus({ src: SRC, out: OUT, frameworks, supportLangs: languages.filter((l) => l !== BASE_LANG), err, warn });
// Exam practice: reading and listening sets for every learnt language.
const exam = buildExam({ src: SRC, out: OUT, err, warn });
// First steps (English and Japanese learners): short beginner chapters that lead into the episodes; kana and first kanji.
const primer = buildPrimer({ src: SRC, out: OUT, supportLangs: languages.filter((l) => l !== BASE_LANG), err, warn });
const kana = buildKana({ src: SRC, out: OUT, err });

// Role-plays: each episode's situation again, spoken, for every learnt language.
const roleplays = buildRolePlays({
  src: SRC,
  out: OUT,
  byTarget: index.byTarget,
  characters: (target, packId) =>
    target === 'en' ? (readJson<RawMeta>(path.join(SRC, 'packs', packId, 'pack.json')).characters ?? {}) : readJsonIf(path.join(SRC, 'packs', packId, 'targets', target, 'characters.json'), {}),
  err,
  warn,
});
// The free talk arena: places, partners and their topics (English learners first; the format takes any language).
const freetalk = buildFreeTalk({ src: SRC, out: OUT, languages, err, warn });
// Episodes on paper for the class booklets, in every learnt language (src/classlesson/paper.ts).
const paper = buildPaper({ src: SRC, out: OUT, err });

// Scene pictures (content/visuals/scenes.json): ready entries need both files and alt text in every interface language.
const visuals = checkVisuals({ root: ROOT, src: SRC, err, warn });

for (const w of warnings) console.warn(`  warn  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`  ERROR ${e}`);
  console.error(`\nContent build failed with ${errors.length} error(s).`);
  process.exit(1);
}
const summary = TARGETS.map((t) => {
  const packs = index.byTarget[t]?.packs ?? [];
  const eps = packs.reduce((n, p) => n + p.chapters.reduce((m, c) => m + c.episodes.length, 0), 0);
  return `${t}: ${eps} episode(s)`;
}).join(', ');
console.log(`Content built: ${summary}; ${vocabTotal} vocabulary card(s) in total; ${focus.packs} Focus pack(s) with ${focus.units} item(s) and ${focus.lessons} lesson(s); ${exam.sets} exam set(s) with ${exam.questions} question(s); ${primer.chapters} primer chapter(s) with ${primer.tasks} task(s); ${kana.sets} kana and kanji set(s); ${freetalk.places} free talk place(s) with ${freetalk.partners} partner(s) and ${freetalk.lines} idea(s); ${paper.episodes} episode script(s) on paper; ${roleplays.count} role-play(s); ${visuals.ready} of ${visuals.total} scene picture(s) ready; support languages: ${languages.join(', ')}.`);
