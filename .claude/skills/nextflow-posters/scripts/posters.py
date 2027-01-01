"""One idea per poster. Every mark is counted from real figures; see SKILL.md.
Usage: python3 posters.py OUT_DIR [name ...]   (needs playwright, Chrome, pillow, numpy)"""
import json, math, random, re, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
W, H = 1080, 1350
SITE = next((p for p in HERE.parents if (p / 'assets/js/home-2026.js').exists()), pathlib.Path('.'))
SEEN = json.loads(re.search(r'const seen = (\{.*?\});', (SITE / 'assets/js/home-2026.js').read_text('utf8'))[1])
TOTAL = 101865                       # Search Console, July to December 2026, includes 2 with no known region
IMPR, CLICKS = 94792, 664            # Search Console, 22 July to 20 December 2026
NOW, GOAL = 14200, 21300             # Cloudflare monthly count, and the monthly goal
DOWNLOADS = [('India', 28), ('United States', 25), ('Bangladesh', 10), ('Pakistan', 4), ('Brazil', 4), ('elsewhere', 29)]
COUNTS = {}                          # marks actually drawn, checked at the end

def pt(cx, cy, r, deg):
    a = math.radians(deg); return cx + r * math.cos(a), cy + r * math.sin(a)
def arc(cx, cy, r, a0, a1):
    x0, y0 = pt(cx, cy, r, a0); x1, y1 = pt(cx, cy, r, a1)
    return f'M{x0:.2f} {y0:.2f}A{r:.2f} {r:.2f} 0 {int(a1 - a0 > 180)} 1 {x1:.2f} {y1:.2f}'
def wedge(cx, cy, r, a0, a1):
    return arc(cx, cy, r, a0, a1) + f'L{cx} {cy}Z'
def circ(x, y, r, f, extra=''): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{f}" {extra}/>'
def rect(x, y, w, h, f, extra=''): return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{f}" {extra}/>'
def path(d, f='none', extra=''): return f'<path d="{d}" fill="{f}" {extra}/>'
def title(x, y, lines, size, fill, lead=1.0, anchor='start', font='Young', extra=''):
    return ''.join(f'<text x="{x}" y="{y + i * size * lead:.0f}" font-family="{font}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" letter-spacing="{-size * .022:.1f}" {extra}>{t}</text>' for i, t in enumerate(lines))
def note(x, y, lines, fill, size=29, anchor='start', weight=400):
    return ''.join(f'<text x="{x}" y="{y + i * size * 1.3:.0f}" font-family="Bric" font-weight="{weight}" font-size="{size}" fill="{fill}" text-anchor="{anchor}">{t}</text>' for i, t in enumerate(lines))
def sign(fill, x=1016, y=1290): return f'<text x="{x}" y="{y}" font-family="Bric" font-weight="700" font-size="25" fill="{fill}" text-anchor="end">NextFlow Apps</text>'

