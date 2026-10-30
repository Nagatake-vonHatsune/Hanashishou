// Localisation. UI strings are bundled (English UI in the MVP). Content strings (explainers, titles, ladder
// features, frameworks) are loaded per pack and per language. Adding a language is a content task.

import uiEn from '../../content/lang/en/ui.json';
import { loadPackStrings, loadSharedStrings } from '../content/loader';
import { isPlaceholder } from './placeholder';
import type { Strings } from '../content/types';

const ui: Strings = uiEn;
const content: Record<string, Strings> = {};

export function t(key: string, vars?: Record<string, string | number>): string {
  let s = ui[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export async function loadStrings(packIds: string[], langs: string[]): Promise<void> {
  await Promise.all(
    langs.flatMap((lang) => [
      loadSharedStrings(lang).then((s) => mergeInto(lang, s, '')),
      ...packIds.map((id) => loadPackStrings(id, lang).then((s) => mergeInto(lang, s, `${id}:`))),
    ]),
  );
}

function mergeInto(lang: string, strings: Strings, prefix: string) {
  const target = (content[lang] ??= {});
  for (const [k, v] of Object.entries(strings)) target[prefix + k] = v;
}

/** English content string. Pack-local keys are looked up with the pack prefix first. */
export function cs(key: string, packId?: string): string {
  const en = content.en ?? {};
  return (packId && en[`${packId}:${key}`]) || en[key] || key;
}

export interface Bilingual {
  en: string;
  lang: string; // support language code, for the lang attribute
  support?: string; // absent when the support language is English or the string is missing
  placeholder: boolean; // support text is a marked placeholder awaiting translation/review
}

export function bi(key: string, supportLang: string, packId?: string): Bilingual {
  const en = cs(key, packId);
  if (supportLang === 'en') return { en, lang: 'en', placeholder: false };
  const s = content[supportLang] ?? {};
  const support = (packId && s[`${packId}:${key}`]) || s[key];
  return { en, lang: supportLang, support: support || undefined, placeholder: isPlaceholder(support) };
}
