import { useContext } from 'preact/hooks';
import { t } from '../i18n';
import { PlayContext } from './context';

/** Replay and slow controls on every spoken line (SPEC 11). Hidden in text-only mode. */
export function SpeechControls({ text }: { text: string }) {
  const { canSpeak, say } = useContext(PlayContext);
  if (!canSpeak) return null;
  return (
    <span class="speech-controls">
      <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(text)}>🔊</button>
      <button type="button" class="icon-btn" aria-label={t('speech.slow')} onClick={() => say(text, true)}>🐢</button>
    </span>
  );
}
