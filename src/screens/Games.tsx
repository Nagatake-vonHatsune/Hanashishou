// Game room: standalone practice of one game type at a time (synonyms, antonyms, gap fill, sentence builder ...).
// Rounds draw from every pack in the language being learnt, near the student's level. Results only tune the
// quiz-mode weighting; they do not add words to the spaced-repetition deck or move the level.

import { classAnswer } from '../classlog';
import { ui3, useClassActivity } from '../classlog/screens';
import { plain } from '../i18n/text';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex, loadPack } from '../content/loader';
import { bi, t } from '../i18n';
import { HomeLink, NextCard, passOn, useNext } from '../next/NextCard';
import { say } from '../app/say';
import { update } from '../store';
import { availableModes, QUIZ_MODES, type ModeChoice, type QuizMode } from '../vocab/quiz';
import { VocabQuiz, type QuizAnswer, type QuizItem } from '../vocab/VocabQuiz';
import { minigames } from '../minigames/registry';
import type { MinigameResult } from '../minigames/types';
import type { Band, MinigameData, PackData, VocabCard } from '../content/types';
import { phrasePuzzle, phrasesFor } from '../phrases';
import { dueMistakesFor, passMistake, upcomingMistakesFor } from '../mistakes';
import type { SavedPhrase } from '../store';
import { weakLink } from '../bridge/weak';
import { ExamRedo, FocusRedo, GameRedo, RecallRedo } from './Redo';
import { cl } from '../i18n';

export const ROUND = 10;
const TILE_GAMES = ['sentence_builder', 'phrase_fit'] as const;
type TileGame = (typeof TILE_GAMES)[number];
type GameId = QuizMode | 'mixed' | TileGame;

const ICON: Record<GameId | 'phrases' | 'mistakes', string> = {
  phrases: '⭐', mistakes: '🔁',
  synonym: '🟰', antonym: '↔️', best_word: '🧩', usage: '✍️', opposite: '🔄', nuance: '🎚️', mixed: '🎲', sentence_builder: '🧱', phrase_fit: '🔗',
};

/** Shuffle a copy (Fisher-Yates). */
function shuffled<T>(list: T[], rng = Math.random): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Cards that support a quiz mode, near the student's band unless allLevels. */
export function quizPool(packs: PackData[], mode: ModeChoice, band: Band, allLevels: boolean): QuizItem[] {
  const near = (b: number) => allLevels || Math.abs(b - band) <= 1;
  return packs.flatMap((p) =>
    Object.entries(p.vocab)
      .filter(([, card]) => near(card.band) && (mode === 'mixed' ? availableModes(card).length > 0 : availableModes(card).includes(mode)))
      .map(([word, card]) => ({ word, packId: p.id, card })),
  );
}

export function tilePool(packs: PackData[], type: TileGame): { packId: string; id: string; data: MinigameData }[] {
  return packs.flatMap((p) => Object.entries(p.minigames).filter(([, d]) => d.type === type).map(([id, data]) => ({ packId: p.id, id, data })));
}

