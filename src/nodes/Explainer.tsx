// Explainer card (SPEC 5): an optional "why" panel in English plus the support language.

import { useContext, useState } from 'preact/hooks';
import { bi, t } from '../i18n';
import { BilingualText } from './BilingualText';
import { PlayContext } from './context';

export function Explainer({ k }: { k: string }) {
  const ctx = useContext(PlayContext);
  const [open, setOpen] = useState(!!ctx?.guided);
  return (
    <div class="explainer">
      <button type="button" class={`chip why${open ? ' on' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        🦁 {t('explain.why')}
      </button>
      {open && <BilingualText value={bi(`explain.${k}`, ctx.supportLang, ctx.packId)} class="explainer-card" />}
    </div>
  );
}
