// Progress store (SPEC 12.2): everything is saved on the device in IndexedDB. One record per section, kept in
// memory and written through on change. A sync or export layer can wrap this later (Phase 3).

import { createStore, get, set, clear } from 'idb-keyval';
import { initialLevel, type LevelState } from '../level';
import type { EvalResult, SessionRecord } from '../evaluator';
import type { Note, NotepadMode } from '../notepad';
import type { Band, CefrLevel, CheckSkill, TargetLang } from '../content/types';
import type { CheckOutcome, CheckPurpose, LevelIndex, SavedCheck, Verdict } from '../levelcheck';
import type { IdeaStat } from '../levelcheck/diagnose';
import type { SrsState } from '../vocab/scheduler';
import { migrateIds, RENAMED_EPISODES } from '../content/renamed';

export type SupportLang = 'en' | 'ja' | 'ms';
export const SUPPORT_LANGS: SupportLang[] = ['en', 'ja', 'ms'];
export type UiLang = 'en' | 'ja' | 'ms';
export type Theme = 'lion' | 'teal' | 'neon' | 'flame';
/** Audio: everything on, or skip listening (no read-aloud), speaking (no say-it-aloud prompts), or both. */
export type AudioMode = 'on' | 'noSpeak' | 'noListen' | 'silent';
export type Level4 = 0 | 1 | 2 | 3;

export interface Settings {
  targetLang: TargetLang; // the language being learnt
  supportLang: SupportLang;
  supportBefore?: SupportLang; // the explanations' language, set aside while the learner studies that very language
  voiceURI?: string; // English voice (kept from v0.1)
  voices: Partial<Record<TargetLang, string>>; // chosen voice per learnt language
  rate: number;
  autoRead: boolean;
  audio: AudioMode;
  notepad: NotepadMode;
  startBand: Band;
  firstRunDone: boolean;
  uiLang: UiLang; // interface language (buttons, menus)
  theme: Theme;
  textSize: Level4; // see TEXT_SCALE in app/options.ts
  timer: Level4; // 0 = off; see TIMER_SECONDS
  assist: Level4; // 0 full help, 1 spoilers, 2 partial, 3 none
  lineText: 'show' | 'tap'; // 'tap' hides each line's text until tapped (listen first)
  contrast: 'normal' | 'high'; // high: black/white colours, solid borders, underlined links
  furigana: 'auto' | 'on' | 'off'; // Japanese readings over kanji; auto = at bands 1-2
  guidance?: 'full' | 'standard' | 'minimal'; // how much each step explains what to do (default full)
  nudge: boolean; // outline the next step and show a short tip after a long pause (src/nudge)
  guideSeen?: string[]; // step kinds whose explanation has opened once (Full instructions open each only once)
  guidanceAsked?: boolean; // the one-time "shorter instructions?" suggestion has been answered
  homeShort?: boolean; // Home starts short for somebody who has just come in (src/screens/Welcome.tsx) until they ask for everything
  tutorialSkipped?: boolean; // the student chose to skip the tutorial (it stays available from Home)
  focusView?: 'personal' | 'class'; // Focus packs: phone layout, or big text for a laptop or TV in class
  focusTimer?: { personal: number; class: number }; // free-talk speaking timer per view, in seconds (0 = off)
  focusRecord?: boolean; // Class view: "Record for this learner". Off (absent) by default: class runs save nothing.
  focusHideSupport?: boolean; // Class view: hide the support-language text (key H)
  aid?: 'full' | 'some' | 'none'; // help level for role-plays and free talk (src/aid): the last one picked
}

export interface SceneProgress {
  plays: number;
  lastPlayedAt: number;
  completedAt?: number;
}

export interface SaveSlot {
  target?: TargetLang; // absent in saves from before target languages (= 'en')
  packId: string;
  episodeId: string;
  sceneIndex: number;
  inkState: string; // ink state at the start of the scene
  session: SessionRecord;
  notes: Note[];
  up?: boolean; // played one level up (src/app/player.ts)
}

export interface VocabEntry {
  target?: TargetLang; // absent = 'en'
  word: string;
  packId: string;
  sentence?: string; // where the student met it
  addedAt: number;
  lastReviewed?: number;
  srs: SrsState;
}

