// Captures raw store screenshots (iPhone 6.9" portrait, 1320x2868) into store/screenshots/raw/<lang>/.
//   node scripts/screenshots.mjs            Korean (default)
//   node scripts/screenshots.mjs --lang en  English (the game follows the browser language)
// Gameplay runs on the test build with operator autoplay and a virtual clock, so each shot catches an
// exact moment (a PERFECT, a skip landing, a zone change); operator UI is hidden. Afterwards www/ is
// rebuilt as the store build. Then run scripts/frame_screenshots.py (or `npm run store-shots`).
import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveWww, pageInit, isSkipSound, isZoneSound, isPerfectSound } from './capture-kit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lang = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : 'ko';
const locale = { ko: 'ko-KR', en: 'en-US' }[lang];
if (!locale) throw new Error(`unknown --lang ${lang}`);
const out = join(root, 'store/screenshots/raw', lang);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
execFileSync('node', [join(root, 'scripts/build.mjs'), '--dev'], { stdio: 'inherit' });
const { server, url } = serveWww(root);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const HIDE_OPERATOR = '#adminBadge, #cheatNote, #debug { display: none !important; }';
const errors = [];

async function newPage({ seed = 1, admin = {}, best = 37 }) {
  const ctx = await browser.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(pageInit, { seed, storage: { oh_best: best, oh_trail: 1, oh_admin: { unlockAll: false, ...admin } } });
  await page.goto(url);
  await page.addStyleTag({ content: HIDE_OPERATOR });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => { for (let i = 0; i < 40; i++) window.__step(1000 / 60); });
  return page;
}
const step = (page, frames) => page.evaluate(n => { for (let i = 0; i < n; i++) window.__step(1000 / 60); }, frames);
const shot = (page, name) => page.screenshot({ path: join(out, name) }).then(() => console.log('saved', name));

// Play with autoplay until `match` fires on a new sound, then advance `after` frames and take the shot
async function playUntil(page, name, match, { after = 12, minScore = 0, limit = 60 * 90 } = {}) {
  await page.click('#play');
  let seen = 0;
  for (let f = 0; f < limit; f += 6) {
    await step(page, 6);
    const { tones, score } = await page.evaluate(n => ({ tones: window.__ohToneLog.slice(n), score: +document.getElementById('score').textContent }), seen);
    seen += tones.length;
    if (score >= minScore && tones.some(match)) { await step(page, after); await shot(page, name); return true; }
  }
  console.warn(`no moment found for ${name}`);
  return false;
}

// 1. main menu
let page = await newPage({});
await shot(page, '1-menu.png');

// 2. a PERFECT streak a few planets in
page = await newPage({ seed: 2, admin: { autoplay: true } });
await playUntil(page, '2-play.png', isPerfectSound, { minScore: 8, after: 10 });

// 3. landing past the next planet (skip bonus)
page = await newPage({ seed: 3, admin: { autoplay: true, autoplaySkips: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] } });
await playUntil(page, '3-skip.png', isSkipSound, { after: 14 });

// 4. entering zone 2 (start a few planets before it)
page = await newPage({ seed: 4, admin: { autoplay: true, startN: 7 } });
await playUntil(page, '4-zone.png', isZoneSound, { after: 50 });

// 5. how to play
page = await newPage({});
await page.click('#howBtn');
await step(page, 10);
await shot(page, '5-howto.png');

await browser.close();
server.close();
if (errors.length) console.warn('page errors:', errors);
execFileSync('node', [join(root, 'scripts/build.mjs')], { stdio: 'inherit' });
