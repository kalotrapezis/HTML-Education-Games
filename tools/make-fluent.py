#!/usr/bin/env python3
"""Fills emoji/ with the Windows 11 look (Microsoft Fluent Emoji 3D, MIT): only the emoji in emoji.js, 160 px WebP.
Run after make-emoji.py when new emoji appear, then make-emoji.py again (it lists the pictures it finds):

    uv run --with pillow python3 tools/make-fluent.py
"""
import io, json, re, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'emoji'
REPO = 'microsoft/fluentui-emoji'


def get(url):
    return urllib.request.urlopen(url, timeout=30).read()


def raw(path):
    return get(f'https://raw.githubusercontent.com/{REPO}/main/{quote(path)}')


def bare(s):
    return s.replace('\ufe0f', '')


def name(s):
    return '-'.join('%x' % ord(c) for c in bare(s)) + '.webp'


emoji = json.loads(re.search(r'^var EMOJI_SVG = (.*);$', (ROOT / 'emoji.js').read_text(encoding='utf-8'), re.M).group(1))['k']
todo = {name(k): bare(k) for k in emoji if not (OUT / name(k)).exists()}
if todo:
    OUT.mkdir(exist_ok=True)
    paths = [x['path'] for x in json.loads(get(f'https://api.github.com/repos/{REPO}/git/trees/main?recursive=1'))['tree']]
    pics = {m.group(1): p for p in paths if (m := re.match(r'(assets/[^/]+)/(?:Default/)?3D/[^/]+\.png$', p))}
    metas = [p for p in paths if p.endswith('metadata.json')]
    with ThreadPoolExecutor(24) as ex:
        glyphs = {bare(json.loads(b)['glyph']): p.rsplit('/', 1)[0] for p, b in zip(metas, ex.map(raw, metas))}

    def save(item):
        f, k = item
        if glyphs.get(k) not in pics:
            return k
        Image.open(io.BytesIO(raw(pics[glyphs[k]]))).convert('RGBA').resize((160, 160), Image.LANCZOS).save(OUT / f, quality=82, method=6)

    with ThreadPoolExecutor(8) as ex:
        print('δεν υπάρχουν στη Microsoft:', *filter(None, ex.map(save, todo.items())))
print(len(list(OUT.glob('*.webp'))), 'εικόνες')
