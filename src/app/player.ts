// Scene player: drives one episode, scene by scene. Converts ink lines and choices into chat items and the
// interaction shown in the bottom bar, records level signals, and keeps the save slot up to date.
// UI-agnostic: the Play screen renders `items` and `interaction` and calls the methods below from tap handlers,
// so speech always starts from a tap (iOS).

import { StoryRunner, type InkChoice, type InkLine } from '../engine/runner';
import { TagSet, parseGame, parseNote, type NoteTag } from '../engine/tags';
import { choiceValue, SPEAK_VALUES, type Signal, type SpeakRating } from '../level';
import { applySignal } from './signals';
import { checkRecall, words, type Note, type RecallCheck } from '../notepad';
import { classAnswer, classCover } from '../classlog';
import { plain } from '../i18n/text';
import { evaluate, type EvalResult, type SessionRecord } from '../evaluator';
import { canSpeakAloud, currentTarget, getProfile, sceneKey, update } from '../store';
import { addToDeck } from '../vocab/deck';
import { hasContent } from '../i18n';
import type { Band, BuyTimePhrase, ContentIndex, EpisodeMeta, Opener, PackData, Trap } from '../content/types';
import { ladderOf, mixReplies, notThese, pickTrap, type NotThis, type ReplyOption } from '../replies/traps';
import { pickBuyTime, shouldOffer } from './buytime';
import type { MinigameResult } from '../minigames/types';
import type { FeedbackLine } from '../feedback';
import { missGame, missRecall, rightOnConcept, rightRecall } from '../mistakes';
import { sceneGameConcept } from '../concepts';

export type Item =
  | { id: string; kind: 'line'; speaker: string; text: string; explain?: string; notes: NoteTag[]; loop: boolean; recall?: RecallCheck }
  | { id: string; kind: 'narration'; text: string; explain?: string }
  | { id: string; kind: 'you'; text: string; tone?: string; lvl?: Band; ladder?: string; stretch?: boolean; guess?: boolean; rating?: SpeakRating; late?: boolean }
  | { id: string; kind: 'nudge'; speaker?: string }
  | { id: string; kind: 'ladder'; key: string; lvl: Band; not?: NotThis[] }
  | { id: string; kind: 'not-these'; not: NotThis[]; speaker?: string }
  | { id: string; kind: 'recall-result'; correct: boolean; label: string; explain?: string }
  | { id: string; kind: 'game-result'; score: number; mistakes: number }
  | { id: string; kind: 'pattern'; pattern?: string; framework?: string; prediction?: Prediction }
  | { id: string; kind: 'level-up'; band: Band }
  | { id: string; kind: 'recap'; scenes: string[]; notes: NoteTag[] }
  | { id: string; kind: 'goal'; pattern?: string; framework?: string }
  | { id: string; kind: 'opener'; opener: Opener }
  | { id: string; kind: 'buy-time'; good: boolean; why?: Record<string, string>; speaker?: string }
  | { id: string; kind: 'weak-reply'; reply: WeakReply };

/** A reply that did not do the job: wrong, blunt, or a dead end in a loop that made the other person ask again. */
export interface WeakReply {
  reason: 'loop' | 'blunt' | 'trap';
  why?: Record<string, string>; // a wrong reply's own reason, by support language
  text: string; // what the student chose
  better?: string; // a reply from the same moment that works, near the student's level
  betterLvl?: Band;
  others: string[]; // other weak options from the same moment
  ladder?: string; // the ladder for this moment, when there is one
  who?: string; // who the student was answering (speaker id)
}

const works = (c: InkChoice) => c.tags.has('ladder') && c.tags.get('tone') !== 'blunt';

/** The working reply closest to the student's band. */
function nearestWorking(all: InkChoice[], band: Band): InkChoice | undefined {
  const dist = (c: InkChoice) => Math.abs((c.tags.num('lvl') ?? band) - band);
  return all.filter(works).sort((a, b) => dist(a) - dist(b))[0];
}

