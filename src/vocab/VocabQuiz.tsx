// One run of vocabulary questions. Used by the Vocabulary screen (daily review) and the in-scene minigame.

import { useMemo, useState } from 'preact/hooks';
import { bi, t } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import { getProfile } from '../store';
import { questionFor, seededRng, type ModeChoice, type Question } from './quiz';
import type { VocabCard } from '../content/types';

export interface QuizItem {
  word: string;
  packId: string;
  card: VocabCard;
}

export interface QuizAnswer {
  word: string;
  packId: string;
  mode: Question['mode'];
  correct: boolean;
}

export function VocabQuiz({
  items,
  all,
  mode,
  supportLang,
  onAnswer,
  onDone,
  say,
  single = false,
}: {
  items: QuizItem[];
  all: Record<string, VocabCard>;
  mode: ModeChoice;
  supportLang: string;
  onAnswer: (a: QuizAnswer) => void;
  onDone: (answers: QuizAnswer[]) => void;
  say?: (text: string) => void;
  single?: boolean; // one question at a time inside another flow (warm-up): no "1 of 1", and the button says Next
}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const seed = useMemo(() => Date.now() % 100000, []);
  const item = items[i];
  const q = useMemo(
    () => item && questionFor(item.word, item.card, mode, all, getProfile().vocabStats, seededRng(seed + i * 7919)),
    [i, item?.word, mode],
  );
  if (!item || !q) return null;

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const a: QuizAnswer = { word: item.word, packId: item.packId, mode: q.mode, correct: k === q.answer };
    setAnswers((prev) => [...prev, a]);
    onAnswer(a);
  };
  const next = () => {
    if (i + 1 >= items.length) {
      onDone(answers);
      return;
    }
    setPicked(null);
    setI(i + 1);
  };
  const correct = picked === q.answer;

  return (
    <div class="quiz" data-testid="quiz">
      <div class="quiz-head">
        <span class="chip">{t(`vocab.mode.${q.mode}`)}</span>
        {!single && <span class="muted small">{t('vocab.progress', { n: i + 1, total: items.length })}</span>}
      </div>
      <p class="quiz-prompt">{t(`vocab.q.${q.mode}`, { word: item.word })}</p>
      {q.sentence && <p class="quiz-sentence">{q.sentence}</p>}
      <div class="quiz-options">
        {q.options.map((o, k) => (
          <button
            key={k}
            type="button"
            class={`quiz-option${picked !== null && k === q.answer ? ' right' : ''}${picked === k && k !== q.answer ? ' wrong' : ''}`}
            onClick={() => choose(k)}
            disabled={picked !== null}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div class={`card quiz-feedback ${correct ? 'good' : 'miss'}`}>
          <p class="verdict">{correct ? `✓ ${t('vocab.right')}` : `✗ ${t('vocab.wrong')}`}</p>
          <p>{q.explain}</p>
          <div class="quiz-word">
            <strong>{item.word}</strong>
            {say && (
              <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(item.word)}>🔊</button>
            )}
          </div>
          <BilingualText value={bi(`vocab.${item.word}.meaning`, supportLang, item.packId)} />
          <button type="button" class="btn primary wide" onClick={next} data-testid="quiz-next">
            {i + 1 >= items.length && !single ? t('vocab.finish') : t('common.next')}
          </button>
        </div>
      )}
    </div>
  );
}
