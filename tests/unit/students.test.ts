// Student profiles, the class record and its reports (src/store/students.ts, src/classlog, src/classrecord). Names are invented.
import { beforeEach, describe, expect, it } from 'vitest';
import { classAnswer, classActivity, classAutoStart, classCover, classEnd, classesOf, classNow, classPause, classResult, classStart, loadClass, resetClass } from '../../src/classlog';
import { classFocus, classMixed, itemWords } from '../../src/classlog/items';
import { levelsFor, studentProgress } from '../../src/classlog/report';
import { fingerprint, markOf, notCopied, withLoaded } from '../../src/classrecord/copied';
import { newRecord, type ClassRecord } from '../../src/classrecord/format';
import { readBundle, bundle, packRecords, unpackRecords } from '../../src/classrecord/link';
import { classDoc, type Block } from '../../src/classrecord/report';
import type { MixedQuestion } from '../../src/exam/mixed';
import type { LessonItem, TaskItem } from '../../src/focus/types';
import { parseRoute } from '../../src/app/hooks';
import { freshData, getProfile, replaceProfile, update } from '../../src/store';
import {
  activeStudent, addStudent, classesNotCopied, deleteStudent, kv, loadCopy, loadStudents, makeCopy, ME, noteCopied, readCopy, reloadStudents, setSid, sidOf, studentData, students, switchStudent,
} from '../../src/store/students';
import { addFrom } from '../../src/classlog';

const MIN = 60_000;
const T0 = Date.parse('2026-12-28T02:00:00.000Z');
const choose = { id: 'q1', type: 'choose', prompt: 'I ___ home.', options: [{ text: 'went', correct: true }, { text: 'goed' }], rule: { en: 'go, went', ja: '行く', ms: 'pergi' } } as unknown as TaskItem & { id: string };

beforeEach(async () => {
  resetClass();
  await kv.del('students');
  await kv.del('class:open');
  await kv.del(`classes:${ME}`);
  await replaceProfile({ ...freshData(), settings: { ...freshData().settings, firstRunDone: true } });
  await loadStudents();
});

describe('student profiles', () => {
  it('a device with one learner is as it was: one entry, the learner themselves', () => {
    expect(students().list.map((x) => x.id)).toEqual([ME]);
    expect(activeStudent().id).toBe(ME);
  });
  it('a new student has the language and level given, and nothing of the owner', async () => {
    update('settings', (s) => ({ ...s, theme: 'neon', uiLang: 'ms' }) as typeof s);
    update('vocab', () => ({ keen: { word: 'keen' } }) as never);
    const a = await addStudent(' Student A ', 'ms', 3);
    expect(a).toMatchObject({ name: 'Student A', target: 'ms', band: 3 });
    expect(await switchStudent(a.id)).toBe(true);
    const p = getProfile();
    expect(p.settings.targetLang).toBe('ms');
    expect(p.settings.startBand).toBe(3);
    expect(p.settings.supportLang).not.toBe('ms'); // explanations are not in the language being learnt
    expect(p.settings.uiLang).toBe('ms'); // how the device looks stays with the device
    expect(p.settings.theme).toBe('neon');
    expect(p.vocab).toEqual({});
    await switchStudent(ME);
    expect(Object.keys(getProfile().vocab)).toEqual(['keen']);
    expect(getProfile().settings.targetLang ?? 'en').toBe('en');
  });
  it('a switch cut short is finished at the next start', async () => {
    const a = await addStudent('A', 'ja', 1);
    const list = await kv.get<Record<string, unknown>>('students');
    await kv.set('students', { ...list, going: a.id });
    const s = await loadStudents();
    expect(s.active).toBe(a.id);
    expect(s.going).toBeUndefined();
    expect(getProfile().settings.targetLang).toBe('ja');
  });
  it('a student is deleted, but not the owner nor the one in use', async () => {
    const a = await addStudent('A', 'en', 2);
    expect(await deleteStudent(ME)).toBe(false);
    await switchStudent(a.id);
    expect(await deleteStudent(a.id)).toBe(false);
    await switchStudent(ME);
    expect(await deleteStudent(a.id)).toBe(true);
    expect(await studentData(a.id)).toBeNull();
  });
  it('one Kata-Kata id belongs to one student', async () => {
    const a = await addStudent('A', 'en', 2);
    const b = await addStudent('B', 'ms', 2);
    await setSid(a.id, 'p-1');
    await setSid(b.id, 'p-1');
    expect(await sidOf(b.id)).toBe('p-1');
    expect(await sidOf(a.id)).not.toBe('p-1');
  });
  it('a copy brings back a deleted student with their classes', async () => {
    const a = await addStudent('A', 'en', 2);
    await switchStudent(a.id);
    classStart(T0);
    classActivity({ kind: 'patterns', ref: 'focus:x', title: { en: 'X' } });
    classFocus({ pack: 'x', item: choose, score: 0, said: 'goed' });
    await classEnd(T0 + 5 * MIN);
    await switchStudent(ME);
    const text = JSON.stringify(await makeCopy(classesOf));
    await deleteStudent(a.id);
    await kv.del(`classes:${a.id}`);
    expect(readCopy('{"kind":"other"}')).toBeNull();
    await loadCopy(readCopy(text)!, addFrom);
    expect(students().list.map((x) => x.name)).toContain('A');
    expect(await classesOf(a.id)).toHaveLength(1);
  });
});