/** A line the student starred to keep (the phrasebook). Key: phraseKey(target, text). */
export interface SavedPhrase {
  target: TargetLang;
  text: string;
  speaker?: string; // who said it; absent for the student's own lines
  mine: boolean; // the student's own (chosen) line
  packId: string;
  episodeId: string;
  sceneId: string;
  savedAt: number;
}

/** Something to try again in "Redo my mistakes": a missed recall question, a minigame with mistakes, a Focus item or
 *  email gap, or an exam question. Since 22 Dec 2026 a record is one concept (src/concepts): `concept` is what was
 *  missed and `missed` the ids of the questions missed on it, so Redo asks a different question of that concept.
 *  Records saved before then have neither; src/mistakes derives them from the record's ids. */
interface ConceptFields {
  concept?: string;
  missed?: string[];
  /** Spaced review (src/mistakes): how many spaced checks are scheduled or passed, and when the next one opens (ms). */
  step?: number;
  due?: number;
}
export type Mistake = (
  | { id: string; kind: 'recall'; target: TargetLang; packId: string; episodeId: string; sceneId: string; label: string; prompt: string; options: string[]; answer: number; at: number }
  | { id: string; kind: 'game'; target: TargetLang; packId: string; episodeId: string; gameId: string; at: number }
  | { id: string; kind: 'focus'; target: TargetLang; focusPack: string; unitId: string; at: number; lesson?: boolean } // lesson: focusPack is a lesson id; an email gap's unitId is "<email>/<gap>"
  | { id: string; kind: 'exam'; target: TargetLang; setId: string; questionId: string; at: number }
) & ConceptFields;

/** Focus packs (src/focus): how each grammar item, email and talk card went, and the learner's own email drafts.
 *  Key: "<focus pack>/<unit id>". Drafts never leave the device (only in a backup file the student makes). */
export interface FocusProgress {
  units: Record<string, { tries: number; right: number; last: number; lastRight: boolean }>;
  drafts: Record<string, string>;
  /** Lesson mode: where the learner is in each lesson, so a reload resumes at the start of the current part. */
  lessons?: Record<string, { stage: number; scores: Record<string, number>; recorded: string[]; at: number }>;
  /** The English primer (src/primer): each finished chapter's best practice score and when it was last finished. */
  primer?: Record<string, PrimerRecord>;
  /** Role-plays (src/roleplay): each finished one, by <language>:<pack>/<episode>. */
  roleplays?: Record<string, RolePlayRecord>;
  /** The free talk arena (src/freetalk): talks finished with each partner, by <language>:<place>/<partner>. */
  freetalk?: Record<string, FreeTalkRecord>;
}
export interface RolePlayRecord {
  aid: 'full' | 'some' | 'none'; // the least help it was finished with
  times: number;
  at: number;
}
export interface FreeTalkRecord {
  times: number;
  at: number;
}
export interface PrimerRecord {
  best: number; // practice tasks right first time, best run
  total: number;
  at: number;
}

/** Exam practice (src/exam): finished sessions, newest first (at most MAX_EXAM_RUNS), and when each set was last
 *  played, so a session takes sets the learner has not seen first. */
export interface ExamRun {
  at: number;
  kind: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 'mini' | 'listen' | 'mixed' | 'mock'; // always timed: the mixed test (src/exam/mixed.ts) and the full mock (src/exam/mock.ts)
  target?: TargetLang; // the learnt language; absent: English (runs saved before 23 Dec 2026)
  size?: number; // mixed test: 20 or 40 questions
  /** Mixed test: right and total for each concept asked (src/concepts). */
  byConcept?: Record<string, { right: number; total: number }>;
  mode: 'practice' | 'timed';
  right: number;
  total: number;
  seconds: number;
  byPart: Partial<Record<1 | 2 | 3 | 4 | 5 | 6 | 7, { right: number; total: number }>>;
}
export interface ExamProgress {
  runs: ExamRun[];
  seen: Record<string, number>;
  /** Question ids of the last mixed test, so the next one avoids them where it can. */
  lastMixed?: string[];
  /** Each learnt language's full mock (src/exam/mock.ts): the one under way, or the last one finished, for its results. */
  mocks?: Partial<Record<TargetLang, import('../exam/mock').MockState>>;
}
export const MAX_EXAM_RUNS = 30;

