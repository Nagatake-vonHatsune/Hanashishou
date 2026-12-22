// Scene pictures (Sam, 22 Dec 2026): text-free pictures made in Canva, shown at the top of an episode's opener card.
// The words stay in the app: each picture's alt text is in the three interface languages. Manifest:
// content/visuals/scenes.json; files: public/visuals/scenes/<file>-640.webp and <file>-1280.webp.

import manifest from '../../content/visuals/scenes.json';

export const VISUAL_LANGS = ['en', 'ms', 'ja'] as const;
export const VISUAL_WIDTHS = [640, 1280] as const;
/** Every scene picture is 16:9; the width and height on the img keep the space while it loads. */
export const VISUAL_SIZE = { width: 1280, height: 720 } as const;

export interface SceneVisual {
  file: string;
  /** The Canva media id the picture was made as, for remaking or replacing it. */
  canva?: string;
  /** False until the files are in public/visuals/scenes/; only ready pictures show. */
  ready: boolean;
  alt: Record<string, string>;
}

export interface VisualManifest {
  scenes: Record<string, SceneVisual>;
}

const scenes = (manifest as unknown as VisualManifest).scenes;

/** The picture for an episode, or undefined when it has none ready. */
export function sceneVisual(episodeId: string, from: VisualManifest['scenes'] = scenes): SceneVisual | undefined {
  const v = from[episodeId];
  return v?.ready ? v : undefined;
}

/** The alt text in the interface language, falling back to English. */
export const visualAlt = (v: SceneVisual, lang: string): string => v.alt[lang] || v.alt.en || '';

/** The file name for one width, relative to the app root (works under any base path). */
export const visualSrc = (v: SceneVisual, width: number): string => `visuals/scenes/${v.file}-${width}.webp`;

export const visualSrcSet = (v: SceneVisual): string => VISUAL_WIDTHS.map((w) => `${visualSrc(v, w)} ${w}w`).join(', ');
