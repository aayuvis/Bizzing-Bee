#!/usr/bin/env python3
"""The in-app reader's pictures -> reader-art/*.webp (stamp 20261225c).

They used to stream from a second GitHub Pages site (the books repo). That repo holds the printed books, so it has to be
able to go private, and a private repo's site goes off. They ship with the app now, as small as the screen lets them be.

WHAT IS CUT AND WHY NOBODY CAN SEE IT. A chapter opener and a volume divider are tall pages (928x1152) shown as a short band
(`bnr` in reader.js: object-fit cover, object-position 50% 30%, 210 or 96 px high, card 252-680 px wide): at most 67% of an
opener and 31% of a divider is ever on the screen. The kept band is taken AROUND THE SAME 30% POINT (top = .30 x (1 - keep)),
so `object-position:50% 30%` lands on the same pixels as before at every width. KEEP is the share of the height that stays.
Covers and poem plates (1200x670, wide) keep their whole picture. Nothing is made wider; the few 1400 px pages go to 928.

QUALITY: q72, up by 4 until the WebP is 34 dB or better against the cut picture (webp.py holds the app's plates at 35 dB;
these sit under a dark wash in a 210 px band). Never heavier than its JPEG.

NAMES: the reader's own (reader.js artOf). The covers of the last two companions were drawn as b22 and b23 and the reader asks
for bl and bq, so both showed no cover; RENAME puts that right. DROP is what no page of the reader asks for.

The JPEG masters are NOT in this repo: they are the "Book source" zips in the owner's Drive.
Usage: reader-art.py <folder of the JPEGs>     (writes every file of reader-art/ again)
"""
import glob
import io
import math
import os
import sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops, ImageStat

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'reader-art'))
WIDE = {'cover': 896, 'divider': 928, 'opener': 928, 'pp': 1200}
KEEP = {'opener': .68, 'divider': .42}
RENAME = {'b22-cover': 'bl-cover', 'b22-divider': 'bl-divider', 'b23-cover': 'bq-cover'}
DROP = {'b23-divider', 'pp-and-ain-t-i-a-woman', 'pp-skinny-frog'}


def psnr(a, b):
    st = ImageStat.Stat(ImageChops.difference(a, b))
    rms = math.sqrt(sum(x * x for x in st.rms) / len(st.rms))
    return 99.0 if rms == 0 else 20 * math.log10(255 / rms)


def one(f):
    name = os.path.basename(f)[:-4]
    if name in DROP:
        return None
    kind = 'pp' if name.startswith('pp-') else name.rsplit('-', 1)[1]
    im = Image.open(f).convert('RGB')
    w, h = im.size
    if kind in KEEP and h > w:
        k = KEEP[kind]
        top = round(.30 * (1 - k) * h)
        im = im.crop((0, top, w, top + round(k * h)))
    if im.width > WIDE[kind]:
        im = im.resize((WIDE[kind], round(im.height * WIDE[kind] / im.width)), Image.LANCZOS)
    q = 72
    while True:
        buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=q, method=6)
        db = psnr(im, Image.open(io.BytesIO(buf.getvalue())).convert('RGB'))
        if db >= 34 or q >= 88:
            break
        q += 4
    out = RENAME.get(name, name)
    with open(os.path.join(OUT, out + '.webp'), 'wb') as fh:
        fh.write(buf.getvalue())
    return kind, len(buf.getvalue()), db, out


def main(argv):
    if len(argv) != 1 or not os.path.isdir(argv[0]):
        print(__doc__)
        return 2
    os.makedirs(OUT, exist_ok=True)
    with ProcessPoolExecutor() as p:
        r = [x for x in p.map(one, sorted(glob.glob(os.path.join(argv[0], '*.jpg'))), chunksize=8) if x]
    for k in WIDE:
        s = [x for x in r if x[0] == k]
        print(f'{k:8} {len(s):4} files {sum(x[1] for x in s) / 1048576:6.2f} MB  worst {min(x[2] for x in s):.1f} dB')
    print(f'{len(r)} pictures, {sum(x[1] for x in r) / 1048576:.2f} MB')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
