// What the gentle nudge (nudge.ts) points at in Hanashishou: found from the screen itself, so no exercise has to know about
// it. Always where to act (the whole set of options, the word tiles, Check, Next), never the right answer.

import { t } from '../i18n';
import { getProfile } from '../store';
import { onScreen, startNudge, type NudgeStep } from './nudge';
import type { ActionKind } from './ActionLine';

/** A button's label without its icons: "🔊 Listen" → "Listen", "Continue ▶" → "Continue". */
export const bare = (label: string) => label.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}!?！？)）]+$/gu, '');

const all = (root: ParentNode, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)].filter(onScreen);
const open = (root: ParentNode, sel: string) => all(root, sel).filter((x) => x.querySelector('button:not(:disabled)'))[0] as HTMLElement | undefined;
const pressText = (b: HTMLElement) => t('nudge.next', { btn: bare(b.textContent ?? '') });

/** The buttons that go on once something is answered. */
const NEXT = ['.quiz-feedback .btn.primary', '.game-done .btn.primary', '[data-testid=redo-next]', '[data-testid=reply-next]', '[data-testid=quiz-next]', '[data-testid=focus-next]', '[data-testid=lesson-start]', '[data-testid=lesson-next]', '[data-testid=email-write]', '[data-testid=focus-next-unit]'].map((s) => `${s}:not(:disabled)`).join(', ');

/** Tiles to place, then Check: the bank while words are left out, Check once it can be pressed. */
function tilesStep(root: ParentNode, chars: number): NudgeStep | null {
  const check = all(root, '[data-testid=game-check]:not(:disabled), [data-testid=lc-order-done]:not(:disabled)')[0];
  if (check) return { els: [check], text: t('nudge.build_check', { btn: bare(check.textContent ?? '') }), chars };
  const bank = open(root, '.sb-tiles');
  if (!bank) return null;
  const placed = all(root, '.sb-word.placed, .tile.placed, .pf-slots .filled').length > 0;
  return { els: [bank], text: t(placed ? 'nudge.build_more' : root.querySelector('.pf-slots') ? 'nudge.phrase' : 'nudge.build'), chars };
}

/** A scene: the line to read and the replies are outlined together, and the tip sits under the header, off both. */
function sceneStep(play: HTMLElement): NudgeStep | null {
  const bar = play.querySelector<HTMLElement>('.action-bar');
  if (!bar) return null;
  const lines = all(play, '.msg.awaiting .bubble, .narration.awaiting');
  const chars = bar.innerText.length + lines.reduce((n, l) => n + l.innerText.length, 0);
  const at = 'top' as const;
  const kind = play.querySelector<HTMLElement>('[data-testid=guide]')?.dataset.kind ?? '';
  // Practising a reply that did not work: its questions sit in the conversation or in the bar.
  const practice = open(play, '.reply-practice .quiz-options');
  if (practice) return { els: [practice], text: t('nudge.pick'), chars, at };
  const again = all(play, '.reply-practice [data-testid=reply-next]')[0];
  if (again) return { els: [again], text: pressText(again), chars, at };
  const opener = open(play, '.opener .choices');
  if (opener) return { els: [opener], text: t('nudge.opener'), chars: chars + (play.querySelector<HTMLElement>('.opener')?.innerText.length ?? 0), at };
  const choices = open(bar, '.choices');
  if (choices) {
    const tip = kind === 'recall' ? 'nudge.recall' : kind === 'predict' ? 'nudge.predict' : lines.length ? 'nudge.reply' : 'nudge.first';
    return { els: kind === 'predict' ? [choices] : [...lines, choices], text: t(tip), chars, at };
  }
  const rate = open(bar, '.speak .rate');
  if (rate) return { els: [rate], text: t('nudge.say'), chars, at };
  const next = all(bar, NEXT)[0];
  if (next) return { els: [next], text: pressText(next), chars, at };
  const quiz = open(bar, '.quiz-options');
  if (quiz) return { els: [quiz], text: t('nudge.pick'), chars, at };
  const tiles = tilesStep(bar, chars);
  if (tiles) return { ...tiles, at };
  const go = all(bar, '[data-testid=continue], [data-testid=next-scene], [data-testid=finish]')[0];
  return go ? { els: [...lines, go], text: lines.length ? t('nudge.continue', { btn: bare(go.textContent ?? '') }) : pressText(go), chars, at } : null;
}

/** Free talk: the ideas to say, with the button for more help named while there is more to give. */
function talkStep(turn: HTMLElement): NudgeStep | null {
  const ideas = open(turn, '.arena-ideas, .card-kicker + .chips');
  if (!ideas) return null;
  const help = all(turn, '[data-testid=arena-help]')[0];
  const heard = [...document.querySelectorAll<HTMLElement>('[data-testid=arena-them] .bubble')].pop();
  const text = help ? t('nudge.talk_help', { btn: bare(help.textContent ?? '') }) : t('nudge.talk');
  return { els: [ideas], text, chars: turn.innerText.length + (heard?.innerText.length ?? 0) };
}

