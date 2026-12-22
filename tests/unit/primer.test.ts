// First steps (SPEC 8.4): the chapter checks on content/primer/en and content/primer/ja, the "where next" titles the build adds,
// the route, and the progress kept on the device.

import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildPrimer, PRIMER_LIMITS } from '../../scripts/primer-content';
import { chaptersDone, primerRecords, recordChapter, suggestedChapter } from '../../src/primer/logic';
import { href, parseRoute } from '../../src/app/hooks';
import { update } from '../../src/store';
import type { PrimerChapterOut, PrimerIndex, PrimerMeta } from '../../src/primer/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');

function build(src = CONTENT) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'primer-'));
  const errors: string[] = [];
  const res = buildPrimer({ src, out, supportLangs: ['ja', 'ms'], err: (w, m) => errors.push(`${w}: ${m}`), warn: () => {} });
  const read = (lang: string) => ({
    index: JSON.parse(fs.readFileSync(path.join(out, 'primer', lang, 'index.json'), 'utf8')) as PrimerIndex,
    chapter: (id: string) => JSON.parse(fs.readFileSync(path.join(out, 'primer', lang, `${id}.json`), 'utf8')) as PrimerChapterOut,
  });
  return { errors, res, read, ...read('en') };
}

/** A copy of the content folder with one chapter changed, to test a check. */
function withChapter(file: string, change: (c: Record<string, unknown>) => void) {
  const src = fs.mkdtempSync(path.join(os.tmpdir(), 'primer-src-'));
  fs.cpSync(CONTENT, src, { recursive: true });
  const p = path.join(src, 'primer', 'en', file);
  const c = JSON.parse(fs.readFileSync(p, 'utf8'));
  change(c);
  fs.writeFileSync(p, JSON.stringify(c));
  return src;
}

