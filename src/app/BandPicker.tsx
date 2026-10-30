// Level picker with rough outside equivalents (CEFR, IELTS, JLPT) under each band, so learners can place
// themselves. The test that measures the language being learnt is emphasised. Used in Settings and onboarding.

import { t, cl } from '../i18n';
import { currentTarget, update } from '../store';
import { initialLevel } from '../level';
import { useProfile } from './hooks';
import { BANDS, type Band } from '../content/types';

export function BandPicker() {
  const profile = useProfile();
  const target = currentTarget();
  const pick = (b: Band) => {
    update('settings', (s) => ({ ...s, startBand: b }));
    update('level', () => initialLevel(b));
  };
  return (
    <div class="band-list" data-testid="band-picker">
      {BANDS.map((b) => (
        <button
          key={b}
          type="button"
          class={`band-option${profile.level.band === b ? ' on' : ''}`}
          aria-pressed={profile.level.band === b}
          onClick={() => pick(b as Band)}
        >
          <span class="band-name">{cl(`band.${b}`)}</span>
          <span class="band-equiv" data-testid="band-equiv">
            <span class="eq">CEFR {t(`band.equiv.cefr.${b}`)}</span>
            <span class={`eq${target === 'en' ? ' key' : ''}`}>IELTS {t(`band.equiv.ielts.${b}`)}</span>
            <span class={`eq${target === 'ja' ? ' key' : ''}`}>JLPT {t(`band.equiv.jlpt.${b}`)}</span>
          </span>
        </button>
      ))}
      <p class="muted small band-note">{t('band.equiv.note')}</p>
    </div>
  );
}
