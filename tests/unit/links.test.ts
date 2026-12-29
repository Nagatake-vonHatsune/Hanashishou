import { describe, expect, it } from 'vitest';
import { chipHref, KATAKATA_ORIGIN, parseLinkParams, safeBack, withoutTarget } from '../../src/app/links';
import { href, parseLink, parseRoute } from '../../src/app/hooks';

const q = (s: string) => new URLSearchParams(s);

describe('safeBack (the return-chip allowlist)', () => {
  it.each([
    '#/kala/ms',
    '#/kala/ms/sudah',
    '#/banding/ms',
    '#/banding/ms/paling',
    '#/sambung/ms',
    '#/sambung/ms/kalau',
    '#/sifat/ms',
    '#/sifat/ms/warna',
    '#/kala/en/past_simple',
    '#/nombor/masa',
    '#/sedia/4',
    '#/sedia/4/x',
    '#/konsep/tense-aspect',
    '#/main',
    '#/main/cari',
    '#/jambatan',
    '#/semak',
    '#/en/sedia/5',
    '#/en/bacaan/5',
    '#/en/latihan/c05/a',
    '#/ja/sedia/5',
    '#/ja/bacaan/5/2',
    '#/ja/latihan/c05/a',
  ])('accepts %s', (v) => expect(safeBack(v)).toBe(v));

  it.each([
    ['a list inside the way back', '#/semak?hs=en.tenses.pp_ps'],
    ['other host', 'https://evil.example/'],
    ['protocol-relative', '//evil.example/'],
    ['hash with host', '#//evil.example/kala'],
    ['javascript:', 'javascript:alert(1)'],
    ['javascript: after the hash', '#javascript:alert(1)'],
    ['data:', 'data:text/html,<script>1</script>'],
    ['no hash', '/kala/ms'],
    ['no leading slash', '#kala/ms'],
    ['unknown route', '#/guru/1'],
    ['route prefix only', '#/kalax/ms'],
    ['dot segments', '#/kala/../../x'],
    ['dot in segment', '#/kala/ms.evil'],
    ['encoded slash (decoded once)', '#/kala%2Fms'],
    ['double-encoded slash', '#/kala/ms%252F..%252Fx'],
    ['encoded dots', '#/kala/%2e%2e/x'],
    ['backslash', '#/kala\\ms'],
    ['query string', '#/kala/ms?next=https://evil.example'],
    ['second hash', '#/kala/ms#x'],
    ['colon', '#/kala/ms:80'],
    ['at sign', '#/kala/@evil.example'],
    ['space', '#/kala/ms x'],
    ['newline', '#/kala/ms\n'],
    ['trailing slash', '#/kala/ms/'],
    ['empty segment', '#/kala//ms'],
    ['too many segments', '#/kala/a/b/c/d'],
    ['jambatan with a tail', '#/jambatan/x'],
    ['sedia without a chapter', '#/sedia'],
    ['the English course without a chapter', '#/en/sedia'],
    ['another course', '#/xx/sedia/5'],
    ['the Japanese course without a chapter', '#/ja/sedia'],
    ['a teacher page of the English course', '#/en/guru/5'],
    ['the English course with too many segments', '#/en/latihan/c05/a/b'],
    ['very long', `#/kala/${'a'.repeat(200)}`],
    ['empty', ''],
    ['whitespace', ' '],
  ])('rejects %s', (_name, v) => expect(safeBack(v)).toBeNull());

  it('rejects non-strings', () => {
    expect(safeBack(null)).toBeNull();
    expect(safeBack(undefined)).toBeNull();
    expect(safeBack(5 as unknown as string)).toBeNull();
  });
});

describe('chipHref', () => {
  it('always points at the fixed Kata-Kata host', () => {
    expect(KATAKATA_ORIGIN).toBe('https://katakata.vonhatsune.workers.dev/');
    expect(chipHref({ back: '#/kala/ms/sudah' })).toBe('https://katakata.vonhatsune.workers.dev/#/kala/ms/sudah');
  });
  it('re-checks back, so a value that skipped parsing cannot become a link', () => {
    expect(chipHref({ back: 'https://evil.example/' })).toBeNull();
    expect(chipHref({ back: 'javascript:alert(1)' })).toBeNull();
  });
});

