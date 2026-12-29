// "Bring words from Kata-Kata": the hand-off from Kata-Kata (Malay, English and Japanese words) into Hanashishou, each language into its own deck.
// Works before onboarding, so a new student arriving from Kata-Kata starts with Malay set up.

import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { fileTargets, KATAKATA_URL, parseKatakata, planDeck, type DeckPlan, type KatakataLibrary } from '../bridge/katakata';
import type { Band, TargetLang } from '../content/types';
import { loadIndex, loadPack } from '../content/loader';
import { t } from '../i18n';
import { initialLevel } from '../level';
import { learn, deckKey, getProfile, update } from '../store';

type Plan = { decks: DeckPlan[]; to: TargetLang; band: Band };
type View = { name: 'pick' } | { name: 'preview'; lib: KatakataLibrary; plan: Plan } | { name: 'done'; plan: Plan };

// Switching the learnt language reloads content, which remounts this screen: keep the result across that.
let lastDone: View | null = null;

/** word → pack id for every card in Hanashishou in one language (whatever language the student is learning now). */
async function owners(target: TargetLang): Promise<Record<string, string>> {
  const index = await loadIndex(target);
  const packs = await Promise.all(index.packs.map((p) => loadPack(p.id, target)));
  const owner: Record<string, string> = {};
  for (const p of packs) for (const w of Object.keys(p.vocab)) owner[w] = p.id;
  return owner;
}

const UI_LANGS = ['en', 'ja', 'ms'] as const;
type Ui = (typeof UI_LANGS)[number];

/** What a file brings, deck by deck, and the language to learn next: the one being learnt when the file has words for it, or Malay first
 *  (the course Kata-Kata starts with; also for a file with no words at all). */
async function planFile(lib: KatakataLibrary): Promise<Plan> {
  const { vocab, settings } = getProfile();
  const targets = fileTargets(lib);
  const now = Date.now();
  const decks = await Promise.all(targets.map(async (l) => planDeck(l, l === 'ms' ? lib.words : lib.courses![l]!, await owners(l), vocab, now)));
  const to = settings.firstRunDone && targets.includes(settings.targetLang) ? settings.targetLang : (targets[0] ?? 'ms');
  return { decks, to, band: lib.suggestedBand === 2 ? 2 : 1 };
}

/** A new student keeps the interface language they used in Kata-Kata (never overrides a returning student's choice). */
function adoptUiLang(ui: string | undefined) {
  if (getProfile().settings.firstRunDone || !UI_LANGS.includes(ui as Ui)) return;
  const lang = ui as Ui;
  update('settings', (s) => (s.uiLang === lang ? s : { ...s, uiLang: lang, supportLang: lang === 'ms' ? 'en' : lang }));
}

