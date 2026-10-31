// Content packs: fetched on demand from /content/ (precached by the service worker, so this works offline).
// Packs and their strings are per target language (the language being learnt): /content/<target>/...

import { currentTarget } from '../store';
import type { BuyTimePhrase, CheckBank, ContentIndex, PackData, Strings } from './types';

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
export const loadPack = (packId: string, target: string = currentTarget()) => fetchJson<PackData>(`${target}/packs/${packId}.json`);
export const loadPackStrings = (packId: string, lang: string, target: string = currentTarget()) =>
  fetchJson<Strings>(`${target}/packs/${packId}.${lang}.json`).catch(() => ({}) as Strings);
export const loadSharedStrings = (lang: string, target: string = currentTarget()) =>
  fetchJson<Strings>(`${target}/shared.${lang}.json`).catch(() => ({}) as Strings);
export const loadCheckBank = (target: string = currentTarget()) => fetchJson<CheckBank>(`${target}/levelcheck.json`);
export const loadBuyTime = (target: string = currentTarget()) => fetchJson<{ phrases: BuyTimePhrase[] }>(`${target}/buytime.json`).catch(() => ({ phrases: [] as BuyTimePhrase[] }));