# 1. One spiral groove, cut into 213 stretches. Every appearance gets the same length of groove.
def record():
    rows = sorted(SEEN.items(), key=lambda k: -k[1]); total = sum(SEEN.values())
    bg, ink = '#f29a38', '#2b1420'; cx, cy, R = 540, 548, 486; ro, ri, pitch = R - 6, 176, 4.0
    defs = ''; o = rect(0, 0, W, H, bg) + circ(cx + 14, cy + 20, R + 10, '#c96f1c') + circ(cx, cy, R + 10, '#1c1216')
    # r falls by `pitch` each turn, so the length played down to radius r is pi (ro^2 - r^2) / pitch
    full = math.pi * (ro ** 2 - ri ** 2) / pitch; radius = lambda done: math.sqrt(ro ** 2 - done * full * pitch / math.pi); ang = lambda r: -90 + 360 * (ro - r) / pitch
    pal = ['#ffd25e', '#ff6f4f', '#56c5b6', '#fff0d2', '#f0587f', '#8f7be0', '#ff9d3c', '#5aa9e6', '#b6d957']; done = 0
    for i, (name, v) in enumerate(rows):
        r0 = radius(done / total); done += v; r1 = radius(done / total); a0, a1 = ang(r0), ang(r1); k = max(2, int((a1 - a0) / 5) + 1)
        pts = [pt(cx, cy, r0 + (r1 - r0) * j / (k - 1), a0 + (a1 - a0) * j / (k - 1)) for j in range(k)]
        o += path('M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts), extra=f'stroke="{pal[i % len(pal)]}" stroke-width="3.1" stroke-linejoin="round"')
        if i < 2:
            rm, fs = (r0 + r1) / 2, (40, 25, 17)[i]; rb = rm - fs * .34
            defs += f'<path id="lab{i}" d="{arc(cx, cy, rb, 180, 359.9)}"/>'
            o += f'<text font-family="Bric" font-weight="700" font-size="{fs}" fill="{ink}" stroke="{pal[i]}" stroke-width="{fs * .42:.0f}" stroke-linejoin="round" paint-order="stroke" text-anchor="middle"><textPath href="#lab{i}" startOffset="{(22, 24, 27)[i]}%">{name}</textPath></text>'
    COUNTS['record stretches'] = len(rows)
    for a in (28, 208): o += path(wedge(cx, cy, R + 8, a, a + 15), '#fff', 'opacity=".13"')
    o += circ(cx, cy, 168, '#1c1216') + circ(cx, cy, 156, '#d93b3b') + circ(cx, cy, 145, 'none', 'stroke="#f7d9a8" stroke-width="2"')
    o += f'<text x="{cx}" y="{cy - 36}" font-family="Young" font-size="76" fill="#fff3dc" text-anchor="middle">213</text>'
    o += note(cx, cy + 62, ['countries', 'and regions'], '#fff3dc', 27, 'middle', 700) + circ(cx, cy, 13, bg) + circ(cx, cy, 13, 'none', 'stroke="#1c1216" stroke-width="3"')
    arm = 'M1002 96L1002 300Q1000 352 962 386L905 436'
    o += f'<g stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="{arm}" stroke="#1c1216" stroke-width="15" opacity=".4" transform="translate(8 14)"/><path d="{arm}" stroke="#fff3dc" stroke-width="14"/></g>'
    o += circ(1002, 92, 48, ink) + circ(1002, 92, 28, '#fff3dc') + circ(1002, 92, 9, '#d93b3b') + '<rect x="-34" y="-17" width="68" height="34" rx="6" fill="#d93b3b" stroke="#fff3dc" stroke-width="4" transform="translate(892 448) rotate(-41)"/>'
    o += title(64, 1152, ['The whole world on one record'], 64, ink)
    o += note(64, 1206, ['One groove for every place Google showed us, July to December 2026.', 'The more often we appeared, the longer that place plays.'], ink, 26)
    return f'<defs>{defs}</defs>' + o + sign(ink)

# 2. The US share is the slice.
def pie():
    share = SEEN['United States'] / TOTAL; sw = 360 * share; COUNTS['pie slice %'] = round(share * 100, 2)
    rnd = random.Random(7); red = '#8f1420'; o = rect(0, 0, W, H, '#fdf0d2')
    for k in range(0, W, 90): o += rect(k, 0, 45, H, '#e8574a', 'opacity=".17"')
    for k in range(0, H, 90): o += rect(0, k, W, 45, '#e8574a', 'opacity=".17"')
    cx, cy, R = 482, 786, 388
    defs, a0, a1 = '', -sw / 2, sw / 2
    def whole():
        s = ''
        n = 54; d = ''
        for i in range(n):
            a, b = 360 * i / n, 360 * (i + 1) / n; x0, y0 = pt(cx, cy, R - 12, a); x1, y1 = pt(cx, cy, R - 12, b); qx, qy = pt(cx, cy, R + 20, (a + b) / 2)
            d += (f'M{x0:.1f} {y0:.1f}' if not i else '') + f'Q{qx:.1f} {qy:.1f} {x1:.1f} {y1:.1f}'
        s += path(d + 'Z', '#d98a35') + path(d + 'Z', '#eeb257', f'transform="translate({cx * .018:.2f} {cy * .018:.2f}) scale(.982)"')
        for i in range(n): 
            x0, y0 = pt(cx, cy, R - 46, 360 * i / n); x1, y1 = pt(cx, cy, R - 14, 360 * i / n + 2.5)
            s += f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#c87928" stroke-width="4" stroke-linecap="round"/>'
        s += circ(cx, cy, R - 50, '#c77a28') + circ(cx, cy, R - 58, '#9d1526')
        pts = []
        while len(pts) < 205:
            a, r = rnd.uniform(0, 360), (R - 84) * math.sqrt(rnd.random()); x, y = pt(cx, cy, r, a)
            if all((x - p) ** 2 + (y - q) ** 2 > 33 ** 2 for p, q in pts): pts.append((x, y))
            elif rnd.random() < .0006: break
        for x, y in pts: s += circ(x, y, 21, '#c9202f') + circ(x + 2, y + 3, 17, '#b3162a') + circ(x - 7, y - 7, 4.5, '#ff9c8d')
        g = lambda f, n0: [n0 + 104 * k for k in range(-4, 5)]
        def strip(pos, ang, lo=-R, hi=R):
            return f'<g transform="rotate({ang} {cx} {cy})">' + rect(cx + lo, cy + pos - 21, hi - lo, 50, '#8a1020', 'opacity=".35"') + rect(cx + lo, cy + pos - 25, hi - lo, 50, '#d98a35') + rect(cx + lo, cy + pos - 22, hi - lo, 41, '#f2bd66') + rect(cx + lo, cy + pos - 12, hi - lo, 5, '#f9d795') + '</g>'
        s += f'<g clip-path="url(#lid)">'
        P = [104 * k for k in range(-3, 4)]
        for p in P: s += strip(p, 45)
        for p in P: s += strip(p, -45)
        for i, p in enumerate(P):        # weave: bring every other crossing back to the top
            for j, q in enumerate(P):
                if (i + j) % 2: s += strip(p, 45, q * -1 - 29, q * -1 + 29)
        return s + '</g>'
    defs += f'<clipPath id="lid"><circle cx="{cx}" cy="{cy}" r="{R - 44}"/></clipPath>'
    defs += f'<clipPath id="slice"><path d="{wedge(cx, cy, R + 40, a0, a1)}"/></clipPath><clipPath id="rest"><path d="{wedge(cx, cy, R + 40, a1, a0 + 360)}"/></clipPath>'
    body = whole(); dx = 104
    o += circ(cx + 10, cy + 20, R + 32, '#7d2018', 'opacity=".25"') + circ(cx, cy, R + 30, '#7fa9b8') + circ(cx, cy, R + 18, '#a9cbd3') + circ(cx, cy, R - 14, '#8fb6c1')
    for x, y, r in ((560, 774, 5), (600, 834, 4), (640, 700, 6), (590, 714, 3.5), (640, 879, 5), (560, 820, 3)): o += circ(x, y, r, '#d98a35')
    o += f'<g clip-path="url(#rest)">{body}</g>'
    o += f'<g transform="translate({dx} 0)"><path d="{wedge(cx, cy, R + 4, a0, a1)}" fill="#5c1712" opacity=".34" transform="translate(4 20)"/><g clip-path="url(#slice)">{body}</g></g>'
    o += title(64, 168, ['America took', '37% of the pie'], 128, red, .98)
    o += note(64, 1263, ['37,662 of our 101,865 Google Search appearances', 'from July to December 2026 were in the United States.'], '#5c1712', 28)
    return f'<defs>{defs}</defs>' + o + sign('#5c1712', y=1299)

# 3. 143 windows, one lit: one click for every 143 appearances.
def windows():
    per = round(IMPR / CLICKS); cols, rows = 11, 13; assert cols * rows == per == 143
    rnd = random.Random(21); o = rect(0, 0, W, H, '#0b1738')
    px, py, x0, y0 = 90, 79, 45, 52; lit = (7, 5); COUNTS['windows'] = 0
    o += rect(20, 24, W - 40, 1066, '#1a2c63') + rect(20, 24, W - 40, 12, '#2a4186') + rect(20, 1078, W - 40, 12, '#2a4186')
    glow = ''
    for r in range(rows):
        for c in range(cols):
            x, y = x0 + c * px + 15, y0 + r * py; w, h = 60, 60; COUNTS['windows'] += 1; on = (c, r) == lit
            g = rect(x - 4, y - 4, w + 8, h + 8, '#111f4c') + rect(x - 8, y + h + 3, w + 16, 6, '#31498f')
            if on:
                glow = f'<circle cx="{x + 30}" cy="{y + 30}" r="290" fill="url(#gl)"/>'
                lx, ly = x, y; continue
            base = rnd.choice(['#22387a', '#1f3470', '#284085', '#1c2f67']); g += rect(x, y, w, h, base)
            k = rnd.random()
            if k < .2: g += path(f'M{x} {y}h{w}v6q-15 8 -20 {h - 6}h-3q0-40 -7-46q-7 6 -7 46h-3q-5-44 -20-{h - 6}z', '#31498f')
            elif k < .36:
                for s in range(rnd.randint(4, 9)): g += rect(x, y + s * 6.5, w, 4, '#385299')
            elif k < .5: g += rect(x, y, w, rnd.choice([18, 28, 38]), '#31498f') 
            elif k < .6: g += path(f'M{x + 18} {y + h}l3-15h18l3 15zM{x + 30} {y + h - 15}q-16-6-15-22q14 4 15 22q1-22 14-25q3 17-14 25z', '#121f4d')
            elif k < .66: g += path(f'M{x + 14} {y + h}q-2-22 9-27l-1-11 7 6h7l7-6-1 12q10 8 8 26zM{x + 49} {y + h}q9-10 2-21', '#121f4d', 'stroke="#121f4d" stroke-width="1"')
            elif k < .74: g += path(f'M{x} {y + 34}L{x + 34} {y}h14L{x} {y + 48}z', '#3a559f')
            g += rect(x + w / 2 - 1.5, y, 3, h, '#111f4c') if rnd.random() < .7 else rect(x, y + 24, w, 3, '#111f4c')
            o += g
    x, y = lx, ly
    o += glow + rect(x - 7, y - 7, 74, 74, '#ffdf85') + rect(x, y, 60, 60, '#ffc53d') + rect(x - 11, y + 65, 82, 8, '#ffdf85')
    o += path(f'M{x} {y}h13q2 34-9 60h-4zM{x + 60} {y}h-11q0 34 8 60h3z', '#ef7d3a')
    o += path(f'M{x + 12} {y + 60}q2-17 15-19v-4q-8-5-7-14q1-11 12-11t12 11q0 9-7 14v4q12 2 14 19z', '#3a1630') + path(f'M{x + 18} {y + 25}q0-17 14-17t14 17', extra='stroke="#3a1630" stroke-width="3.4"') + rect(x + 15, y + 21, 7, 12, '#e0403c', 'rx="3"') + rect(x + 42, y + 21, 7, 12, '#e0403c', 'rx="3"')
    o += title(64, 1196, ['One in 143 came in'], 108, '#ffc53d')
    o += note(64, 1252, ['From 22 July to 20 December 2026, Google showed us', '94,792 times and we got 664 clicks.'], '#d5def7', 28)
    return '<defs><radialGradient id="gl"><stop offset="0" stop-color="#ffb52e" stop-opacity=".62"/><stop offset=".45" stop-color="#ffb52e" stop-opacity=".16"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient></defs>' + o + sign('#ffc53d')

# 4. Sixteen places with exactly one appearance: one stamp each.
ICON = {  # drawn in a 148 x 112 picture area: background, art
 'Andorra': ('#8fc7e8', '<path d="M0 112L38 42l22 34 30-56 58 92z" fill="#3b5b8c"/><path d="M78 42l12-22 13 20-9 8-7-6z M30 57l8-15 9 14-9 5z" fill="#fff"/><path d="M0 112v-14q40-16 74 0t74-4v18z" fill="#2f8a5b"/>'),
 'Burkina Faso': ('#f6b03f', '<circle cx="112" cy="34" r="17" fill="#e2482f"/><path d="M0 96h148v16H0z" fill="#9c4a1e"/><path d="M58 98q6-30-2-44l-22-16 26 8-4-24 12 22 12-26-2 26 26-10-22 18q-8 16 0 46z" fill="#5b2a17"/><g fill="#3f7a3a"><ellipse cx="34" cy="36" rx="15" ry="8"/><ellipse cx="57" cy="19" rx="14" ry="8"/><ellipse cx="82" cy="17" rx="15" ry="8"/><ellipse cx="104" cy="36" rx="15" ry="8" /></g>'),
 'Burundi': ('#d7412f', '<g stroke="#f7e3b5" stroke-width="3"><path d="M44 42l8 52q22 10 44 0l8-52z" fill="#2f7d4f"/><ellipse cx="74" cy="42" rx="30" ry="10" fill="#f7e3b5"/></g><path d="M48 52l10 40 8-44 8 48 8-48 8 44 10-40" fill="none" stroke="#f7e3b5" stroke-width="3"/><path d="M26 14l34 24M122 14L88 38" stroke="#f6b03f" stroke-width="7" stroke-linecap="round"/>'),
 'Christmas Island': ('#1f9c94', '<path d="M0 90q74-20 148 0v22H0z" fill="#f4dca6"/><g fill="none" stroke="#e2402f" stroke-width="6" stroke-linecap="round"><path d="M46 74L26 66M44 82l-22 4M50 90l-16 12M102 74l20-8M104 82l22 4M98 90l16 12M52 62Q34 50 38 34M96 62q18-12 14-28"/></g><ellipse cx="74" cy="76" rx="32" ry="21" fill="#e2402f"/><path d="M28 32q4-16 18-12l-8 10 10 2q-8 12-20 0zM120 32q-4-16-18-12l8 10-10 2q8 12 20 0z" fill="#e2402f"/><circle cx="64" cy="58" r="6" fill="#fff"/><circle cx="84" cy="58" r="6" fill="#fff"/><circle cx="65" cy="58" r="3"/><circle cx="83" cy="58" r="3"/>'),
 'Congo - Brazzaville': ('#f3c64e', '<path d="M0 46q36-18 74-4t74-8v78H0z" fill="#1f7a4a"/><path d="M70 42q-34 16 6 32t-22 38h60q26-26-14-42t-12-28z" fill="#4db5dd"/><path d="M20 62v-26m0 0q-12-6-16 4m16-4q12-8 16 4m-16-4q-4-12-12-10m12 10q4-12 12-10" stroke="#0f4f30" stroke-width="4" fill="none"/><circle cx="116" cy="22" r="11" fill="#e2482f"/>'),
 'Cook Islands': ('#3eb6c9', '<path d="M0 78q18-10 37 0t37 0 37 0 37 0v34H0z" fill="#1c7f9c"/><g fill="#f6b03f"><ellipse cx="42" cy="42" rx="18" ry="8" transform="rotate(-38 42 42)"/><ellipse cx="106" cy="40" rx="18" ry="8" transform="rotate(38 106 40)"/><ellipse cx="50" cy="84" rx="12" ry="7" transform="rotate(40 50 84)"/><ellipse cx="98" cy="84" rx="12" ry="7" transform="rotate(-40 98 84)"/><circle cx="74" cy="22" r="11"/></g><ellipse cx="74" cy="60" rx="29" ry="32" fill="#2f7d4f"/><path d="M74 36l14 10v16l-14 10-14-10V46zM74 28v8M88 46l10-6M88 62l12 6M74 72v20M60 62l-12 6M60 46l-10-6" fill="none" stroke="#bfe08a" stroke-width="3"/>'),
 'Falkland Islands': ('#bcd9ea', '<path d="M0 90h148v22H0z" fill="#7ba05b"/><path d="M52 96q-10-52 22-72 32 20 22 72z" fill="#1d2433"/><path d="M62 96q-6-34 12-44 18 10 12 44z" fill="#fff"/><circle cx="74" cy="32" r="15" fill="#1d2433"/><path d="M70 36h9l-4 12z" fill="#f08a24"/><path d="M60 24q-8 12 2 20M88 24q8 12-2 20" stroke="#f6b03f" stroke-width="5" fill="none"/><circle cx="69" cy="29" r="2" fill="#fff"/><circle cx="79" cy="29" r="2" fill="#fff"/><path d="M60 98h12M77 98h12" stroke="#f08a24" stroke-width="6" stroke-linecap="round"/>'),
 'French Polynesia': ('#f58a7b', '<g fill="#fff6e4"><ellipse cx="74" cy="30" rx="14" ry="23"/><ellipse cx="74" cy="30" rx="14" ry="23" transform="rotate(72 74 58)"/><ellipse cx="74" cy="30" rx="14" ry="23" transform="rotate(144 74 58)"/><ellipse cx="74" cy="30" rx="14" ry="23" transform="rotate(216 74 58)"/><ellipse cx="74" cy="30" rx="14" ry="23" transform="rotate(288 74 58)"/></g><circle cx="74" cy="58" r="13" fill="#f6b03f"/><path d="M0 112q10-34 38-36-6 30-38 36zM148 112q-10-34-38-36 6 30 38 36z" fill="#1f7a5a"/>'),
 'Kiribati': ('#e2402f', '<path d="M34 76a40 40 0 0 1 80 0z" fill="#ffc53d"/><path d="M74 30V16M48 38l-8-12M100 38l8-12M32 58l-14-7M116 58l14-7" stroke="#ffc53d" stroke-width="6" stroke-linecap="round"/><path d="M0 74q12-8 25 0t25 0 25 0 25 0 25 0 25 0v38H0z" fill="#1d4f9c"/><path d="M0 92q12-8 25 0t25 0 25 0 25 0 25 0 25 0" stroke="#fff" stroke-width="5" fill="none"/>'),
 'Liechtenstein': ('#f6d27a', '<path d="M0 112q40-44 148-26v26z" fill="#3f7d4c"/><path d="M34 84V48h16v-8h8v8h14V26h26v24h16v36z" fill="#8b4a3a"/><path d="M66 28l19-20 19 20zM30 50l20-14 20 14z" fill="#2c3763"/><path d="M80 38h9v12h-9zM44 58h8v10h-8zM100 60h8v10h-8z" fill="#f6d27a"/>'),
 'Monaco': ('#9fd6ee', '<path d="M0 84h148v28H0z" fill="#1d5fa8"/><path d="M76 12v62H32q30-16 44-62zM82 22q26 20 32 52H82z" fill="#fff"/><path d="M82 22q26 20 32 52H82z" fill="#e2402f"/><path d="M24 80h100q-8 18-22 18H42q-12 0-18-18z" fill="#2b1420"/>'),
 'Nauru': ('#f6a13f', '<circle cx="108" cy="36" r="19" fill="#ffe08a"/><path d="M0 92q74-22 148 0v20H0z" fill="#1d6fa0"/><path d="M30 96q34-22 74 0z" fill="#f4dca6"/><path d="M64 92q-6-32 4-58" stroke="#6b3a1d" stroke-width="7" fill="none"/><g fill="#1f7a4a"><path d="M68 34Q40 18 24 42q24-12 44-8zM68 34Q90 12 108 36 88 28 68 34zM68 34Q52 2 36 14q20 2 32 20zM68 34Q78 4 94 12 78 16 68 34zM68 34q-22 8-22 30 8-20 22-30zM68 34q22 8 22 30-8-20-22-30z"/></g>'),
 'New Caledonia': ('#7cc7c0', '<path d="M0 88q74-14 148 0v24H0z" fill="#1c7f9c"/><path d="M10 94q50-22 128 0z" fill="#f4dca6"/><g fill="#1f5f43"><path d="M50 10l7 18h-4l9 16h-5l11 20h-6l11 22H27l11-22h-6l11-20h-5l9-16h-4z"/><path d="M100 30l6 14h-4l8 13h-5l9 16h-5l9 14H82l9-14h-5l9-16h-5l8-13h-4z"/></g>'),
 'Réunion': ('#34305e', '<path d="M74 40q-14-18-4-34 2 12 10 14 6-8 2-18 18 18 2 38z" fill="#ffc53d"/><path d="M0 112l54-72h40l54 72z" fill="#7a3550"/><path d="M58 40h34l6 16-8 10 4 18-12 10-4-22-8 8-10-14z" fill="#f2552c"/>'),
 'Togo': ('#8cc8e6', '<path d="M0 92h148v20H0z" fill="#c9762e"/><g fill="#a8532a"><path d="M24 94V52h26v42zM98 94V52h26v42zM50 94V64h48v30z"/></g><path d="M18 54l19-34 19 34zM92 54l19-34 19 34z" fill="#e7b552"/><path d="M66 94V78q8-10 16 0v16z" fill="#4c2415"/><path d="M34 64h6v8h-6zM108 64h6v8h-6z" fill="#4c2415"/>'),
 'Western Sahara': ('#f9cf72', '<circle cx="36" cy="30" r="15" fill="#e2482f"/><path d="M0 76q50-34 90-6 30 18 58-6v48H0z" fill="#e28b3c"/><path d="M0 92q40-22 78 0 36 18 70-4v24H0z" fill="#b95c26"/><g transform="translate(78 30) scale(.85)" fill="#5b2a17"><path d="M0 52V30q0-9 9-9 5-13 12 0 4-12 11 1 9 0 9 9V12q0-7 8-7h8v6h-8v26q-1 5-7 6v9h-4V38H8v14z"/></g>'),
}
def stamps():
    once = sorted(n for n, v in SEEN.items() if v == 1); assert set(once) == set(ICON), set(once) ^ set(ICON); COUNTS['stamps'] = len(once)
    bg = '#14706a'; cream = '#fff4dd'; o = rect(0, 0, W, H, bg); rnd = random.Random(3)
    sw, sh, px, py = 196, 190, 238, 224; ox, oy = (W - 3 * px - sw) / 2, 312
    for i, n in enumerate(once):
        x, y = ox + i % 4 * px, oy + i // 4 * py; rot = rnd.uniform(-2.6, 2.6); g = rect(x + 5, y + 8, sw, sh, '#0a4a47', 'opacity=".55"') + rect(x, y, sw, sh, cream)
        for k in range(13): g += circ(x + 8 + k * 15, y, 4.9, bg) + circ(x + 8 + k * 15, y + sh, 4.9, bg)
        for k in range(12): g += circ(x, y + 12.5 + k * 15, 4.9, bg) + circ(x + sw, y + 12.5 + k * 15, 4.9, bg)
        col, art = ICON[n]; nm = {'Congo - Brazzaville': 'Congo (Brazzaville)'}.get(n, n)
        g += f'<svg x="{x + 17}" y="{y + 17}" width="162" height="122.6" viewBox="0 0 148 112">{rect(0, 0, 148, 112, col)}{art}</svg>'
        g += note(x + 18, y + 166, [nm], '#14413f', 16.6 if len(nm) > 17 else 18.5, weight=700)
        o += f'<g transform="rotate({rot:.2f} {x + sw / 2:.0f} {y + sh / 2:.0f})">{g}</g>'
    def mark(x, y, r, rot):
        s = ''.join(f'<path d="M{r + 10} {-36 + k * 18}q18-12 36 0t36 0 36 0 36 0"/>' for k in range(5))
        return f'<g transform="translate({x} {y}) rotate({rot})" fill="none" stroke="#1b2346" stroke-width="3.6" opacity=".78"><circle r="{r}"/><circle r="{r - 22}"/>{s}<path id="pm{x}" d="M{-r + 15} 0A{r - 15} {r - 15} 0 0 1 {r - 15} 0" stroke="none"/><text font-family="Bric" font-weight="700" font-size="15" fill="#1b2346" stroke="none" text-anchor="middle"><textPath href="#pm{x}" startOffset="50%">NEXTFLOW APPS</textPath></text><text y="11" font-family="Bric" font-weight="700" font-size="31" fill="#1b2346" stroke="none" text-anchor="middle">1×</text></g>'
    o += mark(302, 424, 54, -10) + mark(778, 846, 54, 4)
    o += title(64, 150, ['Sixteen places', 'saw us once'], 116, '#ffd25e', .98)
    o += note(64, 1262, ['Google showed us exactly one time in each of these', 'from July to December 2026. One stamp each.'], cream, 28)
    return o + sign('#ffd25e', y=1299)

# 5. A woven flower for every Bangladesh appearance, set on the tersa diagonal.
F1 = ['....#....', '...###...', '.#.#o#.#.', '.##.#.##.', '##o###o##', '.##.#.##.', '.#.#o#.#.', '...###...', '....#....']
F2 = ['.#..#..#.', '###.#.###', '.#.###.#.', '..#.o.#..', '####o####', '..#.o.#..', '.#.###.#.', '###.#.###', '.#..#..#.']
B1 = ['.....#.....', '....###....', '...##o##...', '..##ooo##..', '.##oo#oo##.', '##oo###oo##', '.##oo#oo##.', '..##ooo##..', '.#.##o##.#.', '###.###.###', '.#...#...#.']
def woven(bits, x, y, c, a, b):
    s = {a: '', b: ''}
    for j, row in enumerate(bits):
        for i, ch in enumerate(row):
            if ch != '.': s[a if ch == '#' else b] += f'M{x + i * c:.1f} {y + j * c:.1f}h{c * .94:.2f}v{c * .8:.2f}h-{c * .94:.2f}z'
    return ''.join(path(d, f) for f, d in s.items())
def jamdani():
    n = SEEN['Bangladesh']; bg, cream, gold = '#a3122f', '#fdeccb', '#f5b544'; o = rect(0, 0, W, H, bg); made = 0
    o += '<g stroke="#8b0d26" stroke-width="1" opacity=".55">' + ''.join(f'<path d="M0 {y}H{W}"/>' for y in range(0, H, 4)) + '</g>'
    cols, rows, px, py = 25, 21, W / 25, 35.4; y0 = 408
    for r in range(rows):
        for c in range(cols):
            band = (c + (r + 1) // 2) % 6; cc = {0: (gold, cream), 1: (gold, bg), 2: ('#ee7f88', cream)}.get(band, (cream, gold))
            o += woven(F2 if band in (0, 1) else F1, c * px + (px - 31) / 2 + (px / 4 if r % 2 else -px / 4) * .98, y0 + r * py + 1, 3.5, *cc); made += 1
    def border(y):
        nonlocal o, made
        o += rect(0, y - 11, W, 3, gold) + rect(0, y + 37.5, W, 3, gold)
        for k in range(31): o += woven(B1, k * W / 31 + (W / 31 - 31.9) / 2, y, 2.9, cream, gold); made += 1
    border(352); border(1169); border(1223); assert made == n == 618, made; COUNTS['jamdani flowers'] = made
    o += f'<text x="60" y="230" font-family="Baloo" font-weight="700" font-size="222" fill="{gold}" letter-spacing="-4">৬১৮</text>'
    o += title(592, 104, ['flowers,', 'one for every', 'time Bangladesh', 'saw us'], 55, cream, 1.06)
    o += rect(0, 1274, W, 76, bg) + note(64, 1318, ['Google Search appearances, July to December 2026'], cream, 25)
    return o + sign(gold, y=1318)

# 6. A hundred downloads as a hundred cups.
def cups():
    bg, ink = '#f7b9b4', '#54162c'; o = rect(0, 0, W, H, bg); rnd = random.Random(11); seq = [i for i, (_, n) in enumerate(DOWNLOADS) for _ in range(n)]; assert len(seq) == 100; COUNTS['cups'] = 100
    def cup(x, y, k, ang, s=1.0):
        S = [('#c65d33', '#a94a26', '#d99a56', None), ('#2f63c9', '#ffffff', '#3b1d17', 1), ('#17785a', '#e9f5ee', '#cf8a4b', 1), ('#7b4bb8', '#fbe9ef', '#ee9aa7', 1), ('#f6c431', '#fff6da', '#26110d', 1), ('#fff1ea', '#f9dcd4', '#c98a5a', 1)][k]
        g = ''
        if k == 0: g += circ(3, 5, 33, '#c97f7c', 'opacity=".6"') + circ(0, 0, 32, S[0]) + circ(0, 0, 27, S[1]) + circ(0, 0, 23, S[2]) + path(arc(0, 0, 15, 190, 262), extra='stroke="#f0c083" stroke-width="4" stroke-linecap="round"')
        else:
            sr, cr = (34, 18) if k == 4 else (40, 26)
            g += circ(3, 5, sr, '#c97f7c', 'opacity=".6"') + circ(0, 0, sr, S[0]) + circ(0, 0, sr - 5, 'none', f'stroke="{S[1]}" stroke-width="1.6" opacity=".7"')
            g += f'<g transform="rotate({ang})"><rect x="{cr - 4}" y="-5" width="15" height="10" rx="5" fill="{S[1]}" stroke="{ink}" stroke-opacity=".2"/></g>'
            g += circ(0, 0, cr, S[1]) + circ(0, 0, cr - 4, S[2]) + path(arc(0, 0, cr - 10, 190, 262), extra=f'stroke="#fff" stroke-opacity=".45" stroke-width="3.4" stroke-linecap="round"')
        return f'<g transform="translate({x:.1f} {y:.1f}) scale({s})">{g}</g>'
    for i, k in enumerate(seq):
        r, c = divmod(i, 10); c = c if r % 2 == 0 else 9 - c
        o += cup(64 + 40 + c * 97, 300 + r * 82, k, rnd.uniform(0, 360), .98)
    o += title(64, 142, ['A hundred downloads,', 'one big tea break'], 88, ink, .98)
    for i, (n, v) in enumerate(DOWNLOADS):
        x, y = (92, 386, 738)[i % 3], 1142 + i // 3 * 72; o += cup(x, y, i, 35, .7) + note(x + 40, y + 10, [f'{v} {n}'], ink, 29, weight=700)
    o += note(64, 1290, ['Share of our 950+ app downloads, December 2026'], ink, 25)
    return o + sign(ink)

# 7. Each bird is 7,100 monthly visitors: two now, three is the goal.
def doel(body='#17203a', white='#fffaf0', fly=False):
    if not fly: return f'''<path d="M-6 -46Q-50 -92 -118 -168l-17 9q42 74 82 132z" fill="{body}"/><path d="M-22 -50Q-64 -100 -108 -146l-8 5q38 62 74 104z" fill="{white}"/>
      <path d="M-58 -28Q-40 -92 22 -96Q36 -132 70 -126Q100 -120 100 -92Q98 -10 24 0Q-36 6 -58 -28z" fill="{body}"/><path d="M26 0Q-34 6 -52 -20Q0 -18 54 -46Q84 -62 97 -66Q84 -8 26 0z" fill="{white}"/>
      <path d="M-52 -34Q-20 -84 34 -72Q24 -34 -34 -22z" fill="#24304f"/><path d="M-44 -34Q-10 -58 28 -62l-3 9Q-8 -44 -36 -25z" fill="{white}"/><path d="M98 -104l30 5-29 10z" fill="{body}"/><circle cx="77" cy="-102" r="5.4" fill="{white}"/><circle cx="78" cy="-102" r="2.8" fill="#000"/>
      <path d="M8 -2v22M28 -3v22" stroke="{body}" stroke-width="5"/>'''
    return f'''<path d="M34 -16Q-66 -26 -152 28l10 15q92 -26 168 -16z" fill="{body}"/><path d="M12 -6Q-66 -6 -138 32l5 7q78 -24 142 -22z" fill="{white}"/>
      <path d="M0 0Q-18 -96 -112 -168Q-94 -136 -96 -112Q-76 -104 -74 -80Q-54 -70 -50 -46Q-32 -34 -20 -2z" fill="{body}" opacity=".96"/>
      <path d="M-8 6Q20 -40 84 -36Q96 -66 126 -58Q150 -50 146 -26Q132 34 62 38Q10 38 -8 6z" fill="{body}"/><path d="M62 38Q12 38 -4 12Q60 24 104 0Q128 -12 142 -10Q124 34 62 38z" fill="{white}"/>
      <path d="M26 2Q38 -104 132 -178Q116 -142 122 -118Q102 -104 104 -80Q86 -66 86 -42Q74 -18 52 6z" fill="#24304f"/><path d="M42 -12Q58 -84 108 -136Q96 -92 82 -60Q72 -32 54 -8z" fill="{white}"/>
      <path d="M145 -44l30 2-29 12z" fill="{body}"/><circle cx="123" cy="-40" r="5.4" fill="{white}"/><circle cx="124" cy="-40" r="2.8" fill="#000"/><path d="M36 36l-16 22M54 38l-14 24" stroke="{body}" stroke-width="5" stroke-linecap="round"/>'''
def birds():
    assert NOW / 7100 == 2 and GOAL / 7100 == 3; COUNTS['birds'] = 3; bg = '#ffcb3d'; ink = '#17203a'
    o = rect(0, 0, W, H, bg) + circ(800, 690, 198, '#ff7d45')
    o += path('M0 1010Q560 1120 1080 948', extra=f'stroke="{ink}" stroke-width="7"') + path('M0 1092Q560 1206 1080 1040', extra=f'stroke="{ink}" stroke-width="4.5"')
    f = lambda x: next(((1 - t) ** 2 * 1010 + 2 * (1 - t) * t * 1120 + t * t * 948) for t in [k / 2000 for k in range(2001)] if 2 * (1 - t) * t * 560 + t * t * 1080 >= x)
    for x, s in ((186, 1.14), (474, 1.14)): o += f'<g transform="translate({x} {f(x + 20) - 22:.1f}) scale({s})">{doel()}</g>'
    o += f'<g transform="translate(776 752) scale(1.22) rotate(8)">{doel(fly=True)}</g>'
    x = 872; o += f'<ellipse cx="{x}" cy="{f(x):.0f}" rx="46" ry="15" fill="none" stroke="{ink}" stroke-width="4.5" stroke-dasharray="3 11" stroke-linecap="round"/>'
    o += title(64, 172, ['Two are here.', 'We saved a spot', 'for the third.'], 118, ink, .99)
    o += note(64, 1252, ['Each bird is 7,100 visitors. Cloudflare counted 14,200 in a month.', 'Our goal is 21,300 a month.'], ink, 27)
    return o + sign(ink, y=1287)

ALL = {'02-one-record': record, '03-the-pie': pie, '04-one-window': windows, '05-seen-once': stamps, '06-jamdani': jamdani, '07-tea-break': cups, '08-third-bird': birds}

def finish(png, out):                 # paper grain, then WebP at 1080 x 1350
    import numpy as np; from PIL import Image, ImageFilter
    im = Image.open(png).convert('RGB').resize((W, H), Image.LANCZOS); a = np.asarray(im).astype('float32'); rng = np.random.default_rng(5)
    fine = rng.normal(0, 3.2, (H, W, 1)); big = np.asarray(Image.fromarray((rng.random((H // 3, W // 3)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.2))).astype('float32')[..., None]
    im = Image.fromarray(np.clip(a + fine + (big - 127) * .05, 0, 255).astype('uint8')); im.save(out, quality=86, method=6)
    im.resize((480, 600), Image.LANCZOS).save(str(out).replace('.webp', '-480.webp'), quality=84, method=6)

if __name__ == '__main__':
    from playwright.sync_api import sync_playwright
    out = pathlib.Path(sys.argv[1]).resolve(); out.mkdir(parents=True, exist_ok=True); names = sys.argv[2:] or list(ALL)
    face = lambda fam, f, w=400: f"@font-face{{font-family:{fam};font-weight:{w};src:url('{(HERE.parent / 'fonts' / f).as_uri()}')}}"
    css = face('Young', 'YoungSerif-Regular.ttf') + face('Bric', 'BricolageGrotesque-Regular.ttf') + face('Bric', 'BricolageGrotesque-Bold.ttf', 700) + face('Baloo', 'baloo-da-2-bengali-700-normal.woff2', 700)
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome'); g = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2)
        for n in names:
            f = out / f'{n}.html'; f.write_text(f'<!doctype html><meta charset=utf-8><style>{css}body{{margin:0}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{ALL[n]()}</svg>', 'utf8')
            g.goto(f.as_uri()); g.evaluate('document.fonts.ready'); bad = g.evaluate("[...document.querySelectorAll('text')].filter(t=>{const r=t.getBoundingClientRect();return r.left<0||r.right>1080-20||r.bottom>1350||r.top<-60}).map(t=>t.textContent)")
            if bad: print(n, 'TEXT OUT', bad)
            png = out / f'{n}.png'; g.screenshot(path=str(png)); finish(png, out / f'{n}.webp'); f.unlink(); png.unlink()
    print(COUNTS)
