// Localisation. UI strings are bundled (English UI in the MVP). Content strings (explainers, titles, ladder
// features, frameworks) are loaded per pack and per language. Adding a language is a content task.

import uiEn from '../../content/lang/en/ui.json';
import uiJa from '../../content/lang/ja/ui.json';
import uiMs from '../../content/lang/ms/ui.json';
import { loadPackStrings, loadSharedStrings } from '../content/loader';
import { isPlaceholder } from './placeholder';
import { currentTarget } from '../store';
import type { Strings } from '../content/types';

// Interface strings per language; anything missing falls back to English.
const uiByLang: Record<string, Strings> = { en: uiEn, ja: uiJa as Strings, ms: uiMs as Strings };
let uiLang = 'en';
let content: Record<string, Strings> = {};
let contentTarget = 'en'; // the learnt language the loaded content strings belong to

export function setUiLang(lang: string) {
  uiLang = uiByLang[lang] ? lang : 'en';
}

export const has = (key: string) => key in uiEn;

export function t(key: string, vars?: Record<string, string | number>): string {
  let s = uiByLang[uiLang][key] ?? (uiEn as Strings)[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  // {language} is the language being learnt, named in the interface language.
  if (s.includes('{language}')) s = s.replaceAll('{language}', t(`lang.name.${currentTarget()}`));
  return s;
}

/** An interface string that differs by learnt language: English learners' text is the base key, the others add ".ms" or
 *  ".ja" (falling back to the base key where a language has no text of its own). */
export function tTarget(key: string, vars?: Record<string, string | number>): string {
  const own = `${key}.${currentTarget()}`;
  return t(currentTarget() !== 'en' && own in uiEn ? own : key, vars);
}

/** An interface string in a given language (e.g. the language being learnt), falling back to English. */
export function tIn(lang: string, key: string, vars?: Record<string, string | number>): string {
  let s = uiByLang[lang]?.[key] ?? (uiEn as Strings)[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** Load shared and pack strings for the learnt language. Replaces any strings loaded for another target. */
export async function loadStrings(packIds: string[], langs: string[], target = 'en'): Promise<void> {
  if (target !== contentTarget) {
    content = {};
    contentTarget = target;
  }
  await Promise.all(
    langs.flatMap((lang) => [
      loadSharedStrings(lang, target).then((s) => mergeInto(lang, s, '')),
      ...packIds.map((id) => loadPackStrings(id, lang, target).then((s) => mergeInto(lang, s, `${id}:`))),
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

/** Whether a content string exists in English (pack-local first, then shared). */
export function hasContent(key: string, packId?: string): boolean {
  const en = content.en ?? {};
  return !!((packId && en[`${packId}:${key}`]) || en[key]);
}

/** Replace {name} placeholders in a bilingual string. */
export function fill(b: Bilingual, vars: Record<string, string>): Bilingual {
  const sub = (s?: string) => s && Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), s);
  return { ...b, en: sub(b.en)!, support: sub(b.support) };
}

/** Which pack a content key belongs to (e.g. a vocabulary meaning), when the caller does not know it. */
export function packOfKey(key: string): string | undefined {
  const en = content.en ?? {};
  for (const k in en) if (k.endsWith(`:${key}`)) return k.slice(0, k.length - key.length - 1);
  return undefined;
}

/** A content label (level, tone, pattern, title, feature) in the interface language, falling back to English. */
export function cl(key: string, packId?: string): string {
  if (uiLang === 'en') return cs(key, packId);
  const s = content[uiLang] ?? {};
  return (packId && s[`${packId}:${key}`]) || s[key] || cs(key, packId);
}

/** A content label in a given language, falling back to English (a class record keeps its titles in all three). */
export function clIn(lang: string, key: string, packId?: string): string {
  const s = content[lang] ?? {};
  return (packId && s[`${packId}:${key}`]) || s[key] || cs(key, packId);
}

export interface Bilingual {
  en: string;
  lang: string; // support language code, for the lang attribute
  support?: string; // absent when the support language is English or the string is missing
  placeholder: boolean; // support text is a marked placeholder awaiting translation/review
}

export function bi(key: string, supportLang: string, packId?: string): Bilingual {
  const en = cs(key, packId);
  // No support line in English, or in the language being learnt (explanations of Japanese aren't repeated in Japanese).
  if (supportLang === 'en' || supportLang === contentTarget) return { en, lang: 'en', placeholder: false };
  const s = content[supportLang] ?? {};
  const support = (packId && s[`${packId}:${key}`]) || s[key];
  return { en, lang: supportLang, support: support || undefined, placeholder: isPlaceholder(support) };
}
