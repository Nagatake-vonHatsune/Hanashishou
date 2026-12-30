// The quick class (Sam, 29 Dec 2026), end to end on top of the built app. Home has the tile; length, pace, level and one button make a class
// whose minutes add up; a part is drawn again and one is changed to another kind; Start turns class view on; keys open steps and move on; the
// chip brings the teacher back; the cards show their answers and take marks; a reload keeps the place; the end lists what was done and what
// to go over; closing brings the phone view back. The next class differs. Then a class in Malay and in Japanese on a phone, and the setup in
// the three interface languages. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/quick-class.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4196;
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
  const voice = (lang) => ({ voiceURI: `fake-${lang}`, name: `Fake ${lang}`, lang, localService: true, default: lang === 'en-GB' });
  const voices = [voice('en-GB'), voice('ms-MY'), voice('ja-JP')];
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => voices, speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak() {} },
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
const hashIs = (page, h) => page.waitForFunction((x) => location.hash === x, h, { timeout: 10000 });
const shot = (page, name, fullPage = false) => (process.env.SHOTS_DIR ? page.screenshot({ path: path.join(SHOTS, `quick-${name}.png`), fullPage }) : null);
const choose = (page, name, value) => page.locator(`[data-choice="${name}"] [data-value="${value}"]`).click();
const kindsOf = (page) => page.getByTestId('quick-part').evaluateAll((els) => els.map((e) => e.dataset.kind));
const minutesOf = (page) => page.locator('.quick-part-head .muted').evaluateAll((els) => els.reduce((a, e) => a + parseInt(e.textContent.replace(/\D/g, ''), 10), 0));
const fits = async (page, what) => check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${what}: nothing runs off the side`);
/** Move to the first part of a kind on the timeline. */
const toPart = async (page, kinds, kind) => {
  await page.locator('[data-testid=quick-timeline] button').nth(kinds.indexOf(kind)).click();
  await page.locator(`[data-testid=quick-run][data-kind=${kind}]`).waitFor();
};
async function onboard(page) {
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await vis(page.getByTestId('comfort'))); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
  await page.getByTestId('start-first').waitFor();
}

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 720 } });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await onboard(page);

  // Home, then two taps and Start.
  await page.getByTestId('home-quick').click();
  await hashIs(page, '#/quick');
  await page.getByTestId('quick-setup').waitFor();
  const on = await page.locator('[data-testid=quick-setup] [aria-pressed=true]').evaluateAll((els) => els.map((e) => e.dataset.value));
  check(on.length === 5 && on[0] === '60' && on[1] === 'steady' && on[3] === 'any' && on[4] === 'balanced', `the setup starts on 60 minutes, steady, this learner's level, anything, a bit of everything (${on.join(', ')})`);
  await choose(page, 'minutes', 45);
  await choose(page, 'pace', 'brisk');
  await choose(page, 'level', 2);
  await shot(page, 'setup-1280x720');
  await page.getByTestId('quick-make').click();
  await hashIs(page, '#/quick/plan');
  await page.getByTestId('quick-plan').waitFor();
  let kinds = await kindsOf(page);
  check((await minutesOf(page)) === 45, 'the minutes of the parts add up to 45');
  check(kinds[0] === 'warmup' && kinds.at(-1) === 'check' && kinds.includes('speak'), `a warm-up, a check and speaking are in it (${kinds.join(', ')})`);
  await shot(page, 'plan-1280x720', true);

  // Draw a part again, and change what another one is.
  const act = kinds.indexOf('act');
  const stepsOf = (i) => page.getByTestId('quick-part').nth(i).locator('ul').innerText();
  const was = await stepsOf(act);
  await page.getByTestId('quick-part').nth(act).getByTestId('quick-another').click();
  await page.waitForFunction(([i, t]) => document.querySelectorAll('.quick-part')[i].querySelector('ul').innerText !== t, [act, was]);
  check((await kindsOf(page))[act] === 'act' && (await minutesOf(page)) === 45, '«Another one» gives another scene and keeps the minutes');
  const drill = kinds.indexOf('drill');
  await page.getByTestId('quick-part').nth(drill).getByTestId('quick-kind').selectOption('game');
  await page.waitForFunction((i) => document.querySelectorAll('.quick-part')[i].dataset.kind === 'game', drill);
  check(true, 'a drill can become a game');
  kinds = await kindsOf(page);

  // Start: the warm-up has its clock; keys open its step; the cards come back to the part.
  await page.getByTestId('quick-start').click();
  await page.locator('[data-testid=quick-run][data-kind=warmup]').waitFor();
  check(/⏱️ 0:0\d \/ 5:00/.test(await page.getByTestId('quick-clock').innerText()), 'the clock counts the warm-up against its 5 minutes');
  await shot(page, 'run-1280x720');
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-testid=quick-run][data-part="1"]').waitFor();
  check((await page.locator('[data-testid=quick-timeline] li.past').count()) === 1, '→ moves on and marks the warm-up done');

  // A role-play or a talk opens on its own screen in class view; the chip comes back to the same part.
  await toPart(page, kinds, 'act');
  await page.keyboard.press('1');
  await page.getByTestId('quick-chip').waitFor();
  check(/^#\/(roleplay|arena|play)\//.test(await page.evaluate(() => location.hash)), 'the first step opens on its own screen');
  await shot(page, 'act-1280x720');
  await page.getByTestId('quick-chip').click();
  await page.locator('[data-testid=quick-run][data-kind=act]').waitFor();
  check(true, 'the chip returns to the same part of the class');

  // The check's cards: → shows the answer first and then moves on; 2 marks a card to go over again.
  await toPart(page, kinds, 'check');
  await page.locator('[data-testid=quick-step][data-task=today]').click();
  await page.getByTestId('quick-cards').waitFor();
  check(!(await vis(page.getByTestId('quick-answer'))), 'a card asks before it tells');
  await shot(page, 'card-1280x720');
  await page.keyboard.press('ArrowRight');
  await page.getByTestId('quick-answer').first().waitFor();
  await shot(page, 'card-open-1280x720');
  await page.keyboard.press('2');
  await page.locator('[data-testid=quick-cards][data-card="1"]').waitFor();
  const total = Number((await page.getByTestId('quick-of').innerText()).split('/')[1]);
  for (let i = 1; i < total; i++) {
    await page.getByTestId('quick-good').click();
    if (i + 1 < total) await page.locator(`[data-testid=quick-cards][data-card="${i + 1}"]`).waitFor();
  }
  await page.locator('[data-testid=quick-run][data-kind=check]').waitFor();
  check((await page.locator('[data-testid=quick-step][data-task=today]').innerText()).includes(`✓ ${total} / ${total}`), `the part shows its ${total} cards as marked`);

  // A reload keeps the class; a class view step is in class view.
  await page.reload();
  await page.locator('[data-testid=quick-run][data-kind=check]').waitFor();
  check(true, 'a reload keeps the class and its place');
  await page.goto(`${URL}#/focus/tenses?mode=2`);
  await page.getByTestId('class-bar').waitFor();
  check(await vis(page.getByTestId('quick-chip')), 'class view is on while the class runs, with the chip on every step');
  await page.getByTestId('quick-chip').click();

  // The end.
  await page.getByTestId('quick-finish').click();
  await page.getByTestId('quick-done').waitFor();
  check((await page.locator('[data-testid=quick-covered] li').count()) >= 3, 'the end lists the parts that were done');
  check((await page.locator('[data-testid=quick-go-over] li').count()) === 1, 'the card marked 🔁 is there to go over next time');
  await shot(page, 'done-1280x720');
  await page.getByTestId('quick-close').click();
  await page.getByTestId('home-quick').waitFor();
  await page.goto(`${URL}#/focus/tenses?mode=2`);
  await page.waitForTimeout(600);
  check(!(await vis(page.getByTestId('class-bar'))) && !(await vis(page.getByTestId('quick-chip'))), 'closing the class brings the phone view back and takes the chip away');

  // The next class keeps the settings and is another class.
  await page.goto(`${URL}#/quick`);
  await page.getByTestId('quick-setup').waitFor();
  check((await page.locator('[data-choice=minutes] [aria-pressed=true]').getAttribute('data-value')) === '45', 'the next class starts from the last settings');
  await page.getByTestId('quick-make').click();
  await page.getByTestId('quick-plan').waitFor();
  const first = await page.locator('.quick-parts').innerText();
  await page.getByTestId('quick-other').click();
  await page.waitForFunction((t) => document.querySelector('.quick-parts').innerText !== t, first);
  check((await minutesOf(page)) === 45, '«Make a different class» makes another one of the same length');
  await page.goto(`${URL}#/quick/now`);
  await hashIs(page, '#/quick');
  check(true, 'an address inside a class that has not started goes to the start page');
  await page.goto(`${URL}#/class`);
  await page.getByTestId('class-quick').waitFor();
  check(true, 'the class lessons list links to it');

  // On a phone, in the other learnt languages, with every kind of card.
  await page.setViewportSize({ width: 390, height: 844 });
  for (const target of ['ms', 'ja']) {
    await page.goto(`${URL}#/settings`);
    await page.reload();
    await page.waitForTimeout(400);
    await page.evaluate(
      (t) =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open('hanashishou');
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const store = [...open.result.objectStoreNames][0];
            const tx = open.result.transaction(store, 'readwrite');
            const get = tx.objectStore(store).get('settings');
            get.onsuccess = () => tx.objectStore(store).put({ ...get.result, targetLang: t }, 'settings');
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
          };
        }),
      target,
    );
    await page.reload();
    await page.goto(`${URL}#/quick`);
    await page.getByTestId('quick-setup').waitFor();
    await fits(page, `${target} setup on a phone`);
    if (target === 'ms') await shot(page, 'setup-390x844', true);
    await choose(page, 'minutes', 120);
    await choose(page, 'focus', 'speaking');
    await page.getByTestId('quick-make').click();
    await page.getByTestId('quick-plan').waitFor();
    check((await minutesOf(page)) === 120, `${target}: two hours add up`);
    kinds = await kindsOf(page);
    check(kinds.includes('break'), `${target}: a long class has a break`);
    await fits(page, `${target} plan on a phone`);
    await page.getByTestId('quick-start').click();
    await page.getByTestId('quick-run').waitFor();
    await fits(page, `${target} run on a phone`);
    if (target === 'ja') await shot(page, 'run-ja-390x844', true);
    const seen = new Set();
    for (let i = 0; i < kinds.length; i++) {
      await page.locator('[data-testid=quick-timeline] button').nth(i).click();
      await page.locator(`[data-testid=quick-run][data-part="${i}"]`).waitFor();
      const cards = await page.locator('[data-testid=quick-step][data-kind=cards]').evaluateAll((els) => els.map((e) => [e.getAttribute('href'), e.dataset.task]));
      for (const [to, task] of cards) {
        if (seen.has(task)) continue;
        seen.add(task);
        await page.locator(`[data-testid=quick-step][href="${to}"]`).click();
        await page.getByTestId('quick-cards').waitFor();
        if (await vis(page.getByTestId('quick-secret'))) await page.getByTestId('quick-secret').click();
        if (await vis(page.getByTestId('quick-show'))) await page.getByTestId('quick-show').click();
        const text = await page.locator('.quick-card').innerText();
        check(!/\b(vocab|episode|scene|feature)\.[a-z_]|undefined/.test(text), `${target}: the ${task} card shows words, not keys`);
        await fits(page, `${target} ${task} card on a phone`);
        await shot(page, `card-${target}-${task}-390x844`);
        await page.goBack();
        await page.getByTestId('quick-run').waitFor();
      }
    }
    // The plan can be looked at during the class; the last part finishes it.
    await page.getByTestId('quick-see-plan').click();
    await page.getByTestId('quick-start').click();
    await page.getByTestId('quick-finish').click();
    await page.getByTestId('quick-close').click();
  }

  // The interface in Japanese and Malay.
  for (const lang of ['ja', 'ms']) {
    await page.goto(`${URL}#/`);
    await page.locator('.lang-switch .chip').nth(['en', 'ja', 'ms'].indexOf(lang)).click();
    await page.goto(`${URL}#/quick`);
    await page.getByTestId('quick-setup').waitFor();
    const text = await page.getByTestId('quick-setup').innerText();
    check(!/quick\./.test(text) && !text.includes('Make the class'), `the setup is in ${lang}`);
    await fits(page, `the ${lang} setup on a phone`);
    await shot(page, `setup-ui-${lang}-390x844`, true);
  }
  check(!errors.length, `no script errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
} catch (e) {
  failures.push(e.message);
  console.log(`  ✗ ${e.stack}`);
  for (const [i, p] of browser.contexts().flatMap((c) => c.pages()).entries()) {
    console.log(`  at ${p.url()}`);
    await p.screenshot({ path: path.join('test-results', `quick-class-failure-${i}.png`) }).catch(() => undefined);
  }
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.log(`\nquick-class: ${failures.length} failed`);
  process.exit(1);
}
console.log('\nquick-class: all passed');
process.exit(0);
