// ⚑ flag (Sam, 22 Dec 2026), end to end on the built app: the flag is on every screen; one tap captures the screen and
// opens the feedback sheet, which says what is sent; Send posts the six fields to the teacher's Google Form (answered
// inside the page, nothing leaves the test); offline, the report waits on the device and goes out when the browser is back online;
// in a scene the report names the pack, episode and scene. Screenshots with SHOTS_DIR.
// Usage: npm run build && node tests/e2e/flag.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4186;
const URL = `http://localhost:${PORT}/`;
const SHOTS = process.env.SHOTS_DIR ?? 'test-results';
fs.mkdirSync(SHOTS, { recursive: true });
const form = JSON.parse(fs.readFileSync('content/feedback-form.json', 'utf8'));
const E = form.entries;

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
  if (!cond) failures.push(msg);
  console.log(`  ${cond ? '✓' : '✗'} ${msg}`);
};
const shot = (page, name) => (process.env.SHOTS_DIR ? page.screenshot({ path: path.join(SHOTS, `flag-${name}.png`) }) : null);

const putSettings = (page, patch) =>
  page.evaluate(
    (patch) =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('hanashishou');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const store = open.result.transaction('profile', 'readwrite').objectStore('profile');
          const get = store.get('settings');
          get.onsuccess = () => {
            const put = store.put({ ...(get.result ?? {}), ...patch }, 'settings');
            put.onsuccess = () => resolve();
            put.onerror = () => reject(put.error);
          };
        };
      }),
    patch,
  );

const browser = await chromium.launch();
const errors = [];
try {
  const context = await browser.newContext({ serviceWorkers: 'block', ...devices['iPhone 13'] });
  await context.addInitScript(initScript);
  // The form's address is answered inside the page (Playwright's routing does not see a no-cors POST): each post is
  // recorded in window.__flagPosts; window.__flagOffline makes it fail as an offline fetch does.
  await context.addInitScript(() => {
    const real = window.fetch.bind(window);
    window.__flagPosts = [];
    window.__flagOffline = false;
    window.fetch = (input, init) => {
      const url = String(input && input.url ? input.url : input);
      if (!url.startsWith('https://docs.google.com/')) return real(input, init);
      if (window.__flagOffline) return Promise.reject(new TypeError('Failed to fetch'));
      window.__flagPosts.push({ url, body: String(init && init.body), mode: init && init.mode });
      return Promise.resolve(new Response(null, { status: 200 }));
    };
  });
  const page = await context.newPage();
  const readPosts = async () => (await page.evaluate(() => window.__flagPosts || [])).map((x) => ({ ...x, body: new URLSearchParams(x.body) }));
  const setOffline = (v) => page.evaluate((v) => (window.__flagOffline = v), v);
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL);
  await page.getByTestId('comfort').waitFor({ timeout: 10000 });
  check(await page.getByTestId('flag-button').isVisible(), 'the flag shows during onboarding too');
  await putSettings(page, { firstRunDone: true, guideSeen: ['start', 'continue', 'choose', 'recall', 'predict', 'speak', 'end'] });
  await page.reload();
  await page.getByTestId('start-first').waitFor();

  console.log('Home: capture and send');
  const homeText = await page.locator('#app').innerText();
  await shot(page, 'home');
  await page.getByTestId('flag-button').click();
  const sheet = page.getByTestId('feedback-sheet');
  await sheet.waitFor();
  await shot(page, 'sheet');
  check((await sheet.innerText()).includes('No name'), 'the sheet says what is sent, and that no name is');
  check((await page.getByTestId('feedback-who-student').getAttribute('aria-checked')) === 'true', 'Student is picked at first');
  await page.getByTestId('feedback-who-teacher').click();
  await page.getByTestId('feedback-message').fill('The start button looks odd');
  await page.getByTestId('feedback-send').click();
  await page.getByTestId('feedback-sent').waitFor();
  let posts = await readPosts();
  check(posts.length === 1, 'Send posts one report');
  check(posts[0]?.mode === 'no-cors', 'as a no-cors form post');
  const b = posts[0]?.body;
  check(posts[0]?.url === form.action, "it goes to the teacher's form only");
  check(b?.get(E.who) === 'Teacher', 'Who: Teacher');
  check(/^Hanashishou v\d/.test(b?.get(E.app) ?? ''), 'App: name and version');
  check((b?.get(E.where) ?? '').startsWith('HS·en·home'), 'Where: the reference code of the screen');
  const screen = b?.get(E.screen) ?? '';
  check(screen.length > 20 && homeText.includes(screen.split('\n')[0]), 'On screen: the text of the screen behind the sheet');
  check(!screen.includes('Who is sending') && !screen.includes('⚑'), 'On screen leaves out the sheet and the flag');
  check((b?.get(E.note) ?? '').endsWith('The start button looks odd'), 'Note: the note, after its type');
  check([...(b?.keys() ?? [])].length === 6, 'nothing else is sent');
  await page.keyboard.press('Escape');
  await page.locator('.sheet-backdrop').click({ position: { x: 5, y: 5 } }).catch(() => {});

  console.log('Offline: kept, then sent');
  await setOffline(true);
  await page.getByTestId('flag-button').click();
  check((await page.getByTestId('feedback-who-teacher').getAttribute('aria-checked')) === 'true', 'the device remembers Teacher');
  await page.getByTestId('feedback-send').click();
  await page.getByTestId('feedback-sent').waitFor();
  check((await page.getByTestId('feedback-sent').innerText()).includes('online'), 'it says the report will go when back online');
  const waiting = await page.evaluate(() => JSON.parse(localStorage.getItem('hanashishou-flag-outbox') ?? '[]').length);
  check(waiting === 1, 'one report waits on the device');
  await setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.waitForFunction(() => !localStorage.getItem('hanashishou-flag-outbox'), null, { timeout: 5000 }).catch(() => {});
  posts = await readPosts();
  check(posts.length === 2, 'back online, the waiting report goes out');
  await page.locator('.sheet-backdrop').click({ position: { x: 5, y: 5 } });

  console.log('Scene: the report names the scene');
  await page.evaluate(() => (location.hash = '#/play/daily-life/mamak_order'));
  await page.getByTestId('flag-button').waitFor();
  await page.waitForTimeout(800);
  await shot(page, 'play');
  await page.getByTestId('flag-button').click();
  await sheet.waitFor();
  await page.getByTestId('feedback-send').click();
  await page.getByTestId('feedback-sent').waitFor();
  posts = await readPosts();
  check((posts.at(-1)?.body.get(E.where) ?? '').includes('daily-life / mamak_order /'), 'Where: pack, episode and scene');

  for (const [lang, label] of [['ja', 'この画面の問題を報告する'], ['ms', 'Laporkan masalah pada skrin ini']]) {
    await putSettings(page, { uiLang: lang });
    await page.evaluate(() => (location.hash = '#/'));
    await page.reload();
    await page.getByTestId('flag-button').waitFor();
    check((await page.getByTestId('flag-button').getAttribute('aria-label')) === label, `the flag is labelled in ${lang}`);
  }
  check(errors.length === 0, `no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
} catch (e) {
  failures.push(String(e));
  console.error(e);
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) {
  console.error(`\n${failures.length} failed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nflag: all passed');
