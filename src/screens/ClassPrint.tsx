// Class lesson booklets on A4 (Sam, 22 Dec 2026: «print out the lesson ala Cikgu Sensai»): #/class/<pack>/<chapter>/<part>/print,
// with /teacher for the teacher copy and -b or -c for another version. The lesson's seven parts become Cikgu Sensai style worksheet
// sections: grammar items with lettered options and writing lines, each episode's opener and script (at each choice, the replies the
// app offers: the learner picks one and says it) and role-play (say it, then write one way), the Focus lesson's steps, the talk card and Part 5 questions. Learner copies have
// name, class and date lines and no answers; the teacher copy shows each reply's level and tone, marks the answers and ends with the
// key. Every learnt language has them, on its own content; Japanese ones print small kana over the kanji unless the teacher turns them
// off. Printed through the browser's own print sheet (A4 portrait; a phone can save a PDF). Nothing is saved.
import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { href } from '../app/hooks';
import { setReadings, spansOf } from '../app/readings';
import { letter, optionOrder, paperExam, paperGrammar, PAPER_EXAM, PAPER_GRAMMAR, parsePrintArg, printArg, printSeed, PRINT_KINDS, PRINT_VERSIONS, seeded, shuffled, boldRuns, unbracket, type PrintKind, type PrintVersion } from '../classlesson/booklet';
import type { PaperLine, PaperOption, PaperPack } from '../classlesson/paper';
import { stageTip } from '../classlesson/tip';
import { CLASS_FIT, CLASS_STAGE_MINUTES, type ClassLesson, type ClassStageId, type ClassStep } from '../classlesson/plan';
import { loadExamBank, loadFocusLesson, loadFocusPack, loadPack, loadPaper, loadReadings, loadRolePlays } from '../content/loader';
import type { ExamBank, ExamQuestion } from '../exam/types';
import { txIn } from '../focus/logic';
import type { GrammarItem, GrammarPack, Lesson as FocusLesson, LessonStep, TalkCard, TalkPack, Text3 } from '../focus/types';
import type { Furigana } from '../content/types';
import { cl, t } from '../i18n';
import { plain, tiles as splitTiles } from '../i18n/text';
import { rubyNodes } from '../nodes/Furigana';
import { currentTarget } from '../store';
import type { RolePlay, RolePlayPack } from '../roleplay/shape';

interface Data {
  grammar: Record<string, GrammarPack>;
  talk: TalkPack | null;
  lessons: Record<string, FocusLesson>;
  exam: ExamBank | null;
  paper: PaperPack | null;
  roleplays: RolePlayPack;
  /** Japanese: small kana outside the scenes. */
  kana: Furigana | null;
}

/** A section's numbering and its key, filled while the section is drawn. */
class Sheet {
  n = 0;
  key: Array<{ n: number; text: string }> = [];
  constructor(readonly answers: boolean, readonly rng: () => number) {}
  next(answer?: string): number {
    this.n += 1;
    if (answer) this.key.push({ n: this.n, text: answer });
    return this.n;
  }
}

function Opts({ sheet, list, right, multi }: { sheet: Sheet; list: ComponentChildren[]; right: number[]; multi?: boolean }) {
  return (
    <ol class={`cp-opts${multi ? ' cp-opts-col' : ''}`}>
      {list.map((o, i) => (
        <li class={`cp-opt${sheet.answers && right.includes(i) ? ' cp-right' : ''}`}>
          <span class="cp-letter">{letter(i)}</span>
          <span>{o}</span>
        </li>
      ))}
    </ol>
  );
}

const WriteOn = ({ sheet, answer, lines = 1 }: { sheet: Sheet; answer: string; lines?: number }) =>
  sheet.answers ? (
    <p class="cp-ans">→ {answer}</p>
  ) : (
    <div class="cp-lines" aria-hidden="true">
      {Array.from({ length: lines }, () => <span class="cp-line" />)}
    </div>
  );

const Item = ({ n, children }: { n: number; children: ComponentChildren }) => (
  <li class="cp-item">
    <span class="cp-num">{n}.</span>
    <div class="cp-body">{children}</div>
  </li>
);

const Instr = ({ k }: { k: string }) => <p class="cp-instr">{t(k)}</p>;

