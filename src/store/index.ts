// Progress store (SPEC 12.2): everything is saved on the device in IndexedDB. One record per section, kept in
// memory and written through on change. A sync or export layer can wrap this later (Phase 3).

import { createStore, get, set, clear } from 'idb-keyval';
import { initialLevel, type LevelState } from '../level';
import type { EvalResult, SessionRecord } from '../evaluator';
import type { Note, NotepadMode } from '../notepad';
import type { Band } from '../content/types';
import type { SrsState } from '../vocab/scheduler';

export type SupportLang = 'en' | 'ja' | 'ms';
export const SUPPORT_LANGS: SupportLang[] = ['en', 'ja', 'ms'];

export interface Settings {
  supportLang: SupportLang;
  voiceURI?: string;
  rate: number;
  autoRead: boolean;
  notepad: NotepadMode;
  startBand: Band;
  firstRunDone: boolean;
}

export interface SceneProgress {
  plays: number;
  lastPlayedAt: number;
  completedAt?: number;
}

export interface SaveSlot {
  packId: string;
  episodeId: string;
  sceneIndex: number;
  inkState: string; // ink state at the start of the scene
  session: SessionRecord;
  notes: Note[];
}

export interface VocabEntry {
  word: string;
  packId: string;
  sentence?: string; // where the student met it
  addedAt: number;
  lastReviewed?: number;
  srs: SrsState;
}

export interface Profile {
  settings: Settings;
  level: LevelState;
  scenes: Record<string, SceneProgress>; // key: pack/episode/scene
  save: SaveSlot | null;
  history: EvalResult[];
  vocab: Record<string, VocabEntry>;
  vocabStats: Record<string, { right: number; total: number }>; // per quiz mode, for Mixed weighting
}

export const defaultSettings: Settings = {
  supportLang: 'ja',
  rate: 1,
  autoRead: true,
  notepad: 'assist',
  startBand: 2,
  firstRunDone: false,
};

const fresh = (): Profile => ({
  settings: { ...defaultSettings },
  level: initialLevel(defaultSettings.startBand),
  scenes: {},
  save: null,
  history: [],
  vocab: {},
  vocabStats: {},
});

const SECTIONS = ['settings', 'level', 'scenes', 'save', 'history', 'vocab', 'vocabStats'] as const;
type Section = (typeof SECTIONS)[number];

const db = typeof indexedDB !== 'undefined' ? createStore('hanashishou', 'profile') : null;
let profile: Profile = fresh();
const listeners = new Set<() => void>();

export const sceneKey = (packId: string, episodeId: string, sceneId: string) => `${packId}/${episodeId}/${sceneId}`;

export async function loadProfile(): Promise<Profile> {
  if (!db) return profile;
  const base = fresh();
  const loaded = await Promise.all(SECTIONS.map((s) => get(s, db)));
  SECTIONS.forEach((s, i) => {
    if (loaded[i] !== undefined) (base as unknown as Record<Section, unknown>)[s] = loaded[i];
  });
  base.settings = { ...defaultSettings, ...base.settings };
  profile = base;
  emit();
  return profile;
}

export const getProfile = () => profile;

export function update<K extends Section>(section: K, fn: (cur: Profile[K]) => Profile[K]): Profile[K] {
  const next = fn(profile[section]);
  profile = { ...profile, [section]: next };
  if (db) void set(section, next, db);
  emit();
  return next;
}

export async function resetProgress(): Promise<void> {
  const keepVoice = profile.settings.voiceURI;
  if (db) await clear(db);
  profile = fresh();
  profile.settings.voiceURI = keepVoice;
  if (db) await set('settings', profile.settings, db);
  emit();
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  for (const fn of listeners) fn();
}
