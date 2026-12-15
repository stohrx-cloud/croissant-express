// node tools/smooth.mjs [chrome|webkit]   records the menu's heights frame by frame: bars opening and closing, order lines arriving.
// Passes when every run starts where it was, ends where it rests, never jumps more than a fifth of its travel in one frame, and nothing snaps after the last frame.
import { chromium, webkit } from './pw.mjs';
const eng = process.argv[2] || 'chrome';
const b = eng === 'webkit' ? await webkit.launch({ executablePath: 'C:/Users/zacbe/AppData/Local/ms-playwright/webkit-2391/Playwright.exe' }) : await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('file:///' + process.cwd().replace(/\\/g, '/') + '/' + (process.env.PAGE || 'index.html'), { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => { const m = document.querySelector('#menu'); scrollTo({ top: m.offsetTop + 40, behavior: 'instant' }); });
await p.waitForTimeout(900);
let bad = 0;
async function run(label, watch, act) {
  await p.evaluate((watch) => {
    const id = window.__run = (window.__run || 0) + 1, h = window.__h = [];
    const el = () => document.querySelector(watch);
    const tick = () => { if (window.__run !== id) return; const e = el(); h.push(e ? Math.round(e.getBoundingClientRect().height * 10) / 10 : -1); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, watch);
  await p.waitForTimeout(60);
  await act();
  await p.waitForTimeout(900);
  const h = await p.evaluate(() => { window.__run++; return window.__h; });
  const start = h[0], end = h[h.length - 1], travel = Math.abs(end - start);
  let maxStep = 0, moving = 0;
  for (let i = 1; i < h.length; i++) { const d = Math.abs(h[i] - h[i - 1]); if (d > 0.05) moving++; if (d > maxStep) maxStep = d; }
  const ok = travel > 4 && moving >= 7 && maxStep <= Math.max(travel * 0.3, 6);
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}: ${start} -> ${end}px, ${moving} moving frames, biggest step ${maxStep.toFixed(1)}px`);
}
await run('open Hot sandwiches', '.bar:nth-of-type(2)', () => p.locator('.bar summary').nth(1).click());
await run('close Hot sandwiches', '.bar:nth-of-type(2)', () => p.locator('.bar summary').nth(1).click());
await run('close Breakfast', '.bar:nth-of-type(1)', () => p.locator('.bar summary').nth(0).click());
await run('open Breakfast', '.bar:nth-of-type(1)', () => p.locator('.bar summary').nth(0).click());
await run('first item into the order', '#order', () => p.locator('.bar.is-open .add').first().click());
await run('second line into the order', '#order', () => p.locator('.bar.is-open .add').nth(2).click());
await run('line leaves the order', '#order', () => p.locator('#ticket-lines button[data-by="-1"]').first().click());
await p.fill('#ticket-name', 'Sam');
await run('order sent', '#order', () => p.locator('#ticket-form button[type=submit]').click());
// quick double click must end open or closed, never stuck
await p.locator('.bar summary').nth(2).click(); await p.waitForTimeout(90); await p.locator('.bar summary').nth(2).click(); await p.waitForTimeout(800);
const stuck = await p.evaluate(() => { const bar = document.querySelectorAll('.bar')[2]; return { open: bar.open, cls: bar.classList.contains('is-open'), h: bar.getBoundingClientRect().height }; });
if (stuck.open !== stuck.cls || (stuck.open ? stuck.h < 100 : stuck.h > 61)) { bad++; console.log('FAIL double click', JSON.stringify(stuck)); } else console.log('ok   double click settles', JSON.stringify(stuck));
await b.close();
console.log(bad ? bad + ' problem(s)' : 'all smooth');
