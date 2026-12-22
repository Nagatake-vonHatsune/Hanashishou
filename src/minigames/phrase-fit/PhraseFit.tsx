// Phrase Fit (SPEC 8): fit phrase chunks together to complete a longer sentence
// (for example opener + request + reason + softener). Each slot is labelled with the chunk's job.

import { useMemo, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { BilingualText } from '../../nodes/BilingualText';
import { ActionLine } from '../../nudge/ActionLine';
import { builderScore, shuffle, tileSalt } from '../sentence-builder/logic';
import { joinTiles } from '../../i18n/text';
import type { MinigameModule, MinigameProps } from '../types';
import { check, CHECKS_BEFORE_REVEAL, place, remove, reveal, useBuilder } from '../sentence-builder/useBuilder';
import type { PhraseFitData } from '../../content/types';

function PhraseFit({ data, hint, onDone, say }: MinigameProps<PhraseFitData>) {
  const target = data.chunks;
  const texts = target.map((c) => c.text);
  const sentence = joinTiles(texts);
  const [salt] = useState(tileSalt); // a new chunk order each time the game is shown
  const tiles = useMemo(
    () => shuffle([...texts, ...(data.distractors ?? [])].map((text, id) => ({ id, text })), sentence.length * 31 + salt),
    [sentence, salt],
  );
  const [s, setS] = useBuilder(target.length);
  const textOf = (id: number) => tiles.find((x) => x.id === id)!.text;
  const full = s.slots.every((x) => x !== null);
  const update = (next: typeof s) => {
    setS(next);
    if (next.solved && !s.solved) say(sentence);
  };

  return (
    <div class="game phrase-fit">
      <div class="game-title">{t('game.phrase_fit')}</div>
      {!s.solved && <ActionLine kind="phrase" />}
      {hint && <BilingualText value={hint} class="game-hint" />}
      <ol class="pf-slots">
        {target.map((c, i) => {
          const id = s.slots[i];
          return (
            <li key={i} class={`${id !== null ? 'filled' : s.slots.findIndex((x) => x === null) === i ? 'next' : ''}${s.marks[i] === 'bad' ? ' bad' : s.marks[i] === 'ok' ? ' ok' : ''}`}>
              <span class="pf-role">{t(`chunk.${c.role}`)}</span>
              {id !== null ? (
                <button type="button" class="pf-text link-btn" disabled={s.solved} onClick={() => setS(remove(s, i))} aria-label={t('game.takeBack', { word: textOf(id) })}>{textOf(id)}</button>
              ) : (
                <span class="pf-text">{s.marks[i] === 'bad' ? '✗' : '…'}</span>
              )}
            </li>
          );
        })}
      </ol>
      {!s.solved && (
        <>
          <div class="sb-tiles">
            {tiles.map((tile) => (
              <button key={tile.id} type="button" class={`tile chunk${s.slots.includes(tile.id) ? ' used' : ''}`} disabled={s.slots.includes(tile.id)} onClick={() => setS(place(s, tile.id))}>
                {tile.text}
              </button>
            ))}
          </div>
          <p class="muted small">{s.checks > 0 && !full ? t('game.tryAgain') : t('game.howTo.pf')}</p>
          <div class="row">
            <button type="button" class="btn primary" disabled={!full} onClick={() => update(check(s, texts, textOf))} data-testid="game-check">✓ {t('game.check')}</button>
            {s.checks >= CHECKS_BEFORE_REVEAL && (
              <button type="button" class="btn ghost" onClick={() => update(reveal(s, texts, tiles))} data-testid="game-show">👀 {t('game.showMe')}</button>
            )}
          </div>
        </>
      )}
      {s.solved && (
        <div class="game-done">
          <p>{s.revealed ? t('game.done.revealed') : s.mistakes.length ? t('game.done.mistakes', { n: s.mistakes.length }) : t('game.done.perfect')}</p>
          <p class="pf-sentence">{sentence}</p>
          <div class="row">
            <button type="button" class="btn ghost" onClick={() => say(sentence)}>🔊 {t('speech.replay')}</button>
            <button type="button" class="btn ghost" onClick={() => say(sentence, true)}>🐢 {t('speech.slow')}</button>
            <button type="button" class="btn primary" onClick={() => onDone({ score: builderScore(target.length, s.mistakes.length), mistakes: s.mistakes })}>
              {t('common.continue')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const phraseFit: MinigameModule<PhraseFitData> = {
  type: 'phrase_fit',
  title: 'game.phrase_fit',
  component: PhraseFit,
};
