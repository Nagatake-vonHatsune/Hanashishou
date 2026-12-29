// What a quick class can draw on in the language being learnt: every pack's words, reply ladders and episodes, the Focus packs, the free
// talk places, exam practice, the games and First steps. All of it is already on the device (precached), so this works offline.
import { currentVoice } from '../app/say';
import { loadExamBank, loadFocusIndex, loadFocusPack, loadFreeTalk, loadIndex, loadPack, loadPrimerIndex, loadRolePlays } from '../content/loader';
import type { Band, PackData, TargetLang } from '../content/types';
import type { Text3 } from '../focus/types';
import { dueMistakesFor } from '../mistakes';
import { hasPrimer } from '../primer/types';
import { quizPool, tilePool } from '../screens/Games';
import type { Profile } from '../store';
import { deckFor } from '../vocab/deck';
import { QUIZ_MODES } from '../vocab/quiz';
import type { QuickLearner, QuickPool, QuickTopic } from './plan';

type Topic = Exclude<QuickTopic, 'any'>;
/** The topic of each setting (content pack); a pack not named here is everyday life. */
export const PACK_TOPIC: Record<string, Topic> = { office: 'work', social: 'social' };
/** The tutorial teaches the app, not the language. */
const SKIP_PACKS = ['tutorial'];
const PARTNER_TOPIC: Record<string, Topic> = { work: 'work', friend: 'social', meet: 'social', service: 'everyday' };

/** Every pack of the learnt language, for the cards' words and replies. */
export type QuickPacks = Record<string, PackData>;
export interface QuickContent {
  pool: QuickPool;
  packs: QuickPacks;
  /** The names of steps that open a pack, a card, a partner or a chapter, by the step's key: «grammar:tenses», «talk:small-talk». */
  names: Record<string, { icon: string; title: Text3 }>;
  /** The scenes of each episode, by «pack/episode». */
  scenes: Record<string, string[]>;
  /** The exam practice part of each set, for the mistakes waiting on it. */
  partOf: (setId: string) => number | undefined;
}

export async function loadQuickContent(target: TargetLang): Promise<QuickContent> {
  const [index, focus, arena, exam, primer] = await Promise.all([
    loadIndex(target),
    loadFocusIndex(target),
    loadFreeTalk(target).catch(() => ({ places: [] })),
    loadExamBank(target).catch(() => null),
    hasPrimer(target) ? loadPrimerIndex(target).catch(() => null) : null,
  ]);
  const metas = index.packs.filter((p) => !SKIP_PACKS.includes(p.id));
  const [packList, plays, units] = await Promise.all([
    Promise.all(metas.map((p) => loadPack(p.id, target))),
    Promise.all(metas.map((p) => loadRolePlays(p.id, target))),
    Promise.all(focus.packs.filter((p) => p.kind !== 'grammar').map((p) => loadFocusPack(p.id, target))),
  ]);
  const topic = (packId: string): Topic => PACK_TOPIC[packId] ?? 'everyday';
  const roleplays = Object.fromEntries(metas.map((p, i) => [p.id, plays[i]]));
  const pool: QuickPool = {
    target,
    words: packList.flatMap((p) => Object.entries(p.vocab).map(([w, card]) => ({ id: `${p.id}/${w}`, band: card.band, topic: topic(p.id) }))),
    // A ladder is worth saying better only where its lines differ.
    ladders: packList.flatMap((p) => Object.entries(p.ladders).filter(([, l]) => new Set([l[1].text, l[2].text, l[3].text, l[4].text]).size === 4).map(([k]) => ({ id: `${p.id}/${k}`, topic: topic(p.id) }))),
    episodes: metas.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => ({ packId: p.id, id: e.id, level: e.level ?? ('core' as const), topic: topic(p.id), roleplay: !!roleplays[p.id][e.id] })))),
    grammar: focus.packs.filter((p) => p.kind === 'grammar').map((p) => ({ id: p.id, bands: p.bands as Band[] })),
    talks: units.flatMap((u) => (u.kind === 'talk' ? u.cards.map((x) => ({ pack: u.id, id: x.id, band: x.band as Band })) : [])),
    emails: units.flatMap((u) => (u.kind === 'email' ? u.emails.map((x) => ({ pack: u.id, id: x.id, band: x.band as Band })) : [])),
    partners: arena.places.flatMap((p) => p.partners.map((x) => ({ place: p.id, id: x.id, topic: PARTNER_TOPIC[x.kind] ?? 'everyday' }))),
    exam: exam ? [...new Set(exam.sets.map((s) => s.part as number))].sort() : [],
    games: [
      ...([...QUIZ_MODES, 'mixed'] as const).filter((m) => quizPool(packList, m, 2, true).length >= 10),
      ...(['sentence_builder', 'phrase_fit'] as const).filter((g) => tilePool(packList, g).length > 0),
    ],
    primer: primer?.chapters.map((c) => c.id) ?? [],
    canHear: !!currentVoice(),
  };
  const names: QuickContent['names'] = {
    ...Object.fromEntries(focus.packs.map((p) => [`grammar:${p.id}`, { icon: p.icon, title: p.title }])),
    ...Object.fromEntries(units.flatMap((u) => (u.kind === 'talk' ? u.cards.map((x) => [`talk:${x.id}`, { icon: '🗣️', title: x.topic }]) : u.kind === 'email' ? u.emails.map((x) => [`email:${x.id}`, { icon: '✉️', title: x.topic }]) : []))),
    ...Object.fromEntries(arena.places.flatMap((p) => p.partners.map((x) => [`arena:${p.id}/${x.id}`, { icon: x.avatar, title: x.role }]))),
    ...Object.fromEntries((primer?.chapters ?? []).map((c) => [`primer:${c.id}`, { icon: c.icon, title: c.title }])),
  };
  const scenes = Object.fromEntries(metas.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => [`${p.id}/${e.id}`, e.scenes.map((s) => s.id)]))));
  const parts = new Map(exam?.sets.map((s) => [s.id, s.part as number]) ?? []);
  return { pool, packs: Object.fromEntries(packList.map((p) => [p.id, p])), names, scenes, partOf: (id) => parts.get(id) };
}

/** What this device knows of its learner in the learnt language: only read, never written. */
export function quickLearner(profile: Profile, target: TargetLang, partOf: QuickContent['partOf'] = () => undefined, now = Date.now()): QuickLearner {
  const due = dueMistakesFor(target, profile.mistakes ?? [], now);
  const deck = Object.values(deckFor(profile.vocab, target));
  return {
    band: profile.level.band,
    weakPacks: [...new Set(due.flatMap((m) => (m.kind === 'focus' && !m.lesson ? [m.focusPack] : [])))],
    weakParts: [...new Set(due.flatMap((m) => (m.kind === 'exam' ? [partOf(m.setId)] : [])).filter((p): p is number => p !== undefined))],
    dueWords: deck.filter((e) => e.lastReviewed && e.srs.due <= now).map((e) => `${e.packId}/${e.word}`),
    played: [...new Set(profile.history.filter((r) => (r.target ?? 'en') === target).map((r) => `${r.packId}/${r.episodeId}`))],
    mistakes: due.length,
  };
}
