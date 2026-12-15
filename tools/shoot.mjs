// node tools/shoot.mjs <outdir> [w h dpr] [--full] [--webkit]   screenshots per section (or one full page)
import { chromium, webkit } from './pw.mjs';
import fs from 'fs';
const [out='shots', w='1440', h='900', dpr='1'] = process.argv.slice(2).filter(a=>!a.startsWith('--'));
const full = process.argv.includes('--full');
fs.mkdirSync(out, { recursive: true });
const b = process.argv.includes('--webkit') ? await webkit.launch({ executablePath: 'C:/Users/zacbe/AppData/Local/ms-playwright/webkit-2391/Playwright.exe' }) : await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
p.on('console', m => { if (m.type() === 'error') console.log('console error:', m.text()); });
p.on('pageerror', e => console.log('page error:', e.message));
await p.goto('file:///' + process.cwd().replace(/\\/g,'/') + '/' + (process.env.PAGE || 'index.html'), { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 300) { await p.evaluate(y => scrollTo({top:y,behavior:'instant'}), y); await p.waitForTimeout(40); }
await p.evaluate(() => { scrollTo({top:0,behavior:'instant'}); document.querySelectorAll('.rv').forEach(e => e.classList.add('in')); });
await p.waitForTimeout(1600);
if (full) { await p.screenshot({ path: `${out}/full-${w}.jpg`, fullPage: true, type: 'jpeg', quality: 72 }); }
else {
  const secs = await p.evaluate(() => [...document.querySelectorAll('header.hero, main > section, footer')].map(s => [s.className.split(' ')[0], s.getBoundingClientRect().top + scrollY, s.offsetHeight]));
  for (const [n, top, hgt] of secs) {
    for (let k = 0; k * +h < hgt && k < 4; k++) {
      await p.evaluate(y => scrollTo({top:y,behavior:'instant'}), top + k * +h); await p.waitForTimeout(600);
      await p.screenshot({ path: `${out}/${w}-${n}-${k}.jpg`, type: 'jpeg', quality: 78 });
    }
  }
}
console.log('page height', H);
await b.close();