/** A read-aloud line with its focus words in bold; Japanese has no spaces to split on, and keeps the kana of the whole line. */
function sayRuns(text: string, focus: string[]): Array<{ nodes: ComponentChildren; bold: boolean }> {
  const ja = currentTarget() === 'ja';
  const esc = focus.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const spans = spansOf(text);
  let at = 0;
  return text.split(new RegExp(ja ? `(${esc})` : `\\b(${esc})\\b`, 'i')).map((p, i) => {
    const start = at;
    at += p.length;
    return { nodes: ja ? rubyNodes(p, spans, start) : p, bold: i % 2 === 1 };
  });
}

// ---------------------------------------------------------------- grammar items

function grammarItem(sheet: Sheet, it: GrammarItem, ui: string) {
  switch (it.type) {
    case 'choose': {
      const { order, answer } = optionOrder(it.options.length, sheet.rng);
      const n = sheet.next(`${letter(answer)} · ${it.options[0].text}`);
      return (
        <Item n={n}>
          <p class="cp-small">{it.context}</p>
          <p class="cp-q">{it.prompt}</p>
          <Opts sheet={sheet} list={order.map((i) => it.options[i].text || t('classprint.noWord'))} right={[answer]} />
          {sheet.answers && <p class="cp-small">{txIn(it.rule, ui)}</p>}
        </Item>
      );
    }
    case 'fix': {
      const u = unbracket(it.sentence);
      const fixed = plain(it.corrected);
      const n = sheet.next(fixed);
      return (
        <Item n={n}>
          <p class="cp-small">{it.context} · {t('classprint.fix')}</p>
          <p class="cp-q">{plain(u.text)}</p>
          {sheet.answers && <p class="cp-small">✗ {u.wrong}</p>}
          <WriteOn sheet={sheet} answer={fixed} />
        </Item>
      );
    }
    case 'build': {
      const words = splitTiles(it.target.replace(/[.?!]$/, ''));
      const tiles = shuffled([...words, ...(it.distractors ?? [])], sheet.rng);
      const n = sheet.next(plain(it.target));
      return (
        <Item n={n}>
          <p class="cp-small">{it.context} · {t('classprint.build')}</p>
          <p class="cp-tiles">{tiles.map((w) => <span class="cp-tile">{w}</span>)}</p>
          <WriteOn sheet={sheet} answer={plain(it.target)} />
        </Item>
      );
    }
    case 'listen': {
      // The teacher reads one word aloud (the teacher copy says which); the class circles it.
      const { order } = optionOrder(it.options.length, sheet.rng);
      const say = Math.floor(sheet.rng() * it.options.length);
      const n = sheet.next(`${letter(say)} · ${it.options[order[say]].text}`);
      return (
        <Item n={n}>
          <p class="cp-small">{t('classprint.listen')}{it.frame ? ` · ${it.frame}` : ''}</p>
          <Opts sheet={sheet} list={order.map((i) => it.options[i].text)} right={[say]} />
          {sheet.answers && <p class="cp-small">{t('classprint.sayThis', { w: it.options[order[say]].text })}</p>}
        </Item>
      );
    }
    case 'say': {
      const n = sheet.next();
      return (
        <Item n={n}>
          <p class="cp-small">{t('classprint.say')}</p>
          <p class="cp-q">{sayRuns(it.text, it.focus).map((r) => (r.bold ? <b>{r.nodes}</b> : r.nodes))}</p>
          {sheet.answers && <p class="cp-small">{txIn(it.rule, ui)}</p>}
        </Item>
      );
    }
  }
}

function GrammarRound({ sheet, pack, ui }: { sheet: Sheet; pack: GrammarPack; ui: string }) {
  const items = paperGrammar(pack, PAPER_GRAMMAR, sheet.rng);
  return (
    <>
      <h3 class="cp-block">{pack.icon} {txIn(pack.title, ui)}</h3>
      <ol class="cp-items">{items.map((it) => grammarItem(sheet, it, ui))}</ol>
    </>
  );
}

// ---------------------------------------------------------------- episodes

function replyNote(o: PaperOption): string {
  const bits: string[] = [];
  if (o.lvl) bits.push(t('classprint.level', { n: o.lvl }));
  if (o.tone) bits.push(cl(`tone.${o.tone}`));
  if (o.tone === 'blunt') bits.push(`✗ ${t('classprint.blunt')}`);
  if (o.loops) bits.push(`↺ ${t('classprint.loops')}`);
  return bits.join(' · ');
}

