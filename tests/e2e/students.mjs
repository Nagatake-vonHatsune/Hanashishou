// Student profiles, a class with its record, and the reports (Sam, 29 Dec 2026), end to end on the built app: two students are added; a class
// with one of them is started, taught (a class-view grammar round, a story, a quiz) and ended; its report is read and saved as PDF and Excel
// with empty file properties; the other student and the device's own learner are unchanged; the class goes to Kata-Kata by link and one comes
// back; the students screens fit a phone. Names are invented. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/students.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4189;
const URL = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS_DIR ?? 'test-results';
fs.mkdirSync(SHOTS, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'hs-students-'));

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

const failures = [];
const check = (cond, msg) => {
  if (!cond) failures.push(msg);
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
};
const errors = [];
const read = (page, db, store, key) =>
  page.evaluate(
    ([d, s, k]) =>
      new Promise((resolve) => {
        const open = indexedDB.open(d);
        open.onsuccess = () => {
          const g = open.result.transaction(s).objectStore(s).get(k);
          g.onsuccess = () => (open.result.close(), resolve(g.result));
        };
      }),
    [db, store, key],
  );
const kept = (page, key) => read(page, 'hanashishou-students', 'kv', key);
const mine = (page, key) => read(page, 'hanashishou', 'profile', key);
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
async function download(page, what) {
  const [d] = await Promise.all([page.waitForEvent('download'), (typeof what === 'string' ? page.getByTestId(what) : what).click()]);
  const p = path.join(TMP, d.suggestedFilename());
  await d.saveAs(p);
  return p;
}
const shot = async (page, name) => {
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, `students-${name}.png`), fullPage: true });
};
const to = (page, hash) => page.evaluate((h) => (location.hash = h), hash);

