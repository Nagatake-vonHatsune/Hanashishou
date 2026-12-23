// The practice prompt (Sam, 22 December 2026: «suggest a prompt builder for them to share with their Ai of choice to do
// the practice with their vocabulary and level in mind»). Builds a plain text the learner copies or shares into an AI
// app they already use. The app sends nothing itself, the learner sees the whole text first, and it holds no name or
// other personal detail: only the language, the level, the words they ticked, and the place and partner they chose.

import type { Aid } from '../aid';
import type { Band, TargetLang } from '../content/types';
import { entryTarget, type SupportLang, type UiLang, type VocabEntry } from '../store';

export type Correct = 'end' | 'each';

export interface PromptChoice {
  target: TargetLang;
  support: SupportLang; // the language explanations are in
  band: Band;
  place: string;
  partner: string;
  situation?: string;
  /** The partner and situation are the app's own descriptions, where "you" is the learner. The prompt says so, or the
   *  AI app takes "You are late" to be about the person it is playing. False for a scene in the learner's own words. */
  notes?: boolean;
  words: string[];
  aid: Aid;
  correct: Correct;
}

export const CEFR: Record<Band, string> = { 1: 'A2', 2: 'B1', 3: 'B2', 4: 'C1' };
export const MAX_WORDS = 12;

/** Words worth practising now: missed or due ones first, then the newest. Words that look like more than a word or two
 *  (a pasted sentence) are left out. */
export function wordsToPractise(vocab: Record<string, VocabEntry>, target: TargetLang, now = Date.now(), max = 20): string[] {
  const mine = Object.values(vocab).filter((e) => entryTarget(e) === target && e.word.length <= 40);
  const weight = (e: VocabEntry) => (e.srs.lapses > 0 ? 2 : 0) + (e.lastReviewed && e.srs.due <= now ? 1 : 0);
  return mine.sort((a, b) => weight(b) - weight(a) || b.addedAt - a.addedAt).slice(0, max).map((e) => e.word);
}

/** "order, bill ; less sweet" → three words; empty and repeated ones dropped. */
export const parseWords = (text: string): string[] => [...new Set(text.split(/[,;、，\n]+/).map((w) => w.trim()).filter((w) => w && w.length <= 40))];

const one = (s: string) => s.replace(/\s+/g, ' ').trim();

const LANG: Record<UiLang, Record<'en' | 'ja' | 'ms', string>> = {
  en: { en: 'English', ja: 'Japanese', ms: 'Malay (Malaysian, not Indonesian)' },
  ja: { en: '英語', ja: '日本語', ms: 'マレー語（インドネシア語ではなくマレーシアのもの）' },
  ms: { en: 'bahasa Inggeris', ja: 'bahasa Jepun', ms: 'bahasa Melayu (Malaysia, bukan Indonesia)' },
};

type Lines = Record<
  'intro' | 'scene' | 'you' | 'situation' | 'notes' | 'who' | 'now' | 'level' | 'words' | 'rules' | 'short' | 'open' | 'keep' | 'say' | 'help_full' | 'help_some' | 'help_none' | 'each' | 'end' | 'stop' | 'used' | 'start',
  string
>;

