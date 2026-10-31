import { useContext } from 'preact/hooks';
import { useProfile } from '../app/hooks';
import { t } from '../i18n';
import { phraseKey } from '../store';
import { toggleSaved } from '../phrases';
import { PlayContext } from './context';

/** ☆ / ★ on a line: keep it in the phrasebook. */
export function StarPhrase({ text, speaker, mine }: { text: string; speaker?: string; mine: boolean }) {
  const ctx = useContext(PlayContext);
  const profile = useProfile();
  const target = profile.settings.targetLang;
  const saved = !!profile.phrases?.[phraseKey(target, text)];
  return (
    <button
      type="button"
      class={`icon-btn star${saved ? ' on' : ''}`}
      aria-pressed={saved}
      aria-label={saved ? t('phrase.unsave') : t('phrase.save')}
      title={saved ? t('phrase.unsave') : t('phrase.save')}
      data-testid="star-phrase"
      onClick={() => toggleSaved({ target, text, speaker, mine, packId: ctx.packId, episodeId: ctx.episodeId, sceneId: ctx.sceneId })}
    >
      {saved ? '★' : '☆'}
    </button>
  );
}
