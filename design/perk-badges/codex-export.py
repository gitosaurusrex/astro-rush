"""Export the front badges for the codex: python codex-export.py (Pillow and NumPy).

Keys out the black backdrop that touches the edges (the badge's own dark face stays),
un-premultiplies the antialiased rim from black, crops every badge to the same box and
scales it to 480 px wide, into manual/img/perk-<id>.png."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'manual' / 'img'
T, PAD, W = 48, 10, 480  # darker than T (max channel) counts as backdrop; padding; output width


def key(src):
    a = np.asarray(Image.open(src).convert('RGB')).astype(np.int32)
    mx = a.max(axis=2)
    mask = Image.fromarray(((mx < T) * 255).astype(np.uint8), 'L').copy()
    h, w = mx.shape
    for c in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
        if mask.getpixel(c) == 255:
            ImageDraw.floodfill(mask, c, 128)
    bg = np.asarray(mask) == 128
    alpha = np.full(mx.shape, 255, np.int32)
    alpha[bg] = mx[bg] * 255 // T
    rgb = a.copy()
    m = bg & (alpha > 0)
    rgb[m] = np.minimum(255, a[m] * 255 // alpha[m][:, None])
    return Image.fromarray(np.dstack([rgb, alpha]).astype(np.uint8), 'RGBA')


for k in ['overcharge', 'lock', 'deflector', 'coldburn', 'ghost']:
    im = key(HERE / f'{k}-front.png')
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    im = im.crop((x0 - PAD, y0 - PAD, x1 + PAD, y1 + PAD))
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    im.save(OUT / f'perk-{k}.png')
    print(f'perk-{k}.png', im.size)