describe('the class record', () => {
  it('with no class on, nothing is kept', async () => {
    classActivity({ kind: 'patterns', ref: 'x', title: { en: 'X' } });
    classAnswer({ id: 'a', ok: false, text: 'a' });
    expect(classNow()).toBeNull();
    classAutoStart(); // the device's own profile: a class lesson is not a class record
    expect(classNow()).toBeNull();
    expect(await classEnd()).toBeNull();
  });
  it('answers, what was covered, and a mistake put right', async () => {
    const a = await addStudent('A', 'en', 2);
    await switchStudent(a.id);
    classAutoStart();
    expect(classNow()?.slot).toBe(a.id);
    classActivity({ kind: 'patterns', ref: 'focus:past', title: { en: 'Past' } });
    classFocus({ pack: 'past', item: choose, score: 0, said: 'goed', record: false, concept: 'tense' });
    classFocus({ pack: 'past', item: { ...choose, id: 'q2' }, score: 0, said: null }); // shown by the teacher without an answer
    classFocus({ pack: 'past', item: choose, score: 1, said: 'went', record: false, concept: 'tense' });
    classCover({ id: 'w', type: 'word', text: 'keen' });
    classPause('focus:past');
    const done = await classEnd(Date.now() + 10 * MIN);
    const act = done!.record.activities[0];
    expect([act.right, act.asked]).toEqual([1, 2]);
    expect(act.mistakes).toMatchObject([{ id: 'focus:past/q1', text: 'I went home.', answers: ['goed'], right: 'went', fixed: true }]);
    expect(act.covered.map((c) => c.id)).toEqual(expect.arrayContaining(['focus:past/q2', 'w']));
    // The wrong one in class view joins the student's own Redo my mistakes; the right one changes nothing there.
    expect(getProfile().mistakes).toMatchObject([{ focusPack: 'past', unitId: 'q1' }]);
    expect(JSON.stringify(done)).not.toContain('"A"');
  });
  it('on the device’s own profile, class view adds nothing to the mistakes', () => {
    classStart();
    classActivity({ kind: 'patterns', ref: 'x', title: { en: 'X' } });
    classFocus({ pack: 'past', item: choose, score: 0, said: 'goed', record: false, concept: 'tense' });
    expect(getProfile().mistakes ?? []).toEqual([]);
  });
  it('a class cut off by a reload goes on; one nobody ended is closed where it stopped', async () => {
    classStart(T0);
    classActivity({ kind: 'talk', ref: 'x', title: { en: 'X' } });
    classAnswer({ id: 'a', ok: true, text: 'a' });
    const open = { slot: ME, record: { id: 'c-1', v: 1, app: 'hanashishou', lang: 'en', sid: 'p', startedAt: new Date(T0).toISOString(), minutes: 0, activities: [{ kind: 'talk', ref: 'x', title: { en: 'X' }, startedAt: new Date(T0).toISOString(), seconds: 60, asked: 1, right: 1, covered: [], mistakes: [] }] }, lastAt: T0 + 20 * MIN };
    resetClass();
    await kv.set('class:open', open);
    await loadClass(T0 + 30 * MIN);
    expect(classNow()).not.toBeNull();
    resetClass();
    await kv.set('class:open', open);
    await loadClass(T0 + 300 * MIN);
    expect(classNow()).toBeNull();
    expect((await classesOf(ME))[0].minutes).toBe(20);
  });
  it('the words of each kind of question', () => {
    expect(itemWords({ id: 'b', type: 'build', target: 'Let’s go.' } as unknown as TaskItem).text).toBe('Let’s go.');
    expect(itemWords({ id: 'l', kind: 'slip', options: [{ text: 'She go.', verdict: 'grammar', fix: 'She goes.' }, { text: 'She goes.', verdict: 'correct' }] } as unknown as LessonItem).text).toBe('She goes.');
  });
  it('a test keeps its answers and its score', async () => {
    const a = await addStudent('A', 'en', 2);
    await switchStudent(a.id);
    classStart();
    classActivity({ kind: 'exam', ref: 'exam:mixed', title: { en: 'Mixed' } });
    const q = { id: 'm1', options: ['goed', 'went'], answer: 1, concept: 'tense', source: { src: 'focus', packId: 'past', item: choose } } as unknown as MixedQuestion;
    classMixed([q, { ...q, id: 'm2' }], { m1: 0 }, { right: 0, total: 2 }, false);
    const act = (await classEnd())!.record.activities[0];
    expect(act.result).toEqual({ right: 0, total: 2 });
    expect(act.mistakes[0]).toMatchObject({ text: 'I went home.', answers: ['goed'] });
    expect(getProfile().mistakes).toHaveLength(1);
  });
});