describe('parseLinkParams', () => {
  it('reads target, topic and a complete chip', () => {
    expect(parseLinkParams(q('target=ms&topic=pp_ps&from=katakata&concept=tense-aspect&back=%23%2Fkala%2Fms%2Fsudah'))).toEqual({
      target: 'ms',
      topic: 'pp_ps',
      chip: { back: '#/kala/ms/sudah', concept: 'tense-aspect' },
    });
  });
  it('a chapter of Kata-Kata\'s English course opens First steps with a way back', () => {
    const hash = '#/primer/food?target=en&from=katakata&back=%23%2Fen%2Fsedia%2F5';
    expect(parseRoute(hash)).toEqual({ name: 'primer', chapter: 'food', target: 'en' });
    expect(parseLink(hash)).toEqual({ target: 'en', chip: { back: '#/en/sedia/5' } });
  });
  it('a chapter of its Japanese course opens the Japanese First steps, and names the language to learn', () => {
    const hash = '#/primer/ja-food?target=ja&from=katakata&back=%23%2Fja%2Fsedia%2F5';
    expect(parseRoute(hash)).toEqual({ name: 'primer', chapter: 'ja-food', target: 'ja' });
    expect(parseLink(hash)).toEqual({ target: 'ja', chip: { back: '#/ja/sedia/5' } });
  });
  it('My record in Kata-Kata opens the Level Check in its language, with a way back', () => {
    for (const [lang, back] of [['ms', '#/rekod'], ['en', '#/en/rekod'], ['ja', '#/ja/rekod']]) {
      const hash = `#/check?target=${lang}&from=katakata&back=${encodeURIComponent(back)}`;
      expect(parseRoute(hash)).toMatchObject({ name: 'check', target: lang });
      expect(parseLink(hash).chip).toEqual({ back });
    }
    expect(parseRoute('#/check/lc-1?target=ja')).not.toHaveProperty('target');
    expect(safeBack('#/ms/rekod')).toBeNull();
    expect(safeBack('#/rekod/x')).toBeNull();
  });
  it('accepts an unencoded back (a second # inside the hash)', () => {
    expect(parseLinkParams(q('from=katakata&back=#/nombor/masa')).chip).toEqual({ back: '#/nombor/masa' });
  });
  it('drops an unknown or hostile target', () => {
    for (const v of ['zh', 'EN', 'en ', '', 'ms,en', '<script>']) expect(parseLinkParams(q(`target=${encodeURIComponent(v)}`)).target).toBeUndefined();
  });
  it('drops a malformed topic', () => {
    for (const v of ['', 'a b', '../x', 'x'.repeat(41), '<b>']) expect(parseLinkParams(q(`topic=${encodeURIComponent(v)}`)).topic).toBeUndefined();
  });
  it('shows no chip unless from=katakata and back is allowed', () => {
    expect(parseLinkParams(q('back=%23%2Fkala%2Fms')).chip).toBeUndefined();
    expect(parseLinkParams(q('from=other&back=%23%2Fkala%2Fms')).chip).toBeUndefined();
    expect(parseLinkParams(q('from=katakata')).chip).toBeUndefined();
    expect(parseLinkParams(q('from=katakata&back=https%3A%2F%2Fevil.example%2F')).chip).toBeUndefined();
    expect(parseLinkParams(q('from=katakata&back=javascript%3Aalert(1)')).chip).toBeUndefined();
    expect(parseLinkParams(q('from=katakata&back=%23%2Fkala%252Fms')).chip).toBeUndefined();
  });
  it('ignores a bad concept but keeps the chip', () => {
    expect(parseLinkParams(q('from=katakata&back=%23%2Fjambatan&concept=%3Cb%3E')).chip).toEqual({ back: '#/jambatan' });
  });
});

describe('routes carry the link parameters', () => {
  it('lesson, Focus pack and episode routes read target', () => {
    expect(parseRoute('#/focus/ms-change?mode=2&topic=pairs&target=ms')).toMatchObject({ name: 'focus', pack: 'ms-change', mode: '2', topic: 'pairs', target: 'ms' });
    expect(parseRoute('#/focus/lesson/tenses-lesson?target=en')).toMatchObject({ name: 'focus', pack: 'lesson', unit: 'tenses-lesson', target: 'en' });
    expect(parseRoute('#/play/office/standup_update?target=ms&scene=a')).toMatchObject({ name: 'play', packId: 'office', episodeId: 'standup_update', sceneId: 'a', target: 'ms' });
  });
  it('a grammar round reads mode and topic together', () => {
    expect(parseRoute('#/focus/tenses?mode=2&topic=pp_ps')).toMatchObject({ name: 'focus', pack: 'tenses', mode: '2', topic: 'pp_ps' });
    expect(parseRoute('#/focus/tenses?mode=mix&topic=nope%20x')).toMatchObject({ mode: 'mix', topic: undefined });
  });
  it('plain routes are unchanged', () => {
    expect(parseRoute('#/focus/tenses?mode=3')).toEqual({ name: 'focus', pack: 'tenses', unit: undefined, mode: '3', target: undefined, topic: undefined });
    expect(parseRoute('#/play/a/b')).toMatchObject({ name: 'play', target: undefined });
    expect(parseRoute('#/').name).toBe('home');
  });
  it('the chip parameters do not change which screen opens', () => {
    expect(parseRoute('#/focus/tenses?from=katakata&back=%23%2Fkala%2Fms').name).toBe('focus');
    expect(parseLink('#/frameworks?from=katakata&concept=comparison&back=%23%2Fkonsep%2Fcomparison').chip).toEqual({ back: '#/konsep/comparison', concept: 'comparison' });
  });
});

describe('withoutTarget', () => {
  it('removes only target', () => {
    expect(withoutTarget('#/focus/lesson/x?target=ms')).toBe('#/focus/lesson/x');
    expect(withoutTarget('#/play/a/b?target=ms&scene=s')).toBe('#/play/a/b?scene=s');
    expect(withoutTarget('#/focus/t?mode=2')).toBe('#/focus/t?mode=2');
    expect(withoutTarget('#/focus/lesson/x?target=en&from=katakata&back=%23%2Fjambatan')).toBe('#/focus/lesson/x?from=katakata&back=%23%2Fjambatan');
  });
});

describe('«Play again, one level up» (#/play/…?up=1)', () => {
  it('goes there and back, and is off for any other link', () => {
    const at = href.play('office', 'standup_update', { up: true });
    expect(at).toBe('#/play/office/standup_update?up=1');
    expect(parseRoute(at)).toMatchObject({ name: 'play', packId: 'office', episodeId: 'standup_update', up: true });
    expect(parseRoute(href.play('office', 'standup_update'))).not.toHaveProperty('up');
  });
});
