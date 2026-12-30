// 👥 Students (Sam, 29 Dec 2026: «switch profiles for each student … a progress report … my class report record … export as excel or PDF»).
// #/students: the students on this device, open to everyone. #/students/<id>: their classes and progress report. #/students/<id>/<class>: one
// class, with the teacher's note and its report. #/class-in: a class sent from Kata-Kata. The same steps and words as in Kata-Kata
// (src/classrecord/strings.ts). Nothing here leaves the device but the files and the link the teacher makes, and the ⚑ flag skips these screens.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { go, href, useProfile } from '../app/hooks';
import { KATAKATA_URL } from '../bridge/katakata';
import { addClasses, addFrom, classEnd, classesOf, classNow, classStart, deleteClass, dropClasses, saveClass } from '../classlog';
import { inEvery, useClass, useClassActivity } from '../classlog/screens';
import { voiceSetting } from '../app/say';
import { speak } from '../speech';
import { studentProgress } from '../classlog/report';
import { copyCard, lastCopy } from '../classrecord/copied';
import { totals, type ClassRecord, type Lang } from '../classrecord/format';
import { bundle, packRecords, readBundle, unpackRecords } from '../classrecord/link';
import { classDoc, fmtDay, reportFilename, type ReportDoc } from '../classrecord/report';
import { reportEl, reportFile } from '../classrecord/screen';
import { unpackHomework, type HomeworkSet } from '../classrecord/homework';
import { homeworkEl, homeworkPanel } from '../classrecord/homeworkscreen';
import { pick, tr, type StringKey } from '../classrecord/strings';
import { loadIndex } from '../content/loader';
import type { Band, ContentIndex, TargetLang } from '../content/types';
import { cl, t } from '../i18n';
import { getProfile, parseBackup, SUPPORT_LANGS, type Backup, type ProfileData } from '../store';
import { LoadProgress, Sure, UndoProgress } from './ProgressFile';
import { progressName } from './Settings';
import {
  activeStudent, addStudent, classesNotCopied, copyMark, deleteStudent, loadCopy, makeCopy, makeProgress, ME, nameOf, noteCopied, onStudents, readCopy, renameStudent, setSid, studentData, students, switchStudent, type StudentMeta,
} from '../store/students';

const T = (k: StringKey, p: Record<string, string | number> = {}): string => tr(getProfile().settings.uiLang, k, p);
const uiLang = (): Lang => getProfile().settings.uiLang;
export const shownName = (x: StudentMeta): string => x.name || T('s.me');
const OTHER = 'Kata-Kata';
const safe = (name: string): string => (name.trim() || 'student').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 40);
const studentsHref = (id?: string, cls?: string): string => `#/students${id ? `/${encodeURIComponent(id)}` : ''}${cls ? `/${encodeURIComponent(cls)}` : ''}`;

/** Share a file, or download it. False: the share sheet was closed. */
async function deliver(name: string, body: string | Uint8Array, mime: string): Promise<boolean> {
  const file = new File([body as BlobPart], name, { type: mime });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return true;
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return false;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}
function chooseFile(): Promise<File | undefined> {
  return new Promise((resolve) => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = '.json,application/json';
    i.onchange = () => resolve(i.files?.[0]);
    i.click();
  });
}

export function useStudents() {
  const [, tick] = useState(0);
  useEffect(() => onStudents(() => tick((n) => n + 1)), []);
  return students();
}

function Head({ title, back }: { title: string; back: string }) {
  return (
    <header class="screen-head">
      <a class="icon-btn" href={back} aria-label={t('common.back')}>←</a>
      <h1>{title}</h1>
    </header>
  );
}

/** End the class in hand and open its record. */
export async function finishClass(): Promise<void> {
  const done = await classEnd();
  go(done ? studentsHref(done.slot, done.record.id) : studentsHref());
}

// ---------- the list ----------

