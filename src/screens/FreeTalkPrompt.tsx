// The prompt builder: a ready-made practice prompt for whichever AI app the learner already uses, set up around their
// level, their own words, and a place and partner. The whole text is on screen and can be edited; it leaves the app
// only when the learner copies or shares it. Text: src/freetalk/prompt.ts.

import { useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { startAid, type Aid } from '../aid';
import { AidPicker } from '../aid/AidPicker';
import type { Band } from '../content/types';
import { txIn } from '../focus/logic';
import { FocusHeader, useFocusView } from '../focus/ui';
import { buildPrompt, CEFR, MAX_WORDS, ownName, parseWords, wordsToPractise, type Correct } from '../freetalk/prompt';
import type { FreeTalkIndex } from '../freetalk/types';
import { cl, t } from '../i18n';
import { currentTarget, getProfile } from '../store';

export function FreeTalkPrompt({ index, from }: { index: FreeTalkIndex; from?: string }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  const s = profile.settings;
  const ui = s.uiLang;
  const target = currentTarget();
  const all = index.places.flatMap((p) => p.partners.map((q) => ({ id: `${p.id}/${q.id}`, place: p, partner: q })));
  const [pick, setPick] = useState(all.some((x) => x.id === from) ? from! : (all[0]?.id ?? 'own'));
  const chosen = all.find((x) => x.id === pick);
  const [sit, setSit] = useState(0);
  const [own, setOwn] = useState({ place: '', partner: '', situation: '' });
  const [band, setBand] = useState<Band>(profile.level.band);
  const [aid, setAid] = useState<Aid>(startAid(s.aid, profile.level.band));
  const [correct, setCorrect] = useState<Correct>('end');
  const deck = useMemo(() => wordsToPractise(getProfile().vocab, target), [target]);
  const [words, setWords] = useState<string[]>(() => deck.slice(0, 8));
  const [more, setMore] = useState('');
  const [edited, setEdited] = useState<string | null>(null);
  const [state, setState] = useState<'copied' | 'failed' | null>(null);

  const scene = chosen
    ? { place: `${txIn(chosen.place.title, ui)}${ui === 'ja' ? '。' : '. '}${txIn(chosen.place.scene, ui)}`, partner: `${[txIn(chosen.partner.role, ui), ownName(chosen.partner.name, chosen.partner.role.en, txIn(chosen.partner.role, target))].filter(Boolean).join(ui === 'ja' ? '、' : ', ')}${ui === 'ja' ? '。' : '. '}${txIn(chosen.partner.about, ui)}`, situation: txIn(chosen.partner.situations[sit]?.scene, ui) }
    : own;
  const list = [...new Set([...words, ...parseWords(more)])].slice(0, MAX_WORDS);
  const built = buildPrompt({ target, support: s.supportLang === target ? (ui === target ? 'en' : ui) : s.supportLang, band, ...scene, notes: !!chosen, words: list, aid, correct }, ui);
  const text = edited ?? built;
  // Any choice rebuilds the text, so a hand edit never hides behind changed settings.
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setEdited(null);
    setState(null);
  };
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
      const box = document.getElementById('prompt-text') as HTMLTextAreaElement | null;
      box?.focus();
      box?.select();
    }
  };
  const share = async () => {
    try {
      await navigator.share({ text });
    } catch {
      /* closed without sharing */
    }
  };
  const field = (k: 'place' | 'partner' | 'situation') => (
    <label key={k} class="arena-field">
      <span>{t(`arena.prompt.own.${k}`)}</span>
      <input type="text" maxLength={160} value={own[k]} placeholder={t(`arena.prompt.own.${k}.hint`)} onInput={(e) => change(setOwn)({ ...own, [k]: (e.target as HTMLInputElement).value })} data-testid={`prompt-own-${k}`} />
    </label>
  );
  return (
    <div class={`${cls} arena`} data-testid="arena-prompt">
      <FocusHeader title={`🤖 ${t('arena.prompt.title')}`} back={href.arena()} />
      <p>{t('arena.prompt.lead')}</p>
      <section class="card arena-options">
        <h2 class="card-kicker">1. {t('arena.prompt.scene')}</h2>
        <select aria-label={t('arena.prompt.scene')} value={pick} onChange={(e) => { setSit(0); change(setPick)((e.target as HTMLSelectElement).value); }} data-testid="prompt-scene">
          {all.map((x) => <option key={x.id} value={x.id}>{x.place.icon} {txIn(x.place.title, ui)} · {txIn(x.partner.role, ui)}</option>)}
          <option value="own">✏️ {t('arena.prompt.own')}</option>
        </select>
        {chosen ? (
          <div class="chips" role="group" aria-label={t('arena.situation')}>
            {chosen.partner.situations.map((x, n) => (
              <button key={x.id} type="button" class={`chip${sit === n ? ' on' : ''}`} aria-pressed={sit === n} onClick={() => change(setSit)(n)}>{txIn(x.label, ui)}</button>
            ))}
          </div>
        ) : (
          <>{(['place', 'partner', 'situation'] as const).map(field)}</>
        )}
        <h2 class="card-kicker">2. {t('arena.prompt.level')}</h2>
        <div class="chips" role="group" aria-label={t('arena.prompt.level')}>
          {([1, 2, 3, 4] as Band[]).map((b) => (
            <button key={b} type="button" class={`chip${band === b ? ' on' : ''}`} aria-pressed={band === b} onClick={() => change(setBand)(b)} data-testid={`prompt-band-${b}`}>{cl(`band.${b}`)} · {CEFR[b]}</button>
          ))}
        </div>
        <h2 class="card-kicker">3. {t('arena.prompt.words')}</h2>
        {deck.length ? (
          <div class="chips" role="group" aria-label={t('arena.prompt.words')}>
            {deck.map((w) => (
              <button key={w} type="button" class={`chip${words.includes(w) ? ' on' : ''}`} aria-pressed={words.includes(w)} lang={target} onClick={() => change(setWords)(words.includes(w) ? words.filter((x) => x !== w) : [...words, w])} data-testid="prompt-word">{w}</button>
            ))}
          </div>
        ) : (
          <p class="muted small" data-testid="prompt-no-words">{t('arena.prompt.noWords')}</p>
        )}
        <label class="arena-field">
          <span>{t('arena.prompt.more')}</span>
          <input type="text" maxLength={300} lang={target} value={more} placeholder={t('arena.prompt.more.hint')} onInput={(e) => change(setMore)((e.target as HTMLInputElement).value)} data-testid="prompt-more" />
        </label>
        <p class="muted small">{t('arena.prompt.wordCount', { n: list.length, max: MAX_WORDS })}</p>
        {target === 'ms' && <p class="small"><a href={href.katakata()}>{t('arena.prompt.katakata')}</a></p>}
        <h2 class="card-kicker">4. {t('aid.title')}</h2>
        <AidPicker value={aid} onPick={change(setAid)} hint={false} />
        <h2 class="card-kicker">5. {t('arena.prompt.correct')}</h2>
        <div class="chips" role="group" aria-label={t('arena.prompt.correct')}>
          {(['end', 'each'] as Correct[]).map((c) => (
            <button key={c} type="button" class={`chip${correct === c ? ' on' : ''}`} aria-pressed={correct === c} onClick={() => change(setCorrect)(c)} data-testid={`prompt-correct-${c}`}>{t(`arena.prompt.correct.${c}`)}</button>
          ))}
        </div>
      </section>
      <section class="card">
        <label class="card-kicker" for="prompt-text">👀 {t('arena.prompt.see')}</label>
        <textarea id="prompt-text" class="arena-prompt-text" rows={16} value={text} onInput={(e) => { setEdited((e.target as HTMLTextAreaElement).value); setState(null); }} data-testid="prompt-text" />
        <p class="muted small" data-testid="prompt-privacy">🔒 {t('arena.prompt.privacy')}</p>
        <div class="row">
          <button type="button" class="btn primary" onClick={() => void copy()} data-testid="prompt-copy">📋 {t('arena.prompt.copy')}</button>
          {canShare && <button type="button" class="btn" onClick={() => void share()} data-testid="prompt-share">📤 {t('arena.prompt.share')}</button>}
        </div>
        <p role="status" class="small" data-testid="prompt-state">{state ? t(`arena.prompt.${state}`) : ''}</p>
        <p class="muted small">{t('arena.prompt.how')}</p>
      </section>
    </div>
  );
}
