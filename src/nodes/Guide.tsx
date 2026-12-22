// Step guide (the instruction / situation / choice pattern used in Japanese language tests): every step in a
// scene says what to do, sets the situation, and offers ❓ for a fuller explanation in the student's own
// language. Settings → Instructions: Full (everything shown, plus the instruction in the language being
// learnt), Standard (instruction and situation), Minimal (an icon and a word; ❓ reveals the rest).
// The guide itself is always one line, so the conversation and the replies keep the screen; the explanation
// opens on ❓ (and by itself the first time a kind of step is met, on Full).
// Above it (Full and Standard) the path of a turn: 1 the scene, 2 their line, 3 your turn, with the step the student is
// at marked, so it is always clear what to read and when to act. What to read is outlined in the conversation.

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

/** The path of a turn, and where each kind of step sits on it (3: all done). */
const PATH = ['scene', 'line', 'turn'] as const;
export const pathStep = (kind: GuideKind): number => (kind === 'start' || kind === 'predict' ? 0 : kind === 'continue' ? 1 : kind === 'end' ? 3 : 2);

function Path({ kind }: { kind: GuideKind }) {
  const at = pathStep(kind);
  return (
    <ol class="guide-path" aria-label={t('guide.path')} data-testid="guide-path">
      {PATH.map((p, i) => (
        <li key={p} class={i < at ? 'done' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}>
          <span class="guide-n" aria-hidden="true">{i < at ? '✓' : i + 1}</span> {t(`guide.path.${p}`)}
        </li>
      ))}
    </ol>
  );
}

/**
 * `who`: the person whose line is being answered. `said`: the screen already says what to do (the opener's question
 * waits above), so the guide shows only the path.
 */
export function Guide({ kind, situation, who, said = false }: { kind: GuideKind; situation?: string; who?: string; said?: boolean }) {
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
  const learnt = settings.targetLang !== settings.uiLang;
  // When the student speaks first there is no line to answer: the instruction points at the scene instead.
  const key = kind === 'choose' && !who ? 'guide.choose.first' : `guide.${kind}.do`;
  // "Start" and "Continue" come up at every line: after the first time they are the path and one quiet line.
  if ((kind === 'continue' || kind === 'start') && (!first || said)) {
    if (level === 'minimal') return null;
    return (
      <div class={`guide guide-${level} guide-quiet`} data-testid="guide" data-kind={kind}>
        <Path kind={kind} />
        {!said && level === 'full' && <p class="guide-do">{t(key)}</p>}
      </div>
    );
  }
  return (
    <div class={`guide guide-${level}${open ? ' open' : ''}`} data-testid="guide" data-kind={kind}>
      {level !== 'minimal' && <Path kind={kind} />}
      <div class="guide-row">
        <span class="guide-icon" aria-hidden="true">{ICON[kind]}</span>
        <span class="guide-do">
          <strong>{t(`guide.${kind}.short`)}</strong>
          {level !== 'minimal' && <span class="guide-what"> · {t(key, who ? { who } : undefined)}</span>}
        </span>
        <button type="button" class={`icon-btn guide-help${open ? ' on' : ''}`} aria-expanded={open} aria-label={t('guide.help')} title={t('guide.help')} data-testid="guide-help" onClick={() => setOpen(!open)}>❓</button>
      </div>
      {open && (
        <div class="guide-more" data-testid="guide-more" tabIndex={0} role="region" aria-label={t('guide.help')}>
          {level === 'full' && learnt && <p class="muted small" lang={settings.targetLang}>{tIn(settings.targetLang, key, who ? { who } : undefined)}</p>}
          {situation && <p class="guide-sit">📍 {situation}</p>}
          <p>{t(`guide.${kind}.more`)}</p>
        </div>
      )}
    </div>
  );
}