export function FromKatakata({ ui }: { ui?: string }) {
  const profile = useProfile();
  const name = (l: TargetLang) => t(`lang.name.${l}`);
  // Before the first paint, so leaving at once still keeps the language.
  useLayoutEffect(() => adoptUiLang(ui), [ui]);
  const [view, setViewState] = useState<View>(lastDone ?? { name: 'pick' });
  const setView = (v: View) => {
    lastDone = v.name === 'done' ? v : null;
    setViewState(v);
  };
  const [err, setErr] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const pick = async (e: Event) => {
    const f = (e.target as HTMLInputElement).files?.[0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    setErr(null);
    try {
      const lib = parseKatakata(await f.text());
      adoptUiLang(lib.uiLang);
      setView({ name: 'preview', lib, plan: await planFile(lib) });
    } catch (x) {
      const code = (x as Error).message;
      setErr(t(`katakata.err.${['not-json', 'not-katakata', 'too-new'].includes(code) ? code : 'not-katakata'}`));
    }
  };

  const apply = (lib: KatakataLibrary, plan: Plan) => {
    lastDone = { name: 'done', plan };
    const firstRun = !getProfile().settings.firstRunDone;
    update('settings', (s) => {
      const next = learn(s, plan.to);
      if (firstRun && lib.uiLang) {
        next.uiLang = lib.uiLang;
        next.supportLang = lib.uiLang === 'ms' ? 'en' : lib.uiLang;
        next.startBand = plan.band;
      }
      if (next.supportLang === plan.to) next.supportLang = next.uiLang !== plan.to ? next.uiLang : plan.to === 'en' ? 'ja' : 'en';
      return next;
    });
    if (!getProfile().levels[plan.to]) update('level', () => initialLevel(plan.band));
    update('vocab', (deck) => {
      const next = { ...deck };
      for (const d of plan.decks) for (const e of [...d.add, ...d.newer]) next[deckKey(e.word, d.target)] = e;
      return next;
    });
    setView({ name: 'done', plan });
  };

  return (
    <div class="screen katakata">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('katakata.title')}</h1>
      </header>

      {view.name === 'pick' && (
        <section class="card">
          <p>{t('katakata.intro')}</p>
          <button type="button" class="btn primary wide" onClick={() => input.current?.click()} data-testid="katakata-pick">📂 {t('katakata.choose')}</button>
          <input ref={input} type="file" accept="application/json,.json" hidden onChange={pick} data-testid="katakata-file" />
          {err && <p class="muted" role="alert">{err}</p>}
          <p class="muted small">{t('katakata.private')}</p>
        </section>
      )}

      {view.name === 'preview' && (
        <section class="card" data-testid="katakata-preview">
          <p><strong>{t('katakata.preview', { student: view.lib.student || '—', date: new Date(view.lib.exportedAt).toLocaleDateString() })}</strong></p>
          <ul>
            {view.plan.decks.map((d) => (
              <li key={d.target} data-testid={`katakata-add-${d.target}`}>
                {t('katakata.add', { n: d.add.length, lang: name(d.target) })}
                {d.newer.length > 0 && <span class="muted small"><br />{t('katakata.newer', { n: d.newer.length })}</span>}
                {d.already.length > 0 && <span class="muted small"><br />{t('katakata.already', { n: d.already.length })}</span>}
                {d.other > 0 && <span class="muted small"><br />{t('katakata.other', { n: d.other })}</span>}
              </li>
            ))}
            <li>{t('katakata.band', { band: view.plan.band })}</li>
          </ul>
          {profile.settings.targetLang !== view.plan.to && <p class="muted small">{t('katakata.switch', { lang: name(view.plan.to) })}</p>}
          <div class="row">
            <button type="button" class="btn ghost" onClick={() => setView({ name: 'pick' })}>{t('common.cancel')}</button>
            <button type="button" class="btn primary" onClick={() => apply(view.lib, view.plan)} data-testid="katakata-confirm">{t('katakata.confirm')}</button>
          </div>
        </section>
      )}

      {view.name === 'done' && (
        <section class="card center" data-testid="katakata-done">
          <div class="lion-big" aria-hidden="true">🦁</div>
          <p><strong>{t('katakata.done', { n: view.plan.decks.reduce((n, d) => n + d.add.length + d.newer.length, 0) })}</strong></p>
          {profile.settings.firstRunDone ? (
            <div class="stack">
              <a class="btn primary wide" href={href.check({ from: 'katakata' })} onClick={() => (lastDone = null)}>{t('katakata.next.check', { lang: name(view.plan.to) })}</a>
              <a class="btn wide" href={href.vocab()} onClick={() => (lastDone = null)}>{t('katakata.next.vocab')}</a>
            </div>
          ) : (
            <a class="btn primary wide" href={href.home()} onClick={() => (lastDone = null)} data-testid="katakata-setup">{t('katakata.next.setup')}</a>
          )}
        </section>
      )}

      <p class="muted small center">
        {t('katakata.link')} <a href={KATAKATA_URL} target="_blank" rel="noopener">Kata-Kata</a>
      </p>
    </div>
  );
}
