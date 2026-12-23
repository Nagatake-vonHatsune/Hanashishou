// "Bring words from Kata-Kata": the hand-off from Kata-Kata (Malay word trainer) into Hanashishou.
// Works before onboarding, so a new student arriving from Kata-Kata starts with Malay set up.

import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { KATAKATA_URL, parseKatakata, planImport, type ImportPlan, type KatakataLibrary } from '../bridge/katakata';
import { loadIndex, loadPack } from '../content/loader';
import { t } from '../i18n';
import { initialLevel } from '../level';
import { deckKey, getProfile, update } from '../store';

type View = { name: 'pick' } | { name: 'preview'; lib: KatakataLibrary; plan: ImportPlan } | { name: 'done'; added: number; band: number };

// Switching the learnt language reloads content, which remounts this screen: keep the result across that.
let lastDone: View | null = null;

/** word → pack id for every Malay card in Hanashishou (whatever language the student is learning now). */
async function malayOwners(): Promise<Record<string, string>> {
  const index = await loadIndex('ms');
  const packs = await Promise.all(index.packs.map((p) => loadPack(p.id, 'ms')));
  const owner: Record<string, string> = {};
  for (const p of packs) for (const w of Object.keys(p.vocab)) owner[w] = p.id;
  return owner;
}

const UI_LANGS = ['en', 'ja', 'ms'] as const;
type Ui = (typeof UI_LANGS)[number];

/** A new student keeps the interface language they used in Kata-Kata (never overrides a returning student's choice). */
function adoptUiLang(ui: string | undefined) {
  if (getProfile().settings.firstRunDone || !UI_LANGS.includes(ui as Ui)) return;
  const lang = ui as Ui;
  update('settings', (s) => (s.uiLang === lang ? s : { ...s, uiLang: lang, supportLang: lang === 'ms' ? 'en' : lang }));
}

export function FromKatakata({ ui }: { ui?: string }) {
  const profile = useProfile();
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
      const plan = planImport(lib, await malayOwners(), getProfile().vocab);
      setView({ name: 'preview', lib, plan });
    } catch (x) {
      const code = (x as Error).message;
      setErr(t(`katakata.err.${['not-json', 'not-katakata', 'too-new'].includes(code) ? code : 'not-katakata'}`));
    }
  };

  const apply = (lib: KatakataLibrary, plan: ImportPlan) => {
    lastDone = { name: 'done', added: plan.add.length, band: plan.band };
    const firstRun = !getProfile().settings.firstRunDone;
    update('settings', (s) => {
      const next = { ...s, targetLang: 'ms' as const };
      if (firstRun && lib.uiLang) {
        next.uiLang = lib.uiLang;
        next.supportLang = lib.uiLang === 'ms' ? 'en' : lib.uiLang;
        next.startBand = plan.band;
      }
      if (next.supportLang === 'ms') next.supportLang = next.uiLang !== 'ms' ? next.uiLang : 'en';
      return next;
    });
    if (!getProfile().levels.ms) update('level', () => initialLevel(plan.band));
    update('vocab', (deck) => {
      const next = { ...deck };
      for (const e of plan.add) next[deckKey(e.word, 'ms')] = e;
      return next;
    });
    setView({ name: 'done', added: plan.add.length, band: plan.band });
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
            <li data-testid="katakata-add">{t('katakata.add', { n: view.plan.add.length })}</li>
            {view.plan.already.length > 0 && <li>{t('katakata.already', { n: view.plan.already.length })}</li>}
            {view.plan.other > 0 && <li class="muted">{t('katakata.other', { n: view.plan.other })}</li>}
            <li>{t('katakata.band', { band: view.plan.band })}</li>
          </ul>
          {profile.settings.targetLang !== 'ms' && <p class="muted small">{t('katakata.switch')}</p>}
          <div class="row">
            <button type="button" class="btn ghost" onClick={() => setView({ name: 'pick' })}>{t('common.cancel')}</button>
            <button type="button" class="btn primary" onClick={() => apply(view.lib, view.plan)} data-testid="katakata-confirm">{t('katakata.confirm')}</button>
          </div>
        </section>
      )}

      {view.name === 'done' && (
        <section class="card center" data-testid="katakata-done">
          <div class="lion-big" aria-hidden="true">🦁</div>
          <p><strong>{t('katakata.done', { n: view.added })}</strong></p>
          {profile.settings.firstRunDone ? (
            <div class="stack">
              <a class="btn primary wide" href={href.check({ from: 'katakata' })} onClick={() => (lastDone = null)}>{t('katakata.next.check')}</a>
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
