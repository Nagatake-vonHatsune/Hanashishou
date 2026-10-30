import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { t } from '../i18n';

/** Spoiler-style hiding: blurred until tapped (assistance stages, "listen first" line text). */
export function Spoiler({ children, label, block = false }: { children: ComponentChildren; label?: string; block?: boolean }) {
  const [open, setOpen] = useState(false);
  if (open) return <>{children}</>;
  const Tag = block ? 'div' : 'span';
  return (
    <Tag class={`spoiler${block ? ' block' : ''}`}>
      <button type="button" class="spoiler-btn" onClick={() => setOpen(true)} aria-label={label ?? t('spoiler.reveal')}>
        <span class="spoiler-content" aria-hidden="true">{children}</span>
        <span class="spoiler-label">👁 {label ?? t('spoiler.reveal')}</span>
      </button>
    </Tag>
  );
}
