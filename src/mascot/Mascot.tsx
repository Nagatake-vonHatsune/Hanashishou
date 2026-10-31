// The lion master, Sifu Shishi-ou (SPEC 1.1). Simple art for the MVP. Name per language: ui.json "mascot.name".

import { t } from '../i18n';

export function Mascot({ size = 'large', line }: { size?: 'large' | 'small'; line?: string }) {
  return (
    <div class={`mascot ${size}`}>
      <div class="lion" role="img" aria-label={t('mascot.name')}>🦁</div>
      {line && (
        <div class="mascot-says">
          <strong>{t('mascot.name')}</strong>
          <span>{line}</span>
        </div>
      )}
    </div>
  );
}
