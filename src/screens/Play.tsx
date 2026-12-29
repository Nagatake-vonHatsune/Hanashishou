import { content3, useClassActivity } from '../classlog/screens';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Player } from '../app/player';
import { go, href, useProfile, type Route } from '../app/hooks';
import { loadBuyTime, loadIndex, loadPack } from '../content/loader';
import { BUY_TIME_SECONDS } from '../app/buytime';
import { t, cl } from '../i18n';
import { ChatItem } from '../nodes/ChatItem';
import { InteractionBar, readNow } from '../nodes/Interaction';
import { PlayContext, type PlayContextValue } from '../nodes/context';
import { NotepadPanel } from '../notepad/NotepadPanel';
import { getProfile } from '../store';
import { OptionRows } from '../app/OptionRows';
import { showFurigana } from '../app/readings';
import { TIMER_SECONDS } from '../app/options';
import { say, currentVoice } from '../app/say';
import { useVoices } from '../speech/useVoices';
import { FeedbackSheet, feedbackContext } from '../feedback/FeedbackSheet';
import { useFlagSource } from '../feedback/FlagButton';
import { TUTORIAL_PACK } from '../random/pick';

type PlayRoute = Extract<Route, { name: 'play' }>;

// "Turn your phone sideways" (shown in portrait on phones): once closed, it stays closed until the app is reopened.
let rotateHintDismissed = false;


