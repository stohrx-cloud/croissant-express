// node tools/probe.mjs "<js expression>" [w h]  -> prints the value evaluated in the page
import { chromium } from './pw.mjs';
const [expr, w='1440', h='900'] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto('file:///' + process.cwd().replace(/\\/g,'/') + '/index.html', { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(expr), null, 1));
await b.close();
