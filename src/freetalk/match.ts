// Understanding a line the learner types in their own words, offline: which of the ideas open to them does it sound
// like? It looks for key words and phrases, yes or no, and whether it is a question. It does not judge the language,
// and the screen says so. Each learnt language has its own small set of rules here: Japanese has no spaces, so it is
// compared by pieces of the text instead of by words.

import type { TargetLang } from '../content/types';
import type { Levels, Say } from './types';

interface Rules {
  /** Lower case, no punctuation, everyday spellings made one. */
  normal: (text: string) => string;
  /** The parts that carry meaning, for comparing two lines. */
  content: (text: string) => string[];
  /** Is this key word or phrase in the text? Both are given as typed. */
  has: (text: string, key: string) => boolean;
  /** Short enough that a yes or no, or a goodbye, is most of what was said. */
  short: (text: string, words: number) => boolean;
  /** Said on the way to something else: neither yes nor no. */
  neither?: RegExp;
  no: RegExp;
  yes: RegExp;
  /** Sounds like no but means yes ("why not"). */
  yesAnyway?: RegExp;
  question: RegExp;
  /** Things a learner may type at any point, whoever the partner is. */
  repeat: RegExp;
  time: RegExp;
  bye: RegExp;
}

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan'?t\b/g, 'can not'], [/\bwon'?t\b/g, 'will not'], [/n't\b/g, ' not'], [/\b(don|didn|doesn|isn|aren|wasn|haven|hasn|couldn|wouldn)t\b/g, '$1 not'],
  [/'(re|m|s|ll|ve|d)\b/g, ' '],
];
const bare = (s: string) => s.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();

/** A rough stem, so "ordered" meets "order" and "noodles" meets "noodle". */
export const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ied|ies|ed|es|s|ly)$/, '') : w.replace(/s$/, ''));
/** Malay: only the endings that hang on a word without changing it (sedapnya, bolehlah). */
const stemMs = (w: string) => (w.length > 5 ? w.replace(/(lah|kah|nya)$/, '') : w);

/** Rules for a language written with spaces between words. */
function spaced(normal: (t: string) => string, stop: Set<string>, st: (w: string) => string): Pick<Rules, 'normal' | 'content' | 'has' | 'short'> {
  const words = (s: string) => normal(s).split(' ').filter(Boolean);
  return {
    normal,
    content: (t) => words(t).filter((w) => !stop.has(w)).map(st),
    has: (t, k) => {
      const key = normal(k);
      const stemmed = words(k).map(st).join(' ');
      return !!key && (` ${normal(t)} `.includes(` ${key} `) || (stemmed.length > 2 && ` ${words(t).map(st).join(' ')} `.includes(` ${stemmed} `)));
    },
    short: (t, n) => words(t).length <= n,
  };
}

const set = (s: string) => new Set(s.split(' '));

const en: Rules = {
  ...spaced(
    (text) => {
      let s = text.toLowerCase().replace(/[’‘]/g, "'");
      for (const [re, to] of CONTRACTIONS) s = s.replace(re, to);
      return bare(s);
    },
    set(
      'a an the i you he she it we they me my your our their this that these those is am are was were be been do does did ' +
        'have has had can could will would shall should may might must to of in on at for with and or but so if then than as ' +
        'just some any there here what how when where who which why one very really too let lah ok okay oh well about not no yes ' +
        'please sorry thanks thank get got go going like want',
    ),
    stem,
  ),
  no: /\b(no|not|never|nope|nah|neither|nothing|without)\b/,
  yes: /\b(yes|yeah|yep|yup|sure|ok|okay|of course|definitely|absolutely|why not|sounds good|can|alright)\b/,
  yesAnyway: /\bwhy not\b|\bno problem\b|\bno worries\b/,
  question: /^(and |so |but |by the way |sorry |excuse me )*(what|how|when|where|who|which|why|do|does|did|are|is|was|were|have|has|can|could|will|would)\b/,
  repeat: /\b(pardon|say (that|it) again|repeat|did not (catch|hear|get)|do not understand|come again|sorry what|speak slowly|slow down|what do you mean)\b/,
  time: /^(um+|uh+|hmm+|er+)\b|\b(let me (think|see)|give me a (second|moment|sec)|hold on|how do i (say|put))\b/,
  bye: /\b(good ?bye|bye|see (you|ya)|gotta go|got to go|have to go|need to go|should (get|be) going|better (get|be) going|must go|heading off|take care|talk later|catch you later|good night)\b/,
};