export function Play({ route }: { route: PlayRoute }) {
  const profile = useProfile();
  useVoices();
  const [player, setPlayer] = useState<Player | null>(null);
  const [ctxBase, setCtxBase] = useState<Omit<PlayContextValue, 'episodeId' | 'sceneId' | 'furigana' | 'guided' | 'supportLang' | 'notepad' | 'assist' | 'lineText' | 'canSpeak' | 'say'> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [pair, setPair] = useState<{ a: string; b: string } | null>(null);
  const [rotateDismissed, setRotateDismissed] = useState(rotateHintDismissed);
  // ⚑ on this screen points at the scene and offers its lines.
  useFlagSource(() => ({
    context: { screen: 'play', packId: route.packId, episodeId: route.episodeId, sceneId: player?.scene.id },
    lines: player?.feedbackLines() ?? [],
  }));
  const pairMode = !!route.pair;
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [index, pack, buyTime] = await Promise.all([loadIndex(), loadPack(route.packId), loadBuyTime()]);
        const packMeta = index.packs.find((p) => p.id === route.packId);
        const episode = packMeta?.chapters.flatMap((c) => c.episodes).find((e) => e.id === route.episodeId);
        if (!packMeta || !episode) throw new Error(t('error.notFound'));
        const save = getProfile().save;
        const resume = route.resume && save && save.packId === route.packId && save.episodeId === route.episodeId ? save : null;
        const p = new Player({
          index,
          pack,
          packId: route.packId,
          episode,
          storyJson: pack.stories[episode.story][pack.target],
          buyTime: buyTime.phrases,
          say: (text) => {
            // In pair mode the partner reads the lines aloud, so the app does not.
            if (getProfile().settings.autoRead && !route.pair) say(text);
          },
          onChange: () => setTick((n) => n + 1),
          up: resume ? resume.up : route.up,
        });
        if (resume) {
          p.resumeFrom(resume.sceneIndex, resume.inkState, resume.session, resume.notes);
        } else {
          const i = Math.max(0, episode.scenes.findIndex((s) => s.id === route.sceneId));
          p.startAt(i);
        }
        if (cancelled) return;
        setCtxBase({ packId: route.packId, pack, index, characters: pack.characters });
        setPlayer(p);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [route.packId, route.episodeId, route.sceneId, route.resume, route.pair, route.up]);

  const itemCount = player?.items.length ?? 0;
  useClassActivity(player && { kind: 'episode', ref: `play:${route.packId}/${route.episodeId}`, title: content3(`episode.${route.episodeId}.title`, route.packId), topic: content3('pack.title', route.packId) });
  const interactionKind = player?.interaction.kind;
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [itemCount, interactionKind]);

  const { settings } = profile;
  const canSpeak = !!currentVoice();
  const sceneIdx = player?.sceneIndex ?? 0;
  const kana = showFurigana(profile);
  const ctx = useMemo<PlayContextValue | null>(
    () =>
      ctxBase
        ? { ...ctxBase, episodeId: route.episodeId, sceneId: player?.scene.id ?? '', furigana: kana ? (ctxBase.pack.furigana ?? null) : null, guided: ctxBase.packId === TUTORIAL_PACK, supportLang: settings.supportLang, notepad: settings.notepad, assist: settings.assist, lineText: settings.lineText, canSpeak, say, pairReader: pairNames(pair, sceneIdx)?.reader }
        : null,
    [ctxBase, settings.supportLang, settings.notepad, settings.assist, settings.lineText, canSpeak, pair, sceneIdx, kana],
  );

  // Conversation timer: while a reply or a speak-aloud prompt waits, count down; on expiry the other person nudges.
  const seconds = TIMER_SECONDS[settings.timer];
  const timed = !!player && seconds > 0 && !optionsOpen && !feedbackOpen && (player.interaction.kind === 'choices' || player.interaction.kind === 'speak');
  const turnKey = `${itemCount}-${interactionKind}`;
  useEffect(() => {
    if (!timed || !player) return;
    const id = setTimeout(() => player.timeout(), seconds * 1000);
    return () => clearTimeout(id);
  }, [timed, turnKey, seconds]);

  // Buy-time card: disappears on its own after a few seconds.
  const qte = player?.qte;
  useEffect(() => {
    if (!qte || !player) return;
    const id = setTimeout(() => player.buyTimeWith(null), BUY_TIME_SECONDS * 1000);
    return () => clearTimeout(id);
  }, [qte]);

  if (error) {
    return (
      <div class="screen center">
        <p>{error}</p>
        <a class="btn" href={href.home()}>{t('common.home')}</a>
      </div>
    );
  }
  if (!player || !ctx) return <div class="screen center">{t('common.loading')}</div>;
  if (pairMode && !pair) return <PairSetup onStart={setPair} />;
  const roles = pairNames(pair, player.sceneIndex);
  // What to read now is outlined: the lines waiting for the student's answer, or the line that has just appeared.
  const awaiting = new Set(readNow(player, settings.guidance).map((i) => i.id));

  const finish = (early: boolean) => {
    const result = player.finish(early);
    go(href.results(result.id));
  };
  const episodeTitle = cl(`episode.${route.episodeId}.title`, route.packId);
  const sceneTitle = cl(`scene.${player.scene.id}.title`, route.packId);

  return (
    <PlayContext.Provider value={ctx}>
      <div class={`play${settings.notepad !== 'off' ? ' with-notepad' : ''}`}>
        <header class="play-header">
          <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
          <div class="play-title">
            <h1 class="ep">{episodeTitle}</h1>
            <div class="sc">
              {t('play.sceneOf', { n: player.sceneIndex + 1, total: player.sceneCount })} · {sceneTitle}
              {player.up && <span data-testid="play-up"> · ⬆ {cl(`band.${player.band}`)}</span>}
              {!canSpeak && <span class="text-only"> · {t('speech.textOnly')}</span>}
            </div>
            <div class="scene-dots" aria-hidden="true">
              {Array.from({ length: player.sceneCount }, (_, i) => (
                <span key={i} class={i < player.sceneIndex ? 'done' : i === player.sceneIndex ? 'now' : ''} />
              ))}
            </div>
          </div>
          {settings.notepad !== 'off' && (
            <button type="button" class="icon-btn notes-toggle" title={t('notepad.title')} onClick={() => setNotesOpen(!notesOpen)}>
              {/* Named from its content (the count stays part of the name): "Notepad 2" */}
              <span aria-hidden="true">📝</span>
              <span class="sr-only">{t('notepad.title')} </span>
              <span class="count">{player.notes.length}</span>
            </button>
          )}
          {/* One menu for everything that is not the conversation: end and evaluate, play options, feedback. */}
          <button type="button" class="icon-btn menu-btn" aria-label={t('play.options')} title={t('play.options')} onClick={() => setOptionsOpen(true)} data-testid="play-options">
            ☰{settings.timer > 0 && <span class="count">⏱</span>}
          </button>
        </header>

        {roles && (
          <div class="pair-banner" data-testid="pair-banner">
            👥 {t('pair.turn', { answer: roles.answerer, read: roles.reader })}
            {player.sceneIndex > 0 && <span class="muted small"> · {t('pair.swapped')}</span>}
          </div>
        )}
        <main class="chat" aria-live="polite">
          {!rotateDismissed && (
            <div class="rotate-hint" data-testid="rotate-hint">
              <span>🔄 {t('rotate.hint')}</span>
              <button type="button" class="icon-btn" aria-label={t('common.close')} onClick={() => { rotateHintDismissed = true; setRotateDismissed(true); }}>✕</button>
            </div>
          )}
          {player.scene.emoji && (
            <div class="scene-strip" aria-hidden="true" data-testid="scene-strip">
              {player.scene.emoji}
            </div>
          )}
          {player.items.map((item) => (
            <ChatItem key={item.id} item={item} awaiting={awaiting.has(item.id)} onNotepadCheck={(id, picked) => player.checkNotepad(id, picked)} onOpenerAnswer={(c) => player.openerAnswered(c)} />
          ))}
          <div ref={endRef} class="chat-end" />
        </main>

        {settings.notepad !== 'off' && (
          <NotepadPanel notes={player.notes} mode={settings.notepad} open={notesOpen} onClose={() => setNotesOpen(false)} />
        )}

        <footer class="action-bar">
          {timed && <div key={turnKey} class="timer-bar" style={{ animationDuration: `${seconds}s` }} aria-hidden="true" />}
          {qte && (
            <div class="qte" data-testid="buy-time" role="group" aria-label={t('bt.title')}>
              <div class="qte-bar" style={{ animationDuration: `${BUY_TIME_SECONDS}s` }} aria-hidden="true" />
              <strong>⏳ {t('bt.title')}</strong>
              <p class="small muted">{t('bt.hint')}</p>
              <div class="qte-options" lang={profile.settings.targetLang}>
                {qte.map((p) => (
                  <button key={p.text} type="button" class="btn small" data-testid="buy-time-option" onClick={() => player.buyTimeWith(p)}>{p.text}</button>
                ))}
              </div>
            </div>
          )}
          <InteractionBar interaction={player.interaction} player={player} onFinish={() => finish(false)} />
        </footer>

        {optionsOpen && (
          <div class="sheet-backdrop" onClick={() => setOptionsOpen(false)}>
            <div class="sheet options-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t('play.options')}>
              <div class="row sheet-head">
                <strong>⚙️ {t('play.options')}</strong>
                <button type="button" class="icon-btn" aria-label={t('common.close')} onClick={() => setOptionsOpen(false)} data-testid="options-close">✕</button>
              </div>
              <button type="button" class="btn wide" onClick={() => { setOptionsOpen(false); setConfirmEnd(true); }} data-testid="end-evaluate">
                🦁 {t('play.endEvaluate')}
              </button>
              <OptionRows rows={['audio', 'assist', 'timer', 'textSize']} compact />
              <details class="more-options" data-testid="more-options">
                <summary>{t('play.moreOptions')}</summary>
                <OptionRows rows={['guidance', 'nudge', 'notepad', 'lineText', 'autoRead', 'contrast', ...(settings.targetLang === 'ja' ? (['furigana'] as const) : [])]} compact />
              </details>
              <button type="button" class="btn ghost wide" data-testid="play-feedback" onClick={() => { setOptionsOpen(false); setFeedbackOpen(true); }}>
                💬 {t('fb.scene')}
              </button>
            </div>
          </div>
        )}

        {feedbackOpen && (
          <FeedbackSheet
            context={feedbackContext({ screen: 'play', packId: route.packId, episodeId: route.episodeId, sceneId: player.scene.id })}
            lines={player.feedbackLines()}
            onClose={() => setFeedbackOpen(false)}
          />
        )}

        {confirmEnd && (
          <div class="sheet-backdrop" onClick={() => setConfirmEnd(false)}>
            <div class="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
              <p>{t('play.endConfirm')}</p>
              <div class="row">
                <button type="button" class="btn" onClick={() => setConfirmEnd(false)}>{t('play.keepPlaying')}</button>
                <button type="button" class="btn primary" onClick={() => finish(true)} data-testid="confirm-end">
                  🦁 {t('play.endEvaluate')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PlayContext.Provider>
  );
}

/** Pair mode roles: A answers in even scenes, B in odd ones; the other reads the characters' lines. */
export function pairNames(pair: { a: string; b: string } | null, sceneIndex: number) {
  if (!pair) return null;
  const even = sceneIndex % 2 === 0;
  return { answerer: even ? pair.a : pair.b, reader: even ? pair.b : pair.a };
}

function PairSetup({ onStart }: { onStart: (p: { a: string; b: string }) => void }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  return (
    <div class="screen pair-setup">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>👥 {t('pair.title')}</h1>
      </header>
      <p>{t('pair.intro')}</p>
      <ol class="pair-steps">
        <li>{t('pair.step1')}</li>
        <li>{t('pair.step2')}</li>
        <li>{t('pair.step3')}</li>
      </ol>
      <label class="field"><span class="small">{t('pair.nameA')}</span><input type="text" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} placeholder="A" data-testid="pair-a" /></label>
      <label class="field"><span class="small">{t('pair.nameB')}</span><input type="text" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} placeholder="B" /></label>
      <button type="button" class="btn primary wide" data-testid="pair-start" onClick={() => onStart({ a: a.trim() || 'A', b: b.trim() || 'B' })}>▶ {t('pair.start')}</button>
    </div>
  );
}
