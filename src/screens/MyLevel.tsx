import { href, useProfile } from '../app/hooks';
import { t, cl } from '../i18n';
import { currentTarget } from '../store';
import { lastCheckLabel } from './LevelCheck';

export function MyLevel() {
  const profile = useProfile();
  const lastCheck = [...(profile.levelChecks ?? [])].reverse().find((r) => r.target === currentTarget());
  const recent = profile.history.filter((r) => (r.target ?? 'en') === currentTarget()).slice(-12);
  return (
    <div class="screen my-level">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.level')}</h1>
      </header>
      <div class="level-box big">
        <div class="label">{t('results.overall')}</div>
        <div class="value">{cl(`band.${profile.level.band}`)}</div>
      </div>
      <h2>📏 {t('lc.mylevel.latest')}</h2>
      {lastCheck ? (
        <a class="btn wide" href={href.check({ resultId: lastCheck.id })} data-testid="mylevel-check">{lastCheckLabel(lastCheck)}</a>
      ) : (
        <p class="muted">{t('lc.mylevel.none')}</p>
      )}
      <a class="btn wide" href={href.check()}>{t(lastCheck ? 'lc.retake' : 'lc.start')}</a>
      <h2>{t('level.history')}</h2>
      {recent.length === 0 ? (
        <p class="muted">{t('level.noHistory')}</p>
      ) : (
        <ol class="trend">
          {recent.map((r) => (
            <li key={r.id}>
              <a href={href.results(r.id)}>
                <span class="bar" style={{ height: `${r.sessionBand * 25}%` }} title={cl(`band.${r.sessionBand}`)} />
                <span class="date">{new Date(r.at).toLocaleDateString()}</span>
                {r.provisional && <span class="prov">*</span>}
              </a>
            </li>
          ))}
        </ol>
      )}
      <p class="muted small">{t('level.trendNote')}</p>
    </div>
  );
}
