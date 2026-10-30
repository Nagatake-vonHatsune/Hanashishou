// Phrase Fit (SPEC 8): fit phrase chunks together to complete a longer sentence
// (for example opener + request + reason + softener). Each slot is labelled with the chunk's job.

import { useMemo, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { BilingualText } from '../../nodes/BilingualText';
import { builderScore, shuffle } from '../sentence-builder/logic';
import { joinTiles } from '../../i18n/text';
import type { MinigameModule, MinigameProps, Mistake } from '../types';
import type { PhraseFitData } from '../../content/types';

function PhraseFit({ data, hint, onDone, say }: MinigameProps<PhraseFitData>) {
  const target = data.chunks;
  const sentence = joinTiles(target.map((c) => c.text));
  const tiles = useMemo(
    () => shuffle([...target.map((c) => c.text), ...(data.distractors ?? [])].map((text, id) => ({ id, text })), sentence.length * 31),
    [sentence],
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [shake, setShake] = useState<number | null>(null);
  const done = placed.length === target.length;

  const tap = (id: number, text: string) => {
    if (done || placed.includes(id)) return;
    const expected = target[placed.length].text;
    if (text === expected) {
      const next = [...placed, id];
      setPlaced(next);
      if (next.length === target.length) say(sentence);
    } else {
      setMistakes((m) => [...m, { expected, got: text }]);
      setShake(id);
      setTimeout(() => setShake(null), 400);
    }
  };

  return (
    <div class="game phrase-fit">
      <div class="game-title">{t('game.phrase_fit')}</div>
      {hint && <BilingualText value={hint} class="game-hint" />}
      <ol class="pf-slots">
        {target.map((c, i) => (
          <li key={i} class={placed[i] !== undefined ? 'filled' : i === placed.length ? 'next' : ''}>
            <span class="pf-role">{t(`chunk.${c.role}`)}</span>
            <span class="pf-text">{placed[i] !== undefined ? c.text : '…'}</span>
          </li>
        ))}
      </ol>
      {!done && (
        <div class="sb-tiles">
          {tiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              class={`tile chunk${placed.includes(tile.id) ? ' used' : ''}${shake === tile.id ? ' shake' : ''}`}
              disabled={placed.includes(tile.id)}
              onClick={() => tap(tile.id, tile.text)}
            >
              {tile.text}
            </button>
          ))}
        </div>
      )}
      {done && (
        <div class="game-done">
          <p>{mistakes.length ? t('game.done.mistakes', { n: mistakes.length }) : t('game.done.perfect')}</p>
          <p class="pf-sentence">{sentence}</p>
          <div class="row">
            <button type="button" class="btn ghost" onClick={() => say(sentence)}>🔊 {t('speech.replay')}</button>
            <button type="button" class="btn ghost" onClick={() => say(sentence, true)}>🐢 {t('speech.slow')}</button>
            <button type="button" class="btn primary" onClick={() => onDone({ score: builderScore(target.length, mistakes.length), mistakes })}>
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