describe('to Kata-Kata and the reports', () => {
  it('the link carries the class both ways', async () => {
    classStart(T0);
    classActivity({ kind: 'talk', ref: 'x', title: { en: 'Small talk', ja: '雑談', ms: 'Berbual' } });
    classAnswer({ id: 'a', ok: false, text: 'keen', answer: 'kin' });
    const { record } = (await classEnd(T0 + 5 * MIN))!;
    expect(await unpackRecords(await packRecords([record]))).toEqual([record]);
    expect(readBundle(JSON.stringify(bundle([record])))).toEqual([record]);
    expect(await unpackRecords('zgarbage')).toEqual([]);
    const words = (b: Block[]) => JSON.stringify(b);
    const brief = classDoc({ record, student: 'Student A', lang: 'ja', detail: false });
    expect(words(brief.blocks)).toContain('雑談');
    expect(words(classDoc({ record, student: 'Student A', lang: 'en', detail: true }).blocks)).toContain('kin');
  });
  it('the progress report has the level, the topics and the next steps, in the report’s language', () => {
    const data = { ...freshData(), levelChecks: [{ id: 'x', at: T0, target: 'en', overall: 2, band: 3, skills: { words: 2, reading: 1 }, asked: 20, correct: 14 }] } as never;
    const index = { byTarget: { en: { packs: [] } }, packs: [], frameworks: {} } as never;
    expect(levelsFor(data, 'en', 'en')[0]).toMatchObject({ level: '≈ B1', right: 14, total: 20 });
    const cp = { ...(data as { levelChecks: object[] }).levelChecks[0], purpose: 'checkpoint', aim: 2, verdict: 'nearly' };
    expect(levelsFor({ ...freshData(), levelChecks: [cp] } as never, 'en', 'en')[0].level).toBe('Checkpoint B1: nearly'); // not the learner’s level
    const doc = studentProgress({ data, index, name: 'Student A', lang: 'ms', detail: true, classes: [], now: T0 });
    const text = JSON.stringify(doc);
    expect(text).toContain('Student A');
    expect(text).toContain('Perbualan selesai');
    expect(text).toContain('B1');
    expect(text).not.toContain('undefined');
    expect(text).not.toContain('Semakan Tahap untuk'); // one check has been done, so the next steps do not ask for a first
  });
  it('a Level Check in a class is one line in the record, with its result and without its questions', async () => {
    classStart(T0);
    classActivity({ kind: 'check', ref: 'level:en', title: { en: 'Level check', ja: 'レベルチェック', ms: 'Semakan tahap' } });
    classResult({ right: 14, total: 20, label: '≈ B1' });
    const out = await classEnd(T0 + 20 * MIN);
    expect(out?.record.activities).toHaveLength(1);
    expect(out?.record.activities[0]).toMatchObject({ kind: 'check', mistakes: [], result: { right: 14, total: 20 } });
    expect(JSON.stringify(classDoc({ record: out!.record, student: 'Student A', lang: 'en', detail: true }))).toContain('≈ B1 · 14/20');
  });
  it('addresses', () => {
    expect(parseRoute('#/students')).toEqual({ name: 'students', id: undefined, cls: undefined });
    expect(parseRoute('#/students/s-1/c-2')).toEqual({ name: 'students', id: 's-1', cls: 'c-2' });
    expect(parseRoute('#/class-in?d=zabc')).toEqual({ name: 'classin' });
  });
});

