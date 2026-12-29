// One run of vocabulary questions. Used by the Vocabulary screen (daily review) and the in-scene minigame.

import { classAnswer } from '../classlog';
import { useMemo, useState } from 'preact/hooks';
import { bi, packOfKey, t } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import { SharedMeanings } from './SharedMeanings';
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
  branch = true,
}: {
  items: QuizItem[];
  all: Record<string, VocabCard>;
  mode: ModeChoice;
  supportLang: string;
  onAnswer: (a: QuizAnswer) => void;
  onDone: (answers: QuizAnswer[]) => void;
  say?: (text: string) => void;
  single?: boolean; // one question at a time inside another flow (warm-up): no "1 of 1", and the button says Next
  branch?: boolean; // offer a short practice on the words of a missed question (off inside that practice)
}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [practice, setPractice] = useState<QuizItem[] | null>(null); // a short branch practice in progress
  const [missed, setMissed] = useState<string[]>([]); // words to practise again at the end
  const [ending, setEnding] = useState(false);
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
    if (k !== q.answer) setMissed((m) => [...new Set([...m, ...practiceWords(item, q.options, all).map((x) => x.word)])]);
    const a: QuizAnswer = { word: item.word, packId: item.packId, mode: q.mode, correct: k === q.answer };
    setAnswers((prev) => [...prev, a]);
    onAnswer(a);
    classAnswer({ id: `vocab:${item.word}`, ok: a.correct, text: item.word, answer: q.options[k], ...(q.options[q.answer] !== item.word ? { right: q.options[q.answer] } : {}) });
  };
  const next = () => {
    if (i + 1 >= items.length) {
      // once more at the end: offer the words missed in this round before finishing
      if (branch && !single && missed.length && !ending) {
        setEnding(true);
        return;
      }
      onDone(answers);
      return;
    }
    setPicked(null);
    setI(i + 1);
  };
  const correct = picked === q.answer;

  if (practice) {
    return (
      <div class="quiz-branch" data-testid="quiz-branch">
        <p class="chip">🔁 {t('vocab.branch.title', { n: practice.length })}</p>
        <VocabQuiz items={practice} all={all} mode="mixed" supportLang={supportLang} onAnswer={() => {}} onDone={() => setPractice(null)} say={say} branch={false} />
      </div>
    );
  }

  if (ending) {
    const end = practiceSet(itemsFor(missed, all));
    return (
      <div class="card quiz-end" data-testid="quiz-end">
        <p><strong>{t('vocab.branch.endTitle')}</strong></p>
        <p class="muted small">{t('vocab.branch.endText', { words: missed.join(', ') })}</p>
        <div class="row">
          {end.length > 0 && <button type="button" class="btn primary" data-testid="quiz-end-practise" onClick={() => { setMissed([]); setPractice(end); }}>🔁 {t('vocab.branch.go', { n: end.length })}</button>}
          <button type="button" class="btn" data-testid="quiz-end-finish" onClick={() => onDone(answers)}>{t('vocab.finish')}</button>
        </div>
      </div>
    );
  }

  return (
    <div class="quiz" data-testid="quiz">
      <div class="quiz-head">
        <span class="chip">{t(`vocab.mode.${q.mode}`)}</span>
        {!single && <span class="muted small">{t('vocab.progress', { n: i + 1, total: items.length })}</span>}
      </div>
      <ActionLine kind="pick" />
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
          {!correct && (
            <div class="quiz-why" data-testid="quiz-why">
              <OptionMeaning label={t('vocab.yourAnswer')} text={q.options[picked]} supportLang={supportLang} all={all} />
              <OptionMeaning label={t('vocab.rightAnswer')} text={q.options[q.answer]} supportLang={supportLang} all={all} isAnswer />
            </div>
          )}
          <p>{q.explain}</p>
          {!correct && q.options.length > 2 && (
            <details class="quiz-all">
              <summary>{t('vocab.allOptions')}</summary>
              {q.options.map((o, k) => <OptionMeaning key={k} text={o} supportLang={supportLang} all={all} isAnswer={k === q.answer} />)}
            </details>
          )}
          {!correct && branch && (() => {
            const words = practiceWords(item, q.options, all);
            return (
              <button type="button" class="btn ghost wide" data-testid="quiz-branch-start" onClick={() => setPractice(words)}>
                🔁 {t('vocab.branch.go', { n: words.length })}
              </button>
            );
          })()}
          <div class="quiz-word">
            <strong>{item.word}</strong>
            {say && (
              <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(item.word)}>🔊</button>
            )}
          </div>
          {(() => {
            const m = bi(`vocab.${item.word}.meaning`, supportLang, item.packId);
            return (
              <>
                <BilingualText value={m} />
                <SharedMeanings word={item.word} supportLang={supportLang} own={[m.en, m.support ?? '']} />
              </>
            );
          })()}
          <button type="button" class="btn primary wide" onClick={next} data-testid="quiz-next">
            {i + 1 >= items.length && !single ? t('vocab.finish') : t('common.next')}
          </button>
        </div>
      )}
    </div>
  );
}

/** The meaning of one option when it is a word with a card; otherwise, for a wrong option, a note to compare it with the answer. */
function OptionMeaning({ label, text, supportLang, all, isAnswer = false }: { label?: string; text: string; supportLang: string; all: Record<string, VocabCard>; isAnswer?: boolean }) {
  const known = text in all;
  const packId = known ? packOfKey(`vocab.${text}.meaning`) : undefined;
  return (
    <div class="option-meaning">
      {label && <span class="muted small">{label} </span>}
      <strong>{text}</strong>
      {known && packId ? (
        <BilingualText value={bi(`vocab.${text}.meaning`, supportLang, packId)} />
      ) : (
        !isAnswer && <p class="muted small">{t(text.includes(' ') && text.length > 25 ? 'vocab.noMeaning.sentence' : 'vocab.noMeaning')}</p>
      )}
    </div>
  );
}

/** Up to five practice questions on the words in a missed question (the word itself first). */
export function practiceWords(item: QuizItem, options: string[], all: Record<string, VocabCard>): QuizItem[] {
  const words = [...new Set([item.word, ...options.filter((o) => o in all)])];
  return practiceSet(itemsFor(words, all, item), item);
}

/** Three to five questions: repeat words when there are fewer (mixed mode asks them differently), cap at five. */
function practiceSet(items: QuizItem[], fallback?: QuizItem): QuizItem[] {
  const out = [...items];
  const base = out.length ? [...out] : fallback ? [fallback] : [];
  for (let k = 0; out.length < 3 && base.length; k++) out.push(base[k % base.length]);
  return out.slice(0, 5);
}

function itemsFor(words: string[], all: Record<string, VocabCard>, known?: QuizItem): QuizItem[] {
  return words
    .filter((w) => w in all)
    .map((w) => (known && w === known.word ? known : { word: w, packId: packOfKey(`vocab.${w}.meaning`) ?? known?.packId ?? '', card: all[w] }));
}
