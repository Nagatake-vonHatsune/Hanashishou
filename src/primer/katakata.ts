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

export const katakataChapterUrl = (chapter: number) => `${KATAKATA_ORIGIN}#/sedia/${chapter}`;
