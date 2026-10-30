// Sentence Builder (SPEC 8): assemble a sentence from word tiles, from the front or from the back.

import { useMemo, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { plain, tiles as splitTiles } from '../../i18n/text';
import { BilingualText } from '../../nodes/BilingualText';
import { builderScore, expectedNext, makeTiles } from './logic';
import type { MinigameModule, MinigameProps, Mistake } from '../types';
import type { SentenceBuilderData } from '../../content/types';

function SentenceBuilder({ data, hint, onDone, say }: MinigameProps<SentenceBuilderData>) {
  const target = useMemo(() => splitTiles(data.target), [data.target]);
  const spoken = plain(data.target);
  const tiles = useMemo(() => makeTiles(data.target, data.distractors), [data.target, data.distractors]);
  const [placed, setPlaced] = useState<number[]>([]); // tile ids in the order they were placed
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const done = placed.length === target.length;
  const back = data.direction === 'back';

  const tap = (id: number, text: string) => {
    if (done || placed.includes(id)) return;
    const expected = expectedNext(target, placed.length, data.direction)!;
    if (text === expected) {
      const next = [...placed, id];
      setPlaced(next);
      if (next.length === target.length) say(spoken);
    } else {
      setMistakes((m) => [...m, { expected, got: text }]);
      setShake(id);
      setTimeout(() => setShake(null), 400);
    }
  };

  const textOf = (id: number) => tiles.find((x) => x.id === id)!.text;
  const placedWords = placed.map(textOf);
  const slots = back
    ? [...Array(target.length - placed.length).fill(null), ...[...placedWords].reverse()]
    : [...placedWords, ...Array(target.length - placed.length).fill(null)];

  return (
    <div class="game sentence-builder">
      <div class="game-title">
        {t('game.sentence_builder')} · {back ? t('game.sentence_builder.back') : t('game.sentence_builder.front')}
      </div>
      {hint && <BilingualText value={hint} class="game-hint" />}
      <div class={`sb-answer${done ? ' done' : ''}`} aria-live="polite">
        {slots.map((w, i) => (
          <span key={i} class={w ? 'sb-word' : 'sb-slot'}>
            {w ?? ''}
          </span>
        ))}
      </div>
      {!done && (
        <div class="sb-tiles">
          {tiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              class={`tile${placed.includes(tile.id) ? ' used' : ''}${shake === tile.id ? ' shake' : ''}`}
              disabled={placed.includes(tile.id)}
              onClick={() => tap(tile.id, tile.text)}
              data-tile={tile.text}
            >
              {tile.text}
            </button>
          ))}
        </div>
      )}
      {done && (
        <div class="game-done">
          <p>{mistakes.length ? t('game.done.mistakes', { n: mistakes.length }) : t('game.done.perfect')}</p>
          <div class="row">
            <button type="button" class="btn ghost" onClick={() => say(spoken)}>🔊 {t('speech.replay')}</button>
            <button type="button" class="btn ghost" onClick={() => say(spoken, true)}>🐢 {t('speech.slow')}</button>
            <button type="button" class="btn primary" onClick={() => onDone({ score: builderScore(target.length, mistakes.length), mistakes })}>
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