export const MAX_MISTAKES = 40;

/** One Level Check result (see src/levelcheck). Levels are CEFR indexes: -1 below A1, 0 = A1 ... 4 = C1. */
export interface LevelCheckRecord {
  id: string;
  at: number;
  target: TargetLang;
  skills: Partial<Record<CheckSkill, LevelIndex>>; // Quick checks leave reading out
  overall: LevelIndex;
  band: Band; // suggested starting band
  asked: number;
  correct: number;
  guessed?: number; // right answers the student said were guesses (absent in older records)
  length?: 'quick' | 'standard' | 'thorough';
  start?: number; // the level the climb started at (from the warm-up)
  ids?: string[]; // the questions asked, so the next check starts with others (absent in older records)
  // From 30 Dec 2026 (src/levelcheck/diagnose.ts); absent in older records.
  purpose?: CheckPurpose; // absent = place
  aim?: LevelIndex; // checkpoint: the level checked
  verdict?: Verdict; // checkpoint only
  parts?: Partial<Record<CheckSkill, { right: number; total: number }>>;
  possible?: CheckOutcome['possible']; // the levels each skill could still be
  ideas?: Record<string, IdeaStat>; // what was asked and missed, by idea
  heard?: boolean; // false: listening was left out (no voice, or switched off)
  marks?: TaskMarks[]; // speaking and writing, marked by a person
}

/** One speaking or writing task, marked against the four statements for its level (2 yes, 1 partly, 0 not yet). */
export interface TaskMarks {
  skill: 'speaking' | 'writing';
  level: CefrLevel;
  task: number; // 1 or 2 (lc.task.<skill>.<level>.<n>)
  marks: number[];
  by: 'teacher' | 'self';
  at: number;
  text?: string; // writing only
}

export interface Profile {
  settings: Settings;
  level: LevelState; // derived: the level for settings.targetLang (stored in `levels`)
  levels: Partial<Record<TargetLang, LevelState>>;
  scenes: Record<string, SceneProgress>; // key: pack/episode/scene
  save: SaveSlot | null;
  history: EvalResult[];
  vocab: Record<string, VocabEntry>;
  vocabStats: Record<string, { right: number; total: number }>; // per quiz mode, for Mixed weighting
  levelChecks: LevelCheckRecord[];
  checkRun?: SavedCheck | null; // a Level Check left half done, to carry on with
  memory: Partial<Record<TargetLang, Record<string, string>>>; // #remember facts from finished conversations
  phrases: Record<string, SavedPhrase>;
  mistakes: Mistake[];
  focus: FocusProgress;
  exam: ExamProgress;
}

/** Settings after choosing another language to learn. Explanations in the language being learnt add nothing, so they move to the
 *  interface language (or English) meanwhile, and come back when the learner moves on to another language. */
export function learn(s: Settings, to: TargetLang): Settings {
  const next: Settings = { ...s, targetLang: to };
  if (s.supportBefore && s.supportBefore !== to) {
    next.supportLang = s.supportBefore;
    next.supportBefore = undefined;
  } else if (s.supportLang === to) {
    next.supportLang = s.uiLang !== to ? s.uiLang : 'en';
    if (next.supportLang !== to) next.supportBefore = to;
  }
  return next;
}

/** The interface language, with the explanations in it too (never in the language being learnt, see `learn`). */
export function chooseUi(s: Settings, to: UiLang): Settings {
  return learn({ ...s, uiLang: to, supportLang: to, supportBefore: undefined }, s.targetLang);
}

/** What a new device starts in: its own language when the app speaks it, English otherwise. */
export function deviceUi(langs: readonly string[] = typeof navigator === 'undefined' ? [] : (navigator.languages ?? [])): UiLang {
  return langs.map((x) => x.slice(0, 2).toLowerCase()).find((x): x is UiLang => x === 'en' || x === 'ja' || x === 'ms') ?? 'en';
}