function scriptLine(sheet: Sheet, l: PaperLine, who: (k: string) => string) {
  if (l.t === 'narr') return <li class="cp-narr">{l.text}</li>;
  if (l.t === 'say')
    return (
      <li class="cp-say">
        <b>{who(l.who)}:</b> {l.text}
      </li>
    );
  const order = shuffled(l.options.map((_, i) => i), sheet.rng);
  const opts = order.map((i) => l.options[i]);
  if (l.t === 'recall') {
    const right = opts.findIndex((o) => o.correct);
    const n = sheet.next(`${letter(right)} · ${opts[right]?.text ?? ''}`);
    return (
      <li class="cp-turn">
        <span class="cp-num">{n}.</span> <span class="cp-small">{t('classprint.recall')}</span>
        <Opts sheet={sheet} list={opts.map((o) => o.text)} right={[right]} />
      </li>
    );
  }
  // Replies: every one the app offers at this point; the learner picks one and says it.
  const good = opts.map((o, i) => (o.tone === 'blunt' || o.loops ? -1 : i)).filter((i) => i >= 0);
  const best = good.reduce((b, i) => ((opts[i].lvl ?? 0) > (opts[b]?.lvl ?? -1) ? i : b), good[0] ?? -1);
  const n = sheet.next(good.length ? `${good.map(letter).join(', ')}${best >= 0 && opts.length > 1 ? ` (${t('classprint.richest', { l: letter(best) })})` : ''}` : undefined);
  return (
    <li class="cp-turn">
      <span class="cp-num">{n}.</span> <span class="cp-small">{t('classprint.yourTurn')}</span>
      <ol class="cp-opts cp-opts-col">
        {opts.map((o, i) => (
          <li class={`cp-opt${sheet.answers && good.includes(i) ? ' cp-right' : ''}`}>
            <span class="cp-letter">{letter(i)}</span>
            <span>
              {o.text}
              {sheet.answers && replyNote(o) && <span class="cp-tag"> {replyNote(o)}</span>}
            </span>
          </li>
        ))}
      </ol>
    </li>
  );
}

