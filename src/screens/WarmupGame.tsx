// Warm-up game (Home): six friendly gap-fill questions from the vocabulary cards, starting one band below the
// student's level and climbing gently (src/warmup). Builds confidence and gives a feel for the game.

import { ui3, useClassActivity } from '../classlog/screens';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex, loadPack } from '../content/loader';
import { cl, t } from '../i18n';
import { say } from '../app/say';
import { Mascot } from '../mascot/Mascot';
import { initialLevel } from '../level';
import { update } from '../store';
import { availableModes } from '../vocab/quiz';
import { VocabQuiz, type QuizItem } from '../vocab/VocabQuiz';
import { comfortableBand, newWarmup, warmupAnswer, warmupDone, WARMUP_QUESTIONS, type WarmupState } from '../warmup';
import type { Band, PackData, VocabCard } from '../content/types';

const CHEERS = 3;
const EASES = 2;

export function WarmupGame() {
  const profile = useProfile();
  const [packs, setPacks] = useState<PackData[] | null>(null);
  const [run, setRun] = useState(0);
  useEffect(() => {
    void loadIndex().then(async (idx) => setPacks(await Promise.all(idx.packs.filter((p) => p.id !== 'tutorial').map((p) => loadPack(p.id)))));
  }, []);
  if (!packs) return <div class="screen center">{t('common.loading')}</div>;
  return <WarmupRun key={run} packs={packs} level={profile.level.band} onAgain={() => setRun(run + 1)} />;
}

function WarmupRun({ packs, level, onAgain }: { packs: PackData[]; level: Band; onAgain: () => void }) {
  const profile = useProfile();
  useClassActivity({ kind: 'game', ref: 'warmup', title: ui3('warmup.title') });
  const pool = useMemo(
    () => packs.flatMap((p) => Object.entries(p.vocab).filter(([, c]) => availableModes(c).includes('best_word')).map(([word, card]) => ({ word, packId: p.id, card }))),
    [packs],
  );
  const all = useMemo(() => Object.assign({}, ...packs.map((p) => p.vocab)) as Record<string, VocabCard>, [packs]);
  const [state, setState] = useState<WarmupState>(() => newWarmup(level));
  const [used, setUsed] = useState<Set<string>>(new Set());
  const [rightAt, setRightAt] = useState<Band[]>([]);
  const [last, setLast] = useState<boolean | null>(null);
  const item = useMemo<QuizItem | null>(() => pick(pool, state.band, used), [state.asked]);

  if (warmupDone(state) || !item) {
    const comfy = comfortableBand(state, rightAt);
    const isNew = !profile.history.some((r) => (r.target ?? 'en') === profile.settings.targetLang);
    return (
      <div class="screen warmup" data-testid="warmup-done">
        <header class="screen-head">
          <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
          <h1>🔥 {t('warmup.title')}</h1>
        </header>
        <Mascot line={state.right >= state.asked / 2 ? t('warmup.end.good') : t('warmup.end.gentle')} />
        <div class="card">
          <p class="big">{t('warmup.score', { right: state.right, total: state.asked })}</p>
          <p>{t('warmup.reached', { band: cl(`band.${state.highest}`) })}</p>
        </div>
        {isNew && comfy !== profile.level.band && (
          <button type="button" class="btn primary wide" data-testid="warmup-keep" onClick={() => {
            update('settings', (s) => ({ ...s, startBand: comfy }));
            update('level', () => initialLevel(comfy));
          }}>
            {t('warmup.keep', { band: cl(`band.${comfy}`) })}
          </button>
        )}
        <a class="btn primary wide" href={href.random()} data-testid="warmup-play">▶ {t('warmup.play')}</a>
        <a class="btn wide" href={href.check()}>📏 {t('warmup.check')}</a>
        <button type="button" class="btn ghost wide" onClick={onAgain}>🔁 {t('warmup.again')}</button>
      </div>
    );
  }

  return (
    <div class="screen warmup" data-testid="warmup">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <div>
          <h1>🔥 {t('warmup.title')}</h1>
          <div class="muted small">{t('warmup.progress', { n: state.asked + 1, total: WARMUP_QUESTIONS })} · {cl(`band.${state.band}`)}</div>
        </div>
      </header>
      <span class="bar-track"><span class="bar-fill" style={{ width: `${(state.asked / WARMUP_QUESTIONS) * 100}%` }} /></span>
      {last === null ? (
        <p class="muted small">{t('warmup.intro')}</p>
      ) : (
        <p class="warmup-cheer" data-testid="warmup-cheer">
          🦁 {last ? t(`warmup.cheer.${(state.asked % CHEERS) + 1}`) : t(`warmup.ease.${(state.asked % EASES) + 1}`)}
          {last && state.rightRun === 0 && state.bands[state.bands.length - 1] < state.band && <strong> {t('warmup.up')}</strong>}
        </p>
      )}
      <VocabQuiz
        key={state.asked}
        items={[item]}
        all={all}
        mode="best_word"
        supportLang={profile.settings.supportLang}
        say={say}
        single
        onAnswer={(a) => {
          if (a.correct) setRightAt([...rightAt, state.band]);
          setLast(a.correct);
        }}
        onDone={(answers) => {
          setUsed(new Set([...used, item.word]));
          setState(warmupAnswer(state, !!answers[0]?.correct));
        }}
      />
    </div>
  );
}

/** A card at the band (or the nearest band that still has unused cards), at random. */
function pick(pool: QuizItem[], band: Band, used: Set<string>): QuizItem | null {
  for (const d of [0, -1, 1, -2, 2, -3, 3]) {
    const options = pool.filter((i) => i.card.band === band + d && !used.has(i.word));
    if (options.length) return options[Math.floor(Math.random() * options.length)];
  }
  return null;
}
