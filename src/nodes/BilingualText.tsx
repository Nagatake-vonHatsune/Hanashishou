import type { Bilingual } from '../i18n';
import { t } from '../i18n';

/** English text with the support-language version underneath. Placeholders are shown muted and labelled. */
export function BilingualText({ value, class: cls = '' }: { value: Bilingual; class?: string }) {
  return (
    <div class={`bilingual ${cls}`}>
      <p class="en">{value.en}</p>
      {value.support && (
        <p class={`support${value.placeholder ? ' placeholder' : ''}`} lang={value.lang} title={value.placeholder ? t('i18n.placeholder') : undefined}>
          {value.support}
        </p>
      )}
    </div>
  );
}
