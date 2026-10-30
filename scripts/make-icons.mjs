// Renders the app icons (話匠 in lion gold) to PNG with Playwright's Chromium. Run once: node scripts/make-icons.mjs
// Uses a locally installed Japanese font (IPAGothic or Noto Sans CJK) so the kanji render correctly.
import { createRequire } from 'node:module';
import fs from 'node:fs';

// Playwright is pre-installed globally in dev containers; CommonJS resolution finds it.
const { chromium } = createRequire(import.meta.url)('playwright');

const svg = (size, maskable) => {
  const pad = maskable ? 0.2 : 0.1;
  const fontSize = size * (maskable ? 0.27 : 0.34);
  const r = maskable ? 0 : size * 0.22;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${r}" fill="#1d1a16"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${size * (0.5 - pad)}" fill="none" stroke="#e3a33b" stroke-width="${size * 0.025}"/>
  <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="#e3a33b"
    font-family="IPAGothic, 'Noto Sans CJK JP', 'Hiragino Sans', sans-serif" font-weight="700" font-size="${fontSize}">話匠</text>
</svg>`;
};

fs.mkdirSync('public/icons', { recursive: true });
fs.writeFileSync('public/icons/icon.svg', svg(512, false));
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, maskable] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, true],
]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${svg(size, maskable)}</body></html>`);
  await page.screenshot({ path: `public/icons/${name}`, omitBackground: !maskable, clip: { x: 0, y: 0, width: size, height: size } });
}
await browser.close();
console.log('Icons written to public/icons/');
