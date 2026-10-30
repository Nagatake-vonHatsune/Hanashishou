// Pattern card (SPEC 9): names the framework used in the scene. Also scores the scene's prediction.

import { useContext } from 'preact/hooks';
import { bi, cs, t, cl } from '../i18n';
import { BilingualText } from './BilingualText';
import { PlayContext } from './context';
import type { Prediction } from '../app/player';

export function PatternCard({ pattern, framework, prediction }: { pattern?: string; framework?: string; prediction?: Prediction }) {
  const ctx = useContext(PlayContext);
  return (
    <div class="card pattern">
      <div class="card-kicker">🧩 {t('pattern.title')}{pattern ? ` · ${cl(`pattern.${pattern}`)}` : ''}</div>
      {framework && (
        <>
          <h3>{cs(`framework.${framework}.name`)}</h3>
          {(() => {
            const name = bi(`framework.${framework}.name`, ctx.supportLang);
            return name.support && !name.placeholder && ctx.assist === 0 ? <p class="support-title" lang={name.lang}>{name.support}</p> : null;
          })()}
          <BilingualText value={bi(`framework.${framework}.summary`, ctx.supportLang)} />
          <p class="example">“{cs(`framework.${framework}.example`)}”</p>
        </>
      )}
      {prediction && (
        <div class={`prediction ${prediction.correct ? 'good' : 'miss'}`}>
          <div class="card-kicker">🔮 {t('predict.result')}</div>
          <p>
            {prediction.correct ? '✓ ' : '✗ '}
            {t(prediction.correct ? 'predict.right' : 'predict.wrong', { guess: prediction.text })}
          </p>
          <BilingualText value={bi(`predict.${prediction.key}.why`, ctx.supportLang, ctx.packId)} />
        </div>
      )}
    </div>
  );
}