/** A wrong reply the student picked, kept for the practice round at the end of the scene. */
export function trapReply(trap: Trap, all: InkChoice[], band: Band, who?: string): WeakReply {
  const better = nearestWorking(all, band);
  return {
    reason: 'trap',
    why: trap.why,
    text: trap.text,
    better: better?.text,
    betterLvl: better?.tags.num('lvl') as Band | undefined,
    others: all.filter((c) => !works(c)).map((c) => c.text),
    ladder: better?.tags.get('ladder'),
    who,
  };
}

/** Is this choice weak, given the other options at the same moment? Returns the explainer data, or undefined. */
export function weakReply(choice: InkChoice, all: InkChoice[], inLoop: boolean, band: Band, who?: string): WeakReply | undefined {
  const tone = choice.tags.get('tone');
  if (works(choice)) return undefined;
  const reason = tone === 'blunt' ? 'blunt' : inLoop && !choice.tags.has('ladder') ? 'loop' : undefined;
  if (!reason) return undefined;
  const better = nearestWorking(all, band);
  return {
    reason,
    text: choice.text,
    better: better?.text,
    betterLvl: better?.tags.num('lvl') as Band | undefined,
    others: all.filter((c) => c !== choice && !works(c)).map((c) => c.text),
    ladder: better?.tags.get('ladder'),
    who,
  };
}

export interface Prediction {
  key: string;
  text: string;
  correct: boolean;
}

export type Interaction =
  | { kind: 'continue'; start: boolean }
  | { kind: 'choices'; mode: 'normal' | 'recall' | 'predict'; choices: InkChoice[]; stretch: boolean; replies?: ReplyOption[]; tried?: boolean }
  | { kind: 'speak'; text: string; youItemId?: string }
  | { kind: 'game'; gameId: string; hintKey: string }
  | { kind: 'scene-end'; last: boolean };

export interface PlayerOptions {
  index: ContentIndex;
  pack: PackData;
  packId: string;
  episode: EpisodeMeta;
  storyJson: Record<string, unknown>;
  say: (text: string) => void; // speak a character line (called synchronously from a tap)
  buyTime?: BuyTimePhrase[]; // phrases for the buy-time quick-time event
  onChange: () => void;
  /** «Play again, one level up»: the scene offers the replies of the band above the student's. What counts for the level is unchanged. */
  up?: boolean;
}

/** The wrong reply on offer, if any. */
const trapIn = (replies?: ReplyOption[]): Trap | undefined => {
  const r = replies?.find((x) => x.kind === 'trap');
  return r?.kind === 'trap' ? r.trap : undefined;
};

const uid = () => Math.random().toString(36).slice(2, 10);

export class Player {
  items: Item[] = [];
  notes: Note[] = [];
  interaction: Interaction = { kind: 'continue', start: true };
  sceneIndex = 0;
  /** The episode's opener is on screen and its question not yet answered (the Start button waits, but can skip it). */
  openerPending = false;
  session: SessionRecord;
  private trapsShown = new Set<string>(); // moments whose wrong reply has been on screen in this scene (a loop asks again without it)
  weak: WeakReply[] = []; // weak replies in this scene, offered again as practice at the scene end
  private pendingWeak?: WeakReply; // shown after the other person's answer

  private runner: StoryRunner;
  private queue: InkLine[] = [];
  private choices: InkChoice[] = [];
  private lastTags = new TagSet();
  private lastText = ''; // text of the last revealed line (the recall question, for Redo my mistakes)
  private prediction?: Prediction;
  private afterBlocking?: () => void;
  private late = false; // the conversation timer ran out before the student answered
  /** Buy-time quick-time event on offer (after the timer ran out), or null. */
  qte: BuyTimePhrase[] | null = null;
  private qteShown = 0;

  /** Small scoring cost for answering after the conversation timer ran out (no fail state). */
  static readonly LATE_PENALTY = 0.15;

  /** One above the student's band when the scene was opened (a move up during the scene is not one more on top). */
  private upBand = Math.min(4, getProfile().level.band + 1) as Band;

