// The free talk arena (Sam, 22 Dec 2026): #/arena lists the places and who is there; #/arena/<place>/<partner> sets up a
// talk and runs it; #/arena/prompt builds a prompt for the learner's own AI app (FreeTalkPrompt.tsx). The learner says
// their line aloud and taps the idea, or types their own words. The partner (src/freetalk) works offline.

import { ui3, useClassActivity } from '../classlog/screens';
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { currentVoice, say, sayAll, stopAll } from '../app/say';
import { aidShows, AID_ICON, moreAid, startAid, type Aid } from '../aid';
import { AidPicker } from '../aid/AidPicker';
import { loadBuyTime, loadFreeTalk } from '../content/loader';
import { useFocusKeyListener, useFocusKeys } from '../focus/keys';
import { tx, txIn } from '../focus/logic';
import { FocusHeader, toggleSupport, useFocusView, useWakeLock, ViewToggle } from '../focus/ui';
import { goalDone, goalsFor, LENGTHS, lineAbove, lineAt, nextSkill, review, ScriptedPartner, SKILLS, skillsUsed, type TalkLength } from '../freetalk/engine';
import { recordTalkWith, talkRecord } from '../freetalk/record';
import { keyWords, parts, spoken } from '../freetalk/words';
import { PARTNER_KINDS, type FreeTalkIndex, type Line, type Move, type Options, type Partner, type PartnerKind, type Place, type Say, type Situation, type Turn } from '../freetalk/types';
import { t } from '../i18n';
import { HomeLink, NextCard, useNext } from '../next/NextCard';
import { BilingualText } from '../nodes/BilingualText';
import { currentTarget, getProfile, update } from '../store';
import { useVoices } from '../speech/useVoices';
import { FreeTalkPrompt } from './FreeTalkPrompt';

export function FreeTalkScreen({ placeId, partnerId, from }: { placeId?: string; partnerId?: string; from?: string }) {
  const target = currentTarget();
  const { view, cls } = useFocusView();
  useFocusKeyListener(view === 'class', toggleSupport);
  useWakeLock(view === 'class');
  useVoices();
  const [index, setIndex] = useState<FreeTalkIndex | null>(null);
  // The prompt builder uses the places' titles in every learnt language, so it falls back to the English set.
  const [scenes, setScenes] = useState<FreeTalkIndex | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    void Promise.all([loadFreeTalk(target), loadFreeTalk('en')])
      .then(([own, en]) => {
        setIndex(own);
        setScenes(own.places.length ? own : en);
      })
      .catch(() => setError(true));
    return () => stopAll();
  }, [target]);
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!index || !scenes) return <div class="screen center">{t('common.loading')}</div>;
  if (placeId === 'prompt') return <FreeTalkPrompt index={scenes} from={from} />;
  const place = index.places.find((p) => p.id === placeId);
  const partner = place?.partners.find((p) => p.id === partnerId);
  if (place && partner) return <Arena key={`${place.id}/${partner.id}`} place={place} partner={partner} cls={cls} />;
  return <Places index={index} cls={cls} />;
}

/** The filter stays as it was when the learner comes back to the list from a talk. */
let lastKind: PartnerKind | 'all' = 'all';

