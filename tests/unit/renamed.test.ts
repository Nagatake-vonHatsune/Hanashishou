import { describe, expect, it } from 'vitest';
import { currentEpisodeId, migrateIds, renameSceneKey, RENAMED_EPISODES, RENAMED_GAMES } from '../../src/content/renamed';
import { parseRoute } from '../../src/app/hooks';
import { renameOldIdsIn, type Profile } from '../../src/store';
import fs from 'node:fs';
import path from 'node:path';

const PACKS = path.resolve(import.meta.dirname, '../../content/packs');
const json = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));

describe('renamed episode and game IDs', () => {
  it('maps every old ID to an episode or game that exists, and no current ID is an old one', () => {
    const packs = fs.readdirSync(PACKS).filter((d) => fs.existsSync(path.join(PACKS, d, 'pack.json')));
    const episodes = new Set(
      packs.flatMap((d) => (json(path.join(PACKS, d, 'pack.json')).chapters as { episodes: { id: string }[] }[]).flatMap((c) => c.episodes.map((e) => e.id))),
    );
    const games = new Set(packs.flatMap((d) => (fs.existsSync(path.join(PACKS, d, 'minigames.json')) ? Object.keys(json(path.join(PACKS, d, 'minigames.json'))) : [])));
    for (const [old, next] of Object.entries(RENAMED_EPISODES)) {
      expect(episodes.has(next), next).toBe(true);
      expect(episodes.has(old), old).toBe(false);
    }
    for (const [old, next] of Object.entries(RENAMED_GAMES)) {
      expect(games.has(next), next).toBe(true);
      expect(games.has(old), old).toBe(false);
    }
  });

  it('opens an old link at the new episode', () => {
    const r = parseRoute('#/play/social/jinx_late_parts?target=ms&from=katakata');
    expect(r).toMatchObject({ name: 'play', packId: 'social', episodeId: 'late_parts' });
    expect(currentEpisodeId('standup_update')).toBe('standup_update');
  });

  it('moves saved progress to the new IDs', () => {
    expect(renameSceneKey('ms:social/miku_encore/k1_backstage')).toBe('ms:social/concert_encore/k1_backstage');
    expect(renameSceneKey('office/standup_update/s1')).toBe('office/standup_update/s1');
    const mistakes = [{ kind: 'game', packId: 'social', gameId: 'azula_feedback' }, { kind: 'recall', episodeId: 'azula_speech' }];
    expect(migrateIds(mistakes)).toEqual([{ kind: 'game', packId: 'social', gameId: 'chair_feedback' }, { kind: 'recall', episodeId: 'chair_speech' }]);
    const same = [{ episodeId: 'standup_update' }];
    expect(migrateIds(same)).toBe(same);
    const p = {
      scenes: { 'social/miku_encore/k1_backstage': { plays: 1, lastPlayedAt: 1 } },
      history: [{ packId: 'social', episodeId: 'jinx_fireworks' }],
      phrases: {},
      mistakes: [],
      save: { packId: 'social', episodeId: 'azula_speech', sceneIndex: 0 },
    } as unknown as Profile;
    expect(renameOldIdsIn(p).sort()).toEqual(['history', 'save', 'scenes']);
    expect(Object.keys(p.scenes)).toEqual(['social/concert_encore/k1_backstage']);
    expect(p.save).toBeNull();
  });
});
