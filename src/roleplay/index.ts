// Role-plays (Sam, 22 Dec 2026): after an episode, the same kind of situation again with new details, spoken for real. The
// device voice (or a classmate) plays the other person; the learner answers aloud, with full, some or no aid (src/aid). It works
// solo on a phone or guided by the teacher in class view. The app does not listen, so each turn says what to get across, and the
// other person's next line follows from that whatever words the learner chose. One listening question at the end.
// Practice only: no level signal and nothing for Redo my mistakes. Rules here; screen: src/screens/RolePlay.tsx.
import { AIDS, leastAid, moreAid, type Aid } from '../aid';
import type { Band, PackMeta, TargetLang } from '../content/types';
import type { RolePlayPack, RolePlayTurn } from './shape';
import { currentTarget, getProfile, update, type RolePlayRecord } from '../store';

export * from './shape';

/** The model line for the learner's band. */
export const lineFor = (turn: Pick<RolePlayTurn, 'easy' | 'full'>, band: Band): string => (band <= 2 ? turn.easy : turn.full);

/** The level a finished round counts as: the most help the learner chose at any point in it. */
export const mostHelp = (used: Aid | undefined, now: Aid): Aid => (used === undefined ? now : AIDS[Math.min(AIDS.indexOf(used), AIDS.indexOf(now))]);
export { leastAid, moreAid };

// ---------- the record: the least help each role-play was finished with (kept on the device) ----------

export const rolePlayKey = (packId: string, episodeId: string, target: TargetLang = currentTarget()) => `${target}:${packId}/${episodeId}`;

export const rolePlayRecord = (packId: string, episodeId: string): RolePlayRecord | undefined => getProfile().focus?.roleplays?.[rolePlayKey(packId, episodeId)];

/** Save a finished round. A class run (record: false) saves nothing. */
export function recordRolePlay(packId: string, episodeId: string, aid: Aid, opts: { record?: boolean } = {}): RolePlayRecord | undefined {
  if (opts.record === false) return undefined;
  const key = rolePlayKey(packId, episodeId);
  const prev = getProfile().focus?.roleplays?.[key];
  const rec: RolePlayRecord = { aid: leastAid(prev?.aid, aid), times: (prev?.times ?? 0) + 1, at: Date.now() };
  update('focus', (f) => ({ ...f, roleplays: { ...(f?.roleplays ?? {}), [key]: rec } }));
  return rec;
}

/** The next role-play in the pack's own order, or undefined after the last. */
export function nextRolePlay(pack: PackMeta | undefined, available: RolePlayPack, episodeId: string): string | undefined {
  const ids = (pack?.chapters ?? []).flatMap((c) => c.episodes.map((e) => e.id)).filter((id) => available[id]);
  return ids[ids.indexOf(episodeId) + 1];
}
