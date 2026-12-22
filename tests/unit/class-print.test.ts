// Class lesson booklets (Sam, 22 Dec 2026: «print out the lesson ala Cikgu Sensai»): every English episode reads onto paper scene by
// scene; the ink reader keeps the main path, groups the replies with their level and tone, and prints first branches; a booklet's
// draws are the same for a version and differ between versions; the print routes parse.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { boldRuns, optionOrder, paperExam, paperGrammar, parsePrintArg, printArg, printSeed, seeded, unbracket } from '../../src/classlesson/booklet';
import { inkToPaper, resolveInline } from '../../src/classlesson/paper';
import { href, parseRoute } from '../../src/app/hooks';
import type { GrammarPack } from '../../src/focus/types';
import type { ExamBank } from '../../src/exam/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, p), 'utf8'));

const SAMPLE = `VAR band = 2
=== s1_hello ===
{mem_met != "":
  Ali: Hello again!
- else:
  Ali: Hi, I'm Ali. #explain: x
}
{stopping:
- You wait. #loop: a
- You wait again.
}
* {band <= 2} [Hi! I'm Ken. #tone: warm #lvl: 1 #speak]
* {band >= 3} [Hello, nice to meet you. I'm Ken. #tone: warm #lvl: 3]
* [What? #tone: blunt #lvl: 1]
  Ali: Sorry?
  -> s1_hello
-
Build it. #game: sentence_builder:x
{rel_ali >= 1: Ali: Great!|Ali: OK.}
=== s2_check ===
Which gate? #recall: gate
* [Gate 2]
  -> s2_check
+ [Gate 12 #correct]
  Right.
`;