export function Students({ id, cls }: { id?: string; cls?: string }) {
  useProfile();
  const store = useStudents();
  const x = id ? store.list.find((s) => s.id === id) : undefined;
  useEffect(() => {
    if (id && !x) go(studentsHref());
  }, [id, !x]);
  if (x && cls) return <ClassPage x={x} id={cls} key={cls} />;
  if (x) return <StudentPage x={x} key={x.id} />;
  return <List />;
}

let said = ''; // kept over the reload of the content when the new student learns another language
const saying = new Set<(m: string) => void>(); // the list on screen now: the reload can come before the message does
function List() {
  const store = useStudents();
  const on = useClass();
  const [last, setLast] = useState<Record<string, ClassRecord | undefined>>({});
  const [adding, setAdding] = useState(false);
  const [copies, setCopies] = useState(0); // copies saved or loaded with the buttons below: the reminder looks again
  const [saves, setSaves] = useState(0); // and those saved from the reminder, which says so itself
  const [msg, setMsg] = useState(said);
  useEffect(() => {
    said = '';
    saying.add(setMsg);
    return () => void saying.delete(setMsg);
  }, []);
  const [wants, setWants] = useState<{ id: string; start: boolean } | null>(null); // a class is on with somebody else
  const load = () => void Promise.all(store.list.map(async (s) => [s.id, (await classesOf(s.id))[0]] as const)).then((all) => setLast(Object.fromEntries(all)));
  useEffect(load, [store.list.length, !!on]);
  const take = async (id: string, start: boolean) => {
    const now = classNow();
    if (now && now.slot !== id) return setWants({ id, start });
    if (id !== store.active) await switchStudent(id);
    if (start) {
      classStart();
      go(href.home());
    } else setMsg((said = T('s.switched', { name: shownName(activeStudent()) })));
  };
  const [progress, setProgress] = useState<Backup | null>(null);
  const openClass = async () => {
    const f = await chooseFile();
    if (f) receive(readBundle(await f.text()));
  };
  const openCopy = async () => {
    const f = await chooseFile();
    if (!f) return;
    const text = await f.text();
    const c = readCopy(text);
    if (!c) {
      try {
        setProgress(parseBackup(text)); // one student's progress: the card below asks whose
        return setMsg('');
      } catch (e) {
        return setMsg((e as Error).message === 'too-new' ? t('settings.backup.err.too-new') : T('s.bad_file'));
      }
    }
    const n = await loadCopy(c, addFrom);
    setMsg(T('s.restored', { n }));
    setCopies((k) => k + 1);
    load();
  };
  const [lastSaved, setLastSaved] = useState('');
  useEffect(() => void copyMark().then((m) => setLastSaved(lastCopy(m, uiLang()))), [copies, saves, uiLang()]);
  return (
    <div class="screen students" data-flag-skip data-testid="students">
      <Head title={`👥 ${T('s.title')}`} back={href.home()} />
      <p>{T('s.lead')}</p>
      {msg && <p class="card small" role="status" data-testid="students-msg">{msg}</p>}
      {wants && (
        <div class="card stud-sure" role="alertdialog" aria-label={T('c.on')}>
          <p>{T('c.switch_ends', { name: shownNameOf(classNow()?.slot ?? ME) })}</p>
          <div class="row">
            <button type="button" class="btn ghost small" onClick={() => setWants(null)}>{T('s.cancel')}</button>
            <button type="button" class="btn primary small" data-testid="class-switch-ends" onClick={async () => { const w = wants; setWants(null); await classEnd(); await take(w.id, w.start); }}>{T('c.end')}</button>
          </div>
        </div>
      )}
      <CopyReminder version={`${store.list.length} ${!!on} ${copies}`} onSaved={() => setSaves((n) => n + 1)} />
      <ul class="stud-list">
        {store.list.map((s) => {
          const active = s.id === store.active;
          const l = last[s.id];
          return (
            <li key={s.id} class={`card stud-row${active ? ' active' : ''}`} data-testid="student-row" data-id={s.id}>
              <div>
                <strong class="stud-name">{shownName(s)}</strong> {active && <span class="chip on">{T('s.on_now')}</span>}
                <p class="muted small">{T(`l.${s.target}` as StringKey)} · {cl(`band.${s.band}`)}</p>
                <p class="muted small">{l ? T('s.last', { date: fmtDay(l.startedAt, uiLang()) }) : T('s.none_yet')}</p>
              </div>
              <div class="row">
                {on?.slot === s.id ? (
                  <button type="button" class="btn primary small" onClick={() => void finishClass()} data-testid="class-end-row">■ {T('c.end')}</button>
                ) : (
                  <button type="button" class="btn primary small" onClick={() => void take(s.id, true)} data-testid="class-start">▶ {T('c.start')}</button>
                )}
                {!active && <button type="button" class="btn small" onClick={() => void take(s.id, false)} data-testid="student-switch">{T('s.switch', { name: shownName(s) })}</button>}
                <a class="btn small" href={studentsHref(s.id)} data-testid="student-open">📄 {T('s.records')}</a>
              </div>
            </li>
          );
        })}
      </ul>
      {adding ? <AddStudent onDone={() => setAdding(false)} /> : <button type="button" class="btn primary wide" onClick={() => setAdding(true)} data-testid="student-add">＋ {T('s.add')}</button>}
      <section class="card" data-testid="progress-files">
        <h2>📂 {t('pf.title')}</h2>
        <p class="muted small">{t('pf.lead')}</p>
        {progress ? (
          <LoadProgress file={progress} onDone={(text) => { setProgress(null); setCopies((k) => k + 1); if (text) { if (saying.size) saying.forEach((show) => show(text)); else said = text; } load(); }} />
        ) : (
          <div class="row">
            <button type="button" class="btn small" onClick={() => void openCopy()} data-testid="progress-open">⬆️ {t('pf.open')}</button>
            <UndoProgress version={copies} onDone={setMsg} />
          </div>
        )}
      </section>
      <section class="card">
        <div class="row">
          <button type="button" class="btn small" onClick={() => void openClass()} data-testid="class-file-in">📥 {T('x.open_file')}</button>
          <button type="button" class="btn small" onClick={() => void saveCopy().then((ok) => ok && setCopies((n) => n + 1))} data-testid="students-copy">⬇️ {T('s.backup')}</button>
          <button type="button" class="btn small" onClick={() => void openCopy()} data-testid="students-load">⬆️ {T('s.restore')}</button>
        </div>
        <p class="muted small" data-testid="students-copied">{T('s.backup_note')} {lastSaved}</p>
      </section>
    </div>
  );
}
/** Save the copy of everyone. False: the share sheet was closed, so there is no copy. */
async function saveCopy(): Promise<boolean> {
  const c = await makeCopy(classesOf);
  const ok = await deliver(`hanashishou-students_${c.savedAt.slice(0, 10)}.json`, JSON.stringify(c), 'application/json');
  if (ok) await noteCopied(c);
  return ok;
}
/** One student's progress, for their own device. */
async function saveProgress(x: StudentMeta): Promise<void> {
  await deliver(progressName(x.name), JSON.stringify(await makeProgress(x.id, __APP_VERSION__)), 'application/json');
}
/** The reminder that some classes are in no saved copy yet; nothing when all are, or on a device without students. */
function CopyReminder({ version, onSaved }: { version: unknown; onSaved?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let gone = false;
    void classesNotCopied(classesOf).then((n) => !gone && box.current?.replaceChildren(...(n ? [copyCard({ n, ui: uiLang(), save: () => saveCopy().then((ok) => (ok && onSaved?.(), ok)) })] : [])));
    return () => void (gone = true);
  }, [version, uiLang()]);
  return <div class="copy-slot stud-noprint" ref={box} data-testid="copy-reminder" />;
}
const shownNameOf = (id: string): string => nameOf(id) || T('s.me');

