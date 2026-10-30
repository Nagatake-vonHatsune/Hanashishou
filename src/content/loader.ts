// Content packs: fetched on demand from /content/ (precached by the service worker, so this works offline).

import type { ContentIndex, PackData, Strings } from './types';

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

export const loadIndex = () => fetchJson<ContentIndex>('index.json');
export const loadPack = (packId: string) => fetchJson<PackData>(`packs/${packId}.json`);
export const loadPackStrings = (packId: string, lang: string) =>
  fetchJson<Strings>(`packs/${packId}.${lang}.json`).catch(() => ({}) as Strings);
export const loadSharedStrings = (lang: string) => fetchJson<Strings>(`shared.${lang}.json`).catch(() => ({}) as Strings);