  constructor(private o: PlayerOptions) {
    this.runner = new StoryRunner(o.storyJson);
    this.session = this.newSession();
  }

  /** The band the scene is played at. */
  get band(): Band {
    const own = getProfile().level.band;
    return this.o.up && this.upBand > own ? this.upBand : own;
  }

  get up(): boolean {
    return !!this.o.up;
  }

  get scene() {
    return this.o.episode.scenes[this.sceneIndex];
  }

  get sceneCount() {
    return this.o.episode.scenes.length;
  }

  get isLastScene() {
    return this.sceneIndex >= this.o.episode.scenes.length - 1;
  }

  /** Resume from the save slot: the scene restarts from its beginning with variables (relationships) kept. */
  resumeFrom(sceneIndex: number, inkState: string, session: SessionRecord, notes: Note[]) {
    this.runner.loadState(inkState);
    this.session = session;
    this.notes = notes;
    this.prepareScene(sceneIndex);
  }

  /**
   * Start at a chosen scene (Browse, Random, a saved phrase). A later scene can depend on earlier ones (a recall
   * question about a note from scene 1), so it opens with a "Story so far" card and the earlier notes in the notepad.
   */
  startAt(sceneIndex: number) {
    this.prepareScene(sceneIndex);
    if (sceneIndex === 0) {
      // The opener (a short passage to read or listen to, with one question) comes before the first line.
      const opener = this.o.pack.openers?.[this.o.episode.id];
      if (opener) {
        this.items.unshift({ id: uid(), kind: 'opener', opener });
        this.openerPending = true;
        this.o.onChange();
      }
      return;
    }
    const earlier = this.o.episode.scenes.slice(0, sceneIndex);
    const notes = earlier.flatMap((s) => s.notes ?? []);
    this.items.unshift({ id: uid(), kind: 'recap', scenes: earlier.map((s) => s.id), notes });
    this.addNotes(notes.map((n) => ({ ...n, lineId: 'recap' })));
    this.o.onChange();
  }

  /** Prepare a scene; the first line is revealed by the next tap on Continue. */
  prepareScene(sceneIndex: number) {
    this.sceneIndex = sceneIndex;
    const inkState = this.runner.saveState();
    this.runner.startScene(this.scene.id, this.band, getProfile().memory?.[currentTarget()] ?? {});
    // "Feed up" (Hattie & Timperley, 2007): say what this scene practises before it starts.
    this.items = this.scene.pattern || this.scene.framework ? [{ id: uid(), kind: 'goal', pattern: this.scene.pattern, framework: this.scene.framework }] : [];
    this.prediction = undefined;
    this.weak = [];
    this.trapsShown.clear();
    this.pendingWeak = undefined;
    this.lastTags = new TagSet();
    this.load(this.runner.step());
    this.interaction = { kind: 'continue', start: true };
    const key = sceneKey(this.o.packId, this.o.episode.id, this.scene.id);
    update('scenes', (s) => ({ ...s, [key]: { ...s[key], plays: (s[key]?.plays ?? 0) + 1, lastPlayedAt: Date.now() } }));
    this.writeSave(inkState);
    this.o.onChange();
  }

  /** The opener's question was answered (right or not): the conversation can start. */
  openerAnswered(correct: boolean) {
    this.openerPending = false;
    this.session.opener = { correct };
    this.o.onChange();
  }

  /** Tap on Continue / Start: reveal the next line. */
  advance() {
    this.openerPending = false;
    const line = this.queue.shift();
    if (line) this.reveal(line);
    if (this.interaction.kind === 'continue') this.settle();
    this.o.onChange();
  }

  /**
   * The student picked the wrong reply. Nothing is said: the reason shows in its place and they choose again
   * (no fail state). It counts like any other choice that did not work, and comes back in the practice round.
   */
  tryTrap() {
    if (this.interaction.kind !== 'choices' || this.interaction.tried) return;
    const { replies, choices } = this.interaction;
    const trap = trapIn(replies);
    if (!trap) return;
    const band = getProfile().level.band;
    this.signal({ kind: 'choice', value: 0 });
    this.weak.push(trapReply(trap, choices, band, this.lastSpeaker()));
    this.interaction = { ...this.interaction, tried: true };
    this.o.onChange();
  }

