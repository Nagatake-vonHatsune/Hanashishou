import { describe, expect, it } from 'vitest';
import manifest from '../../content/visuals/scenes.json';
import { VISUAL_LANGS, sceneVisual, visualAlt, visualSrc, visualSrcSet, type VisualManifest } from '../../src/visuals';

const fixture: VisualManifest['scenes'] = {
  ready_one: { file: 'ready_one', ready: true, alt: { en: 'A cafe', ms: 'Sebuah kafe', ja: '' } },
  waiting: { file: 'waiting', ready: false, alt: { en: 'Not yet', ms: 'Belum', ja: 'まだ' } },
};

describe('scene pictures', () => {
  it('shows only ready pictures', () => {
    expect(sceneVisual('ready_one', fixture)?.file).toBe('ready_one');
    expect(sceneVisual('waiting', fixture)).toBeUndefined();
    expect(sceneVisual('no_such_episode', fixture)).toBeUndefined();
  });

  it('gives the alt text in the interface language, else English', () => {
    const v = fixture.ready_one;
    expect(visualAlt(v, 'ms')).toBe('Sebuah kafe');
    expect(visualAlt(v, 'ja')).toBe('A cafe');
    expect(visualAlt(v, 'xx')).toBe('A cafe');
  });

  it('builds relative file names and a srcset for both widths', () => {
    const v = fixture.ready_one;
    expect(visualSrc(v, 640)).toBe('visuals/scenes/ready_one-640.webp');
    expect(visualSrcSet(v)).toBe('visuals/scenes/ready_one-640.webp 640w, visuals/scenes/ready_one-1280.webp 1280w');
  });

  it('has alt text in every interface language for every picture in the manifest', () => {
    for (const [id, v] of Object.entries((manifest as unknown as VisualManifest).scenes)) {
      for (const l of VISUAL_LANGS) expect(v.alt[l]?.trim(), `${id} ${l}`).toBeTruthy();
    }
  });
});
