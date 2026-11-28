// "Redo my mistakes": missed recall questions and minigames with mistakes, kept per learnt language (latest 40).
// Getting one right in the redo round, or in a later play of the scene, clears it.

import { getProfile, update, MAX_MISTAKES, type Mistake } from '../store';
import type { TargetLang } from '../content/types';

const id = () => Math.random().toString(36).slice(2, 10);
type New<K extends Mistake['kind']> = Omit<Extract<Mistake, { kind: K }>, 'id' | 'at' | 'kind'>;

const sameRecall = (m: Mistake, packId: string, sceneId: string, label: string) => m.kind === 'recall' && m.packId === packId && m.sceneId === sceneId && m.label === label;
const sameGame = (m: Mistake, packId: string, gameId: string) => m.kind === 'game' && m.packId === packId && m.gameId === gameId;
const sameTarget = (m: Mistake, target: TargetLang) => m.target === target;

function put(m: Mistake, isSame: (x: Mistake) => boolean) {
  update('mistakes', (all) => [...(all ?? []).filter((x) => !(sameTarget(x, m.target) && isSame(x))), m].slice(-MAX_MISTAKES));
}

export function missRecall(m: New<'recall'>) {
  put({ ...m, kind: 'recall', id: id(), at: Date.now() }, (x) => sameRecall(x, m.packId, m.sceneId, m.label));
}

export function missGame(m: New<'game'>) {
  put({ ...m, kind: 'game', id: id(), at: Date.now() }, (x) => sameGame(x, m.packId, m.gameId));
}

export function clearRecall(target: TargetLang, packId: string, sceneId: string, label: string) {
  if (!(getProfile().mistakes ?? []).some((x) => sameTarget(x, target) && sameRecall(x, packId, sceneId, label))) return;
  update('mistakes', (all) => all.filter((x) => !(sameTarget(x, target) && sameRecall(x, packId, sceneId, label))));
}

export function clearGame(target: TargetLang, packId: string, gameId: string) {
  if (!(getProfile().mistakes ?? []).some((x) => sameTarget(x, target) && sameGame(x, packId, gameId))) return;
  update('mistakes', (all) => all.filter((x) => !(sameTarget(x, target) && sameGame(x, packId, gameId))));
}

export const clearMistake = (mistakeId: string) => update('mistakes', (all) => (all ?? []).filter((x) => x.id !== mistakeId));

/** Mistakes for one learnt language, oldest first (so the longest-waiting come up first). */
export const mistakesFor = (target: TargetLang, all = getProfile().mistakes ?? []) => all.filter((m) => m.target === target);

// Focus packs (src/focus): a grammar item or an email that did not go perfectly.
const sameFocus = (m: Mistake, focusPack: string, unitId: string) => m.kind === 'focus' && m.focusPack === focusPack && m.unitId === unitId;

export function missFocus(m: New<'focus'>) {
  put({ ...m, kind: 'focus', id: id(), at: Date.now() }, (x) => sameFocus(x, m.focusPack, m.unitId));
}

export function clearFocus(target: TargetLang, focusPack: string, unitId: string) {
  if (!(getProfile().mistakes ?? []).some((x) => sameTarget(x, target) && sameFocus(x, focusPack, unitId))) return;
  update('mistakes', (all) => all.filter((x) => !(sameTarget(x, target) && sameFocus(x, focusPack, unitId))));
}
