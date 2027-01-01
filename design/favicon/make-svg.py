#!/usr/bin/env python3
"""Writes the favicon's and app icons' SVGs: the Skiff from above, nose up, on a nebula.

The Skiff's outline, tips, fins, body, canopy and nozzles use the coordinates of buildShip() and skiffTrim() in
index.html (x right, z down, in board hexes), so it is the game's ship and not a lookalike. Two levels of detail:
  icon.svg   browser tabs: big shapes only, body and canopy exactly two pixels wide at 16 px
  touch.svg  iPhone home screens (rendered to apple-touch-icon.png): square tile, all the trim, more stars
  app.svg    the installed app where nothing masks it (icon-192.png, icon-512.png): touch.svg with round corners
  mask.svg   the installed app on Android (icon-maskable-*.png): touch.svg with the ship smaller and centred, because
             Android cuts the tile to its own shape and only a circle 40% of the width in radius is always kept
Usage: python3 make-svg.py [out folder] [nebula]   (then node render.js; see README.md)
"""
import sys, os
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
SKY = sys.argv[2] if len(sys.argv) > 2 else 'deep'
# The game's own colours: the die faces' and deep space's nebula, and the title's sunset.
PINK, MAG, VIO, CYAN, BLUE, ORANGE = '#ff3ea5', '#ff4fd8', '#8a5cff', '#3ad8ff', '#507bff', '#ff8a3d'
# base gradient (top left to bottom right), then clouds: colour, opacity, x, y, rx, ry, turn
NEBULA = {
    'neon': (('#2b1466', '#1a0d4a', '#4a0f5c'), [
        (VIO, .75, 20, 20, 34, 22, -35), (CYAN, .80, 58, 6, 30, 19, 35), (MAG, .85, 4, 50, 31, 22, 40),
        (BLUE, .60, 60, 44, 24, 18, -30), (PINK, .55, 42, 66, 30, 14, 0)]),
    'deep': (('#16104a', '#0d0a2a', '#1b0d3f'), [
        (BLUE, .75, 12, 12, 36, 22, -35), (CYAN, .65, 60, 20, 26, 18, 40), (VIO, .80, 8, 56, 32, 20, 30),
        (MAG, .40, 58, 60, 26, 16, -25)]),
    'sunset': (('#3a1274', '#5a1270', '#7a1a4c'), [
        (VIO, .70, 14, 8, 36, 22, -25), (BLUE, .55, 58, 10, 26, 18, 30), (PINK, .80, 6, 44, 30, 20, 35),
        (ORANGE, .85, 50, 66, 38, 19, -10), (MAG, .55, 62, 36, 22, 18, -40)]),
}
STARS = [(8, 12, .8), (55, 13, 1), (9, 31, .6), (54, 30, .6), (20, 5, .5), (44, 6, .6), (5, 23, .45), (60, 24, .5),
         (16, 20, .45), (48, 20, .4), (30, 60.5, .45), (7, 59, .7), (57, 58, .6), (42, 60, .4), (23, 59, .4), (59, 41, .4), (4, 42, .5)]
f = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')


