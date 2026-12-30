// Student profiles (Sam, 29 Dec 2026: «create a device based profile so say I teach three students … I can switch profiles for each student»).
// The learner in use is the profile of src/store/index.ts, as always; the others are kept whole in a database of their own on this device,
// with the list of students. The device's own learner is «me», the default, so a device that never adds a student is as it was before.
// What belongs to the device stays when students change: how the app looks and sounds, and the class view.
import { createStore, del, get, set } from 'idb-keyval';
import { markOf, notCopied, withLoaded, type CopyMark, type StudentClasses } from '../classrecord/copied';
import { cleanRecords, newId, type ClassRecord } from '../classrecord/format';
import type { Band, TargetLang } from '../content/types';
import { BACKUP_FORMAT, freshData, getProfile, learn, loadProfile, profileData, replaceProfile, wholeData, type Backup, type ProfileData, type Settings } from './index';
import { mergeProfiles } from './merge';

export const ME = 'me';
export interface StudentMeta {
  id: string;
  name: string;
  createdAt: string;
  target: TargetLang;
  band: Band;
  /** The student's id in class records and in the link to Kata-Kata; never the name. Given when first needed. */
  sid?: string;
  /** Other ids this same student has had, on another device or from Kata-Kata: a progress file with any of them is theirs. */
  aka?: string[];
}
export interface StudentStore {
  active: string;
  list: StudentMeta[];
  /** Set while a switch is under way, so one cut short (the tab closed) is finished at the next start. */
  going?: string;
}

/** Settings of the device, not of a student. */
export const DEVICE_SETTINGS = [
  'uiLang', 'theme', 'textSize', 'contrast', 'voices', 'voiceURI', 'rate', 'audio', 'autoRead', 'nudge', 'focusView', 'focusTimer', 'focusHideSupport', 'guidance', 'guidanceAsked', 'guideSeen', 'furigana',
] as const satisfies ReadonlyArray<keyof Settings>;

const db = typeof indexedDB !== 'undefined' ? createStore('hanashishou-students', 'kv') : null;
const LIST = 'students';
const slotKey = (id: string): string => `profile:${id}`;
const memory = new Map<string, unknown>(); // where there is no storage (tests), for as long as the page is open
/** For src/classlog, which keeps its records beside the students. */
export const kv = {
  get: async <T>(key: string): Promise<T | undefined> => (db ? get<T>(key, db) : (memory.get(key) as T | undefined)),
  set: async (key: string, v: unknown): Promise<void> => (db ? set(key, v, db) : void memory.set(key, v)),
  del: async (key: string): Promise<void> => (db ? del(key, db) : void memory.delete(key)),
};

let store: StudentStore | null = null;
const listeners = new Set<() => void>();
export const onStudents = (fn: () => void): (() => void) => (listeners.add(fn), () => listeners.delete(fn));
const emit = (): void => listeners.forEach((l) => l());

const metaOf = (m: StudentMeta, p: { settings: Settings; levels: ProfileData['levels'] }): StudentMeta => ({
  ...m,
  target: p.settings.targetLang ?? 'en',
  band: p.levels[p.settings.targetLang ?? 'en']?.band ?? p.settings.startBand,
});
const me = (): StudentMeta => metaOf({ id: ME, name: '', createdAt: new Date().toISOString(), target: 'en', band: 2 }, getProfile());

/** At the start of the app, after loadProfile. */
export async function loadStudents(): Promise<StudentStore> {
  let s: StudentStore | undefined;
  try {
    s = await kv.get<StudentStore>(LIST);
  } catch {
    s = undefined;
  }
  store = s?.list?.length ? s : { active: ME, list: [me()] };
  if (store.going) await arrive(store.going);
  return refresh();
}
/** The entry of the student in use follows the live profile. */
export function refresh(): StudentStore {
  const s = students();
  s.list = s.list.map((x) => (x.id === s.active ? metaOf(x, getProfile()) : x));
  return s;
}
export function students(): StudentStore {
  return (store ??= { active: ME, list: [me()] });
}
export const activeStudent = (): StudentMeta => students().list.find((x) => x.id === students().active) ?? me();
export const nameOf = (id: string): string => students().list.find((x) => x.id === id)?.name ?? '';

async function persist(): Promise<void> {
  if (store) await kv.set(LIST, JSON.parse(JSON.stringify(store)));
}

/** The whole profile of a student, whoever is in use. */
export async function studentData(id: string): Promise<ProfileData | null> {
  if (id === students().active) return profileData();
  return (await kv.get<ProfileData>(slotKey(id))) ?? null;
}

