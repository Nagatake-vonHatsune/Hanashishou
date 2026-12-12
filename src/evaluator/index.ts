// Evaluator (SPEC 6.4): session level, the student's own sentences at that level, the ladder one band below
// and above, and a next step. Honest about what it measures: chosen and recognised sentences, not speech.

import { clampBand, type Signal } from '../level';
import type { Band, ContentIndex, Ladder, LadderStep, TargetLang } from '../content/types';

export interface SessionPick {
  sceneId: string;
  text: string;
  ladder?: string;
  lvl?: Band;
  tone?: string;
  stretch?: boolean;
}

export interface SessionRecord {
  id: string;
  packId: string;
  episodeId: string;
  startedAt: number;
  bandAtStart: Band;
  signals: Signal[];
  picks: SessionPick[];
  scenesCompleted: string[];
  opener?: { correct: boolean }; // the opener's comprehension question (kept for later exam-style practice)
}

export interface LadderNeighbour {
  band: Band;
  text: string;
  features: string[]; // what changes between this step and the next one up
}

export interface Sample {
  ladder: string;
  band: Band;
  text: string;
  below?: LadderNeighbour;
  above?: LadderNeighbour;
  features: string[]; // features at the student's own step
}

export interface SceneRef {
  packId: string;
  episodeId: string;
  sceneId: string;
}

export interface EvalResult {
  id: string;
  target?: TargetLang; // absent in results from before target languages (= 'en')
  packId: string;
  episodeId: string;
  at: number;
  sessionBand: Band;
  overallBand: Band;
  provisional: boolean;
  signalCount: number;
  stretched: boolean;
  endedEarly: boolean;
  samples: Sample[];
  nextStep: { features: string[]; scene?: SceneRef; practise?: string };
  actions?: { packId: string; label: string; value: string }[]; // concrete outcomes from the conversation
}

export const PROVISIONAL_BELOW = 6; // fewer signals than this and the result is marked provisional
const MAX_SAMPLES = 4;

/** Level evidence: chosen sentences count at their own level; other signals nudge around the band they happened at. */
export function sessionBand(session: SessionRecord, fallback: Band): Band {
  let sum = 0;
  let weight = 0;
  for (const s of session.signals) {
    if (s.kind === 'choice' && s.lvl) {
      const w = s.stretch ? 2 : 1;
      sum += s.lvl * w;
      weight += w;
    } else if (s.kind !== 'choice') {
      const nudge = s.value >= 0.75 ? 0.5 : s.value < 0.4 ? -0.5 : 0;
      sum += (s.band + nudge) * 0.5;
      weight += 0.5;
    }
  }
  return weight ? clampBand(sum / weight) : fallback;
}

const step = (ladder: Ladder | undefined, b: number): LadderStep | undefined =>
  ladder && b >= 1 && b <= 4 ? ladder[String(b) as keyof Ladder] : undefined;

export function pickSamples(session: SessionRecord, band: Band, ladders: Record<string, Ladder>): Sample[] {
  const seen = new Set<string>();
  const candidates = session.picks
    .filter((p) => p.ladder && p.lvl && ladders[p.ladder])
    .sort((a, b) => Math.abs(a.lvl! - band) - Math.abs(b.lvl! - band) || b.lvl! - a.lvl!);
  const out: Sample[] = [];
  for (const p of candidates) {
    if (seen.has(p.ladder!) || out.length >= MAX_SAMPLES) continue;
    seen.add(p.ladder!);
    const ladder = ladders[p.ladder!];
    const own = step(ladder, p.lvl!)!;
    const lower = step(ladder, p.lvl! - 1);
    const higher = step(ladder, p.lvl! + 1);
    out.push({
      ladder: p.ladder!,
      band: p.lvl!,
      text: p.text,
      features: own.features,
      below: lower && { band: (p.lvl! - 1) as Band, text: lower.text, features: own.features },
      above: higher && { band: (p.lvl! + 1) as Band, text: higher.text, features: higher.features },
    });
  }
  return out;
}

export function nextStep(samples: Sample[], session: SessionRecord, index: ContentIndex): EvalResult['nextStep'] {
  const counts = new Map<string, number>();
  for (const s of samples) for (const f of s.above?.features ?? []) counts.set(f, (counts.get(f) ?? 0) + 1);
  const features = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([f]) => f);
  if (!features.length) return { features };
  const scenes: (SceneRef & { features: string[] })[] = [];
  for (const pack of index.packs)
    for (const ch of pack.chapters)
      for (const ep of ch.episodes)
        for (const sc of ep.scenes) scenes.push({ packId: pack.id, episodeId: ep.id, sceneId: sc.id, features: sc.features });
  const practises = (sc: { features: string[] }) => features.some((f) => sc.features.includes(f));
  const fresh = scenes.find((sc) => practises(sc) && !session.scenesCompleted.includes(sc.sceneId));
  const any = scenes.find(practises);
  const pick = fresh ?? any;
  return { features, scene: pick && { packId: pick.packId, episodeId: pick.episodeId, sceneId: pick.sceneId } };
}

export function evaluate(
  session: SessionRecord,
  overallBand: Band,
  ladders: Record<string, Ladder>,
  index: ContentIndex,
  endedEarly: boolean,
  now = Date.now(),
): EvalResult {
  const band = sessionBand(session, overallBand);
  const samples = pickSamples(session, band, ladders);
  return {
    id: session.id,
    packId: session.packId,
    episodeId: session.episodeId,
    at: now,
    sessionBand: band,
    overallBand,
    provisional: session.signals.length < PROVISIONAL_BELOW,
    signalCount: session.signals.length,
    stretched: band < overallBand,
    endedEarly,
    samples,
    nextStep: { ...nextStep(samples, session, index), practise: samples.find((s) => s.above)?.above?.text },
  };
}
