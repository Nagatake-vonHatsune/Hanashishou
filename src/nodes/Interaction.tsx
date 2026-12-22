// The bottom action bar: Continue, choices, speak-aloud prompts, minigames and scene end. Thumb-reachable.

import { useContext, useEffect, useState } from 'preact/hooks';
import { sayAll, stopAll } from '../app/say';
import { bi, t, cl } from '../i18n';
import { minigames } from '../minigames/registry';
import { getProfile, type Settings } from '../store';
import { PlayContext, type PlayContextValue } from './context';
import type { Interaction as I, Item, Player } from '../app/player';
import type { ReplyOption } from '../replies/traps';
import type { SpeakRating } from '../level';
import { assistShows } from '../app/options';
import { Spoiler } from './Spoiler';
import { BilingualText } from './BilingualText';
import { Furi } from './Furigana';
import { Guide, type GuideKind } from './Guide';
import { ReplyPractice } from '../replies/ReplyPractice';
import { TrapTried } from '../replies/NotThese';
import { replyQuestions } from '../replies/practice';

export function InteractionBar(props: { interaction: I; player: Player; onFinish: () => void }) {
  const { interaction, player } = props;
  const ctx = useContext(PlayContext);
  const kind = guideKind(interaction, ctx.pack.minigames);
  return (
    <>
      {(interaction.kind === 'choices' || interaction.kind === 'speak') && <Asking player={player} />}
      <Guide key={`${kind}-${player.items.length}`} kind={kind} who={whoWaits(player, ctx)} situation={situationFor(kind, player, ctx)} said={kind === 'start' && player.openerPending} />
      <Steps {...props} />
    </>
  );
}

/** The other person's lines since the student last spoke: the turn being answered. */
export function awaitingLines(player: Player) {
  if (player.interaction.kind !== 'choices' && player.interaction.kind !== 'speak') return [];
  const lastYou = player.items.map((i) => i.kind).lastIndexOf('you');
  return player.items.slice(lastYou + 1).flatMap((i) => (i.kind === 'line' ? [i] : []));
}

/** What to read now, outlined in the conversation: the turn being answered or, while Continue waits, the newest line. */
export function readNow(player: Player, guidance: Settings['guidance'] = 'full'): Item[] {
  const last = player.items[player.items.length - 1];
  if (player.interaction.kind === 'continue' && !player.interaction.start && guidance !== 'minimal' && (last?.kind === 'line' || last?.kind === 'narration')) return [last];
  return awaitingLines(player);
}

/** The name of the person whose line is being answered (none when the student speaks first). */
function whoWaits(player: Player, ctx: PlayContextValue): string | undefined {
  const last = awaitingLines(player).pop();
  return last && (ctx.characters[last.speaker]?.name ?? last.speaker);
}

/**
 * Landscape only (hidden by CSS in portrait, where the line sits right above the replies): who you are answering,
 * as the heading of the reply panel. Their lines are outlined in the conversation on the left.
 */
function Asking({ player }: { player: Player }) {
  const ctx = useContext(PlayContext);
  const last = awaitingLines(player).pop();
  if (!last) return null;
  const ch = ctx.characters[last.speaker];
  return (
    <div class="asking" data-testid="asking">
      <span class="avatar" aria-hidden="true">{ch?.avatar ?? last.speaker.slice(0, 1)}</span>
      <span class="asking-who">{ch?.name ?? last.speaker}</span>
      <span class="asking-arrow" aria-hidden="true">💬</span>
    </div>
  );
}

function guideKind(i: I, games: PlayContextValue['pack']['minigames']): GuideKind {
  switch (i.kind) {
    case 'continue':
      return i.start ? 'start' : 'continue';
    case 'choices':
      return i.mode === 'predict' ? 'predict' : i.mode === 'recall' ? 'recall' : 'choose';
    case 'speak':
      return 'speak';
    case 'game': {
      const type = games[i.gameId]?.type;
      return type === 'phrase_fit' ? 'game.phrase_fit' : type === 'vocab_quiz' ? 'game.vocab_quiz' : 'game.sentence_builder';
    }
    case 'scene-end':
      return 'end';
  }
}

