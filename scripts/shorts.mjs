// Renders a vertical Shorts/Reels/TikTok clip (1080x1920, 30fps) of autoplay gameplay.
//   node scripts/shorts.mjs --dry            try seeds quickly (no frames) and print how each run goes
//   node scripts/shorts.mjs --seed 8         render frames + sound log for one seed into store/video/work/
// Then: python3 scripts/make_shorts_audio.py && the ffmpeg step it prints (or `npm run shorts`).
//
// The page runs on a virtual clock (performance.now, requestAnimationFrame, setTimeout), so every
// frame is captured at an exact time no matter how slow the screenshot is, and runs are repeatable.
import { execFileSync } from 'node:child_process';
import { readFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveWww, pageInit, isSkipSound, isZoneSound } from './capture-kit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const seedArg = args.includes('--seed') ? Number(args[args.indexOf('--seed') + 1]) : 1;
const STOP_AT = 13; // autoplay misses on purpose from this planet on
const SKIPS = [3, 4, 5, 6]; // planets where autoplay tries a skip landing (to show the bonus)
const FPS = 30;
const lang = args.includes('--lang') ? args[args.indexOf('--lang') + 1] : 'ko';
const locale = { ko: 'ko-KR', en: 'en-US' }[lang];
if (!locale) throw new Error(`unknown --lang ${lang}`);
const work = join(root, 'store/video/work', lang);

// Captions sit in the upper-middle: Shorts covers the bottom and right edges with its own UI.
// Opening lines are on a fixed timeline; the rest follow events in the run (first skip, zone change).
const COPY = {
  ko: {
    open: ['탭 한 번이면<br><em>날아가요</em>', '가장자리를<br>스치면 <em>PERFECT</em>'],
    skip: '건너뛰면<br><em>보너스 점수</em>', zone: '올라갈수록<br><em>더 빨라져요</em>', over: '당신은<br><em>몇 점까지?</em>',
    end: ['궤도점프', '탭 한 번으로 우주를 건너요', 'App Store 출시 예정'],
  },
  en: {
    open: ['One tap and<br><em>you fly</em>', 'Graze the edge<br>for <em>PERFECT</em>'],
    skip: 'Skip a planet,<br><em>score a bonus</em>', zone: 'It only gets<br><em>faster</em>', over: 'How far<br><em>can you go?</em>',
    end: ['Orbit Hop', 'One tap to cross the cosmos', 'Coming soon to the App Store'],
  },
}[lang];
const CAPTIONS = [
  { from: 0.2, to: 2.8, text: COPY.open[0] },
  { from: 3.2, to: 6.8, text: COPY.open[1] },
];
const SKIP_CAPTION = { after: 0, hold: 2.6, text: COPY.skip };
// sized so the widest caption line fits the pill on a 360px-wide screen: every caption stays on two lines
const CAPTION_PX = lang === 'en' ? 32 : 36;
// the zone banner speaks for itself; this line follows once it has faded
const ZONE_CAPTION = { after: 2.8, hold: 3, text: COPY.zone };
const OVER_CAPTION = COPY.over;
const OVER_HOLD = 2.6, END_CARD = 2.6, MAX_SECONDS = 40;

execFileSync('node', [join(root, 'scripts/build.mjs'), '--dev'], { stdio: 'inherit' });
const iconB64 = (await readFile(join(root, 'resources/icon.png'))).toString('base64');
const { server, url } = serveWww(root);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

const STYLE = `
#adminBadge, #cheatNote, #debug { display: none !important; }
/* game over card in the video: score and stats only, so the caption fits above it */
#over [data-trails], #over [data-trail-hint], #over .btns, #over #reason, #over #unlock { display: none !important; }
#cap.over { top: 7%; }
/* captions sit on a dark pill so in-game text behind them never collides with the words */
#cap { position: fixed; left: 0; right: 0; margin-inline: auto; top: 24%; width: fit-content; max-width: 92%;
  padding: 14px 24px 16px; border-radius: 24px; background: rgba(23,15,46,0.62);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  text-align: center; pointer-events: none; z-index: 50;
  font: 400 ${CAPTION_PX}px/1.15 "Black Han Sans", sans-serif; color: #f6eefc; letter-spacing: 0.01em;
  text-shadow: 0 3px 0 rgba(23,15,46,0.5); transition: none; }
#cap:empty { display: none; }
#cap em { font-style: normal; color: #ffb36b; }
#end { position: fixed; inset: 0; z-index: 60; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  background: radial-gradient(ellipse at 50% 40%, #3a1d4f, #170f2e 70%); }
#end img { width: 150px; height: 150px; border-radius: 34px; box-shadow: 0 18px 50px rgba(255,111,145,0.35); }
#end h1 { margin: 6px 0 0; font: 400 58px/1 "Black Han Sans", sans-serif; color: #f6eefc; }
#end p { margin: 0; font: 700 19px "Gothic A1", sans-serif; color: #ffb36b; letter-spacing: 0.06em; }
#end small { font: 400 15px "Gothic A1", sans-serif; color: #b7a6d6; }
`;

