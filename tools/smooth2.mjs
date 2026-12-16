// node tools/smooth1.mjs [chrome|webkit]   the /2 page: board height frame by frame while tabs change, and the order ticket.
import { chromium, webkit } from './pw.mjs';
const eng = process.argv[2] || 'chrome';
const b = eng === 'webkit' ? await webkit.launch({ executablePath: 'C:/Users/zacbe/AppData/Local/ms-playwright/webkit-2391/Playwright.exe' }) : await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('file:///' + process.cwd().replace(/\\/g, '/') + '/2/index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => { const m = document.querySelector('#menu'); scrollTo({ top: m.offsetTop + 40, behavior: 'instant' }); });
  await p.waitForTimeout(1500);   // let the jump settle: headless Chrome runs one long graphics task about a second after it
  const click = (sel, n = 0) => p.evaluate(([sel, n]) => document.querySelectorAll(sel)[n].click(), [sel, n]);
  async function run(label, watch, act) {
    await p.evaluate((watch) => {
      const id = window.__run = (window.__run || 0) + 1, hh = window.__h = [];
      const tick = () => { if (window.__run !== id) return; const e = document.querySelector(watch); hh.push(e ? Math.round(e.getBoundingClientRect().height * 10) / 10 : -1); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, watch);
    await p.waitForTimeout(60);
    await act();
    await p.waitForTimeout(900);
    const hh = await p.evaluate(() => { window.__run++; return window.__h; });
    const start = hh[0], end = hh[hh.length - 1], travel = Math.abs(end - start);
    let maxStep = 0, moving = 0;
    for (let i = 1; i < hh.length; i++) { const d = Math.abs(hh[i] - hh[i - 1]); if (d > 0.05) moving++; if (d > maxStep) maxStep = d; }
    const ok = travel > 4 && moving >= 7 && maxStep <= Math.max(travel * 0.3, 6);
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${w} ${label}: ${start} -> ${end}px, ${moving} moving frames, biggest step ${maxStep.toFixed(1)}px`);
  }
  await run('to Sandwiches', '.board', () => click('.tab', 1));
  await run('to Salads', '.board', () => click('.tab', 2));
  await run('to Coffee', '.board', () => click('.tab', 3));
  await run('back to Breakfast', '.board', () => click('.tab', 0));
  await run('first item into the order', '#order', () => click('.panel:not([hidden]) .add', 0));
  await run('second line into the order', '#order', () => click('.panel:not([hidden]) .add', 2));
  await run('line leaves the order', '#order', () => click('#ticket-lines button[data-by="-1"]', 0));
  await p.fill('#ticket-name', 'Sam');
  await run('order sent', '#order', () => click('#ticket-form button[type=submit]', 0));
  // two quick tab changes must settle on the last one at its resting height
  await click('.tab', 1); await p.waitForTimeout(90); await click('.tab', 4); await p.waitForTimeout(800);
  const s = await p.evaluate(() => ({ on: [...document.querySelectorAll('.tab')].findIndex(t => t.getAttribute('aria-selected') === 'true'), shown: [...document.querySelectorAll('.panel')].map(x => !x.hidden).join(), h: document.querySelector('#panels').getBoundingClientRect().height, inner: document.querySelector('.panel:not([hidden])').getBoundingClientRect().height }));
  const ok = s.on === 4 && s.shown === 'false,false,false,false,true,false' && Math.abs(s.h - s.inner - 8) < 1.5;
  if (!ok) bad++;
  console.log((ok ? 'ok  ' : 'FAIL') + ` ${w} quick double change settles`, JSON.stringify(s));
  await p.close();
}
await b.close();
console.log(bad ? bad + ' problem(s)' : 'all smooth');
