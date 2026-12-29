// Role-plays (Sam, 22 Dec 2026): #/roleplay lists them; #/roleplay/<pack>/<episode> plays one: the situation, the help level
// and who plays the other person; then the talk turn by turn (hear them, say your part aloud, compare); one listening question;
// then what to try next. Solo on a phone, or guided in class view with the Focus keys (→ shows a line, then moves on; P plays the
// other person again; 1 to 3 answer). A class run records nothing unless the Record switch is on. Rules: src/roleplay, src/aid.
import { content3, useClassActivity } from '../classlog/screens';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { say, stopAll, currentVoice } from '../app/say';
import { aidShows, AID_ICON, lessAid, moreAid, startAid, type Aid } from '../aid';
import { AidPicker } from '../aid/AidPicker';
import { loadIndex, loadPack, loadRolePlays } from '../content/loader';
import type { ContentIndex, PackData, PackMeta } from '../content/types';
import { useFocusKeyListener, useFocusKeys } from '../focus/keys';
import { tx, txIn } from '../focus/logic';
import type { Text3 } from '../focus/types';
import { FocusHeader, toggleSupport, useFocusView, useWakeLock, ViewToggle } from '../focus/ui';
import { cl, t } from '../i18n';
import { HomeLink, NextCard, useNext } from '../next/NextCard';
import { BilingualText } from '../nodes/BilingualText';
import { rubyNodes } from '../nodes/Furigana';
import { SceneImage } from '../nodes/SceneImage';
import { lineFor, mostHelp, nextRolePlay, recordRolePlay, rolePlayRecord, type RolePlay, type RolePlayPack } from '../roleplay';
import { currentTarget, update } from '../store';
import { useVoices } from '../speech/useVoices';

export function RolePlayScreen({ packId, episodeId }: { packId?: string; episodeId?: string }) {
  const { view } = useFocusView();
  useFocusKeyListener(view === 'class', toggleSupport);
  useWakeLock(view === 'class');
  useVoices();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [plays, setPlays] = useState<Record<string, RolePlayPack>>({});
  const [pack, setPack] = useState<PackData | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let off = false;
    void (async () => {
      try {
        const idx = await loadIndex();
        const ids = packId ? [packId] : idx.packs.map((p) => p.id);
        const all = await Promise.all(ids.map(async (id) => [id, await loadRolePlays(id)] as const));
        const data = packId && episodeId ? await loadPack(packId) : null;
        if (off) return;
        setPlays(Object.fromEntries(all));
        setPack(data);
        setIndex(idx);
      } catch {
        if (!off) setError(true);
      }
    })();
    return () => {
      off = true;
      stopAll();
    };
  }, [packId, episodeId]);
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!index) return <div class="screen center">{t('common.loading')}</div>;
  const rp = packId && episodeId ? plays[packId]?.[episodeId] : undefined;
  if (rp && pack && packId && episodeId) {
    const meta = index.packs.find((p) => p.id === packId);
    return <Run rp={rp} pack={pack} packId={packId} episodeId={episodeId} nextId={nextRolePlay(meta, plays[packId], episodeId)} />;
  }
  return <List packs={index.packs} plays={plays} />;
}

