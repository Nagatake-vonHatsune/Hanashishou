// One student's progress in a file, out to their own device and back (src/store/merge.ts, src/store/students.ts). Names are invented.
import { beforeEach, describe, expect, it } from 'vitest';
import { addFrom, classesOf } from '../../src/classlog';
import { freshData, getProfile, parseBackup, replaceProfile, update, type Mistake, type ProfileData, type VocabEntry } from '../../src/store';
import { mergeProfiles } from '../../src/store/merge';
import {
  addProgress, addStudent, kv, lastProgress, loadCopy, loadStudents, makeCopy, makeProgress, ME, otherName, readCopy, setSid, studentData, students, switchStudent, takeProgress, undoProgress, whoseProgress,
} from '../../src/store/students';

const DAY = 86_400_000;
const T0 = Date.parse('2026-12-28T02:00:00.000Z');
const word = (w: string, last: number, reps = 1): VocabEntry => ({ word: w, packId: 'p', addedAt: T0, lastReviewed: last, srs: { ease: 2.5, interval: reps, reps, due: last + DAY, lapses: 0 } });
const talk = (id: string, at: number) => ({ id, packId: 'p', episodeId: `e-${id}`, at, sessionBand: 2, overallBand: 2, provisional: false, signalCount: 6, stretched: false, endedEarly: false, samples: [], nextStep: { features: [] } }) as unknown as ProfileData['history'][number];
const miss = (id: string, concept: string, at: number, missed: string[]) => ({ id, kind: 'focus', target: 'en', focusPack: 'x', unitId: id, at, concept, missed }) as Mistake;
const data = (over: Partial<ProfileData> = {}): ProfileData => ({ ...freshData(), ...over });
const json = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Another device: the file crosses as text, and this one's storage starts empty. */
async function device(): Promise<void> {
  for (const s of students().list) await kv.del(`profile:${s.id}`);
  await kv.del('students');
  await kv.del('progress:before');
  await kv.del(`classes:${ME}`);
  await replaceProfile(data({ settings: { ...freshData().settings, firstRunDone: true } }));
  await loadStudents();
}
/** Everything a device holds, to come back to it. */
async function pack() {
  const list = json(students());
  const all = await Promise.all(list.list.map(async (s) => [s.id, json(await studentData(s.id))] as const));
  return async () => {
    await device();
    for (const [id, d] of all) await kv.set(`profile:${id}`, d);
    await kv.set('students', list);
    await replaceProfile(all.find(([id]) => id === list.active)![1]!);
    await loadStudents();
  };
}
const send = async (id: string) => parseBackup(JSON.stringify(await makeProgress(id, '0.9.0')));
const activeId = () => students().active;

beforeEach(device);

