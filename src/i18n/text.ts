// Text helpers that depend on the learnt language. Minigame tiles are authored separated by spaces in every
// language; Japanese is written without spaces, so tiles join with nothing for display and speech.

// The long mark ー (U+30FC) belongs to no script of its own in Unicode, so it is named here.
const CJK = '\\u30FC\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\u3000-\\u303F\\uFF00-\\uFFEF';
const GAP = new RegExp(`(?<=[${CJK}])\\s+(?=[${CJK}])`, 'gu');

/** The tiles of an authored minigame sentence. Split on ordinary spaces only: a no-break space keeps a multi-word tile together. */
export const tiles = (text: string) => text.split(/[ \t\r\n]+/).filter(Boolean);

/** Join tiles back into a sentence: no spaces between Japanese tiles. */
export const joinTiles = (parts: string[]) => parts.join(' ').replace(GAP, '');

/** An authored sentence as it should be shown or spoken. */
export const plain = (text: string) => text.replace(GAP, '');
