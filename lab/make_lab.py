"""Design lab (temporary): builds recoloured copies of the site's script and stylesheet, one pair per palette.

Run from the repository root after any change to assets/app.js or assets/style.css:
    python lab/make_lab.py

Colours are remapped by role, so the layout is untouched: warm neutrals follow a light > mid > dark ramp,
sea tones follow a sea ramp, and the accent and route colours are swapped one for one.
To remove the lab: delete the lab/ folder and the two "design lab" lines in index.html.
"""
import re, os, colorsys, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAB = os.path.join(ROOT, 'lab')

def h2r(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def r2h(c): return '#%02x%02x%02x' % tuple(max(0, min(255, round(x * 255))) for x in c)
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def lum(c): return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]

# source colours of the atlas design
FLIGHT, TRAIN, ROAD, FERRY, UNKNOWN = '#b0442c', '#0f8a74', '#b88410', '#3572b8', '#7d7466'

# light: paper and unvisited land. mid: visited land. dark: text. sea_l / sea_d: sea and its darker lines.
PALETTES = {
  'chart':  dict(name='Sea chart',      light='#f7f5ef', mid='#e3d3ae', dark='#1d2b3a', sea_l='#d3e3ee', sea_d='#4d7391', routes=['#b93a2e', '#0c8c7a', '#b88410', '#2f6dbb', '#6f7780']),
  'poster': dict(name='Airline poster', light='#f8f0dc', mid='#ecc877', dark='#1f3d47', sea_l='#bcdad4', sea_d='#3d7f7a', routes=['#e2583e', '#1b7f79', '#a06a00', '#2f5f9e', '#6d7a78']),
  'forest': dict(name='Forest',         light='#f5f3ea', mid='#cdd7ae', dark='#1f3327', sea_l='#cfe3e6', sea_d='#4f8088', routes=['#c2452d', '#0b7f86', '#a8760a', '#3a63b0', '#737a6e']),
  'ink':    dict(name='Ink and paper',  light='#fafaf8', mid='#d9d9d6', dark='#1a1a1a', sea_l='#e4eaee', sea_d='#6a7f8c', routes=['#d0021b', '#0e8f7a', '#b98500', '#2c6fd1', '#777777']),
  'dusk':   dict(name='Dusk',           light='#f6efe9', mid='#e6c3ae', dark='#2d2340', sea_l='#cfd6ea', sea_d='#5a6aa3', routes=['#c7365f', '#0d8a7c', '#b5800e', '#3b6bd0', '#7a7385']),
  'night':  dict(name='Night flight',   light='#111a2c', mid='#2f4470', dark='#ece6d8', sea_l='#0a1120', sea_d='#6f86ad', routes=['#f2a541', '#4fd1b8', '#e8d26a', '#7fb2ff', '#9aa3b5']),
}
L_HI, L_MID, L_LO = lum(h2r('#fffdf8')), lum(h2r('#dcc394')), lum(h2r('#2b2620'))

def remap(hexc, p):
    k = hexc.lower()
    swap = dict(zip([FLIGHT, TRAIN, ROAD, FERRY, UNKNOWN], p['routes']))
    if k in swap: return swap[k]
    if k in ('#7a6a8f', '#3f7d4e'): return k                    # purpose dots keep their own colours
    c = h2r(k); h, l, s = colorsys.rgb_to_hls(*c); hue = h * 360; L = lum(c)
    if 150 <= hue <= 215 and s < 0.45:                            # sea family
        t = max(0, min(1, (L - 0.35) / (0.88 - 0.35))); return r2h(mix(h2r(p['sea_d']), h2r(p['sea_l']), t))
    if L >= L_MID: return r2h(mix(h2r(p['mid']), h2r(p['light']), max(0, min(1, (L - L_MID) / (L_HI - L_MID)))))
    return r2h(mix(h2r(p['dark']), h2r(p['mid']), max(0, min(1, (L - L_LO) / (L_MID - L_LO)))))

def recolour(text, p):
    text = re.sub(r'#[0-9a-fA-F]{6}\b', lambda m: remap(m.group(0), p), text)
    def rgba(m):
        r, g, b = (int(m.group(i)) for i in (1, 2, 3)); n = h2r(remap('#%02x%02x%02x' % (r, g, b), p))
        return 'rgba(%d,%d,%d,%s)' % (round(n[0] * 255), round(n[1] * 255), round(n[2] * 255), m.group(4))
    return re.sub(r'rgba\((\d+),\s*(\d+),\s*(\d+),\s*([^)]+)\)', rgba, text)

def main():
    js = open(os.path.join(ROOT, 'assets', 'app.js'), encoding='utf-8').read()
    css = open(os.path.join(ROOT, 'assets', 'style.css'), encoding='utf-8').read()
    for key, p in PALETTES.items():
        open(os.path.join(LAB, 'app.%s.js' % key), 'w', encoding='utf-8').write(recolour(js, p))
        extra = '\n.maplibregl-ctrl-attrib,.maplibregl-ctrl-attrib a{color:#9aa3b5!important}\n' if key == 'night' else ''
        open(os.path.join(LAB, 'style.%s.css' % key), 'w', encoding='utf-8').write(recolour(css, p) + extra)
    names = {'atlas': 'Atlas (current)'}; names.update({k: p['name'] for k, p in PALETTES.items()})
    open(os.path.join(LAB, 'palettes.js'), 'w', encoding='utf-8').write('window.LAB_PALETTES=' + json.dumps(names) + ';\n')
    print('design lab: %d palettes written' % len(PALETTES))

if __name__ == '__main__': main()
