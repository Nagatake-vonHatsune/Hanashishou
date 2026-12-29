// Simulated learners through the Level Check: `npx tsx scripts/levelcheck-sim.ts`. Prints how often the check gives back the
// level each learner was given. A simulation tests the rules, not the questions: the learners behave the way this file says.
// The figures in docs/LEVEL-CHECK.md come from here.
//
// A learner has a level on a continuous line (1.3 is a little way into A2); a question has a difficulty near its own level,
// spread by `noise`, because no level is certain until it is tried out. When the learner does not know the answer, they say
// "not sure" half the time and otherwise guess among the four options, and own up to the guess eight times in ten.

import { answer, checkpointResult, isFinished, LENGTHS, newCheck, newCheckpoint, nextItem, outcome, stopSkill, CHECK_LENGTHS, type CheckLength, type CheckOptions } from '../src/levelcheck';
import { compare, recordOf } from '../src/levelcheck/diagnose';
import { CEFR_LEVELS, CHECK_SKILLS, type CheckItem } from '../src/content/types';

let seed = 7;
const rng = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const gauss = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

const per = { words: 20, reading: 16, listening: 20, situations: 16 };
const make = (noise: number) => {
  const items: CheckItem[] = [];
  const diff = new Map<string, number>();
  for (const skill of CHECK_SKILLS)
    CEFR_LEVELS.forEach((level, l) => {
      for (let n = 0; n < per[skill]; n++) {
        const id = `${skill}_${level}_${n}`;
        items.push({ id, skill, level, idea: `i${n % 6}`, prompt: id, options: ['a', 'b', 'c', 'd'] });
        diff.set(id, l + noise * gauss());
      }
    });
  return { items, diff };
};

function reply(ability: number, difficulty: number, slope: number): { correct: boolean; sure: boolean } {
  const knows = rng() < 1 / (1 + Math.exp(-(slope * (ability - difficulty) + 0.4)));
  if (knows) return { correct: true, sure: rng() < 0.95 };
  if (rng() < 0.5) return { correct: false, sure: false };
  return { correct: rng() < 0.25, sure: rng() < 0.2 };
}

function placed(length: CheckLength, noise: number, slope: number, n = 4000) {
  const bank = make(noise);
  let exact = 0, near = 0, asked = 0, skillExact = 0, skillNear = 0, skills = 0;
  for (let i = 0; i < n; i++) {
    const ability = -1 + rng() * 6; // below A1 to the top of C1
    const truth = Math.min(4, Math.floor(ability));
    let s = newCheck({ length, start: Math.max(0, Math.min(3, truth + Math.round(gauss()))) });
    while (!isFinished(s)) {
      const it = nextItem(s, bank.items, rng);
      if (!it) { s = stopSkill(s); continue; }
      const r = reply(ability, bank.diff.get(it.id)!, slope);
      s = answer(s, it, r.correct, r.sure);
    }
    const o = outcome(s);
    asked += o.asked;
    if (o.overall === truth) exact++;
    if (Math.abs(o.overall - truth) <= 1) near++;
    for (const l of Object.values(o.skills)) { skills++; if (l === truth) skillExact++; if (Math.abs(l! - truth) <= 1) skillNear++; }
  }
  const pc = (x: number, d: number) => `${Math.round((x / d) * 100)}%`;
  return `${length.padEnd(9)} noise ${noise} slope ${slope}  asked ${(asked / n).toFixed(0)}  overall exact ${pc(exact, n)}, within one ${pc(near, n)}  one skill exact ${pc(skillExact, skills)}, within one ${pc(skillNear, skills)}`;
}

console.log('Finding a level');
for (const l of CHECK_LENGTHS) for (const [noise, slope] of [[0.3, 1.5], [0.3, 2.2], [0.7, 1.5]]) console.log(' ', placed(l, noise, slope));

console.log('Checkpoint: how often "reached" is given, by how far the learner is above (+) or below (-) the start of the level');
for (const l of CHECK_LENGTHS) {
  const bank = make(0.3);
  const row = [-1, -0.5, 0, 0.5, 1].map((d) => {
    let ok = 0;
    for (let i = 0; i < 2000; i++) {
      let s = newCheckpoint(2, l, bank.items, { rng });
      while (!isFinished(s)) { const it = nextItem(s, bank.items, rng)!; const r = reply(2 + d, bank.diff.get(it.id)!, 1.5); s = answer(s, it, r.correct, r.sure); }
      if (checkpointResult(s).verdict === 'reached') ok++;
    }
    return `${d >= 0 ? '+' : ''}${d}: ${Math.round(ok / 20)}%`;
  });
  console.log(`  ${l.padEnd(9)} ${LENGTHS[l].each * 4} questions  ${row.join('  ')}`);
}

console.log('Two checks: how often one skill is shown as changed, by how far the learner has really moved');
for (const l of CHECK_LENGTHS) {
  const bank = make(0.3);
  const one = (ability: number, opts: CheckOptions, at: number, recent = new Set<string>()) => {
    let s = newCheck({ length: l, ...opts });
    while (!isFinished(s)) { const it = nextItem(s, bank.items, rng, recent); if (!it) { s = stopSkill(s); continue; } const r = reply(ability, bank.diff.get(it.id)!, 1.5); s = answer(s, it, r.correct, r.sure); }
    return recordOf(s, 'en', true, at);
  };
  const row = [0, 0.5, 1].map((moved) => {
    let up = 0, down = 0, all = 0;
    for (let i = 0; i < 1000; i++) {
      const a = rng() * 4; // A1 to the top of B2
      const before = one(a, { start: Math.max(0, Math.min(3, Math.floor(a))) }, 1);
      const now = one(a + moved, { purpose: 'review', starts: before.skills }, 2, new Set(before.ids));
      for (const c of compare(before, now)) { all++; if (c.change === 'up') up++; if (c.change === 'down') down++; }
    }
    return `+${moved} level: up ${Math.round((100 * up) / all)}%, lower ${Math.round((100 * down) / all)}%`;
  });
  console.log(`  ${l.padEnd(9)} ${row.join('  |  ')}`);
}
