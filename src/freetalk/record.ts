// How often the learner has talked with each partner, kept on the device in the Focus section of the profile (so a
// backup carries it). Practice only: no level signal, nothing for Redo my mistakes, and never what was said.
import { currentTarget, getProfile, update, type FreeTalkRecord } from '../store';

const key = (place: string, partner: string) => `${currentTarget()}:${place}/${partner}`;

export const talkRecord = (place: string, partner: string): FreeTalkRecord | undefined => getProfile().focus?.freetalk?.[key(place, partner)];

export function recordTalkWith(place: string, partner: string, opts: { record?: boolean } = {}, now = Date.now()) {
  if (opts.record === false) return;
  const k = key(place, partner);
  update('focus', (f) => ({ ...f, freetalk: { ...(f?.freetalk ?? {}), [k]: { times: (f?.freetalk?.[k]?.times ?? 0) + 1, at: now } } }));
}