describe('episodes on paper', () => {
  it('keeps the main path, groups replies with level and tone, and prints first branches', () => {
    const [a, b] = inkToPaper(SAMPLE);
    expect(a.id).toBe('s1_hello');
    expect(a.lines[0]).toEqual({ t: 'say', who: 'Ali', text: "Hi, I'm Ali." });
    expect(a.lines[1]).toEqual({ t: 'narr', text: 'You wait.' });
    expect(a.lines[2]).toEqual({
      t: 'reply',
      options: [
        { text: "Hi! I'm Ken.", lvl: 1, tone: 'warm' },
        { text: "Hello, nice to meet you. I'm Ken.", lvl: 3, tone: 'warm' },
        { text: 'What?', lvl: 1, tone: 'blunt', loops: true },
      ],
    });
    expect(a.lines.some((l) => l.t === 'narr' && /Build it/.test(l.text))).toBe(false);
    expect(a.lines[a.lines.length - 1]).toEqual({ t: 'say', who: 'Ali', text: 'Great!' });
    expect(b.lines[1]).toEqual({ t: 'recall', options: [{ text: 'Gate 2', loops: true }, { text: 'Gate 12', correct: true }] });
  });
  it('resolves inline logic to its first branch, and a memory callback to its first-time branch', () => {
    expect(resolveInline('{rel_x >= 2: A|{rel_x >= 0: B|C}}')).toBe('A');
    expect(resolveInline('{a|b} c')).toBe('a c');
    expect(resolveInline('{mem_place != "": Back to {mem_place}!|Somewhere new.}')).toBe('Somewhere new.');
    expect(resolveInline('at {mem_place}')).toBe('at …');
  });
  it('every English episode of every pack reads onto paper, every scene, with no ink left in the text', () => {
    let episodes = 0;
    for (const id of fs.readdirSync(path.join(CONTENT, 'packs'))) {
      const pack = json(`packs/${id}/pack.json`);
      for (const ep of pack.chapters.flatMap((c: { episodes: unknown[] }) => c.episodes) as Array<{ id: string; story: string; scenes: Array<{ id: string }> }>) {
        const file = path.join(CONTENT, 'packs', id, 'story', 'en', `${ep.story}.ink`);
        if (!fs.existsSync(file)) continue;
        const scenes = inkToPaper(fs.readFileSync(file, 'utf8'), ep.scenes.map((s) => s.id));
        expect(scenes.map((s) => s.id), `${id}/${ep.id}`).toEqual(ep.scenes.map((s) => s.id));
        for (const s of scenes)
          for (const l of s.lines) {
            const text = l.t === 'reply' || l.t === 'recall' ? l.options.map((o) => o.text).join(' ') : l.text;
            expect(text, `${id}/${ep.id}/${s.id}`).not.toMatch(/[{}[\]#~]|->|<>/);
          }
        episodes++;
      }
    }
    expect(episodes).toBeGreaterThanOrEqual(70);
  });
});

describe('booklet draws', () => {
  it('a version draws the same paper every time; versions differ', () => {
    const id = 'daily-life/eating-out/1';
    expect(printSeed(id, 'A')).toBe(printSeed(id, 'A'));
    expect(new Set(['A', 'B', 'C'].map((v) => printSeed(id, v as 'A'))).size).toBe(3);
    const pack = json('focus/tenses.json') as GrammarPack;
    const a1 = paperGrammar(pack, 8, seeded(printSeed(id, 'A'))).map((x) => x.id);
    const a2 = paperGrammar(pack, 8, seeded(printSeed(id, 'A'))).map((x) => x.id);
    const b = paperGrammar(pack, 8, seeded(printSeed(id, 'B'))).map((x) => x.id);
    expect(a1).toEqual(a2);
    expect(b).not.toEqual(a1);
  });
  it('a grammar round on paper has 8 different items mixing the pack’s item types', () => {
    for (const f of ['tenses', 'prepositions', 'softening', 'articles', 'countables', 'in-on-at', 'present-perfect', 'sounds']) {
      const pack = json(`focus/${f}.json`) as GrammarPack;
      const items = paperGrammar(pack, 8, seeded(7));
      expect(items.length, f).toBe(8);
      expect(new Set(items.map((x) => x.id)).size, f).toBe(8);
      expect(new Set(items.map((x) => x.type)).size, f).toBe(new Set(pack.items.map((x) => x.type)).size);
    }
  });
  it('the exam check takes Part 5 questions from different sets', () => {
    const bank = json('exam/en/part5.json') as ExamBank;
    const qs = paperExam(bank, 6, seeded(3));
    expect(qs.length).toBe(6);
    expect(new Set(qs.map((q) => q.id)).size).toBe(6);
  });
  it('helpers', () => {
    const { order, answer } = optionOrder(4, seeded(1));
    expect(order[answer]).toBe(0);
    expect(unbracket('We will discuss [about] the plan.')).toEqual({ text: 'We will discuss about the plan.', wrong: 'about' });
    expect(boldRuns("Hi. **I'm calling** now.")).toEqual([{ text: 'Hi. ', bold: false }, { text: "I'm calling", bold: true }, { text: ' now.', bold: false }]);
  });
  it('parses the print routes', () => {
    expect(parsePrintArg(undefined)).toEqual({ kind: 'student', version: 'A' });
    expect(parsePrintArg('teacher-b')).toEqual({ kind: 'teacher', version: 'B' });
    expect(parsePrintArg('teacher-z')).toBeNull();
    expect(printArg('student', 'A')).toBe('student');
    expect(printArg('teacher', 'C')).toBe('teacher-c');
    expect(parseRoute(href.classPrint('daily-life/eating-out/1'))).toEqual({ name: 'class', id: 'daily-life/eating-out/1', print: '' });
    expect(parseRoute(href.classPrint('daily-life/eating-out/1', 'teacher-b'))).toEqual({ name: 'class', id: 'daily-life/eating-out/1', print: 'teacher-b' });
    expect(parseRoute(href.classLesson('daily-life/eating-out/1'))).toEqual({ name: 'class', id: 'daily-life/eating-out/1' });
  });
});
