// Course chapter tags for the Malay scenes (content/packs/<pack>/targets/ms/course.json, see docs/AUTHORING.md).
// The build checks each file against its story; this pins which scenes the plan links to a chapter and the file rules.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const PACKS = path.resolve(import.meta.dirname, '../../content/packs');

interface Tag {
  chapter: number;
  plannedChapter: number;
  firstMet: string[];
}

const tags = (): Record<string, Record<string, Tag>> => {
  const out: Record<string, Record<string, Tag>> = {};
  for (const pack of fs.readdirSync(PACKS)) {
    const file = path.join(PACKS, pack, 'targets', 'ms', 'course.json');
    if (fs.existsSync(file)) out[pack] = JSON.parse(fs.readFileSync(file, 'utf8'));
  }
  return out;
};

// docs/stage-2-plan.md section 5 in Cikgu Sensai, with the optional chapter 16 anchors: episode → pack and planned chapter.
const PLAN: Record<string, [string, number]> = {
  grab_ride_chat: ['daily-life', 10],
  new_neighbour: ['home-condo', 10],
  report_deadline: ['office', 11],
  guardhouse_parcel: ['home-condo', 12],
  ceiling_leak: ['home-condo', 12],
  aircon_repair: ['home-condo', 12],
  clinic_visit: ['health', 13],
  pharmacy_advice: ['health', 13],
  clinic_registration: ['health', 13],
  weekend_plans: ['social', 14],
  lost_wallet: ['daily-life', 15],
  missed_bus: ['daily-life', 16],
  wrong_order: ['daily-life', 16],
  noisy_renovation: ['home-condo', 16],
  team_dinner: ['office', 17],
};

describe('Malay course chapter tags', () => {
  it('tags every scene the Stage 2 plan links to a chapter, in the pack the plan names, and no others', () => {
    const all = tags();
    const found = Object.fromEntries(Object.entries(all).flatMap(([pack, eps]) => Object.entries(eps).map(([ep, t]) => [ep, [pack, t.plannedChapter]])));
    expect(found).toEqual(PLAN);
  });

  it('keeps the rules: whole chapters 1 to 18, never earlier than planned, a clean firstMet list', () => {
    for (const [pack, eps] of Object.entries(tags())) {
      for (const [ep, t] of Object.entries(eps)) {
        const where = `${pack}/${ep}`;
        expect(Number.isInteger(t.chapter) && t.chapter >= 1 && t.chapter <= 18, `${where} chapter`).toBe(true);
        expect(t.chapter, `${where} is earlier than planned`).toBeGreaterThanOrEqual(t.plannedChapter);
        expect(new Set(t.firstMet).size, `${where} firstMet duplicates`).toBe(t.firstMet.length);
        expect(t.firstMet.every((w) => w === w.toLowerCase() && w.trim() === w && w.length > 0), `${where} firstMet spelling`).toBe(true);
        expect([...t.firstMet].sort(), `${where} firstMet is sorted`).toEqual(t.firstMet);
      }
    }
  });
});