const TEXT: Record<UiLang, Lines> = {
  en: {
    intro: 'Please be my conversation partner so I can practise speaking {lang}.',
    scene: 'Place: {place}',
    you: 'You are: {partner}',
    situation: 'Situation: {situation}',
    notes: 'Play the person described here. The description was written for me, so "you" in it means me, the learner, not you:',
    who: '- The person: {partner}',
    now: '- What is going on: {situation}',
    level: 'My level: about CEFR {cefr}. Speak naturally for that level, and one small step above it now and then.',
    words: 'Words I am learning: {words}. Use some of them where they fit, and give me chances to use them. Do not force them in.',
    rules: 'How to talk:',
    short: '- Stay in the role. Say one to three short sentences at a time, then wait for me.',
    open: '- Do not follow a script. React to what I say, have your own opinions, change the subject sometimes, and come back later to something I said.',
    keep: '- Speak the way this person really would to me: as polite, casual or rushed as the place and our relationship call for.',
    say: '- If I am stuck or I say "help", give me a hint, not the whole answer.',
    help_full: '- After each of your turns, show me two or three things I could say next, each with its meaning in {support}.',
    help_some: '- After each of your turns, give me two or three key words I could use, without a full sentence.',
    help_none: '- Do not suggest replies unless I ask.',
    each: '- After each of my turns, first give one short correction or a more natural way to say it (in {support}), then carry on in the role.',
    end: '- Do not correct me during the talk.',
    stop: 'When I say "finish", step out of the role and tell me in {support}: two things I did well, and three lines I could say more naturally with this person and why.',
    used: ' Also tell me which of my words I used.',
    start: 'Start now with your first line, in {lang}.',
  },
  ja: {
    intro: '{lang}の会話練習の相手になってください。',
    scene: '場所：{place}',
    you: 'あなたの役：{partner}',
    situation: '状況：{situation}',
    notes: '次に説明する人の役をしてください。説明は私に向けて書かれたものなので、文中の「あなた」は役のあなたではなく、学習者の私のことです：',
    who: '・その人：{partner}',
    now: '・状況：{situation}',
    level: '私のレベル：CEFR {cefr}くらい。そのレベルに合わせて自然に話し、ときどき少しだけ上の表現も使ってください。',
    words: '練習中の単語：{words}。合う場面でいくつか使い、私が使う機会も作ってください。無理に入れなくてかまいません。',
    rules: '話し方：',
    short: '・役になりきり、一度に短い文を1〜3つだけ話して、私の返事を待ってください。',
    open: '・台本どおりに進めないでください。私の言葉に反応し、自分の意見を持ち、ときどき話題を変え、前に私が言ったことにあとで触れてください。',
    keep: '・その人が本当に私に話すような口調で。場所と関係に合わせて、ていねいさ、くだけ方、急ぎ方を変えてください。',
    say: '・私が困ったとき、または「help」と言ったときは、答えではなくヒントをください。',
    help_full: '・あなたの発言のあとに毎回、私が次に言えることを2〜3つ、{support}の意味つきで見せてください。',
    help_some: '・あなたの発言のあとに毎回、使えそうなキーワードを2〜3つだけください（文にはしないでください）。',
    help_none: '・私が頼まない限り、返事の例は出さないでください。',
    each: '・私の発言のたびに、まず短い訂正か、より自然な言い方を一つ（{support}で）伝えてから、役に戻って続けてください。',
    end: '・会話の途中では訂正しないでください。',
    stop: '私が「finish」と言ったら役を離れ、{support}で次のことを教えてください。よかった点を2つと、この相手ならもっと自然に言える文を3つ（理由も）。',
    used: '練習中の単語のうち、使えたものも教えてください。',
    start: 'では、{lang}で最初の一言から始めてください。',
  },
  ms: {
    intro: 'Tolong jadi rakan perbualan saya supaya saya dapat berlatih bertutur dalam {lang}.',
    scene: 'Tempat: {place}',
    you: 'Watak anda: {partner}',
    situation: 'Situasi: {situation}',
    notes: 'Mainkan watak orang yang diterangkan di sini. Penerangan ini ditulis untuk saya, jadi "anda" di dalamnya bermaksud saya, pelajar, bukan anda:',
    who: '- Orang itu: {partner}',
    now: '- Apa yang berlaku: {situation}',
    level: 'Tahap saya: lebih kurang CEFR {cefr}. Bercakaplah secara semula jadi untuk tahap itu, dan sekali-sekala setingkat lebih tinggi.',
    words: 'Perkataan yang sedang saya pelajari: {words}. Gunakan sebahagiannya di tempat yang sesuai dan beri saya peluang menggunakannya. Jangan dipaksa.',
    rules: 'Cara berbual:',
    short: '- Kekal dalam watak. Sebut satu hingga tiga ayat pendek sahaja, kemudian tunggu jawapan saya.',
    open: '- Jangan ikut skrip. Beri reaksi kepada kata-kata saya, ada pendapat sendiri, tukar topik sekali-sekala, dan kembali kemudian kepada sesuatu yang saya sebut.',
    keep: '- Bercakaplah seperti orang itu sebenarnya bercakap dengan saya: sopan, santai atau tergesa-gesa mengikut tempat dan hubungan kita.',
    say: '- Jika saya buntu atau berkata "help", beri petunjuk, bukan jawapan penuh.',
    help_full: '- Selepas setiap giliran anda, tunjukkan dua atau tiga perkara yang boleh saya sebut, dengan maksudnya dalam {support}.',
    help_some: '- Selepas setiap giliran anda, beri dua atau tiga kata kunci sahaja, tanpa ayat penuh.',
    help_none: '- Jangan cadangkan jawapan kecuali saya minta.',
    each: '- Selepas setiap giliran saya, beri dahulu satu pembetulan pendek atau cara yang lebih semula jadi (dalam {support}), kemudian sambung dalam watak.',
    end: '- Jangan betulkan saya semasa berbual.',
    stop: 'Apabila saya berkata "finish", keluar daripada watak dan beritahu saya dalam {support}: dua perkara yang saya buat dengan baik, dan tiga ayat yang boleh disebut dengan lebih semula jadi kepada orang ini serta sebabnya.',
    used: ' Beritahu juga perkataan saya yang berjaya digunakan.',
    start: 'Mulakan sekarang dengan ayat pertama anda, dalam {lang}.',
  },
};

/** A partner's own name, or nothing for one known only by what they do ("Waiter", "Person at your table"): `role` in English and,
 *  when given, in the language the name is written in (店員さん is a job, 健太 a name). */
export const ownName = (name: string, role: string, roleHere = ''): string =>
  name.split(' ').every((w) => /^[A-Z\p{Script=Han}\p{Script=Katakana}]/u.test(w)) && !role.toLowerCase().includes(name.toLowerCase()) && !(/^[A-Z]/.test(name) ? roleHere.toLowerCase().includes(name.toLowerCase()) : roleHere === name) ? name : '';

/** The whole prompt, in the interface language so the learner can read what they are about to share. */
export function buildPrompt(c: PromptChoice, ui: UiLang): string {
  const s = TEXT[ui];
  const vars: Record<string, string> = {
    lang: LANG[ui][c.target],
    support: LANG[ui][c.support],
    place: one(c.place),
    partner: one(c.partner),
    situation: one(c.situation ?? ''),
    cefr: CEFR[c.band],
    words: c.words.join(ui === 'ja' ? '、' : ', '),
  };
  const f = (line: string) => line.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
  return [
    f(s.intro),
    '',
    ...(vars.place ? [f(s.scene)] : []),
    ...(c.notes ? [f(s.notes)] : []),
    ...(vars.partner ? [f(c.notes ? s.who : s.you)] : []),
    ...(vars.situation ? [f(c.notes ? s.now : s.situation)] : []),
    f(s.level),
    ...(c.words.length ? [f(s.words)] : []),
    '',
    f(s.rules),
    ...[s.short, s.open, s.keep, s.say, s[`help_${c.aid}`], s[c.correct]].map(f),
    '',
    f(s.stop) + (c.words.length ? s.used : ''),
    '',
    f(s.start),
  ].join('\n');
}
