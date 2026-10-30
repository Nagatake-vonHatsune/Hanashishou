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
//
// The linter fails the build on broken references so writers find mistakes before players do.
// Missing or placeholder support-language strings are reported as warnings only.

import { Compiler } from 'inkjs/full';
import fs from 'node:fs';
import path from 'node:path';
import { KNOWN_TAGS, TONES, parseGame, parseNote, parseTag, type Tag } from '../src/engine/tags';
import { isPlaceholder } from '../src/i18n/placeholder';
import type {
  Band, ContentIndex, EpisodeMeta, FrameworkMeta, Ladder, MinigameData, PackData, PackMeta, SceneMeta, Strings, VocabCard,
} from '../src/content/types';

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

// ---------- packs ----------

const index: ContentIndex = { builtAt: new Date().toISOString(), languages, packs: [], frameworks };
fs.rmSync(OUT, { recursive: true, force: true });

for (const packId of listDirs(path.join(SRC, 'packs'))) {
  const dir = path.join(SRC, 'packs', packId);
  const where = `packs/${packId}`;
  const meta = readJson<Omit<PackMeta, 'chapters'> & { chapters: { id: string; episodes: (Omit<EpisodeMeta, 'scenes' | 'bands'> & { scenes: { id: string; minutes: number }[] })[] }[] }>(
    path.join(dir, 'pack.json'),
  );
  if (meta.id !== packId) err(where, `pack.json id "${meta.id}" does not match folder name`);
  const ladders = readJsonIf<Record<string, Ladder>>(path.join(dir, 'ladders.json'), {});
  const minigames = readJsonIf<Record<string, MinigameData>>(path.join(dir, 'minigames.json'), {});
  const vocab = readJsonIf<Record<string, VocabCard>>(path.join(dir, 'vocab.json'), {});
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
      for (const f of step?.features ?? []) if (!sharedEn[`feature.${f}`]) err(`${where}/ladders.json`, `"${key}" band ${b}: unknown feature "${f}"`);
    }
  }
  for (const [id, g] of Object.entries(minigames)) {
    if (g.type === 'sentence_builder' && !(g as { target?: string }).target) err(`${where}/minigames.json`, `"${id}" has no target`);
    if (g.type === 'phrase_fit' && !Array.isArray((g as { chunks?: unknown }).chunks)) err(`${where}/minigames.json`, `"${id}" has no chunks`);
  }
  for (const word of Object.keys(vocab)) needEn(`vocab.${word}.meaning`, `${where}/vocab.json`);

  const packData: PackData = { id: packId, stories: {}, ladders, minigames, vocab };
  const packMeta: PackMeta = { ...meta, chapters: [] };

  for (const chapter of meta.chapters) {
    needEn(`chapter.${chapter.id}.title`, where);
    const episodes: EpisodeMeta[] = [];
    for (const ep of chapter.episodes) {
      const epWhere = `${where}/${ep.story}`;
      needEn(`episode.${ep.id}.title`, epWhere);
      needEn(`episode.${ep.id}.blurb`, epWhere);
      packData.stories[ep.story] = {};
      let scanned: TaggedLine[] = [];
      let knots = new Set<string>();
      for (const lang of languages) {
        const file = path.join(dir, 'story', lang, `${ep.story}.ink`);
        if (!fs.existsSync(file)) {
          if (lang === BASE_LANG) err(epWhere, `missing story/${lang}/${ep.story}.ink`);
          continue;
        }
        const src = fs.readFileSync(file, 'utf8');
        const compiler = new Compiler(src);
        try {
          const story = compiler.Compile();
          packData.stories[ep.story][lang] = JSON.parse(story.ToJson() ?? '{}');
        } catch (e) {
          err(`${epWhere} (${lang})`, `ink compile failed: ${(e as Error).message}`);
        }
        for (const e of compiler.errors) err(`${epWhere} (${lang})`, e);
        for (const w of compiler.warnings) warn(`${epWhere} (${lang})`, w);
        if (lang === BASE_LANG) ({ lines: scanned, knots } = scanInk(src));
      }

      // Lint tags and derive scene metadata from the base-language source.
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
              needEn(`explain.${tag.value}`, lw);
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
              if (!sharedEn[`pattern.${tag.value}`]) err(lw, `unknown pattern type "${tag.value}"`);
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
          }
        }
      }
      for (const s of ep.scenes) {
        const lines = scanned.filter((l) => l.knot === s.id);
        if (!knots.has(s.id)) err(epWhere, `scene "${s.id}" has no matching knot`);
        needEn(`scene.${s.id}.title`, epWhere);
        const tagsIn = (key: string) => lines.flatMap((l) => l.tags.filter((t) => t.key === key).map((t) => t.value));
        const ladderKeys = [...new Set(tagsIn('ladder'))];
        const features = [...new Set(ladderKeys.flatMap((k) => Object.values(ladders[k] ?? {}).flatMap((st) => st.features)))];
        scenes.push({
          id: s.id,
          minutes: s.minutes,
          pattern: tagsIn('pattern')[0],
          framework: tagsIn('framework')[0],
          ladders: ladderKeys,
          features: features.filter((f) => f !== 'basic_statement'),
          games: tagsIn('game').map((g) => parseGame(g)?.id ?? g),
        });
      }
      for (const knot of knots) {
        if (!sceneIds.has(knot)) warn(epWhere, `knot "${knot}" is not listed as a scene in pack.json`);
      }
      episodes.push({ ...ep, scenes, bands: [...bands].sort() });
    }
    packMeta.chapters.push({ id: chapter.id, episodes });
  }

  // Support languages: report gaps and placeholders (warnings; native review happens before release).
  for (const lang of languages.filter((l) => l !== BASE_LANG)) {
    const s = strings[lang];
    const missing = Object.keys(en).filter((k) => !(k in s));
    const placeholders = Object.keys(en).filter((k) => isPlaceholder(s[k]));
    if (missing.length) warn(`${where}/lang/${lang}.json`, `${missing.length} strings missing (run npm run lang:sync)`);
    if (placeholders.length) warn(`${where}/lang/${lang}.json`, `${placeholders.length} placeholder strings awaiting translation and native review`);
  }

  writeJson(path.join(OUT, 'packs', `${packId}.json`), packData);
  for (const lang of languages) writeJson(path.join(OUT, 'packs', `${packId}.${lang}.json`), strings[lang]);
  index.packs.push(packMeta);
}

for (const lang of languages.filter((l) => l !== BASE_LANG)) {
  const placeholders = Object.keys(sharedEn).filter((k) => isPlaceholder(shared[lang][k]) || !(k in shared[lang]));
  if (placeholders.length) warn(`lang/${lang}/shared.json`, `${placeholders.length} strings missing or placeholder`);
}
for (const lang of languages) writeJson(path.join(OUT, `shared.${lang}.json`), shared[lang]);

index.packs.sort((a, b) => a.order - b.order);
writeJson(path.join(OUT, 'index.json'), index);

for (const w of warnings) console.warn(`  warn  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`  ERROR ${e}`);
  console.error(`\nContent build failed with ${errors.length} error(s).`);
  process.exit(1);
}
const episodeCount = index.packs.reduce((n, p) => n + p.chapters.reduce((m, c) => m + c.episodes.length, 0), 0);
console.log(`Content built: ${index.packs.length} pack(s), ${episodeCount} episode(s), languages: ${languages.join(', ')}.`);
