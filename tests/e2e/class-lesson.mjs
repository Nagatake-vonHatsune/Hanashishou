// Class lessons (Sam, 22 Dec 2026), end to end on top of the built app, on a laptop-sized screen with keys only where a clicker
// would do: Home has the tile; #/class lists lessons by setting; a lesson shows seven timed parts with a clock, turns class view
// on, opens the episode from its step and the chip brings the teacher back to the same part; → moves on and marks the part done;
// the Focus lesson step opens in class view; the last part offers to finish; the booklet prints a student copy without answers and
// a teacher copy of the same version with them. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/class-lesson.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4183;
const URL = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS_DIR ?? 'test-results';
fs.mkdirSync(SHOTS, { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

function initScript() {
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voice = { voiceURI: 'fake', name: 'Fake', lang: 'en-GB', localService: true, default: true };
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => [voice], speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak() {} },
  });
}

const failures = [];
const check = (cond, msg) => {
  if (!cond) {
    failures.push(msg);
    console.log(`  ✗ ${msg}`);
  } else console.log(`  ✓ ${msg}`);
};
const vis = (loc) => loc.isVisible().catch(() => false);
const hash = (page) => page.evaluate(() => location.hash);

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 720 } });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await vis(page.getByTestId('comfort'))); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
  await page.getByTestId('start-first').waitFor();

  check(await vis(page.getByTestId('home-class')), 'Home has the Class lessons tile');
  await page.getByTestId('home-class').click();
  await page.getByTestId('class-lessons').waitFor();
  const items = page.getByTestId('class-item');
  await items.first().waitFor();
  const n = await items.count();
  check(n >= 20, `the list has a lesson for every part of every chapter (${n})`);
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'class-list-1280x720.png') });

  await page.locator('[data-testid=class-item][data-id="daily-life/eating-out/1"]').click();
  await page.getByTestId('class-lesson').waitFor();
  check((await page.locator('[data-testid=class-timeline] li').count()) === 7, 'seven parts on the timeline');
  check(/⏱️ 0:0\d \/ 10:00/.test(await page.getByTestId('class-clock').innerText()), 'the clock counts the warm-up against its 10 minutes');
  check((await page.getByTestId('class-lesson').getAttribute('data-stage')) === 'warmup', 'the lesson opens on the warm-up');
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'class-lesson-warmup-1280x720.png') });

  // → moves on to episode 1 and marks the warm-up done.
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-testid=class-lesson][data-stage=episodeA]').waitFor();
  check((await page.locator('[data-testid=class-timeline] li.past').count()) === 1, 'the warm-up is marked done');
  // Its step opens the episode; the chip comes back to the same part.
  await page.keyboard.press('1');
  await page.waitForFunction(() => location.hash.startsWith('#/play/daily-life/mamak_order'));
  await page.getByTestId('class-chip').waitFor();
  check(true, 'episode 1 opens from its step, with a chip back to the lesson');
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'class-episode-chip-1280x720.png') });
  await page.getByTestId('class-chip').click();
  await page.locator('[data-testid=class-lesson][data-stage=episodeA]').waitFor();
  check((await hash(page)) === '#/class/daily-life/eating-out/1', 'the chip returns to the lesson, on episode 1');

  // The Focus lesson step opens in class view.
  await page.locator('[data-testid=class-timeline] button[data-stage=lesson]').click();
  await page.locator('[data-testid=class-lesson][data-stage=lesson]').waitFor();
  await page.getByTestId('class-step').first().click();
  await page.getByTestId('lesson').waitFor({ timeout: 10000 });
  check(await vis(page.getByTestId('class-bar')), 'the Focus lesson opens in class view');
  await page.getByTestId('class-chip').click();
  await page.getByTestId('class-lesson').waitFor();

  // The last part offers to finish; finishing forgets the place.
  await page.locator('[data-testid=class-timeline] button[data-stage=check]').click();
  await page.getByTestId('class-finish').waitFor();
  await page.getByTestId('class-finish').click();
  await page.getByTestId('class-lessons').waitFor();
  check(!(await vis(page.getByTestId('class-continue'))), 'after finishing, the list offers no lesson to continue');

  // The booklet (Sam, 22 Dec 2026: «print out the lesson ala Cikgu Sensai»): a student copy without answers, a teacher copy of the
  // same version with the answers and the key, version B another paper.
  await page.goto(`${URL}#/class/daily-life/eating-out/1/print`);
  await page.getByTestId('class-print').waitFor();
  await page.locator('.cp-section').first().waitFor({ timeout: 10000 });
  check((await page.locator('.cp-section').count()) === 7, 'the student booklet has a section for each of the seven parts');
  check((await page.locator('.cp-right').count()) === 0 && (await page.getByTestId('classprint-key').count()) === 0, 'the student booklet has no answers and no key');
  check((await page.locator('.cp-script .cp-turn').count()) > 3, 'the episodes are printed as scripts with reply turns');
  check((await page.locator('.cp-roleplay').count()) > 0 && (await page.locator('.cp-roleplay').count()) === (await page.locator('.cp-episode').count()), 'each episode is followed by its role-play on paper');
  check((await page.locator('.cp-name .cp-field').count()) === 3, 'the student booklet has name, class and date lines');
  const studentQs = await page.locator('.cp-q').allInnerTexts();
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'class-print-student-1280x720.png'), fullPage: true });
  await page.locator('.cp-controls button[data-kind=teacher]').click();
  await page.getByTestId('classprint-key').waitFor();
  check((await page.locator('.cp-right').count()) > 0, 'the teacher booklet marks the answers');
  check(JSON.stringify(await page.locator('.cp-q').allInnerTexts()) === JSON.stringify(studentQs), 'the teacher booklet asks the same questions as the student copy');
  check((await hash(page)) === '#/class/daily-life/eating-out/1/print/teacher', 'the teacher booklet has its own address');
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'class-print-teacher-1280x720.png'), fullPage: true });
  await page.locator('.cp-controls button[data-version=B]').click();
  await page.locator('.cp-paper[data-version=B] .cp-section').first().waitFor();
  check(JSON.stringify(await page.locator('.cp-q').allInnerTexts()) !== JSON.stringify(studentQs), 'version B is another paper');
  await page.goto(`${URL}#/class/daily-life/eating-out/1`);
  await page.getByTestId('class-lesson').waitFor();
  check(await vis(page.getByTestId('class-print-link')), 'a lesson links to its booklet');
  await page.goto(`${URL}#/class`);
  await page.getByTestId('class-lessons').waitFor();

  // Phone held sideways.
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator('[data-testid=class-item]').nth(3).click();
  await page.getByTestId('class-lesson').waitFor();
  const wide = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  check(wide, 'nothing is wider than a phone held sideways');
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, 'class-lesson-844x390.png') });

  // Malay and Japanese: the same lessons on their own content, with their own exam practice for the exit check and their own booklet.
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const [target, talk] of [['ms', 'ms-talk-food-stall'], ['ja', 'ja-talk-food']]) {
    await page.evaluate(() => (location.hash = '#/settings'));
    await page.locator('[data-option=targetLang] button').nth(target === 'ja' ? 1 : 2).click();
    await page.evaluate(() => (location.hash = '#/class/daily-life/eating-out/1'));
    await page.getByTestId('class-lesson').waitFor();
    await page.locator('[data-testid=class-timeline] button[data-stage=talk]').click();
    await page.waitForFunction(() => /[^\s🗣️]/u.test((document.querySelector('[data-testid=class-step][data-kind=talk]')?.textContent ?? '').replace(/^\s*1/, '')));
    check((await page.getByTestId('class-step').first().getAttribute('href')) === `#/focus/${target}-talk/${talk}`, `[${target}] the talk card is ${talk}, with its name`);
    await page.getByTestId('class-step').first().click();
    await page.getByTestId('focus-talk').waitFor({ timeout: 10000 });
    await page.getByTestId('class-chip').click();
    await page.locator('[data-testid=class-timeline] button[data-stage=check]').click();
    await page.locator('[data-testid=class-lesson][data-stage=check]').waitFor();
    const step = page.getByTestId('class-step').first();
    check((await step.getAttribute('data-kind')) === 'exam', `[${target}] the exit check is exam practice`);
    check(!/TOEIC|Part 5/.test(await page.getByTestId('class-lesson').innerText()), `[${target}] and names no English exam`);
    await step.click();
    await page.getByTestId('exam-question').first().waitFor({ timeout: 10000 });
    check((await page.getByTestId('exam-question').first().innerText()).length > 5, `[${target}] and it opens`);
    await page.getByTestId('class-chip').click();
    await page.getByTestId('class-lesson').waitFor();
    if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, `class-lesson-${target}.png`) });
    check(await vis(page.getByTestId('class-print-link')), `[${target}] the lesson links to its booklet`);
    await page.goto(`${URL}#/class/daily-life/eating-out/1/print/teacher`);
    await page.getByTestId('classprint-key').waitFor({ timeout: 10000 });
    check((await page.locator('.cp-section').count()) === 7 && (await page.locator('.cp-section').evaluateAll((xs) => xs.every((x) => x.querySelectorAll('li').length > 0))), `[${target}] the booklet has all seven parts, none empty`);
    check((await page.locator('.cp-roleplay').count()) === (await page.locator('.cp-episode').count()), `[${target}] each episode is followed by its role-play`);
    check((await page.locator('.cp-paper').getAttribute('lang')) === target && (await page.locator('.cp-say').count()) > 10, `[${target}] the scripts are printed, in the language of the class`);
    if (target === 'ja') {
      check((await page.locator('.cp-paper ruby').count()) > 100, '[ja] small kana over the kanji');
      await page.getByTestId('classprint-kana').click();
      check((await page.locator('.cp-paper ruby').count()) === 0, '[ja] one tap prints it without them');
    }
  }

  check(errors.length === 0, `no page errors (${errors.join(' | ')})`);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.log(`\n${failures.length} failed`);
  process.exit(1);
}
console.log('\nclass lessons: all passed');
