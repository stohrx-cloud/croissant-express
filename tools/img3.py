# python -P tools/img3.py -> assets/img/v3-*.webp, photos for the /3 version. Sources in research/raw3 (Pexels).
from PIL import Image, ImageOps
R = 'research/raw3/'; O = 'assets/img/'
def crop(src, box):
    im = ImageOps.exif_transpose(Image.open(R + src)).convert('RGB'); W, H = im.size
    return im.crop((round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H)))
def save(im, name, w, q=80):
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(O + name + '.webp', quality=q, method=6); print(name, im.size)
save(crop('30110688.jpg', (0, 0.06, 1, 0.94)), 'v3-hero', 1400)
save(crop('14686502.jpg', (0, 0, 1, 1)), 'v3-breakfast', 2000)
save(crop('38845331.jpg', (0, 0.1, 1, 0.85)), 'v3-layers', 1400)
save(crop('36405069.jpg', (0, 0.02, 1, 0.9)), 'v3-latte', 1100)
save(crop('5436437.jpg', (0.14, 0, 0.94, 1)), 'v3-butter', 1100)
