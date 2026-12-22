import { chromium, devices } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
fs.mkdirSync('test-results', { recursive: true });
const server = spawn('npx', ['vite', 'preview', '--port', '4199', '--strictPort'], { stdio: 'inherit' });
await new Promise((r) => setTimeout(r, 4000));
const browser = await chromium.launch();
const put = (page, patch) => page.evaluate((patch) => new Promise((resolve, reject) => {
  const open = indexedDB.open('hanashishou');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => { const s = open.result.transaction('profile', 'readwrite').objectStore('profile'); const g = s.get('settings'); g.onsuccess = () => { const p = s.put({ ...(g.result ?? {}), ...patch }, 'settings'); p.onsuccess = () => resolve(); p.onerror = () => reject(p.error); }; };
}), patch);
try {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://localhost:4199/');
  await page.waitForTimeout(1500);
  await put(page, { firstRunDone: true, targetLang: 'ja', supportLang: 'en', furigana: 'on' });
  await page.reload();
  await page.waitForTimeout(1500);
  const go = async (hash, name) => { await page.evaluate((h) => (location.hash = h), hash); await page.waitForTimeout(1200); await page.screenshot({ path: `test-results/${name}.png`, fullPage: true }); console.log(name, await page.locator('ruby').count(), await page.locator('ruby ruby').count()); };
  await go('#/focus/ja-polite?mode=mix', 'kana-1-focus');
  await page.locator('[data-testid=focus-option]').first().click().catch(() => {});
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/kana-2-focus-answered.png', fullPage: true });
  await go('#/focus/lesson/ja-biz-calls', 'kana-3-lesson');
  await go('#/play/daily-life/grab_pickup', 'kana-3b-opener');
  await go('#/vocab', 'kana-4-vocab');
  await page.locator('button', { hasText: 'Developing' }).first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/kana-4b-vocab.png', fullPage: true });
  await page.locator('.btn.primary').first().click().catch(() => {});
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/kana-4c-quiz.png', fullPage: true });
  await go('#/check', 'kana-5-check');
  await page.getByTestId('lc-start').click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/kana-6-warmup.png', fullPage: true });
  await page.getByTestId('lc-warmup-done').click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/kana-7-question.png', fullPage: true });
  for (let i = 0; i < 40 && !(await page.locator('[data-testid=lc-option] ruby').count()); i++) {
    await page.getByTestId('lc-option').first().click({ timeout: 2000 }).catch(() => {});
    await page.getByTestId('lc-knew').click({ timeout: 300 }).catch(() => {});
    await page.locator('.btn.primary').first().click({ timeout: 200 }).catch(() => {});
    await page.waitForTimeout(150);
  }
  await page.screenshot({ path: 'test-results/kana-7b-options.png', fullPage: true });
  await go('#/focus/ja-emails', 'kana-8-emails');
  await page.locator('[data-testid=focus-mix], a.btn.primary, a.card').first().click().catch(() => {});
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/kana-8b-email.png', fullPage: true });
  await go('#/focus/ja-talk', 'kana-9-talk');
  await go('#/games', 'kana-10-games');
  console.log('page errors:', errors);
} finally { await browser.close(); server.kill(); }