describe('primer content', () => {
  const { errors, res, read, index, chapter } = build();
  const ja = read('ja');

  it('builds every chapter without errors', () => {
    expect(errors).toEqual([]);
    expect(res.chapters).toBe(20);
    expect(index.chapters.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('keeps each chapter short: phrases, patterns, a dialogue, practice and a speaking turn within the limits', () => {
    for (const m of index.chapters) {
      const c = chapter(m.id);
      expect(c.phrases.length).toBeGreaterThanOrEqual(PRIMER_LIMITS.phrases[0]);
      expect(c.phrases.length).toBeLessThanOrEqual(PRIMER_LIMITS.phrases[1]);
      expect(c.practice.length).toBeGreaterThanOrEqual(PRIMER_LIMITS.tasks[0]);
      expect(new Set(c.practice.map((t) => t.type)).size).toBeGreaterThanOrEqual(PRIMER_LIMITS.taskTypes);
      expect(c.dialogue.lines.length).toBeGreaterThanOrEqual(PRIMER_LIMITS.lines[0]);
      expect(c.talk.models.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('Japanese chapters match the English ones: ten, in the same order of topics, no shorter', () => {
    expect(ja.index.chapters.map((c) => c.id)).toEqual(index.chapters.map((c) => `ja-${c.id}`));
    for (const m of ja.index.chapters) {
      const c = ja.chapter(m.id);
      expect(c.phrases.length, m.id).toBeGreaterThanOrEqual(10);
      expect(c.practice.length, m.id).toBeGreaterThanOrEqual(8);
      expect(new Set(c.practice.map((t) => t.type)).size, m.id).toBeGreaterThanOrEqual(PRIMER_LIMITS.taskTypes);
      expect(Object.keys(c.ruby ?? {}).length, m.id).toBeGreaterThan(10);
      for (const t of [c.goal, ...c.phrases.map((p) => p.gloss), ...c.dialogue.lines.map((l) => l.gloss), ...c.practice.map((p) => p.rule)]) {
        expect(t.en?.trim(), `${m.id}`).toBeTruthy();
        expect(t.ms?.trim(), `${m.id}: ${t.en}`).toBeTruthy();
      }
      expect(c.next.some((n) => n.kind === 'episode'), m.id).toBe(true);
    }
  });

  it('gives Japanese and Malay for every explanation, and strips the reviewers\' back-translations', () => {
    for (const m of index.chapters) {
      const c = chapter(m.id);
      for (const t of [c.title, c.summary, c.goal, ...c.phrases.map((p) => p.gloss), ...c.practice.map((p) => p.rule)]) {
        expect(t.ja?.trim(), `${m.id}: ${t.en}`).toBeTruthy();
        expect(t.ms?.trim(), `${m.id}: ${t.en}`).toBeTruthy();
      }
      expect(JSON.stringify(c)).not.toContain('ja_en');
    }
  });

  it('leads every chapter into a real episode, with its title in all three languages', () => {
    for (const m of index.chapters) {
      const c = chapter(m.id);
      const eps = c.next.filter((n) => n.kind === 'episode');
      expect(eps.length, m.id).toBeGreaterThan(0);
      for (const n of c.next) {
        expect(n.title.en, `${m.id} ${n.pack}`).toBeTruthy();
        expect(n.title.ja, `${m.id} ${n.pack}`).toBeTruthy();
        expect(n.title.ms, `${m.id} ${n.pack}`).toBeTruthy();
        expect(n.icon).toBeTruthy();
      }
    }
  });

  it('fails the build for a link to an episode that does not exist', () => {
    const src = withChapter('01-hello.json', (c) => ((c.next as unknown[]).push({ kind: 'episode', pack: 'office', episode: 'no_such_episode' })));
    expect(build(src).errors.join('\n')).toMatch(/no episode "no_such_episode"/);
  });

  it('fails the build for an unknown Focus topic, a missing translation or a frame without a gap', () => {
    const src = withChapter('02-me.json', (c) => {
      (c.next as unknown[]).push({ kind: 'focus', pack: 'articles', topic: 'nope' });
      (c.goal as Record<string, string>).ms = '';
      (c.patterns as { frame: string }[])[0].frame = "I'm from Japan.";
    });
    const e = build(src).errors.join('\n');
    expect(e).toMatch(/no topic "nope"/);
    expect(e).toMatch(/goal needs ms text/);
    expect(e).toMatch(/frame needs exactly one ___/);
  });
});

describe('Japanese chapter checks', () => {
  it('fails the build for a kanji with no reading', () => {
    const src = fs.mkdtempSync(path.join(os.tmpdir(), 'primer-ja-'));
    fs.cpSync(CONTENT, src, { recursive: true });
    const p = path.join(src, 'primer', 'ja', '01-ja-hello.json');
    const c = JSON.parse(fs.readFileSync(p, 'utf8'));
    c.phrases[0].text = '今日は。';
    fs.writeFileSync(p, JSON.stringify(c));
    expect(build(src).errors.join('\n')).toMatch(/no reading for 今日/);
  });
});

describe('primer route and progress', () => {
  beforeEach(() => update('focus', () => ({ units: {}, drafts: {} })));
  const meta = (id: string, order: number): PrimerMeta => ({ id, order, icon: '', title: { en: id }, summary: { en: '' }, phrases: 0, tasks: 0 });
  const chapters = [meta('b', 2), meta('a', 1), meta('c', 3)];

  it('parses #/primer and #/primer/<id>, and builds the same links', () => {
    expect(parseRoute('#/primer')).toEqual({ name: 'primer', chapter: undefined });
    expect(parseRoute('#/primer/hello')).toEqual({ name: 'primer', chapter: 'hello' });
    expect(href.primer()).toBe('#/primer');
    expect(href.primer('time')).toBe('#/primer/time');
  });

  it('keeps the best score and suggests the first chapter not yet finished', () => {
    expect(suggestedChapter(chapters, primerRecords())?.id).toBe('a');
    recordChapter('a', 5, 8);
    recordChapter('a', 3, 8);
    expect(primerRecords().a).toMatchObject({ best: 5, total: 8 });
    expect(suggestedChapter(chapters, primerRecords())?.id).toBe('b');
    expect(chaptersDone(chapters, primerRecords())).toBe(1);
  });

  it('records nothing in class view unless the Record switch is on', () => {
    expect(recordChapter('a', 8, 8, { record: false })).toBeUndefined();
    expect(primerRecords().a).toBeUndefined();
  });
});
