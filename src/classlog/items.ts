// Hanashishou's questions as items of a class record (src/classlog/index.ts keeps the record). Every function does nothing while no class is on.
// In class view with the Record switch off, the app saves nothing of the learner; while a class with a student is recorded, what they got wrong
// joins their «Redo my mistakes» all the same, so the class comes back in their own practice.
import type { L3 } from '../classrecord/format';
import type { ExamQuestion, ExamSet } from '../exam/types';
import type { MixedQuestion } from '../exam/mixed';
import { fixDisplay, isClean } from '../focus/logic';
import type { EmailGap, LessonItem, TaskItem, Text3 } from '../focus/types';
import { plain } from '../i18n/text';
import { missExam, missFocus } from '../mistakes';
import { currentTarget } from '../store';
import { classAnswer, classCover, classOn, classResult, studentClass } from './index';

export const text3 = (x: Text3 | undefined): L3 | undefined => (x?.en ? { en: x.en, ...(x.ja ? { ja: x.ja } : {}), ...(x.ms ? { ms: x.ms } : {}) } : undefined);
const withMeaning = (m: L3 | undefined): { meaning?: L3 } => (m ? { meaning: m } : {});

const isLessonItem = (i: TaskItem | LessonItem): i is LessonItem => 'kind' in i;

/** A question in words: the finished sentence, and the short answer where that is not the whole sentence. */
export function itemWords(i: TaskItem | LessonItem): { text: string; meaning?: L3; right?: string } {
  if (isLessonItem(i)) {
    const best = i.options.filter((o) => o.verdict === 'correct').sort((a, b) => (a.band ?? 0) - (b.band ?? 0))[0];
    const wrong = i.options.find((o) => o.verdict !== 'correct');
    const text = i.kind === 'slip' ? (wrong?.fix ?? wrong?.text) : best?.text;
    return { text: plain(text ?? ''), ...withMeaning(text3(i.rule) ?? text3(i.kind === 'slip' ? wrong?.note : best?.meaning)) };
  }
  const m = withMeaning(text3(i.rule));
  switch (i.type) {
    case 'choose':
      return { text: plain(i.prompt.replace('___', i.options[0].text)), ...m, right: plain(i.options[0].text) };
    case 'fix':
      return { text: plain(i.corrected || fixDisplay(i.sentence)), ...m };
    case 'build':
      return { text: plain(i.target), ...m };
    case 'listen':
      return { text: i.options.map((o) => plain(o.text)).join(' / '), ...m };
    case 'say':
      return { text: plain(i.text), ...m };
  }
}

/** An item answered: `said` is the first answer, null when the teacher showed it without one (then it was gone through, not answered). */
export function classFocus(x: { pack: string; item: (TaskItem | LessonItem) & { id: string }; score: number; said?: string | null; record?: boolean; concept?: string; lesson?: boolean }): void {
  if (!classOn()) return;
  const id = `focus:${x.pack}/${x.item.id}`;
  const w = itemWords(x.item);
  if (x.said === null) return classCover({ id, type: 'pattern', text: w.text, ...withMeaning(w.meaning) });
  const ok = isClean(x.score);
  classAnswer({ id, ok, text: w.text, ...withMeaning(w.meaning), ...(x.said !== undefined ? { answer: x.said } : {}), ...(w.right ? { right: w.right } : {}) });
  if (!ok && x.record === false && x.concept && studentClass()) missFocus({ target: currentTarget(), focusPack: x.pack, unitId: x.item.id, concept: x.concept, ...(x.lesson ? { lesson: true } : {}) });
}

/** A gap of an email. `first`: the first option picked, if any was. */
export function classGap(pack: string, email: string, gap: EmailGap, first: number | undefined, opts: { record: boolean; concept: string }): void {
  if (!classOn()) return;
  const right = gap.options.find((o) => o.register === 'right')!;
  const id = `focus:${pack}/${email}/${gap.id}`;
  const words = { text: plain(right.text), ...withMeaning(text3(right.why)) };
  if (first === undefined) return classCover({ id, type: 'pattern', ...words });
  const ok = gap.options[first].register === 'right';
  classAnswer({ id, ok, ...words, answer: plain(gap.options[first].text) });
  if (!ok && !opts.record && studentClass()) missFocus({ target: currentTarget(), focusPack: pack, unitId: `${email}/${gap.id}`, concept: opts.concept });
}

function examAnswer(q: ExamQuestion, a: number): void {
  const right = plain(q.options[q.answer]);
  const text = q.prompt ? plain(q.prompt.includes('___') ? q.prompt.replace('___', q.options[q.answer]) : q.prompt) : right;
  classAnswer({ id: `exam:${q.id}`, ok: a === q.answer, text, ...withMeaning(text3(q.why)), answer: plain(q.options[a]), ...(text === right ? {} : { right }) });
}
/** A finished exam session, set by set. Questions left blank are not counted. */
export function classExam(sets: ExamSet[], answers: Record<string, number>): void {
  if (!classOn()) return;
  for (const s of sets) for (const q of s.questions) if (answers[q.id] !== undefined) examAnswer(q, answers[q.id]);
}
export function classMixed(questions: MixedQuestion[], answers: Record<string, number>, run: { right: number; total: number }, record: boolean): void {
  if (!classOn()) return;
  for (const q of questions) {
    const a = answers[q.id];
    if (a === undefined) continue;
    const s = q.source;
    if (s.src === 'focus') {
      const w = itemWords(s.item);
      classAnswer({ id: `focus:${s.packId}/${s.item.id}`, ok: a === q.answer, text: w.text, ...withMeaning(w.meaning), answer: plain(q.options[a] ?? ''), ...(w.right ? { right: w.right } : {}) });
    } else examAnswer(s.q, a);
    if (a === q.answer || record || !studentClass()) continue;
    if (s.src === 'focus') missFocus({ target: currentTarget(), focusPack: s.packId, unitId: s.item.id, concept: q.concept });
    else missExam({ target: currentTarget(), setId: s.set.id, questionId: s.q.id, concept: q.concept });
  }
  classResult({ right: run.right, total: run.total });
}
