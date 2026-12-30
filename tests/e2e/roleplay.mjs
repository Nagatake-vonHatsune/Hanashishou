// Role-plays (Sam, 22 Dec 2026), end to end on the built app. Solo on a phone: the list, full aid with the voice speaking only
// inside a tap, no aid (heard, not written), help for one turn, the listening question with the talk hidden, the record and the
// next step offered; a classmate as the other person (the app stays silent). Class view on a laptop: keys only, both model lines,
// everything on one screen, nothing recorded. Japanese and Malay. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/roleplay.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const PORT = 4184;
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
  window.__said = [];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const voices = ['en-GB', 'ja-JP', 'ms-MY'].map((lang) => ({ voiceURI: lang, name: lang, lang, localService: true, default: lang === 'en-GB' }));
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: { getVoices: () => voices, speaking: false, pending: false, cancel() {}, addEventListener() {}, removeEventListener() {}, speak(u) { window.__said.push(u.text); } },
  });
}

const failures = [];
const check = (cond, msg) => {
  if (!cond) failures.push(msg);
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
};
const vis = (loc) => loc.isVisible().catch(() => false);
const errors = [];
const data = JSON.parse(fs.readFileSync('dist/content/en/roleplays/daily-life.json', 'utf8')).mamak_order;

const browser = await chromium.launch();
async function open(viewport) {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport });
  await context.addInitScript(initScript);
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 8000 });
  for (let i = 0; i < 8 && (await vis(page.getByTestId('comfort'))); i++) await page.getByTestId('comfort-next').click();
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
  await page.getByTestId('start-first').waitFor();
  return page;
}
const shot = async (page, name) => {
  if (process.env.SHOTS_DIR) await page.screenshot({ path: path.join(SHOTS, `roleplay-${name}.png`) });
};
const said = (page) => page.evaluate(() => window.__said.splice(0));
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
/** The settings saved on the device. */
const savedSettings = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const r = indexedDB.open('hanashishou');
        r.onsuccess = () => {
          const g = r.result.transaction('profile').objectStore('profile').get('settings');
          g.onsuccess = () => {
            r.result.close();
            resolve(g.result ?? {});
          };
        };
      }),
  );
/** Write a settings patch through the app's own store, then reload. The app may still be saving its own settings (the end
 *  of onboarding), which would undo the patch, so it is checked and written again if it did not stay. */
const settings = async (page, patch) => {
  for (let i = 0; i < 5; i++) {
    await writeSettings(page, patch);
    const now = await savedSettings(page);
    if (Object.entries(patch).every(([k, v]) => now[k] === v)) return;
  }
  throw new Error(`settings did not stay: ${JSON.stringify(patch)}`);
};
const writeSettings = async (page, patch) => {
  await page.evaluate(
    (p) =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open('hanashishou');
        r.onerror = () => reject(r.error);
        r.onsuccess = () => {
          const s = r.result.transaction('profile', 'readwrite').objectStore('profile');
          const g = s.get('settings');
          g.onsuccess = () => {
            s.put({ ...g.result, ...p }, 'settings').onsuccess = () => {
              r.result.close();
              resolve();
            };
          };
        };
      }),
    patch,
  );
  await page.reload();
};
const focusSection = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const r = indexedDB.open('hanashishou');
        r.onsuccess = () => {
          const g = r.result.transaction('profile').objectStore('profile').get('focus');
          g.onsuccess = () => {
            r.result.close();
            resolve(g.result ?? {});
          };
        };
      }),
  );

