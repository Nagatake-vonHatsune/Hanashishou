// Sentence Builder (SPEC 8): assemble a sentence from word tiles, front to back.

import { useMemo, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { plain, tiles as splitTiles } from '../../i18n/text';
import { BilingualText } from '../../nodes/BilingualText';
import { ActionLine } from '../../nudge/ActionLine';
import { Furi } from '../../nodes/Furigana';
import { builderScore, makeTiles, tileSalt } from './logic';
import { check, CHECKS_BEFORE_REVEAL, place, remove, reveal, useBuilder } from './useBuilder';
import type { MinigameModule, MinigameProps } from '../types';
import type { SentenceBuilderData } from '../../content/types';

function SentenceBuilder({ data, hint, onDone, say }: MinigameProps<SentenceBuilderData>) {
  const target = useMemo(() => splitTiles(data.target), [data.target]);
  const spoken = plain(data.target);
  // Tile order: fixed while the game is on screen, new each time it is shown again (no memorising where words sat).
  const [salt] = useState(tileSalt);
  const tiles = useMemo(() => makeTiles(data.target, data.distractors, data.target.length * 7919 + salt), [data.target, data.distractors, salt]);
  const [s, setS] = useBuilder(target.length);
  const textOf = (id: number) => tiles.find((x) => x.id === id)!.text;
  const full = s.slots.every((x) => x !== null);
  const update = (next: typeof s) => {
    setS(next);
    if (next.solved && !s.solved) say(spoken);
  };

  return (
    <div class="game sentence-builder">
      {!data.dictation && <div class="game-title">{t('game.sentence_builder')}</div>}
      {!s.solved && !data.dictation && <ActionLine kind="build" />}
      {hint && <BilingualText value={hint} class="game-hint" />}
      <div class={`sb-answer${s.solved ? ' done' : ''}`} aria-live="polite" data-testid="sb-answer">
        {s.slots.map((id, i) =>
          id !== null ? (
            <button key={i} type="button" class={`sb-word placed${s.marks[i] === 'ok' ? ' ok' : ''}`} disabled={s.solved} onClick={() => setS(remove(s, i))} aria-label={t('game.takeBack', { word: textOf(id) })}>
              <Furi text={textOf(id)} />
            </button>
          ) : (
            <span key={i} class={`sb-slot${s.marks[i] === 'bad' ? ' bad' : ''}`} aria-label={s.marks[i] === 'bad' ? t('game.slotWrong') : undefined}>{s.marks[i] === 'bad' ? '✗' : ''}</span>
          ),
        )}
      </div>
      {!s.solved && (
        <>
          <div class="sb-tiles">
            {tiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                class={`tile${s.slots.includes(tile.id) ? ' used' : ''}`}
                disabled={s.slots.includes(tile.id)}
                onClick={() => setS(place(s, tile.id))}
                data-tile={tile.text}
              >
                <Furi text={tile.text} />
              </button>
            ))}
          </div>
          <p class="muted small">{s.checks > 0 && !full ? t('game.tryAgain') : t('game.howTo')}</p>
          <div class="row">
            <button type="button" class="btn primary" disabled={!full} onClick={() => update(check(s, target, textOf))} data-testid="game-check">✓ {t('game.check')}</button>
            {s.checks >= CHECKS_BEFORE_REVEAL && (
              <button type="button" class="btn ghost" onClick={() => update(reveal(s, target, tiles))} data-testid="game-show">👀 {t('game.showMe')}</button>
            )}
          </div>
        </>
      )}
      {s.solved && (
        <div class="game-done">
          <p>{s.revealed ? t('game.done.revealed') : s.mistakes.length ? t('game.done.mistakes', { n: s.mistakes.length }) : t('game.done.perfect')}</p>
          <div class="row">
            <button type="button" class="btn ghost" onClick={() => say(spoken)}>🔊 {t('speech.replay')}</button>
            <button type="button" class="btn ghost" onClick={() => say(spoken, true)}>🐢 {t('speech.slow')}</button>
            <button type="button" class="btn primary" onClick={() => onDone({ score: builderScore(target.length, s.mistakes.length), mistakes: s.mistakes })}>
              {t('common.continue')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const sentenceBuilder: MinigameModule<SentenceBuilderData> = {
  type: 'sentence_builder',
  title: 'game.sentence_builder',
  component: SentenceBuilder,
};
