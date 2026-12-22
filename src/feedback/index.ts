// Feedback composer. Nothing is sent from the app: it builds a plain text the student copies or shares (phone
// share sheet), so the maker can paste it back into a fix session. The reference code pins the exact place:
// learnt language, pack/episode/scene, the line or choice (with its ladder key and level), or a Level Check question.

export const FEEDBACK_TYPES = ['wording', 'answer', 'bug', 'audio', 'idea', 'other'] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

/** English labels for the generated text (the text is for the maker, so it is always in English). */
const TYPE_LABEL: Record<FeedbackType, string> = {
  wording: 'Wording or translation',
  answer: 'Wrong or unfair answer',
  bug: 'Something broke',
  audio: 'Voice or audio',
  idea: 'Idea or request',
  other: 'Other',
};

/** A line or choice the feedback can point at. */
export interface FeedbackLine {
  kind: 'line' | 'choice' | 'narration' | 'question';
  speaker?: string;
  text: string;
  ladder?: string;
  lvl?: number;
  itemId?: string; // Level Check question id
}

export interface FeedbackContext {
  screen: string; // play, results, levelcheck, settings, home...
  target: string;
  uiLang: string;
  supportLang: string;
  band: number;
  version: string;
  packId?: string;
  episodeId?: string;
  sceneId?: string;
  resultId?: string;
}

export function refCode(ctx: FeedbackContext, line?: FeedbackLine): string {
  const parts = ['HS', ctx.target];
  if (ctx.packId) parts.push([ctx.packId, ctx.episodeId, ctx.sceneId].filter(Boolean).join('/'));
  else parts.push(ctx.screen);
  if (line?.itemId) parts.push(`q:${line.itemId}`);
  else if (line?.ladder) parts.push(`ladder:${line.ladder}@${line.lvl ?? '?'}`);
  else if (line) parts.push(`${line.kind}:${shortHash(line.text)}`);
  return parts.join('·');
}

/** A short, stable hash so two reports about the same line share a code. */
export function shortHash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36).slice(0, 6);
}

export function buildFeedback(ctx: FeedbackContext, type: FeedbackType, message: string, line?: FeedbackLine, date = new Date()): string {
  const out = ['Hanashishou feedback', `Ref: ${refCode(ctx, line)}`, `Type: ${TYPE_LABEL[type]}`];
  out.push(`Message: ${message.trim() || '(no message)'}`);
  if (line) {
    const who = line.kind === 'choice' ? 'My choice' : line.kind === 'question' ? 'Question' : line.speaker ? `Line (${line.speaker})` : 'Line';
    const extra = line.ladder ? ` [ladder ${line.ladder}, level ${line.lvl ?? '?'}]` : '';
    out.push(`${who}: "${line.text}"${extra}`);
  }
  if (ctx.packId) out.push(`Where: ${ctx.packId} / ${ctx.episodeId ?? '-'} / ${ctx.sceneId ?? '-'}`);
  else out.push(`Where: ${ctx.screen}${ctx.resultId ? ` (${ctx.resultId})` : ''}`);
  out.push(
    `App: v${ctx.version} · learning ${ctx.target} · interface ${ctx.uiLang} · explanations ${ctx.supportLang} · band ${ctx.band} · ${date.toISOString().slice(0, 10)}`,
  );
  return out.join('\n');
}

/** The ⚑ report for the teacher's sheet (src/feedback/sheet.ts): the same facts as the text above, one per column. */
export function buildReport(
  ctx: FeedbackContext,
  type: FeedbackType,
  message: string,
  line: FeedbackLine | undefined,
  who: 'Teacher' | 'Student',
  snap: { screen: string; typed: string },
): Record<'who' | 'app' | 'where' | 'screen' | 'typed' | 'note', string> {
  const where = ctx.packId ? `${ctx.packId} / ${ctx.episodeId ?? '-'} / ${ctx.sceneId ?? '-'}` : `${ctx.screen}${ctx.resultId ? ` (${ctx.resultId})` : ''}`;
  const lineText = line
    ? `${line.kind === 'choice' ? 'Choice' : line.kind === 'question' ? 'Question' : line.speaker ? `Line (${line.speaker})` : 'Line'}: "${line.text}"${line.ladder ? ` [ladder ${line.ladder}, level ${line.lvl ?? '?'}]` : ''}\n`
    : '';
  return {
    who,
    app: `Hanashishou v${ctx.version}`,
    where: `${refCode(ctx, line)} · ${where} · learning ${ctx.target} · interface ${ctx.uiLang} · explanations ${ctx.supportLang} · band ${ctx.band}`,
    screen: lineText + snap.screen,
    typed: snap.typed,
    note: `[${TYPE_LABEL[type]}] ${message.trim() || '(no note)'}`,
  };
}
