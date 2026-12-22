// Renders one chat item. Dialogue lines, the student's lines, narration and the in-chat cards.

import { useContext, useState } from 'preact/hooks';
import { bi, t, cl } from '../i18n';
import { highlight, words } from '../notepad';
import { BilingualText } from './BilingualText';
import { Explainer } from './Explainer';
import { LadderCard } from './LadderCard';
import { PatternCard } from './PatternCard';
import { SpeechControls } from './SpeechControls';
import { PlayContext } from './context';
import { Spoiler } from './Spoiler';
import { StarPhrase } from './StarPhrase';
import { Furi } from './Furigana';
import { WeakReplyCard } from '../replies/ReplyPractice';
import { NotThese } from '../replies/NotThese';
import { OpenerCard } from './OpenerCard';
import { assistShows } from '../app/options';
import type { Item } from '../app/player';
import type { RecallCheck } from '../notepad';

const RATING_ICON = { smooth: '😀', hesitated: '😅', skipped: '⏭' } as const;

export function ChatItem({ item, onNotepadCheck, onOpenerAnswer, awaiting = false }: { item: Item; onNotepadCheck: (id: string, picked: Set<number>) => void; onOpenerAnswer?: (correct: boolean) => void; awaiting?: boolean }) {
  const ctx = useContext(PlayContext);
  const help = assistShows(ctx.assist);
  switch (item.kind) {
    case 'line': {
      const ch = ctx.characters[item.speaker];
      const text = <LineText text={item.text} values={ctx.notepad === 'off' || !help.highlights ? [] : item.notes.map((n) => n.value)} />;
      return (
        <div class={`msg them${awaiting ? ' awaiting' : ''}`}>
          <div class="avatar" aria-hidden="true">{ch?.avatar ?? item.speaker.slice(0, 1)}</div>
          <div class="msg-body">
            <div class="who">
              {ch?.name ?? item.speaker}
              {item.loop && <span class="loop-tag" title={t('loop.hint')}>↻ {t('loop.label')}</span>}
              {ctx.pairReader && <span class="pair-tag">🗣️ {t('pair.reads', { name: ctx.pairReader })}</span>}
            </div>
            <div class="bubble">
              {ctx.notepad === 'recall' && item.notes.length && !item.recall ? (
                <RecallWords id={item.id} text={item.text} onCheck={onNotepadCheck} />
              ) : ctx.lineText === 'tap' ? (
                <Spoiler label={t('spoiler.line')}>{text}</Spoiler>
              ) : (
                text
              )}
            </div>
            <div class="line-tools">
              <SpeechControls text={item.text} />
              <StarPhrase text={item.text} speaker={item.speaker} mine={false} />
              {item.explain && help.explainers && <Explainer k={item.explain} />}
            </div>
            {item.recall && <RecallFeedback check={item.recall} />}
          </div>
        </div>
      );
    }
    case 'narration':
      return (
        <div class={`narration${awaiting ? ' awaiting' : ''}`}>
          <p><Furi text={item.text} /></p>
          {item.explain && help.explainers && <Explainer k={item.explain} />}
        </div>
      );
    case 'buy-time': {
      const who = item.speaker ? (ctx.characters[item.speaker]?.name ?? item.speaker) : '';
      const why = item.why ? (item.why[ctx.supportLang] ?? item.why.en) : '';
      return (
        <div class={`card buy-time ${item.good ? 'good' : 'weak'}`} data-testid="buy-time-result">
          {item.good ? (
            <>
              <strong>🦁 {who ? t('bt.bought.who', { who }) : t('bt.bought')}</strong>
              <p class="small">{t('bt.good')}</p>
            </>
          ) : (
            <>
              <strong>🦁 {t('bt.weak')}</strong>
              <p class="small">{why}</p>
            </>
          )}
        </div>
      );
    }
    case 'nudge':
      return (
        <div class="nudge" data-testid="nudge">
          ⏱ {item.speaker ? t('timer.nudge.who', { who: ctx.characters[item.speaker]?.name ?? item.speaker }) : t('timer.nudge')}
        </div>
      );
    case 'you':
      return (
        <div class="msg me">
          <div class="msg-body">
            <div class="who">
              {item.guess ? t('predict.yourGuess') : t('you')}
              {item.tone && help.toneAfterChoice && <span class={`tone tone-${item.tone}`}>{cl(`tone.${item.tone}`)}</span>}
              {item.stretch && <span class="stretch-tag">⚡ {t('stretch.label')}</span>}
              {item.late && <span class="late-tag">⏱ {t('timer.late')}</span>}
            </div>
            <div class="bubble">
              <Furi text={item.text} />
              {item.rating && <span class="rating" title={t(`speak.${item.rating}`)}>{RATING_ICON[item.rating]}</span>}
              {!item.guess && <StarPhrase text={item.text} mine />}
            </div>
          </div>
        </div>
      );
    case 'ladder':
      return <LadderCard k={item.key} lvl={item.lvl} not={item.not} />;
    case 'not-these':
      return (
        <details class="card ladder" open={help.laddersOpen}>
          <summary>🦁 {t('trap.others')}</summary>
          <NotThese not={item.not} who={item.speaker} />
        </details>
      );
    case 'weak-reply':
      return <WeakReplyCard reply={item.reply} />;
    case 'recall-result':
      return (
        <div class={`card recall-result ${item.correct ? 'good' : 'miss'}`}>
          <p>{item.correct ? `✓ ${t('recall.right')}` : `✗ ${t('recall.wrong')}`}</p>
          <BilingualText value={bi(`note.${item.label}.why`, ctx.supportLang, ctx.packId)} />
        </div>
      );
    case 'game-result':
      return (
        <div class="card game-result">
          🧱 {t('game.result', { pct: Math.round(item.score * 100) })}
          {item.mistakes ? ` · ${t('game.result.mistakes', { n: item.mistakes })}` : ''}
        </div>
      );
    case 'pattern':
      return <PatternCard pattern={item.pattern} framework={item.framework} prediction={item.prediction} />;
    case 'goal':
      return (
        <div class="goal" data-testid="scene-goal">
          🎯 {t('goal.label')}{' '}
          {item.pattern && <strong>{cl(`pattern.${item.pattern}`)}</strong>}
          {item.framework && <span class="muted"> · {cl(`framework.${item.framework}.name`)}</span>}
        </div>
      );
    case 'opener':
      return <OpenerCard opener={item.opener} onAnswer={(c) => onOpenerAnswer?.(c)} />;
    case 'recap':
      return <Recap scenes={item.scenes} notes={item.notes} />;
    case 'level-up':
      return (
        <div class="card level-up">
          🦁 {t('level.up', { band: cl(`band.${item.band}`) })}
        </div>
      );
  }
}

