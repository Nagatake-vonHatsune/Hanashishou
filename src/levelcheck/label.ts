// One-line summaries of a Level Check for Home, My Level and Progress (kept apart so they don't load the check itself).

import { t } from '../i18n';
import type { LevelCheckRecord } from '../store';
import { levelName, type LevelIndex } from './index';

export const levelLabel = (l: LevelIndex) => levelName(l) ?? t('lc.result.pre');

export function lastCheckLabel(rec: LevelCheckRecord): string {
  const date = new Date(rec.at).toLocaleDateString();
  if (rec.verdict) return t('lc.home.sub.checkpoint', { level: levelLabel(rec.aim ?? rec.overall), verdict: t(`lc.verdict.${rec.verdict}`), date });
  return t('lc.home.sub.last', { level: levelLabel(rec.overall), date });
}
