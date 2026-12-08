# Φθινοπωρινό τοπίο 1920×1080 για το seasons.js: δέντρα με πορτοκαλί φύλλωμα, κάστανα, σκιουράκια
import random, json, pathlib, re
random.seed(7)
P = []
P.append('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">')
P.append('<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9c784"/><stop offset=".55" stop-color="#f4a259"/><stop offset="1" stop-color="#e07a3f"/></linearGradient></defs>')
P.append('<rect width="1920" height="1080" fill="url(#g)"/>')
P.append('<circle cx="1480" cy="250" r="120" fill="#ffe8a3" opacity=".85"/>')
P.append('<path d="M0 640 Q300 540 620 610 T1240 590 T1920 600 V1080 H0z" fill="#c9773a"/>')
P.append('<path d="M0 740 Q380 660 760 720 T1520 700 T1920 720 V1080 H0z" fill="#a65a2a"/>')
P.append('<rect y="870" width="1920" height="210" fill="#7b4320"/>')
CROWN = ['#e85d04', '#f48c06', '#faa307', '#dc2f02', '#ffba08', '#d00000']
def tree(x, base, h, r):
    P.append(f'<path d="M{x-16} {base} L{x-10} {base-h} L{x+10} {base-h} L{x+16} {base}z" fill="#5a3216"/>')
    P.append(f'<path d="M{x} {base-h*0.55} L{x-r*0.6} {base-h-r*0.2} M{x} {base-h*0.7} L{x+r*0.55} {base-h-r*0.3}" stroke="#5a3216" stroke-width="10" stroke-linecap="round"/>')
    for _ in range(14):
        cx = x + random.uniform(-r, r); cy = base - h - random.uniform(-r*0.4, r*0.8); rr = random.uniform(r*0.35, r*0.6)
        P.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{rr:.0f}" fill="{random.choice(CROWN)}"/>')
for x, base, h, r in [(230, 900, 330, 150), (640, 880, 260, 120), (1180, 890, 300, 140), (1720, 900, 340, 160)]:
    tree(x, base, h, r)
# φύλλα πεσμένα στο χώμα
LEAF = ['#e85d04', '#faa307', '#dc2f02', '#ffba08', '#9c6644']
for _ in range(160):
    x = random.uniform(0, 1920); y = random.uniform(880, 1075); a = random.uniform(0, 360); s = random.uniform(.6, 1.3)
    P.append(f'<path d="M0 -14 C10 -8 12 6 0 14 C-12 6 -10 -8 0 -14z" fill="{random.choice(LEAF)}" transform="translate({x:.0f} {y:.0f}) rotate({a:.0f}) scale({s:.2f})"/>')
# κάστανα
def chestnut(x, y, s=1):
    P.append(f'<g transform="translate({x} {y}) scale({s})"><path d="M0 -26 C22 -20 30 4 22 16 C12 24 -12 24 -22 16 C-30 4 -22 -20 0 -26z" fill="#6b3a1e"/>'
             f'<path d="M-22 16 C-12 24 12 24 22 16 C14 8 -14 8 -22 16z" fill="#e9c89b"/><ellipse cx="-8" cy="-10" rx="6" ry="9" fill="#fff" opacity=".25"/><path d="M0 -26 l2 -8" stroke="#3b1f0e" stroke-width="4" stroke-linecap="round"/></g>')
for x, y, s in [(420, 985, 1.1), (470, 1010, .9), (900, 1000, 1), (1460, 990, 1.2), (1510, 1020, .9), (1840, 1005, 1)]:
    chestnut(x, y, s)
# σκιουράκια
def squirrel(x, y, s=1, flip=False):
    f = -1 if flip else 1
    P.append(f'<g transform="translate({x} {y}) scale({s*f} {s})">'
             '<path d="M-28 10 C-90 0 -96 -90 -50 -110 C-20 -122 0 -96 -18 -80 C-40 -70 -56 -50 -30 -20z" fill="#b5651d"/>'
             '<path d="M-40 -95 C-28 -104 -14 -98 -22 -84" stroke="#e3a35b" stroke-width="6" fill="none" stroke-linecap="round"/>'
             '<ellipse cx="0" cy="0" rx="32" ry="36" fill="#c87533"/><ellipse cx="8" cy="8" rx="16" ry="22" fill="#f1c48b"/>'
             '<circle cx="18" cy="-42" r="22" fill="#c87533"/><path d="M8 -60 L12 -80 L22 -62z" fill="#c87533"/>'
             '<circle cx="26" cy="-46" r="4.5" fill="#2b1608"/><circle cx="27.5" cy="-47.5" r="1.5" fill="#fff"/><circle cx="39" cy="-38" r="3.5" fill="#3b1f0e"/>'
             '<ellipse cx="22" cy="14" rx="10" ry="8" fill="#a65a2a"/><ellipse cx="-14" cy="34" rx="16" ry="8" fill="#a65a2a"/><ellipse cx="18" cy="34" rx="14" ry="7" fill="#a65a2a"/>'
             '<g transform="translate(30 6)"><path d="M0 -12 C9 -9 12 2 9 7 C5 10 -5 10 -9 7 C-12 2 -9 -9 0 -12z" fill="#6b3a1e"/></g></g>')
squirrel(1000, 960, 1.15)
squirrel(560, 930, .8, True)
P.append('</svg>')
svg = ''.join(P)
print(len(svg))
p = pathlib.Path('seasons.js'); s = p.read_text(encoding='utf-8')
assert '  summer: ' in s and 'autumn:' not in s
s = re.sub(r'(\n  summer: .*\n)', lambda m: m.group(1).rstrip('\n') + ',\n  autumn: ' + json.dumps(svg, ensure_ascii=False) + '\n', s, count=1)
p.write_text(s, encoding='utf-8')
