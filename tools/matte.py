# tools/_venv/Scripts/python.exe tools/matte.py  -> assets/img/c-*.png : croissants cut out of Pexels 31986590 with rembg (isnet-general-use)
import sys
from PIL import Image
from rembg import remove, new_session
src = Image.open('research/raw/31986590.jpg').convert('RGB')
sess = new_session('isnet-general-use')
def cut(box, name, rot):
    im = src.crop(box)
    mask = remove(im, session=sess, only_mask=True, post_process_mask=True)
    out = im.convert('RGBA'); out.putalpha(mask)
    out = out.rotate(rot, expand=True, resample=Image.BICUBIC)
    out = out.crop(out.getbbox())
    out.save(f'assets/img/{name}.png')
    for bgc in ('white', '#1d1c1a'):
        t = Image.new('RGBA', out.size, bgc); t.alpha_composite(out); t.convert('RGB').save(f'research/sheets/{name}-{bgc.strip("#")}.jpg', quality=90)
    print(name, out.size)
cut((110, 2800, 1420, 3580), 'c-b', 90)
cut((480, 1420, 1650, 2000), 'c-c', 90)
cut((820, 2200, 2120, 2760), 'c-d', 90)
cut((1560, 850, 2240, 1600), 'c-a', 45)
