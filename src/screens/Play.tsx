import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Player } from '../app/player';
import { go, href, useProfile, type Route } from '../app/hooks';
import { loadIndex, loadPack } from '../content/loader';
import { cs, t } from '../i18n';
import { ChatItem } from '../nodes/ChatItem';
import { InteractionBar } from '../nodes/Interaction';
import { PlayContext, type PlayContextValue } from '../nodes/context';
import { NotepadPanel } from '../notepad/NotepadPanel';
import { getProfile } from '../store';
import { chooseVoice, speak } from '../speech';
import { useVoices } from '../speech/useVoices';

type PlayRoute = Extract<Route, { name: 'play' }>;

function say(text: string, slow = false) {
  const { voiceURI, rate } = getProfile().settings;
  speak(text, { voiceURI, rate, slow });
}

export function Play({ route }: { route: PlayRoute }) {
  const profile = useProfile();
  useVoices();
  const [player, setPlayer] = useState<Player | null>(null);
  const [ctxBase, setCtxBase] = useState<Omit<PlayContextValue, 'supportLang' | 'notepad' | 'canSpeak' | 'say'> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const [notesOpen, setNotesOpen] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [index, pack] = await Promise.all([loadIndex(), loadPack(route.packId)]);
        const packMeta = index.packs.find((p) => p.id === route.packId);
        const episode = packMeta?.chapters.flatMap((c) => c.episodes).find((e) => e.id === route.episodeId);
        if (!packMeta || !episode) throw new Error(t('error.notFound'));
        const p = new Player({
          index,
          pack,
          packId: route.packId,
          episode,
          storyJson: pack.stories[episode.story].en,
          say: (text) => {
            if (getProfile().settings.autoRead) say(text);
          },
          onChange: () => setTick((n) => n + 1),
        });
        const save = getProfile().save;
        if (route.resume && save && save.packId === route.packId && save.episodeId === route.episodeId) {
          p.resumeFrom(save.sceneIndex, save.inkState, save.session, save.notes);
        } else {
          const i = Math.max(0, episode.scenes.findIndex((s) => s.id === route.sceneId));
          p.prepareScene(i);
        }
        if (cancelled) return;
        setCtxBase({ packId: route.packId, pack, index, characters: packMeta.characters });
        setPlayer(p);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [route.packId, route.episodeId, route.sceneId, route.resume]);

  const itemCount = player?.items.length ?? 0;
  const interactionKind = player?.interaction.kind;
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [itemCount, interactionKind]);

  const { settings } = profile;
  const canSpeak = !!chooseVoice(settings.voiceURI);
  const ctx = useMemo<PlayContextValue | null>(
    () => (ctxBase ? { ...ctxBase, supportLang: settings.supportLang, notepad: settings.notepad, canSpeak, say } : null),
    [ctxBase, settings.supportLang, settings.notepad, canSpeak],
  );

  if (error) {
    return (
      <div class="screen center">
        <p>{error}</p>
        <a class="btn" href={href.home()}>{t('common.home')}</a>
      </div>
    );
  }
  if (!player || !ctx) return <div class="screen center">{t('common.loading')}</div>;

  const finish = (early: boolean) => {
    const result = player.finish(early);
    go(href.results(result.id));
  };
  const episodeTitle = cs(`episode.${route.episodeId}.title`, route.packId);
  const sceneTitle = cs(`scene.${player.scene.id}.title`, route.packId);

  return (
    <PlayContext.Provider value={ctx}>
      <div class={`play${settings.notepad !== 'off' ? ' with-notepad' : ''}`}>
        <header class="play-header">
          <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
          <div class="play-title">
            <div class="ep">{episodeTitle}</div>
            <div class="sc">
              {t('play.sceneOf', { n: player.sceneIndex + 1, total: player.sceneCount })} · {sceneTitle}
              {!canSpeak && <span class="text-only"> · {t('speech.textOnly')}</span>}
            </div>
          </div>
          {settings.notepad !== 'off' && (
            <button type="button" class="icon-btn notes-toggle" aria-label={t('notepad.title')} onClick={() => setNotesOpen(!notesOpen)}>
              📝<span class="count">{player.notes.length}</span>
            </button>
          )}
          <button type="button" class="btn small end" onClick={() => setConfirmEnd(true)} data-testid="end-evaluate">
            {t('play.endEvaluate')}
          </button>
        </header>

        <main class="chat" aria-live="polite">
          {player.items.map((item) => (
            <ChatItem key={item.id} item={item} onNotepadCheck={(id, picked) => player.checkNotepad(id, picked)} />
          ))}
          <div ref={endRef} class="chat-end" />
        </main>

        {settings.notepad !== 'off' && (
          <NotepadPanel notes={player.notes} mode={settings.notepad} open={notesOpen} onClose={() => setNotesOpen(false)} />
        )}

        <footer class="action-bar">
          <InteractionBar interaction={player.interaction} player={player} onFinish={() => finish(false)} />
        </footer>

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