/** The situation line: the scene, and who is waiting for an answer. */
function situationFor(kind: GuideKind, player: Player, ctx: PlayContextValue): string | undefined {
  const scene = cl(`scene.${player.scene.id}.title`, ctx.packId);
  const last = [...player.items].reverse().find((i) => i.kind === 'line');
  const who = last?.kind === 'line' ? (ctx.characters[last.speaker]?.name ?? last.speaker) : undefined;
  if (kind === 'start') return t('guide.sit.start', { scene });
  if (kind === 'predict') return t('guide.sit.predict', { scene });
  if ((kind === 'choose' || kind === 'speak') && who) return t('guide.sit.who', { scene, who });
  if (kind === 'recall') return who ? t('guide.sit.recall', { scene, who }) : t('guide.sit.scene', { scene });
  return undefined;
}

function Steps({ interaction, player, onFinish }: { interaction: I; player: Player; onFinish: () => void }) {
  const ctx = useContext(PlayContext);
  const help = assistShows(ctx.assist);
  switch (interaction.kind) {
    case 'continue':
      if (interaction.start && player.openerPending) {
        // The opener's question waits above; starting now skips it.
        return (
          <div class="opener-wait">
            <p class="small muted" data-testid="opener-wait">{t('opener.answerFirst')}</p>
            <button type="button" class="btn wide" onClick={() => player.advance()} data-testid="continue">
              ▶ {t('opener.skip')}
            </button>
          </div>
        );
      }
      return (
        <button type="button" class="btn primary wide" onClick={() => player.advance()} data-testid="continue">
          {interaction.start ? `▶ ${t('play.start')}` : `${t('common.continue')} ▶`}
        </button>
      );
    case 'choices': {
      const band = getProfile().level.band;
      const replies: ReplyOption[] = interaction.replies ?? interaction.choices.map((choice) => ({ kind: 'choice', choice }));
      return (
        <div class="choices">
          {replies.map((r) => {
            if (r.kind === 'trap') {
              if (interaction.tried) return <TrapTried key="trap" trap={r.trap} />;
              return (
                <button key="trap" type="button" class="choice" onClick={() => player.tryTrap()} data-testid="choice" data-trap>
                  <span class="choice-text"><Furi text={r.trap.text} /></span>
                  {help.toneBeforeChoice && (
                    <span class="choice-meta">
                      <span class={`tone tone-${r.trap.tone}`}>{cl(`tone.${r.trap.tone}`)}</span>
                    </span>
                  )}
                </button>
              );
            }
            const c = r.choice;
            const tone = c.tags.get('tone');
            const lvl = c.tags.num('lvl');
            return (
              <button key={c.index} type="button" class="choice" onClick={() => player.choose(c)} data-testid="choice">
                <span class="choice-text"><Furi text={c.text} /></span>
                {((tone && help.toneBeforeChoice) || (interaction.stretch && lvl && lvl > band)) && (
                  <span class="choice-meta">
                    {tone && help.toneBeforeChoice && <span class={`tone tone-${tone}`}>{cl(`tone.${tone}`)}</span>}
                    {interaction.stretch && lvl && lvl > band && <span class="stretch-tag">⚡ {t('stretch.label')}</span>}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      );
    }
    case 'speak':
      return <SpeakAloud text={interaction.text} onRate={(r) => player.rateSpeech(r)} />;
    case 'game': {
      const data = ctx.pack.minigames[interaction.gameId];
      const mod = data && minigames[data.type];
      if (!mod) {
        return (
          <button type="button" class="btn wide" onClick={() => player.finishGame({ score: 1, mistakes: [] })}>
            {t('game.missing')} · {t('common.continue')}
          </button>
        );
      }
      const Game = mod.component;
      const raw = bi(interaction.hintKey, ctx.supportLang, ctx.packId);
      const hasHint = raw.en !== interaction.hintKey && help.hint !== 'hide';
      return (
        <>
          {hasHint && help.hint === 'spoiler' && (
            <Spoiler block label={t('spoiler.hint')}>
              <BilingualText value={raw} class="game-hint" />
            </Spoiler>
          )}
          <Game key={interaction.gameId} data={data} hint={hasHint && help.hint === 'show' ? raw : undefined} say={ctx.say} pack={ctx.pack} supportLang={ctx.supportLang} onDone={(r) => player.finishGame(r)} />
        </>
      );
    }
    case 'scene-end':
      return (
        <div class="scene-end">
          <ListenScene player={player} />
          {player.weak.some((w) => w.better) && <WeakAgain key={player.scene.id} player={player} />}
          {interaction.last ? (
            <button type="button" class="btn primary wide" onClick={() => { stopAll(); onFinish(); }} data-testid="finish">
              🦁 {t('play.seeResults')}
            </button>
          ) : (
            <button type="button" class="btn primary wide" onClick={() => { stopAll(); player.nextScene(); }} data-testid="next-scene">
              {t('play.nextScene')} ▶
            </button>
          )}
        </div>
      );
  }
}

/** Speak-aloud prompt (SPEC 5): say the line, then self-rate. The game does not listen. */
function SpeakAloud({ text, onRate }: { text: string; onRate: (r: SpeakRating) => void }) {
  const { say, canSpeak } = useContext(PlayContext);
  return (
    <div class="speak">
      <div class="speak-text">
        <Furi text={text} />
        {canSpeak && (
          <span class="speech-controls">
            <button type="button" class="icon-btn" aria-label={t('speak.hear')} title={t('speak.hear')} onClick={() => say(text)}>🔊</button>
            <button type="button" class="icon-btn" aria-label={t('speech.slow')} title={t('speech.slow')} onClick={() => say(text, true)}>🐢</button>
          </span>
        )}
      </div>
      <div class="row rate" role="group" aria-label={t('speak.howDidItGo')}>
        <button type="button" class="btn" onClick={() => onRate('smooth')} data-testid="rate">😀 {t('speak.smooth')}</button>
        <button type="button" class="btn" onClick={() => onRate('hesitated')}>😅 {t('speak.hesitated')}</button>
        <button type="button" class="btn" onClick={() => onRate('skipped')}>⏭ {t('speak.skipped')}</button>
      </div>
    </div>
  );
}

/** Listen mode: after a scene, hear the whole conversation again, line by line (started from a tap). */
function ListenScene({ player }: { player: Player }) {
  const { canSpeak } = useContext(PlayContext);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => () => stopAll(), []);
  if (!canSpeak) return null;
  const lines = player.items.flatMap((i) => (i.kind === 'line' || (i.kind === 'you' && !i.guess) ? [i.text] : []));
  if (lines.length < 2) return null;
  if (at !== null) {
    return (
      <button type="button" class="btn ghost wide" data-testid="listen-stop" onClick={() => { stopAll(); setAt(null); }}>
        ⏹ {t('listen.stop', { n: at + 1, total: lines.length })}
      </button>
    );
  }
  return (
    <button type="button" class="btn ghost wide" data-testid="listen-scene" onClick={() => {
      if (sayAll(lines, (i) => setAt(i), () => setAt(null))) setAt(0);
    }}>
      🎧 {t('listen.scene')}
    </button>
  );
}

/** Once more at the end of the scene: practise every reply that did not work. */
function WeakAgain({ player }: { player: Player }) {
  const [open, setOpen] = useState<boolean | 'done'>(false);
  if (open === 'done') return null;
  if (open) return <ReplyPractice weak={player.weak} onDone={() => setOpen('done')} />;
  const { pack } = useContext(PlayContext);
  const n = replyQuestions(player.weak, pack.ladders, getProfile().level.band, (id) => id ?? '').length;
  return (
    <button type="button" class="btn ghost wide" data-testid="weak-again" onClick={() => setOpen(true)}>
      🔁 {t('reply.practiseAll', { n })}
    </button>
  );
}
