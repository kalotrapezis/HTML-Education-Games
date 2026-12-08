# Ανθισμένες αμυγδαλιές και τριανταφυλλιές για το θέμα «Άνοιξη» του seasons.js (μπαίνουν στη λιβαδιά του Πάσχα, πίσω από τα λουλούδια).
# Γράφει τη γραμμή «var SEASON_ALMOND = …» στο seasons.js:  python3 tools/make-almond.py
import random, json, math, pathlib, re
random.seed(5)
P = ['<g id="almond">']
def branch(x, y, ang, length, w, depth, tips):
    x2 = x + math.cos(ang) * length; y2 = y - math.sin(ang) * length
    P.append(f'<path d="M{x:.0f} {y:.0f} L{x2:.0f} {y2:.0f}" stroke="#4a2e1c" stroke-width="{w:.1f}" stroke-linecap="round"/>')
    if depth <= 1: tips.append((x2, y2))  # άνθη και στη μέση των κλαδιών, όχι μόνο στις άκρες
    if depth == 0: return
    for d in (-0.45, 0.4) if depth > 1 else (-0.5, 0.05, 0.5):
        branch(x2, y2, ang + d + random.uniform(-.15, .15), length * random.uniform(.62, .75), w * .68, depth - 1, tips)
def tree(x, base, h, s=1):
    tips = []
    P.append(f'<path d="M{x-18*s:.0f} {base} Q{x-6*s:.0f} {base-h*.4:.0f} {x:.0f} {base-h*.55:.0f} Q{x+6*s:.0f} {base-h*.4:.0f} {x+18*s:.0f} {base}z" fill="#4a2e1c"/>')
    branch(x, base - h * .5, math.pi / 2 + .1, h * .35, 14 * s, 3, tips)
    BL = ['#ffffff', '#fff0f5', '#ffd6e0', '#ffc2d4', '#fde2e4']
    for tx, ty in tips:  # σύννεφα από άνθη γύρω από κάθε άκρη κλαδιού
        for _ in range(18):
            a = random.uniform(0, 6.283); r = random.uniform(0, 62 * s)
            cx, cy, rr = tx + math.cos(a) * r, ty + math.sin(a) * r * .8, random.uniform(9, 17) * s
            P.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{rr:.0f}" fill="{random.choice(BL)}"/>')
        P.append(f'<circle cx="{tx:.0f}" cy="{ty:.0f}" r="{4*s:.1f}" fill="#e05780"/>')
tree(250, 830, 420, 1.1)
tree(1690, 820, 400, 1.05)
tree(980, 800, 300, .8)
# τριανταφυλλιές: θάμνος με φύλλα και τριαντάφυλλα (κύκλοι με σπείρα)
def rose(x, y, c, r=16):
    P.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="{c}"/><path d="M{x-r*.55:.0f} {y:.0f} a{r*.55:.0f} {r*.55:.0f} 0 1 1 {r*.55:.0f} {r*.45:.0f} a{r*.3:.0f} {r*.3:.0f} 0 1 1 {r*.1:.0f} -{r*.5:.0f}" fill="none" stroke="#7a0b2a" stroke-width="2.5" opacity=".55"/>')
for bx, by, c in [(560, 1010, '#e5383b'), (1370, 1000, '#ff70a6'), (1880, 1030, '#e5383b'), (60, 1040, '#ff70a6')]:
    for _ in range(9):
        P.append(f'<ellipse cx="{bx+random.uniform(-70,70):.0f}" cy="{by+random.uniform(-25,35):.0f}" rx="{random.uniform(16,26):.0f}" ry="{random.uniform(10,15):.0f}" fill="{random.choice(["#2d6a4f","#40916c","#52b788"])}"/>')
    for _ in range(5):
        rose(bx + random.uniform(-60, 60), by + random.uniform(-30, 20), c, random.randint(13, 18))
P.append('</g>')
g = ''.join(P)
p = pathlib.Path(__file__).resolve().parent.parent / 'seasons.js'
s = p.read_text(encoding='utf-8')
line = 'var SEASON_ALMOND = ' + json.dumps(g, ensure_ascii=False) + ';  // από το tools/make-almond.py\n'
s = re.sub(r'var SEASON_ALMOND = .*\n', lambda m: line, s) if 'var SEASON_ALMOND' in s else s.replace('\nvar SITE_THEMES', '\n' + line + 'var SITE_THEMES', 1)
p.write_text(s, encoding='utf-8')
print(len(g))