async function saveActive(): Promise<void> {
  refresh();
  await kv.set(slotKey(students().active), JSON.parse(JSON.stringify(profileData())));
  await persist();
}

function deviceSettings(from: Settings, into: Settings): Settings {
  const out: Record<string, unknown> = { ...into };
  for (const k of DEVICE_SETTINGS) {
    if (from[k] === undefined) delete out[k];
    else out[k] = from[k];
  }
  return out as unknown as Settings;
}

/** Switch to another student: the one in use is saved first. */
export async function switchStudent(id: string): Promise<boolean> {
  const s = students();
  if (id === s.active || !s.list.some((x) => x.id === id)) return false;
  await saveActive();
  if (!(await kv.get(slotKey(id)))) return false;
  // Both are now whole under their own keys: from here on a switch cut short can only be carried through.
  s.going = id;
  await persist();
  await arrive(id);
  emit();
  channel?.postMessage('switched');
  return true;
}
async function arrive(id: string): Promise<void> {
  const s = store!;
  const next = await kv.get<ProfileData>(slotKey(id));
  if (next) {
    await replaceProfile({ ...next, settings: deviceSettings(getProfile().settings, { ...next.settings, firstRunDone: true }) });
    s.active = id;
  }
  delete s.going;
  await persist();
}

// Two tabs would each hold a student and save over the other's: when one switches, the others start again with the new one.
const channel = typeof BroadcastChannel !== 'undefined' && typeof document !== 'undefined' ? new BroadcastChannel('hanashishou-students') : null;
if (channel) channel.onmessage = () => location.reload();

/** A new student: a name, the language and the level they start at. Not switched to yet. */
export async function addStudent(name: string, target: TargetLang, band: Band): Promise<StudentMeta> {
  const cur = getProfile().settings;
  const data = freshData();
  // Explanations in the language being learnt say nothing: `learn` puts them in another one, as when a learner changes language.
  data.settings = learn({ ...data.settings, supportLang: cur.supportBefore ?? cur.supportLang, uiLang: cur.uiLang, startBand: band, firstRunDone: true, tutorialSkipped: true, targetLang: target === 'en' ? 'ms' : 'en' }, target);
  return putStudent(name, data);
}
/** A whole profile as a student (from a copy). `as`: the id it had. */
export async function putStudent(name: string, data: ProfileData, as?: { id: string; sid?: string; createdAt?: string }): Promise<StudentMeta> {
  const s = students();
  const id = as && !s.list.some((x) => x.id === as.id) ? as.id : newId('s');
  const m = metaOf({ id, name: name.trim(), createdAt: as?.createdAt ?? new Date().toISOString(), target: 'en', band: 2, ...(as?.sid ? { sid: as.sid } : {}) }, data);
  await kv.set(slotKey(id), JSON.parse(JSON.stringify(data)));
  s.list = [...s.list, m];
  await persist();
  emit();
  return m;
}
export async function renameStudent(id: string, name: string): Promise<void> {
  const s = students();
  if (!name.trim()) return;
  s.list = s.list.map((x) => (x.id === id ? { ...x, name: name.trim() } : x));
  await persist();
  emit();
}
/** Delete a student (never the device's own learner, never the one in use). */
export async function deleteStudent(id: string): Promise<boolean> {
  const s = students();
  if (id === ME || id === s.active) return false;
  s.list = s.list.filter((x) => x.id !== id);
  await persist();
  await kv.del(slotKey(id));
  emit();
  return true;
}

/** The student's id for class records, the same for as long as the student is on this device. */
export async function sidOf(id: string): Promise<string> {
  const m = students().list.find((x) => x.id === id);
  if (!m) return newId('p');
  if (!m.sid) {
    m.sid = newId('p');
    await persist();
  }
  return m.sid;
}
/** Tie a student to the id they have in Kata-Kata, so their next class from there finds them by itself. */
export async function setSid(id: string, sid: string): Promise<void> {
  for (const x of students().list) {
    if (x.id === id) {
      x.aka = idsOf(x).filter((k) => k !== sid);
      x.sid = sid;
    } else {
      if (x.sid === sid) delete x.sid;
      x.aka = x.aka?.filter((k) => k !== sid);
    }
  }
  await persist();
}
/** Every id a student goes by. */
const idsOf = (m: StudentMeta): string[] => [...new Set([m.sid, ...(m.aka ?? [])].filter((x): x is string => !!x))];
const shared = (a: string[], b: string[]): boolean => a.some((x) => b.includes(x));
/** Remember the ids a file came with, except one that is another student's here. */
function addIds(m: StudentMeta, ids: string[]): void {
  const taken = students().list.filter((x) => x.id !== m.id).flatMap(idsOf);
  const [sid, ...aka] = [...new Set([...idsOf(m), ...ids.filter((x) => !taken.includes(x))])];
  if (sid) m.sid = sid;
  if (aka.length) m.aka = aka;
}