  private lastSpeaker(): string | undefined {
    const last = [...this.items].reverse().find((i) => i.kind === 'line');
    return last?.kind === 'line' ? last.speaker : undefined;
  }

  choose(choice: InkChoice) {
    if (this.interaction.kind !== 'choices') return;
    this.qte = null;
    const mode = this.interaction.mode;
    const band = getProfile().level.band;
    const lvl = choice.tags.num('lvl') as Band | undefined;
    const stretch = !!lvl && lvl > band;
    const late = this.late;
    this.late = false;
    const you: Item = { id: uid(), kind: 'you', text: choice.text, tone: choice.tags.get('tone'), lvl, ladder: choice.tags.get('ladder'), stretch, guess: mode === 'predict', late };
    this.items.push(you);
    for (const w of choice.tags.all('vocab')) addToDeck(w, this.o.packId, choice.text);

    if (mode === 'predict') {
      this.prediction = { key: this.lastTags.get('predict') ?? '', text: choice.text, correct: choice.tags.has('correct') };
    } else if (mode === 'recall') {
      const correct = choice.tags.has('correct');
      this.signal({ kind: 'recall', value: correct ? 1 : 0 });
      const label = this.lastTags.get('recall') ?? '';
      const right = this.interaction.choices.find((c) => c.tags.has('correct'))?.text;
      classAnswer({ id: `recall:${this.o.packId}/${this.o.episode.id}/${label}`, ok: correct, text: this.lastText, answer: choice.text, ...(right ? { right } : {}) });
      this.items.push({ id: uid(), kind: 'recall-result', correct, label });
      const where = { target: currentTarget(), packId: this.o.packId, episodeId: this.o.episode.id, sceneId: this.scene.id, label };
      // A right answer clears an earlier miss once some time has passed (not the retry straight after a miss).
      if (correct) rightRecall(where.target, where.packId, where.episodeId, label);
      else {
        const options = this.interaction.choices.map((c) => c.text);
        missRecall({ ...where, prompt: this.lastText, options, answer: this.interaction.choices.findIndex((c) => c.tags.has('correct')) });
      }
    } else if (lvl) {
      this.signal({ kind: 'choice', value: Math.max(0, choiceValue(lvl, band) - (late ? Player.LATE_PENALTY : 0)), lvl, stretch });
      classCover({ id: `line:${choice.text}`, type: 'pattern', text: choice.text });
      this.session.picks.push({ sceneId: this.scene.id, text: choice.text, ladder: choice.tags.get('ladder'), lvl, tone: choice.tags.get('tone'), stretch });
    }
    const who = this.lastSpeaker();
    const trap = trapIn(this.interaction.replies);
    // What the other options would have done, shown with the ladder (every option gets its reason, whatever was picked).
    const not = mode === 'normal' && trap ? notThese(this.interaction.choices, choice, this.lastTags.has('loop'), { trap, tried: !!this.interaction.tried }) : [];
    if (mode === 'normal') {
      const weak = weakReply(choice, this.interaction.choices, this.lastTags.has('loop'), band, who);
      if (weak) {
        this.weak.push(weak);
        this.pendingWeak = weak;
      }
    }

    this.runner.choose(choice.index);
    this.load(this.runner.step());

    const ladder = choice.tags.get('ladder');
    const showLadder = () => {
      if (ladder && lvl && this.o.pack.ladders[ladder]) this.items.push({ id: uid(), kind: 'ladder', key: ladder, lvl, ...(not.length ? { not } : {}) });
      else if (not.length) this.items.push({ id: uid(), kind: 'not-these', not, speaker: who });
    };
    // Say-it-aloud prompts are skipped when the student can't speak (Audio: no speaking / silent).
    if (choice.tags.has('speak') && canSpeakAloud()) {
      this.interaction = { kind: 'speak', text: choice.text, youItemId: you.id };
      this.afterBlocking = showLadder;
    } else {
      showLadder();
      this.interaction = { kind: 'continue', start: false };
      this.settle();
      this.continueAfterTap();
    }
    this.o.onChange();
  }

