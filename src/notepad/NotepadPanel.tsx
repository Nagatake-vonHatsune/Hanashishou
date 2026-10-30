import { useContext } from 'preact/hooks';
import { bi, t } from '../i18n';
import { PlayContext } from '../nodes/context';
import type { Note, NotepadMode } from '.';

/** Side panel on wide screens, slide-up sheet on phones. */
export function NotepadPanel({ notes, mode, open, onClose }: { notes: Note[]; mode: NotepadMode; open: boolean; onClose: () => void }) {
  const ctx = useContext(PlayContext);
  return (
    <aside class={`notepad${open ? ' open' : ''}`} aria-label={t('notepad.title')}>
      <div class="notepad-head">
        <strong>📝 {t('notepad.title')}</strong>
        <span class="muted">{t(`notepad.mode.${mode}`)}</span>
        <button type="button" class="icon-btn close" aria-label={t('common.close')} onClick={onClose}>✕</button>
      </div>
      {notes.length === 0 ? (
        <p class="muted">{mode === 'recall' ? t('notepad.empty.recall') : t('notepad.empty.assist')}</p>
      ) : (
        <dl>
          {notes.map((n) => {
            const label = bi(`note.${n.label}`, ctx.supportLang, ctx.packId);
            return (
              <div key={n.label + n.value} class="note">
                <dt>
                  {label.en}
                  {label.support && !label.placeholder && <span class="support"> · {label.support}</span>}
                </dt>
                <dd>{n.value}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </aside>
  );
}
