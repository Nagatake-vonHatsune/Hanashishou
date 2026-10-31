// Offline smoke test: build output served locally; first visit online installs the service worker, then the
// browser goes offline (airplane mode) and the whole Grab episode is played through to the Evaluator.
// Usage: npm run build && npm run test:e2e        (screenshots in test-results/)

import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 4179;
const URL = `http://localhost:${PORT}/`;
fs.mkdirSync('test-results', { recursive: true });

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((resolve, reject) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve());
  server.on('exit', (code) => reject(new Error(`preview exited ${code}`)));
  setTimeout(() => reject(new Error('preview did not start')), 20000);
});

const browser = await chromium.launch();
let failed = false;
let page;
try {
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: undefined });
  page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 1. First visit online: install the service worker and wait until it controls the page.
  await page.goto(URL);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.screenshot({ path: 'test-results/01-onboarding.png' });

  // 2. Airplane mode.
  await context.setOffline(true);
  const online = [];
  page.on('requestfailed', (r) => online.push(r.url()));
  await page.reload();
  await page.getByTestId('onboarding-done').click();
  await page.screenshot({ path: 'test-results/02-home.png' });

  // 3. Play every episode offline: always take the first option; wrong options are once-only, so loops resolve.
  const shot = async (name) => page.screenshot({ path: `test-results/${name}.png` });
  const tryClick = async (sel) => {
    const el = page.locator(sel).first();
    if (await el.isVisible().catch(() => false)) {
      await el.click();
      return true;
    }
    return false;
  };
  const taken = new Set();
  async function playEpisode(packId, episodeId) {
    await page.evaluate((h) => (location.hash = h), `#/play/${packId}/${episodeId}`);
    let tileTry = 0;
    for (let i = 0; i < 400; i++) {
      if (await tryClick('[data-testid=continue]')) continue;
      if (await tryClick('[data-testid=rate]')) continue;
      if (await tryClick('[data-testid=next-scene]')) continue;
      if (await tryClick('[data-testid=finish]')) break;
      if (await page.locator('.choice').first().isVisible().catch(() => false)) {
        if (!taken.has(`choices-${packId}`)) { taken.add(`choices-${packId}`); await shot(`03-choices-${packId}`); }
        await page.locator('.choice').first().click();
        continue;
      }
      const quiz = page.locator('.quiz-option:not([disabled])');
      if (await quiz.count()) {
        if (!taken.has('quiz')) { taken.add('quiz'); await shot('04-vocab-quiz-in-scene'); }
        await quiz.first().click();
        await page.getByTestId('quiz-next').click();
        continue;
      }
      const tiles = page.locator('.tile:not(.used)');
      if (await tiles.count()) {
        const kind = (await page.locator('.phrase-fit').count()) ? 'phrase-fit' : 'sentence-builder';
        if (!taken.has(kind)) { taken.add(kind); await shot(`04-${kind}`); }
        await tiles.nth(tileTry++ % (await tiles.count())).click({ timeout: 3000 });
        await page.waitForTimeout(30);
        continue;
      }
      if (await tryClick('.game-done .btn.primary')) continue;
      await page.waitForTimeout(100);
    }
    await page.getByTestId('evaluator').waitFor({ timeout: 5000 });
    const text = (await page.getByTestId('evaluator').innerText()).toLowerCase();
    for (const expected of ['this session', 'your overall level', "can't hear you", 'sentences at your level', 'next step']) {
      if (!text.includes(expected)) throw new Error(`${episodeId}: Evaluator is missing "${expected}"`);
    }
    const actions = await page.getByTestId('action-list').count();
    console.log(`  ✓ ${packId}/${episodeId} played offline to the Evaluator${actions ? ' (with action list)' : ''}`);
  }
  await page.getByTestId('start-first').waitFor();
  // A new student sees the tutorial first; the suggested scene is never the tutorial itself.
  await page.getByTestId('home-tutorial').waitFor();
  if ((await page.getByTestId('start-first').getAttribute('href'))?.includes('/tutorial/')) throw new Error('Home suggested the tutorial as a random scene');
  const index = await page.evaluate(() => fetch('/content/index.json').then((r) => r.json()));
  const episodes = index.packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => [p.id, e.id])));
  if (episodes.length < 3) throw new Error(`expected 3-4 sample episodes, found ${episodes.length}`);
  for (const [packId, episodeId] of episodes) await playEpisode(packId, episodeId);
  await page.screenshot({ path: 'test-results/05-evaluator.png', fullPage: true });

  // 4. Vocabulary Trainer: words were added from play; run a review.
  await page.evaluate(() => (location.hash = '#/vocab'));
  await page.getByTestId('vocab-due').waitFor();
  await shot('06-vocab-home');
  await page.getByTestId('vocab-start').click();
  for (let i = 0; i < 40; i++) {
    const opt = page.locator('.quiz-option:not([disabled])');
    if (!(await opt.count())) break;
    await opt.first().click();
    if (i === 0) await shot('07-vocab-quiz');
    await page.getByTestId('quiz-next').click();
  }
  await page.getByText(/correct$/).first().waitFor({ timeout: 5000 });
  console.log('  ✓ vocabulary review completed offline');

  // 5. Random picker and Framework Library.
  await page.evaluate(() => (location.hash = '#/random'));
  await page.getByTestId('random-pick').waitFor();
  await shot('08-random');
  await page.evaluate(() => (location.hash = '#/frameworks'));
  await page.getByTestId('framework').first().waitFor();
  await page.screenshot({ path: 'test-results/09-frameworks.png', fullPage: true });
  const locked = await page.locator('.framework.locked').count();
  if (locked) throw new Error(`${locked} framework(s) still locked after playing every episode`);
  console.log('  ✓ Random picker and Framework Library work offline (all frameworks collected)');

  // 6. Notepad recall mode: tap the key words in a line, then check against the script's key points.
  await page.evaluate(() => (location.hash = '#/settings'));
  await page.getByRole('button', { name: 'Recall', exact: true }).click();
  await page.evaluate(() => (location.hash = '#/play/daily-life/grab_pickup?scene=s1_where_are_you'));
  for (let i = 0; i < 10 && !(await page.locator('.recall-words').count()); i++) {
    if (!(await tryClick('[data-testid=continue]'))) await tryClick('.choice');
  }
  await page.locator('.recall-words .word', { hasText: 'Gate' }).first().click();
  await page.locator('.recall-words .word', { hasText: /^B$/ }).first().click();
  await page.locator('.recall-words .btn').first().click();
  await page.locator('.recall-feedback').first().waitFor();
  await shot('10-notepad-recall');
  console.log('  ✓ notepad recall mode checks tapped words');

  // 7. Play options mid-scene: quick timer, spoilers and listen-first; the other person nudges when time runs out.
  await page.evaluate(() => (location.hash = '#/play/daily-life/mamak_order'));
  await page.getByTestId('play-options').click();
  await page.locator('[data-option=timer] button').nth(3).click();
  await page.locator('[data-option=assist] button').nth(1).click();
  await page.locator('[data-option=lineText] button').nth(1).click();
  await page.getByTestId('options-close').click();
  await page.getByTestId('continue').click();
  await page.locator('.choice').first().click(); // prediction
  await page.locator('.spoiler').first().waitFor(); // the waiter's line is hidden until tapped
  if (!(await page.locator('.choice').count())) await page.getByTestId('continue').click();
  await page.locator('.choice').first().waitFor();
  if (await page.locator('.choice .tone').count()) throw new Error('tone labels should be hidden before choosing with spoilers on');
  await page.getByTestId('nudge').waitFor({ timeout: 10000 });
  await shot('11-timer-nudge');
  await page.locator('.choice').first().click();
  await page.locator('.late-tag').first().waitFor();
  console.log('  ✓ timer nudges, late replies are marked, spoilers and listen-first hide help');

  // 8. Theme and Japanese interface.
  await page.evaluate(() => (location.hash = '#/settings'));
  await page.locator('[data-option=theme] button').nth(2).click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'neon', null, { timeout: 3000 });
  await page.locator('[data-option=uiLang] button').nth(1).click();
  await page.getByText('プレイ設定').first().waitFor();
  await page.screenshot({ path: 'test-results/12-settings-ja.png', fullPage: true });
  await page.locator('[data-option=uiLang] button').nth(0).click();
  console.log('  ✓ themes and the Japanese interface switch instantly');

  // 9. Level guides, progress backup, and the Japanese and Malay versions of every episode.
  await page.evaluate(() => (location.hash = '#/settings'));
  const guide = await page.getByTestId('band-picker').innerText();
  for (const word of ['CEFR', 'IELTS', 'JLPT', 'B2', '5.5–6.5']) if (!guide.includes(word)) throw new Error(`level guide is missing "${word}"`);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('backup-save').click()]);
  const backupPath = 'test-results/backup.json';
  await download.saveAs(backupPath);
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  if (backup.app !== 'hanashishou' || !backup.data?.history?.length) throw new Error('backup file is missing progress');
  console.log(`  ✓ level guides shown; backup saved offline (${backup.data.history.length} results, ${Object.keys(backup.data.vocab).length} words)`);
  for (const [n, target] of [[1, 'ja'], [2, 'ms']]) {
    await page.evaluate(() => (location.hash = '#/settings'));
    await page.locator('[data-option=targetLang] button').nth(n).click();
    await page.evaluate(() => (location.hash = '#/'));
    await page.getByTestId('start-first').waitFor();
    const eps = index.byTarget[target].packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => [p.id, e.id])));
    for (const [packId, episodeId] of eps) await playEpisode(packId, episodeId);
    await shot(`13-evaluator-${target}`);
  }
  await page.evaluate(() => (location.hash = '#/settings'));
  await page.getByTestId('backup-file').setInputFiles(backupPath);
  await page.getByTestId('backup-confirm').click();
  await page.getByText('Progress restored from the backup.').waitFor();
  await page.locator('[data-option=targetLang] button[aria-pressed=true]').filter({ hasText: 'English' }).waitFor({ timeout: 5000 });
  console.log('  ✓ Japanese and Malay episodes played offline; backup restored');

  // 10. Audio: silent mode (train) skips every say-it-aloud step.
  await page.evaluate(() => (location.hash = '#/'));
  await page.locator('[data-testid=home-audio] button').nth(3).click();
  let spoke = 0;
  await page.evaluate(() => (location.hash = '#/play/daily-life/grab_pickup'));
  for (let i = 0; i < 60; i++) {
    if (await page.getByTestId('rate').first().isVisible().catch(() => false)) throw new Error('say-it-aloud step shown in silent mode');
    if (await tryClick('[data-testid=continue]')) continue;
    if (await tryClick('[data-testid=next-scene]')) continue;
    if (await page.getByTestId('finish').isVisible().catch(() => false)) break;
    if (await page.locator('.choice').first().isVisible().catch(() => false)) { await page.locator('.choice').first().click(); spoke++; continue; }
    const tiles = page.locator('.tile:not(.used)');
    if (await tiles.count()) { await tiles.nth(i % (await tiles.count())).click({ timeout: 3000 }); continue; }
    if (await tryClick('.game-done .btn.primary')) continue;
    await page.waitForTimeout(100);
  }
  await page.evaluate(() => (location.hash = '#/'));
  await page.locator('[data-testid=home-audio] button').nth(0).click();
  if (spoke < 3) throw new Error('silent-mode check made too few choices');
  console.log(`  ✓ silent audio mode skips say-it-aloud steps (${spoke} choices made)`);

  // 11. Reset progress clears saves, level history and the deck.
  await page.evaluate(() => (location.hash = '#/settings'));
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await page.evaluate(() => (location.hash = '#/'));
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('start-first').waitFor();
  if (await page.getByTestId('continue-save').count()) throw new Error('save survived reset');
  console.log('  ✓ reset progress clears everything');
  if (errors.length) throw new Error(`Page errors: ${errors.join('; ')}`);
  console.log('✓ Offline smoke test passed: everything above ran in airplane mode.');
  if (online.length) console.log(`  (${online.length} request(s) failed offline: ${[...new Set(online)].join(', ')})`);
} catch (e) {
  failed = true;
  console.error('✗ Offline smoke test failed:', e.message);
  await page?.screenshot({ path: 'test-results/failure.png', fullPage: true }).catch(() => {});
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