  rateSpeech(rating: SpeakRating) {
    if (this.interaction.kind !== 'speak') return;
    const { youItemId, text } = this.interaction;
    const you = this.items.find((i) => i.id === youItemId);
    if (you && you.kind === 'you') you.rating = rating;
    else this.items.push({ id: uid(), kind: 'you', text, rating, late: this.late });
    this.late = false;
    this.signal({ kind: 'speak', value: SPEAK_VALUES[rating] });
    this.unblock();
  }

  finishGame(result: MinigameResult) {
    if (this.interaction.kind !== 'game') return;
    this.signal({ kind: 'minigame', value: result.score });
    const gameId = this.interaction.gameId;
    // Concept: the minigame type (scene-game:<lang>:<type>); Redo asks another game of that type.
    const data = this.o.pack.minigames[gameId];
    const concept = data ? sceneGameConcept(currentTarget(), data) : undefined;
    if (data && 'target' in data && typeof data.target === 'string') classAnswer({ id: `game:${this.o.packId}/${gameId}`, ok: !result.mistakes.length, text: plain(data.target) });
    if (result.mistakes.length) missGame({ target: currentTarget(), packId: this.o.packId, episodeId: this.o.episode.id, gameId, ...(concept ? { concept } : {}) });
    else if (concept) rightOnConcept(currentTarget(), concept, `${this.o.packId}/${gameId}`);
    this.items.push({ id: uid(), kind: 'game-result', score: result.score, mistakes: result.mistakes.length });
    this.unblock();
  }

  /** The conversation timer ran out: the other person waits and nudges (once per turn). */
  timeout() {
    if (this.late || (this.interaction.kind !== 'choices' && this.interaction.kind !== 'speak')) return;
    this.late = true;
    const last = [...this.items].reverse().find((i) => i.kind === 'line');
    this.items.push({ id: uid(), kind: 'nudge', speaker: last?.kind === 'line' ? last.speaker : undefined });
    if (this.o.buyTime?.length && shouldOffer(this.qteShown)) {
      this.qte = pickBuyTime(this.o.buyTime);
      this.qteShown++;
    }
    this.o.onChange();
  }

  /** The student picked a buy-time phrase (or let the card run out: null). A good one stops the clock penalty. */
  buyTimeWith(phrase: BuyTimePhrase | null) {
    if (!this.qte) return;
    this.qte = null;
    if (phrase) {
      const last = [...this.items].reverse().find((i) => i.kind === 'line');
      this.items.push({ id: uid(), kind: 'you', text: phrase.text, tone: phrase.good ? 'warm' : 'blunt' });
      this.items.push({ id: uid(), kind: 'buy-time', good: phrase.good, why: phrase.why, speaker: last?.kind === 'line' ? last.speaker : undefined });
      if (phrase.good) this.late = false;
    }
    this.o.onChange();
  }

  /** Notepad recall mode: compare the words the student tapped with the line's key points. */
  checkNotepad(itemId: string, picked: Set<number>): RecallCheck | undefined {
    const item = this.items.find((i) => i.id === itemId);
    if (!item || item.kind !== 'line' || item.recall) return;
    const notes = item.notes.map((n) => ({ ...n, lineId: item.id }));
    const result = checkRecall(words(item.text), picked, notes);
    item.recall = result;
    this.addNotes(notes);
    this.signal({ kind: 'notepad', value: result.score });
    this.o.onChange();
    return result;
  }

  nextScene() {
    if (this.isLastScene) return;
    this.prepareScene(this.sceneIndex + 1);
    this.advance();
  }

