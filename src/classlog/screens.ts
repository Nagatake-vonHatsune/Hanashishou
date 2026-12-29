// Which screen counts as what in a class record: a screen that teaches or asks something says so with useClassActivity while it is open.
import { useEffect, useState } from 'preact/hooks';
import type { ActivityStart, Covered, L3 } from '../classrecord/format';
import { clIn, tIn } from '../i18n';
import { SUPPORT_LANGS } from '../store';
import { classActivity, classCover, classNow, classPause, onClass } from './index';

const PICTURE = /\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu;
/** Something said in each of the three languages (reports can be made in any of them), without pictures: reports are plain text. */
export const inEvery = (fn: (lang: string) => string): L3 =>
  Object.fromEntries(SUPPORT_LANGS.map((l) => [l, fn(l).replace(PICTURE, '').replace(/\s+/g, ' ').trim()])) as unknown as L3;
/** An interface string, and a content title. */
export const ui3 = (key: string, vars?: Record<string, string | number>): L3 => inEvery((l) => tIn(l, key, vars));
export const content3 = (key: string, packId?: string): L3 => inEvery((l) => clIn(l, key, packId));

export function useClass(): ReturnType<typeof classNow> {
  const [c, set] = useState(classNow());
  useEffect(() => onClass(() => set(classNow())), []);
  return c;
}

/** While this screen is open it is the activity in hand, with what it goes through. Null: not yet, or not something taught. */
export function useClassActivity(a: ActivityStart | null, covers: Covered[] = []): void {
  const on = !!useClass();
  useEffect(() => {
    if (!on || !a) return;
    classActivity(a);
    covers.forEach(classCover);
    return () => classPause(a.ref);
  }, [on, a?.ref]);
}