// ---------- one student's progress in a file: out to their own device, and back ----------
//
// The file is the backup of src/store/index.ts with the student's name and ids beside it, so older files still load. It holds no class
// records: those, with the teacher's notes, stay with whoever taught the class.

export async function makeProgress(id: string, version: string): Promise<Backup> {
  const m = students().list.find((x) => x.id === id) ?? activeStudent();
  await sidOf(m.id);
  return {
    app: 'hanashishou', format: BACKUP_FORMAT, exportedAt: new Date().toISOString(), version,
    data: (await studentData(m.id)) ?? freshData(),
    student: { name: m.name, ids: idsOf(students().list.find((x) => x.id === m.id) ?? m) },
  };
}

const plain = (name: string): string => name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
/** Two names that are not the same person's as far as names can tell. An empty name says nothing. */
export const otherName = (a: string, b: string): boolean => !!plain(a) && !!plain(b) && plain(a) !== plain(b);
/** Whose file this is: by the ids in it, or by the name when exactly one student here has it. Null: the teacher says who. */
export function whoseProgress(b: Backup): StudentMeta | null {
  const { list } = students();
  const ids = b.student?.ids ?? [];
  const known = list.find((x) => !!x.sid && ids.includes(x.sid)) ?? list.find((x) => shared(idsOf(x), ids));
  if (known) return known;
  const name = plain(b.student?.name ?? '');
  const same = name ? list.filter((x) => plain(x.name) === name) : [];
  return same.length === 1 ? same[0] : null;
}

const UNDO = 'progress:before';
interface Before {
  at: string;
  meta: StudentMeta;
  data: ProfileData;
}
/** Put the data in the student's place, in use or not. The device keeps its own look and sound. */
async function putData(id: string, data: ProfileData): Promise<void> {
  const next = { ...data, settings: deviceSettings(getProfile().settings, { ...data.settings, firstRunDone: true }) };
  if (id === students().active) await replaceProfile(next);
  else await kv.set(slotKey(id), JSON.parse(JSON.stringify(next)));
  store!.list = students().list.map((x) => (x.id === id ? metaOf(x, next) : x));
}
/** `theirs` joined into `mine`. Someone who has done nothing here yet also takes the language and level the file has. */
const joined = (mine: ProfileData, theirs: ProfileData): ProfileData => mergeProfiles(untouched(mine) ? { ...mine, settings: theirs.settings } : mine, theirs);

/** Bring a progress file in for a student: joined with what is here, or in its place. What was here before is kept for `undoProgress`. */
export async function takeProgress(id: string, b: Backup, how: 'merge' | 'replace'): Promise<void> {
  const m = students().list.find((x) => x.id === id);
  if (!m) return;
  const mine = (await studentData(id)) ?? freshData();
  await kv.set(UNDO, JSON.parse(JSON.stringify({ at: new Date().toISOString(), meta: m, data: mine } satisfies Before)));
  const theirs = wholeData(b.data);
  await putData(id, how === 'merge' ? joined(wholeData(mine), theirs) : theirs);
  const now = students().list.find((x) => x.id === id)!;
  const who = b.student;
  // On a student's own device the learner becomes the one in the file, so what goes back finds the right student.
  const own = students().list.length === 1;
  if (own && who?.name && (how === 'replace' || !now.name)) now.name = who.name;
  if (own && how === 'replace' && who?.ids.length) {
    delete now.sid;
    delete now.aka;
  }
  if (who) addIds(now, who.ids);
  await persist();
  emit();
}
/** A file as a new student. */
export async function addProgress(b: Backup, name: string): Promise<StudentMeta> {
  const data = wholeData(b.data);
  const m = await putStudent(name, { ...data, settings: deviceSettings(getProfile().settings, { ...data.settings, firstRunDone: true }) });
  addIds(m, b.student?.ids ?? []);
  await persist();
  return m;
}
/** The student a file was last brought in for, while that can still be undone. */
export async function lastProgress(): Promise<{ at: string; id: string; name: string } | null> {
  const u = await kv.get<Before>(UNDO).catch(() => undefined);
  const x = u && students().list.find((s) => s.id === u.meta.id);
  return u && x ? { at: u.at, id: x.id, name: x.name } : null;
}
export async function undoProgress(): Promise<void> {
  const u = await kv.get<Before>(UNDO);
  if (u && students().list.some((x) => x.id === u.meta.id)) {
    await putData(u.meta.id, u.data);
    store!.list = students().list.map((x) => (x.id === u.meta.id ? metaOf(u.meta, u.data) : x));
    await persist();
  }
  await kv.del(UNDO);
  emit();
}