export const defaultSettings: Settings = {
  targetLang: 'en',
  voices: {},
  supportLang: 'ja',
  rate: 1,
  autoRead: true,
  audio: 'on',
  notepad: 'assist',
  startBand: 2,
  firstRunDone: false,
  uiLang: 'en',
  theme: 'lion',
  textSize: 0,
  timer: 0,
  assist: 0,
  lineText: 'show',
  contrast: 'normal',
  furigana: 'auto',
  nudge: true,
};

const fresh = (): Profile => ({
  settings: deviceUi() === 'en' ? { ...defaultSettings } : chooseUi(defaultSettings, deviceUi()),
  level: initialLevel(defaultSettings.startBand),
  levels: {},
  scenes: {},
  save: null,
  history: [],
  vocab: {},
  vocabStats: {},
  levelChecks: [],
  memory: {},
  phrases: {},
  mistakes: [],
  focus: { units: {}, drafts: {} },
  exam: { runs: [], seen: {} },
});

const SECTIONS = ['settings', 'levels', 'scenes', 'save', 'history', 'vocab', 'vocabStats', 'levelChecks', 'checkRun', 'memory', 'phrases', 'mistakes', 'focus', 'exam'] as const;
type Section = (typeof SECTIONS)[number] | 'level';

const db = typeof indexedDB !== 'undefined' ? createStore('hanashishou', 'profile') : null;
let profile: Profile = fresh();
const listeners = new Set<() => void>();

/** Progress and deck keys are prefixed by the learnt language, except English (keeps v0.1 saves valid). */
const prefix = (target: TargetLang) => (target === 'en' ? '' : `${target}:`);
export const currentTarget = (): TargetLang => profile.settings.targetLang ?? 'en';
export const sceneKey = (packId: string, episodeId: string, sceneId: string, target: TargetLang = currentTarget()) =>
  `${prefix(target)}${packId}/${episodeId}/${sceneId}`;
export const deckKey = (word: string, target: TargetLang = currentTarget()) => `${prefix(target)}${word}`;
export const phraseKey = (target: TargetLang, text: string) => `${target}:${text}`;
export const entryTarget = (e: { target?: TargetLang }): TargetLang => e.target ?? 'en';

/** The level for the language being learnt. */
function withDerived(p: Profile): Profile {
  const t = p.settings.targetLang ?? 'en';
  return { ...p, level: p.levels[t] ?? initialLevel(p.settings.startBand) };
}

export async function loadProfile(): Promise<Profile> {
  if (!db) return profile;
  const base = fresh();
  const loaded = await Promise.all(SECTIONS.map((s) => get(s, db)));
  SECTIONS.forEach((s, i) => {
    if (loaded[i] !== undefined) (base as unknown as Record<Section, unknown>)[s] = loaded[i];
  });
  base.settings = { ...defaultSettings, ...base.settings };
  // v0.1 stored a single English level under 'level'.
  const legacy = await get('level', db);
  if (legacy && !base.levels.en) {
    base.levels = { ...base.levels, en: legacy as LevelState };
    await set('levels', base.levels, db);
  }
  await renameOldIds(base);
  profile = withDerived(base);
  emit();
  return profile;
}

/** Episodes and games renamed on 22 Dec 2026 (src/content/renamed.ts): saved progress moves to the new IDs. A saved
 *  scene in a renamed episode is dropped, since its ink state uses the old variable names; the scene starts again. */
export function renameOldIdsIn(p: Profile): (typeof SECTIONS)[number][] {
  const changed: (typeof SECTIONS)[number][] = [];
  const scenes = migrateIds(p.scenes, true);
  if (scenes !== p.scenes) { p.scenes = scenes; changed.push('scenes'); }
  for (const s of ['history', 'phrases', 'mistakes'] as const) {
    const next = migrateIds(p[s]);
    if (next !== p[s]) { (p as unknown as Record<string, unknown>)[s] = next; changed.push(s); }
  }
  if (p.save && RENAMED_EPISODES[p.save.episodeId]) { p.save = null; changed.push('save'); }
  return changed;
}