function Episode({ sheet, data, packId, episodeId }: { sheet: Sheet; data: Data; packId: string; episodeId: string }) {
  const ep = data.paper?.episodes[episodeId];
  const who = (k: string) => data.paper?.characters[k] ?? (k === 'You' ? t('you') : k);
  if (!ep) return <p class="cp-small">{t('classprint.missing')}</p>;
  const op = ep.opener;
  let opener = null;
  if (op) {
    const { order, answer } = optionOrder(op.check.options.length, sheet.rng);
    const n = sheet.next(`${letter(answer)} · ${op.check.options[0]}`);
    opener = (
      <div class="cp-opener">
        <p class="cp-small">{t('classprint.opener')}</p>
        <div class="cp-doc-box">
          {op.from && <p class="cp-small">{op.from}</p>}
          {op.title && <p><b>{op.title}</b></p>}
          {op.text.split('\n').map((x) => <p>{x}</p>)}
        </div>
        <ol class="cp-items">
          <Item n={n}>
            <p class="cp-q">{op.check.q}</p>
            <Opts sheet={sheet} list={order.map((i) => op.check.options[i])} right={[answer]} />
          </Item>
        </ol>
      </div>
    );
  }
  return (
    <div class="cp-episode">
      <h3 class="cp-block">▶ {cl(`episode.${episodeId}.title`, packId)}</h3>
      {opener}
      <Instr k="classprint.do.script" />
      {ep.scenes.map((s) => (
        <ol class="cp-script">{s.lines.map((l) => scriptLine(sheet, l, who))}</ol>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- role-plays

/** The role-play after an episode: a partner reads the other person, the learner says and then writes their part. */
function RolePlayBlock({ sheet, rp, who, title, ui }: { sheet: Sheet; rp: RolePlay; who: string; title: string; ui: string }) {
  const turns = rp.turns.map((x) => ({ ...x, n: sheet.next(`${x.easy} / ${x.full}`) }));
  const { order, answer } = optionOrder(rp.catch.options.length, sheet.rng);
  const n = sheet.next(`${letter(answer)} · ${rp.catch.options[0]}`);
  return (
    <div class="cp-roleplay">
      <h3 class="cp-block">🎭 {t('roleplay.title')}: {title}</h3>
      <div class="cp-doc-box"><p>{txIn(rp.setup, ui)}</p></div>
      <Instr k="classprint.do.roleplay" />
      <ol class="cp-script">
        {turns.map((x) => (
          <>
            {x.them && <li class="cp-say"><b>{who}:</b> {x.them}</li>}
            <li class="cp-turn">
              <span class="cp-num">{x.n}.</span> {txIn(x.goal, ui)} <span class="cp-small">({x.keys.join(', ')})</span>
              <WriteOn sheet={sheet} answer={x.easy} />
              {sheet.answers && <p class="cp-small">{x.full}</p>}
            </li>
          </>
        ))}
        {sheet.answers && <li class="cp-say"><b>{who}:</b> {rp.end}</li>}
      </ol>
      <ol class="cp-items">
        <Item n={n}>
          <p class="cp-small">{t('classprint.catch')}</p>
          <p class="cp-q">{rp.catch.q}</p>
          <Opts sheet={sheet} list={order.map((i) => rp.catch.options[i])} right={[answer]} />
        </Item>
      </ol>
    </div>
  );
}

// ---------------------------------------------------------------- the Focus lesson

function lessonStep(sheet: Sheet, st: LessonStep, ui: string) {
  if (st.kind === 'model')
    return (
      <div class="cp-model">
        <h4>{txIn(st.title, ui)}</h4>
        {st.lines && (
          <ol class="cp-script">
            {st.lines.map((l) => (
              <li class="cp-say">
                <b>{l.speaker}:</b> {boldRuns(l.text).map((r) => (r.bold ? <b>{r.text}</b> : r.text))}
              </li>
            ))}
          </ol>
        )}
        {st.points.length > 0 && <ul class="cp-points">{st.points.map((p) => <li>{txIn(p, ui)}</li>)}</ul>}
      </div>
    );
  if (st.kind === 'talk') return <TalkBlock sheet={sheet} task={st.task} questions={st.questions} phrases={st.phrases} model={st.models[3] ?? st.models[2]} ui={ui} />;
  const order = shuffled(st.options.map((_, i) => i), sheet.rng);
  const opts = order.map((i) => st.options[i]);
  const right = opts.map((o, i) => ((st.kind === 'spot' || st.kind === 'slip' ? o.verdict !== 'correct' : o.verdict === 'correct') ? i : -1)).filter((i) => i >= 0);
  const fixes = opts.filter((o) => o.verdict !== 'correct' && o.fix).map((o) => o.fix!);
  const n = sheet.next(`${right.map(letter).join(', ')}${fixes.length ? ` → ${fixes.join(' / ')}` : ''}`);
  return (
    <ol class="cp-items" start={n}>
      <Item n={n}>
        <p class="cp-small">
          {st.context ? `${st.context} · ` : ''}
          {t(`classprint.format.${st.kind}`)}
        </p>
        {st.prompt && <p class="cp-q">{st.prompt}</p>}
        <Opts sheet={sheet} multi list={opts.map((o) => o.text)} right={right} />
        {sheet.answers &&
          opts
            .filter((o) => o.verdict !== 'correct' && (o.note || o.fix))
            .map((o) => (
              <p class="cp-small">
                ✗ {o.text}: {txIn(o.note, ui)}
                {o.fix ? ` → ${o.fix}` : ''}
              </p>
            ))}
        {(st.kind === 'spot' || st.kind === 'slip') && !sheet.answers && <WriteOn sheet={sheet} answer="" />}
      </Item>
    </ol>
  );
}

function FocusLessonBlock({ sheet, lesson, ui }: { sheet: Sheet; lesson: FocusLesson; ui: string }) {
  return (
    <>
      <h3 class="cp-block">{lesson.icon} {txIn(lesson.title, ui)}</h3>
      <p class="cp-small">🎯 {txIn(lesson.goal, ui)}</p>
      {lesson.stages.map((s) => (
        <div class="cp-stage">
          <h4>{txIn(s.intro, ui)}</h4>
          {sheet.answers && s.teacher && <p class="cp-small">🧑‍🏫 {txIn(s.teacher, ui)}</p>}
          {s.steps.map((st) => lessonStep(sheet, st, ui))}
        </div>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- talk card and exam

function TalkBlock({ sheet, task, questions, phrases, model, ui, framework }: { sheet: Sheet; task: Text3; questions: string[]; phrases: string[]; model?: string; ui: string; framework?: string }) {
  return (
    <div class="cp-talk">
      <h4>🗣️ {txIn(task, ui)}</h4>
      {framework && <p class="cp-small">{cl(`framework.${framework}.name`)}: {cl(`framework.${framework}.summary`)}</p>}
      <ol class="cp-qs">{questions.map((q) => <li>{q}</li>)}</ol>
      <p class="cp-small">{t('classprint.phrases')}</p>
      <ul class="cp-phrases">{phrases.map((p) => <li>{p}</li>)}</ul>
      {sheet.answers && model ? <p class="cp-model-answer"><b>{t('classprint.model')}</b> {model}</p> : <WriteOn sheet={sheet} answer="" lines={3} />}
    </div>
  );
}

function ExamBlock({ sheet, qs }: { sheet: Sheet; qs: ExamQuestion[] }) {
  return (
    <ol class="cp-items">
      {qs.map((q) => {
        const { order, answer } = optionOrder(q.options.length, sheet.rng, q.answer);
        const n = sheet.next(`${letter(answer)} · ${q.options[q.answer]}`);
        return (
          <Item n={n}>
            <p class="cp-q">{q.prompt}</p>
            <Opts sheet={sheet} list={order.map((i) => q.options[i])} right={[answer]} />
          </Item>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------- the booklet

function stepBlock(sheet: Sheet, step: ClassStep, data: Data, ui: string) {
  switch (step.kind) {
    case 'grammar': {
      const p = data.grammar[step.pack];
      return p ? <GrammarRound sheet={sheet} pack={p} ui={ui} /> : null;
    }
    case 'episode':
      return <Episode sheet={sheet} data={data} packId={step.packId} episodeId={step.episodeId} />;
    case 'roleplay': {
      const rp = data.roleplays[step.episodeId];
      return rp ? <RolePlayBlock sheet={sheet} rp={rp} who={data.paper?.characters[rp.who] ?? rp.who} title={cl(`episode.${step.episodeId}.title`, step.packId)} ui={ui} /> : null;
    }
    case 'lesson': {
      const l = data.lessons[step.id];
      return l ? <FocusLessonBlock sheet={sheet} lesson={l} ui={ui} /> : null;
    }
    case 'talk': {
      const c: TalkCard | undefined = data.talk?.cards.find((x) => x.id === step.id);
      return c ? <TalkBlock sheet={sheet} task={c.topic} questions={c.questions} phrases={c.phrases} model={c.models[3] ?? c.models[2]} ui={ui} framework={c.framework} /> : null;
    }
    case 'exam':
      return data.exam ? <ExamBlock sheet={sheet} qs={paperExam(data.exam, PAPER_EXAM, sheet.rng)} /> : null;
  }
}

export function ClassPrint({ lesson, arg, uiLang }: { lesson: ClassLesson; arg?: string; uiLang: string }) {
  const at = parsePrintArg(arg);
  const target = currentTarget();
  // Small kana on Japanese paper: on for everyone's copy (the class may read less than the teacher), off with one tap.
  const [kana, setKana] = useState(true);
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => {
    const grammarIds = [...new Set(lesson.stages.flatMap((s) => s.steps).flatMap((s) => (s.kind === 'grammar' ? [s.pack] : [])))];
    const lessonIds = [...new Set(lesson.stages.flatMap((s) => s.steps).flatMap((s) => (s.kind === 'lesson' ? [s.id] : [])))];
    const soft = <T,>(p: Promise<T>) => p.catch(() => null);
    void Promise.all([
      Promise.all(grammarIds.map((id) => soft(loadFocusPack<GrammarPack>(id)))),
      soft(loadFocusPack<TalkPack>(CLASS_FIT[target].talkPack)),
      Promise.all(lessonIds.map((id) => soft(loadFocusLesson(id)))),
      soft(loadExamBank()),
      soft(loadPaper(lesson.packId)),
      loadRolePlays(lesson.packId),
      target === 'ja' ? loadReadings() : null,
      // The scenes' own readings come with their pack (the loader keeps them for the whole app).
      target === 'ja' ? soft(loadPack(lesson.packId)) : null,
    ]).then(([g, talk, ls, exam, paper, roleplays, readings]) =>
      setData({
        grammar: Object.fromEntries(g.flatMap((p): Array<[string, GrammarPack]> => (p ? [[p.id, p]] : []))),
        talk,
        lessons: Object.fromEntries(ls.flatMap((l): Array<[string, FocusLesson]> => (l ? [[l.id, l]] : []))),
        exam,
        paper,
        roleplays,
        kana: readings,
      }),
    );
  }, [lesson.id, target]);
  // App sets the readings by the learner's level before it draws a screen; the paper has its own switch.
  if (target === 'ja') setReadings(kana ? (data?.kana ?? null) : null);
  if (!at) {
    history.replaceState(null, '', href.classPrint(lesson.id));
    return null;
  }
  const { kind, version } = at;
  const go = (k: PrintKind, v: PrintVersion) => (location.hash = href.classPrint(lesson.id, printArg(k, v)));
  const title = `${cl(`chapter.${lesson.chapterId}.title`, lesson.packId)}${lesson.parts > 1 ? ` · ${t('classlesson.partOf', { n: lesson.part, total: lesson.parts })}` : ''}`;
  let body: ComponentChildren = <p class="muted">{t('common.loading')}</p>;
  let key: ComponentChildren = null;
  if (data) {
    const rng = seeded(printSeed(lesson.id, version));
    const keys: Array<{ title: string; lines: Array<{ n: number; text: string }> }> = [];
    body = lesson.stages.map((s, i) => {
      const sheet = new Sheet(kind === 'teacher', rng);
      const head = `${i + 1} · ${t(`classlesson.stage.${s.id}`)} · ${t('lesson.minutes', { n: CLASS_STAGE_MINUTES[s.id as ClassStageId] })}`;
      const blocks = s.steps.map((st) => stepBlock(sheet, st, data, uiLang));
      if (sheet.key.length) keys.push({ title: head, lines: sheet.key });
      return (
        <section class="cp-section" data-stage={s.id}>
          <h2 class="cp-sec-title">{head}</h2>
          {kind === 'teacher' && <p class="cp-small">🧑‍🏫 {stageTip(s.id)}</p>}
          {blocks}
        </section>
      );
    });
    if (kind === 'teacher')
      key = (
        <section class="cp-key" data-testid="classprint-key">
          <h2 class="cp-sec-title">🔑 {t('classprint.key', { v: version })}</h2>
          {keys.map((k) => (
            <div>
              <h3 class="cp-block">{k.title}</h3>
              <ol class="cp-key-list">{k.lines.map((l) => <li value={l.n}>{l.text}</li>)}</ol>
            </div>
          ))}
        </section>
      );
  }
  return (
    <div class="screen class-print" data-testid="class-print">
      <div class="cp-controls no-print">
        <header class="screen-head">
          <a class="icon-btn" href={href.classLesson(lesson.id)} aria-label={t('common.back')}>←</a>
          <h1>🖨 {title}</h1>
        </header>
        <div class="cp-seg" role="radiogroup" aria-label={t('classprint.what')}>
          {PRINT_KINDS.map((k) => (
            <button type="button" role="radio" aria-checked={k === kind} class={`btn${k === kind ? ' primary' : ''}`} data-kind={k} onClick={() => go(k, version)}>
              {t(`classprint.kind.${k}`)}
            </button>
          ))}
        </div>
        <div class="cp-seg" role="radiogroup" aria-label={t('classprint.version')}>
          {PRINT_VERSIONS.map((v) => (
            <button type="button" role="radio" aria-checked={v === version} class={`btn${v === version ? ' primary' : ''}`} data-version={v} onClick={() => go(kind, v)}>
              {t('classprint.versionN', { v })}
            </button>
          ))}
        </div>
        {target === 'ja' && (
          <button type="button" class={`btn${kana ? ' primary' : ''}`} aria-pressed={kana} onClick={() => setKana(!kana)} data-testid="classprint-kana">
            {t(kana ? 'classprint.kana.on' : 'classprint.kana.off')}
          </button>
        )}
        <p class="muted small">{t(`classprint.hint.${kind}`)}</p>
        <button type="button" class="btn primary" onClick={() => window.print()} data-testid="classprint-print">🖨 {t('classprint.print')}</button>
      </div>
      <article class="cp-paper" data-kind={kind} data-version={version} lang={target}>
        <header class="cp-head">
          <p class="cp-brand">Hanashishou 話匠 · {t(`classprint.kind.${kind}`)} · {t('classprint.versionN', { v: version })}</p>
          <h1 class="cp-title">{title}</h1>
          <p class="cp-sub">{lesson.episodes.map((e) => cl(`episode.${e}.title`, lesson.packId)).join(' · ')} · {t('classlesson.minutes', { n: lesson.minutes })}</p>
          {kind === 'student' && (
            <div class="cp-name">
              {['classprint.name', 'classprint.class', 'classprint.date'].map((k) => (
                <span class="cp-field">
                  {t(k)}
                  <span class="cp-fill" />
                </span>
              ))}
            </div>
          )}
        </header>
        {body}
        {key}
        <footer class="cp-foot muted small">{t('classprint.foot')}</footer>
      </article>
    </div>
  );
}
