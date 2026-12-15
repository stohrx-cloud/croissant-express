# python -P tools/img.py -> assets/img/*.webp (crops for the page). Sources in research/raw (Pexels) and research/shop-1.jpg (owner's photo).
from PIL import Image, ImageOps
R = 'research/raw/'; O = 'assets/img/'
def save(im, name, w, q=82):
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(O + name + '.webp', quality=q, method=6); print(name, im.size)
def crop(src, box):  # box in 0..1 fractions
    im = Image.open(src); im = ImageOps.exif_transpose(im).convert('RGB'); W, H = im.size
    return im.crop((round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H)))
c = Image.open(O + 'c-b.png')
save(c, 'c', 600, 88); save(c, 'c-s', 300, 86)
ico = c.copy(); ico.thumbnail((180, 180)); sq = Image.new('RGBA', (192, 192), (0, 0, 0, 0)); sq.alpha_composite(ico, ((192 - ico.width) // 2, (192 - ico.height) // 2)); sq.save(O + 'icon.png')
save(crop(R + '31986590.jpg', (0, 0.36, 1, 0.96)), 'pink', 1500)
save(crop(R + '1775033.jpg', (0.05, 0.02, 0.95, 0.98)), 'baguettes', 1000)
save(crop(R + '6226288.jpg', (0.04, 0.08, 0.96, 0.97)), 'pistachio', 1100)
save(crop(R + '1775037.jpg', (0, 0.0, 1, 0.92)), 'sugar', 1000)
save(crop(R + '1775029.jpg', (0.18, 0, 1, 1)), 'togo', 1300)
save(crop(R + '1775034.jpg', (0.12, 0.2, 0.72, 1)), 'plate', 700)
save(crop(R + '13439075.jpg', (0.3, 0.22, 1, 0.92)), 'almond', 1100)
shop = crop('research/shop-1.jpg', (0.075, 0.355, 1, 0.94))
save(shop, 'shop', 1700, 80)
