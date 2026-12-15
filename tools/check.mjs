// node tools/check.mjs [chrome|webkit]   order flow + layout audit at several sizes
import { chromium, webkit } from './pw.mjs';
const eng = process.argv[2] || 'chrome';
const b = eng === 'webkit' ? await webkit.launch({ executablePath: 'C:/Users/zacbe/AppData/Local/ms-playwright/webkit-2391/Playwright.exe' }) : await chromium.launch({ channel: 'chrome' });
const url = 'file:///' + process.cwd().replace(/\\/g,'/') + '/' + (process.env.PAGE || 'index.html');
let bad = 0; const fail = (m) => { bad++; console.log('  FAIL', m); };
for (const [w, h] of [[1440, 900], [1280, 720], [1024, 768], [820, 1180], [430, 932], [390, 844], [360, 740], [844, 390]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1300);
  console.log(`${eng} ${w}x${h}`);
  const a = await p.evaluate(() => {
    const out = { sw: document.documentElement.scrollWidth, iw: innerWidth, small: [], taps: [], cut: [], h: [] };
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    document.querySelectorAll('a, button, summary, select, input').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(); if (r.height < 40 || r.width < 40) out.taps.push((e.textContent || e.name || e.tagName).trim().slice(0, 24) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
    document.querySelectorAll('p, li, a, dd, dt, figcaption, small, b, span, label').forEach(e => { if (!vis(e) || !e.childNodes.length || [...e.childNodes].every(n => n.nodeType !== 3 || !n.textContent.trim())) return; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 13) out.small.push(e.textContent.trim().slice(0, 20) + ' ' + f); });
    document.querySelectorAll('img').forEach(e => { if (!vis(e) || e.closest('.band')) return; const r = e.getBoundingClientRect(); if (!e.classList.contains('cc') && (r.left < -1 || r.right > innerWidth + 1)) out.cut.push(e.getAttribute('src') + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); });
    document.querySelectorAll('h1, h2, h3').forEach(e => { if (!vis(e)) return; const lh = parseFloat(getComputedStyle(e).lineHeight); const r = document.createRange(); r.selectNodeContents(e); const lines = new Set([...r.getClientRects()].filter(x => x.width > 2).map(x => Math.round(x.top / 6))).size; if (lines > 2 && !e.classList.contains('name')) out.h.push(e.textContent.trim().slice(0, 24) + ' lines~' + lines); });
    const n = document.querySelector('.name'); const L = [...n.querySelectorAll('.line')].map(s => { const r = document.createRange(); r.selectNodeContents(s); const q = r.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.right)]; });
    out.name = L;
    return out;
  });
  if (a.sw > a.iw) fail('sideways scroll ' + a.sw + ' > ' + a.iw);
  if (a.taps.length) fail('small taps: ' + a.taps.join(' | '));
  if (a.small.length) fail('small text: ' + a.small.slice(0, 6).join(' | '));
  if (a.cut.length) fail('image past the edge: ' + a.cut.join(' | '));
  if (a.h.length) fail('heading over two lines: ' + a.h.join(' | '));
  if (a.name.some(l => l[0] < 0 || l[1] > w)) fail('name off screen ' + JSON.stringify(a.name)); else console.log('  name', JSON.stringify(a.name));
  // order flow
  await p.locator('#menu').scrollIntoViewIfNeeded();
  const first = p.locator('.bar[open] .add').first(); await first.click(); await first.click();
  await p.locator('.bar summary').nth(4).click(); await p.waitForTimeout(650);
  await p.locator('.bar').nth(4).locator('.add').nth(1).click();   // large espresso
  await p.waitForTimeout(500);
  const t =await p.evaluate(() => ({ lines: [...document.querySelectorAll('#ticket-lines li')].map(l => l.innerText.replace(/\s+/g, ' ')), total: document.querySelector('#ticket-total').textContent, bar: document.querySelector('#cart-bar').hidden, badge: document.querySelector('.add.has .n').textContent, opts: document.querySelector('#ticket-time').options.length }));
  if (t.total !== '$44.75') fail('total ' + t.total + ' ' + JSON.stringify(t.lines));
  if (t.lines.length !== 2 || t.badge !== '2' || t.opts < 1) fail('ticket ' + JSON.stringify(t));
  await p.locator('#ticket-lines button[data-by="-1"]').first().click();
  const t2 = await p.evaluate(() => document.querySelector('#ticket-total').textContent);
  if (t2 !== '$24.25') fail('after minus ' + t2);
  await p.waitForTimeout(500);
  await p.fill('#ticket-name', 'Sam'); await p.locator('#ticket-form button[type=submit]').click();
  await p.waitForTimeout(700);
  const d = await p.evaluate(() => ({ done: !document.querySelector('#ticket-done').hidden, text: document.querySelector('#ticket-done-h').textContent, form: document.querySelector('#ticket-form').hidden, lines: document.querySelectorAll('#ticket-lines li').length, has: document.querySelectorAll('.add.has').length }));
  if (!d.done || !d.form || d.lines || d.has || !/Thanks, Sam\. 2 items/.test(d.text)) fail('done ' + JSON.stringify(d)); else console.log('  order ok:', d.text);
  if (errs.length) fail('errors: ' + errs.join(' | '));
  await p.close();
}
await b.close();
console.log(bad ? bad + ' problem(s)' : 'all clear');