async function renameOldIds(p: Profile): Promise<void> {
  const changed = renameOldIdsIn(p);
  if (db && changed.length) await Promise.all(changed.map((s) => set(s, (p as unknown as Record<string, unknown>)[s], db)));
}

export const getProfile = () => profile;

export function update<K extends Section>(section: K, fn: (cur: Profile[K]) => Profile[K]): Profile[K] {
  const next = fn(profile[section]);
  if (section === 'level') {
    const levels = { ...profile.levels, [currentTarget()]: next as LevelState };
    profile = withDerived({ ...profile, levels });
    if (db) void set('levels', levels, db);
  } else {
    profile = withDerived({ ...profile, [section]: next });
    if (db) void set(section, next, db);
  }
  emit();
  return next;
}

// ---------- backup: export / import (a JSON file; nothing leaves the device unless the student shares it) ----------

export const BACKUP_FORMAT = 1;

export interface Backup {
  app: 'hanashishou';
  format: number;
  exportedAt: string;
  version: string;
  data: Omit<Profile, 'level'>;
  /** Whose progress this is, so it finds the right student again (src/store/students.ts). Absent in files from before 30 Dec 2026. */
  student?: { name: string; ids: string[] };
}

export function parseBackup(text: string): Backup {
  let b: Backup;
  try {
    b = JSON.parse(text) as Backup;
  } catch {
    throw new Error('not-json');
  }
  if (b?.app !== 'hanashishou' || typeof b.data !== 'object' || !b.data?.settings) throw new Error('not-backup');
  if (b.format > BACKUP_FORMAT) throw new Error('too-new');
  const w = b.student;
  const { student: _as, ...rest } = b;
  void _as;
  return w && typeof w === 'object' ? { ...rest, student: { name: typeof w.name === 'string' ? w.name.trim().slice(0, 40) : '', ids: Array.isArray(w.ids) ? w.ids.filter((x) => typeof x === 'string').slice(0, 20) : [] } } : rest;
}

/** Everything kept of the learner in use (what a backup holds). */
export type ProfileData = Omit<Profile, 'level'>;
export function profileData(): ProfileData {
  const { level: _derived, ...data } = profile;
  void _derived;
  return data;
}
/** A learner who has done nothing yet. */
export function freshData(): ProfileData {
  const { level: _derived, ...data } = fresh();
  void _derived;
  return data;
}

/** Put another learner in the place of the one in use. */
export async function replaceProfile(data: ProfileData): Promise<void> {
  const merged = whole(data);
  if (db) {
    await clear(db);
    await Promise.all(SECTIONS.map((s) => set(s, (merged as unknown as Record<string, unknown>)[s], db)));
  }
  profile = withDerived(merged);
  emit();
}

/** A learner from a file, whichever version wrote it: every section there, and the ids of today. */
export function wholeData(data: ProfileData): ProfileData {
  const { level: _derived, ...out } = whole(JSON.parse(JSON.stringify(data)) as ProfileData);
  void _derived;
  return out;
}
function whole(data: ProfileData): Profile {
  const base = fresh();
  const merged: Profile = { ...base, ...data, settings: { ...defaultSettings, ...data.settings } } as Profile;
  if (!merged.levels) merged.levels = {};
  if (!merged.levelChecks) merged.levelChecks = [];
  if (!merged.memory) merged.memory = {};
  if (!merged.phrases) merged.phrases = {};
  if (!merged.mistakes) merged.mistakes = [];
  if (!merged.focus) merged.focus = { units: {}, drafts: {} };
  if (!merged.exam) merged.exam = { runs: [], seen: {} };
  renameOldIdsIn(merged);
  return merged;
}

export async function resetProgress(): Promise<void> {
  const keepVoice = profile.settings.voiceURI;
  if (db) await clear(db);
  profile = withDerived(fresh());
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

/** May the app speak lines aloud? (No on a quiet train.) */
export const canListen = () => !['noListen', 'silent'].includes(getProfile().settings.audio ?? 'on');
/** Will the student say lines aloud? If not, say-it-aloud prompts are skipped. */
export const canSpeakAloud = () => !['noSpeak', 'silent'].includes(getProfile().settings.audio ?? 'on');
