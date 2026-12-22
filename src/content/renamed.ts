// Episode and minigame IDs renamed on 22 Dec 2026, when the recurring roles became unnamed generic characters
// (docs/AUTHORING.md, "Recurring roles"). Old IDs still open: links from Kata-Kata and saved progress (scene keys,
// history, saved phrases, "Redo my mistakes") are mapped to the new IDs. Pure; no other module depends on the old IDs.

export const RENAMED_EPISODES: Readonly<Record<string, string>> = {
  miku_drinks_run: 'drinks_run',
  miku_encore: 'concert_encore',
  miku_karaoke: 'karaoke_night',
  miku_market: 'hotpot_market',
  miku_sore_throat: 'sore_throat',
  jinx_bike_shop: 'bike_shop',
  jinx_board_game: 'board_game_cafe',
  jinx_demo_day: 'demo_day',
  jinx_fireworks: 'rooftop_fireworks',
  jinx_late_parts: 'late_parts',
  jinx_library: 'quiet_library',
  azula_group_project: 'group_project',
  azula_interview: 'mock_interview',
  azula_restaurant: 'client_dinner',
  azula_speech: 'chair_speech',
  azula_coffee: 'chair_coffee',
  azula_town_hall: 'town_hall',
};

export const RENAMED_GAMES: Readonly<Record<string, string>> = {
  jinx_outside_front: 'maker_outside_front',
  jinx_tracking_front: 'parts_tracking_front',
  azula_feedback: 'chair_feedback',
  azula_reply_front: 'chair_reply_front',
  azula_update_email: 'chair_update_email',
};

/** The current ID for an episode ID that may be an old one. */
export const currentEpisodeId = (id: string): string => RENAMED_EPISODES[id] ?? id;

const ID_FIELDS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  episodeId: RENAMED_EPISODES,
  gameId: RENAMED_GAMES,
};

/** A scene key "[target:]pack/episode/scene" with an old episode ID, rewritten; any other key as it is. */
export function renameSceneKey(key: string): string {
  const parts = key.split('/');
  if (parts.length !== 3) return key;
  const next = currentEpisodeId(parts[1]);
  return next === parts[1] ? key : `${parts[0]}/${next}/${parts[2]}`;
}

/**
 * Saved progress with old IDs mapped to the new ones: `episodeId` and `gameId` fields anywhere in the value, and the keys
 * of `scenes`. Returns the same object when nothing needed changing.
 */
export function migrateIds<T>(value: T, sceneKeys = false): T {
  if (Array.isArray(value)) {
    let changed = false;
    const out = value.map((v) => {
      const n = migrateIds(v);
      if (n !== v) changed = true;
      return n;
    });
    return (changed ? out : value) as T;
  }
  if (!value || typeof value !== 'object') return value;
  let changed = false;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    const key = sceneKeys ? renameSceneKey(k) : k;
    let n: unknown = v;
    const map = ID_FIELDS[k];
    if (map && typeof v === 'string' && map[v]) n = map[v];
    else if (v && typeof v === 'object') n = migrateIds(v);
    if (key !== k || n !== v) changed = true;
    out[key] = n;
  }
  return (changed ? out : value) as T;
}