export function Games({ game }: { game?: string }) {
  const profile = useProfile();
  const [packs, setPacks] = useState<PackData[] | null>(null);
  const [allLevels, setAllLevels] = useState(false);
  useEffect(() => {
    void loadIndex().then(async (idx) => setPacks(await Promise.all(idx.packs.map((p) => loadPack(p.id)))));
  }, []);
  if (!packs) return <div class="screen center">{t('common.loading')}</div>;
  const band = profile.level.band;
  const isQuiz = (g: string): g is QuizMode | 'mixed' => g === 'mixed' || (QUIZ_MODES as readonly string[]).includes(g);
  const count = (g: GameId) => (isQuiz(g) ? quizPool(packs, g, band, allLevels).length : tilePool(packs, g).length);

  if (game === 'phrases') return <PhraseRun packs={packs} />;
  if (game === 'mistakes') return <MistakeRun packs={packs} />;
  if (game && (isQuiz(game) || (TILE_GAMES as readonly string[]).includes(game))) {
    return isQuiz(game) ? (
      <QuizRun key={`${game}-${allLevels}`} mode={game} packs={packs} band={band} allLevels={allLevels} />
    ) : (
      <TileRun key={game} type={game as TileGame} packs={packs} />
    );
  }

  const games: GameId[] = ['synonym', 'antonym', 'best_word', 'nuance', 'usage', 'opposite', 'mixed', 'sentence_builder', 'phrase_fit'];
  return (
    <div class="screen games">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>🎮 {t('games.title')}</h1>
      </header>
      <p class="muted">{t('games.intro')}</p>
      <div class="chips" role="group">
        <button type="button" class={`chip${allLevels ? '' : ' on'}`} aria-pressed={!allLevels} onClick={() => setAllLevels(false)}>{t('games.myLevel')}</button>
        <button type="button" class={`chip${allLevels ? ' on' : ''}`} aria-pressed={allLevels} onClick={() => setAllLevels(true)}>{t('games.allLevels')}</button>
      </div>
      <div class="game-grid">
        <PersonalTiles />
        {games.map((g) => {
          const n = count(g);
          const tile = !isQuiz(g);
          return (
            <a key={g} class={`game-tile${n ? '' : ' empty'}`} href={n ? href.games(g) : undefined} data-testid={`game-${g}`} aria-disabled={!n}>
              <span class="game-icon" aria-hidden="true">{ICON[g]}</span>
              <strong>{tile ? t(minigames[g].title) : t(`vocab.mode.${g}`)}</strong>
              <span class="muted small">{tile ? t(`games.${g}.hint`) : t(`vocab.mode.${g}.hint`)}</span>
              <span class="muted small">{t('games.available', { n })}</span>
            </a>
          );
        })}
      </div>
      <OneList />
    </div>
  );
}

/** The way to the one list of weak ideas, in Kata-Kata (src/bridge/weak.ts). */
function OneList() {
  const link = weakLink(useProfile().mistakes ?? []);
  if (!link) return null;
  return (
    <p class="small one-list">
      <a href={link} target="_blank" rel="noopener" data-testid="one-list">{t('games.oneList')} ↗</a>
    </p>
  );
}

function Header({ title }: { title: string }) {
  return (
    <header class="screen-head">
      <a class="icon-btn" href={href.games()} aria-label={t('games.title')}>←</a>
      <h1>{title}</h1>
    </header>
  );
}

function Score({ right, total, onAgain }: { right: number; total: number; onAgain: () => void }) {
  const onward = useNext({ kind: 'game' });
  const good = passOn(right, total);
  return (
    <div class="card game-score" data-testid="game-score">
      <p class="big">{t('games.score', { right, total })}</p>
      <NextCard next={onward} quiet={!good} />
      <div class="row">
        <button type="button" class={`btn${onward && good ? '' : ' primary'}`} onClick={onAgain} data-testid="game-again">🔁 {t('games.again')}</button>
        <a class="btn" href={href.games()}>{t('games.other')}</a>
        <HomeLink />
      </div>
    </div>
  );
}

function QuizRun({ mode, packs, band, allLevels }: { mode: ModeChoice; packs: PackData[]; band: Band; allLevels: boolean }) {
  const profile = useProfile();
  const pool = useMemo(() => quizPool(packs, mode, band, allLevels), [packs, mode, band, allLevels]);
  useClassActivity({ kind: 'words', ref: `game:${mode}`, title: ui3(`vocab.mode.${mode}`) });
  const all = useMemo(() => Object.assign({}, ...packs.map((p) => p.vocab)) as Record<string, VocabCard>, [packs]);
  const [round, setRound] = useState(0);
  const items = useMemo(() => shuffled(pool).slice(0, ROUND), [pool, round]);
  const [done, setDone] = useState<QuizAnswer[] | null>(null);
  const record = (a: QuizAnswer) =>
    update('vocabStats', (s) => {
      const cur = s[a.mode] ?? { right: 0, total: 0 };
      return { ...s, [a.mode]: { right: cur.right + (a.correct ? 1 : 0), total: cur.total + 1 } };
    });
  return (
    <div class="screen games">
      <Header title={`${ICON[mode]} ${t(`vocab.mode.${mode}`)}`} />
      {done ? (
        <Score right={done.filter((a) => a.correct).length} total={done.length} onAgain={() => { setDone(null); setRound(round + 1); }} />
      ) : (
        <VocabQuiz key={round} items={items} all={all} mode={mode} supportLang={profile.settings.supportLang} onAnswer={record} onDone={setDone} say={say} />
      )}
    </div>
  );
}

