import { href, useProfile } from '../app/hooks';
import { t, cl } from '../i18n';
import { currentTarget, update } from '../store';
import { TARGET_LANGS } from '../content/types';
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
      <a class="btn wide" href={href.progress()}>📊 {t('prog.title')}</a>
      <h2>🌏 {t('lvl.languages')}</h2>
      <p class="muted small">{t('lvl.languages.hint')}</p>
      <ul class="lang-levels" data-testid="lang-levels">
        {TARGET_LANGS.map((lang) => {
          const lv = profile.levels[lang];
          const check = [...(profile.levelChecks ?? [])].reverse().find((r) => r.target === lang);
          const now = lang === currentTarget();
          return (
            <li key={lang} class={now ? 'now' : ''}>
              <span class="lang-name">{t(`lang.name.${lang}`)}</span>
              <span class="lang-band">{lv ? cl(`band.${lv.band}`) : t('lvl.notStarted')}</span>
              {check && <span class="muted small">📏 {lastCheckLabel(check)}</span>}
              {now ? (
                <span class="chip on">{t('lvl.learningNow')}</span>
              ) : (
                <button type="button" class="chip" onClick={() => update('settings', (s) => ({ ...s, targetLang: lang }))}>
                  {t('lvl.switchTo', { language: t(`lang.name.${lang}`) })}
                </button>
              )}
            </li>
          );
        })}
      </ul>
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