try {
  console.log('solo, on a phone');
  let page = await open({ width: 390, height: 844 });
  await page.getByTestId('home-roleplay').click();
  await page.getByTestId('roleplay-list').waitFor();
  await page.getByTestId('roleplay-item').first().waitFor();
  check((await page.getByTestId('roleplay-item').count()) >= 16, 'the list has a role-play for every Daily Life scene');
  await shot(page, 'list-phone');
  await page.locator('[data-id="daily-life/mamak_order"]').click();
  await page.getByTestId('rp-setup').waitFor();
  check(await vis(page.getByTestId('aid-picker')), 'the help level is picked before it starts');
  check((await said(page)).length === 0, 'nothing is spoken before a tap');
  await shot(page, 'setup-phone');

  await page.getByTestId('aid-full').click();
  await page.getByTestId('rp-start').click();
  await page.getByTestId('rp-turn').waitFor();
  check((await said(page)).join() === data.turns[0].them, 'the other person speaks when the learner taps Start');
  check((await page.getByTestId('rp-them').innerText()).includes(data.turns[0].them), 'full aid: their words are written');
  check((await vis(page.getByTestId('rp-keys'))) && (await vis(page.getByTestId('rp-line'))), 'full aid: key words and a whole line');
  await shot(page, 'full-phone');
  await page.getByTestId('rp-said').click();
  check((await page.getByTestId('rp-turn').getAttribute('data-turn')) === '1', 'full aid: one tap goes on to the next turn');
  check((await said(page)).join() === data.turns[1].them, 'and the other person answers');

  // Change to no aid in the middle.
  await page.locator('.rp-aid summary').click();
  await page.locator('.rp-aid [data-testid=aid-none]').click();
  check(!(await page.getByTestId('rp-them').innerText()).includes(data.turns[1].them), 'no aid: their words are heard, not written');
  check(!(await vis(page.getByTestId('rp-keys'))) && !(await vis(page.getByTestId('rp-line'))), 'no aid: only what to get across');
  check(!(await page.getByTestId('rp-goal').innerText()).includes(data.turns[1].goal.en), 'no aid: the goal is in the learner’s own language alone');
  await shot(page, 'none-phone');
  await page.getByTestId('rp-help').click();
  check((await vis(page.getByTestId('rp-keys'))) && !(await vis(page.getByTestId('rp-line'))), 'help with this one: key words first');
  await page.getByTestId('rp-said').click();
  check(await vis(page.getByTestId('rp-line')), 'after speaking, a way to say it shows');
  await shot(page, 'compare-phone');
  await page.getByTestId('rp-said').click();
  check(!(await vis(page.getByTestId('rp-keys'))), 'the extra help was for that turn only');
  await page.getByTestId('rp-show-text').click();
  check((await page.getByTestId('rp-them').innerText()).includes(data.turns[2].them), 'the words open on a tap');
  for (let i = 0; i < 20 && (await vis(page.getByTestId('rp-turn'))); i++) await page.getByTestId('rp-said').click();
  await page.getByTestId('rp-catch').waitFor();
  check((await page.locator('.rp-past').count()) === 0, 'the talk is hidden while the listening question waits');
  await shot(page, 'catch-phone');
  await page.locator('[data-testid=rp-option]:not([data-right])').first().click();
  check((await page.locator('.quiz-option.wrong').count()) === 1 && (await page.locator('.quiz-option.right').count()) === 1, 'a wrong pick shows the right answer');
  check((await page.locator('.rp-past').count()) === data.turns.length, 'and the talk opens to read or hear again');
  check(await wide(page), 'nothing is wider than the phone');
  await page.getByTestId('rp-finish').click();
  await page.getByTestId('rp-done').waitFor();
  let rec = (await focusSection(page)).roleplays?.['en:daily-life/mamak_order'];
  check(rec?.aid === 'full', 'the round counts at the most help used in it');
  await page.getByTestId('rp-well').click();
  await shot(page, 'done-phone');
  await page.getByTestId('rp-try').click();
  await page.getByTestId('rp-turn').waitFor();
  check((await vis(page.getByTestId('rp-keys'))) && !(await vis(page.getByTestId('rp-line'))), 'after a good round, the next one has less help');

  // A classmate plays the other person: the app stays silent and shows the lines to read out.
  await page.evaluate(() => (location.hash = '#/roleplay/daily-life/hotel_checkin'));
  await page.getByTestId('rp-person').click();
  await said(page);
  await page.getByTestId('rp-start').click();
  await page.getByTestId('rp-turn').waitFor();
  check((await said(page)).length === 0, 'with a classmate, the app does not speak');
  check(!(await vis(page.getByTestId('rp-show-text'))), 'and their lines are written for them to read');
  await page.context().close();

  console.log('in class, on a laptop');
  page = await open({ width: 1280, height: 720 });
  await settings(page, { focusView: 'class', aid: 'some' });
  await page.evaluate(() => (location.hash = '#/roleplay/daily-life/mamak_order'));
  await page.getByTestId('rp-tip').waitFor();
  check(await vis(page.getByTestId('class-bar')), 'class view with its bar and a teacher tip');
  await shot(page, 'setup-class');
  await page.keyboard.press('ArrowRight');
  await page.getByTestId('rp-turn').waitFor();
  check((await said(page)).join() === data.turns[0].them, '→ starts it and the voice speaks');
  await page.keyboard.press('p');
  check((await said(page)).join() === data.turns[0].them, 'P plays it again');
  await page.keyboard.press('ArrowRight');
  const lines = await page.getByTestId('rp-line').innerText();
  check(lines.includes(data.turns[0].easy) && lines.includes(data.turns[0].full), '→ shows both ways to say it');
  await shot(page, 'turn-class');
  const fits = await page.getByTestId('rp-said').evaluate((b) => b.getBoundingClientRect().bottom <= innerHeight);
  check(fits, 'the whole turn fits on the screen');
  await page.keyboard.press('ArrowRight');
  check((await page.getByTestId('rp-turn').getAttribute('data-turn')) === '1', '→ again goes on');
  await page.keyboard.press('ArrowLeft');
  check((await page.getByTestId('rp-turn').getAttribute('data-turn')) === '0', '← goes back');
  for (let i = 0; i < 20 && (await vis(page.getByTestId('rp-turn'))); i++) await page.keyboard.press('ArrowRight');
  await page.getByTestId('rp-catch').waitFor();
  await page.keyboard.press('1');
  check((await page.locator('.quiz-option.right').count()) === 1, '1 answers the listening question');
  await page.keyboard.press('ArrowRight');
  await page.getByTestId('rp-done').waitFor();
  check(!(await focusSection(page)).roleplays, 'a class run records nothing');

  for (const [lang, sample] of [['ja', 'ja'], ['ms', 'ms']]) {
    await settings(page, { focusView: 'personal', aid: 'full', targetLang: lang, supportLang: lang === 'ja' ? 'en' : 'ja' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => (location.hash = '#/roleplay/daily-life/mamak_order'));
    await page.getByTestId('rp-start').click();
    await page.getByTestId('rp-turn').waitFor();
    const want = JSON.parse(fs.readFileSync(`dist/content/${sample}/roleplays/daily-life.json`, 'utf8')).mamak_order.turns[0].them;
    check((await said(page)).includes(want), `${lang}: the other person speaks ${lang}`);
    if (lang === 'ja') check((await page.locator('.roleplay ruby').count()) > 0, 'ja: kanji have readings');
    check(await wide(page), `${lang}: nothing is wider than the phone`);
    await shot(page, `full-phone-${lang}`);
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
console.log('\nrole-plays: all passed');
