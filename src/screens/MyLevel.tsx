import { href, useProfile } from '../app/hooks';
import { t, cl } from '../i18n';
import { currentTarget } from '../store';

export function MyLevel() {
  const profile = useProfile();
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