// ---------- a copy of every student in one file (a browser can clear its storage) ----------

export const COPY_KIND = 'hanashishou-students';
export interface StudentsCopy {
  kind: typeof COPY_KIND;
  v: 1;
  savedAt: string;
  students: Array<{ meta: StudentMeta; data: ProfileData; classes: unknown }>;
}
export async function makeCopy(classesOf: (id: string) => Promise<unknown>): Promise<StudentsCopy> {
  for (const m of refresh().list) await sidOf(m.id); // so the device's own learner is known again
  const out: StudentsCopy['students'] = [];
  for (const meta of students().list) {
    const data = await studentData(meta.id);
    if (data) out.push({ meta, data, classes: await classesOf(meta.id) });
  }
  return { kind: COPY_KIND, v: 1, savedAt: new Date().toISOString(), students: out };
}
export function readCopy(text: string): StudentsCopy | null {
  try {
    const x = JSON.parse(text) as StudentsCopy;
    if (!x || x.kind !== COPY_KIND || !Array.isArray(x.students)) return null;
    return { ...x, students: x.students.filter((s) => typeof s?.meta?.id === 'string' && typeof s.data?.settings === 'object') };
  } catch {
    return null;
  }
}
/** Put a copy in. A student who is not here is added; one who is gets what the copy has more of (nothing is lost on either side). The device's own
 *  learner is joined only when the copy is of the same learner, or when they have done nothing here yet: a copy made on a student's device has
 *  a «me» of its own. */
export async function loadCopy(c: StudentsCopy, addClasses: (id: string, classes: unknown) => Promise<void>): Promise<number> {
  let n = 0;
  const inFile: StudentClasses = [];
  for (const s of c.students) {
    const ids = idsOf(s.meta);
    const here = students().list.find((x) => (s.meta.id === ME ? x.id === ME : x.id === s.meta.id || shared(idsOf(x), ids)));
    let id = here?.id;
    if (!here) {
      const m = await putStudent(s.meta.name, wholeData(s.data), s.meta);
      addIds(m, ids);
      id = m.id;
      n++;
    } else {
      const mine = wholeData((await studentData(here.id)) ?? freshData());
      const same = here.id !== ME || shared(idsOf(here), ids) || untouched(mine);
      if (!same && ids.length && idsOf(here).length) continue; // somebody else's «me»
      if (same) {
        await putData(here.id, joined(mine, wholeData(s.data)));
        addIds(students().list.find((x) => x.id === here.id)!, ids);
        n++;
      }
    }
    await addClasses(id!, s.classes);
    inFile.push({ id: id!, classes: cleanRecords(s.classes) });
  }
  await kv.set(MARK, withLoaded(await copyMark(), inFile));
  refresh();
  await persist();
  emit();
  return n;
}
// ---------- the reminder after a class: which classes are in no saved copy yet (src/classrecord/copied.ts) ----------

const MARK = 'copied';
export const copyMark = async (): Promise<CopyMark | undefined> => kv.get<CopyMark>(MARK).catch(() => undefined);
/** The copy was saved (or shared): its classes are safe. */
export const noteCopied = (c: StudentsCopy): Promise<void> => kv.set(MARK, markOf(c.students.map((s) => ({ id: s.meta.id, classes: s.classes as ClassRecord[] })), c.savedAt));
/** How many classes no saved copy holds; none on a device without students. */
export async function classesNotCopied(classesOf: (id: string) => Promise<ClassRecord[]>): Promise<number> {
  const list = students().list;
  if (!list.some((x) => x.id !== ME)) return 0;
  return notCopied(await copyMark(), await Promise.all(list.map(async (x) => ({ id: x.id, classes: await classesOf(x.id) }))), 'hanashishou');
}

const untouched = (d: ProfileData): boolean => !d.history.length && !Object.keys(d.scenes).length && !Object.keys(d.vocab).length && !Object.keys(d.focus?.units ?? {}).length && !d.levelChecks.length && !d.mistakes.length;

/** For tests: forget the cached list, as a reload does. */
export async function reloadStudents(): Promise<StudentStore> {
  store = null;
  await loadProfile();
  return loadStudents();
}