/** Spellings that mean the same word in a chat. */
const SAME_MS: Record<string, string> = { tidak: 'tak', x: 'tak', mahu: 'nak', mau: 'nak', dah: 'sudah', telah: 'sudah', ok: 'okey', okay: 'okey', kejap: 'sekejap', sbb: 'sebab', yg: 'yang', mcm: 'macam', bagaimana: 'macam mana', camne: 'macam mana', sikit: 'sikit', sedikit: 'sikit' };

const ms: Rules = {
  ...spaced(
    (text) => bare(text.toLowerCase()).split(' ').map((w) => SAME_MS[w] ?? w).join(' '),
    set(
      'saya aku awak kau anda dia kita kami mereka ini itu yang di ke dari daripada pada untuk dengan dan atau tapi tetapi kalau jika ' +
        'ya tak okey boleh nak ada akan sudah belum lagi saja sangat sikit juga pun lah kan tolong maaf sori terima kasih abang bang ' +
        'encik puan cik apa siapa bila mana berapa kenapa macam satu eh oh ah sini sana jadi memang mesti pula tadi nanti dulu',
    ),
    stemMs,
  ),
  neither: /\btak (apa|kisah|ada hal|payah kejar)\b|\bkalaulah boleh\b|\b(boleh|nak|ada|betul|okey|jadi) tak\b|\btak$/g,
  no: /\b(tak|takkan|bukan|belum|jangan|tiada|taknak|maaf|alamak|habis)\b/,
  yes: /\b(ya|yalah|boleh|bolehlah|okey|mestilah|nak|betul|setuju|jadi|jom|baik|baiklah|sudah|serius|janji)\b/,
  question: /^((dan|jadi|tapi|eh|oh|maaf|bang|abang|encik|puan) )*(apa|siapa|bila|mana|di mana|ke mana|dari mana|berapa|kenapa|macam mana|adakah|boleh (saya|aku|tak)|ada)\b|\b(tak|ke|kah|berapa|mana|apa|siapa)$/,
  repeat: /\b(ulang|cakap sekali lagi|maaf apa|apa maksud(nya| awak| kau| encik| puan)?|cakap perlahan)\b|^(maaf |boleh )*sekali lagi$|\b(saya|aku) (tak|kurang) (dengar|faham|jelas)$/,
  time: /^(hmm+|um+|emm+|er+)\b|\b(biar (saya|aku) fikir|fikir (dulu|sekejap)|(tunggu )?sekejap|macam mana nak (cakap|sebut))\b/,
  bye: /\b(selamat (tinggal|malam)|jumpa (lagi|esok)|bye|bai|babai|minta diri|(saya|aku) (kena|nak|perlu) (pergi|balik|gerak)|(balik|gerak|pergi) dulu)\b/,
};

/** Japanese as one run of characters: full-width forms made one, no punctuation and no spaces. */
const run = (text: string) => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const KANA = /^\p{Script=Hiragana}+$/u;

const ja: Rules = {
  normal: run,
  // Pairs of characters. Two hiragana together are mostly endings, so they count only when there is nothing else.
  content: (t) => {
    const s = run(t);
    const pairs = Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
    const strong = pairs.filter((p) => !KANA.test(p));
    return strong.length ? strong : pairs;
  },
  has: (t, k) => !!run(k) && run(t).includes(run(k)),
  short: (t, n) => run(t).length <= n * 2.5,
  neither: /すみません|かもしれ(ません|ない)|じゃない(ですか|か)?$|ませんか|ないですか|大丈夫/g,
  no: /いいえ|いや|けっこうです|結構です|やめて?|ません|ない|なかった|だめ|無理|違う|違い|苦手|ちょっと$|まだ|やだ|なくて/,
  yes: /はい|うん|ええ|もちろん|ぜひ|いいですよ|いいよ|いいね|行く|行きます|お願いします|わかりました|わかった|了解|オッケー|ok|やった|そうです/,
  question: /(か|かな|の|って|っけ)$|何|誰|いつ(?!も|で)|どこ|どう(?!ぞ|も)|どれ|どの|どちら|なぜ|なんで|いくら/,
  repeat: /もう(一度|一回|いちど|いっかい)(お願い|言っ|いい|$)|聞こえ(ません|ない|なかった)|聞き取れ|何て(言|いっ)|ゆっくり(話|言|お願い)|どういう意味|意味がわか/,
  time: /^(ええと|えっと|えーと|えー|うーん|んー|そうですね|そうだな)|考えさせて|ちょっと(待って|考え)|少し(待って|考え)|何て言えば/,
  bye: /さような?ら|さよなら|バイバイ|じゃあ(ね|また)|では(また|失礼)|またね|またな|失礼します|おやすみ|お先に|また(明日|来週)$|(帰|行|戻)らないと|行かないと|(帰|行|戻)らなくちゃ|行かなくちゃ|そろそろ(失礼|帰|行|戻)/,
};