def tile(fine, rx, k=None, up=None):
    k = k or (47 if fine else 56.5)           # tile units per board hex
    ox, oy = 32, 32 - ((.02 if fine else .0) if up is None else up) * k
    X = lambda x: ox + x * k
    Y = lambda z: oy + z * k
    P = lambda pts: 'M' + 'L'.join(f'{f(X(x))} {f(Y(z))}' for x, z in pts) + 'Z'
    both = lambda pts: P(pts) + P([(-x, z) for x, z in pts])
    rect = lambda x, z, w, h, r=0: (f'M{f(X(x-w/2))} {f(Y(z-h/2))}h{f(w*k)}v{f(h*k)}h{f(-w*k)}z')
    rects = lambda x, z, w, h: rect(x, z, w, h) + rect(-x, z, w, h)
    base, clouds = NEBULA[SKY]
    o = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">', '<defs>',
         '<linearGradient id="n" x1="0" y1="0" x2="1" y2="1">' + ''.join(
             f'<stop offset="{i/2:g}" stop-color="{c}"/>' for i, c in enumerate(base)) + '</linearGradient>']
    for c in dict.fromkeys(c for c, *_ in clouds):
        o.append(f'<radialGradient id="c{c[1:]}"><stop stop-color="{c}"/><stop offset=".45" stop-color="{c}" stop-opacity=".5"/>'
                 f'<stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>')
    o += ['<linearGradient id="w" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff"/><stop offset=".5" stop-color="#f4f0ff"/><stop offset=".5" stop-color="#dcd6f2"/><stop offset="1" stop-color="#c9c2ea"/></linearGradient>',
          '<linearGradient id="r" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#c80a3c"/><stop offset=".35" stop-color="#ff3560"/><stop offset=".6" stop-color="#e8124a"/><stop offset="1" stop-color="#8f0630"/></linearGradient>',
          '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d8fbff"/><stop offset=".4" stop-color="#42caff"/><stop offset="1" stop-color="#1258b8"/></linearGradient>',
          '<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff6c8"/><stop offset=".4" stop-color="#ffc23a"/><stop offset="1" stop-color="#ff871c"/></linearGradient>',
          '<radialGradient id="h"><stop stop-color="#ffb03a" stop-opacity=".9"/><stop offset="1" stop-color="#ff871c" stop-opacity="0"/></radialGradient>',
          f'<clipPath id="t"><rect width="64" height="64" rx="{rx}"/></clipPath>', '</defs>', '<g clip-path="url(#t)">',
          '<path fill="url(#n)" d="M0 0h64v64H0z"/>']
    for c, a, x, y, w, h, turn in clouds:
        o.append(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" transform="rotate({turn} {x} {y})" fill="url(#c{c[1:]})" opacity="{a:g}"/>')
    for x, y, r in STARS if fine else STARS[:2] + [(6, 30, .6), (58, 27, .5)]:
        o.append(f'<circle cx="{x}" cy="{y}" r="{r if fine else r*1.25:g}" fill="#fff" opacity=".85"/>')
    # the wing: a dark edge keeps it clear of bright nebula
    wing = P([(0, -.47), (.47, .27), (.38, .33), (-.38, .33), (-.47, .27)])
    o.append(f'<path d="{wing}" fill="#12062a" stroke="#12062a" stroke-width="{2.4 if fine else 3.2}" stroke-linejoin="round" opacity=".7"/>')
    # jets: the flames narrow away from the nozzles and run a little longer than the model's, to read as thrust
    fx, fw, fl = (.07, .04, .205) if fine else (.085, .062, .2)
    z0 = .375 if fine else .325
    o.append(f'<ellipse cx="{f(X(0))}" cy="{f(Y(z0+.06))}" rx="{f(.22*k)}" ry="{f(.14*k)}" fill="url(#h)"/>')
    flame = lambda s: (f'M{f(X(s*fx-fw))} {f(Y(z0))}H{f(X(s*fx+fw))}Q{f(X(s*fx+fw*.9))} {f(Y(z0+fl*.55))} {f(X(s*fx))} {f(Y(z0+fl))}'
                       f'Q{f(X(s*fx-fw*.9))} {f(Y(z0+fl*.55))} {f(X(s*fx-fw))} {f(Y(z0))}Z')
    o.append(f'<path fill="url(#f)" d="{flame(-1)}{flame(1)}"/>')
    o.append(f'<path d="{wing}" fill="url(#w)" stroke="url(#w)" stroke-width="{f(.024*k)}" stroke-linejoin="round"/>')
    o.append(f'<path fill="#e8124a" d="{both([(.3,.16),(.47,.27),(.38,.33),(.27,.33)] if fine else [(.27,.1),(.47,.27),(.38,.34),(.235,.34)])}"/>')
    if fine:
        line = lambda s: f'M{f(X(s*.122))} {f(Y(-.167))}L{f(X(s*.322))} {f(Y(.145))}'
        o.append(f'<path d="{line(-1)}{line(1)}" stroke="#9aa0c8" stroke-width="{f(.013*k)}"/>')
        o.append(f'<path fill="#1a1535" d="{rects(.126,.104,.056,.13)}"/>')
        o.append('<path fill="#acbbd8" d="' + ''.join(rects(.126, .055+.023*i, .05, .009) for i in range(5)) + f'{rects(.255,.248,.032,.012)}"/>')
        o.append(f'<path fill="#ed2659" d="{rects(.255,.192,.028,.073)}"/>')
        o.append(f'<path fill="#b00c3a" d="{rects(.19,.215,.03,.25)}{rects(.08,.224,.018,.16)}"/>')
        o.append(f'<path fill="#30353d" d="{rects(.07,.335,.09,.09)}"/><path fill="#acbbd8" d="{rects(.07,.31,.106,.038)}"/><path fill="#ffbf69" d="{rects(.07,.379,.092,.011)}"/>')
    bw, top, bot = (.075, -.305, .345) if fine else (.0708, -.325, .345)
    o.append(f'<rect x="{f(X(-bw))}" y="{f(Y(top))}" width="{f(2*bw*k)}" height="{f((bot-top)*k)}" rx="{f(bw*k)}" fill="url(#r)"/>')
    cw, ch, cz = (.063, .14, -.1) if fine else (.0708, .15, -.11)
    o.append(f'<ellipse cx="32" cy="{f(Y(cz))}" rx="{f(cw*k)}" ry="{f(ch*k)}" fill="url(#g)"' + (f' stroke="#0a2a66" stroke-width=".35"/>' if fine else '/>'))
    if fine:
        o.append(f'<ellipse cx="{f(X(-.02))}" cy="{f(Y(-.155))}" rx="{f(.013*k)}" ry="{f(.05*k)}" fill="#fff" opacity=".85"/>')
        o.append('<path fill="#1a1535" d="' + ''.join(rect(0, .101+.026*i, .064, .009) for i in range(4)) + '"/>')
    o += ['</g>', '</svg>', '']
    return '\n'.join(o)


open(os.path.join(OUT, 'icon.svg'), 'w').write(tile(False, 14))
open(os.path.join(OUT, 'touch.svg'), 'w').write(tile(True, 0))
open(os.path.join(OUT, 'app.svg'), 'w').write(tile(True, 14))
open(os.path.join(OUT, 'mask.svg'), 'w').write(tile(True, 0, 44, .05))
