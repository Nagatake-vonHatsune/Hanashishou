// What Hanashishou knows of a student, for the progress report (src/classrecord/report.ts draws it).
import { progressDoc, type Cell, type ReportDoc } from '../classrecord/report';
import { totals, type ClassRecord, type Lang, type LevelResult } from '../classrecord/format';
import { tr } from '../classrecord/strings';
import type { ContentIndex, TargetLang } from '../content/types';
import { clIn, tIn } from '../i18n';
import { initialLevel } from '../level';
import { levelName } from '../levelcheck';
import { dueMistakesFor } from '../mistakes';
import { langStats } from '../progress';
import { sceneKey, type Profile } from '../store';
import type { ProfileData } from '../store';
import { deckFor } from '../vocab/deck';
import { dueToday } from '../vocab/quiz';
import { inEvery } from './screens';

const wholeProfile = (d: ProfileData): Profile => ({ ...d, level: d.levels[d.settings.targetLang ?? 'en'] ?? initialLevel(d.settings.startBand) });

/** The Level Checks of a learner, oldest first. */
export function levelResults(d: ProfileData): LevelResult[] {
  return [...(d.levelChecks ?? [])]
    .sort((a, b) => a.at - b.at)
    .map((r) => ({
      at: new Date(r.at).toISOString(),
      lang: r.target,
      ...(r.length ? { pace: r.length } : {}),
      level: levelName(r.overall) ?? 'A0',
      right: r.correct,
      total: r.asked,
      areas: Object.entries(r.skills).map(([k, l]) => ({ name: inEvery((x) => tIn(x, `lc.skill.${k}`)), level: levelName(l!) ?? 'A0', right: 0, total: 0 })),
    }));
}

export function studentProgress(x: { data: ProfileData; index: ContentIndex; name: string; lang: Lang; detail: boolean; classes: ClassRecord[]; now?: number }): ReportDoc {
  const { lang, data } = x;
  const now = x.now ?? Date.now();
  const target: TargetLang = data.settings.targetLang ?? 'en';
  const p = wholeProfile(data);
  const s = langStats(p, target, x.index, now);
  const lastTest = (data.exam?.runs ?? []).find((r) => (r.target ?? 'en') === target);
  const facts: Array<[string, Cell]> = [
    [tr(lang, 'r.level_now'), clIn(lang, `band.${p.level.band}`)],
    [tr(lang, 'r.talks'), `${s.episodesDone}/${s.episodesTotal}`],
    [tr(lang, 'r.practice_all'), Math.round(s.minutes)],
    [tr(lang, 'r.deck'), s.words],
    ...(lastTest ? [[tr(lang, 'r.tests'), `${lastTest.right}/${lastTest.total}`] as [string, Cell]] : []),
  ];
  const rows = (x.index.byTarget[target]?.packs ?? [])
    .map((pack): Cell[] | null => {
      const scenes = pack.chapters.flatMap((c) => c.episodes.flatMap((e) => e.scenes.map((sc) => !!data.scenes[sceneKey(pack.id, e.id, sc.id, target)]?.completedAt)));
      const done = scenes.filter(Boolean).length;
      return done ? [clIn(lang, 'pack.title', pack.id), `${done}/${scenes.length}`] : null;
    })
    .filter((r): r is Cell[] => !!r);
  const next: string[] = [];
  const redo = dueMistakesFor(target, data.mistakes ?? [], now).length;
  if (redo) next.push(tr(lang, 'n.redo', { n: redo }));
  const due = dueToday(deckFor(data.vocab, target), now);
  if (due) next.push(tr(lang, 'n.due', { n: due }));
  if (!s.latestCheck) next.push(tr(lang, 'n.check'));
  next.push(tr(lang, 'n.daily'));
  return progressDoc({
    student: x.name,
    lang,
    detail: x.detail,
    now,
    facts,
    ...(rows.length ? { chapters: { title: tr(lang, 'r.by_topic'), head: [tr(lang, 'r.topic'), tr(lang, 'r.scenes')], rows, w: [0.75, 0.25] } } : {}),
    levels: levelResults(data).filter((l) => l.lang === target),
    // Redo my mistakes keeps which idea was missed, not what was said: the words of the mistakes come from the classes.
    mistakes: totals(x.classes).mistakes.filter((m) => !m.fixed),
    next,
    classes: x.classes,
  });
}
