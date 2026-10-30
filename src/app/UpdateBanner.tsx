// Service worker registration. A new version waits until the student taps Reload, so a scene is never interrupted.

import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';

export function UpdateBanner() {
  const [update, setUpdate] = useState<null | (() => void)>(null);
  const [offlineReady, setOfflineReady] = useState(false);
  useEffect(() => {
    if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
    void import('virtual:pwa-register').then(({ registerSW }) => {
      const updateSW = registerSW({
        onNeedRefresh: () => setUpdate(() => () => void updateSW(true)),
        onOfflineReady: () => {
          setOfflineReady(true);
          setTimeout(() => setOfflineReady(false), 5000);
        },
      });
    });
  }, []);
  if (update) {
    return (
      <div class="toast">
        <span>{t('update.available')}</span>
        <button type="button" class="btn small primary" onClick={update}>{t('update.reload')}</button>
      </div>
    );
  }
  if (offlineReady) return <div class="toast" data-testid="offline-ready">✈️ {t('update.offlineReady')}</div>;
  return null;
}