const RULES: Record<TargetLang, Rules> = { en, ms, ja };

/** Lower case, no punctuation, contractions opened: "I don't, thanks!" → "i do not thanks". */
export const normal = (text: string, lang: TargetLang = 'en'): string => RULES[lang].normal(text);

/** Is this key word in the text, as the matcher sees it? */
export const hasKey = (text: string, key: string, lang: TargetLang = 'en'): boolean => RULES[lang].has(text, key);

export function polarity(text: string, lang: TargetLang = 'en'): 'yes' | 'no' | null {
  const r = RULES[lang];
  const s = r.normal(text);
  if (r.yesAnyway?.test(s)) return 'yes';
  const rest = r.neither ? s.replace(r.neither, ' ') : s;
  if (r.no.test(rest)) return 'no';
  return r.yes.test(rest) ? 'yes' : null;
}

/** "What's good here?", "do you live nearby": a question to the partner. */
export const isQuestion = (text: string, lang: TargetLang = 'en') => /[?？]\s*$/.test(text) || RULES[lang].question.test(RULES[lang].normal(text));

/** How strongly the text sounds like this idea (0 = not at all). */
export function score(text: string, say: { keys: string[]; say: Levels }, lang: TargetLang = 'en'): number {
  const r = RULES[lang];
  let n = 0;
  for (const k of say.keys) if (r.has(text, k)) n += lang === 'ja' ? Math.min(1.5, 0.7 + 0.1 * r.normal(k).length) : 1 + 0.5 * (r.normal(k).split(' ').length - 1);
  const mine = new Set(r.content(text));
  if (mine.size) {
    let best = 0;
    for (const line of Object.values(say.say)) {
      const theirs = new Set(r.content(line ?? ''));
      let hit = 0;
      for (const w of theirs) if (mine.has(w)) hit++;
      if (theirs.size) best = Math.max(best, hit / Math.max(theirs.size, Math.min(mine.size, 4)));
    }
    n += best * 1.5;
  }
  return n;
}

export const THRESHOLD = 0.9;

export interface Candidate<T> {
  item: Say & { pol?: 'yes' | 'no' };
  value: T;
  /** How likely this kind of move is right now (an answer to an open question before a new topic). */
  weight: number;
  question?: boolean;
}

/** The idea the text sounds most like, or null when nothing is close enough. */
export function bestMatch<T>(text: string, candidates: Candidate<T>[], lang: TargetLang = 'en'): T | null {
  const pol = polarity(text, lang);
  const q = isQuestion(text, lang);
  let best: { value: T; n: number } | null = null;
  for (const c of candidates) {
    let n = score(text, c.item, lang);
    if (c.item.pol && pol) n = pol === c.item.pol ? n + (RULES[lang].short(text, 4) ? 1 : 0.4) : n * 0.3;
    n *= c.weight * (c.question === undefined ? 1 : c.question === q ? 1.25 : 0.75);
    if (n >= THRESHOLD && (!best || n > best.n)) best = { value: c.value, n };
  }
  return best?.value ?? null;
}

/** Asking to hear it again, buying time or saying goodbye: understood at any point, whoever the partner is. */
export const asksRepeat = (text: string, lang: TargetLang = 'en') => RULES[lang].repeat.test(RULES[lang].normal(text));
export const buysTime = (text: string, lang: TargetLang = 'en') => RULES[lang].time.test(RULES[lang].normal(text));
export const saysBye = (text: string, lang: TargetLang = 'en') => RULES[lang].bye.test(RULES[lang].normal(text));
/** A goodbye and little else, so it wins over anything else the line sounds like. */
export const mostlyBye = (text: string, lang: TargetLang = 'en') => saysBye(text, lang) && RULES[lang].short(text, 8);
