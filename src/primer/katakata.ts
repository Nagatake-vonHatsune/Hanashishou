// Malay beginners: Kata-Kata is the beginner course for Malay (18 chapters, A1 to A2), so First steps sends them there
// instead of teaching the same thing twice. Chapter titles are Kata-Kata's own (content/ms/kelas/cNN.json); the links are
// its study pages, #/sedia/<chapter>. Links only: nothing is loaded from the other app.

import type { Text3 } from '../focus/types';
import { KATAKATA_ORIGIN } from '../app/links';

export interface KatakataChapter {
  chapter: number;
  title: Text3;
}

const ch = (chapter: number, ms: string, en: string, ja: string): KatakataChapter => ({ chapter, title: { en, ja, ms } });

/** Two stages: 1 to 9 is about A1, 10 to 18 about A2. */
export const KATAKATA_STAGES: { id: 'a1' | 'a2'; chapters: KatakataChapter[] }[] = [
  {
    id: 'a1',
    chapters: [
      ch(1, 'Salam dan Sapaan', 'Greetings', 'あいさつ'),
      ch(2, 'Kata Ganti Nama dan Perkenalan Diri', 'Pronouns and introducing yourself', '代名詞と自己紹介'),
      ch(3, 'Nombor, Wang dan Ukuran', 'Numbers, money and measurements', '数・お金・単位'),
      ch(4, 'Masa dan Kala', 'Time and tense', '時間と時制'),
      ch(5, 'Kata Sifat', 'Adjectives', '形容詞'),
      ch(6, 'Perbandingan', 'Comparison', '比較'),
      ch(7, 'Arah dan Lokasi', 'Directions and location', '方向と場所'),
      ch(8, 'Penjodoh Bilangan', 'Counters', '助数詞'),
      ch(9, 'Ayat Pasif di-', 'The di- passive', '受け身の di-'),
    ],
  },
  {
    id: 'a2',
    chapters: [
      ch(10, 'Kata Kerja ber-', 'ber- verbs', 'ber- の動詞'),
      ch(11, 'Kata Kerja meN-', 'meN- verbs', 'meN- の動詞'),
      ch(12, 'Kata Kerja -kan dan -i', '-kan and -i verbs', '-kan と -i の動詞'),
      ch(13, 'Kesihatan: Boleh, Perlu, Patut', 'Health: may, need, should', '健康：許可・必要・助言'),
      ch(14, 'Sebab, Syarat, Tujuan', 'Reasons, conditions, purpose', '理由・条件・目的'),
      ch(15, 'Memerihalkan: yang', 'Describing with yang', 'yang で特徴を言う'),
      ch(16, 'Kata Kerja ter-', 'Accidents with ter-', 'ter- で「うっかり」を言う'),
      ch(17, 'Bahasa Lisan dan Jemputan', 'Spoken Malay and invitations', '話し言葉と誘い方'),
      ch(18, 'Ulang Kaji Peringkat 2', 'Stage 2 review', 'ステージ2の復習'),
    ],
  },
];

/** Kata-Kata's beginner trouble spots, Jangan Silap! (A1 to A2): Focus lists them for Malay learners before its own packs, which
 *  start at B1. The ids are Kata-Kata's pack ids (its src/core/silap.ts), the chapter is where each one opens. */
export const KATAKATA_SILAP: { id: string; chapter: number; title: string; about: Text3 }[] = [
  { id: 'salam', chapter: 1, title: 'Salam & Sapaan', about: { en: 'greetings by the clock and set replies', ja: '時間帯のあいさつと決まった返事', ms: 'salam mengikut waktu dan balasan tetap' } },
  { id: 'ganti', chapter: 2, title: 'Saya, Awak, Kami, Kita', about: { en: 'I, you, we, they', ja: '私・あなた・私たち・彼ら', ms: 'kata ganti nama' } },
  { id: 'susunan', chapter: 2, title: 'Susunan Kata', about: { en: 'what comes after the noun', ja: '名詞の後に来る言葉', ms: 'kata yang hadir selepas kata nama' } },
  { id: 'yang', chapter: 2, title: '-nya & yang', about: { en: 'his, her, its, and "the … one"', ja: '「その〜」と「〜の」', ms: '-nya dan yang' } },
  { id: 'ada', chapter: 2, title: 'Ada, Ialah, Adalah', about: { en: 'have, and Malay without "is"', ja: '「ある」と、「です」のないマレー語', ms: 'ada, ialah dan adalah' } },
  { id: 'di', chapter: 2, title: 'Di & di-', about: { en: 'at a place, or the passive', ja: '場所の di と受け身の di-', ms: 'kata sendi di dan awalan di-' } },
  { id: 'tidak', chapter: 3, title: 'Tidak & Bukan', about: { en: 'two words for "not"', ja: '二つの否定', ms: 'dua kata nafi' } },
  { id: 'bilangan', chapter: 8, title: 'Penjodoh Bilangan', about: { en: 'counting words', ja: '助数詞', ms: 'orang, ekor, buah dan lain-lain' } },
  { id: 'ganda', chapter: 8, title: 'Kata Ganda', about: { en: 'doubled words for more than one', ja: '重ね言葉（複数）', ms: 'buku-buku dan bila tidak perlu' } },
  { id: 'modal', chapter: 13, title: 'Boleh, Perlu, Patut', about: { en: 'may, need, should, must', ja: '許可・必要・助言', ms: 'boleh, perlu, patut, mesti' } },
  { id: 'cakap', chapter: 17, title: 'Cakap & Tulis', about: { en: 'spoken and written Malay', ja: '話し言葉と書き言葉', ms: 'bahasa lisan dan tulisan' } },
];
export const katakataSilapUrl = (id: string) => `${KATAKATA_ORIGIN}#/silap/ms/${id}`;

export const katakataChapterUrl = (chapter: number) => `${KATAKATA_ORIGIN}#/sedia/${chapter}`;
