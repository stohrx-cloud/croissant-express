# python -P tools/opensheet.py -> research/sheets/open_<query>.jpg ; numbered tiles, index in research/open/index.json
import json, os, io, glob, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
index = {}
def get(it):
    try:
        req = urllib.request.Request(it.get('smaller') or it['image'], headers={'User-Agent': 'Mozilla/5.0 (sample-site photo research)'})
        return Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=25).read())).convert('RGB')
    except Exception as e:
        return None
for f in sorted(glob.glob('research/open/*.json')):
    if f.endswith('index.json'): continue
    q = os.path.basename(f)[:-5]
    d = json.load(open(f, encoding='utf8'))
    items = [it for s in d['sources'] for it in s['items']][:24]
    with ThreadPoolExecutor(8) as ex: ims = list(ex.map(get, items))
    cols, cw, ch = 8, 200, 190
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cw, max(1, rows) * ch), 'white'); dr = ImageDraw.Draw(sheet)
    for k, (it, im) in enumerate(zip(items, ims)):
        x, y = (k % cols) * cw, (k // cols) * ch
        if im: im.thumbnail((cw - 6, ch - 24)); sheet.paste(im, (x + 3, y + 3))
        dr.text((x + 4, y + ch - 18), f"{k} {it['license']} {it['imageWidth']}", fill='black')
        index[f'{q}:{k}'] = {k2: it.get(k2) for k2 in ('ref', 'title', 'creator', 'license', 'page', 'imageWidth', 'imageHeight')}
    sheet.save(f'research/sheets/open_{q}.jpg', quality=80); print(q, len(items))
json.dump(index, open('research/open/index.json', 'w', encoding='utf8'), indent=1)