function TileRun({ type, packs }: { type: TileGame; packs: PackData[] }) {
  const profile = useProfile();
  const pool = useMemo(() => shuffled(tilePool(packs, type)), [packs, type]);
  useClassActivity({ kind: 'patterns', ref: `game:${type}`, title: ui3(minigames[type].title) });
  const [i, setI] = useState(0);
  const [inRound, setInRound] = useState<MinigameResult[]>([]);
  const perRound = Math.min(5, pool.length);
  const mod = minigames[type];
  const Game = mod.component;
  const item = pool[i % pool.length];
  const pack = packs.find((p) => p.id === item.packId)!;
  return (
    <div class="screen games">
      <Header title={`${ICON[type]} ${t(mod.title)}`} />
      {inRound.length >= perRound ? (
        <Score right={inRound.filter((r) => r.mistakes.length === 0).length} total={inRound.length} onAgain={() => setInRound([])} />
      ) : (
        <>
          <p class="muted small">{t('games.progress', { n: inRound.length + 1, total: perRound })}</p>
          <Game
            key={`${item.packId}-${item.id}-${i}`}
            data={item.data}
            hint={bi(`game.${item.id}.hint`, profile.settings.supportLang, item.packId)}
            onDone={(r: MinigameResult) => {
              if ('target' in item.data) classAnswer({ id: `game:${item.packId}/${item.id}`, ok: !r.mistakes.length, text: plain(item.data.target) });
              setInRound([...inRound, r]);
              setI(i + 1);
            }}
            say={(text: string, slow?: boolean) => say(text, slow)}
            pack={pack}
            supportLang={profile.settings.supportLang}
          />
        </>
      )}
    </div>
  );
}

/** "Redo my mistakes" and "My phrases": the student's own practice, shown first when there is something in them. */
function PersonalTiles() {
  const profile = useProfile();
  const target = profile.settings.targetLang;
  // Spaced review: only what is due counts here; cleared concepts waiting for a check later are shown as a line.
  const mistakes = dueMistakesFor(target, profile.mistakes).length;
  const later = upcomingMistakesFor(target, profile.mistakes);
  const phrases = phrasesFor(target, profile.phrases).filter((p) => phrasePuzzle(p)).length;
  return (
    <>
      <a class={`game-tile personal${mistakes ? '' : ' empty'}`} href={mistakes ? href.games('mistakes') : undefined} aria-disabled={!mistakes} data-testid="game-mistakes">
        <span class="game-icon" aria-hidden="true">{ICON.mistakes}</span>
        <strong>{t('games.mistakes')}</strong>
        <span class="muted small">{mistakes ? t('games.mistakes.hint') : t('games.mistakes.none')}</span>
        <span class="muted small">{t('games.available', { n: mistakes })}</span>
        {later.length > 0 && <span class="muted small" data-testid="mistakes-later">🗓️ {t('games.mistakes.later', { n: later.length, days: Math.max(1, Math.ceil((later[0].due! - Date.now()) / 86_400_000)) })}</span>}
      </a>
      <a class={`game-tile personal${phrases ? '' : ' quiet'}`} href={phrases ? href.games('phrases') : href.phrases()} data-testid="game-phrases">
        <span class="game-icon" aria-hidden="true">{ICON.phrases}</span>
        <strong>{t('games.phrases')}</strong>
        <span class="muted small">{phrases ? t('games.phrases.hint') : t('games.phrases.none')}</span>
        <span class="muted small">{t('games.available', { n: phrases })}</span>
      </a>
    </>
  );
}

const PER_ROUND = 5;

