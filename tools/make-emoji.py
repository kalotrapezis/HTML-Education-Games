#!/usr/bin/env python3
"""Writes emoji.js: every emoji the games use, as a small coloured SVG (Twemoji),
so Windows 7 and other old systems show the same pictures as a new phone.
Re-run after adding emoji to a page:

    uv run --with fonttools python3 tools/make-emoji.py [TwemojiMozilla.ttf]

The font ships with Firefox (…/firefox/fonts/TwemojiMozilla.ttf).
Twemoji graphics: Twitter, Inc and contributors, CC-BY 4.0.
"""
import glob, json, re, subprocess, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = Path(__file__).resolve().parent.parent
FONT = sys.argv[1] if len(sys.argv) > 1 else next(iter(sorted(glob.glob('/snap/firefox/*/usr/lib/firefox/fonts/TwemojiMozilla.ttf')
                                                              + glob.glob('/usr/lib/firefox*/fonts/TwemojiMozilla.ttf'))), None)
if not FONT:
    sys.exit('Δώσε τη διαδρομή του TwemojiMozilla.ttf')

# BMP characters that are pictures even without U+FE0F; every other BMP symbol (← ✓ ★) stays text unless FE0F follows
BMP_PICT = set('⌚⌛⏩⏪⏫⏬⏰⏳◽◾☔☕♈♉♊♋♌♍♎♏♐♑♒♓♿⚓⚡⚪⚫⚽⚾⛄⛅⛎⛔⛪⛲⛳⛵⛺⛽✅✊✋✨❌❎❓❔❕❗➕➖➗➰➿⬛⬜⭐⭕')
CAND = re.compile('(?:[#*0-9]️?⃣'
                  '|[\U0001F1E6-\U0001F1FF]{2}'
                  '|[©®‼-㊙\U0001F000-\U0001FAFF][️\U0001F3FB-\U0001F3FF]?'
                  '(?:‍[☀-➿\U0001F000-\U0001FAFF][️\U0001F3FB-\U0001F3FF]?)*'
                  '|\U0001F3F4[\U000E0061-\U000E007A]+\U000E007F)')

font = TTFont(FONT)
cmap, gset, colr = font.getBestCmap(), font.getGlyphSet(), font['COLR']
pal = font['CPAL'].palettes[0]
asc, desc = font['hhea'].ascent, font['hhea'].descent
assert font['head'].unitsPerEm == 512
lig = {}
for lookup in font['GSUB'].table.LookupList.Lookup:
    for st in lookup.SubTable:
        for first, ligs in getattr(st, 'ligatures', {}).items():
            for l in ligs:
                lig[(first, *l.Component)] = l.LigGlyph


def glyph(seq):
    names = [cmap.get(ord(c)) for c in seq]
    if None in names:
        return None
    for ns in (names, [n for c, n in zip(seq, names) if c != '️']):
        if len(ns) == 1:
            return ns[0]
        if tuple(ns) in lig:
            return lig[tuple(ns)]
    return None


def svg(g):
    adv = font['hmtx'][g][0]
    out = []
    for layer in colr[g] if g in colr.ColorLayers else []:
        pen = SVGPathPen(gset, ntos=lambda v: str(round(v)))
        gset[layer.name].draw(TransformPen(pen, (1, 0, 0, -1, 0, asc)))
        c = pal[layer.colorID]
        fill = '#%02x%02x%02x' % (c.red, c.green, c.blue)
        out.append(f'<path fill="{fill}"{"" if c.alpha == 255 else f" fill-opacity=\"{c.alpha / 255:.2f}\""} d="{pen.getCommands()}"/>')
    if not out:
        return None
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {adv} {asc - desc}">{"".join(out)}</svg>'


files = subprocess.check_output(['git', 'ls-files', '--cached', '--others', '--exclude-standard', '*.html', '*.htm', '*.js', '*.json'], cwd=ROOT, text=True).split()
seen = set()
for f in files:
    if f.startswith('voices/') or f == 'emoji.js':
        continue
    for m in CAND.findall((ROOT / f).read_text(encoding='utf-8', errors='ignore')):
        seen.add(m)

keys, pics, index = {}, [], {}
for s in sorted(seen):
    if len(s) == 1 and ord(s) < 0x10000 and s not in BMP_PICT:
        continue  # text-style symbol (← ✓ ★), fine on every system
    g = glyph(s)
    if g is None:
        print('χωρίς εικόνα:', s, ' '.join('%04X' % ord(c) for c in s), file=sys.stderr)
        continue
    if g not in index:
        p = svg(g)
        if p is None:
            continue
        index[g] = len(pics)
        pics.append(p)
    keys[s] = index[g]
    if len(s) == 2 and s[1] == '\ufe0f' and (s[0] in BMP_PICT or ord(s[0]) > 0xFFFF):
        keys.setdefault(s[0], index[g])  # a picture even without the selector

# newer than the font: borrow a close picture (recoloured where that is enough)
for s, (other, recolor) in {'🩷': ('❤️', ('#dd2e44', '#f4abba')), '🪽': ('🪶', None), '🖧': ('🌐', None)}.items():
    if s in seen and s not in keys:
        p = svg(glyph(other))
        if recolor:
            assert recolor[0] in p, recolor
            p = p.replace(*recolor)
        keys[s] = len(pics)
        pics.append(p)

code = (ROOT / 'tools' / 'emoji-runtime.js').read_text(encoding='utf-8')
# όσα έχουν εικόνα των Windows 11 (φάκελος emoji/, tools/make-fluent.py)
fluent = [k for k in keys if (ROOT / 'emoji' / ('-'.join('%x' % ord(c) for c in k if c != '\ufe0f') + '.webp')).exists()]
data = json.dumps({'k': keys, 'p': pics, 'f': fluent, 'a': round(asc / 512, 4), 'd': round(desc / 512, 4)}, ensure_ascii=False, separators=(',', ':'))
(ROOT / 'emoji.js').write_text(
    '// Φτιάχνεται από tools/make-emoji.py — μην το αλλάζεις με το χέρι.\n'
    '// Twemoji graphics © Twitter, Inc and other contributors, CC-BY 4.0 (https://github.com/jdecked/twemoji)\n'
    f'var EMOJI_SVG = {data};\n' + code, encoding='utf-8')
print(len(keys), 'emoji,', len(pics), 'εικόνες,', (ROOT / 'emoji.js').stat().st_size // 1024, 'KB')
