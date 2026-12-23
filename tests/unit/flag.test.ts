// ⚑ reports to the teacher's sheet (src/feedback/sheet.ts, formpage.ts): what is sent, where, and the outbox.
import { beforeEach, describe, expect, it } from 'vitest';
import { buildReport, type FeedbackContext } from '../../src/feedback';
import { cleanReport, clip, FORM, flushOutbox, formBody, LIMITS, outboxCount, readOutbox, REPORT_FIELDS, sendReport, validForm, type FormConfig, type Report } from '../../src/feedback/sheet';
import { formId, parseFormPage } from '../../src/feedback/formpage';

class MemStorage {
  m = new Map<string, string>();
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null; }
  setItem(k: string, v: string) { this.m.set(k, String(v)); }
  removeItem(k: string) { this.m.delete(k); }
}

const form: FormConfig = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSabc_DEF-123/formResponse',
  entries: { who: 'entry.1', app: 'entry.2', where: 'entry.3', screen: 'entry.4', typed: 'entry.5', note: 'entry.6' },
};
const report: Report = { who: 'Teacher', app: 'Hanashishou v0.9.0', where: 'HS·en·office/a/b', screen: 'Hello\nWorld', typed: 'I goes', note: '[Wrong or unfair answer] x' };
const ctx: FeedbackContext = { screen: 'play', target: 'en', uiLang: 'ja', supportLang: 'ja', band: 2, version: '0.9.0', packId: 'office', episodeId: 'e1', sceneId: 's1' };

beforeEach(() => {
  (globalThis as unknown as { localStorage: MemStorage }).localStorage = new MemStorage();
});

describe('⚑ report', () => {
  it('is built from the feedback context, one fact per column, with no name', () => {
    const r = buildReport(ctx, 'answer', '  wrong  ', { kind: 'choice', text: 'Sure thing' }, 'Student', { screen: 'Screen text', typed: 'typed' });
    expect(Object.keys(r).sort()).toEqual([...REPORT_FIELDS].sort());
    expect(r.who).toBe('Student');
    expect(r.app).toBe('Hanashishou v0.9.0');
    expect(r.where).toContain('office / e1 / s1');
    expect(r.where).toContain('learning en');
    expect(r.screen).toBe('Choice: "Sure thing"\nScreen text');
    expect(r.note).toBe('[Wrong or unfair answer] wrong');
  });

  it('clips long text and tidies spaces', () => {
    expect(clip('a  b \n\n\n\n c', 50)).toBe('a b\nc');
    expect(cleanReport({ ...report, screen: 'x'.repeat(5000) }).screen.length).toBe(LIMITS.screen);
  });

  it('posts only to a Google Forms formResponse address with entry fields', () => {
    expect(validForm(form)).toBe(true);
    expect(validForm({ ...form, action: 'https://evil.example/formResponse' })).toBe(false);
    expect(validForm({ ...form, action: 'https://docs.google.com/forms/d/e/abc/viewform' })).toBe(false);
    expect(validForm({ ...form, entries: { ...form.entries, note: 'note' } })).toBe(false);
    expect(validForm(null)).toBe(false);
    const body = formBody(report, form);
    expect(body.get('entry.1')).toBe('Teacher');
    expect(body.get('entry.4')).toBe('Hello\nWorld');
    expect([...body.keys()]).toHaveLength(6);
  });

  it('the shipped form config is the teacher\'s form', () => {
    expect(FORM).not.toBeNull();
    expect(validForm(FORM)).toBe(true);
  });
});

describe('⚑ outbox', () => {

  it('an empty flush at start-up does not hold back later sends', async () => {
    expect(await flushOutbox(form, async () => {})).toBe(0);
    const posts: string[] = [];
    expect(await sendReport(report, form, async (u) => void posts.push(u))).toBe('sent');
    expect(posts).toEqual([form.action]);
  });
  it('sends at once when online and leaves nothing behind', async () => {
    const posts: [string, URLSearchParams][] = [];
    const r = await sendReport(report, form, async (u, b) => void posts.push([u, b]));
    expect(r).toBe('sent');
    expect(posts).toHaveLength(1);
    expect(posts[0][0]).toBe(form.action);
    expect(outboxCount()).toBe(0);
  });

  it('keeps a report when offline and sends it later, oldest first', async () => {
    const fail = async () => { throw new TypeError('Failed to fetch'); };
    expect(await sendReport(report, form, fail)).toBe('queued');
    expect(await sendReport({ ...report, note: 'second' }, form, fail)).toBe('queued');
    expect(outboxCount()).toBe(2);
    const notes: string[] = [];
    expect(await flushOutbox(form, async (_u, b) => void notes.push(b.get('entry.6')!))).toBe(2);
    expect(notes).toEqual([report.note, 'second']);
    expect(readOutbox()).toEqual([]);
  });

  it('saves on the device when no form is set up', async () => {
    let posted = false;
    expect(await sendReport(report, null, async () => void (posted = true))).toBe('saved');
    expect(posted).toBe(false);
    expect(outboxCount()).toBe(1);
  });
});

describe('form page', () => {
  const page = (titles: string[]) =>
    `<script>var FB_PUBLIC_LOAD_DATA_ = [null,[null,[${titles.map((t, i) => `[${900 + i},${JSON.stringify(t)},null,1,[[${100 + i},null,0]]]`).join(',')}]]];</script>`;

  it('reads the entry number of each question by its title', () => {
    const f = parseFormPage(page(['Who', 'App', 'Where', 'On screen', 'Typed', 'Note']), 'https://docs.google.com/forms/d/e/1FAIpQLSabc/viewform?usp=sf_link');
    expect(f.action).toBe('https://docs.google.com/forms/d/e/1FAIpQLSabc/formResponse');
    expect(f.entries).toEqual({ who: 'entry.100', app: 'entry.101', where: 'entry.102', screen: 'entry.103', typed: 'entry.104', note: 'entry.105' });
  });

  it('says which questions are missing, and refuses a link that is not a form', () => {
    expect(() => parseFormPage(page(['Who', 'App']), 'https://docs.google.com/forms/d/e/x/viewform')).toThrow(/where, screen, typed, note/);
    expect(formId('https://example.com/forms')).toBeNull();
  });
});
