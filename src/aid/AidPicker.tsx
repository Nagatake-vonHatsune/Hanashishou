// The three help levels as one row of buttons, with a line saying what the chosen level shows.
import { t } from '../i18n';
import { AIDS, AID_ICON, type Aid } from './index';

export function AidPicker({ value, onPick, hint = true, disabled = false }: { value: Aid; onPick: (aid: Aid) => void; hint?: boolean; disabled?: boolean }) {
  return (
    <div class="aid-picker" data-testid="aid-picker">
      <div class="chips" role="group" aria-label={t('aid.title')}>
        {AIDS.map((a) => (
          <button key={a} type="button" class={`chip${a === value ? ' on' : ''}`} aria-pressed={a === value} disabled={disabled} onClick={() => onPick(a)} data-testid={`aid-${a}`}>
            <span aria-hidden="true">{AID_ICON[a]} </span>
            {t(`aid.${a}`)}
          </button>
        ))}
      </div>
      {hint && <p class="muted small" data-testid="aid-hint">{t(`aid.${value}.hint`)}</p>}
    </div>
  );
}