/** Name, language and level of a new student. */
function AddStudent({ onDone, lang }: { onDone: (m?: StudentMeta) => void; lang?: TargetLang }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState<TargetLang>(lang ?? 'en');
  const [band, setBand] = useState<Band>(2);
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => box.current?.focus(), []);
  const save = async () => {
    if (!name.trim()) return box.current?.focus();
    onDone(await addStudent(name, target, band));
  };
  return (
    <form class="card stud-form" onSubmit={(e) => (e.preventDefault(), void save())} data-testid="student-form">
      <label>{T('s.name')} <input ref={box} type="text" maxLength={40} autocomplete="off" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} data-testid="student-name" /></label>
      <div class="chips" role="group" aria-label={T('s.learning')}>
        {SUPPORT_LANGS.map((l) => <button key={l} type="button" class={`chip${l === target ? ' on' : ''}`} aria-pressed={l === target} onClick={() => setTarget(l)} data-testid={`student-lang-${l}`}>{T(`l.${l}` as StringKey)}</button>)}
      </div>
      <div class="chips" role="group" aria-label={T('s.start_level')}>
        {([1, 2, 3, 4] as Band[]).map((b) => <button key={b} type="button" class={`chip${b === band ? ' on' : ''}`} aria-pressed={b === band} onClick={() => setBand(b)} data-testid={`student-band-${b}`}>{cl(`band.${b}`)}</button>)}
      </div>
      <div class="row">
        <button type="button" class="btn ghost" onClick={() => onDone()}>{T('s.cancel')}</button>
        <button type="submit" class="btn primary" data-testid="student-save">{T('s.save')}</button>
      </div>
    </form>
  );
}

