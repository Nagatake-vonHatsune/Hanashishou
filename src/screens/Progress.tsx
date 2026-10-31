// Progress dashboard and a one-page report the student can print, save as PDF or share with a teacher.
// Everything is computed on the device from saved progress (src/progress); nothing is uploaded.

import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { t, cl } from '../i18n';
import { currentTarget } from '../store';
import { langStats, quizAccuracy, streak, trend, type LangStats } from '../progress';
import { levelName } from '../levelcheck';
import { TARGET_LANGS, type ContentIndex, type TargetLang } from '../content/types';

const ARROW = { up: '↑', down: '↓', same: '→' } as const;
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

function useIndex() {
  const [index, setIndex] = useState<ContentIndex | null>(null);
  useEffect(() => {
    void loadIndex().then(setIndex);
  }, []);
  return index;
}

const checkLabel = (r?: { overall: number }) => (r ? (levelName(r.overall as -1) ?? t('lc.result.pre')) : '–');

export function Progress({ report }: { report?: boolean }) {
  const profile = useProfile();
  const index = useIndex();
  const [lang, setLang] = useState<TargetLang>(currentTarget());
  if (!index) return <div class="screen center">{t('common.loading')}</div>;
  const all = TARGET_LANGS.map((l) => langStats(profile, l, index));
  if (report) return <Report all={all} />;
  const s = all.find((x) => x.target === lang)!;
  const days = streak(profile);
  const quiz = quizAccuracy(profile);

  return (
    <div class="screen progress">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>📊 {t('prog.title')}</h1>
      </header>
      <p class="muted small">{t('prog.intro')}</p>
      <div class="chips" role="group">
        {TARGET_LANGS.map((l) => (
          <button key={l} type="button" class={`chip${l === lang ? ' on' : ''}`} aria-pressed={l === lang} onClick={() => setLang(l)}>
            {t(`lang.name.${l}`)}
          </button>
        ))}
      </div>

      {!s.started ? (
        <p class="muted">{t('prog.notStarted', { language: t(`lang.name.${lang}`) })}</p>
      ) : (
        <div class="stat-grid" data-testid="progress-stats">
          <Stat label={t('prog.level')} value={s.band ? cl(`band.${s.band}`) : '–'} sub={s.band ? `CEFR ${t(`band.equiv.cefr.${s.band}`)}` : undefined} />
          <Stat
            label={t('prog.levelCheck')}
            value={s.latestCheck ? `${checkLabel(s.firstCheck)} → ${checkLabel(s.latestCheck)}` : checkLabel(s.firstCheck)}
            sub={s.latestCheck ? t('prog.sinceFirst') : s.firstCheck ? t('prog.oneCheck') : t('prog.noCheck')}
          />
          <Stat label={t('prog.scenes')} value={`${s.scenesDone} / ${s.scenesTotal}`} bar={pct(s.scenesDone, s.scenesTotal)} sub={t('prog.episodes', { n: s.episodesDone, total: s.episodesTotal })} />
          <Stat label={t('prog.time')} value={t('prog.minutes', { n: s.minutes })} sub={weekLine(s.minutesWeek.thisWeek, s.minutesWeek.lastWeek, 'prog.minutesShort')} />
          <Stat label={t('prog.sessions')} value={String(s.sessions)} sub={weekLine(s.sessionsWeek.thisWeek, s.sessionsWeek.lastWeek)} />
          <Stat
            label={t('prog.sessionLevel')}
            value={s.recentBands !== undefined ? s.recentBands.toFixed(1) : s.firstBands !== undefined ? s.firstBands.toFixed(1) : '–'}
            sub={s.recentBands !== undefined ? `${t('prog.firstFive', { n: s.firstBands!.toFixed(1) })} ${ARROW[trend(s.recentBands, s.firstBands)!]}` : t('prog.needMore')}
          />
          <Stat label={t('prog.words')} value={String(s.words)} sub={t('prog.mastered', { n: s.mastered })} bar={pct(s.mastered, s.words)} />
          <Stat label={t('prog.frameworks')} value={`${s.frameworksDone} / ${s.frameworksTotal}`} bar={pct(s.frameworksDone, s.frameworksTotal)} />
          <Stat label={t('prog.streak')} value={(days === 1 ? t('prog.day') : t('prog.days', { n: days }))} sub={t('prog.allLanguages')} />
        </div>
      )}

      {quiz.length > 0 && (
        <section>
          <h2>🎯 {t('prog.quiz')}</h2>
          <ul class="bars">
            {quiz.map((q) => (
              <li key={q.mode}>
                <span>{t(`vocab.mode.${q.mode}`)}</span>
                <span class="bar-track"><span class="bar-fill" style={{ width: `${Math.round(q.rate * 100)}%` }} /></span>
                <span class="muted small">{Math.round(q.rate * 100)}% · {q.total}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2>🌏 {t('prog.compare')}</h2>
        <Compare all={all} />
      </section>
      <p class="muted small">{t('prog.honest')}</p>
      <a class="btn primary wide" href={href.progress(true)} data-testid="progress-report">📄 {t('prog.report')}</a>
    </div>
  );
}

function weekLine(now: number, before: number, unitKey?: string): string {
  const fmt = (n: number) => (unitKey ? t(unitKey, { n }) : String(n));
  const dir = trend(now, before)!;
  return t('prog.week', { now: fmt(now), before: fmt(before), arrow: ARROW[dir] });
}

function Stat({ label, value, sub, bar }: { label: string; value: string; sub?: string; bar?: number }) {
  return (
    <div class="stat">
      <div class="label">{label}</div>
      <div class="value">{value}</div>
      {bar !== undefined && <span class="bar-track"><span class="bar-fill" style={{ width: `${bar}%` }} /></span>}
      {sub && <div class="muted small">{sub}</div>}
    </div>
  );
}

function Compare({ all }: { all: LangStats[] }) {
  return (
    <table class="compare" data-testid="progress-compare">
      <thead>
        <tr>
          <th>{t('prog.language')}</th>
          <th>{t('prog.level')}</th>
          <th>{t('prog.scenes')}</th>
          <th>{t('prog.words')}</th>
          <th>{t('prog.levelCheck')}</th>
        </tr>
      </thead>
      <tbody>
        {all.map((s) => (
          <tr key={s.target}>
            <td>{t(`lang.name.${s.target}`)}</td>
            <td>{s.band ? cl(`band.${s.band}`) : '–'}</td>
            <td>{s.scenesDone}/{s.scenesTotal}</td>
            <td>{s.words}</td>
            <td>{checkLabel(s.latestCheck ?? s.firstCheck)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The report as plain text, for sharing in a chat or email. */
export function reportText(all: LangStats[], name: string, days: number, date = new Date()): string {
  const lines = [`Hanashishou 話匠 · ${t('prog.reportTitle')}`, `${name ? `${name} · ` : ''}${date.toLocaleDateString()}`, ''];
  for (const s of all.filter((x) => x.started)) {
    lines.push(`${t(`lang.name.${s.target}`)}: ${s.band ? cl(`band.${s.band}`) : '–'}${s.band ? ` (CEFR ${t(`band.equiv.cefr.${s.band}`)})` : ''}`);
    if (s.firstCheck) lines.push(`  ${t('prog.levelCheck')}: ${checkLabel(s.firstCheck)}${s.latestCheck ? ` → ${checkLabel(s.latestCheck)}` : ''}`);
    lines.push(`  ${t('prog.scenes')}: ${s.scenesDone}/${s.scenesTotal} · ${t('prog.time')}: ${t('prog.minutes', { n: s.minutes })} · ${t('prog.sessions')}: ${s.sessions}`);
    lines.push(`  ${t('prog.words')}: ${s.words} (${t('prog.mastered', { n: s.mastered })}) · ${t('prog.frameworks')}: ${s.frameworksDone}/${s.frameworksTotal}`);
  }
  lines.push('', `${t('prog.streak')}: ${(days === 1 ? t('prog.day') : t('prog.days', { n: days }))}`, '', t('prog.honest'));
  return lines.join('\n');
}

function Report({ all }: { all: LangStats[] }) {
  const profile = useProfile();
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);
  const days = streak(profile);
  const started = all.filter((s) => s.started);
  const recent = [...profile.history].sort((a, b) => b.at - a.at).slice(0, 10);
  const text = reportText(all, name, days);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Hanashishou progress', text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      }
    } catch {
      /* cancelled */
    }
  };
  return (
    <div class="screen progress report" data-testid="report">
      <header class="screen-head no-print">
        <a class="icon-btn" href={href.progress()} aria-label={t('prog.title')}>←</a>
        <h1>📄 {t('prog.report')}</h1>
      </header>
      <label class="field no-print">
        <span class="small">{t('prog.name')}</span>
        <input type="text" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} placeholder={t('prog.name.ph')} />
      </label>
      <article class="report-page">
        <h1>Hanashishou 話匠 · {t('prog.reportTitle')}</h1>
        <p>{name && <strong>{name} · </strong>}{new Date().toLocaleDateString()}</p>
        {started.length === 0 && <p class="muted">{t('prog.reportEmpty')}</p>}
        {started.map((s) => (
          <section key={s.target}>
            <h2>{t(`lang.name.${s.target}`)}: {s.band ? cl(`band.${s.band}`) : '–'} {s.band && <span class="muted">(CEFR {t(`band.equiv.cefr.${s.band}`)})</span>}</h2>
            <ul>
              {s.firstCheck && <li>{t('prog.levelCheck')}: {checkLabel(s.firstCheck)}{s.latestCheck && ` → ${checkLabel(s.latestCheck)}`}</li>}
              <li>{t('prog.scenes')}: {s.scenesDone}/{s.scenesTotal} · {t('prog.episodes', { n: s.episodesDone, total: s.episodesTotal })}</li>
              <li>{t('prog.time')}: {t('prog.minutes', { n: s.minutes })} · {t('prog.sessions')}: {s.sessions}</li>
              <li>{t('prog.words')}: {s.words} ({t('prog.mastered', { n: s.mastered })}) · {t('prog.frameworks')}: {s.frameworksDone}/{s.frameworksTotal}</li>
              {s.recentBands !== undefined && <li>{t('prog.sessionLevel')}: {t('prog.firstFive', { n: s.firstBands!.toFixed(1) })} → {s.recentBands.toFixed(1)}</li>}
            </ul>
          </section>
        ))}
        {recent.length > 0 && (
          <section>
            <h2>{t('prog.recent')}</h2>
            <table class="compare">
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id}>
                    <td>{new Date(r.at).toLocaleDateString()}</td>
                    <td>{t(`lang.name.${r.target ?? 'en'}`)}</td>
                    <td>{cl(`episode.${r.episodeId}.title`, r.packId)}</td>
                    <td>{cl(`band.${r.sessionBand}`)}{r.provisional ? '*' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        <p>{t('prog.streak')}: {(days === 1 ? t('prog.day') : t('prog.days', { n: days }))}</p>
        <p class="muted small">{t('prog.honest')}</p>
      </article>
      <div class="row wrap no-print">
        <button type="button" class="btn primary" onClick={() => window.print()}>🖨️ {t('prog.print')}</button>
        <button type="button" class="btn" onClick={() => void share()} data-testid="report-share">📤 {t('fb.share')}</button>
      </div>
      {copied && <p class="small good-text no-print">{t('fb.copied')}</p>}
    </div>
  );
}
