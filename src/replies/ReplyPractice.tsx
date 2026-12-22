// Weak-reply feedback: the in-chat card (why it did not work, a reply that does) and the short practice round.

import { useContext, useMemo, useState } from 'preact/hooks';
import { cl, t } from '../i18n';
import { getProfile } from '../store';
import { PlayContext } from '../nodes/context';
import { Furi } from '../nodes/Furigana';
import { ActionLine } from '../nudge/ActionLine';
import { replyQuestions } from './practice';
import { trapWhy } from './traps';
import type { WeakReply } from '../app/player';

/** The other person's name, or "the other person". */
function useNameOf() {
  const { characters } = useContext(PlayContext);
  return (id?: string) => (id && characters[id]?.name) || (id && id !== 'You' ? id : t('reply.them'));
}

export function WeakReplyCard({ reply }: { reply: WeakReply }) {
  const { pack } = useContext(PlayContext);
  const nameOf = useNameOf();
  const [practising, setPractising] = useState(false);
  const minimal = (getProfile().settings.guidance ?? 'full') === 'minimal';
  const who = nameOf(reply.who);
  const n = useMemo(() => replyQuestions([reply], pack.ladders, getProfile().level.band, nameOf).length, []);
  return (
    <details class={`card weak-reply weak-${reply.reason}`} open={!minimal} data-testid="weak-reply">
      <summary>🦁 {t(`reply.title.${reply.reason}`, { who })}</summary>
      <p>{t(`reply.why.${reply.reason}`, { who })}</p>
      {reply.better && (
        <p class="weak-better">
          <span class="muted small">{t('reply.better')} </span>
          <strong><Furi text={reply.better} /></strong>
        </p>
      )}
      {n > 0 &&
        (practising ? (
          <ReplyPractice weak={[reply]} onDone={() => setPractising(false)} />
        ) : (
          <button type="button" class="btn ghost wide" data-testid="weak-practise" onClick={() => setPractising(true)}>
            🔁 {t('reply.practise', { n })}
          </button>
        ))}
    </details>
  );
}

/** Three to five questions on the weak replies; then a short summary and back to the conversation. */
export function ReplyPractice({ weak, onDone }: { weak: WeakReply[]; onDone: () => void }) {
  const { pack, supportLang } = useContext(PlayContext);
  const nameOf = useNameOf();
  const qs = useMemo(() => replyQuestions(weak, pack.ladders, getProfile().level.band, nameOf), []);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  if (i >= qs.length) {
    return (
      <div class="reply-practice" data-testid="reply-done">
        <p>✓ {t('reply.done', { right, total: qs.length })}</p>
        <button type="button" class="btn wide" data-testid="reply-close" onClick={onDone}>{t('common.continue')}</button>
      </div>
    );
  }
  const q = qs[i];
  const label = (o: string) => (q.learnt ? <Furi text={o} /> : t(o));
  const vars = q.kind === 'up' ? { features: (q.explain.vars?.features ?? '').split('|').filter(Boolean).map((f) => cl(`feature.${f}`)).join(' · ') } : q.explain.vars;
  return (
    <div class="reply-practice" data-testid="reply-practice">
      <div class="quiz-head">
        <span class="chip">🔁 {t('reply.round')}</span>
        <span class="muted small">{t('vocab.progress', { n: i + 1, total: qs.length })}</span>
      </div>
      <ActionLine kind="pick" />
      <p class="quiz-prompt">{t(q.prompt.key, q.prompt.vars)}</p>
      <div class="quiz-options">
        {q.options.map((o, k) => (
          <button
            key={k}
            type="button"
            class={`quiz-option${picked !== null && k === q.answer ? ' right' : ''}${picked === k && k !== q.answer ? ' wrong' : ''}`}
            disabled={picked !== null}
            data-testid="reply-option"
            onClick={() => {
              setPicked(k);
              if (k === q.answer) setRight(right + 1);
            }}
          >
            {label(o)}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div class={`quiz-feedback card ${picked === q.answer ? 'good' : 'miss'}`}>
          <p class="verdict">{picked === q.answer ? `✓ ${t('vocab.right')}` : `✗ ${t('vocab.wrong')}`}</p>
          <p>{q.explain.why ? trapWhy({ why: q.explain.why }, supportLang) : t(q.explain.key, vars)}</p>
          <button type="button" class="btn primary wide" data-testid="reply-next" onClick={() => { setPicked(null); setI(i + 1); }}>
            {t('common.next')}
          </button>
        </div>
      )}
    </div>
  );
}