// ---------- the report on screen, and as a file ----------

const wanted: { lang?: Lang; detail: boolean } = { detail: false };
function ReportPanel({ make, file, version }: { make: (lang: Lang, detail: boolean) => ReportDoc; file: (ext: string) => string; version?: unknown }) {
  const [detail, setDetail] = useState(wanted.detail);
  const [lang, setLang] = useState<Lang>(wanted.lang ?? uiLang());
  const [busy, setBusy] = useState('');
  const view = useRef<HTMLDivElement>(null);
  useEffect(() => {
    Object.assign(wanted, { detail, lang });
    view.current?.replaceChildren(reportEl(make(lang, detail)));
  }, [detail, lang, version]);
  const save = async (as: 'pdf' | 'xlsx') => {
    setBusy(T('c.making'));
    try {
      const f = await reportFile(make(lang, detail), detail, as);
      await deliver(file(as), f.bytes, f.mime);
      setBusy('');
    } catch (e) {
      console.warn(e);
      setBusy(T('c.failed'));
    }
  };
  return (
    <section class="stud-report">
      <div class="chips stud-noprint" role="group" aria-label={T('r.brief')}>
        {[false, true].map((d) => <button key={String(d)} type="button" class={`chip${d === detail ? ' on' : ''}`} aria-pressed={d === detail} onClick={() => setDetail(d)} data-testid={d ? 'report-detailed' : 'report-brief'}>{T(d ? 'r.detailed' : 'r.brief')}</button>)}
      </div>
      <div class="chips stud-noprint" role="group" aria-label={T('c.report_lang')}>
        {SUPPORT_LANGS.map((l) => <button key={l} type="button" class={`chip${l === lang ? ' on' : ''}`} aria-pressed={l === lang} onClick={() => setLang(l)} data-testid={`report-lang-${l}`}>{T(`l.${l}` as StringKey)}</button>)}
      </div>
      <div class="row stud-noprint">
        <button type="button" class="btn primary" onClick={() => void save('pdf')} data-testid="report-pdf">📄 PDF</button>
        <button type="button" class="btn primary" onClick={() => void save('xlsx')} data-testid="report-xlsx">📊 Excel</button>
        {busy && <span class="muted small" role="status">{busy}</span>}
      </div>
      <div class="card stud-view" ref={view} data-testid="report-view" />
    </section>
  );
}

// ---------- homework ----------

