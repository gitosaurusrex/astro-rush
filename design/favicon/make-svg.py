# Writes icon.svg (rounded tile) and touch.svg (square tile, for apple-touch-icon.png)
# from the Zen Dots "A" glyph. Needs fontTools (pip install fonttools) and the
# Zen Dots TTF from Google Fonts. Usage: python3 make-svg.py ZenDots-Regular.ttf
import sys, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
f = TTFont(sys.argv[1]); gs = f.getGlyphSet(); pen = SVGPathPen(gs)
gs[f.getBestCmap()[ord('A')]].draw(pen); d = pen.getCommands()
H, RIM, DARK = 38, 5, 2.6            # letter height and rim widths in a 64-unit tile
s = H / 715                           # Zen Dots cap height is 715 units
sk = math.tan(math.radians(12)) * H   # the logo's italic lean
tx, ty = 32 - 455.5 * s - sk / 2, 32 + H / 2   # 455.5 = centre of the glyph's ink (10..901)
def svg(rx):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24104a"/><stop offset="1" stop-color="#0b0418"/></linearGradient>
<linearGradient id="c" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e9fdff"/><stop offset=".48" stop-color="#3a7bff"/><stop offset=".48" stop-color="#ffd23a"/><stop offset=".75" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ff3ea5"/></linearGradient>
<path id="a" d="{d}"/></defs>
<rect width="64" height="64" rx="{rx}" fill="url(#b)"/>
<g transform="translate({tx:.2f} {ty:.2f}) skewX(-12) scale({s:.5f} {-s:.5f})" stroke-linejoin="round">
<use href="#a" fill="none" stroke="#ff4fd8" stroke-width="{RIM/s:.0f}"/><use href="#a" fill="none" stroke="#12062a" stroke-width="{DARK/s:.0f}"/><use href="#a" fill="url(#c)"/></g>
</svg>
'''
open('icon.svg', 'w').write(svg(14)); open('touch.svg', 'w').write(svg(0))