function List({ packs, plays }: { packs: PackMeta[]; plays: Record<string, RolePlayPack> }) {
  const { cls } = useFocusView();
  return (
    <div class={cls} data-testid="roleplay-list">
      <FocusHeader title={`🎭 ${t('roleplay.title')}`} back={href.home()} />
      <p>{t('roleplay.lead')}</p>
      <ViewToggle />
      {packs.map((p) => {
        const eps = p.chapters.flatMap((c) => c.episodes).filter((e) => plays[p.id]?.[e.id]);
        if (!eps.length) return null;
        return (
          <section key={p.id} class="rp-pack">
            <h2>{p.icon} {cl('pack.title', p.id)}</h2>
            <div class="tiles">
              {eps.map((e) => {
                const r = rolePlayRecord(p.id, e.id);
                return (
                  <a key={e.id} class="btn tile" href={href.rolePlay(p.id, e.id)} data-testid="roleplay-item" data-id={`${p.id}/${e.id}`}>
                    {e.emoji} {cl(`episode.${e.id}.title`, p.id)}
                    <span class="sub">{r ? `✓ ${t(`aid.${r.aid}`)}` : t('roleplay.notYet')}</span>
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

type Phase = 'setup' | 'turn' | 'catch' | 'done';

function Run({ rp, pack, packId, episodeId, nextId }: { rp: RolePlay; pack: PackData; packId: string; episodeId: string; nextId?: string }) {
  const profile = useProfile();
  const { view, cls, record, hideSupport } = useFocusView();
  const isClass = view === 'class';
  const s = profile.settings;
  const band = profile.level.band;
  const target = currentTarget();
  const furi = target === 'ja' && (s.furigana === 'on' || (s.furigana !== 'off' && band <= 2)) ? pack.furigana : undefined;
  const who = pack.characters[rp.who] ?? { name: rp.who, avatar: '💬' };
  const [aid, setAid] = useState<Aid>(startAid(s.aid, band));
  const [person, setPerson] = useState(false); // a classmate or the teacher plays the other person
  const [phase, setPhase] = useState<Phase>('setup');
  const [turn, setTurn] = useState(0);
  const [extra, setExtra] = useState(0); // more help asked for on this turn
  const [read, setRead] = useState(false); // the other person's hidden words were opened on this turn
  const [shown, setShown] = useState(false); // the learner has spoken: a way to say it is on screen
  const [picked, setPicked] = useState<number | null>(null);
  const [went, setWent] = useState<'well' | 'hard' | null>(null);
  const [result, setResult] = useState<Aid>(aid);
  const onward = useNext(phase === 'done' ? { kind: 'roleplay', id: `roleplay:${packId}/${episodeId}`, packId, episodeId } : null, isClass);
  const used = useRef<Aid | undefined>(undefined);
  const here = useRef<HTMLDivElement>(null);
  const options = useMemo(() => rp.catch.options.map((text, i) => ({ text, i })).sort(() => Math.random() - 0.5), [rp, phase === 'setup']);

  useClassActivity({ kind: 'roleplay', ref: `roleplay:${packId}/${episodeId}`, title: content3(`episode.${episodeId}.title`, packId), topic: content3('pack.title', packId) });
  const silent = person || !currentVoice(); // nobody speaks for the app: the words are written
  let now = aid;
  for (let i = 0; i < extra; i++) now = moreAid(now);
  const shows = aidShows(now);
  const cur = rp.turns[Math.min(turn, rp.turns.length - 1)];
  const theirs = phase === 'turn' ? cur.them : phase === 'catch' ? rp.end : undefined;
  const speakThem = (text?: string, slow = false) => {
    if (text && !person) say(text, slow);
  };

  useEffect(() => {
    if (phase !== 'setup') here.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [phase, turn, shown]);

  const pickAid = (a: Aid) => {
    setAid(a);
    setExtra(0);
    update('settings', (x) => ({ ...x, aid: a }));
  };
  // Speech starts inside the tap or key press that calls these (the iOS rule, SPEC 11).
  const start = (withAid: Aid = aid) => {
    if (withAid !== aid) pickAid(withAid);
    used.current = undefined;
    setTurn(0);
    setExtra(0);
    setRead(false);
    setShown(false);
    setPicked(null);
    setWent(null);
    setPhase('turn');
    speakThem(rp.turns[0].them);
  };
  const nextTurn = () => {
    used.current = mostHelp(used.current, aid);
    setExtra(0);
    setRead(false);
    setShown(false);
    if (turn + 1 < rp.turns.length) {
      setTurn(turn + 1);
      speakThem(rp.turns[turn + 1].them);
    } else {
      setPhase('catch');
      speakThem(rp.end);
    }
  };
  /** The learner has spoken. With the whole line already on screen there is nothing to compare, so the talk goes on. */
  const said = () => (shows.line || shown ? nextTurn() : setShown(true));
  const finish = () => {
    const level = used.current ?? aid;
    recordRolePlay(packId, episodeId, level, { record });
    setResult(level);
    setPhase('done');
  };
  const answer = (i: number) => picked === null && setPicked(i);
  const back = () => {
    if (phase === 'done') setPhase('catch');
    else if (phase === 'catch') {
      setPhase('turn');
      setTurn(rp.turns.length - 1);
      setShown(false);
    } else if (phase === 'turn' && shown) setShown(false);
    else if (phase === 'turn' && turn > 0) {
      setTurn(turn - 1);
      setExtra(0);
      setRead(false);
      setShown(false);
    } else if (phase === 'turn') setPhase('setup');
    else location.hash = href.rolePlay();
  };
  useFocusKeys({
    next: () => {
      if (phase === 'setup') start();
      else if (phase === 'turn') said();
      else if (phase === 'catch') picked === null ? setPicked(0) : finish();
      else location.hash = nextId ? href.rolePlay(packId, nextId) : href.rolePlay();
    },
    back,
    reveal: () => {
      if (phase === 'turn') {
        setRead(true);
        setShown(true);
      } else if (phase === 'catch') answer(0);
    },
    play: () => {
      if (phase === 'turn' && shown) say(lineFor(cur, band));
      else speakThem(theirs);
    },
    choose: (n) => {
      if (phase === 'catch' && options[n]) answer(options[n].i);
    },
  });

  const line = (text: string) => <span lang={target}>{rubyNodes(text, furi?.[text])}</span>;
  /** What to get across. Below full aid, the learner's own language alone, so the wording gives nothing away. */
  const goal = (g: Text3) => {
    const own = s.supportLang !== 'en' && s.supportLang !== target && !hideSupport ? txIn(g, s.supportLang) : '';
    return now === 'full' || !own ? <BilingualText value={tx(g, s.supportLang)} /> : <p lang={s.supportLang}>{own}</p>;
  };
  const speech = (text: string) =>
    currentVoice() ? (
      <span class="speech-controls">
        <button type="button" class="icon-btn" aria-label={t('speech.replay')} title={t('speech.replay')} onClick={() => say(text)}>🔊</button>
        <button type="button" class="icon-btn" aria-label={t('speech.slow')} title={t('speech.slow')} onClick={() => say(text, true)}>🐢</button>
      </span>
    ) : null;
  const them = (text: string, open: boolean, live = false) => (
    <div class={`msg them rp-them${live ? ' live' : ''}`} data-testid={live ? 'rp-them' : undefined}>
      <span class="rp-name"><span aria-hidden="true">{who.avatar} </span>{who.name}</span>
      <div class="bubble">
        {open ? line(text) : <button type="button" class="link-btn" onClick={() => setRead(true)} data-testid="rp-show-text">👂 {t('roleplay.showWords')}</button>}
        {!person && speech(text)}
      </div>
      {live && person && <p class="muted small">{t('roleplay.readAloud')}</p>}
    </div>
  );
  /** Ways to say the learner's part: the one for their band; in class view both, for a mixed class. */
  const ways = (n: number) => {
    const x = rp.turns[n];
    const lines = isClass ? [x.easy, x.full] : [lineFor(x, band)];
    return lines.map((l) => (
      <p key={l} class="rp-way">{line(l)} {speech(l)}</p>
    ));
  };
  // The talk so far. It stays hidden while the listening question waits: the answer is in it.
  const past = phase === 'turn' ? turn : phase === 'catch' && picked !== null ? rp.turns.length : 0;

  return (
    <div class={`${cls} roleplay`} data-testid="roleplay" data-phase={phase} data-no-nudge={person || undefined}>
      <FocusHeader title={`🎭 ${cl(`episode.${episodeId}.title`, packId)}`} back={href.rolePlay()} />

      {phase === 'setup' && (
        <>
          <SceneImage episodeId={episodeId} />
          <section class="card" data-testid="rp-setup">
            <h2 class="card-kicker">🎬 {t('roleplay.scene')}</h2>
            <BilingualText value={tx(rp.setup, s.supportLang)} />
            <p class="muted small">{t('roleplay.with')} <span aria-hidden="true">{who.avatar}</span> {who.name}</p>
          </section>
          <section class="card">
            <h2 class="card-kicker">🛟 {t('aid.title')}</h2>
            <AidPicker value={aid} onPick={pickAid} />
            <h2 class="card-kicker">👥 {t('roleplay.whoPlays', { who: who.name })}</h2>
            <div class="chips" role="group" aria-label={t('roleplay.whoPlays', { who: who.name })}>
              <button type="button" class={`chip${!person ? ' on' : ''}`} aria-pressed={!person} onClick={() => setPerson(false)} data-testid="rp-app">🔊 {t('roleplay.byApp')}</button>
              <button type="button" class={`chip${person ? ' on' : ''}`} aria-pressed={person} onClick={() => setPerson(true)} data-testid="rp-person">🙋 {t('roleplay.byPerson')}</button>
            </div>
          </section>
          {isClass && <TeacherTip text={t('roleplay.tip.setup')} />}
          <ViewToggle />
          <button type="button" class="btn primary wide" onClick={() => start()} data-testid="rp-start">▶ {t('roleplay.start')}</button>
          <p class="muted small">{t('roleplay.honest')}</p>
        </>
      )}

      {(phase === 'turn' || phase === 'catch') && (
        <>
          {isClass || phase === 'catch' ? null : <p class="rp-count muted small">{t('roleplay.turn', { n: turn + 1, total: rp.turns.length })}</p>}
          <div class="rp-log">
            {rp.turns.slice(0, past).map((x, n) => (
              <div key={n} class="rp-past">
                {x.them && them(x.them, true)}
                <div class="msg me rp-me">
                  <span class="rp-name">{t('roleplay.you')}</span>
                  <div class="bubble">{line(lineFor(x, band))}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {phase === 'turn' && (
        <div ref={here} class="rp-now" data-testid="rp-turn" data-turn={turn}>
          {cur.them ? them(cur.them, shows.partnerText || read || silent, true) : <p class="muted">{t('roleplay.youStart')}</p>}
          <section class="card rp-you" aria-live="polite">
            <h2 class="card-kicker">🗣️ {t('roleplay.yourTurn')}</h2>
            <div class="rp-goal" data-testid="rp-goal">{goal(cur.goal)}</div>
            {shows.keys && (
              <ul class="rp-keys" aria-label={t('roleplay.keys')} data-testid="rp-keys">
                {cur.keys.map((k) => <li key={k}>{line(k)}</li>)}
              </ul>
            )}
            {(shows.line || shown) && (
              <div class="rp-line" data-testid="rp-line">
                <span class="card-kicker">{shows.line ? t('roleplay.sayThis') : t('roleplay.oneWay')}</span>
                {ways(turn)}
              </div>
            )}
            <button type="button" class="btn primary wide" onClick={said} data-testid="rp-said">
              {shows.line || !shown ? `✓ ${t('roleplay.said')}` : `${t('common.continue')} ▶`}
            </button>
            {now !== 'full' && !shown && (
              <button type="button" class="btn small ghost" onClick={() => setExtra(extra + 1)} data-testid="rp-help">🛟 {t('aid.more')}</button>
            )}
          </section>
          <details class="rp-aid">
            <summary>{AID_ICON[aid]} {t(`aid.${aid}`)}</summary>
            <AidPicker value={aid} onPick={pickAid} hint={false} />
          </details>
        </div>
      )}

      {phase === 'catch' && (
        <div ref={here} class="rp-now">
          {them(rp.end, aidShows(aid).partnerText || read || silent || picked !== null, true)}
          <section class="card" data-testid="rp-catch">
            <h2 class="card-kicker">👂 {t('roleplay.catch')}</h2>
            <p>{line(rp.catch.q)}</p>
            <div class="quiz-options">
              {options.map((o) => {
                const state = picked === null ? '' : o.i === 0 ? ' right' : o.i === picked ? ' wrong' : '';
                return (
                  <button key={o.i} type="button" class={`quiz-option${state}`} disabled={picked !== null} onClick={() => answer(o.i)} data-testid="rp-option" data-right={o.i === 0 ? '1' : undefined}>
                    {picked !== null && o.i === 0 ? '✓ ' : ''}{line(o.text)}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <>
                <p role="status">{picked === 0 ? t('roleplay.catch.right') : t('roleplay.catch.miss')}</p>
                <button type="button" class="btn primary wide" onClick={finish} data-testid="rp-finish">{t('roleplay.finish')} ▶</button>
              </>
            )}
          </section>
        </div>
      )}

      {phase === 'done' && (
        <section class="card" data-testid="rp-done">
          <h2>🎉 {t('roleplay.done', { aid: t(`aid.${result}`) })}</h2>
          {isClass && <TeacherTip text={t('roleplay.tip.done')} />}
          <p>{t('roleplay.howWent')}</p>
          <div class="row" role="group" aria-label={t('roleplay.howWent')}>
            <button type="button" class={`btn${went === 'well' ? ' primary' : ''}`} aria-pressed={went === 'well'} onClick={() => setWent('well')} data-testid="rp-well">😀 {t('roleplay.well')}</button>
            <button type="button" class={`btn${went === 'hard' ? ' primary' : ''}`} aria-pressed={went === 'hard'} onClick={() => setWent('hard')} data-testid="rp-hard">😅 {t('roleplay.hard')}</button>
          </div>
          {went && <NextTry went={went} aid={result} onStart={start} />}
          {/* The next try is the main button once the learner says how it went. */}
          <NextCard next={onward} quiet={went === 'hard' || (went === 'well' && lessAid(result) !== result)} />
          <div class="row">
            <button type="button" class="btn" onClick={() => setPhase('setup')} data-testid="rp-again">🔁 {t('roleplay.again')}</button>
            {nextId && <a class="btn" href={href.rolePlay(packId, nextId)} data-testid="rp-next">{t('roleplay.next')} ▶</a>}
            <a class="btn" href={href.play(packId, episodeId)}>{t('roleplay.toScene')}</a>
            <HomeLink />
          </div>
        </section>
      )}
    </div>
  );
}

/** What to try next: less help after a smooth round, the same or more after a hard one. The learner decides. */
function NextTry({ went, aid, onStart }: { went: 'well' | 'hard'; aid: Aid; onStart: (a: Aid) => void }) {
  const to = went === 'well' ? lessAid(aid) : aid;
  const same = to === aid;
  return (
    <div class="rp-next" role="status">
      <p>{t(went === 'well' ? (same ? 'roleplay.next.top' : 'roleplay.next.less') : 'roleplay.next.same')}</p>
      {!(went === 'well' && same) && (
        <button type="button" class="btn primary wide" onClick={() => onStart(to)} data-testid="rp-try">▶ {AID_ICON[to]} {t(`aid.${to}`)}</button>
      )}
      {went === 'hard' && aid !== 'full' && (
        <button type="button" class="btn wide" onClick={() => onStart(moreAid(aid))} data-testid="rp-try-more">▶ {AID_ICON[moreAid(aid)]} {t(`aid.${moreAid(aid)}`)}</button>
      )}
    </div>
  );
}

function TeacherTip({ text }: { text: string }) {
  return (
    <div class="lesson-teacher" data-testid="rp-tip">
      <span class="card-kicker">🧑‍🏫 {t('lesson.teacher')}</span>
      <p>{text}</p>
    </div>
  );
}
