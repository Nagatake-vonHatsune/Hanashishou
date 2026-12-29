// Vocabulary Trainer, standalone mode (SPEC 8.1): short daily reviews with spaced repetition, all quiz modes,
// starter decks per setting and band, and a card view for every word.

import { ui3, useClassActivity } from '../classlog/screens';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex, loadPack } from '../content/loader';
import { bi, t, cl } from '../i18n';
import { HomeLink, NextCard, useNext } from '../next/NextCard';
import { BilingualText } from '../nodes/BilingualText';
import { SharedMeanings } from '../vocab/SharedMeanings';
import { type VocabEntry } from '../store';
import { say } from '../app/say';
import { addStarterDeck, deckFor, recordAnswer } from '../vocab/deck';
import { buildReview, dueToday, QUIZ_MODES, type ModeChoice, isMet } from '../vocab/quiz';
import { VocabQuiz, type QuizAnswer, type QuizItem } from '../vocab/VocabQuiz';
import { BANDS, type Band, type ContentIndex, type PackData, type VocabCard } from '../content/types';


type View = { name: 'deck' } | { name: 'quiz'; items: QuizItem[] } | { name: 'done'; answers: QuizAnswer[] } | { name: 'card'; word: string };

export function Vocabulary() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [packs, setPacks] = useState<Record<string, PackData>>({});
  const [mode, setMode] = useState<ModeChoice>('mixed');
  const [view, setView] = useState<View>({ name: 'deck' });
  const [added, setAdded] = useState<string | null>(null);

  useEffect(() => {
    void loadIndex().then(async (idx) => {
      setIndex(idx);
      const loaded = await Promise.all(idx.packs.map((p) => loadPack(p.id)));
      setPacks(Object.fromEntries(loaded.map((p) => [p.id, p])));
    });
  }, []);

  const allCards = useMemo(() => Object.assign({}, ...Object.values(packs).map((p) => p.vocab)) as Record<string, VocabCard>, [packs]);
  const cardOf = (e: VocabEntry) => packs[e.packId]?.vocab[e.word];
  const deck = deckFor(profile.vocab);
  const words = Object.values(deck).filter((e) => cardOf(e));
  const due = dueToday(deck);
  const band = profile.level.band;

  const onward = useNext(view.name === 'done' ? { kind: 'vocab', id: 'vocab' } : null);
  if (!index || !Object.keys(packs).length) return <div class="screen center">{t('common.loading')}</div>;

  const start = (extra = false) => {
    let list = buildReview(deck, cardOf, band, Date.now(), { mode });
    if (!list.length && extra) list = words.map((e) => e.word).sort(() => Math.random() - 0.5).slice(0, 10);
    const items = list.map((w) => ({ word: w, packId: deck[w].packId, card: cardOf(deck[w])! }));
    if (items.length) setView({ name: 'quiz', items });
  };

  useClassActivity(view.name === 'quiz' ? { kind: 'words', ref: 'vocab', title: ui3('home.vocab') } : null);
  if (view.name === 'quiz') {
    return (
      <div class="screen vocab">
        <header class="screen-head">
          <button type="button" class="icon-btn" aria-label={t('common.back')} onClick={() => setView({ name: 'deck' })}>←</button>
          <h1>{t('home.vocab')}</h1>
        </header>
        <VocabQuiz
          items={view.items}
          all={allCards}
          mode={mode}
          supportLang={profile.settings.supportLang}
          say={say}
          onAnswer={(a) => recordAnswer(a.word, a.packId, a.mode, a.correct)}
          onDone={(answers) => setView({ name: 'done', answers })}
        />
      </div>
    );
  }

  if (view.name === 'done') {
    const right = view.answers.filter((a) => a.correct).length;
    return (
      <div class="screen vocab center">
        <div class="lion-big" aria-hidden="true">🦁</div>
        <h1>{t('vocab.done', { right, total: view.answers.length })}</h1>
        <p class="muted">{t('vocab.done.hint')}</p>
        <NextCard next={onward} />
        <div class="row">
          <button type="button" class={`btn${onward ? '' : ' primary'}`} onClick={() => setView({ name: 'deck' })}>{t('common.continue')}</button>
          <HomeLink />
        </div>
      </div>
    );
  }

  if (view.name === 'card') {
    const entry = deck[view.word];
    const card = entry && cardOf(entry);
    return (
      <div class="screen vocab">
        <header class="screen-head">
          <button type="button" class="icon-btn" aria-label={t('common.back')} onClick={() => setView({ name: 'deck' })}>←</button>
          <h1>{view.word}</h1>
        </header>
        {card && <CardView word={view.word} card={card} entry={entry} supportLang={profile.settings.supportLang} />}
      </div>
    );
  }

  return (
    <div class="screen vocab">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.vocab')}</h1>
      </header>

      <section class="card">
        <p class="vocab-due" data-testid="vocab-due">
          <strong>{t('vocab.dueToday', { n: due })}</strong> · <span class="muted">{t('vocab.deckSize', { n: words.length })}</span>
        </p>
        <div class="mode-picker">
          {(['mixed', ...QUIZ_MODES] as ModeChoice[]).map((m) => (
            <button key={m} type="button" class={`chip${mode === m ? ' on' : ''}`} onClick={() => setMode(m)}>
              {t(`vocab.mode.${m}`)}
            </button>
          ))}
        </div>
        <p class="muted small">{t(`vocab.mode.${mode}.hint`)}</p>
        {due > 0 ? (
          <button type="button" class="btn primary wide" onClick={() => start()} data-testid="vocab-start">▶ {t('vocab.start')}</button>
        ) : words.length ? (
          <button type="button" class="btn wide" onClick={() => start(true)} data-testid="vocab-start">▶ {t('vocab.extra')}</button>
        ) : (
          <p class="muted">{t('vocab.empty')}</p>
        )}
      </section>

      {profile.settings.targetLang === 'ms' && (
        <a class="btn wide" href={href.katakata()} data-testid="vocab-katakata">🦌 {t('katakata.title')}</a>
      )}

      <section class="card">
        <h2>{t('vocab.starter')}</h2>
        <p class="muted small">{t('vocab.starter.hint')}</p>
        {index.packs.map((p) => {
          const cards = Object.entries(packs[p.id]?.vocab ?? {});
          return (
            <div key={p.id} class="starter-row">
              <div class="starter-title">{p.icon} {cl('pack.title', p.id)}</div>
              <div class="band-picker">
                {BANDS.map((b) => {
                  const left = cards.filter(([w, c]) => c.band === b && !deck[w]).length;
                  const total = cards.filter(([, c]) => c.band === b).length;
                  if (!total) return null;
                  return (
                    <button
                      key={b}
                      type="button"
                      class={`btn small${b === band || b === band + 1 ? ' suggested' : ''}`}
                      disabled={!left}
                      onClick={() => {
                        const n = addStarterDeck(packs[p.id], b as Band);
                        setAdded(t('vocab.starter.added', { n, deck: `${cl('pack.title', p.id)} · ${cl(`band.${b}`)}` }));
                      }}
                      data-testid="starter-add"
                    >
                      {cl(`band.${b}`)} {left ? `+${left}` : '✓'}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {added && <p class="small good-text">{added}</p>}
      </section>

      {words.length > 0 && (
        <section class="card">
          <h2>{t('vocab.words')}</h2>
          <ul class="word-list">
            {words
              .sort((a, b) => a.srs.due - b.srs.due)
              .map((e) => (
                <li key={e.word}>
                  <button type="button" class="word-row" onClick={() => setView({ name: 'card', word: e.word })}>
                    <span>{e.word}</span>
                    <span class="muted small">
                      {cl(`band.${cardOf(e)!.band}`)} · {!isMet(e) ? t('vocab.new') : e.srs.due <= Date.now() ? t('vocab.due') : t('vocab.nextIn', { d: Math.max(1, Math.round((e.srs.due - Date.now()) / 86400000)) })}
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function CardView({ word, card, entry, supportLang }: { word: string; card: VocabCard; entry: VocabEntry; supportLang: string }) {
  const note = (w: string) => (card.notes?.[w] ? ` (${card.notes[w]})` : '');
  const meaning = bi(`vocab.${word}.meaning`, supportLang, entry.packId);
  return (
    <article class="card vocab-card">
      <div class="row">
        <span class="chip">{cl(`band.${card.band}`)}</span>
        <span class="muted">{card.pos}</span>
        <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(word)}>🔊</button>
      </div>
      <BilingualText value={meaning} />
      <SharedMeanings word={word} supportLang={supportLang} own={[meaning.en, meaning.support ?? '']} />
      {entry.sentence && (
        <p class="met">
          <span class="muted small">{t('vocab.metIn')}</span> “{entry.sentence}”
        </p>
      )}
      {card.synonyms.length > 0 && <p><strong>{t('vocab.synonyms')}:</strong> {card.synonyms.map((s) => s + note(s)).join(', ')}</p>}
      {card.antonyms.length > 0 && <p><strong>{t('vocab.antonyms')}:</strong> {card.antonyms.map((s) => s + note(s)).join(', ')}</p>}
      {card.collocations.length > 0 && <p><strong>{t('vocab.collocations')}:</strong> {card.collocations.join(' · ')}</p>}
      <div>
        <strong>{t('vocab.examples')}:</strong>
        <ul>
          {Object.entries(card.examples).map(([b, s]) => (
            <li key={b}>
              <span class="muted small">{cl(`band.${b}`)}</span> {s}
            </li>
          ))}
        </ul>
      </div>
      {card.nuance && <p class="muted small">💡 {card.nuance.why}</p>}
    </article>
  );
}
