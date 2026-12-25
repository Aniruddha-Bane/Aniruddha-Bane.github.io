"""Grade and size the two licensed photographs used on the site.

Usage: python scripts/build-photos.py <folder with gifts.jpg and saopaulo.jpg>
Sources (Unsplash License, free to use):
  gifts.jpg     https://unsplash.com/photos/iqS86XfX7TY   Igor Omilaev
  saopaulo.jpg  https://unsplash.com/photos/u2rwF2C3wgo   Daniel Esteves (São Paulo, Octávio Frias de Oliveira bridge)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "public" / "photo"
OUT.mkdir(parents=True, exist_ok=True)

NIGHT, TEAL, IVORY = (np.array(c, float) / 255 for c in ((4, 34, 36), (22, 120, 113), (244, 241, 233)))
ORANGE, PEACH = (np.array(c, float) / 255 for c in ((255, 124, 46), (255, 205, 160)))


def ramp(l, stops):
    xs = [s[0] for s in stops]
    return np.stack([np.interp(l, xs, [s[1][k] for s in stops]) for k in range(3)], -1)


def grade(im, warm_from, warm_to, lift=1.0):
    """Neutral tones move to teal; anything warm in the photo becomes the brand orange."""
    a = np.asarray(im, float) / 255
    l = np.clip((a * [0.299, 0.587, 0.114]).sum(-1) * lift, 0, 1)
    warmth = a[..., 0] - np.maximum(a[..., 1] * 0.55 + a[..., 2] * 0.45, 0)
    w = np.clip((warmth - warm_from) / (warm_to - warm_from), 0, 1)[..., None]
    cool = ramp(l, [(0, NIGHT * 0.72), (0.12, NIGHT), (0.45, TEAL), (1, IVORY)])
    lw = np.clip(a.max(-1), 0, 1)
    hot = ramp(lw, [(0, NIGHT * 0.72), (0.35, ORANGE * 0.42), (0.85, ORANGE), (1, PEACH)])
    return Image.fromarray((np.clip(cool * (1 - w) + hot * w, 0, 1) * 255).astype(np.uint8))


def save(im, name, w, q=78):
    im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(OUT / f"{name}.webp", quality=q, method=6)


gifts = grade(Image.open(SRC / "gifts.jpg").convert("RGB"), 0.06, 0.24, 1.05)
save(gifts.crop((0, 240, 2600, 1702)), "gifts", 2000)
save(gifts.crop((300, 0, 1400, 1950)), "gifts-phone", 860, 74)

city = grade(Image.open(SRC / "saopaulo.jpg").convert("RGB"), 0.10, 0.34, 1.35)
save(city, "saopaulo", 2200)
save(city.crop((330, 0, 1230, 1463)), "saopaulo-phone", 860, 74)
for f in sorted(OUT.glob("*.webp")):
    print(f.name, Image.open(f).size, f.stat().st_size // 1024, "KB")
