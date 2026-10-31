import { useContext } from 'preact/hooks';
import type { Bilingual } from '../i18n';
import { t } from '../i18n';
import { assistShows } from '../app/options';
import { PlayContext } from './context';
import { Spoiler } from './Spoiler';

/** English text with the support-language version underneath. Placeholders are shown muted and labelled. */
export function BilingualText({ value, class: cls = '' }: { value: Bilingual; class?: string }) {
  // In a scene, the assistance stage decides whether the support-language line is shown, a spoiler, or hidden.
  const play = useContext(PlayContext);
  const mode = play && !play.guided ? assistShows(play.assist).translation : 'show';
  const support = value.support && (
    <p class={`support${value.placeholder ? ' placeholder' : ''}`} lang={value.lang} title={value.placeholder ? t('i18n.placeholder') : undefined}>
      {value.support}
    </p>
  );
  return (
    <div class={`bilingual ${cls}`}>
      <p class="en">{value.en}</p>
      {support && mode === 'show' && support}
      {support && mode === 'spoiler' && <Spoiler block label={t('spoiler.translation')}>{support}</Spoiler>}
    </div>
  );
}