  /** End the session (episode finished, or End and evaluate). Returns the saved result. */
  finish(endedEarly: boolean): EvalResult {
    const profile = getProfile();
    const result = evaluate(this.session, profile.level.band, this.o.pack.ladders, this.o.index, endedEarly);
    // Notes that carry an action (action.<label> in the language files) become the student's action list.
    result.target = currentTarget();
    result.actions = this.notes
      .filter((n) => hasContent(`action.${n.label}`, this.o.packId))
      .map((n) => ({ packId: this.o.packId, label: n.label, value: n.value }));
    update('history', (h) => [...h, result].slice(-100));
    if (endedEarly) {
      // Keep the save so Continue restarts this scene, as a new session.
      update('save', (s) => (s ? { ...s, session: this.newSession(), notes: this.notes } : s));
    } else {
      update('save', () => null);
    }
    return result;
  }

  /** Recent lines and choices, oldest first, for the feedback sheet. */
  feedbackLines(max = 10): FeedbackLine[] {
    const out: FeedbackLine[] = [];
    for (const i of this.items) {
      if (i.kind === 'line') out.push({ kind: 'line', speaker: i.speaker, text: i.text });
      else if (i.kind === 'narration') out.push({ kind: 'narration', text: i.text });
      else if (i.kind === 'you') out.push({ kind: 'choice', text: i.text, ladder: i.ladder, lvl: i.lvl });
    }
    return out.slice(-max);
  }

  get episodeId() {
    return this.o.episode.id;
  }

  // ---------- internals ----------

  private newSession(): SessionRecord {
    return {
      id: `${Date.now().toString(36)}${uid().slice(0, 4)}`,
      packId: this.o.packId,
      episodeId: this.o.episode.id,
      startedAt: Date.now(),
      bandAtStart: getProfile().level.band,
      signals: [],
      picks: [],
      scenesCompleted: [],
    };
  }

  private load(step: { lines: InkLine[]; choices: InkChoice[] }) {
    this.queue.push(...step.lines);
    this.choices = step.choices;
  }

  private unblock() {
    this.interaction = { kind: 'continue', start: false };
    const after = this.afterBlocking;
    this.afterBlocking = undefined;
    after?.();
    this.settle();
    this.continueAfterTap();
    this.o.onChange();
  }

  /**
   * After the student acts (a choice, a speaking self-rating, a finished minigame), go straight on to the
   * next line instead of waiting for another tap on Continue. Still inside the same tap, so speech works on iOS.
   */
  private continueAfterTap() {
    if (this.interaction.kind !== 'continue' || !this.queue.length) return;
    this.reveal(this.queue.shift()!);
    if (this.interaction.kind === 'continue') this.settle();
  }

  /** Decide what the bottom bar shows next. Tag-only lines are processed without a tap. */
  private settle() {
    while (this.queue.length && !this.queue[0].text && !this.queue[0].tags.has('game')) {
      this.reveal(this.queue.shift()!);
    }
    if (this.interaction.kind !== 'continue') return; // a game or speak prompt is waiting
    if (this.queue.length) {
      this.interaction = { kind: 'continue', start: false };
    } else if (this.choices.length) {
      this.flushWeak();
      const mode = this.lastTags.has('recall') ? 'recall' : this.lastTags.has('predict') ? 'predict' : 'normal';
      const key = mode === 'normal' ? ladderOf(this.choices) : undefined;
      const trap = key && !this.trapsShown.has(key) ? pickTrap(this.o.pack.traps?.[key], this.band) : undefined;
      if (key && trap) this.trapsShown.add(key);
      this.interaction = { kind: 'choices', mode, choices: this.choices, stretch: this.lastTags.has('stretch'), ...(trap ? { replies: mixReplies(this.choices, trap) } : {}) };
    } else {
      this.endScene();
    }
  }

  /** Show the weak-reply card after the other person has answered (their answer shows why it was weak). */
  private flushWeak() {
    if (!this.pendingWeak) return;
    this.items.push({ id: uid(), kind: 'weak-reply', reply: this.pendingWeak });
    this.pendingWeak = undefined;
  }