/** Homework leaves the Level Check's questions out, so the next check can still ask them. */
const forHomework = (rs: ClassRecord[]): ClassRecord[] => rs.map((r) => ({ ...r, activities: r.activities.filter((a) => !a.ref.startsWith('level:')) }));
/** 📝 A homework set from the mistakes of some classes: a worksheet, or a link the student opens on their own phone. */
function Homework({ x, records, iso }: { x: StudentMeta; records: ClassRecord[]; iso: string }) {
  const box = useRef<HTMLDivElement>(null);
  const asked = records.some((r) => totals([r]).asked);
  useEffect(() => {
    box.current?.replaceChildren(
      homeworkPanel({
        records: forHomework(records),
        student: shownName(x),
        ui: wanted.lang ?? uiLang(),
        base: location.origin + location.pathname,
        file: reportFilename('homework', safe(shownName(x)), iso, 'pdf'),
        deliver: (name, body, mime) => void deliver(name, body, mime),
        open: go,
      }),
    );
  }, [records.length, asked, uiLang()]);
  return asked ? <div class="card stud-noprint" ref={box} data-testid="homework" /> : null;
}

/** #/homework?d=…: a set on the student's own device. The set stays in the address, so a reload starts it again; it holds no name. */
export function HomeworkScreen({ packed }: { packed: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [set, setSet] = useState<HomeworkSet | null | undefined>(undefined);
  const [msg, setMsg] = useState('');
  useClassActivity(set ? { kind: 'review', ref: 'homework', title: inEvery((l) => tr(l as Lang, 'h.title')) } : null);
  useEffect(() => void unpackHomework(packed).then(setSet), [packed]);
  useEffect(() => {
    if (!set) return;
    const share = (text: string) => {
      const copy = () => void navigator.clipboard?.writeText(text).then(() => setMsg(tr(set.ui, 'h.copied_text')));
      if (navigator.share) navigator.share({ text }).catch((e: DOMException) => e.name !== 'AbortError' && copy());
      else copy();
    };
    box.current?.replaceChildren(homeworkEl(set, { say: (text) => void speak(text, { lang: set.lang, voiceURI: voiceSetting(set.lang), rate: getProfile().settings.rate }), share }));
  }, [set]);
  if (set === undefined) return <div class="screen center">{t('common.loading')}</div>;
  return (
    <div class="screen" data-testid="homework-run">
      <Head title={tr(set?.ui ?? uiLang(), 'h.title')} back={href.home()} />
      {set ? <div class="card" ref={box} /> : <p class="card" role="status">{T('h.bad')}</p>}
      {msg && <p class="muted small" role="status">{msg}</p>}
    </div>
  );
}

// ---------- a student ----------

function StudentPage({ x }: { x: StudentMeta }) {
  const store = useStudents();
  const on = useClass();
  const [data, setData] = useState<ProfileData | null>(null);
  const [classes, setClasses] = useState<ClassRecord[] | null>(null);
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    void studentData(x.id).then(setData);
    void classesOf(x.id).then(setClasses);
    void loadIndex(x.target).then(setIndex);
  }, [x.id, !!on]);
  const start = async () => {
    const now = classNow();
    if (now && now.slot !== x.id) return go(studentsHref()); // the list asks to end the other class first
    if (x.id !== store.active) await switchStudent(x.id);
    classStart();
    go(href.home());
  };
  const l = uiLang();
  return (
    <div class="screen students" data-flag-skip data-testid="student-page">
      <Head title={`👤 ${shownName(x)}`} back={studentsHref()} />
      <div class="row">
        {on?.slot === x.id ? <button type="button" class="btn primary" onClick={() => void finishClass()}>■ {T('c.end')}</button> : <button type="button" class="btn primary" onClick={() => void start()} data-testid="class-start">▶ {T('c.start')}</button>}
        {name === null ? (
          <button type="button" class="btn small" onClick={() => setName(x.name)} data-testid="student-rename">✏️ {T('s.rename')}</button>
        ) : (
          <form class="row" onSubmit={(e) => (e.preventDefault(), void renameStudent(x.id, name).then(() => setName(null)))}>
            <input type="text" maxLength={40} aria-label={T('s.name')} value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} data-testid="student-rename-box" />
            <button type="submit" class="btn small primary">{T('s.save')}</button>
          </form>
        )}
        <button type="button" class="btn small" onClick={() => void saveProgress(x)} data-testid="progress-save">⬇️ {t('pf.save')}</button>
        {x.id !== ME && x.id !== store.active && (
          <Sure label={`🗑 ${T('s.delete')}`} ask={T('s.delete_ask', { name: x.name, n: classes?.length ?? 0 })} yes={T('s.delete')} testid="student-delete" onYes={() => void deleteStudent(x.id).then((ok) => (ok ? dropClasses(x.id) : undefined)).then(() => go(studentsHref()))} />
        )}
      </div>
      <h2>{T('r.classes')}</h2>
      {classes && !classes.length && <p class="muted">{T('c.empty')}</p>}
      <ul class="stud-list">
        {(classes ?? []).map((r) => {
          const n = totals([r]);
          return (
            <li key={r.id}>
              <a class="btn wide stud-class" href={studentsHref(x.id, r.id)} data-testid="class-item">
                {fmtDay(r.startedAt, l)} · {T('r.min', { n: r.minutes })}
                <span class="sub">{[r.app === 'katakata' ? OTHER : '', [...new Set(r.activities.map((a) => pick(a.title, l)))].slice(0, 3).join('; '), n.asked ? `${n.right}/${n.asked}` : ''].filter(Boolean).join(' · ')}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {classes && <Homework x={x} records={classes} iso={new Date().toISOString()} />}
      <h2>{T('r.progress')}</h2>
      {data && classes && index && (
        <ReportPanel version={classes.length} make={(lang, detail) => studentProgress({ data, index, name: shownName(x), lang, detail, classes })} file={(ext) => reportFilename('progress-report', safe(shownName(x)), new Date().toISOString(), ext)} />
      )}
    </div>
  );
}

// ---------- one class ----------

function ClassPage({ x, id }: { x: StudentMeta; id: string }) {
  const store = useStudents();
  const [r, setR] = useState<ClassRecord | null>(null);
  const [version, setVersion] = useState(0);
  const [moving, setMoving] = useState(false);
  const saving = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => void classesOf(x.id).then((all) => { const c = all.find((y) => y.id === id); if (c) setR(c); else go(studentsHref(x.id)); }), [x.id, id]);
  if (!r) return <div class="screen center">{t('common.loading')}</div>;
  // Kept as it is typed: a teacher closes the app right after a class.
  const area = (key: 'note' | 'next', label: StringKey, ph: StringKey) => (
    <label>
      {T(label)}
      <textarea
        rows={2}
        maxLength={1000}
        placeholder={T(ph)}
        data-testid={`class-${key}`}
        onInput={(e) => {
          const v = (e.target as HTMLTextAreaElement).value.trim();
          if (v) r[key] = v;
          else delete r[key];
          saving.current = saveClass(x.id, r);
        }}
        onChange={() => void saving.current.then(() => setVersion((n) => n + 1))}
      >{r[key] ?? ''}</textarea>
    </label>
  );
  const send = async () => {
    // The tab is opened at once, while the press still counts for the browser; the address follows when the class is packed.
    const w = window.open('', '_blank');
    const url = `${KATAKATA_URL}#/class-in?d=${await packRecords([r])}`;
    if (w) {
      w.opener = null;
      w.location.replace(url);
    } else location.href = url;
  };
  const move = async (to: StudentMeta) => {
    if (r.app !== 'hanashishou') await setSid(to.id, r.sid);
    await addClasses(to.id, [r]);
    await deleteClass(x.id, r.id);
    go(studentsHref(to.id, r.id));
  };
  return (
    <div class="screen students" data-flag-skip data-testid="class-page">
      <Head title={`${shownName(x)} · ${fmtDay(r.startedAt, uiLang())}`} back={studentsHref(x.id)} />
      <div class="card stud-form stud-noprint">{area('note', 'r.note', 'c.note_ph')}{area('next', 'r.next', 'c.next_ph')}</div>
      <CopyReminder version={version} />
      <ReportPanel version={version} make={(lang, detail) => classDoc({ record: r, student: shownName(x), lang, detail })} file={(ext) => reportFilename('class-report', safe(shownName(x)), r.startedAt, ext)} />
      <Homework x={x} records={[r]} iso={r.startedAt} />
      {r.app === 'hanashishou' && (
        <section class="card stud-noprint">
          <div class="row">
            <button type="button" class="btn" onClick={() => void send()} data-testid="class-send-link">↗ {T('x.send', { app: OTHER })}</button>
            <button type="button" class="btn small" onClick={() => void deliver(`class_${r.startedAt.slice(0, 10)}.json`, JSON.stringify(bundle([r])), 'application/json')} data-testid="class-send-file">📥 {T('x.file')}</button>
          </div>
          <p class="muted small">{T('x.help', { app: 'Hanashishou' })}</p>
        </section>
      )}
      <div class="row stud-noprint">
        {store.list.length > 1 && !moving && <button type="button" class="btn small ghost" onClick={() => setMoving(true)} data-testid="class-move">⇄ {T('c.move')}</button>}
        {moving && store.list.filter((y) => y.id !== x.id).map((y) => <button key={y.id} type="button" class="btn small" onClick={() => void move(y)} data-testid="class-move-to">{T('x.add_to', { name: shownName(y) })}</button>)}
        <Sure label={`🗑 ${T('c.delete')}`} ask={T('c.delete_ask')} yes={T('c.delete')} testid="class-delete" onYes={() => void deleteClass(x.id, r.id).then(() => go(studentsHref(x.id)))} />
      </div>
    </div>
  );
}

// ---------- a class from Kata-Kata ----------

let arrived: ClassRecord[] | null = null; // null: nothing has come
let unpacking = false;
function receive(records: ClassRecord[]): void {
  arrived = records;
  go('#/class-in');
  window.dispatchEvent(new Event('hanashishou:class-in'));
}
/** A class in the address («#/class-in?d=…») is taken out of it at once, so a reload or a shared address holds no record. */
export function takeClassLink(): void {
  const m = /^#\/?class-in\?d=([\w-]+)$/.exec(location.hash);
  if (!m) return;
  history.replaceState(null, '', '#/class-in');
  unpacking = true;
  void unpackRecords(m[1]).then((r) => {
    unpacking = false;
    arrived = r;
    window.dispatchEvent(new Event('hanashishou:class-in'));
  });
}

export function ClassIn() {
  const store = useStudents();
  const [list, setList] = useState<ClassRecord[] | null>(null);
  const [adding, setAdding] = useState(false);
  const give = useMemo(
    () => async (x: StudentMeta, records: ClassRecord[]) => {
      arrived = null;
      if (records[0].sid) await setSid(x.id, records[0].sid);
      await addClasses(x.id, records);
      location.replace(studentsHref(x.id, records.length === 1 ? records[0].id : undefined));
    },
    [],
  );
  useEffect(() => {
    const read = () => {
      const got = arrived ?? [];
      const known = got.length ? students().list.find((x) => x.sid && x.sid === got[0].sid) : undefined;
      if (known) void give(known, got);
      else setList(got);
    };
    takeClassLink();
    if (!unpacking) read();
    window.addEventListener('hanashishou:class-in', read);
    return () => window.removeEventListener('hanashishou:class-in', read);
  }, []);
  if (!list) return <div class="screen center">{t('common.loading')}</div>;
  if (!list.length)
    return (
      <div class="screen students" data-flag-skip>
        <Head title={`📥 ${T('x.open_file')}`} back={studentsHref()} />
        <p class="card" role="status">{T('s.bad_file')}</p>
      </div>
    );
  const r = list[0];
  const app = r.app === 'katakata' ? OTHER : 'Hanashishou';
  return (
    <div class="screen students" data-flag-skip data-testid="class-in">
      <Head title={`📥 ${list.length > 1 ? T('x.arrived_n', { n: list.length, app }) : T('x.arrived', { app })}`} back={studentsHref()} />
      <p>{fmtDay(r.startedAt, uiLang())} · {T('r.min', { n: r.minutes })} · {T(`l.${r.lang}` as StringKey)}</p>
      <h2>{T('x.whose')}</h2>
      <div class="stud-list">
        {store.list.map((x) => <button key={x.id} type="button" class="btn wide" onClick={() => void give(x, list)} data-testid="class-in-add">{T('x.add_to', { name: shownName(x) })}</button>)}
        {adding ? <AddStudent lang={r.lang} onDone={(m) => (m ? void give(m, list) : setAdding(false))} /> : <button type="button" class="btn ghost wide" onClick={() => setAdding(true)} data-testid="class-in-new">＋ {T('x.new')}</button>}
      </div>
      <p class="muted small">{T('x.help', { app })}</p>
    </div>
  );
}

// ---------- the bar while a class is on ----------

/** Whose turn it is, on Home: only on a device with students. */
let landed = false; // a switch was made on Home: the focus goes back to the name, also after the reload another language brings
/**
 * The top of Home: 👥 the Students page, there from the start; and once there are students, 👤 whose turn it is. A tap on the name opens the
 * others, and a tap on one switches there and then (Sam, 30 Dec 2026: «Add the quick switch»). A class that is on is ended first, on the
 * teacher's word, so its record stays with its own student.
 */
export function HomeStudents() {
  const { active, list } = useStudents();
  const [open, setOpen] = useState(false);
  const [wants, setWants] = useState<string | null>(null);
  const who = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (landed) who.current?.focus();
    landed = false;
  }, [active]);
  const shut = () => (setOpen(false), setWants(null));
  const take = async (id: string, sure = false) => {
    if (id === active) return shut();
    const on = classNow();
    if (on && on.slot !== id) {
      if (!sure) return setWants(id);
      await classEnd();
    }
    shut();
    landed = true;
    await switchStudent(id);
  };
  return (
    <>
      <a class="icon-btn home-students" href={studentsHref()} aria-label={T('s.title')} title={T('s.title')} data-testid="home-students-top">👥</a>
      {list.length > 1 && (
        <div class="stud-switch" data-flag-skip onKeyDown={(e) => e.key === 'Escape' && (shut(), who.current?.focus())}>
          <button type="button" ref={who} class="chip stud-who" aria-expanded={open} onClick={() => (open ? shut() : setOpen(true))} data-testid="home-who">
            👤 {shownName(activeStudent())} <span aria-hidden="true">{open ? '▴' : '▾'}</span>
          </button>
          {open && (
            <div class="card" role="group" aria-label={T('s.title')} data-testid="home-switch">
              {wants ? (
                <>
                  <p role="alert">{T('c.switch_ends', { name: shownNameOf(classNow()?.slot ?? ME) })}</p>
                  <div class="row">
                    <button type="button" class="btn ghost small" onClick={() => setWants(null)}>{T('s.cancel')}</button>
                    <button type="button" class="btn primary small" onClick={() => void take(wants, true)} data-testid="home-switch-ends">{T('c.end')}</button>
                  </div>
                </>
              ) : (
                list.map((s) => (
                  <button type="button" key={s.id} class="btn stud-to" aria-current={s.id === active ? 'true' : undefined} onClick={() => void take(s.id)} data-testid="home-switch-to">
                    <span class="stud-name">{shownName(s)}</span> {s.id === active && <span class="chip on">{T('s.on_now')}</span>}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export function RecBar() {
  const on = useClass();
  useStudents();
  const [, tick] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => tick((n) => n + 1), 10_000);
    return () => clearInterval(id);
  }, [!!on]);
  if (!on) return null;
  return (
    <section class="rec-bar" data-flag-skip aria-label={T('c.on')} data-testid="rec-bar">
      <span aria-hidden="true" class="rec-dot">●</span> <strong>{shownNameOf(on.slot)}</strong>
      <span>{T('r.min', { n: Math.max(0, Math.floor((Date.now() - Date.parse(on.startedAt)) / 60_000)) })}</span>
      <button type="button" class="btn small" onClick={() => void finishClass()} data-testid="class-end">{T('c.end')}</button>
    </section>
  );
}