function Places({ index, cls }: { index: FreeTalkIndex; cls: string }) {
  const profile = useProfile();
  const ui = profile.settings.uiLang;
  const [kind, setKind] = useState<PartnerKind | 'all'>(lastKind);
  const pick = (k: PartnerKind | 'all') => {
    lastKind = k;
    setKind(k);
  };
  const shown = index.places.map((p) => ({ ...p, partners: p.partners.filter((q) => kind === 'all' || q.kind === kind) })).filter((p) => p.partners.length);
  /** Somebody at random, first among those the learner has not talked with yet. */
  const surprise = () => {
    const everyone = shown.flatMap((p) => p.partners.map((q) => ({ p, q })));
    const fresh = everyone.filter(({ p, q }) => !talkRecord(p.id, q.id));
    const from = fresh.length ? fresh : everyone;
    const { p, q } = from[Math.floor(Math.random() * from.length)];
    location.hash = href.arena(p.id, q.id);
  };
  return (
    <div class={`${cls} arena`} data-testid="arena-home">
      <FocusHeader title={`🗣️ ${t('arena.title')}`} back={href.home()} />
      <p>{t('arena.lead')}</p>
      <ViewToggle />
      {!index.places.length && <p class="card muted" data-testid="arena-none">{t('arena.none')}</p>}
      {index.places.length > 0 && (
        <section class="card">
          <h2 class="card-kicker">{t('arena.kind')}</h2>
          <div class="chips" role="group" aria-label={t('arena.kind')}>
            {(['all', ...PARTNER_KINDS] as const).map((k) => (
              <button key={k} type="button" class={`chip${kind === k ? ' on' : ''}`} aria-pressed={kind === k} onClick={() => pick(k)} data-testid={`arena-kind-${k}`}>{t(`arena.kind.${k}`)}</button>
            ))}
          </div>
          <button type="button" class="btn wide arena-surprise" onClick={surprise} data-testid="arena-surprise">🎲 {t('arena.surprise')}</button>
        </section>
      )}
      {shown.map((p) => (
        <section key={p.id} class="card arena-place" data-testid="arena-place" data-id={p.id}>
          <h2><span aria-hidden="true">{p.icon} </span>{txIn(p.title, ui)}</h2>
          <p class="muted small">{txIn(p.scene, ui)}</p>
          <p class="card-kicker">{t('arena.who')}</p>
          <div class="tiles">
            {p.partners.map((q) => {
              const r = talkRecord(p.id, q.id);
              return (
                <a key={q.id} class="btn tile" href={href.arena(p.id, q.id)} data-testid="arena-partner" data-id={`${p.id}/${q.id}`}>
                  <span aria-hidden="true">{q.avatar} </span>{txIn(q.role, ui)}
                  <span class="sub">{r ? `✓ ${t('arena.talks', { n: r.times })}` : q.name}</span>
                </a>
              );
            })}
          </div>
        </section>
      ))}
      <section class="card arena-prompt-card">
        <h2>🤖 {t('arena.prompt.title')}</h2>
        <p class="muted small">{t('arena.prompt.sub')}</p>
        <a class="btn wide" href={href.arenaPrompt()} data-testid="arena-prompt-link">{t('arena.prompt.open')} →</a>
      </section>
    </div>
  );
}

type Item =
  | { who: 'them'; lines: Line[]; how?: Turn['how'] }
  | { who: 'me'; text: string; own?: boolean; model?: boolean };

/** A line in the language being learnt (the other languages of a line are its meaning). */
const inTarget = (l: Line) => l[currentTarget()] ?? l.en;

const REPEAT_LINE: Record<string, string> = { en: 'Sorry, could you say that again?', ja: 'すみません、もう一度お願いします。', ms: 'Maaf, boleh ulang sekali lagi?' };
const BACK_LINE: Record<string, string> = { en: 'Anyway, going back to what we were saying before...', ja: 'ところで、さっきの話ですが…', ms: 'Apa pun, berbalik kepada cerita tadi...' };
const TIME_LINE: Record<string, string> = { en: 'Hmm, let me think for a second.', ja: 'ええと、ちょっと考えさせてください。', ms: 'Hmm, biar saya fikir sekejap.' };

type Panel = 'ask' | 'topic' | 'back' | 'bye';

