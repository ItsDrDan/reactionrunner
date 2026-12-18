#!/usr/bin/env python3
"""Convert ChatGPT PNGs in art-src/ to the game's WebP files in assets/.

python3 tools/art-convert.py            # every PNG in art-src/
python3 tools/art-convert.py ach-score  # only these names

Badges and mode tiles: white around the circle made transparent, 256 px.
v1.10 world art (art-src/world/): ob-/prop- cutouts 384 px, pick-/crate- 256 px, gate- cutouts and
bg-zone-/panel-header 1280 px wide.
Portraits 384 px, poses 512 px, logo 512 px, scenes/backdrop 1280 px wide,
share.png -> share.jpg 1200 x 630. Needs Pillow only (no numpy).
"""
import glob, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, 'art-src'), os.path.join(ROOT, 'assets')
KEY = (1, 254, 3)


def cutout(im, tol=40):
    rgb = im.convert('RGB'); w, h = rgb.size
    for p in [(0, 0), (w-1, 0), (0, h-1), (w-1, h-1), (w//2, 0), (w//2, h-1), (0, h//2), (w-1, h//2)]:
        if min(rgb.getpixel(p)) >= 200:
            ImageDraw.floodfill(rgb, p, KEY, thresh=tol)
    r, g, b = rgb.split()
    m = ImageChops.multiply(ImageChops.multiply(r.point(lambda v: 255 if v == KEY[0] else 0),
                                                g.point(lambda v: 255 if v == KEY[1] else 0)),
                            b.point(lambda v: 255 if v == KEY[2] else 0))
    alpha = ImageChops.invert(m).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    return rgba.crop(rgba.getbbox())


def square(im):
    w, h = im.size; s = max(w, h)
    c = Image.new('RGBA', (s, s), (0, 0, 0, 0)); c.paste(im, ((s-w)//2, (s-h)//2)); return c


def save(im, name, size, q=86):
    im = im.copy(); im.thumbnail((size, size), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=q, method=6); return im.size


only = set(sys.argv[1:])
os.makedirs(OUT, exist_ok=True)
for f in sorted(glob.glob(os.path.join(SRC, '*.png')) + glob.glob(os.path.join(SRC, 'world', '*.png'))):
    n = os.path.basename(f)[:-4]
    if only and n not in only:
        continue
    im = Image.open(f)
    if n.startswith(('ach-', 'mode-')):
        print(n, save(square(cutout(im)), n, 256))
    elif n == 'logo':
        print(n, save(square(im.crop(im.getbbox()) if im.mode == 'RGBA' else cutout(im)), n, 512))
    elif n.startswith(('por-', 'pose-')):
        print(n, save(square(cutout(im)), n, 384 if n.startswith('por') else 512))
    elif n.startswith('gate-') or n == 'ob-hood':   # gate faces + the full-width hood bar: transparent, 1280 wide
        print(n, save(cutout(im), n, 1280))
    elif n.startswith(('ob-', 'prop-')):      # v1.10 world cutouts: long side 384
        print(n, save(cutout(im), n, 384))
    elif n.startswith(('pick-', 'crate-')):   # pickups and power-up crates: 256
        print(n, save(square(cutout(im)), n, 256))
    elif n == 'panel-header':
        print(n, save(im.convert('RGB'), n, 1280, 80))
    elif n.startswith(('scene-', 'bg-')):
        print(n, save(im.convert('RGB'), n, 1280, 82))
    elif n == 'share':
        s = im.convert('RGB').resize((1260, 630), Image.LANCZOS).crop((30, 0, 1230, 630))
        s.save(os.path.join(ROOT, 'share.jpg'), 'JPEG', quality=85, optimize=True); print('share.jpg', s.size)
