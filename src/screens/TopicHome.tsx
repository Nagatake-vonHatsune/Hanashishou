// Topic homes (Sam, 30 Dec 2026: "all tenses together and with their dedicated section ... and also the all in one version"):
// one topic in one place. The home shows the all-in-one run, the forms at a glance, a section for each form, forms side by side and
// harder uses; a section teaches its form on one card, then drills it. The questions stay in their packs (src/focus/home.ts).

import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadFocusPack, loadTopicHome } from '../content/loader';
import { BandChips, bandLabel, FocusHeader, useFocusView } from '../focus/ui';
import { GrammarRound } from '../focus/GrammarRound';
import { ALL_SIZE, homeItems, nextSection, ownerOf, perBand, sectionItems } from '../focus/home';
import { ROUND_SIZE, tx, txIn, type RoundMode } from '../focus/logic';
import { HOME_ALL, HOME_PARTS, type FocusIndex, type GrammarItem, type GrammarPack, type HomeSection, type TopicHome, type TopicHomeMeta } from '../focus/types';
import { t } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';

type Tried = (item: GrammarItem) => boolean;

/** A home on Focus home: what it holds and how much of it was tried. */
export function TopicHomeCard({ h }: { h: TopicHomeMeta }) {
  const ui = useProfile().settings.uiLang;
  return (
    <a class="card focus-pack" href={href.topicHome(h.id)} data-testid="topic-home-card">
      <span class="focus-pack-icon" aria-hidden="true">{h.icon}</span>
      <span class="focus-pack-body">
        <strong>{txIn(h.title, ui)}</strong>
        <span class="muted small">{txIn(h.summary, ui)}</span>
        <BandChips bands={h.bands} />
        <span class="muted small">{t('topicHome.count', { sections: h.sections, n: h.count })}</span>
      </span>
    </a>
  );
}

export function TopicHomeRoute({ index, meta, section, mode }: { index: FocusIndex; meta: TopicHomeMeta; section?: string; mode?: RoundMode }) {
  const [data, setData] = useState<{ home: TopicHome; packs: GrammarPack[] } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    void Promise.all([loadTopicHome(meta.id), Promise.all(meta.packs.map((id) => loadFocusPack<GrammarPack>(id)))])
      .then(([home, packs]) => setData({ home, packs }))
      .catch(() => setError(true));
  }, [meta.id]);
  const units = useProfile().focus?.units;
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!data) return <div class="screen center">{t('common.loading')}</div>;
  const { home, packs } = data;
  const own = ownerOf(packs);
  const tried: Tried = (i) => !!units?.[`${own.get(i.id)!.id}/${i.id}`];
  const sec = home.sections.find((s) => s.id === section);
  const main = index.packs.find((p) => p.id === home.id);
  const mainPack = packs.find((p) => p.id === home.id);
  if (mode && main && mainPack && (sec || section === HOME_ALL)) {
    const all = !sec;
    const next = sec && nextSection(home, sec.id);
    return (
      <GrammarRound
        pack={mainPack}
        meta={main}
        mode={mode}
        run={{
          title: home.title,
          part: sec?.title ?? ALL_TITLE,
          sectionId: sec?.id ?? HOME_ALL,
          back: href.topicHome(home.id, sec?.id),
          groups: all ? home.sections.map((s) => sectionItems(s, packs)) : [sectionItems(sec, packs)],
          own,
          size: all && mode === 'mix' ? ALL_SIZE : ROUND_SIZE,
          ...(next ? { next: { href: href.topicHome(home.id, next.id), title: next.title } } : {}),
        }}
      />
    );
  }
  if (sec) return <SectionScreen home={home} packs={packs} sec={sec} tried={tried} />;
  return <HomeScreen home={home} packs={packs} meta={meta} index={index} tried={tried} />;
}

/** The all-in-one run's name in a class record (kept in all three languages, as pack titles are). */
const ALL_TITLE = { en: 'All in one', ja: 'まとめて練習', ms: 'Semua dalam satu' };

function Levels({ home, section, items }: { home: string; section: string; items: GrammarItem[] }) {
  return (
    <div class="row">
      {perBand(items).map(({ band, n }) => (
        <a key={band} class="btn" href={href.topicHome(home, section, String(band))} data-testid={`topic-band-${band}`}>
          {bandLabel(band)} <span class="muted small">({n})</span>
        </a>
      ))}
    </div>
  );
}

