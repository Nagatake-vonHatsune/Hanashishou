// A Level Check result: the level by skill and how sure it is, what to work on first, what has changed since the last check,
// and speaking and writing marked by a person. It says plainly that it is an estimate (docs/LEVEL-CHECK.md).

import { useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { t, cl } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { initialLevel } from '../level';
import { currentTarget, update, type LevelCheckRecord, type TaskMarks } from '../store';
import { LENGTHS, levelName, PASS_SKILL, type LevelIndex } from '../levelcheck';
import { compare, gaps, gapsSince, latestMarks, levelRecords, MAX_GAPS, MAX_NEXT, nextUp, taskShown } from '../levelcheck/diagnose';
import { practiceFor } from '../levelcheck/ideas';
import { levelLabel } from '../levelcheck/label';
import { CEFR_LEVELS, CHECK_SKILLS, type Band, type CefrLevel, type CheckSkill } from '../content/types';

export function CheckResult({ record }: { record: LevelCheckRecord }) {
  const checkpoint = record.purpose === 'checkpoint';
  return (
    <div class="screen results level-check">
      <article class="eval-card" data-testid="lc-result">
        <header class="eval-head">
          <Mascot size="small" />
          <div>
            <div class="card-kicker">{t('results.kicker')}</div>
            <h1>{t(checkpoint ? 'lc.result.checkpoint' : record.purpose === 'review' ? 'lc.result.review' : 'lc.result.title')}</h1>
          </div>
        </header>
        {checkpoint ? <CheckpointPart record={record} /> : <LevelPart record={record} />}
        {record.ideas && <Ideas record={record} />}
        <Tasks record={record} />
        <p class="honest" data-testid="lc-honest">ℹ️ {t('lc.honest', { n: record.asked })}{record.parts?.listening ? ` ${t('lc.honest.hear')}` : ''}</p>
      </article>
      <div class="row actions">
        <a class="btn" href={href.check()}>{t('lc.retake')}</a>
        <a class="btn" href={href.home()}>{t('common.home')}</a>
      </div>
    </div>
  );
}

const Scale = ({ level }: { level: LevelIndex }) => (
  <span class="lc-scale" role="img" aria-label={levelLabel(level)}>
    {CEFR_LEVELS.map((l, i) => <span key={l} aria-hidden="true" class={i <= level ? 'on' : ''}>{l}</span>)}
  </span>
);

/** Fewer answers than the shortest check asks (the learner ended it early): the level is little more than a guess. */
const FEWEST = 3 * LENGTHS.quick.min;

/** Why a skill has no level in this record. */
const missing = (record: LevelCheckRecord, k: CheckSkill) =>
  t(k === 'listening' && !record.heard ? 'lc.notHeard' : record.length === 'quick' && record.purpose !== 'checkpoint' && k === (record.heard ? 'reading' : 'listening') ? 'lc.notInQuick' : 'lc.notAnswered');

/** How sure one skill's level is: clear when it stands alone, likely when it leads well, otherwise on the border. */
function sureness(p: NonNullable<LevelCheckRecord['possible']>[CheckSkill], level: LevelIndex): string {
  if (!p) return '';
  const word = t(p.low === p.high ? 'lc.sure.clear' : p.sure >= 0.6 ? 'lc.sure.likely' : 'lc.sure.border');
  const others = [] as string[];
  for (let l = p.low; l <= p.high; l++) if (l !== level) others.push(levelName(l as LevelIndex) ?? t('lc.result.pre'));
  return others.length ? `${word} · ${t('lc.sure.could', { levels: others.join(' / ') })}` : word;
}

function LevelPart({ record }: { record: LevelCheckRecord }) {
  const profile = useProfile();
  const [applied, setApplied] = useState(false);
  const target = record.target;
  const sameTarget = target === currentTarget();
  const current = profile.level.band;
  const played = profile.history.some((r) => (r.target ?? 'en') === target);
  const name = levelName(record.overall);
  const before = levelRecords(profile.levelChecks, target).filter((r) => r.at < record.at).pop();
  const apply = (b: Band) => {
    update('settings', (s) => ({ ...s, startBand: b }));
    update('level', () => initialLevel(b));
    setApplied(true);
  };
  return (
    <>
      <p class="muted small">{t('lc.mascot.done')}</p>
      <section class="levels">
        <div class="level-box big">
          <div class="label">{t('lc.result.overall')}</div>
          <div class="value" data-testid="lc-overall">{levelLabel(record.overall)}</div>
        </div>
      </section>
      {record.purpose && record.asked < FEWEST && <p class="framing" data-testid="lc-few">🦁 {t('lc.result.few', { n: record.asked })}</p>}
      <p>{t(`lc.cefr.${name ?? 'pre'}`)}</p>

      <section data-testid="lc-profile">
        <h2>{t('lc.result.skills')}</h2>
        <p class="muted small">{t('lc.profile.about')}</p>
        <ul class="lc-skills">
          {CHECK_SKILLS.map((k) => {
            const l = record.skills[k];
            return (
              <li key={k} data-skill={k}>
                <span class="lc-skill-name">{t(`lc.skill.${k}`)}</span>
                {l === undefined ? <span class="muted small">{missing(record, k)}</span> : <Scale level={l} />}
                {l !== undefined && (
                  <span class="lc-can small">
                    {l < 0 ? t('lc.can.pre') : t(`lc.can.${k}.${CEFR_LEVELS[l as number]}`)}
                    {record.possible?.[k] && <span class="muted"> ({sureness(record.possible[k], l)})</span>}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <p class="muted small">{t('lc.score', { right: record.correct, n: record.asked })}{record.guessed ? ` · ${t('lc.guessed', { n: record.guessed })}` : ''}</p>
        {record.possible && <p class="muted small">{t('lc.sure.about')}</p>}
      </section>

      {before && <Since before={before} now={record} />}

      <section class="lc-equiv">
        {target === 'en' && (
          <>
            <div class="level-box"><div class="label">{t('lc.result.equiv.ielts')}</div><div class="value" data-testid="lc-ielts">{t(`lc.ielts.${name ?? 'pre'}`)}</div></div>
            <p class="muted small">{t('lc.equiv.note.en')}</p>
          </>
        )}
        {target === 'ja' && (
          <>
            <div class="level-box"><div class="label">{t('lc.result.equiv.jlpt')}</div><div class="value" data-testid="lc-jlpt">{t(`lc.jlpt.${name ?? 'pre'}`)}</div></div>
            <p class="muted small">{t('lc.equiv.note.ja')}</p>
          </>
        )}
        {target === 'ms' && <p class="muted small">{t('lc.equiv.note.ms')}</p>}
      </section>

      {sameTarget && (
        <section class="lc-suggest">
          <div class="levels">
            <div class="level-box">
              <div class="label">{t('lc.result.scenes')}</div>
              <div class="value">{played ? cl(`band.${current}`) : '–'}</div>
              {!played && <div class="muted small">{t('lc.result.scenes.none')}</div>}
            </div>
            <div class="level-box">
              <div class="label">{t('lc.result.suggest')}</div>
              <div class="value" data-testid="lc-band">{cl(`band.${record.band}`)}</div>
              <div class="muted small">CEFR {t(`band.equiv.cefr.${record.band}`)}</div>
            </div>
          </div>
          {applied ? (
            <p class="framing" data-testid="lc-applied">🦁 {t('lc.applied', { band: cl(`band.${record.band}`) })}</p>
          ) : current === record.band ? (
            <p class="framing">✓ {t('lc.same')}</p>
          ) : (
            <button type="button" class="btn primary wide" data-testid="lc-apply" onClick={() => apply(record.band)}>
              {t('lc.apply', { band: cl(`band.${record.band}`) })}
            </button>
          )}
        </section>
      )}
    </>
  );
}

/** Skill by skill against the check before this one. Only a clear difference counts as a change. */
function Since({ before, now }: { before: LevelCheckRecord; now: LevelCheckRecord }) {
  const { fixed, still } = gapsSince(before, now);
  const names = (ids: string[]) => ids.slice(0, MAX_GAPS).map((id) => t(`lc.idea.${id}`)).join(' · ');
  return (
    <section class="lc-since" data-testid="lc-since">
      <h2>{t('lc.since.title', { date: new Date(before.at).toLocaleDateString() })}</h2>
      <ul class="lc-skills">
        {compare(before, now).map(({ skill, change, from, to }) => {
          const step = { from: from === undefined ? '' : levelLabel(from), to: levelLabel(to) };
          return (
            <li key={skill} data-change={change}>
              <span class="lc-skill-name">{t(`lc.skill.${skill}`)}</span>
              <span class={change === 'up' ? 'lc-up' : ''}>
                {change === 'up' ? '▲ ' : change === 'down' ? '▼ ' : ''}{t(`lc.since.${change}`, step)}
                {change === 'same' && from !== to && <span class="muted small"> ({step.from} → {step.to})</span>}
              </span>
            </li>
          );
        })}
      </ul>
      {fixed.length > 0 && <p class="small">✓ {t('lc.since.fixed', { ideas: names(fixed) })}</p>}
      {still.length > 0 && <p class="small">{t('lc.since.still', { ideas: names(still) })}</p>}
      <p class="muted small">{t('lc.since.why')}</p>
    </section>
  );
}

function CheckpointPart({ record }: { record: LevelCheckRecord }) {
  const level = levelLabel(record.aim ?? 0);
  const verdict = record.verdict ?? 'notyet';
  return (
    <>
      <section class="levels">
        <div class={`level-box big lc-verdict ${verdict}`}>
          <div class="label">{t('lc.cp.title', { level })}</div>
          <div class="value" data-testid="lc-verdict" data-verdict={verdict}>{verdict === 'reached' ? '✓ ' : ''}{t(`lc.cp.${verdict}`, { level })}</div>
          <div class="muted small">{t('lc.score', { right: record.correct, n: record.asked })} ({Math.round((100 * record.correct) / Math.max(1, record.asked))}%)</div>
        </div>
      </section>
      <p>{t(`lc.cp.${verdict}.next`)}</p>
      <section data-testid="lc-profile">
        <h2>{t('lc.profile.checkpoint')}</h2>
        <ul class="lc-skills">
          {CHECK_SKILLS.map((k) => {
            const p = record.parts?.[k];
            return (
              <li key={k} data-skill={k}>
                <span class="lc-skill-name">{t(`lc.skill.${k}`)}</span>
                {p ? (
                  <span>{t('lc.score', { right: p.right, n: p.total })}{p.right / Math.max(1, p.total) < PASS_SKILL && <span class="muted small"> · {t('lc.cp.low')}</span>}</span>
                ) : (
                  <span class="muted small">{t('lc.notHeard')}</span>
                )}
              </li>
            );
          })}
        </ul>
        <p class="muted small">{t('lc.cp.rule')}</p>
      </section>
    </>
  );
}

/** What to work on: missed ideas at the learner's own level first, then the next step up, each with a place to practise. */
function Ideas({ record }: { record: LevelCheckRecord }) {
  const own = gaps(record.ideas).slice(0, MAX_GAPS);
  const up = nextUp(record.ideas).slice(0, MAX_NEXT);
  const sameTarget = record.target === currentTarget();
  const row = (id: string, note?: string) => (
    <li key={id} data-idea={id}>
      <span class="lc-skill-name">{t(`lc.idea.${id}`)}</span>
      {note && <span class="muted small">{note}</span>}
      {sameTarget && <a class="btn small" href={practiceFor(id, record.target)} aria-label={`${t('lc.ideas.practise')}: ${t(`lc.idea.${id}`)}`}>{t('lc.ideas.practise')}</a>}
    </li>
  );
  return (
    <section class="lc-ideas" data-testid="lc-ideas">
      <h2>{t('lc.ideas.title')}</h2>
      {own.length ? (
        <>
          <p class="muted small">{t('lc.ideas.why')}</p>
          <ul class="lc-skills">{own.map((id) => row(id, t('lc.ideas.missed', { n: record.ideas![id].m, total: record.ideas![id].n })))}</ul>
        </>
      ) : (
        <p>{t(record.verdict && record.verdict !== 'reached' ? 'lc.ideas.parts' : 'lc.ideas.none')}</p>
      )}
      {up.length > 0 && (
        <>
          <h3>{t('lc.ideas.next')}</h3>
          <p class="muted small">{t('lc.ideas.next.why')}</p>
          <ul class="lc-skills">{up.map((id) => row(id))}</ul>
        </>
      )}
      <p class="muted small">{t('lc.ideas.noShow')}</p>
    </section>
  );
}

const MARK_VALUES = [2, 1, 0] as const;
const MAX_TEXT = 6000;

/** Speaking and writing: a task at a level, marked against four statements by the teacher or the learner. The app hears and
 *  marks nothing, so this never changes the level above. */
function Tasks({ record }: { record: LevelCheckRecord }) {
  const [open, setOpen] = useState(false);
  const [skill, setSkill] = useState<TaskMarks['skill']>('speaking');
  const [level, setLevel] = useState<CefrLevel>(CEFR_LEVELS[Math.max(0, record.aim ?? record.overall)]);
  const [task, setTask] = useState(1);
  const [by, setBy] = useState<TaskMarks['by']>('self');
  const [marks, setMarks] = useState<(number | null)[]>([null, null, null, null]);
  const [text, setText] = useState('');
  const clear = () => { setMarks([null, null, null, null]); setText(''); };
  const ready = marks.every((m) => m !== null);
  const language = t(`lang.name.${record.target}`);
  const save = () => {
    const m: TaskMarks = { skill, level, task, marks: marks as number[], by, at: Date.now(), ...(skill === 'writing' && text.trim() ? { text: text.trim().slice(0, MAX_TEXT) } : {}) };
    update('levelChecks', (list) => list.map((r) => (r.id === record.id ? { ...r, marks: [...(r.marks ?? []), m].slice(-10) } : r)));
    clear();
    setOpen(false);
  };
  return (
    <section class="lc-tasks" data-testid="lc-tasks">
      <h2>{t('lc.prod.title')}</h2>
      {latestMarks(record.marks).map((m) => (
        <p key={`${m.skill}/${m.level}`} data-testid="lc-task-result" data-shown={taskShown(m.marks)}>
          {taskShown(m.marks) ? '✓ ' : ''}{t(taskShown(m.marks) ? 'lc.prod.shown' : 'lc.prod.notshown', { skill: t(`lc.skill.${m.skill}`), level: m.level })}
          <span class="muted small"> · {t(`lc.prod.by.${m.by}`)}</span>
        </p>
      ))}
      {!open ? (
        <>
          <p class="muted small">{t('lc.prod.intro', { language })}</p>
          <button type="button" class="btn wide" data-testid="lc-task-open" onClick={() => setOpen(true)}>🗣️ {t('lc.prod.add')}</button>
        </>
      ) : (
        <div class="lc-task">
          <div class="segmented">
            {(['speaking', 'writing'] as const).map((k) => (
              <button key={k} type="button" class={`btn small${skill === k ? ' primary' : ''}`} aria-pressed={skill === k} data-testid={`lc-task-${k}`} onClick={() => { setSkill(k); clear(); }}>{t(`lc.skill.${k}`)}</button>
            ))}
          </div>
          <div class="option-row">
            <div class="option-label">{t('lc.prod.level')}</div>
            <div class="segmented lc-levels">
              {CEFR_LEVELS.map((l) => (
                <button key={l} type="button" class={`btn small${level === l ? ' primary' : ''}`} aria-pressed={level === l} onClick={() => { setLevel(l); clear(); }}>{l}</button>
              ))}
            </div>
          </div>
          <div class="card lc-task-card">
            <p data-testid="lc-task-text"><strong>{t(`lc.task.${skill}.${level}.${task}`)}</strong></p>
            <p class="muted small">{t(skill === 'speaking' ? 'lc.prod.speak.how' : 'lc.prod.write.how')}</p>
            <button type="button" class="link-btn small" data-testid="lc-task-other" onClick={() => { setTask(task === 1 ? 2 : 1); clear(); }}>🔁 {t('lc.prod.other')}</button>
          </div>
          {skill === 'writing' && (
            <label class="lc-text">
              <span class="option-label">{t('lc.prod.write.label')}</span>
              <textarea rows={6} lang={record.target} maxLength={MAX_TEXT} value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
              <span class="muted small">{t('lc.prod.write.kept')}</span>
            </label>
          )}
          <div class="option-row">
            <div class="option-label">{t('lc.prod.who')}</div>
            <div class="segmented">
              {(['self', 'teacher'] as const).map((w) => (
                <button key={w} type="button" class={`btn small${by === w ? ' primary' : ''}`} aria-pressed={by === w} onClick={() => setBy(w)}>{t(`lc.prod.${w}`)}</button>
              ))}
            </div>
          </div>
          <ol class="lc-marks">
            {marks.map((m, i) => {
              const id = `lc-mark-${skill}-${level}-${i + 1}`;
              return (
                <li key={id}>
                  <span id={id}>{t(`lc.mark.${skill}.${level}.${i + 1}`)}</span>
                  <div class="segmented" role="group" aria-labelledby={id}>
                    {MARK_VALUES.map((v) => (
                      <button key={v} type="button" class={`btn small${m === v ? ' primary' : ''}`} aria-pressed={m === v} data-testid={`lc-mark-${v}`} onClick={() => setMarks(marks.map((x, j) => (j === i ? v : x)))}>{t(`lc.prod.mark.${v}`)}</button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
          <p class="muted small">{t('lc.prod.rule')}</p>
          <button type="button" class="btn primary wide" disabled={!ready} data-testid="lc-task-save" onClick={save}>{t('lc.prod.save')}</button>
        </div>
      )}
    </section>
  );
}