async function runOnce(seed, capture) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, locale });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(pageInit, {
    seed,
    storage: { oh_best: 41, oh_trail: 1, oh_admin: { autoplay: true, autoplayStopAt: STOP_AT, autoplaySkips: SKIPS, unlockAll: true } },
  });
  await page.goto(url);
  await page.addStyleTag({ content: STYLE });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'cap'; document.body.appendChild(d); });
  await page.evaluate(() => { for (let i = 0; i < 6; i++) window.__step(1000 / 60); });
  await page.click('#play');

  const frames = [];
  let overAt = null, frame = 0, lastCap = null, skipAt = null, zoneAt = null, tonesSeen = 0;
  const total = () => (overAt === null ? MAX_SECONDS : overAt + OVER_HOLD + END_CARD);
  while (frame / FPS < total()) {
    const t = frame / FPS;
    // two 60 Hz game steps per 30 fps video frame
    const st = await page.evaluate(() => {
      window.__step(1000 / 60); window.__step(1000 / 60);
      return { over: !document.getElementById('over').hidden, score: Number(document.getElementById('score').textContent), tones: window.__ohToneLog.length };
    });
    if (st.over && overAt === null) overAt = t;
    if (st.tones > tonesSeen) {
      const fresh = await page.evaluate(n => window.__ohToneLog.slice(n), tonesSeen);
      tonesSeen = st.tones;
      if (skipAt === null && fresh.some(isSkipSound)) skipAt = t;
      if (zoneAt === null && fresh.some(isZoneSound)) zoneAt = t;
    }
    const during = (at, c) => at !== null && t >= at + c.after && t < at + c.after + c.hold;
    let cap = CAPTIONS.find(c => t >= c.from && t < c.to)?.text || '';
    if (during(skipAt, SKIP_CAPTION)) cap = SKIP_CAPTION.text;
    if (zoneAt !== null && t >= zoneAt && t < zoneAt + ZONE_CAPTION.after) cap = ''; // keep clear of the zone banner
    if (during(zoneAt, ZONE_CAPTION)) cap = ZONE_CAPTION.text;
    if (overAt !== null && t >= overAt + 0.3) cap = OVER_CAPTION;
    const showEnd = overAt !== null && t >= overAt + OVER_HOLD;
    if (showEnd) cap = '';
    if (cap !== lastCap) {
      await page.evaluate(([h, over]) => { const c = document.getElementById('cap'); c.innerHTML = h; c.classList.toggle('over', over); }, [cap, cap === OVER_CAPTION]);
      lastCap = cap;
    }
    if (showEnd && !(await page.$('#end'))) {
      await page.evaluate(([src, end]) => {
        const d = document.createElement('div'); d.id = 'end';
        d.innerHTML = `<img src="data:image/png;base64,${src}" alt=""><h1>${end[0]}</h1><p>${end[1]}</p><small>${end[2]}</small>`;
        document.body.appendChild(d);
      }, [iconB64, COPY.end]);
    }
    if (capture) {
      const name = `f${String(frame).padStart(5, '0')}.jpg`;
      await page.screenshot({ path: join(work, 'frames', name), type: 'jpeg', quality: 93 });
    }
    frames.push(st.score);
    frame++;
  }
  const result = await page.evaluate(() => ({
    tones: window.__ohToneLog,
    perfects: Number(document.getElementById('perfOut').textContent),
    final: Number(document.getElementById('final').textContent),
  }));
  await ctx.close();
  const r1 = x => x === null ? null : +x.toFixed(1);
  return { seed, seconds: r1(frame / FPS), overAt: r1(overAt), skipAt: r1(skipAt), zoneAt: r1(zoneAt), errors, ...result, frames: frame };
}

if (dry) {
  for (let seed = 1; seed <= 8; seed++) {
    const r = await runOnce(seed, false);
    console.log(`seed ${seed}: first skip ${r.skipAt ?? '-'}s, zone ${r.zoneAt ?? '-'}s, game over ${r.overAt ?? '-'}s, score ${r.final}, PERFECT ${r.perfects}, length ${r.seconds}s${r.errors.length ? ', errors: ' + r.errors.join(' | ') : ''}`);
  }
} else {
  await rm(work, { recursive: true, force: true });
  await mkdir(join(work, 'frames'), { recursive: true });
  const r = await runOnce(seedArg, true);
  await writeFile(join(work, 'run.json'), JSON.stringify({ lang, fps: FPS, seed: r.seed, seconds: r.seconds, overAt: r.overAt, endCardAt: r.overAt + OVER_HOLD, tones: r.tones }, null, 1));
  console.log(`seed ${r.seed}: ${r.frames} frames (${r.seconds}s), score ${r.final}, PERFECT ${r.perfects}, ${r.tones.length} sounds${r.errors.length ? ', errors: ' + r.errors.join(' | ') : ''}`);
}

await browser.close();
server.close();
execFileSync('node', [join(root, 'scripts/build.mjs')], { stdio: 'inherit' });