/** Role-play: say the part, with the button for more help named while it is there; then the listening question. */
function rolePlayStep(now: HTMLElement): NudgeStep | null {
  const chars = now.innerText.length;
  const finish = all(now, '[data-testid=rp-finish]')[0];
  if (finish) return { els: [finish], text: pressText(finish), chars };
  const options = open(now, '.quiz-options');
  if (options) return { els: [options], text: t('nudge.pick'), chars };
  const said = all(now, '[data-testid=rp-said]')[0];
  if (!said) return null;
  const btn = bare(said.textContent ?? '');
  const help = all(now, '[data-testid=rp-help]')[0];
  if (help) return { els: [said, help], text: t('nudge.roleplay_help', { btn, help: bare(help.textContent ?? '') }), chars };
  return { els: [said], text: btn === t('roleplay.said') ? t('nudge.roleplay', { btn }) : pressText(said), chars };
}

export function nextStep(root: ParentNode = document): NudgeStep | null {
  // The first visit's Home: the way in.
  const start = all(root, '.home-first .menu .btn.primary')[0];
  if (start) return { els: [start], text: t('nudge.start'), chars: 0 };
  const play = all(root, '.play')[0];
  if (play) return sceneStep(play);
  const turn = all(root, '[data-testid=arena-turn]')[0];
  if (turn) return talkStep(turn);
  const role = all(root, '.rp-now')[0];
  if (role) return rolePlayStep(role);
  // The last line on the screen is the step the student is at.
  const line = all(root, '[data-action]').pop();
  const scope = line?.closest<HTMLElement>('.screen') ?? all(root, '.screen')[0];
  if (!scope) return null;
  const chars = scope.innerText.length;
  const step = (el: HTMLElement | undefined, text: string, clear?: HTMLElement[]): NudgeStep | null => (el ? { els: [el], text, chars, ...(clear ? { clear } : {}) } : null);

  const sure = all(scope, '.lc-sure .row')[0];
  if (sure) return step(sure, t('lc.sure.q'));
  const next = all(scope, NEXT)[0];
  if (next) return step(next, pressText(next));
  switch (line?.dataset.action as ActionKind | undefined) {
    case undefined:
    case 'write': // thinking what to write takes as long as it takes
      return null;
    case 'build':
    case 'phrase':
      return tilesStep(scope, chars);
    case 'find':
      return step(open(scope, '.focus-tokens, .lesson-lines'), t('nudge.find'));
    case 'many': {
      const check = all(scope, '[data-testid=lesson-check]:not(:disabled)')[0];
      return check ? step(check, t('nudge.many_check', { btn: bare(check.textContent ?? '') })) : step(open(scope, '.quiz-options'), t('nudge.many'));
    }
    case 'listen': {
      const play = all(scope, '[data-testid=focus-listen], [data-testid=kana-listen], [data-testid=exam-play]:not(:disabled)')[0];
      const options = open(scope, '.quiz-options');
      return play && options ? { els: [play, options], text: t('nudge.listen', { btn: bare(play.textContent ?? '') }), chars } : null;
    }
    case 'spot': {
      const show = all(scope, '[data-testid=lesson-show]')[0];
      return show ? step(show, pressText(show)) : step(open(scope, '.rate'), t('nudge.say'));
    }
    case 'say':
      return step(open(scope, '.quiz-options, .rate'), t('nudge.say'));
    case 'rate':
      return step(open(scope, '.rate'), t('nudge.rate'));
    case 'brief':
    case 'start': {
      const start = all(scope, '[data-testid=talk-start], [data-testid=lesson-talk-start], [data-testid=email-start]')[0];
      return start ? step(start, pressText(start)) : null;
    }
    case 'read': {
      const on = all(scope, '[data-testid=primer-next]')[0];
      return on ? step(on, pressText(on)) : null;
    }
    case 'exam': {
      // The first question on the page still without an answer, then Next.
      const q = open(scope, '.exam-q .quiz-options');
      const go = all(scope, '[data-testid=exam-next]:not(:disabled), [data-testid=exam-finish]:not(:disabled)')[0];
      return q ? step(q, t('nudge.pick')) : step(go, go ? pressText(go) : '');
    }
    case 'pair':
      return step(open(scope, '.quiz-options'), t('nudge.pair'));
    default: {
      const unsure = all(scope, '[data-testid=lc-unsure]')[0];
      const options = open(scope, '.quiz-options, .lc-options');
      return step(options, unsure ? t('nudge.unsure', { btn: bare(unsure.textContent ?? '') }) : t('nudge.pick'));
    }
  }
}

/**
 * No tips: switched off, in class view or a step of a class lesson (the teacher sets the pace), two students reading a
 * scene to each other, or against a clock (a timed test, the conversation timer, a speaking timer, the buy-time card).
 */
export function nudgeOff(): boolean {
  if (getProfile().settings.nudge === false) return true;
  // data-no-nudge: any screen can ask for quiet (no help wanted, or its own guidance).
  return onScreen(document.querySelector('.focus-class, .class-chip, .pair-banner, .exam-timer, .timer-bar, .focus-speaking, .qte, [data-no-nudge]'));
}

export const watchForPauses = () => startNudge({ step: () => nextStep(), off: nudgeOff, closeLabel: () => t('nudge.close') });