describe('the reminder to save a copy', () => {
  const rec = (id: string, app: ClassRecord['app'] = 'hanashishou', note?: string): ClassRecord => ({ ...newRecord({ app, lang: 'ms', sid: 'p1' }, T0), id, ...(note ? { note } : {}) });
  it('counts the classes of this app that no copy holds as they are now', () => {
    const mark = markOf([{ id: 'a', classes: [rec('1'), rec('2')] }], '2026-12-30T00:00:00.000Z');
    expect(notCopied(undefined, [{ id: 'a', classes: [rec('1'), rec('x', 'katakata')] }], 'hanashishou')).toBe(1);
    expect(notCopied(mark, [{ id: 'a', classes: [rec('1'), rec('2')] }], 'hanashishou')).toBe(0);
    expect(notCopied(mark, [{ id: 'a', classes: [rec('1', 'hanashishou', 'A note'), rec('2'), rec('3')] }], 'hanashishou')).toBe(2);
  });
  it('knows a class again whatever the order of its fields, and one loaded from a file', () => {
    const r = rec('1', 'hanashishou', 'A note');
    const turned = Object.fromEntries(Object.entries(r).reverse()) as unknown as ClassRecord;
    expect(fingerprint(turned)).toBe(fingerprint(r));
    expect(notCopied(withLoaded(undefined, [{ id: 'a', classes: [turned] }]), [{ id: 'a', classes: [r] }], 'hanashishou')).toBe(0);
  });
  it('shows after a class with a student, goes with a saved copy, and comes back with a new note; without students there is none', async () => {
    await kv.del('copied');
    await kv.set(`classes:${ME}`, [rec('me')]);
    expect(await classesNotCopied(classesOf)).toBe(0);
    const a = await addStudent('Student A', 'ms', 2);
    await kv.del(`classes:${ME}`);
    await kv.set(`classes:${a.id}`, [rec('1')]);
    expect(await classesNotCopied(classesOf)).toBe(1);
    const copy = await makeCopy(classesOf);
    expect(await classesNotCopied(classesOf)).toBe(1); // made is not saved
    await noteCopied(copy);
    expect(await classesNotCopied(classesOf)).toBe(0);
    await kv.set(`classes:${a.id}`, [rec('1', 'hanashishou', 'More')]);
    expect(await classesNotCopied(classesOf)).toBe(1);
    // Loaded on another device: what came from the file is in a file.
    await Promise.all(['students', 'copied', `classes:${a.id}`].map((k) => kv.del(k)));
    await reloadStudents();
    await loadCopy(readCopy(JSON.stringify(copy))!, addFrom);
    expect((await classesOf(a.id)).length).toBe(1);
    expect(await classesNotCopied(classesOf)).toBe(0);
  });
});
