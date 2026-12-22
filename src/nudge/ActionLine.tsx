// The action line (Sam, 22 Dec 2026): every exercise opens with one plain line that says what to do ("Tap the words in
// order, then tap Check."). It also tells the gentle nudge what the student should do next (steps.ts), so a new exercise
// only needs <ActionLine kind="..." /> at its top to have both. Scenes have the step guide instead (nodes/Guide.tsx).

import { t } from '../i18n';

export type ActionKind =
  | 'pick' // read the question, tap an answer
  | 'gap' // tap what fits the gap
  | 'find' // tap the wrong word, or the line with the slip
  | 'correct' // the mistake is found: tap the correction
  | 'pair' // two nearly identical sentences: tap the right one
  | 'many' // tap every one that works, then Check
  | 'build' // tap the words in order, then Check
  | 'phrase' // fill the labelled slots, then Check
  | 'listen' // listen, tap the word
  | 'say' // say it aloud, tap how it went
  | 'spot' // say the corrected sentence, then show the answer
  | 'brief' // read who the email is for, then open it
  | 'email' // an email with a marked gap
  | 'write' // write your own part
  | 'exam' // an exam-style page of questions
  | 'opener' // the passage before a scene
  | 'start' // read the card, then start speaking
  | 'rate' // tap how it went
  | 'read'; // read or listen (the primer's teaching steps)

export const ACTION_ICON: Record<ActionKind, string> = {
  pick: '👆', gap: '✏️', find: '🔍', correct: '✏️', pair: '👆', many: '☑️', build: '🧱', phrase: '🔗', listen: '👂', say: '🗣️', spot: '🗣️', brief: '📋', email: '✉️', write: '✍️', exam: '📝', opener: '📖', start: '🎙️', rate: '👆', read: '👀',
};

/** The button a line names, by its string key. */
const BUTTON: Partial<Record<ActionKind, string>> = { many: 'lesson.check', build: 'game.check', phrase: 'game.check', listen: 'focus.listen.play', spot: 'lesson.spot.show', start: 'focus.talk.start', brief: 'focus.email.start', write: 'focus.models.show' };

/** `text`: the screen's own wording; `button`: the string key of the button the line names, when it is not the usual one. */
export function ActionLine({ kind, text, button = BUTTON[kind] }: { kind: ActionKind; text?: string; button?: string }) {
  return (
    <p class="action-line" data-action={kind} data-testid="action-line">
      <span aria-hidden="true">{ACTION_ICON[kind]} </span>
      {text ?? t(`action.${kind}`, button ? { btn: t(button) } : undefined)}
    </p>
  );
}
