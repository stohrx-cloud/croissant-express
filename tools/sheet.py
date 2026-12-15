# python -P tools/sheet.py  -> research/sheets/<query>.jpg contact sheets with ids
import json, os, io, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
ids = json.load(open('research/ids.json'))
only = sys.argv[1:]
def get(i):
    f = f'research/raw/t{i}.jpg'
    if not os.path.exists(f):
        try:
            req = urllib.request.Request(f'https://images.pexels.com/photos/{i}/pexels-photo-{i}.jpeg?auto=compress&cs=tinysrgb&w=220', headers={'User-Agent': 'Mozilla/5.0'})
            open(f, 'wb').write(urllib.request.urlopen(req, timeout=30).read())
        except Exception as e:
            return None
    try: return Image.open(f).convert('RGB')
    except Exception: return None
for q, lst in ids.items():
    if only and q not in only: continue
    lst = lst[:40]
    with ThreadPoolExecutor(8) as ex: ims = list(ex.map(get, lst))
    cols, cw, ch = 8, 200, 220
    rows = (len(lst) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cw, rows * ch), 'white'); d = ImageDraw.Draw(sheet)
    for k, (i, im) in enumerate(zip(lst, ims)):
        x, y = (k % cols) * cw, (k // cols) * ch
        if im:
            im.thumbnail((cw - 6, ch - 26)); sheet.paste(im, (x + 3, y + 3))
        d.text((x + 4, y + ch - 20), str(i), fill='black')
    sheet.save('research/sheets/' + q.replace(' ', '_') + '.jpg', quality=80)
    print(q, len(lst))