describe('two copies of one learner', () => {
  const mine = data({
    vocab: { a: word('a', T0 + 2 * DAY, 4), b: word('b', T0, 1) },
    history: [talk('1', T0), talk('2', T0 + 1)],
    scenes: { 'p/e/s': { plays: 2, lastPlayedAt: 5 } },
    levels: { en: { band: 2, recent: [], sinceChange: 1 } },
    mistakes: [miss('m1', 'tense', T0, ['q1'])],
    focus: { units: { 'x/1': { tries: 3, right: 1, last: 10, lastRight: false } }, drafts: { 'x/mail': 'Dear Sir' }, freetalk: { t: { times: 1, at: 1 } } },
    exam: { runs: [{ at: 1, kind: 5, mode: 'timed', right: 3, total: 5, seconds: 9, byPart: {} }], seen: { s1: 1 } },
    phrases: { 'en:hi': { target: 'en', text: 'hi', mine: true, packId: 'p', episodeId: 'e', sceneId: 's', savedAt: 1 } },
  });
  const theirs = data({
    vocab: { a: word('a', T0, 2), b: word('b', T0 + 3 * DAY, 3), c: word('c', T0) },
    history: [talk('2', T0 + 1), talk('3', T0 + DAY)],
    scenes: { 'p/e/s': { plays: 1, lastPlayedAt: 9, completedAt: 9 }, 'p/e/t': { plays: 1, lastPlayedAt: 9 } },
    levels: { en: { band: 3, recent: [], sinceChange: 2 }, ms: { band: 1, recent: [], sinceChange: 0 } },
    mistakes: [miss('m9', 'tense', T0 + 5, ['q2']), miss('m2', 'articles', T0, ['q3'])],
    focus: { units: { 'x/1': { tries: 2, right: 2, last: 20, lastRight: true } }, drafts: { 'x/mail': 'Dear Sir or Madam', 'x/two': 'Hello' } },
    exam: { runs: [{ at: 2, kind: 6, mode: 'timed', right: 4, total: 5, seconds: 9, byPart: {} }], seen: { s1: 7 } },
  });
  it('keeps what either side has, and the later or better where both have it', () => {
    const m = mergeProfiles(mine, theirs);
    expect(Object.keys(m.vocab).sort()).toEqual(['a', 'b', 'c']);
    expect([m.vocab.a.srs.reps, m.vocab.b.srs.reps]).toEqual([4, 3]);
    expect(m.history.map((h) => h.id)).toEqual(['1', '2', '3']);
    expect(m.scenes['p/e/s']).toEqual({ plays: 2, lastPlayedAt: 9, completedAt: 9 });
    expect(m.levels.en?.band).toBe(3); // English was used last in the file (day 3, against day 2 here)
    expect(m.levels.ms?.band).toBe(1);
    expect(m.mistakes.map((x) => x.concept)).toEqual(['tense', 'articles']);
    expect(m.mistakes[0].missed).toEqual(['q1', 'q2']);
    expect(m.focus.units['x/1']).toEqual({ tries: 3, right: 2, last: 20, lastRight: true });
    expect(m.focus.drafts).toEqual({ 'x/mail': 'Dear Sir or Madam', 'x/two': 'Hello' });
    expect(m.exam.runs.map((r) => r.at)).toEqual([2, 1]);
    expect(m.exam.seen.s1).toBe(7);
    expect(Object.keys(m.phrases)).toEqual(['en:hi']);
  });
  it('the same file twice changes nothing, and neither copy is changed', () => {
    const before = json([mine, theirs]);
    const once = mergeProfiles(mine, theirs);
    expect(json(mergeProfiles(once, theirs))).toEqual(json(once));
    expect(json(mergeProfiles(once, mine))).toEqual(json(once));
    expect(json([mine, theirs])).toEqual(before);
  });
  it('two different drafts of one email are both kept, once', () => {
    const a = data({ focus: { units: {}, drafts: { m: 'One' } } });
    const b = data({ focus: { units: {}, drafts: { m: 'Two' } } });
    const once = mergeProfiles(a, b);
    expect(once.focus.drafts.m).toContain('One');
    expect(once.focus.drafts.m).toContain('Two');
    expect(mergeProfiles(once, b).focus.drafts.m).toBe(once.focus.drafts.m);
  });
  it('a conversation half done here stays; one finished here since does not come back', () => {
    const slot = { packId: 'p', episodeId: 'e-1', sceneIndex: 1, inkState: '', session: { startedAt: T0 - 5 }, notes: [] } as unknown as NonNullable<ProfileData['save']>;
    const other = { ...slot, episodeId: 'e-7' };
    expect(mergeProfiles(data({ save: slot }), data({ save: other })).save?.episodeId).toBe('e-1');
    expect(mergeProfiles(data(), data({ save: other })).save?.episodeId).toBe('e-7');
    expect(mergeProfiles(mine, data({ save: slot })).save).toBeNull();
  });
});

