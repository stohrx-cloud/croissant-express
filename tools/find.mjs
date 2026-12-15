// node tools/find.mjs "query one" "query two" ...  -> research/ids.json (query -> ids)
import { chromium } from './pw.mjs';
import fs from 'fs';
const qs = process.argv.slice(2);
const out = fs.existsSync('research/ids.json') ? JSON.parse(fs.readFileSync('research/ids.json','utf8')) : {};
const b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=-3000,-3000'] });
const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } });
for (const q of qs) {
  const p = await ctx.newPage();
  try {
    await p.goto('https://www.pexels.com/search/' + encodeURIComponent(q) + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
    let ids = [];
    for (let t = 0; t < 8 && ids.length < 20; t++) {
      await p.waitForTimeout(2500);
      await p.mouse.wheel(0, 2500);
      const html = await p.content();
      ids = [...new Set([...html.matchAll(/\/photo\/([a-z0-9-]+?)-(\d+)\//g)].map(m => m[2]))];
    }
    if (!ids.length) console.log('  title:', await p.title());
    out[q] = ids.slice(0, 48);
    console.log(q, ids.length);
  } catch (e) { console.log(q, 'ERR', e.message.slice(0, 80)); }
  await p.close();
  fs.writeFileSync('research/ids.json', JSON.stringify(out, null, 1));
}
await b.close();