function HomeScreen({ home, packs, meta, index, tried }: { home: TopicHome; packs: GrammarPack[]; meta: TopicHomeMeta; index: FocusIndex; tried: Tried }) {
  const { cls } = useFocusView();
  const ui = useProfile().settings.uiLang;
  const items = homeItems(home, packs);
  const lessons = (index.lessons ?? []).filter((l) => l.pack && home.packs.includes(l.pack));
  return (
    <div class={cls} data-testid="topic-home">
      <FocusHeader title={`${home.icon} ${txIn(home.title, ui)}`} back={href.focus()} />
      <p class="muted">{txIn(home.summary, ui)}</p>
      <BandChips bands={meta.bands} />
      <div class="focus-modes">
        <a class="btn primary wide" href={href.topicHome(home.id, HOME_ALL, 'mix')} data-testid="topic-all">
          🎲 {t('topicHome.all')}
          <span class="sub">{t('topicHome.all.sub', { n: Math.min(ALL_SIZE, items.length) })}</span>
        </a>
        <Levels home={home.id} section={HOME_ALL} items={items} />
      </div>
      {home.map && <FormMap home={home} />}
      {HOME_PARTS.map((part) => {
        const list = home.sections.filter((s) => s.part === part);
        if (!list.length) return null;
        return (
          <section key={part} class="focus-pack-group" data-testid={`topic-part-${part}`}>
            <h2 class="card-kicker">{t(`topicHome.part.${part}`)}</h2>
            <p class="muted small">{t(`topicHome.part.${part}.intro`)}</p>
            <ul class="focus-units">
              {list.map((s) => {
                const its = sectionItems(s, packs);
                const n = its.filter(tried).length;
                return (
                  <li key={s.id}>
                    <a class="card focus-unit" href={href.topicHome(home.id, s.id)} data-testid="topic-section">
                      <span>
                        <strong>{n === its.length ? '✓ ' : ''}{txIn(s.title, ui)}</strong>
                        {s.pattern && <span class="muted small topic-pattern" lang="en">{s.pattern}</span>}
                      </span>
                      <span class="muted small topic-tried">{t('topicHome.tried', { n, total: its.length })}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <section class="focus-pack-group" data-testid="topic-sets">
        <h2 class="card-kicker">{t('topicHome.sets')}</h2>
        <p class="muted small">{t('topicHome.sets.intro')}</p>
        <ul class="focus-units">
          {lessons.map((l) => (
            <li key={l.id}>
              <a class="card focus-unit" href={href.lesson(l.id)} data-testid="topic-lesson"><strong>📚 {txIn(l.title, ui)}</strong><span class="muted small">{t('lesson.minutes', { n: l.minutes })}</span></a>
            </li>
          ))}
          {packs.map((p) => (
            <li key={p.id}>
              <a class="card focus-unit" href={href.focus(p.id)} data-testid="topic-pack"><strong>{p.icon} {txIn(p.title, ui)}</strong><span class="muted small">{t('focus.count.grammar', { n: p.items.length })}</span></a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/** The forms at a glance: one example each, and a tap opens the section. */
function FormMap({ home }: { home: TopicHome }) {
  const ui = useProfile().settings.uiLang;
  const { cols, rows } = home.map!;
  return (
    <section class="card topic-map" data-testid="topic-map">
      <h2 class="card-kicker">{t('topicHome.map')}</h2>
      <div class="topic-map-grid">
        {rows.map((r) => (
          <div key={r.label.en} class="topic-map-row">
            <h3>{txIn(r.label, ui)}</h3>
            <ul>
              {r.cells.map((c, i) => (
                <li key={c.section + c.example}>
                  <a href={href.topicHome(home.id, c.section)} data-testid="topic-map-cell">
                    <span class="muted small">{txIn(cols[i], ui)}</span>
                    <span lang="en">{c.example}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function SectionScreen({ home, packs, sec, tried }: { home: TopicHome; packs: GrammarPack[]; sec: HomeSection; tried: Tried }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  const { uiLang: ui, supportLang } = profile.settings;
  const items = sectionItems(sec, packs);
  const at = home.sections.indexOf(sec);
  const prev = home.sections[at - 1];
  const next = home.sections[at + 1];
  return (
    <div class={cls} data-testid="topic-section-screen">
      <FocusHeader title={`${home.icon} ${txIn(sec.title, ui)}`} back={href.topicHome(home.id)} />
      <section class="card topic-teach" data-testid="topic-teach">
        {sec.pattern && <p class="topic-formula" lang="en">{sec.pattern}</p>}
        <BilingualText value={tx(sec.use, supportLang)} />
        <h2 class="card-kicker">{t('topicHome.examples')}</h2>
        <ul class="topic-examples" lang="en">{sec.examples.map((e) => <li key={e}>{e}</li>)}</ul>
        {!!sec.signals?.length && (
          <>
            <h2 class="card-kicker">{t('topicHome.signals')}</h2>
            <p lang="en">{sec.signals.join(' · ')}</p>
          </>
        )}
        {sec.slip && (
          <div class="focus-rule">
            <strong>⚠️ {t('topicHome.slip')}</strong>
            <BilingualText value={tx(sec.slip, supportLang)} />
          </div>
        )}
      </section>
      <div class="focus-modes">
        <a class="btn primary wide" href={href.topicHome(home.id, sec.id, 'mix')} data-testid="topic-start">
          ▶ {t('topicHome.drill')}
          <span class="sub">{t('topicHome.tried', { n: items.filter(tried).length, total: items.length })}</span>
        </a>
        <Levels home={home.id} section={sec.id} items={items} />
      </div>
      <div class="row topic-nav">
        {prev && <a class="btn ghost" href={href.topicHome(home.id, prev.id)}>← {txIn(prev.title, ui)}</a>}
        {next && <a class="btn ghost" href={href.topicHome(home.id, next.id)}>{txIn(next.title, ui)} →</a>}
      </div>
    </div>
  );
}
