// Vocabulary Trainer as a short in-scene minigame (SPEC 8.1). Words are added to the deck and scheduled.

import { useMemo } from 'preact/hooks';
import { addToDeck, recordAnswer } from '../../vocab/deck';
import { VocabQuiz } from '../../vocab/VocabQuiz';
import { t } from '../../i18n';
import type { MinigameModule, MinigameProps } from '../types';
import type { VocabQuizData } from '../../content/types';

function VocabQuizGame({ data, pack, supportLang, onDone, say }: MinigameProps<VocabQuizData>) {
  const items = useMemo(
    () => data.words.slice(0, data.count ?? data.words.length).map((word) => ({ word, packId: pack.id, card: pack.vocab[word] })),
    [data],
  );
  return (
    <div class="game">
      <div class="game-title">{t('game.vocab_quiz')}</div>
      <VocabQuiz
        items={items}
        all={pack.vocab}
        mode="mixed"
        supportLang={supportLang}
        say={(w) => say(w)}
        onAnswer={(a) => {
          addToDeck(a.word, a.packId);
          recordAnswer(a.word, a.packId, a.mode, a.correct, { levelSignal: false }); // the scene records the minigame signal
        }}
        onDone={(answers) =>
          onDone({
            score: answers.filter((a) => a.correct).length / Math.max(1, answers.length),
            mistakes: answers.filter((a) => !a.correct).map((a) => ({ expected: a.word, got: a.mode })),
          })
        }
      />
    </div>
  );
}

export const vocabQuiz: MinigameModule<VocabQuizData> = {
  type: 'vocab_quiz',
  title: 'game.vocab_quiz',
  component: VocabQuizGame,
};
