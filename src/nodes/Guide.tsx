// Step guide (the instruction / situation / choice pattern used in Japanese language tests): every step in a
// scene says what to do, sets the situation, and offers ❓ for a fuller explanation in the student's own
// language. Settings → Instructions: Full (everything shown, plus the instruction in the language being
// learnt), Standard (instruction and situation), Minimal (an icon and a word; ❓ reveals the rest).

import { useState } from 'preact/hooks';
import { useProfile } from '../app/hooks';
import { t, tIn } from '../i18n';

export type GuideKind =
  | 'start' | 'continue' | 'choose' | 'recall' | 'predict' | 'speak' | 'end'
  | 'game.sentence_builder' | 'game.phrase_fit' | 'game.vocab_quiz';

const ICON: Record<GuideKind, string> = {
  start: '▶', continue: '👆', choose: '💬', recall: '🧠', predict: '🔮', speak: '🗣️', end: '🏁',
  'game.sentence_builder': '🧱', 'game.phrase_fit': '🔗', 'game.vocab_quiz': '🃏',
};

export function Guide({ kind, situation }: { kind: GuideKind; situation?: string }) {
  const { settings } = useProfile();
  const level = settings.guidance ?? 'full';
  const [open, setOpen] = useState(level === 'full');
  // "Continue" is self-explanatory once a student has the hang of it: only Full mode spells it out.
  if (kind === 'continue' && level !== 'full') return null;
  const learnt = settings.targetLang !== settings.uiLang;
  return (
    <div class={`guide guide-${level}`} data-testid="guide" data-kind={kind}>
      <div class="guide-row">
        <span class="guide-icon" aria-hidden="true">{ICON[kind]}</span>
        <strong class="guide-do">{level === 'minimal' ? t(`guide.${kind}.short`) : t(`guide.${kind}.do`)}</strong>
        <button type="button" class={`icon-btn guide-help${open ? ' on' : ''}`} aria-expanded={open} aria-label={t('guide.help')} title={t('guide.help')} data-testid="guide-help" onClick={() => setOpen(!open)}>❓</button>
      </div>
      {level === 'full' && learnt && <p class="guide-learnt muted small" lang={settings.targetLang}>{tIn(settings.targetLang, `guide.${kind}.do`)}</p>}
      {situation && (level !== 'minimal' || open) && <p class="guide-sit">📍 {situation}</p>}
      {open && <p class="guide-more" data-testid="guide-more">{t(`guide.${kind}.more`)}</p>}
    </div>
  );
}