/** Saved phrases rebuilt word by word, alternating from the front and from the back. */
function PhraseRun({ packs }: { packs: PackData[] }) {
  const profile = useProfile();
  const target = profile.settings.targetLang;
  const pool = useMemo(() => shuffled(phrasesFor(target).filter((p) => phrasePuzzle(p))), [target]);
  const [i, setI] = useState(0);
  const [inRound, setInRound] = useState<MinigameResult[]>([]);
  useClassActivity(pool.length ? { kind: 'patterns', ref: 'game:phrases', title: ui3('games.phrases') } : null);
  const Game = minigames.sentence_builder.component;
  if (!pool.length) return <EmptyRound title={`${ICON.phrases} ${t('games.phrases')}`} text={t('games.phrases.none')} />;
  const perRound = Math.min(PER_ROUND, pool.length);
  const phrase: SavedPhrase = pool[i % pool.length];
  const pack = packs.find((p) => p.id === phrase.packId) ?? packs[0];
  return (
    <div class="screen games">
      <Header title={`${ICON.phrases} ${t('games.phrases')}`} />
      {inRound.length >= perRound ? (
        <Score right={inRound.filter((r) => r.mistakes.length === 0).length} total={inRound.length} onAgain={() => setInRound([])} />
      ) : (
        <>
          <p class="muted small">{t('games.progress', { n: inRound.length + 1, total: perRound })} · {cl(`episode.${phrase.episodeId}.title`, phrase.packId)}</p>
          <Game
            key={`${phrase.text}-${i}`}
            data={phrasePuzzle(phrase)!}
            hint={{ en: t('games.phrases.build'), lang: 'en', placeholder: false }}
            onDone={(r: MinigameResult) => {
              setInRound([...inRound, r]);
              setI(i + 1);
            }}
            say={(text: string, slow?: boolean) => say(text, slow)}
            pack={pack}
            supportLang={profile.settings.supportLang}
          />
        </>
      )}
    </div>
  );
}

/** Missed recall questions and minigames, oldest first. A clean answer clears the mistake. */
function MistakeRun({ packs }: { packs: PackData[] }) {
  const profile = useProfile();
  const target = profile.settings.targetLang;
  // Each record is one concept; its view asks a different question of that concept (src/screens/Redo.tsx).
  const [round] = useState(() => dueMistakesFor(target).filter((m) => m.kind !== 'game' || m.concept || packs.find((p) => p.id === m.packId)?.minigames[m.gameId]).slice(0, PER_ROUND));
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  useClassActivity(round.length ? { kind: 'review', ref: 'game:mistakes', title: ui3('games.mistakes') } : null);
  const done = round.length > 0 && i >= round.length;
  const onward = useNext(done ? { kind: 'redo', id: 'redo' } : null);
  if (!round.length) return <EmptyRound title={`${ICON.mistakes} ${t('games.mistakes')}`} text={t('games.mistakes.none')} />;
  const m = round[Math.min(i, round.length - 1)];
  const next = (clean: boolean) => {
    if (clean) {
      // A clean answer schedules the concept's next spaced check (or clears it after the last one).
      passMistake(m.id);
      setRight(right + 1);
    }
    setI(i + 1);
  };
  return (
    <div class="screen games">
      <Header title={`${ICON.mistakes} ${t('games.mistakes')}`} />
      {done ? (
        <div class="card game-score" data-testid="game-score">
          <p class="big">{t('games.score', { right, total: round.length })}</p>
          <p class="muted small">{t('games.mistakes.left', { n: dueMistakesFor(target, profile.mistakes).length })}</p>
          <NextCard next={onward} />
          <div class="row">
            <a class="btn" href={href.games()}>{t('games.other')}</a>
            <HomeLink />
          </div>
          <OneList />
        </div>
      ) : (
        <>
          <p class="muted small">{t('games.progress', { n: i + 1, total: round.length })} · {m.kind === 'focus' ? `🎯 ${t('focus.title')}` : m.kind === 'exam' ? `📝 ${t('exam.title')}` : cl(`episode.${m.episodeId}.title`, m.packId)}</p>
          {m.kind === 'focus' ? (
            <FocusRedo key={m.id} m={m} onDone={next} />
          ) : m.kind === 'exam' ? (
            <ExamRedo key={m.id} m={m} onDone={next} />
          ) : m.kind === 'recall' ? (
            <RecallRedo key={m.id} m={m} onDone={next} />
          ) : (
            <GameRedo key={m.id} m={m} packs={packs} onDone={next} />
          )}
        </>
      )}
    </div>
  );
}

function EmptyRound({ title, text }: { title: string; text: string }) {
  return (
    <div class="screen games">
      <Header title={title} />
      <p class="card muted">{text}</p>
      <a class="btn" href={href.games()}>{t('games.other')}</a>
    </div>
  );
}
