// Shared by the store screenshot and Shorts capture scripts: a local server for www/
// and a page setup that puts the game on a virtual clock.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.ttf': 'font/ttf' };

export function serveWww(root) {
  const server = createServer(async (req, res) => {
    const path = join(root, 'www', decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/$/, '/index.html'));
    let body;
    try { body = await readFile(path); } catch { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(body);
  }).listen(0);
  return { server, url: `http://127.0.0.1:${server.address().port}/` };
}

// Runs inside the page before the game loads (pass to page.addInitScript with { seed, storage }).
// Math.random is seeded, and performance.now / requestAnimationFrame / setTimeout follow a clock that
// only moves when the script calls window.__step(ms), so captures are exact and repeatable.
// window.__ohToneLog collects every sound effect the game plays.
export function pageInit({ seed, storage }) {
  let s = seed >>> 0;
  Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let now = 0, rafs = [], timers = [], timerId = 0;
  performance.now = () => now;
  window.requestAnimationFrame = cb => { rafs.push(cb); return rafs.length; };
  window.setTimeout = (cb, ms = 0) => { const id = ++timerId; timers.push({ id, at: now + ms, cb }); return id; };
  window.clearTimeout = id => { timers = timers.filter(t => t.id !== id); };
  window.__step = ms => {
    now += ms;
    const due = timers.filter(t => t.at <= now); timers = timers.filter(t => t.at > now);
    due.forEach(t => t.cb());
    const list = rafs; rafs = []; list.forEach(cb => cb(now));
  };
  window.__ohToneLog = [];
  for (const [k, v] of Object.entries(storage)) localStorage.setItem(k, JSON.stringify(v));
}

// Recognize game events from the sound log entries [time, freq, dur, type, vol, slide] (see sfx in src/game.html)
export const isSkipSound = t => t[3] === 'triangle' && Math.abs(t[1] - 523.25) < 1 && t[4] === 0.13;
export const isZoneSound = t => t[2] === 1.4;
export const isPerfectSound = t => t[3] === 'sine' && t[4] === 0.18 && t[2] === 0.25;
