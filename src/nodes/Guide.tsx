// Step guide (the instruction / situation / choice pattern used in Japanese language tests): every step in a
// scene says what to do, sets the situation, and offers ❓ for a fuller explanation in the student's own
// language. Settings → Instructions: Full (everything shown, plus the instruction in the language being
// learnt), Standard (instruction and situation), Minimal (an icon and a word; ❓ reveals the rest).
// The guide itself is always one line, so the conversation and the replies keep the screen; the explanation
// opens on ❓ (and by itself the first time a kind of step is met, on Full).

import { useEffect, useState } from 'preact/hooks';
import { update } from '../store';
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
  // The explanation opens by itself only the first time a kind of step is met (Full instructions); after that
  // the guide is one line, like a minigame's instruction, and ❓ brings the explanation back.
  const [first] = useState(() => level === 'full' && !(settings.guideSeen ?? []).includes(kind));
  // On a short screen (a phone held sideways) the explanation would push the replies away: there it waits for ❓.
  const [open, setOpen] = useState(() => first && (typeof window === 'undefined' || window.innerHeight >= 520));
  useEffect(() => {
    if (first) update('settings', (s) => ((s.guideSeen ?? []).includes(kind) ? s : { ...s, guideSeen: [...(s.guideSeen ?? []), kind] }));
  }, []);
  // "Start" and "Continue" explain themselves: shown once (Full), then not at all.
  if ((kind === 'continue' || kind === 'start') && !first) return null;
  const learnt = settings.targetLang !== settings.uiLang;
  return (
    <div class={`guide guide-${level}${open ? ' open' : ''}`} data-testid="guide" data-kind={kind}>
      <div class="guide-row">
        <span class="guide-icon" aria-hidden="true">{ICON[kind]}</span>
        <span class="guide-do">
          <strong>{t(`guide.${kind}.short`)}</strong>
          {level !== 'minimal' && <span class="guide-what"> · {t(`guide.${kind}.do`)}</span>}
        </span>
        <button type="button" class={`icon-btn guide-help${open ? ' on' : ''}`} aria-expanded={open} aria-label={t('guide.help')} title={t('guide.help')} data-testid="guide-help" onClick={() => setOpen(!open)}>❓</button>
      </div>
      {open && (
        <div class="guide-more" data-testid="guide-more" tabIndex={0} role="region" aria-label={t('guide.help')}>
          {level === 'full' && learnt && <p class="muted small" lang={settings.targetLang}>{tIn(settings.targetLang, `guide.${kind}.do`)}</p>}
          {situation && <p class="guide-sit">📍 {situation}</p>}
          <p>{t(`guide.${kind}.more`)}</p>
        </div>
      )}
    </div>
  );
}
