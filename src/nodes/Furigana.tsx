// Furigana: small hiragana readings over kanji (Japanese only; Settings → Furigana). Readings come from
// content/packs/<pack>/targets/ja/furigana.json, keyed by the exact text shown. Text with no entry shows plain.

import { h } from 'preact';
import { useContext } from 'preact/hooks';
import { createContext, type ComponentChildren } from 'preact';
import { PlayContext } from './context';
import type { Furigana } from '../content/types';

type Span = Furigana[string][number];

/** Render part of a text (from `start`) with ruby for the spans that fall wholly inside it. */
export function rubyNodes(part: string, spans: Span[] | undefined, start = 0): ComponentChildren {
  if (!spans?.length) return part;
  const end = start + part.length;
  const out: ComponentChildren[] = [];
  let at = start;
  for (const [s, e, reading] of spans) {
    if (s < at || e > end) continue;
    if (s > at) out.push(part.slice(at - start, s - start));
    out.push(
      <ruby key={s}>
        {part.slice(s - start, e - start)}
        <rp>(</rp>
        <rt>{reading}</rt>
        <rp>)</rp>
      </ruby>,
    );
    at = e;
  }
  if (at < end) out.push(part.slice(at - start));
  return out;
}

/** Readings for screens outside a scene (First steps), keyed by the exact text shown; undefined when furigana is off. */
export const RubyContext = createContext<Furigana | undefined>(undefined);

/** Text with its kana as one piece: buttons lay out their children in a row or a column, which would pull 「謝る」 apart. */
export const kanaPiece = (nodes: ComponentChildren) => (typeof nodes === 'string' ? nodes : h('kana-text', null, nodes));

/** A line of learnt-language text, with furigana when it is switched on for this scene or screen. */
export function Furi({ text, start = 0, full }: { text: string; start?: number; full?: string }) {
  const { furigana } = useContext(PlayContext) ?? {};
  const ruby = useContext(RubyContext);
  const key = full ?? text;
  return <>{kanaPiece(rubyNodes(text, ruby?.[key] ?? furigana?.[key], start))}</>;
}
