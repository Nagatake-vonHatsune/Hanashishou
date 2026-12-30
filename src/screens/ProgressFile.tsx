// 📂 One learner's progress in a file, out and back (Sam, 30 Dec 2026: «I export the class progress … they can import into their side, they work
// on it, and at the next class they can send that to me for me to update my profiles too»). Used in Settings (a student on their own device)
// and on the Students screens. The file says whose it is; nothing is loaded before a person has seen that and said for whom.
import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';
import type { Backup } from '../store';
import {
  addProgress, lastProgress, ME, otherName, students, takeProgress, undoProgress, whoseProgress, type StudentMeta,
} from '../store/students';

const nameHere = (x: StudentMeta): string => x.name || t('pf.me');
const day = (iso: string): string => new Date(iso).toLocaleString();

/** A choice that asks once more before it is done, in place. */
export function Sure({ label, ask, yes, cls = 'btn small ghost', testid, onYes }: { label: string; ask: string; yes: string; cls?: string; testid: string; onYes: () => void }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" class={cls} onClick={() => setOpen(true)} data-testid={testid}>{label}</button>;
  return (
    <div class="card stud-sure" role="alertdialog" aria-label={ask}>
      <p>{ask}</p>
      <div class="row">
        <button type="button" class="btn ghost small" onClick={() => setOpen(false)}>{t('common.cancel')}</button>
        <button type="button" class="btn primary small" onClick={() => (setOpen(false), onYes())} data-testid={`${testid}-yes`}>{yes}</button>
      </div>
    </div>
  );
}

/** Whose file it is, and what to do with it. `onDone` gets the line to show. */
export function LoadProgress({ file, onDone }: { file: Backup; onDone: (msg: string | null) => void }) {
  const list = students().list;
  const known = whoseProgress(file);
  const own = list.length === 1; // a student's own device, or one nobody has added a student to
  const inFile = file.student?.name ?? '';
  const [to, setTo] = useState<string | null>(known?.id ?? (own ? ME : null));
  const [newName, setNewName] = useState(inFile);
  const [busy, setBusy] = useState(false);
  const x = list.find((s) => s.id === to);
  const other = !!x && x.id !== known?.id && otherName(x.name, inFile);
  const stop = own && other; // another student's file on a student's own device: never joined
  const go = async (work: () => Promise<string>) => {
    if (busy) return;
    setBusy(true);
    onDone(await work());
  };
  const take = (how: 'merge' | 'replace') => () => go(async () => {
    const who = nameHere(x!);
    await takeProgress(x!.id, file, how);
    return how === 'replace' ? t('settings.backup.done') : t('pf.merged', { name: own ? t('pf.me') : who });
  });
  return (
    <div class="card" data-testid="progress-in">
      <p><strong data-testid="progress-whose">{inFile ? t('pf.whose', { name: inFile }) : t('pf.whose_none')}</strong></p>
      <p class="muted small">{t('pf.saved_on', { date: day(file.exportedAt), words: Object.keys(file.data.vocab ?? {}).length, talks: (file.data.history ?? []).length })}</p>
      {!own && (
        <>
          <p>{t('pf.for_whom')}</p>
          <div class="chips" role="group" aria-label={t('pf.for_whom')}>
            {list.map((s) => <button key={s.id} type="button" class={`chip${s.id === to ? ' on' : ''}`} aria-pressed={s.id === to} onClick={() => setTo(s.id)} data-testid="progress-to" data-id={s.id}>{nameHere(s)}</button>)}
            <button type="button" class={`chip${to === 'new' ? ' on' : ''}`} aria-pressed={to === 'new'} onClick={() => setTo('new')} data-testid="progress-new">＋ {t('pf.new')}</button>
          </div>
        </>
      )}
      {other && <p class="bad-text" role="alert" data-testid="progress-other">{t(stop ? 'pf.stop' : 'pf.other', { file: inFile, name: nameHere(x!) })}</p>}
      {to === 'new' && (
        <form class="stud-form" onSubmit={(e) => { e.preventDefault(); if (newName.trim()) void go(async () => t('pf.added', { name: (await addProgress(file, newName)).name })); }}>
          <label>{t('pf.name')} <input type="text" maxLength={40} autocomplete="off" value={newName} onInput={(e) => setNewName((e.target as HTMLInputElement).value)} data-testid="progress-name" /></label>
          <button type="submit" class="btn primary" disabled={!newName.trim() || busy} data-testid="progress-add">{t('pf.add')}</button>
        </form>
      )}
      {x && !stop && <p class="muted small">{t('pf.merge_note')}</p>}
      <div class="row wrap">
        {x && !stop && <button type="button" class="btn primary" disabled={busy} onClick={() => void take('merge')()} data-testid="progress-merge">{own ? t('pf.merge_own') : t('pf.merge', { name: nameHere(x) })}</button>}
        {x && <Sure label={own ? t('settings.backup.replace') : t('pf.replace', { name: nameHere(x) })} ask={t('pf.replace_ask', { name: own ? t('pf.me') : nameHere(x), date: day(file.exportedAt) })} yes={t('pf.replace_yes')} testid="progress-replace" onYes={() => void take('replace')()} />}
        <button type="button" class="btn ghost" onClick={() => onDone(null)} data-testid="progress-cancel">{t('common.cancel')}</button>
      </div>
    </div>
  );
}

/** «Undo the last load», while there is one. `version`: something that changes when a file was loaded. */
export function UndoProgress({ version, onDone }: { version: unknown; onDone: (msg: string) => void }) {
  const [last, setLast] = useState<Awaited<ReturnType<typeof lastProgress>>>(null);
  useEffect(() => void lastProgress().then(setLast), [version]);
  if (!last) return null;
  const name = last.name || t('pf.me');
  return <Sure label={`↩ ${t('pf.undo')}`} ask={t('pf.undo_ask', { name, date: day(last.at) })} yes={t('pf.undo')} testid="progress-undo" onYes={() => void undoProgress().then(() => (setLast(null), onDone(t('pf.undone', { name }))))} />;
}
