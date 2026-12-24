# /// script
# requires-python = ">=3.10"
# dependencies = ["brotli==1.2.1", "fonttools==4.69.1", "uharfbuzz==0.57.0"]
# ///
import hashlib
import html
import io
import os
import re
import subprocess
import sys
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCE = 'https://raw.githubusercontent.com/google/fonts/8f0bd9221b9358fc2dca3cd8919ae95050546be7/ofl/newsreader/Newsreader%5Bopsz,wght%5D.ttf'
SHA256 = '8a08d13f8a6c0d51be379a60af84f945f65369a67e509ee3c3bdcc421254d7c1'
FILES = {'newsreader-400.woff2': 400, 'newsreader.woff2': (400, 600)}
CHARACTERS = (
    ' !"#$%&\'()*+,-./0123456789:;=?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]_abcdefghijklmnopqrstuvwxyz{}~'
    '\u00a0©²·×éć–—‘’“”…−'
)
# Newsreader itself has no glyph for these, so the browser always draws them in another font.
NOT_IN_NEWSREADER = '→Σ'


def cut(source, weight):
    font = instancer.instantiateVariableFont(TTFont(io.BytesIO(source), recalcTimestamp=False), {'wght': weight})
    # fontTools packs kerning larger, without a word, when uharfbuzz is absent; asking for it turns that into an error.
    font.cfg['fontTools.ttLib.tables.otBase:USE_HARFBUZZ_REPACKER'] = True
    options = subset.Options(hinting=False, layout_features=['kern', 'liga', 'pnum', 'rvrn', 'tnum'], name_IDs=range(7))
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=CHARACTERS)
    subsetter.subset(font)
    font.flavor = 'woff2'
    return font


def check():
    fonts = {name: TTFont(os.path.join(ROOT, 'fonts', name)).getBestCmap() for name in FILES}
    missing = 0
    for page in subprocess.check_output(['git', 'ls-files', '*.html'], cwd=ROOT, text=True).split():
        with open(os.path.join(ROOT, page), encoding='utf-8') as handle:
            text = re.sub(r'<(script|style|title)\b.*?</\1>|<[^>]*>', '', handle.read(), flags=re.S)
        for character in sorted(set(html.unescape(text)) - set('\n\r\t' + NOT_IN_NEWSREADER)):
            lacking = [name for name, cmap in fonts.items() if ord(character) not in cmap]
            if lacking:
                missing += 1
                print(f'{page}: {character} U+{ord(character):04X} is not in {", ".join(lacking)}')
    print('characters missing from the reading font:', missing)
    return 1 if missing else 0


def main():
    if '--check' in sys.argv:
        sys.exit(check())
    source = urllib.request.urlopen(SOURCE).read()
    if hashlib.sha256(source).hexdigest() != SHA256:
        sys.exit('the downloaded Newsreader is not the pinned version')
    for name, weight in FILES.items():
        path = os.path.join(ROOT, 'fonts', name)
        cut(source, weight).save(path)
        print(name, os.path.getsize(path), 'bytes')


if __name__ == '__main__':
    main()