describe('a student’s file, out and back', () => {
  it('the full trip: both sides worked in between, and both have everything', async () => {
    const a = await addStudent('Student A', 'ms', 3);
    const b = await addStudent('Student B', 'en', 2);
    await switchStudent(a.id);
    update('vocab', () => ({ one: word('one', T0) }));
    await switchStudent(ME);
    const out = await send(a.id);
    expect(out.student?.name).toBe('Student A');
    const back = await pack();

    await device(); // the student's phone
    update('settings', (s) => ({ ...s, theme: 'neon', textSize: 2 }) as typeof s);
    expect(whoseProgress(out)).toBeNull();
    await takeProgress(ME, out, 'merge');
    expect(Object.keys(getProfile().vocab)).toEqual(['one']);
    expect(getProfile().settings).toMatchObject({ targetLang: 'ms', startBand: 3, theme: 'neon', textSize: 2 });
    expect(students().list[0].name).toBe('Student A');
    update('vocab', (v) => ({ ...v, one: word('one', T0 + DAY, 5), home: word('home', T0 + DAY) }));
    const home = await send(ME);
    const phone = await pack();

    await back(); // the teacher's device, where the class went on
    await switchStudent(a.id);
    update('vocab', (v) => ({ ...v, class: word('class', T0 + DAY) }));
    await switchStudent(ME);
    expect(whoseProgress(home)?.id).toBe(a.id);
    await takeProgress(a.id, home, 'merge');
    const now = (await studentData(a.id))!;
    expect(Object.keys(now.vocab).sort()).toEqual(['class', 'home', 'one']);
    expect(now.vocab.one.srs.reps).toBe(5);
    expect((await studentData(b.id))!.vocab).toEqual({});
    expect(getProfile().vocab).toEqual({});
    expect(getProfile().settings.theme).not.toBe('neon');
    await takeProgress(a.id, home, 'merge');
    expect(json(await studentData(a.id))).toEqual(json(now));
    const again = await send(a.id);

    await phone(); // and out again
    expect(whoseProgress(again)?.id).toBe(ME);
    await takeProgress(ME, again, 'merge');
    expect(Object.keys(getProfile().vocab).sort()).toEqual(['class', 'home', 'one']);
  });
  it('a file for somebody who is not here is nobody’s until the teacher says', async () => {
    const a = await addStudent('Student A', 'en', 2);
    const file = await send(a.id);
    await device();
    const c = await addStudent('Student C', 'en', 2);
    expect(whoseProgress(file)).toBeNull();
    expect(otherName(c.name, file.student!.name)).toBe(true);
    const m = await addProgress(file, 'Student A');
    expect(whoseProgress(file)?.id).toBe(m.id);
  });
  it('a name finds the student only when one student has it', async () => {
    const file = { ...(await send(ME)), student: { name: ' student  a ', ids: ['p-elsewhere'] } };
    const a = await addStudent('Student A', 'en', 2);
    expect(whoseProgress(file)?.id).toBe(a.id);
    await addStudent('Student A', 'en', 2);
    expect(whoseProgress(file)).toBeNull();
    await takeProgress(a.id, file, 'merge'); // the teacher says which: from then on the id in the file knows
    expect(whoseProgress(file)?.id).toBe(a.id);
  });
  it('a student given an id by Kata-Kata is still known by the one in the file', async () => {
    const a = await addStudent('Student A', 'en', 2);
    const file = await send(a.id);
    await setSid(a.id, 'p-katakata');
    expect(whoseProgress(file)?.id).toBe(a.id);
  });
  it('an old backup file, with no name and fewer sections, still loads', async () => {
    const old = parseBackup(JSON.stringify({ app: 'hanashishou', format: 1, exportedAt: '2026-11-01T00:00:00Z', version: '0.2.0', data: { settings: { targetLang: 'en' }, levels: {}, scenes: {}, save: null, history: [], vocab: { old: word('old', T0) } } }));
    expect(old.student).toBeUndefined();
    expect(whoseProgress(old)).toBeNull();
    update('vocab', () => ({ here: word('here', T0) }));
    await takeProgress(ME, old, 'merge');
    expect(Object.keys(getProfile().vocab).sort()).toEqual(['here', 'old']);
  });
  it('replacing takes the file alone, and the last load can be undone', async () => {
    const a = await addStudent('Student A', 'en', 2);
    const file = await send(a.id);
    await switchStudent(a.id);
    update('vocab', () => ({ here: word('here', T0) }));
    await takeProgress(a.id, file, 'replace');
    expect(getProfile().vocab).toEqual({});
    expect((await lastProgress())?.id).toBe(a.id);
    await undoProgress();
    expect(activeId()).toBe(a.id);
    expect(Object.keys(getProfile().vocab)).toEqual(['here']);
    expect(await lastProgress()).toBeNull();
  });
  it('class records do not travel in it', async () => {
    const a = await addStudent('Student A', 'en', 2);
    expect(Object.keys(await send(a.id))).not.toContain('classes');
    expect(await classesOf(a.id)).toEqual([]);
  });
});

describe('a copy of every student', () => {
  it('joins the students who are here', async () => {
    const a = await addStudent('Student A', 'en', 2);
    await switchStudent(a.id);
    update('vocab', () => ({ one: word('one', T0) }));
    const text = JSON.stringify(await makeCopy(classesOf));
    update('vocab', () => ({ two: word('two', T0) }));
    expect(await loadCopy(readCopy(text)!, addFrom)).toBe(2);
    expect(Object.keys(getProfile().vocab).sort()).toEqual(['one', 'two']);
    expect(students().list).toHaveLength(2);
  });
  it('a copy made on a student’s own device leaves the teacher’s own progress alone', async () => {
    update('vocab', () => ({ theirs: word('theirs', T0) }));
    const text = JSON.stringify(await makeCopy(classesOf));
    await device();
    update('vocab', () => ({ mine: word('mine', T0) }));
    await makeCopy(classesOf); // the teacher's device has an id too
    expect(await loadCopy(readCopy(text)!, addFrom)).toBe(0);
    expect(Object.keys(getProfile().vocab)).toEqual(['mine']);
  });
});