function Arena({ place, partner, cls }: { place: Place; partner: Partner; cls: string }) {
  const profile = useProfile();
  const { view, record, hideSupport } = useFocusView();
  const s = profile.settings;
  const band = profile.level.band;
  const target = currentTarget();
  // The language of meanings and cues. When support is hidden (class view), or there is none, it is the learnt language itself
  // and no meaning is shown.
  const own = s.supportLang !== target ? s.supportLang : 'en';
  const support = hideSupport ? target : own;
  const [phase, setPhase] = useState<'setup' | 'talk' | 'done'>('setup');
  const [aid, setAid] = useState<Aid>(startAid(s.aid, band));
  const [sitId, setSitId] = useState<string>('any');
  const [starts, setStarts] = useState<'them' | 'you'>('them');
  const [length, setLength] = useState<TalkLength>('short');
  const [situation, setSituation] = useState<Situation>(partner.situations[0]);
  const talk = useRef<ScriptedPartner | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [options, setOptions] = useState<Options | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [extra, setExtra] = useState(0);
  const [lift, setLift] = useState<Record<string, number>>({}); // "another way": how many levels up each idea shows
  const [typed, setTyped] = useState('');
  const [timeLines, setTimeLines] = useState<string[]>([]);
  const here = useRef<HTMLDivElement>(null);
  useEffect(() => void loadBuyTime().then((b) => setTimeLines(b.phrases.filter((p) => p.good).map((p) => p.text))), []);
  useEffect(() => {
    if (phase === 'talk') here.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (phase === 'done') window.scrollTo(0, 0);
  }, [items.length, phase]);

  useClassActivity({ kind: 'talk', ref: `arena:${place.id}/${partner.id}`, title: ui3('arena.title') });
  let now = aid;
  for (let i = 0; i < extra; i++) now = moreAid(now);
  const shows = aidShows(now);
  const silent = !currentVoice();

  const pickAid = (a: Aid) => {
    setAid(a);
    setExtra(0);
    update('settings', (x) => ({ ...x, aid: a }));
  };

  /** Show the partner's turn. Speech starts inside the tap that led here (the iOS rule, SPEC 11). */
  const hear = (turn: Turn, mine?: Item, slow = false) => {
    const add: Item[] = [...(mine ? [mine] : []), ...(turn.lines.length ? [{ who: 'them', lines: turn.lines, how: turn.how } as Item] : [])];
    const voice = turn.lines.map((l) => spoken(inTarget(l))).filter(Boolean);
    if (voice.length && getProfile().settings.autoRead) {
      if (slow) say(voice.join(' '), true);
      else sayAll(voice, () => undefined, () => undefined);
    }
    setItems((x) => [...x, ...add]);
    setOptions(talk.current?.options() ?? null);
    setPanel(null);
    setExtra(0);
    setLift({});
    setTyped('');
    if (turn.ended) {
      recordTalkWith(place.id, partner.id, { record });
      setPhase('done');
    }
  };
  const begin = () => {
    const sit = partner.situations.find((x) => x.id === sitId) ?? partner.situations[Math.floor(Math.random() * partner.situations.length)];
    setSituation(sit);
    talk.current = new ScriptedPartner(partner, sit, { length, lang: target });
    setItems([]);
    setPhase('talk');
    hear(talk.current.start(starts));
  };
  const act = (move: Move, mine: Item, slow = false) => talk.current && hear(talk.current.respond(move), mine, slow);
  const lineOf = (x: Say) => {
    let cur = lineAt(x.say, band);
    for (let n = 0; n < (lift[x.id] ?? 0); n++) cur = lineAbove(x.say, cur.lvl) ?? cur;
    return cur;
  };
  /** An idea is always shown in words the learner can read, also when meanings are hidden. */
  const cueLang = (x: Say) => (x.cue[support as 'en'] ? support : own);
  const choose = (x: Say & { move: Move }) => act(x.move, { who: 'me', text: lineOf(x).text, model: !shows.line });
  const send = () => {
    const text = typed.trim();
    if (text) act({ kind: 'free', text }, { who: 'me', text, own: true });
  };
  const repeat = () => act({ kind: 'repeat' }, { who: 'me', text: REPEAT_LINE[target] }, true);
  const buyTime = () => act({ kind: 'time' }, { who: 'me', text: timeLines[Math.floor(Math.random() * timeLines.length)] ?? TIME_LINE[target] });

  // What is on screen to choose from: the open panel, else replies to the partner, else ways to start something.
  const lead = options && !options.replies.length ? [...options.asks.slice(0, 2), ...options.topics.slice(0, 3)] : [];
  const list: (Say & { move: Move })[] = !options ? [] : panel === 'ask' ? options.asks.slice(0, 5) : panel === 'topic' ? options.topics : panel === 'bye' ? options.byes : options.replies.length ? options.replies : lead.length ? lead : options.byes;
  const last = [...items].reverse().find((x): x is Extract<Item, { who: 'them' }> => x.who === 'them');
  useFocusKeys({
    next: () => {
      if (phase === 'setup') begin();
      else if (phase === 'done') setPhase('setup');
      else setExtra(extra + 1);
    },
    back: () => {
      if (phase === 'talk' && panel) setPanel(null);
      else if (phase === 'done') setPhase('setup');
      else if (phase === 'setup') location.hash = href.arena();
    },
    choose: (n) => phase === 'talk' && list[n] && choose(list[n]),
    play: () => last && say(last.lines.map((l) => spoken(inTarget(l))).join(' ')),
  });

  const who = txIn(partner.role, s.uiLang);
  const goals = goalsFor(partner, partner.situations.find((x) => x.id === sitId));
  const header = <FocusHeader title={`${place.icon} ${txIn(place.title, s.uiLang)} · ${partner.avatar} ${who}`} back={href.arena()} />;

  if (phase === 'setup')
    return (
      <div class={`${cls} arena`} data-testid="arena-setup">
        {header}
        <section class="card">
          <h2 class="card-kicker"><span aria-hidden="true">{partner.avatar} </span>{partner.name}{partner.name !== who && <> · {who}</>}</h2>
          <BilingualText value={tx(partner.about, s.supportLang)} />
          <div class="focus-rule">
            <span class="card-kicker">🤝 {t('arena.style')}</span>
            <BilingualText value={tx(partner.style, s.supportLang)} class="small" />
          </div>
        </section>
        {goals.length > 0 && (
          <section class="card" data-testid="arena-goals">
            <h2 class="card-kicker">🎯 {t('arena.goals')}</h2>
            <ul class="arena-goals">
              {goals.map((g) => <li key={g.id}><BilingualText value={tx(g.text, s.supportLang)} /></li>)}
            </ul>
          </section>
        )}
        <section class="card arena-options">
          <h2 class="card-kicker">🎬 {t('arena.situation')}</h2>
          <div class="chips" role="group" aria-label={t('arena.situation')}>
            <button type="button" class={`chip${sitId === 'any' ? ' on' : ''}`} aria-pressed={sitId === 'any'} onClick={() => setSitId('any')} data-testid="arena-sit-any">🎲 {t('arena.situation.any')}</button>
            {partner.situations.map((x) => (
              <button key={x.id} type="button" class={`chip${sitId === x.id ? ' on' : ''}`} aria-pressed={sitId === x.id} onClick={() => setSitId(x.id)} data-testid="arena-sit" data-id={x.id}>{txIn(x.label, s.uiLang)}</button>
            ))}
          </div>
          <h2 class="card-kicker">👄 {t('arena.starts')}</h2>
          <div class="chips" role="group" aria-label={t('arena.starts')}>
            {(['them', 'you'] as const).map((x) => (
              <button key={x} type="button" class={`chip${starts === x ? ' on' : ''}`} aria-pressed={starts === x} onClick={() => setStarts(x)} data-testid={`arena-starts-${x}`}>{t(`arena.starts.${x}`)}</button>
            ))}
          </div>
          <h2 class="card-kicker">⏳ {t('arena.length')}</h2>
          <div class="chips" role="group" aria-label={t('arena.length')}>
            {(Object.keys(LENGTHS) as TalkLength[]).map((x) => (
              <button key={x} type="button" class={`chip${length === x ? ' on' : ''}`} aria-pressed={length === x} onClick={() => setLength(x)} data-testid={`arena-length-${x}`}>{t(`arena.length.${x}`)}</button>
            ))}
          </div>
          <h2 class="card-kicker">🛟 {t('aid.title')}</h2>
          <AidPicker value={aid} onPick={pickAid} />
        </section>
        <button type="button" class="btn primary wide" onClick={begin} data-testid="arena-start">▶ {t('arena.start')}</button>
        <p class="muted small">{t('arena.honest')}</p>
        <p class="muted small"><a href={href.arenaPrompt(`${place.id}/${partner.id}`)}>🤖 {t('arena.prompt.this')}</a></p>
      </div>
    );

  if (phase === 'done' && talk.current) return <After talk={talk.current} partner={partner} situation={situation} place={place} header={header} cls={cls} onAgain={() => setPhase('setup')} />;

  const tool = (p: Panel, icon: string, n: number) =>
    n > 0 && (
      <button type="button" class={`chip${panel === p ? ' on' : ''}`} aria-pressed={panel === p} onClick={() => setPanel(panel === p ? null : p)} data-testid={`arena-tool-${p}`}>
        <span aria-hidden="true">{icon} </span>{t(`arena.tool.${p}`)}
      </button>
    );
  return (
    <div class={`${cls} arena`} data-testid="arena-talk" data-view={view}>
      {header}
      <div class="narration small"><BilingualText value={tx(situation.scene, support === target ? 'en' : support)} /></div>
      <div class="arena-log" role="log" aria-live="polite" aria-label={t('arena.log')}>
        {items.map((x, i) => {
          const latest = i >= items.length - 2;
          return x.who === 'me' ? (
            <div key={i} class="msg me" ref={i === items.length - 2 ? here : undefined}>
              <div class="msg-body">
                <span class="who">{x.own ? t('arena.own') : x.model ? t('arena.oneWay') : t('you')}</span>
                <div class="bubble"><span lang={target}>{x.text}</span></div>
              </div>
            </div>
          ) : (
            <Them key={i} item={x} partner={partner} target={target} support={support} open={!latest || shows.partnerText || silent} />
          );
        })}
      </div>

      <section class="card arena-turn" data-testid="arena-turn">
        <h2 class="card-kicker">
          {panel === 'ask' ? `❓ ${t('arena.do.ask')}` : panel === 'topic' ? `🔀 ${t('arena.do.topic')}` : panel === 'back' ? `↩ ${t('arena.do.back')}` : panel === 'bye' ? `👋 ${t('arena.do.bye')}` : options?.replies.length ? `🗣️ ${t(`arena.do.${now}`)}` : `🗣️ ${t('arena.do.lead')}`}
        </h2>
        {panel === 'back' ? (
          <div class="chips">
            {options?.back.map((b) => (
              <button key={b.topic} type="button" class="chip" onClick={() => act(b.move, { who: 'me', text: BACK_LINE[target] })} data-testid="arena-back-topic">↩ {txIn(b.label, s.uiLang)}</button>
            ))}
          </div>
        ) : (
          <ul class="arena-ideas">
            {list.map((x) => {
              const line = lineOf(x);
              const up = lineAbove(x.say, line.lvl);
              return (
                <li key={`${x.move.kind}/${x.id}`}>
                  <button type="button" class="choice" onClick={() => choose(x)} data-testid="arena-idea" data-id={x.id}>
                    <span class="choice-text">
                      {shows.line ? <strong lang={target}>{line.text}</strong> : <strong lang={cueLang(x)}>{txIn(x.cue, cueLang(x))}</strong>}
                      {shows.line && support !== target && <span class="support small" lang={support}>{txIn(x.cue, support)}</span>}
                      {!shows.line && shows.keys && <span class="muted small" lang={target}>{keyWords(x, 3, target).join(' · ')}</span>}
                    </span>
                  </button>
                  {shows.line && (
                    <span class="arena-idea-tools">
                      {!silent && <button type="button" class="icon-btn" aria-label={`${t('speech.replay')}: ${line.text}`} title={t('speech.replay')} onClick={() => say(line.text)}>🔊</button>}
                      {(up || lift[x.id]) && (
                        <button type="button" class="icon-btn" aria-label={`${t('arena.another')}: ${line.text}`} title={t('arena.another')} onClick={() => setLift({ ...lift, [x.id]: up ? (lift[x.id] ?? 0) + 1 : 0 })} data-testid="arena-another">⤴</button>
                      )}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {now !== 'full' && panel !== 'back' && (
          <button type="button" class="btn small ghost" onClick={() => setExtra(extra + 1)} data-testid="arena-help">🛟 {t('aid.more')}</button>
        )}
        <form
          class="arena-own"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label for="arena-own">{t('arena.type')}</label>
          <div class="row">
            <input id="arena-own" type="text" autoComplete="off" enterKeyHint="send" maxLength={200} lang={target} value={typed} placeholder={t('arena.type.hint')} onInput={(e) => setTyped((e.target as HTMLInputElement).value)} data-testid="arena-input" />
            <button type="submit" class="btn" disabled={!typed.trim()} data-testid="arena-send">{t('arena.send')}</button>
          </div>
        </form>
        <div class="chips arena-tools" role="group" aria-label={t('arena.tools')}>
          {tool('ask', '❓', options?.replies.length ? options.asks.length : 0)}
          {tool('topic', '🔀', options?.topics.length ?? 0)}
          {tool('back', '↩', options?.back.length ?? 0)}
          {last && <button type="button" class="chip" onClick={repeat} data-testid="arena-tool-repeat"><span aria-hidden="true">🙉 </span>{t('arena.tool.repeat')}</button>}
          <button type="button" class="chip" onClick={buyTime} data-testid="arena-tool-time"><span aria-hidden="true">⏳ </span>{t('arena.tool.time')}</button>
          {tool('bye', '👋', options?.byes.length ?? 0)}
        </div>
      </section>
      <details class="arena-aid">
        <summary>{AID_ICON[aid]} {t(`aid.${aid}`)}</summary>
        <AidPicker value={aid} onPick={pickAid} hint={false} />
      </details>
    </div>
  );
}

/** The partner's turn. Below full aid it is heard first, with the words on a tap; the meaning is always on a tap or shown. */
function Them({ item, partner, target, support, open }: { item: Extract<Item, { who: 'them' }>; partner: Partner; target: string; support: string; open: boolean }) {
  const [read, setRead] = useState(false);
  const [meaning, setMeaning] = useState(false);
  const show = open || read;
  const voice = item.lines.map((l) => spoken(inTarget(l))).filter(Boolean).join(' ');
  const nudge = item.how === 'circle' ? 'arena.how.circle' : item.how === 'topic' ? 'arena.how.topic' : item.how === 'floor' ? 'arena.how.floor' : item.how === 'wrap' ? 'arena.how.wrap' : null;
  return (
    <div class="msg them" data-testid="arena-them" data-how={item.how}>
      <div class="avatar" aria-hidden="true">{partner.avatar}</div>
      <div class="msg-body">
        <div class="who">{partner.name}{nudge && <span class="loop-tag">{t(nudge)}</span>}</div>
        <div class="bubble">
          {show ? (
            item.lines.map((l, i) => (
              <p key={i}>
                {parts(inTarget(l)).map((p, n) => (p.action ? <em key={n}>{p.text} </em> : <span key={n} lang={target}>{p.text} </span>))}
                {meaning && support !== target && <span class="support small" lang={support}>{txIn(l, support).replaceAll('*', '')}</span>}
              </p>
            ))
          ) : (
            <button type="button" class="link-btn" onClick={() => setRead(true)} data-testid="arena-show-text">👂 {t('arena.showWords')}</button>
          )}
        </div>
        <div class="line-tools">
          {voice && currentVoice() && (
            <span class="speech-controls">
              <button type="button" class="icon-btn" aria-label={t('speech.replay')} title={t('speech.replay')} onClick={() => say(voice)}>🔊</button>
              <button type="button" class="icon-btn" aria-label={t('speech.slow')} title={t('speech.slow')} onClick={() => say(voice, true)}>🐢</button>
            </span>
          )}
          {show && support !== target && (
            <button type="button" class="link-btn small" aria-pressed={meaning} onClick={() => setMeaning(!meaning)} data-testid="arena-meaning">{t(meaning ? 'arena.meaning.hide' : 'arena.meaning')}</button>
          )}
        </div>
      </div>
    </div>
  );
}

/** After the talk: what the learner did to keep it going, lines worth another look, and what to try next. */
function After({ talk, partner, situation, place, header, cls, onAgain }: { talk: ScriptedPartner; partner: Partner; situation: Situation; place: Place; header: ComponentChildren; cls: string; onAgain: () => void }) {
  const profile = useProfile();
  const s = profile.settings;
  const used = useMemo(() => skillsUsed(talk.log, talk.over), [talk]);
  const rows = useMemo(() => review(talk.log, profile.level.band), [talk]);
  const next = nextSkill(used);
  const goals = useMemo(() => goalsFor(partner, situation).map((g) => ({ ...g, done: goalDone(partner, g, talk.log) })), [talk]);
  const others = place.partners.filter((p) => p.id !== partner.id);
  const onward = useNext({ kind: 'arena', id: `arena:${place.id}/${partner.id}` }, s.focusView === 'class');
  return (
    <div class={`${cls} arena`} data-testid="arena-done">
      {header}
      <section class="card">
        <h2>🎉 {t('arena.done')}</h2>
        <p class="muted small">{t('arena.done.sub')}</p>
        <ul class="arena-skills">
          {SKILLS.filter((k) => used[k]).map((k) => (
            <li key={k} data-testid="arena-skill">✓ {t(`arena.skill.${k}`)}{used[k] > 1 ? ` ×${used[k]}` : ''}</li>
          ))}
        </ul>
        {next && <p data-testid="arena-next-skill">🦁 <strong>{t('arena.tryNext')}</strong> {t(`arena.try.${next}`)}</p>}
      </section>
      {goals.length > 0 && (
        <section class="card" data-testid="arena-goals-after">
          <h2 class="card-kicker">🎯 {t('arena.goals')}</h2>
          <ul class="arena-goals">
            {goals.map((g) => (
              <li key={g.id} class={g.done ? 'done' : undefined} data-done={g.done}>
                <strong>{g.done ? `✓ ${t('arena.goals.done')}` : t('arena.goals.next')}</strong> <BilingualText value={tx(g.text, s.supportLang)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {rows.length > 0 && (
        <section class="card" data-testid="arena-review">
          <h2 class="card-kicker">🔎 {t('arena.review')}</h2>
          <ul class="arena-review">
            {rows.map(({ entry, said, up }) => {
              const item = entry.item!;
              return (
                <li key={item.id}>
                  <p class="muted small">{entry.own ? t('arena.you.own') : t('arena.you.said')}</p>
                  <p lang={currentTarget()}>{said}</p>
                  {item.off && <div class="arena-off"><BilingualText value={tx(item.off, s.supportLang)} class="small" /></div>}
                  {!item.off && up && (
                    <p class="arena-up" lang={currentTarget()}>⤴ {up.text} {currentVoice() && <button type="button" class="icon-btn" aria-label={`${t('speech.replay')}: ${up.text}`} title={t('speech.replay')} onClick={() => say(up.text)}>🔊</button>}</p>
                  )}
                  {!item.off && item.note && <BilingualText value={tx(item.note, s.supportLang)} class="small" />}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <NextCard next={onward} />
      <button type="button" class={`btn wide${onward ? '' : ' primary'}`} onClick={onAgain} data-testid="arena-again">🔁 {t('arena.again')}</button>
      <section class="card">
        <h2 class="card-kicker">{t('arena.samePlace')}</h2>
        <div class="tiles">
          {others.map((p) => (
            <a key={p.id} class="btn tile" href={href.arena(place.id, p.id)}><span aria-hidden="true">{p.avatar} </span>{txIn(p.role, s.uiLang)}</a>
          ))}
        </div>
      </section>
      <div class="row">
        <a class="btn" href={href.arena()}>{t('arena.all')}</a>
        <a class="btn" href={href.arenaPrompt(`${place.id}/${partner.id}`)} data-testid="arena-done-prompt">🤖 {t('arena.prompt.this')}</a>
        <HomeLink />
      </div>
    </div>
  );
}