const browser = await chromium.launch();
let page;
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, acceptDownloads: true });
  page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await page.getByTestId('comfort').isVisible().catch(() => false)); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
  await page.getByTestId('home-students').waitFor();
  check((await page.getByTestId('home-who').count()) === 0 && (await page.getByTestId('rec-bar').count()) === 0, 'one learner on the device: Home is as before, with a Students tile');
  check((await page.getByTestId('home-students-top').getAttribute('href')) === '#/students', '👥 at the top of Home leads to the students before there is one');

  // Two students.
  await page.getByTestId('home-students').click();
  for (const [name, lang, band] of [['Student A', 'en', 1], ['Student B', 'ms', 3]]) {
    await page.getByTestId('student-add').click();
    await page.getByTestId('student-name').fill(name);
    await page.getByTestId(`student-lang-${lang}`).click();
    await page.getByTestId(`student-band-${band}`).click();
    await page.getByTestId('student-save').click();
    await page.getByTestId('student-row').filter({ hasText: name }).waitFor();
  }
  check((await page.getByTestId('student-row').count()) === 3, 'two students are added beside the device’s own learner');
  check(await wide(page), 'the list fits a phone');
  await shot(page, 'list-390');
  const row = (name) => page.getByTestId('student-row').filter({ hasText: name });
  const idA = await row('Student A').getAttribute('data-id');
  const idB = await row('Student B').getAttribute('data-id');

  // Another learnt language by one tap, and back.
  await row('Student B').getByTestId('student-switch').click();
  await page.getByTestId('students-msg').waitFor();
  check((await mine(page, 'settings')).targetLang === 'ms', 'Student B learns Malay: the app switches with the student');
  await row('Student A').getByTestId('class-start').click();
  await page.getByTestId('rec-bar').waitFor();
  check((await page.getByTestId('rec-bar').innerText()).includes('Student A') && (await mine(page, 'settings')).targetLang === 'en', 'one tap starts a class with Student A, in English');
  await shot(page, 'class-on-390');

  // Class view on a laptop, nothing recorded for the learner: one right, one wrong then right, one shown by the teacher.
  await page.setViewportSize({ width: 1280, height: 720 });
  await to(page, '#/focus');
  await page.getByTestId('focus-view-class').click();
  await to(page, '#/focus/tenses?mode=mix');
  await page.locator('.focus-item').first().waitFor();
  let wrong = 0;
  for (let i = 0; i < 10 && (await page.locator('.focus-item').count()); i++) {
    const choose = page.getByTestId('focus-item-choose');
    if (await choose.count()) {
      if (wrong < 2) {
        await choose.locator('[data-testid=focus-option]:not([data-right])').first().click();
        wrong++;
      }
      await choose.locator('[data-testid=focus-option][data-right]').click();
    } else await page.keyboard.press('r');
    await page.getByTestId('focus-next').click();
    await page.waitForTimeout(60);
  }
  // A story, played to its first choices.
  await to(page, '#/play/daily-life/mamak_order');
  await page.locator('.play').waitFor();
  check(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'a story still fits the screen under the class bar');
  for (let i = 0, picked = 0; i < 200 && picked < 2; i++) {
    const c = page.locator('.choice:not([data-trap])').first();
    if (await c.isVisible().catch(() => false)) {
      await c.click();
      picked++;
    } else {
      const next = page.locator('[data-testid=continue], [data-testid=next-scene]').first();
      if (await next.isVisible().catch(() => false)) await next.click().catch(() => {});
    }
    await page.waitForTimeout(100);
  }
  // A checkpoint in class: one line with its result, and none of its questions.
  await to(page, '#/check');
  await page.getByTestId('lc-purpose-checkpoint').click();
  await page.getByTestId('lc-length-quick').click();
  await page.getByTestId('lc-aim-A2').click();
  await page.getByTestId('lc-start').click();
  for (let i = 0; i < 40; i++) {
    const q = page.getByTestId('lc-question');
    await page.locator('[data-testid=lc-question], [data-testid=lc-result]').first().waitFor();
    if (!(await q.count())) break;
    const id = await q.getAttribute('data-item');
    await page.getByTestId('lc-unsure').click();
    await page.waitForFunction((was) => document.querySelector('[data-testid=lc-result]') || (document.querySelector('[data-testid=lc-question]') && document.querySelector('[data-testid=lc-question]').getAttribute('data-item') !== was), id);
  }
  await page.getByTestId('lc-result').waitFor();
  await page.waitForTimeout(500);
  await page.reload();
  await page.getByTestId('rec-bar').waitFor();
  check(true, 'a reload carries the class on');
  await page.getByTestId('class-end').click();
  await page.getByTestId('class-page').waitFor();
  check((await page.getByTestId('rec-bar').count()) === 0, 'the bar is gone when the class ends');
  const rec = (await kept(page, `classes:${idA}`))[0];
  const round = rec.activities.find((a) => a.ref === 'focus:tenses');
  check(!!round && wrong > 0 && round.asked >= wrong && round.mistakes.length === wrong, `the grammar round is in the record (${round?.right} of ${round?.asked}, ${round?.mistakes.length} mistakes)`);
  check(rec.activities.some((a) => a.kind === 'episode'), 'so is the story');
  const lc = rec.activities.filter((a) => a.kind === 'check');
  check(lc.length === 1 && lc[0].result?.label?.en === 'A2: not yet' && lc[0].result.right === 0 && !lc[0].mistakes.length, 'the checkpoint is one line with its result, without its questions');
  check(!JSON.stringify(rec).includes('Student A'), 'the record holds no name');
  // Redo my mistakes keeps one entry for an idea, with the questions missed on it.
  const redo = (await mine(page, 'mistakes')).flatMap((m) => [`${m.focusPack}/${m.unitId}`, ...(m.missed ?? [])]);
  const lost = round.mistakes.filter((m) => !redo.includes(m.id.replace(/^focus:/, '')));
  check(!lost.length, `what the class got wrong is in Student A’s Redo my mistakes${lost.length ? `: not ${lost.map((m) => m.id).join(', ')} in ${redo.join(', ')}` : ''}`);

  // The report.
  await page.getByTestId('class-note').fill('Good start');
  await page.getByTestId('class-next').fill('The next scene');
  await page.getByTestId('class-next').blur();
  await page.waitForFunction(() => document.querySelector('[data-testid=report-view]').textContent.includes('The next scene'));
  // The reminder to save a copy.
  await page.locator('.copy-save').waitFor();
  check((await page.locator('.copy-card').innerText()).includes('yet: 1'), 'the class is in no saved copy yet, and its page says so');
  await shot(page, 'copy-reminder-1280');
  const first = JSON.parse(fs.readFileSync(await download(page, page.locator('.copy-save')), 'utf8'));
  await page.locator('.copy-card.done').waitFor();
  check(first.students.some((s) => s.classes.some((r) => r.next === 'The next scene')) && !(await page.locator('.copy-save').count()), 'one press saves the copy of everyone, and the reminder is over');
  await page.getByTestId('class-next').fill('The next scene again');
  await page.getByTestId('class-next').blur();
  await page.locator('.copy-save').waitFor();
  await download(page, page.locator('.copy-save'));
  await page.locator('.copy-card.done').waitFor();
  check(true, 'a note added later is not in that copy: the reminder is back until it is saved');
  await page.waitForFunction(() => document.querySelector('[data-testid=report-view]').textContent.includes('scene again'));
  const brief = await page.getByTestId('report-view').innerText();
  await page.getByTestId('report-detailed').click();
  await page.waitForFunction((n) => document.querySelector('[data-testid=report-view]').innerText.length !== n, brief.length);
  const detailed = await page.getByTestId('report-view').innerText();
  check(brief.includes('Good start') && detailed.length > brief.length, 'brief and detailed');
  await shot(page, 'class-detailed-1280');
  const pdf = fs.readFileSync(await download(page, 'report-pdf')).toString('latin1');
  check(pdf.startsWith('%PDF-') && !/\/(Info|Producer|Creator|Author|Metadata)\b/.test(pdf), 'the PDF is saved, with empty file properties');
  const xlsx = fs.readFileSync(await download(page, 'report-xlsx'));
  check(xlsx.subarray(0, 2).toString() === 'PK' && !xlsx.includes('docProps'), 'the Excel file is saved, with no properties in it');
  await page.getByTestId('report-lang-ja').click();
  await page.waitForFunction(() => document.querySelector('[data-testid=report-view]').innerText.includes('授業'));
  check((await page.getByTestId('report-view').innerText()).includes('授業') && fs.statSync(await download(page, 'report-pdf')).size > 3000, 'the report can be in Japanese while the app is in English');

  // Homework from what the class got wrong: a worksheet, and the set done on a phone that has never opened the app.
  const sheet = fs.readFileSync(await download(page, page.locator('.hw-sheet'))).toString('latin1');
  check(sheet.startsWith('%PDF-') && !/\/(Info|Producer|Creator|Author|Metadata)\b/.test(sheet), 'the homework worksheet is saved, with empty file properties');
  await page.locator('.hw-here:not([disabled])').click();
  await page.getByTestId('homework-run').locator('.hw-count').waitFor();
  const hwUrl = page.url();
  const student = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 } });
  const phone = await student.newPage();
  phone.on('pageerror', (e) => errors.push(e.message));
  await phone.goto(hwUrl);
  await phone.getByTestId('homework-run').locator('.hw-count').waitFor();
  check(!(await phone.locator('body').innerText()).includes('Student A'), 'the homework opens at once on a new phone, and holds no name');
  await shot(phone, 'homework-390');
  let n = 0;
  for (; n < 30 && (await phone.locator('.hw-count').count()); n++) {
    if (await phone.locator('.hw-option').count()) await phone.locator('.hw-option[data-right]').click();
    else if (await phone.locator('.hw-check').count()) {
      while (await phone.locator('.hw-bank .hw-tile').count()) await phone.locator('.hw-bank .hw-tile').first().click();
      await phone.locator('.hw-check').click();
    } else {
      await phone.locator('.hw-show').click();
      await phone.locator('.hw-yes').click();
      continue;
    }
    await phone.locator('.hw-next').click();
  }
  check(n > 0 && (await phone.locator('.hw-score').count()) === 1 && (await wide(phone)), `the set is done to the end (${n} questions), and fits the phone`);
  await student.close();
  await page.goBack();
  await page.getByTestId('class-page').waitFor();

  // To Kata-Kata, and classes from there.
  await context.route('https://katakata.vonhatsune.workers.dev/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>x</title>' }));
  const [there] = await Promise.all([context.waitForEvent('page'), page.getByTestId('class-send-link').click()]);
  await there.waitForURL(/class-in\?d=/);
  const packed = new globalThis.URL(there.url()).hash.split('d=')[1];
  const sent = JSON.parse(zlib.inflateSync(Buffer.from(packed.slice(1), 'base64url')).toString());
  check(packed[0] === 'z' && sent.records[0].id === rec.id && !JSON.stringify(sent).includes('Student A'), 'the link to Kata-Kata holds the class, after the #, and no name');
  await there.close();
  const link = (id) => `${URL}#/class-in?d=z${zlib.deflateSync(JSON.stringify({ kind: 'class-records', v: 1, records: [{ ...rec, id, app: 'katakata', sid: 'p-kk-test', lang: 'ms' }] })).toString('base64url')}`;
  await page.goto(link('c-kk-1'));
  await page.getByTestId('class-in').waitFor();
  check(!page.url().includes('d='), 'the class is taken out of the address');
  await page.getByTestId('class-in-add').filter({ hasText: 'Student B' }).click();
  await page.getByTestId('class-page').waitFor();
  await page.goto(link('c-kk-2'));
  await page.waitForFunction((id) => location.hash === `#/students/${id}/c-kk-2`, idB);
  await page.getByTestId('class-page').waitFor();
  check((await kept(page, `classes:${idB}`)).length === 2, 'the student is asked for once; the next class from Kata-Kata finds Student B by itself');

  // The student's page on a phone, and the others.
  await page.setViewportSize({ width: 390, height: 844 });
  await to(page, `#/students/${idA}`);
  await page.getByTestId('student-page').waitFor();
  await page.getByTestId('report-view').locator('.cr-report').waitFor();
  check((await page.getByTestId('class-item').count()) === 1 && (await wide(page)), 'the student’s page lists the class and fits a phone');
  await shot(page, 'student-390');
  const prog = path.basename(await download(page, 'report-pdf'));
  check(/^progress-report_Student-A_\d{4}-\d\d-\d\d\.pdf$/.test(prog), `the progress report is saved (${prog})`);
  const b = await kept(page, `profile:${idB}`);
  check(!Object.keys(b.scenes ?? {}).length && !(b.mistakes ?? []).length, 'Student B has nothing of Student A’s class');
  const me = await kept(page, 'profile:me');
  check(!Object.keys(me.scenes ?? {}).length && !(me.mistakes ?? []).length, 'nor has the device’s own learner');

  // A copy of everyone, then Student B is deleted.
  await to(page, '#/students');
  await page.getByTestId('students').waitFor();
  await page.waitForFunction(() => document.querySelector('[data-testid=students-copied]').textContent.includes('Last copy'));
  check((await page.locator('.copy-card').count()) === 0, 'every class taught here is in a copy, so the list only says when it was saved');
  const copy = JSON.parse(fs.readFileSync(await download(page, 'students-copy'), 'utf8'));
  check(copy.students.length === 3 && copy.students.some((s) => s.classes.length === 2), 'the copy has every student with their classes');
  // The switch on Home: with no class on it is two taps; with one on, the class ends first and stays with its own student.
  await to(page, '#/');
  await page.getByTestId('home-who').click();
  check((await page.getByTestId('home-switch-to').count()) === 3 && (await wide(page)), 'a tap on the name on Home opens the students, and they fit a phone');
  await shot(page, 'switch-390');
  const active = async () => (await kept(page, 'students')).active;
  const pick = (name) => page.getByTestId('home-switch-to').filter({ hasText: name }).click();
  const now = (name) => page.waitForFunction((n) => document.querySelector('[data-testid=home-who]')?.textContent.includes(n) && !document.querySelector('[data-testid=home-switch]'), name);
  await pick('Student B');
  await now('Student B');
  check((await active()) === idB && (await mine(page, 'settings')).targetLang === 'ms' && (await page.evaluate(() => location.hash)) === '#/', 'one more tap switches to Student B, in Malay, and Home stays');
  await page.getByTestId('home-who').click();
  await pick('Student A');
  await now('Student A');
  const had = { a: (await kept(page, `classes:${idA}`)).length, b: (await kept(page, `classes:${idB}`)).length };
  await to(page, '#/students');
  await row('Student A').getByTestId('class-start').click();
  await page.getByTestId('rec-bar').waitFor();
  await to(page, '#/focus/tenses?mode=mix');
  await page.locator('.focus-item').first().waitFor();
  if (await page.getByTestId('focus-item-choose').count()) await page.getByTestId('focus-item-choose').locator('[data-testid=focus-option][data-right]').click();
  else await page.keyboard.press('r');
  await page.getByTestId('focus-next').click(); // an answer counts once the round moves on
  await page.waitForTimeout(700);
  await to(page, '#/');
  await page.getByTestId('home-who').click();
  await pick('Student B');
  await page.getByTestId('home-switch-ends').waitFor();
  check((await active()) === idA && (await page.getByTestId('rec-bar').count()) === 1, 'with a class on, the switch asks first and nothing has changed yet');
  await page.getByTestId('home-switch-ends').click();
  await now('Student B');
  check((await page.getByTestId('rec-bar').count()) === 0 && (await active()) === idB, 'then the class ends and Student B is in use');
  const has = { a: (await kept(page, `classes:${idA}`)).length, b: (await kept(page, `classes:${idB}`)).length };
  check(has.b === had.b && has.a === had.a + 1 && !(await kept(page, 'class:open')), `the class stays with Student A (${JSON.stringify(had)} then ${JSON.stringify(has)})`);
  await page.getByTestId('home-who').click();
  await pick('Student A');
  await now('Student A');

  // Student A's progress out in a file, onto their own phone, and back; Student B's file on that phone is refused.
  const openFile = async (p, button, file) => {
    const [chooser] = await Promise.all([p.waitForEvent('filechooser'), p.getByTestId(button).click()]);
    await chooser.setFiles(file);
    await p.getByTestId('progress-in').waitFor();
  };
  await to(page, `#/students/${idA}`);
  const outA = await download(page, 'progress-save');
  await to(page, `#/students/${idB}`);
  await page.getByTestId('student-page').getByText('Student B').first().waitFor();
  const outB = await download(page, 'progress-save');
  check(/progress_Student-A_/.test(outA) && /progress_Student-B_/.test(outB) && !JSON.stringify(Object.keys(JSON.parse(fs.readFileSync(outA, 'utf8')))).includes('classes'), 'each student has a progress file, named after them and without class records');
  const own = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const theirs = await own.newPage();
  theirs.on('pageerror', (e) => errors.push(e.message));
  await theirs.goto(URL);
  await theirs.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await theirs.getByTestId('comfort').isVisible().catch(() => false)); i++) await theirs.getByTestId('comfort-next').click();
  await theirs.getByTestId('onboarding-done').click();
  const loadOn = async (file) => {
    await to(theirs, '#/settings');
    await theirs.getByTestId('backup-file').setInputFiles(file);
    await theirs.getByTestId('progress-in').waitFor();
  };
  await loadOn(outA);
  check((await theirs.getByTestId('progress-whose').innerText()).includes('Student A') && (await wide(theirs)), 'on the student’s phone the file says whose it is, and fits');
  await shot(theirs, 'progress-in-390');
  await theirs.getByTestId('progress-merge').click();
  await theirs.getByTestId('progress-undo').waitFor();
  await loadOn(outB);
  check((await theirs.getByTestId('progress-other').count()) === 1 && (await theirs.getByTestId('progress-merge').count()) === 0, 'another student’s file is not combined there');
  await theirs.getByTestId('progress-cancel').click();
  const home = await download(theirs, 'backup-save');
  await own.close();
  const did = JSON.parse(fs.readFileSync(home, 'utf8')); // what the student did at home
  did.data.vocab['e2e-home'] = { word: 'e2e-home', packId: 'daily-life', addedAt: Date.now(), srs: { ease: 2.5, interval: 1, reps: 1, due: Date.now(), lapses: 0 } };
  fs.writeFileSync(home, JSON.stringify(did));
  const wordsOf = async (id) => Object.keys(((await active()) === id ? await mine(page, 'vocab') : (await kept(page, `profile:${id}`)).vocab) ?? {});
  const wordsB = (await wordsOf(idB)).length;
  await to(page, '#/students');
  await openFile(page, 'progress-open', home);
  check((await page.locator('[data-testid=progress-to][aria-pressed=true]').getAttribute('data-id')) === idA, 'back with the teacher, the file finds Student A by itself');
  await page.locator(`[data-testid=progress-to][data-id="${idB}"]`).click();
  check((await page.getByTestId('progress-other').count()) === 1, 'choosing another student says so first');
  await page.locator(`[data-testid=progress-to][data-id="${idA}"]`).click();
  await shot(page, 'progress-back-390');
  await page.getByTestId('progress-merge').click();
  await page.getByTestId('progress-undo').waitFor();
  check((await wordsOf(idA)).includes('e2e-home') && (await wordsOf(idB)).length === wordsB && (await page.getByTestId('student-row').count()) === 3, 'what was done at home is in Student A’s progress, and nobody else’s');

  await to(page, `#/students/${idB}`);
  await page.getByTestId('student-delete').click();
  await page.getByTestId('student-delete-yes').click();
  await page.getByTestId('students').waitFor();
  check((await page.getByTestId('student-row').count()) === 2 && !(await kept(page, `classes:${idB}`)), 'deleting a student deletes their classes too');
  await to(page, '#/');
  await page.getByTestId('home-who').waitFor();
  check((await page.getByTestId('home-who').innerText()).includes('Student A'), 'Home says whose turn it is');
} catch (e) {
  failures.push(e.message);
  if (page) {
    await page.screenshot({ path: path.join('test-results', 'FAILED-students.png') }).catch(() => {});
    console.log(`  page at failure: ${await page.evaluate(() => location.hash.slice(0, 80) + ' | ' + document.body.innerText.slice(0, 500).replace(/\n+/g, ' / ')).catch(() => '?')}`);
  }
}
check(!errors.length, `no script errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
server.kill();
if (failures.length) {
  console.error(`\n${failures.length} failed:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log('\nstudents: all passed');
process.exit(0);
