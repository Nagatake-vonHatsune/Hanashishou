// Adds every English key that a support language is missing, as a clearly marked placeholder.
// Usage: npm run lang:sync            (all support languages)
//        npm run lang:sync -- ms      (create or update one language, e.g. Malay later)

import fs from 'node:fs';
import path from 'node:path';
import { placeholderFor } from '../src/i18n/placeholder';

const ROOT = path.resolve(import.meta.dirname, '..', 'content');
// English example sentences (what students learn to say) are never translated.
export const untranslated = (key: string) => /^framework\..+\.example$/.test(key);
const requested = process.argv.slice(2);
const langs = requested.length ? requested : fs.readdirSync(path.join(ROOT, 'lang')).filter((l) => l !== 'en');

function sync(enFile: string, target: string, lang: string) {
  const en = JSON.parse(fs.readFileSync(enFile, 'utf8')) as Record<string, string>;
  const cur = fs.existsSync(target) ? (JSON.parse(fs.readFileSync(target, 'utf8')) as Record<string, string>) : {};
  const out: Record<string, string> = {};
  let added = 0;
  for (const key of Object.keys(en)) {
    if (untranslated(key)) continue;
    if (key in cur) out[key] = cur[key];
    else {
      out[key] = placeholderFor(lang);
      added++;
    }
  }
  for (const key of Object.keys(cur)) if (!(key in out) && !untranslated(key)) out[key] = cur[key];
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(out, null, 2) + '\n');
  if (added) console.log(`${path.relative(ROOT, target)}: added ${added} placeholder(s)`);
}

for (const lang of langs) {
  sync(path.join(ROOT, 'lang', 'en', 'shared.json'), path.join(ROOT, 'lang', lang, 'shared.json'), lang);
  for (const pack of fs.readdirSync(path.join(ROOT, 'packs'))) {
    const en = path.join(ROOT, 'packs', pack, 'lang', 'en.json');
    if (fs.existsSync(en)) sync(en, path.join(ROOT, 'packs', pack, 'lang', `${lang}.json`), lang);
  }
}
