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
  // First run: the languages, then the level, the sound and how to start.
  await page.getByTestId('comfort').waitFor({ timeout: 5000 });
  for (let i = 0; i < 8 && (await page.getByTestId('comfort').isVisible().catch(() => false)); i++) {
    await page.getByTestId('comfort-next').click();
  }
  await page.getByTestId('onboarding-done').click();
  await page.getByTestId('home-all').click();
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
      // weak-reply practice: open it once at the card and once at a scene end, answer, close
      if (await page.getByTestId('reply-option').first().isVisible().catch(() => false)) {
        await page.getByTestId('reply-option').first().click();
        if (!taken.has('reply-q')) { taken.add('reply-q'); await shot('05b-weak-reply-practice'); }
        await page.getByTestId('reply-next').click();
        continue;
      }
      if (await tryClick('[data-testid=reply-close]')) { taken.add('reply-done'); continue; }
      if (!taken.has('weak-card') && (await page.getByTestId('weak-practise').first().isVisible().catch(() => false))) {
        taken.add('weak-card');
        await shot('05a-weak-reply-card');
        await page.getByTestId('weak-practise').first().click();
        continue;
      }
      if (!taken.has('weak-again') && (await tryClick('[data-testid=weak-again]'))) { taken.add('weak-again'); continue; }
      if (await tryClick('[data-testid=continue]')) continue;
      if (await tryClick('[data-testid=quiz-end-finish]')) continue;
      if (await tryClick('[data-testid=rate]')) continue;
      if (await tryClick('[data-testid=next-scene]')) continue;
      if (await tryClick('[data-testid=finish]')) break;
      if (await page.locator('.choice').first().isVisible().catch(() => false)) {
        if (!taken.has('guide')) {
          // every choice point says what to do, with the situation, and ❓ toggles the full help
          taken.add('guide');
          const g = page.getByTestId('guide');
          if (!(await g.isVisible().catch(() => false))) throw new Error('no instruction shown at a choice point');
          await shot('03a-guide-full');
          await page.getByTestId('guide-help').click();
          await page.getByTestId('guide-help').click();
          await page.getByTestId('guide-more').waitFor({ timeout: 2000 });
        }
        if (!taken.has(`choices-${packId}`)) { taken.add(`choices-${packId}`); await shot(`03-choices-${packId}`); }
        // The first wrong reply on screen: picking it shows why, says nothing aloud, and leaves the other replies open.
        const trap = page.locator('.choice[data-trap]');
        if (!taken.has('trap') && (await trap.count())) {
          taken.add('trap');
          const before = await page.locator('.choice').count();
          await trap.click();
          await page.getByTestId('trap-tried').waitFor({ timeout: 3000 });
          if ((await page.locator('.choice').count()) !== before - 1) throw new Error('the other replies should stay open after a wrong one');
          if (await page.locator('[data-trap]').count()) throw new Error('the wrong reply can be picked twice');
          await shot('05b-wrong-reply-tried');
          const works = await page.locator('.choice').count();
          await page.locator('.choice').nth(works > 1 ? 1 : 0).click();
          taken.add('trap-open');
          continue;
        }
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
      if (await tryClick('[data-testid=game-show]')) continue;
      if (await tryClick('[data-testid=game-check]:not([disabled])')) continue;
      const tiles = page.locator('.tile:not(.used)');
      if (await tiles.count()) {
        const kind = (await page.locator('.phrase-fit').count()) ? 'phrase-fit' : 'sentence-builder';
        if (!taken.has(kind)) { taken.add(kind); await shot(`04-${kind}`); }
        await tiles.nth(tileTry++ % (await tiles.count())).click({ timeout: 3000 }).catch(() => {}); // a shaking tile retries next loop
        await page.waitForTimeout(30);
        continue;
      }
      if (await tryClick('.game-done .btn.primary')) continue;
      await page.waitForTimeout(100);
    }
    await page.getByTestId('evaluator').waitFor({ timeout: 5000 });
    if (await page.getByTestId('step-down').isVisible().catch(() => false)) {
      taken.add('step-down');
      await shot('09b-step-down');
      await page.getByTestId('step-down-no').click(); // keep Full so the rest of the run sees the same guide
      if (await page.getByTestId('step-down').isVisible().catch(() => false)) throw new Error('step-down suggestion did not go away');
    }
    const text = (await page.getByTestId('evaluator').innerText()).toLowerCase();
    for (const expected of ['this session', 'your overall level', "can't hear you", 'sentences at your level', 'next step']) {
      if (!text.includes(expected)) throw new Error(`${episodeId}: Evaluator is missing "${expected}"`);
    }
    if (packId === 'tutorial' && !(await page.getByTestId('tutorial-levelcheck').count())) throw new Error('tutorial results do not offer the level check');
    const meta = index.packs.find((p) => p.id === packId)?.chapters.flatMap((c) => c.episodes).find((e) => e.id === episodeId);
    if (meta?.links?.length) await page.getByTestId('keep-talking').waitFor({ timeout: 3000 }).catch(() => { throw new Error(`${episodeId}: no "Keep talking" links on the results`); });
    const actions = await page.getByTestId('action-list').count();
    console.log(`  ✓ ${packId}/${episodeId} played offline to the Evaluator${actions ? ' (with action list)' : ''}`);
  }
  // Long sessions: an episode that reads cross-episode memory recalls what an earlier one remembered.
  async function checkCallback(packId, episodeId, expected) {
    await page.evaluate((h) => (location.hash = h), `#/play/${packId}/${episodeId}`);
    await page.getByTestId('continue').waitFor();
    if (!(await page.getByTestId('scene-strip').count())) throw new Error(`${episodeId}: no scene emoji strip`);
    for (let i = 0; i < 4 && !(await page.locator('main.chat').getByText(expected).count()); i++) {
      await tryClick('[data-testid=continue]');
      await page.waitForTimeout(150);
    }
    if (!(await page.locator('main.chat').getByText(expected).count())) {
      throw new Error(`${episodeId}: expected a callback to "${expected}", saw:\n${(await page.locator('main.chat').innerText()).slice(0, 300)}`);
    }
  }
  // Level Check: answer from the bank (the first option is the right one), or tap "I'm not sure" every time.
  async function runCheck(target, mode) {
    const bank = await page.evaluate((t) => fetch(`/content/${t}/levelcheck.json`).then((r) => r.json()), target);
    await page.evaluate(() => (location.hash = '#/check'));
    await page.getByTestId('lc-start').click();
    // Warm-up: an expert ticks every real word (never the made-up ones); an unsure student ticks none.
    await page.getByTestId('lc-warmup').waitFor({ timeout: 3000 });
    if (!taken.has(`lc-warmup-${target}`)) { taken.add(`lc-warmup-${target}`); await shot(`14-levelcheck-warmup-${target}`); }
    if (mode === 'all') for (const w of bank.warmup.filter((x) => x.level)) await page.getByTestId('lc-word').getByText(w.text, { exact: true }).click();
    await page.getByTestId('lc-warmup-done').click();
    if (mode === 'all') await page.getByTestId('lc-start-note').getByText('B2').waitFor({ timeout: 3000 });
    for (let i = 0; i < 200; i++) {
      if (await page.getByTestId('lc-result').isVisible().catch(() => false)) break;
      const q = page.getByTestId('lc-question');
      if (!(await q.isVisible().catch(() => false))) { await page.waitForTimeout(50); continue; }
      if (mode === 'unsure') { await page.getByTestId('lc-unsure').click({ timeout: 3000 }).catch(() => {}); continue; }
      if (await page.getByTestId('lc-sure').isVisible().catch(() => false)) { await page.getByTestId('lc-knew').click({ timeout: 3000 }).catch(() => {}); continue; }
      if (await page.getByTestId('lc-order').isVisible().catch(() => false)) {
        // Word order: find the question by its tiles, then tap them in the right order.
        const shown = (await page.getByTestId('lc-tile').allInnerTexts()).map((x) => x.trim());
        const key = (a) => [...a].sort().join('|');
        const ord = bank.items.find((it) => it.kind === 'order' && key(it.order[0].split(' ').filter(Boolean)) === key(shown));
        if (!ord) throw new Error(`level check: word-order question not found in the ${target} bank: ${shown.join(' ')}`);
        if (!taken.has(`lc-order-${target}`)) { taken.add(`lc-order-${target}`); await shot(`14-levelcheck-order-${target}`); }
        for (const w of ord.order[0].split(' ').filter(Boolean)) await page.locator('[data-testid=lc-tile]:not([disabled])').getByText(w, { exact: true }).first().click({ timeout: 3000 });
        await page.getByTestId('lc-order-done').click();
        continue;
      }
      // The result can replace the question between the visibility check and this read: look again instead of waiting 30 s.
      const id = await q.getAttribute('data-item', { timeout: 2000 }).catch(() => null);
      if (id === null) continue;
      const item = bank.items.find((it) => it.id === id);
      if (!item) throw new Error(`level check: question not found in the ${target} bank: ${id}`);
      if (i === 2 && !taken.has(`lc-${target}`)) { taken.add(`lc-${target}`); await shot(`14-levelcheck-${target}`); }
      // After the last answer the result replaces the question, so a pending click may find nothing: that's fine.
      await page.getByTestId('lc-option').getByText(item.options[0], { exact: true }).click({ timeout: 3000 }).catch(() => {});
    }
    await page.getByTestId('lc-result').waitFor({ timeout: 5000 });
    if (mode === 'all') {
      const score = await page.getByTestId('lc-result').innerText();
      const m = score.match(/(\d+) of (\d+) correct/);
      if (m && m[1] !== m[2]) throw new Error(`level check (${target}): all-correct run scored ${m[0]}`);
    }
    return page.getByTestId('lc-overall').innerText();
  }
  await page.getByTestId('start-first').waitFor();
  // A new student sees the tutorial first; the suggested scene is never the tutorial itself.
  await page.getByTestId('home-tutorial').waitFor();
  if ((await page.getByTestId('start-first').getAttribute('href'))?.includes('/tutorial/')) throw new Error('Home suggested the tutorial as a random scene');
  // The tutorial opens with a bilingual "what to expect" screen offering Start, Level Check first, or Skip.
  await page.getByTestId('home-tutorial').click();
  await page.getByTestId('tutorial-intro').waitFor({ timeout: 3000 });
  await page.getByTestId('tutorial-start').waitFor({ timeout: 3000 });
  await shot('02b-tutorial-intro');
  await page.evaluate(() => (location.hash = '#/'));
  // Warm-up game: six gentle questions, then a friendly summary.
  await page.getByTestId('home-warmup').click();
  for (let i = 0; i < 20 && !(await page.getByTestId('warmup-done').isVisible().catch(() => false)); i++) {
    const opt = page.locator('.quiz-option:not([disabled])');
    if (await opt.count()) { await opt.first().click(); await page.getByTestId('quiz-next').click(); }
    else await page.waitForTimeout(50);
    if (i === 1) await shot('02d-warmup');
  }
  await page.getByTestId('warmup-done').waitFor({ timeout: 3000 });
  await page.evaluate(() => (location.hash = '#/'));
  // Starting at a later scene opens with "The story so far", so a memory check has its context.
  await page.evaluate(() => (location.hash = '#/play/health/gym_membership?scene=g2_the_pause'));
  await page.getByTestId('recap').waitFor({ timeout: 3000 });
  if (!(await page.getByTestId('recap').innerText()).includes('Full')) throw new Error('recap is missing the earlier note');
  await shot('02c-recap');
  await page.evaluate(() => (location.hash = '#/'));
  const index = await page.evaluate(() => fetch('/content/index.json').then((r) => r.json()));
  const episodes = index.packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => [p.id, e.id])));
  if (episodes.length < 3) throw new Error(`expected 3-4 sample episodes, found ${episodes.length}`);
  for (const [packId, episodeId] of episodes) await playEpisode(packId, episodeId);
  for (const k of ['trap', 'weak-card', 'reply-done', 'weak-again', 'step-down']) if (!taken.has(k)) throw new Error(`never saw: ${k}`);
  console.log('  ✓ weak replies explained and practised (at the reply and at scene end); step-down suggestion offered once');
  await page.screenshot({ path: 'test-results/05-evaluator.png', fullPage: true });
  await checkCallback('social', 'monday_catchup', 'Bukit Gasing');
  await checkCallback('home-condo', 'lift_chat', 'hello again');
  console.log('  ✓ linked conversations: memory callbacks and Keep talking links work offline');

  // Progress dashboard and report, from what was just played.
  await page.evaluate(() => (location.hash = '#/progress'));
  const stats = await page.getByTestId('progress-stats').innerText();
  if (!/\d+ \/ \d+/.test(stats)) throw new Error(`progress stats look empty:\n${stats}`);
  await page.screenshot({ path: 'test-results/18-progress.png', fullPage: true });
  await page.getByTestId('progress-report').click();
  const rep = await page.getByTestId('report').innerText();
  if (!rep.includes('English')) throw new Error('progress report is missing the English summary');
  await page.screenshot({ path: 'test-results/19-report.png', fullPage: true });
  console.log('  ✓ progress dashboard and report work offline');

  // Classroom: pair mode (two students, one phone) and the results card export.
  await page.evaluate(() => (location.hash = '#/play/daily-life/grab_pickup?pair=1'));
  await page.getByTestId('pair-a').fill('Aiko');
  await page.getByTestId('pair-start').click();
  if (!(await page.getByTestId('pair-banner').innerText()).includes('Aiko answers')) throw new Error('pair banner missing');
  for (let i = 0; i < 10 && !(await page.locator('.pair-tag').count()); i++) {
    if (!(await tryClick('[data-testid=continue]'))) await tryClick('.choice');
    await page.waitForTimeout(150);
  }
  if (!(await page.locator('.pair-tag').count())) throw new Error('pair mode: character lines are not marked for the reader');
  await shot('20-pair-mode');
  const lastId = await page.evaluate(() => new Promise((res) => {
    const r = indexedDB.open('hanashishou');
    r.onsuccess = () => { const g = r.result.transaction('profile').objectStore('profile').get('history'); g.onsuccess = () => res(g.result.at(-1).id); };
  }));
  await page.evaluate((id) => (location.hash = `#/results/${id}`), lastId);
  await page.getByTestId('results-print').waitFor();
  await page.getByTestId('results-share').waitFor();
  console.log('  ✓ pair mode and results card export work offline');

  // 4. Vocabulary Trainer: words were added from play; run a review.
  await page.evaluate(() => (location.hash = '#/vocab'));
  await page.getByTestId('vocab-due').waitFor();
  await shot('06-vocab-home');
  await page.getByTestId('vocab-start').click();
  // Pick the second option so some answers are wrong: the why card and the branch practice must appear.
  let branched = false, sawWhy = false, sawEnd = false;
  for (let i = 0; i < 120; i++) {
    if (await tryClick('[data-testid=quiz-end-finish]')) { sawEnd = true; continue; }
    const opt = page.locator('.quiz-option:not([disabled])');
    if (await opt.count()) {
      await opt.nth(Math.min(1, (await opt.count()) - 1)).click();
      if (i === 0) await shot('07-vocab-quiz');
      if (!branched && (await page.getByTestId('quiz-why').isVisible().catch(() => false))) {
        sawWhy = true;
        await shot('07b-vocab-why-wrong');
        await page.getByTestId('quiz-branch-start').click();
        await page.getByTestId('quiz-branch').waitFor({ timeout: 3000 });
        await shot('07c-vocab-branch');
        branched = true;
        continue;
      }
      await page.getByTestId('quiz-next').click();
      continue;
    }
    if (await tryClick('[data-testid=quiz-next]')) continue;
    if (await page.getByText(/correct$/).first().isVisible().catch(() => false)) break;
    await page.waitForTimeout(100);
  }
  await page.getByText(/correct$/).first().waitFor({ timeout: 5000 });
  if (!sawWhy) throw new Error('a wrong vocabulary answer did not explain why');
  console.log(`  ✓ vocabulary review completed offline (why card and branch practice shown${sawEnd ? ', end practice offered' : ''})`);

  // 4a. Game room: a full round of one quiz mode, then one sentence-builder puzzle, all offline.
  await page.evaluate(() => (location.hash = '#/games'));
  await page.getByTestId('game-synonym').click();
  for (let i = 0; i < 12; i++) {
    if (await page.getByTestId('game-score').isVisible().catch(() => false)) break;
    if (await tryClick('[data-testid=quiz-end-finish]')) continue;
    await page.locator('.quiz-option:not([disabled])').first().click();
    await page.getByTestId('quiz-next').click();
  }
  await page.getByTestId('game-score').waitFor({ timeout: 5000 });
  await shot('17-game-room');
  await page.evaluate(() => (location.hash = '#/games/sentence_builder'));
  for (let i = 0, tileTry = 0; i < 60 && !(await page.locator('.game-done').count()); i++) {
    if (await tryClick('[data-testid=game-show]')) continue;
    if (await tryClick('[data-testid=game-check]:not([disabled])')) continue;
    const tiles = page.locator('.tile:not(.used)');
    if (await tiles.count()) await tiles.nth(tileTry++ % (await tiles.count())).click({ timeout: 3000 });
  }
  await page.locator('.game-done').waitFor({ timeout: 5000 });
  console.log('  ✓ game room: a synonym round and a sentence builder offline');

  // 4b. Level Check: someone who knows every answer is placed at C1 (IELTS 7.0–8.0); someone unsure of everything,
  // below A1. Applying the suggestion sets the level.
  if ((await runCheck('en', 'all')) !== 'C1') throw new Error('level check: all-correct run is not C1');
  if (!(await page.getByTestId('lc-ielts').innerText()).includes('7.0')) throw new Error('level check: IELTS guide missing');
  await page.screenshot({ path: 'test-results/15-levelcheck-result.png', fullPage: true });
  if (await page.getByTestId('lc-apply').count()) {
    await page.getByTestId('lc-apply').click();
    await page.getByTestId('lc-applied').waitFor();
  }
  const low = await runCheck('en', 'unsure');
  if (!/below A1/.test(low)) throw new Error(`level check: unsure run gave "${low}"`);
  // Quick check, skipping the warm-up, stopping each part with "too hard": three parts, no listening (no voice here), a result.
  await page.evaluate(() => (location.hash = '#/check'));
  await page.getByTestId('lc-length-quick').click();
  await page.getByTestId('lc-skip-warmup').click();
  await page.getByTestId('lc-progress').waitFor({ timeout: 3000 });
  await shot('15-levelcheck-progress');
  await page.getByTestId('lc-unsure').click(); // one answer: a check with none has no result
  for (let i = 0; i < 3; i++) await page.getByTestId('lc-too-hard').click();
  await page.getByTestId('lc-result').getByText('no sound').waitFor({ timeout: 3000 });
  console.log('  ✓ level check: warm-up sets the start, Quick length, progress bar and "too hard" all work');
  // one wrong answer and stopping every part also places the student below A1, so the apply step below uses this result
  await page.getByTestId('lc-apply').click();
  await page.evaluate(() => (location.hash = '#/'));
  await page.getByTestId('home-levelcheck').filter({ hasText: 'below A1' }).waitFor({ timeout: 5000 });
  console.log('  ✓ level check places students (C1 with IELTS guide; below A1), applies the level, and shows on Home');

  // 5. Random picker and Framework Library.
  await page.evaluate(() => (location.hash = '#/random'));
  await page.getByTestId('random-pick').waitFor();
  await shot('08-random');
  await page.evaluate(() => (location.hash = '#/frameworks'));
  await page.getByTestId('framework').first().waitFor();
  await page.screenshot({ path: 'test-results/09-frameworks.png', fullPage: true });
  // Frameworks used only by Focus talk cards unlock from Focus, not from episodes.
  const locked = await page.evaluate(() => [...document.querySelectorAll('.framework.locked')].filter((el) => el.querySelector('.scene-links a:not([data-testid=framework-talk])')).length);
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
  await page.getByTestId('more-options').locator('summary').click();
  await page.locator('[data-option=lineText] button').nth(1).click();
  await page.getByTestId('options-close').click();
  await page.getByTestId('continue').click();
  for (let i = 0; i < 8 && !(await page.locator('.choice').first().isVisible().catch(() => false)); i++) { await tryClick('[data-testid=continue]'); await page.waitForTimeout(150); }
  await page.locator('.choice').first().click(); // prediction
  await page.locator('.spoiler').first().waitFor(); // the waiter's line is hidden until tapped
  if (!(await page.locator('.choice').count())) await page.getByTestId('continue').click();
  await page.locator('.choice').first().waitFor();
  if (await page.locator('.choice .tone').count()) throw new Error('tone labels should be hidden before choosing with spoilers on');
  await page.getByTestId('nudge').waitFor({ timeout: 10000 });
  // The first time the timer runs out in a session, the buy-time quick-time event appears.
  await page.getByTestId('buy-time').waitFor({ timeout: 3000 });
  await shot('11-timer-nudge');
  await page.getByTestId('buy-time-option').first().click();
  await page.getByTestId('buy-time-result').waitFor();
  const bought = await page.locator('.buy-time.good').count();
  await page.locator('.choice:not([data-trap])').first().click();
  if (!bought) await page.locator('.late-tag').first().waitFor();
  console.log(`  ✓ timer nudges, buy-time event works (${bought ? 'good phrase: no late mark' : 'weak phrase explained, late reply marked'}), spoilers and listen-first hide help`);

  // Feedback: the in-scene sheet builds a copyable text pinned to this scene.
  await page.getByTestId('play-options').click();
  await page.getByTestId('play-feedback').click();
  await page.getByTestId('feedback-message').fill('Test message');
  const fb = await page.getByTestId('feedback-text').inputValue();
  if (!fb.includes('Ref: HS·en·daily-life/mamak_order/') || !fb.includes('Message: Test message')) throw new Error(`feedback text is wrong:\n${fb}`);
  await shot('16-feedback');
  await page.locator('.feedback-sheet .icon-btn').click();
  console.log('  ✓ feedback sheet builds a reference-coded text offline');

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
    // A language with no level yet: Home suggests finding your level in it (levels are kept per language).
    await page.getByTestId('home-new-language').waitFor({ timeout: 3000 });
    const eps = index.byTarget[target].packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => [p.id, e.id])));
    for (const [packId, episodeId] of eps) await playEpisode(packId, episodeId);
    await shot(`13-evaluator-${target}`);
    if (target === 'ja') {
      // the run below finds words by their text, so without the small kana (they are checked in 10b)
      await page.evaluate(() => (location.hash = '#/settings'));
      await page.locator('[data-option=furigana] button').nth(2).click();
    }
    if ((await runCheck(target, 'all')) !== 'C1') throw new Error(`level check (${target}): all-correct run is not C1`);
    if (target === 'ja' && !(await page.getByTestId('lc-jlpt').innerText()).includes('N1')) throw new Error('level check: JLPT guide missing');
  }
  await page.evaluate(() => (location.hash = '#/settings'));
  await page.getByTestId('backup-file').setInputFiles(backupPath);
  await page.getByTestId('progress-replace').click();
  await page.getByTestId('progress-replace-yes').click();
  await page.getByText('Progress restored from the backup.').waitFor();
  await page.locator('[data-option=targetLang] button[aria-pressed=true]').filter({ hasText: 'English' }).waitFor({ timeout: 5000 });
  await page.evaluate(() => (location.hash = '#/level'));
  const langs = await page.getByTestId('lang-levels').innerText();
  for (const w of ['English', 'Japanese', 'Malay']) if (!langs.includes(w)) throw new Error(`My Level is missing ${w}`);
  console.log('  ✓ Japanese and Malay episodes played offline; backup restored; levels shown per language');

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
    if (await tryClick('[data-testid=game-show]')) continue;
    if (await tryClick('[data-testid=game-check]:not([disabled])')) continue;
    const tiles = page.locator('.tile:not(.used)');
    if (await tiles.count()) { await tiles.nth(i % (await tiles.count())).click({ timeout: 3000 }); continue; }
    if (await tryClick('.game-done .btn.primary')) continue;
    await page.waitForTimeout(100);
  }
  await page.evaluate(() => (location.hash = '#/'));
  await page.locator('[data-testid=home-audio] button').nth(0).click();
  if (spoke < 3) throw new Error('silent-mode check made too few choices');
  console.log(`  ✓ silent audio mode skips say-it-aloud steps (${spoke} choices made)`);

  // 10a. Opener: a passage before the first scene, with one question; the Start button waits on it but can skip it.
  await page.evaluate(() => (location.hash = '#/play/daily-life/grab_ride_chat'));
  await page.getByTestId('opener').waitFor({ timeout: 5000 });
  if (!(await page.getByTestId('opener-text').innerText()).includes('petrol station')) throw new Error('opener text missing');
  await page.getByTestId('opener-wait').waitFor({ timeout: 3000 });
  await shot('16a-opener');
  await page.locator('[data-testid=opener-option][data-correct=true]').click();
  await page.getByTestId('opener-result').waitFor({ timeout: 3000 });
  if (await page.getByTestId('opener-wait').count()) throw new Error('Start still waits after the opener was answered');
  await page.getByTestId('continue').click();
  await page.locator('.narration, .msg.them').first().waitFor({ timeout: 3000 });
  // Starting at a later scene shows no opener.
  await page.evaluate(() => (location.hash = '#/play/daily-life/grab_ride_chat?scene=gr2_the_turn'));
  await page.getByTestId('recap').or(page.locator('.recap')).first().waitFor({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(500);
  await page.getByTestId('continue').waitFor({ timeout: 5000 });
  if (await page.getByTestId('opener').count()) throw new Error('opener shown on a later scene');
  console.log('  ✓ opener: passage, question and result before the conversation; none on a later scene');

  // 10b. Quality of life: Browse search, phrasebook, redo my mistakes, high contrast and furigana.
  await page.evaluate(() => (location.hash = '#/browse'));
  // Start here: continue / picks for the level, then settings as tiles; the long list only after a choice.
  await page.getByTestId('browse-start').waitFor({ timeout: 5000 });
  if (!(await page.getByTestId('browse-pick').count())) throw new Error('browse "Start here" has no picks');
  if (await page.getByTestId('browse-episode').count()) throw new Error('browse should not open on the full list');
  await shot('17a-browse-start');
  await page.getByTestId('browse-place').first().click();
  await page.getByTestId('browse-episode').first().waitFor({ timeout: 3000 });
  await shot('17b-browse-place');
  await page.getByTestId('browse-back').click();
  await page.getByTestId('browse-level-starter').click();
  const starterBadges = await page.getByTestId('episode-difficulty').allInnerTexts();
  if (!starterBadges.length || new Set(starterBadges).size !== 1) throw new Error(`difficulty filter shows mixed levels: ${[...new Set(starterBadges)]}`);
  await page.getByTestId('browse-level-all').click();
  await page.getByTestId('browse-search').fill('mamak');
  await page.getByTestId('browse-episode').first().waitFor({ timeout: 3000 });
  await page.getByTestId('browse-search').fill('zzzzqqq');
  await page.getByTestId('browse-none').waitFor({ timeout: 3000 });
  await page.getByTestId('browse-search').fill('');
  await page.locator('.browse-more summary').click();
  await page.getByTestId('browse-status-done').click();
  const doneEps = await page.getByTestId('browse-episode').count();
  if (!doneEps) throw new Error('browse "finished" filter is wrong');
  await page.getByTestId('browse-status-all').click();
  await shot('17-browse-filters');

  await page.evaluate(() => (location.hash = '#/play/daily-life/grab_pickup'));
  for (let i = 0; i < 20 && !(await page.getByTestId('star-phrase').count()); i++) {
    if (!(await tryClick('[data-testid=continue]'))) await tryClick('.choice');
    await page.waitForTimeout(50);
  }
  await page.getByTestId('star-phrase').first().click();
  await page.evaluate(() => (location.hash = '#/phrases'));
  await page.getByTestId('phrase-list').locator('li').first().waitFor({ timeout: 3000 });
  await shot('18-phrasebook');
  await page.evaluate(() => (location.hash = '#/games'));
  const phraseTile = page.getByTestId('game-phrases');
  if (await phraseTile.evaluate((el) => el.classList.contains('empty'))) throw new Error('game room: My phrases is empty after starring a line');
  await phraseTile.click();
  await page.locator('.sentence-builder').waitFor({ timeout: 3000 });
  await page.evaluate(() => (location.hash = '#/games'));
  const mistakeTile = page.getByTestId('game-mistakes');
  if (!(await mistakeTile.evaluate((el) => el.classList.contains('empty')))) {
    await mistakeTile.click();
    // Each redo view shows its note (a new question of the concept) once loaded; a recall check is asked again.
    await page.locator('[data-testid=redo-note], [data-testid=recall-redo], [data-testid=redo-next]').first().waitFor({ timeout: 5000 });
    await shot('19-redo-mistakes');
  } else throw new Error('game room: no mistakes recorded after playing with first options');

  await page.evaluate(() => (location.hash = '#/settings'));
  await page.locator('[data-option=contrast] button').nth(1).click();
  await page.waitForFunction(() => document.documentElement.dataset.contrast === 'high', null, { timeout: 3000 });
  await shot('20-high-contrast');
  await page.locator('[data-option=contrast] button').nth(0).click();
  await page.locator('[data-option=targetLang] button').nth(1).click();
  await page.locator('[data-option=furigana] button').nth(1).click();
  await page.evaluate(() => (location.hash = '#/play/daily-life/grab_pickup'));
  for (let i = 0; i < 20 && !(await page.locator('.chat ruby rt').count()); i++) {
    if (!(await tryClick('[data-testid=continue]'))) await tryClick('.choice');
    await page.waitForTimeout(50);
  }
  if (!(await page.locator('.chat ruby rt').count())) throw new Error('furigana not shown over Japanese kanji');
  await shot('21-furigana');
  // The same small kana outside the scenes: a grammar round and the Level Check words (src/app/readings.tsx).
  const kanaShown = async (hash, name) => {
    await page.locator('.app-main ruby rt').first().waitFor({ timeout: 5000 }).catch(() => { throw new Error(`furigana not shown on ${hash}`); });
    if (await page.locator('ruby ruby').count()) throw new Error(`furigana inside furigana on ${hash}`);
    await shot(name);
  };
  await page.evaluate(() => (location.hash = '#/focus/ja-polite?mode=mix'));
  await kanaShown('a grammar round', '21b-furigana-focus');
  await page.evaluate(() => (location.hash = '#/check'));
  await page.getByTestId('lc-start').click();
  await page.getByTestId('lc-warmup').waitFor({ timeout: 5000 });
  await kanaShown('the Level Check', '21c-furigana-levelcheck');
  // A word stays in one piece in its button: the kanji and the kana after it on one line, side by side.
  const gap = await page.getByTestId('lc-word').filter({ has: page.locator('ruby') }).first().evaluate((el) => el.querySelectorAll(':scope > ruby').length);
  if (gap) throw new Error('furigana: a button lays out the parts of a word separately');
  await page.evaluate(() => (location.hash = '#/settings'));
  await page.locator('[data-option=furigana] button').nth(0).click();
  await page.locator('[data-option=targetLang] button').nth(0).click();
  console.log('  ✓ browse search and filters, phrasebook practice, redo my mistakes, high contrast and furigana work offline');

  // 10b. Focus packs (English only): a mixed grammar round, an email, and a talk card in class view, all offline.
  await page.evaluate(() => (location.hash = '#/'));
  await page.getByTestId('home-focus').waitFor({ timeout: 5000 });
  await page.getByTestId('home-focus-all').click();
  await page.getByTestId('focus-pack').first().waitFor({ timeout: 5000 });
  await shot('22-focus-home');
  // A set still listed on Focus home, with all three kinds of question (the topic homes hold most of the others; topic-home.mjs plays those).
  await page.locator('[data-testid=focus-pack][href="#/focus/idioms"]').click();
  await page.getByTestId('focus-mix').click();
  const focusTypes = new Set();
  for (let n = 0; n < 15 && !(await page.getByTestId('focus-score').isVisible().catch(() => false)); n++) {
    const item = page.locator('[data-testid^=focus-item-]');
    await item.waitFor({ timeout: 3000 });
    const type = (await item.getAttribute('data-testid')).slice('focus-item-'.length);
    if (type === 'build') {
      for (let k = 0; k < 4 && !(await page.locator('.game-done').isVisible().catch(() => false)); k++) {
        if (await tryClick('[data-testid=game-show]')) break;
        for (let j = 0; j < 20 && (await page.locator('.sb-tiles .tile:not(.used)').count()); j++) {
          await page.locator('.sb-tiles .tile:not(.used)').first().click();
          if (await page.locator('.sb-slot').count() === 0) break;
        }
        await tryClick('[data-testid=game-check]');
      }
      await page.locator('.game-done .btn.primary').click();
    } else {
      if (type === 'fix') {
        await page.locator('[data-testid=focus-token]:not([data-right])').first().click();
        await page.locator('[data-testid=focus-token][data-right]').click();
      }
      // One slip first (so Redo my mistakes gets the item), then the right answer.
      await page.locator('[data-testid=focus-option]:not([data-right])').first().click();
      await page.locator('[data-testid=focus-option][data-right]').click();
      if (!focusTypes.has(type)) await shot(`23-focus-${type}`);
    }
    focusTypes.add(type);
    await page.getByTestId('focus-next').click();
  }
  await page.getByTestId('focus-score').waitFor({ timeout: 3000 });
  await shot('24-focus-score');
  await page.evaluate(() => (location.hash = '#/focus/emails/reschedule'));
  await page.getByTestId('email-start').click();
  for (let g = 0; g < 6 && (await page.getByTestId('email-gap').isVisible().catch(() => false)); g++) await page.locator('[data-testid=email-option][data-right]').click();
  await page.getByTestId('email-write').click();
  await page.getByTestId('email-draft').fill('Would Friday at 10 or Monday afternoon suit you?');
  await page.getByTestId('email-models').click();
  await page.getByTestId('email-check').first().check();
  await shot('25-focus-email');
  await page.evaluate(() => (location.hash = '#/focus'));
  await page.getByTestId('focus-view-class').click();
  await page.evaluate(() => (location.hash = '#/focus/talk/small-talk'));
  await page.getByTestId('talk-card').waitFor({ timeout: 3000 });
  if ((await page.getByTestId('talk-timer-0').getAttribute('aria-pressed')) !== 'true') throw new Error('Focus: the talk timer should be off by default in class view');
  await page.getByTestId('talk-start').click();
  await page.getByTestId('talk-done').click();
  await page.getByTestId('talk-rate-smooth').click();
  await page.getByTestId('talk-models').waitFor({ timeout: 3000 });
  await shot('26-focus-talk-class');
  await page.evaluate(() => (location.hash = '#/focus'));
  await page.getByTestId('focus-view-personal').click();
  await page.evaluate(() => (location.hash = '#/games'));
  await page.getByTestId('game-mistakes').click();
  await page.locator('[data-testid=redo-note], [data-testid=recall-redo], [data-testid=redo-next]').first().waitFor({ timeout: 5000 });
  console.log(`  ✓ Focus packs work offline: grammar round (${[...focusTypes].join(', ')}), email with models and self-check, free talk in class view`);

  // 10c. Exam practice (English only): a Part 7 set in practice mode with feedback, then a timed Part 6 run to results.
  await page.evaluate(() => (location.hash = '#/'));
  await page.getByTestId('home-exam').click();
  await page.getByTestId('exam-disclaimer').waitFor({ timeout: 5000 });
  await shot('27-exam-home');
  await page.getByTestId('exam-kind-7').click();
  await page.getByTestId('exam-set').first().waitFor({ timeout: 5000 });
  for (let s = 0; s < 5 && !(await page.getByTestId('exam-results').isVisible().catch(() => false)); s++) {
    const qs = page.getByTestId('exam-question');
    const count = await qs.count();
    for (let i = 0; i < count; i++) {
      const q = qs.nth(i);
      await q.locator(i === 0 ? '[data-testid=exam-option]:not([data-right])' : '[data-testid=exam-option][data-right]').first().click();
      await q.getByTestId('exam-feedback').waitFor({ timeout: 3000 });
    }
    if (s === 0) await shot('28-exam-practice');
    if (await page.getByTestId('exam-next').isVisible().catch(() => false)) await page.getByTestId('exam-next').click();
    else await page.getByTestId('exam-finish').click();
  }
  await page.getByTestId('exam-score').waitFor({ timeout: 3000 });
  if (!(await page.getByTestId('exam-miss').count())) throw new Error('Exam: the slip should show in the review');
  await shot('29-exam-results');
  await page.evaluate(() => (location.hash = '#/exam/6?mode=timed'));
  await page.getByTestId('exam-timer').waitFor({ timeout: 5000 });
  if (await page.getByTestId('exam-feedback').count()) throw new Error('Exam: timed mode should not show answers before the end');
  await page.locator('[data-testid=exam-option][data-right]').first().click();
  await page.getByTestId('exam-next').click();
  await page.getByTestId('exam-back').click();
  await page.getByTestId('exam-next').click();
  await page.getByTestId('exam-finish').click();
  await page.getByTestId('exam-score').waitFor({ timeout: 3000 });
  await page.evaluate(() => (location.hash = '#/exam'));
  await page.getByText('Recent results').waitFor({ timeout: 3000 });
  console.log('  ✓ Exam practice works offline: Part 7 in practice mode with feedback and review, timed Part 6 to results, history saved');

  // 10c-2. Mixed test (timed, scored by idea): no answers during the test, one right and one wrong, finish early, then
  // results by idea and the review (blank questions count as not right).
  await page.getByTestId('exam-mixed-20').click();
  await page.getByTestId('mixed-run').waitFor({ timeout: 5000 });
  await page.getByTestId('exam-timer').waitFor({ timeout: 3000 });
  await page.locator('[data-testid=exam-option][data-right]').first().click();
  if (await page.getByTestId('exam-feedback').count()) throw new Error('Mixed test: no answers should show during the test');
  await shot('29b-mixed-test');
  await page.getByTestId('exam-next').click();
  await page.locator('[data-testid=exam-option]:not([data-right])').first().click();
  for (let i = 0; i < 25 && (await page.getByTestId('exam-next').isVisible().catch(() => false)); i++) await page.getByTestId('exam-next').click();
  await page.getByTestId('exam-finish').click();
  await page.getByTestId('mixed-by-idea').waitFor({ timeout: 3000 });
  if ((await page.getByTestId('mixed-idea').count()) < 2) throw new Error('Mixed test: results should list the ideas asked');
  if ((await page.getByTestId('exam-miss').count()) !== 19) throw new Error('Mixed test: the review should list the wrong and blank questions (19)');
  if (!(await page.getByTestId('exam-score').innerText()).startsWith('1 of 20')) throw new Error('Mixed test: one right answer should score 1 of 20');
  await shot('29c-mixed-results');
  await page.getByTestId('exam-home-link').click();
  await page.getByText('Mixed test (20)').waitFor({ timeout: 3000 });
  console.log('  ✓ Mixed test works offline: timed, no answers until the end, results by idea and a review of every miss');

  // 10d. English primer: the Home tile, the chapter list, then chapter 1 through every step to its links.
  await page.evaluate(() => (location.hash = '#/'));
  await page.getByTestId('home-primer').click();
  await page.getByTestId('primer-chapter').first().waitFor({ timeout: 5000 });
  if ((await page.getByTestId('primer-chapter').count()) !== 10) throw new Error('Primer: the list should show 10 chapters');
  await shot('30-primer-home');
  await page.getByTestId('primer-chapter').first().click();
  await page.getByTestId('primer-phrases').waitFor({ timeout: 5000 });
  await shot('31-primer-phrases');
  await page.getByTestId('primer-next').click();
  await page.getByTestId('primer-pattern').first().waitFor({ timeout: 3000 });
  await page.getByTestId('primer-next').click();
  await page.getByTestId('primer-dialogue').waitFor({ timeout: 3000 });
  await shot('32-primer-dialogue');
  await page.getByTestId('primer-next').click();
  const primerTypes = new Set();
  for (let n = 0; n < 14 && !(await page.getByTestId('primer-score').isVisible().catch(() => false)); n++) {
    const item = page.locator('[data-testid^=primer-task-]');
    await item.waitFor({ timeout: 3000 });
    const type = (await item.getAttribute('data-testid')).slice('primer-task-'.length);
    if (type === 'build') {
      for (let k = 0; k < 4 && !(await page.locator('.game-done').isVisible().catch(() => false)); k++) {
        if (await tryClick('[data-testid=game-show]')) break;
        for (let j = 0; j < 20 && (await page.locator('.sb-tiles .tile:not(.used)').count()); j++) {
          await page.locator('.sb-tiles .tile:not(.used)').first().click();
          if (await page.locator('.sb-slot').count() === 0) break;
        }
        await tryClick('[data-testid=game-check]');
      }
      await page.locator('.game-done .btn.primary').click();
    } else if (type === 'say') {
      await page.getByTestId('focus-say-rate').first().click();
    } else {
      if (type === 'fix') await page.locator('[data-testid=focus-token][data-right]').click();
      await page.locator('[data-testid=focus-option][data-right]').click();
      if (!primerTypes.has(type)) await shot(`33-primer-${type}`);
    }
    primerTypes.add(type);
    await page.getByTestId('focus-next').click();
  }
  await page.getByTestId('primer-score').waitFor({ timeout: 3000 });
  await page.getByTestId('primer-next').click();
  await page.getByTestId('primer-talk-rate').first().click();
  await page.getByTestId('primer-models').waitFor({ timeout: 3000 });
  await page.getByTestId('primer-next').click();
  await page.getByTestId('primer-next-episode').first().waitFor({ timeout: 3000 });
  await shot('34-primer-next');
  const primerEpisode = await page.getByTestId('primer-next-episode').first().getAttribute('href');
  if (!primerEpisode?.startsWith('#/play/')) throw new Error(`Primer: the episode link should open an episode (got ${primerEpisode})`);
  await page.getByTestId('primer-next-chapter').click();
  await page.getByTestId('primer-phrases').waitFor({ timeout: 5000 });
  await page.evaluate(() => (location.hash = '#/primer'));
  await page.getByTestId('primer-done').first().waitFor({ timeout: 3000 });
  console.log(`  ✓ English primer works offline: 10 chapters listed, chapter 1 through phrases, pattern, conversation, practice (${[...primerTypes].join(', ')}), your turn and its episode link, progress saved`);

  // 11. Reset progress clears saves, level history and the deck.
  await page.evaluate(() => (location.hash = '#/settings'));
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await page.evaluate(() => (location.hash = '#/'));
  await page.getByTestId('comfort-next').click();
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