function LineText({ text, values }: { text: string; values: string[] }) {
  let at = 0;
  return (
    <span class="line-text">
      {highlight(text, values).map((s, i) => {
        const start = at;
        at += s.text.length;
        const inner = <Furi text={s.text} start={start} full={text} />;
        return s.mark ? <mark key={i}>{inner}</mark> : <span key={i}>{inner}</span>;
      })}
    </span>
  );
}

/** Notepad recall mode: tap the words you think matter, then check. */
function RecallWords({ id, text, onCheck }: { id: string; text: string; onCheck: (id: string, picked: Set<number>) => void }) {
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const toggle = (i: number) => {
    const next = new Set(picked);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setPicked(next);
  };
  return (
    <span class="recall-words">
      <span class="recall-hint">📝 {t('notepad.recall.hint')}</span>
      <span>
        {words(text).map((w, i) => (
          <button key={i} type="button" class={`word${picked.has(i) ? ' on' : ''}`} onClick={() => toggle(i)}>
            {w}
          </button>
        ))}
      </span>
      <button type="button" class="btn small" onClick={() => onCheck(id, picked)}>
        {t('notepad.recall.check')}
      </button>
    </span>
  );
}

function RecallFeedback({ check }: { check: RecallCheck }) {
  const ctx = useContext(PlayContext);
  return (
    <div class="card recall-feedback">
      {check.hits.length > 0 && <p>✓ {t('notepad.caught')}: {check.hits.map((n) => n.value).join(', ')}</p>}
      {check.missed.map((n) => (
        <div key={n.label} class="missed">
          <p>✗ {t('notepad.missed')}: <mark>{n.value}</mark></p>
          <BilingualText value={bi(`note.${n.label}.why`, ctx.supportLang, ctx.packId)} />
        </div>
      ))}
      {check.extras.length > 0 && <p class="muted">{t('notepad.extras', { words: check.extras.join(', ') })}</p>}
    </div>
  );
}

/** "Story so far": shown when a scene is started directly, so a recall question has its context. */
function Recap({ scenes, notes }: { scenes: string[]; notes: { label: string; value: string }[] }) {
  const ctx = useContext(PlayContext);
  const blurb = bi(`episode.${ctx.episodeId}.blurb`, ctx.supportLang, ctx.packId);
  return (
    <div class="card recap" data-testid="recap">
      <strong>📖 {t('recap.title')}</strong>
      <BilingualText value={blurb} />
      <p class="muted small">{t('recap.scenes', { scenes: scenes.map((s) => cl(`scene.${s}.title`, ctx.packId)).join(' → ') })}</p>
      {notes.length > 0 && (
        <>
          <p class="small">{t('recap.notes')}</p>
          <ul class="recap-notes">
            {notes.map((n) => (
              <li key={n.label}>
                <span class="muted">{cl(`note.${n.label}`, ctx.packId)}:</span> <strong lang={ctx.pack.target}>{n.value}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
