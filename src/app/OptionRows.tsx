// Switches and stage pickers for play options. Used in Settings, onboarding and the in-scene options sheet.

import { has, t } from '../i18n';
import { learn, update, type Settings } from '../store';
import { useProfile } from './hooks';
import { OPTION_VALUES, type OptionKey } from './options';

const label = (key: OptionKey, v: unknown) => t(`opt.${key}.${String(v)}`);

export function OptionRows({ rows, compact = false }: { rows: OptionKey[]; compact?: boolean }) {
  const { settings } = useProfile();
  return (
    <div class={`option-rows${compact ? ' compact' : ''}`}>
      {rows.map((key) => {
        const current = settings[key] ?? (key === 'guidance' ? 'full' : undefined); // full until chosen (nodes/Guide.tsx)
        const set = (v: Settings[typeof key]) =>
          update('settings', (s) => {
            if (key === 'targetLang') return learn(s, v as Settings['targetLang']);
            // A choice of their own replaces what was set aside.
            return { ...s, [key]: v, ...(key === 'supportLang' ? { supportBefore: undefined } : {}) };
          });
        // Explanations are never offered in the language being learnt (they would only repeat it).
        const values = (OPTION_VALUES[key] as Settings[typeof key][]).filter((v) => key !== 'supportLang' || v === 'en' || v !== settings.targetLang);
        return (
          <div key={key} class="option-row" data-option={key}>
            <div class="option-label">{t(`opt.${key}`)}</div>
            <div class="segmented">
              {values.map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  class={`btn small${current === v ? ' primary' : ''}`}
                  aria-pressed={current === v}
                  onClick={() => set(v)}
                >
                  {label(key, v)}
                </button>
              ))}
            </div>
            {(() => {
              const specific = `opt.${key}.hint.${String(current)}`;
              const hint = has(specific) ? specific : !compact && has(`opt.${key}.hint`) ? `opt.${key}.hint` : null;
              return hint ? <p class="muted small">{t(hint)}</p> : null;
            })()}
          </div>
        );
      })}
    </div>
  );
}
