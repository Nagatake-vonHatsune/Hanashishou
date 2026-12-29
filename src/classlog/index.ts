// The class being taught, and the classes a student has had (Sam, 29 Dec 2026: «track what was done covered and taught, mistakes etc for each
// session / class as my class report record»). The same calls as Kata-Kata's src/core/classlog.ts. The teacher starts and ends a class; in
// between, every screen that teaches or asks something notes it here. With no class on, every call does nothing.
//
// What a class does to the student's own progress: a wrong answer in class view joins their «Redo my mistakes»; a right one, with the teacher's
// help, changes nothing (the Record switch of class view still records everything, as before). Phone-view screens used in a class count as
// they always do. The records are kept per student on this device and leave it only in a file or link the teacher makes.
import {
  addAnswer, addCovered, cleanRecords, closeActivity, closeRecord, isEmptyRecord, mergeRecords, newRecord, setResult, STALE_MS, startActivity, type ActivityStart, type Answer, type ClassRecord, type Covered, type Score,
} from '../classrecord/format';
import { currentTarget } from '../store';
import { activeStudent, kv, ME, sidOf } from '../store/students';

const OPEN = 'class:open';
const key = (id: string): string => `classes:${id}`;

interface OpenClass {
  slot: string;
  record: ClassRecord;
  /** When something last happened in it (ms). */
  lastAt: number;
}
let open: OpenClass | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
/** Told when a class starts or ends (the bar at the top). */
export const onClass = (fn: () => void): (() => void) => (listeners.add(fn), () => listeners.delete(fn));
const tell = (): void => listeners.forEach((l) => l());

export const classOn = (): boolean => open !== null;
/** The class in hand is with a student (not on the device's own profile). */
export const studentClass = (): boolean => open !== null && open.slot !== ME;
export const classNow = (): { slot: string; startedAt: string } | null => open && { slot: open.slot, startedAt: open.record.startedAt };

async function save(): Promise<void> {
  if (timer) clearTimeout(timer);
  timer = null;
  try {
    if (open) await kv.set(OPEN, JSON.parse(JSON.stringify(open)));
    else await kv.del(OPEN);
  } catch (e) {
    console.warn('The class could not be saved', e);
  }
}
function touch(now = Date.now()): void {
  if (!open) return;
  open.lastAt = now;
  if (!timer) timer = setTimeout(() => void save(), 400);
}

/** At the start of the app: a class cut off by a reload goes on; one nobody ended long ago is closed where it stopped. */
export async function loadClass(now = Date.now()): Promise<void> {
  try {
    open = (await kv.get<OpenClass>(OPEN)) ?? null;
  } catch {
    open = null;
  }
  if (open && now - open.lastAt > STALE_MS) await classEnd(open.lastAt);
  tell();
}

/** Start recording a class for the student in use. */
export function classStart(now = Date.now()): void {
  if (open) return;
  const slot = activeStudent().id;
  const o: OpenClass = { slot, record: newRecord({ app: 'hanashishou', lang: currentTarget(), sid: '' }, now), lastAt: now };
  open = o;
  void sidOf(slot).then((sid) => {
    o.record.sid = sid;
    void save();
  });
  touch(now);
  tell();
}
/** A class lesson or a quick class begins: with a student it is recorded; on the device's own profile it is not. */
export function classAutoStart(): void {
  if (!open && activeStudent().id !== ME) classStart();
}

/** End the class and keep its record. Null: nothing was done in it, so there is none. */
export async function classEnd(now = Date.now()): Promise<{ slot: string; record: ClassRecord } | null> {
  const o = open;
  if (!o) return null;
  open = null;
  closeRecord(o.record, now);
  if (!o.record.sid) o.record.sid = await sidOf(o.slot);
  const kept = !isEmptyRecord(o.record);
  if (kept) await addClasses(o.slot, [o.record]);
  await save();
  tell();
  return kept ? { slot: o.slot, record: o.record } : null;
}

export function classActivity(a: ActivityStart): void {
  if (!open) return;
  open.record.lang = currentTarget();
  startActivity(open.record, a);
  touch();
}
/** The activity in hand ends (its screen was left). With `ref`, only when that one is still the one in hand. */
export function classPause(ref?: string): void {
  if (!open) return;
  const last = open.record.activities[open.record.activities.length - 1];
  if (ref !== undefined && last?.ref !== ref) return;
  closeActivity(open.record);
  touch();
}
export function classAnswer(a: Answer): void {
  if (!open) return;
  addAnswer(open.record, a);
  touch();
}
export function classCover(c: Covered): void {
  if (!open) return;
  addCovered(open.record, c);
  touch();
}
export function classResult(r: Score): void {
  if (!open) return;
  setResult(open.record, r);
  touch();
}

// ---------- the classes a student has had ----------

/** A student's classes, newest first. */
export async function classesOf(id: string): Promise<ClassRecord[]> {
  try {
    return (await kv.get<ClassRecord[]>(key(id))) ?? [];
  } catch {
    return [];
  }
}
export async function addClasses(id: string, records: ClassRecord[]): Promise<void> {
  if (records.length) await kv.set(key(id), mergeRecords(await classesOf(id), records));
}
/** Records from a file: checked first. */
export const addFrom = (id: string, records: unknown): Promise<void> => addClasses(id, cleanRecords(records));
export async function saveClass(id: string, record: ClassRecord): Promise<void> {
  await kv.set(key(id), (await classesOf(id)).map((r) => (r.id === record.id ? record : r)));
}
export async function deleteClass(id: string, recordId: string): Promise<void> {
  await kv.set(key(id), (await classesOf(id)).filter((r) => r.id !== recordId));
}
export const dropClasses = (id: string): Promise<void> => kv.del(key(id));

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const now = (): void => {
    if (timer) void save();
  };
  window.addEventListener('pagehide', now);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && now());
}
/** For tests. */
export function resetClass(): void {
  open = null;
  if (timer) clearTimeout(timer);
  timer = null;
}
