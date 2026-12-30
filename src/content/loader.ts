// Content packs: fetched on demand from /content/ (precached by the service worker, so this works offline).
// Packs and their strings are per target language (the language being learnt): /content/<target>/...

import { addSceneReadings } from '../app/readings';
import { currentTarget } from '../store';
import type { BuyTimePhrase, CheckBank, ContentIndex, Furigana, PackData, Strings } from './types';

const base = import.meta.env.BASE_URL + 'content/';
const cache = new Map<string, Promise<unknown>>();

function fetchJson<T>(path: string): Promise<T> {
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(base + path).then((r) => {
        if (!r.ok) throw new Error(`Could not load ${path} (${r.status})`);
        return r.json();
      }),
    );
  }
  return cache.get(path) as Promise<T>;
}

/** The content index, with `packs` set to the packs available for the language being learnt. */
export const loadIndex = (target: string = currentTarget()) =>
  fetchJson<ContentIndex>('index.json').then((i) => ({ ...i, packs: i.byTarget[target]?.packs ?? [] }));
export const loadPack = (packId: string, target: string = currentTarget()) =>
  fetchJson<PackData>(`${target}/packs/${packId}.json`).then((p) => {
    addSceneReadings(p.furigana);
    return p;
  });
export const loadPackStrings = (packId: string, lang: string, target: string = currentTarget()) =>
  fetchJson<Strings>(`${target}/packs/${packId}.${lang}.json`).catch(() => ({}) as Strings);
export const loadSharedStrings = (lang: string, target: string = currentTarget()) =>
  fetchJson<Strings>(`${target}/shared.${lang}.json`).catch(() => ({}) as Strings);
export const loadCheckBank = (target: string = currentTarget()) => fetchJson<CheckBank>(`${target}/levelcheck.json`);
export const loadBuyTime = (target: string = currentTarget()) => fetchJson<{ phrases: BuyTimePhrase[] }>(`${target}/buytime.json`).catch(() => ({ phrases: [] as BuyTimePhrase[] }));

/** Role-plays of a pack (src/roleplay): the scene's situation again, spoken. Empty when the pack has none. */
export const loadRolePlays = (packId: string, target: string = currentTarget()) =>
  fetchJson<import('../roleplay').RolePlayPack>(`${target}/roleplays/${encodeURIComponent(packId)}.json`).catch(() => ({}) as import('../roleplay').RolePlayPack);
/** Small kana for the Japanese shown outside the scenes (src/app/readings.tsx). Without them the kanji are simply plain. */
export const loadReadings = () => fetchJson<Furigana>('ja/furigana.json').catch(() => ({}) as Furigana);

// Focus packs: public/content/focus/index.json and focus/<pack>.json for English learners, focus/<lang>/... for the others.
/** Each learnt language has its own Focus: English at focus/, Malay and Japanese at focus/<lang>/. */
export const focusBase = (target: string = currentTarget()) => (target === 'en' ? 'focus' : `focus/${target}`);
export const loadFocusIndex = (target: string = currentTarget()) => fetchJson<import('../focus/types').FocusIndex>(`${focusBase(target)}/index.json`);
export const loadFocusLesson = (id: string, target: string = currentTarget()) => fetchJson<import('../focus/types').Lesson>(`${focusBase(target)}/lessons/${encodeURIComponent(id)}.json`);
export const loadTopicHome = (id: string, target: string = currentTarget()) => fetchJson<import('../focus/types').TopicHome>(`${focusBase(target)}/homes/${encodeURIComponent(id)}.json`);
export const loadFocusPack = <P extends import('../focus/types').FocusPack = import('../focus/types').FocusPack>(id: string, target: string = currentTarget()) =>
  fetchJson<P>(`${focusBase(target)}/${encodeURIComponent(id)}.json`);

/** Exam practice: every reading and listening set of a learnt language in one file, written by scripts/exam-content.ts. */
export const loadExamBank = (target: string = currentTarget()) =>
  fetchJson<import('../exam/types').ExamBank>(`exam/${target}/bank.json`).then((bank) => {
    addSceneReadings(bank.readings);
    return bank;
  });

/** First steps (English and Japanese learners): the chapter list and one chapter, written by scripts/primer-content.ts. */
export const loadPrimerIndex = (target: string = currentTarget()) => fetchJson<import('../primer/types').PrimerIndex>(`primer/${target}/index.json`);
export const loadPrimerChapter = (id: string, target: string = currentTarget()) =>
  fetchJson<import('../primer/types').PrimerChapterOut>(`primer/${target}/${encodeURIComponent(id)}.json`);
/** The kana and first-kanji sets (Japanese learners), written by scripts/kana-content.ts. */
export const loadKana = () => fetchJson<import('../kana/types').KanaBank>('kana/ja.json');
/** A pack's episodes on paper in a learnt language, for the class booklets (scripts/paper-content.ts). */
export const loadPaper = (packId: string, target: string = currentTarget()) => fetchJson<import('../classlesson/paper').PaperPack>(`paper/${target}/${encodeURIComponent(packId)}.json`);

/** The free talk arena: every place and partner for the language being learnt, written by scripts/freetalk-content.ts
 *  (an empty list for a language that has none yet). */
export const loadFreeTalk = (target: string = currentTarget()) => fetchJson<import('../freetalk/types').FreeTalkIndex>(`freetalk/${target}/index.json`);
