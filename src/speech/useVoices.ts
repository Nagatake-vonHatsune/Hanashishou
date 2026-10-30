import { useEffect, useState } from 'preact/hooks';
import { onVoicesChanged } from '.';

/** Re-render when the browser's voice list changes (voices load asynchronously). */
export function useVoices(): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    const off = onVoicesChanged(() => setN((x) => x + 1));
    const onNet = () => setN((x) => x + 1);
    window.addEventListener('online', onNet);
    window.addEventListener('offline', onNet);
    return () => {
      off();
      window.removeEventListener('online', onNet);
      window.removeEventListener('offline', onNet);
    };
  }, []);
  return n;
}