  private reveal(line: InkLine) {
    const t = line.tags;
    this.lastTags = t;
    if (line.text) this.lastText = line.text;
    for (const w of t.all('vocab')) addToDeck(w, this.o.packId, line.text || undefined);
    const remember = t.all('remember').map(parseNote).filter((n): n is NoteTag => !!n);
    if (remember.length) {
      const target = currentTarget();
      update('memory', (m) => ({ ...m, [target]: { ...(m?.[target] ?? {}), ...Object.fromEntries(remember.map((n) => [n.label, n.value])) } }));
    }
    const explain = t.get('explain');

    const game = t.get('game');
    if (game) {
      if (line.text) this.items.push({ id: uid(), kind: 'narration', text: line.text, explain });
      const g = parseGame(game);
      if (g) {
        this.interaction = { kind: 'game', gameId: g.id, hintKey: `game.${g.id}.hint` };
        return;
      }
    }

    if (t.has('speak') && line.text && canSpeakAloud()) {
      this.interaction = { kind: 'speak', text: line.text };
      return;
    }

    if (line.text) {
      if (line.speaker && line.speaker !== 'You') {
        const notes = t.all('note').map(parseNote).filter((n): n is NoteTag => !!n);
        const item: Item = { id: uid(), kind: 'line', speaker: line.speaker, text: line.text, explain, notes, loop: t.has('loop') };
        this.items.push(item);
        if (getProfile().settings.notepad === 'assist') this.addNotes(notes.map((n) => ({ ...n, lineId: item.id })));
        this.o.say(line.text);
      } else if (line.speaker === 'You') {
        this.items.push({ id: uid(), kind: 'you', text: line.text });
      } else {
        this.items.push({ id: uid(), kind: 'narration', text: line.text, explain });
      }
    }

    if (line.text) this.flushWeak();

    if (t.has('pattern')) {
      const prediction = this.prediction;
      if (prediction) this.signal({ kind: 'prediction', value: prediction.correct ? 1 : 0 });
      this.items.push({ id: uid(), kind: 'pattern', pattern: t.get('pattern'), framework: t.get('framework'), prediction });
      this.prediction = undefined;
    }
  }

  private addNotes(notes: Note[]) {
    for (const n of notes) if (!this.notes.some((m) => m.label === n.label && m.value === n.value)) this.notes.push(n);
    update('save', (s) => (s ? { ...s, notes: this.notes } : s));
  }

  private endScene() {
    if (!this.session.scenesCompleted.includes(this.scene.id)) this.session.scenesCompleted.push(this.scene.id);
    const key = sceneKey(this.o.packId, this.o.episode.id, this.scene.id);
    update('scenes', (s) => ({ ...s, [key]: { plays: s[key]?.plays ?? 1, lastPlayedAt: Date.now(), completedAt: Date.now() } }));
    if (!this.isLastScene) {
      // Save at the start of the next scene so Continue picks up there.
      const inkState = this.runner.saveState();
      update('save', () => ({
        target: currentTarget(),
        packId: this.o.packId,
        episodeId: this.o.episode.id,
        sceneIndex: this.sceneIndex + 1,
        inkState,
        session: this.session,
        notes: this.notes,
        ...(this.o.up ? { up: true } : {}),
      }));
    }
    this.flushWeak();
    this.interaction = { kind: 'scene-end', last: this.isLastScene };
  }

  private signal(s: Omit<Signal, 'band' | 'at'>) {
    const { signal, state, change } = applySignal(s);
    this.session.signals.push(signal);
    if (change === 'up') this.items.push({ id: uid(), kind: 'level-up', band: state.band });
    update('save', (sv) => (sv ? { ...sv, session: this.session } : sv));
  }

  private writeSave(inkState: string) {
    update('save', () => ({
      target: currentTarget(),
      packId: this.o.packId,
      episodeId: this.o.episode.id,
      sceneIndex: this.sceneIndex,
      inkState,
      session: this.session,
      notes: this.notes,
      ...(this.o.up ? { up: true } : {}),
    }));
  }
}
