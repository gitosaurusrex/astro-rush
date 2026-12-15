"""Run the cinematic inside a local copy of Astro Rush, without starting a mission."""
import base64
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
game = (here.parents[1] / 'index.html').read_text()
three, fonts, out = map(Path, sys.argv[1:4])
out.mkdir(exist_ok=True)
# Keep the production definitions and DOM intact. Replace only the page boot call.
head, tail = game.split('<script src="https://cdn.jsdelivr.net/npm/three@', 1)
body = '<style>' + tail.split('<style>', 1)[1]
html, script = body.rsplit('<script>', 1)
script = script.split('window.claude?.hot?.ready?')[0] + (here/'scene.js').read_text() + '\n}}'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':1280, 'height':720})
    page.on('pageerror', lambda e: print(e, flush=True))
    page.on('console', lambda m: print(m.text[:500]) if m.type=='error' else None)
    page.route('**/*', lambda r: r.abort())
    page.set_content(head.split('<link rel="preconnect"')[0]+html)
    page.add_script_tag(path=three)
    font=base64.b64encode((fonts/'ZenDots-Regular.ttf').read_bytes()).decode()
    page.evaluate("""async src=>{
       const f=new FontFace('Zen Dots','url(data:font/ttf;base64,'+src+')');
       document.fonts.add(await f.load());
    }""",font)
    page.add_script_tag(content=script)
    start = time.time()
    for i in (map(int,sys.argv[4:]) if len(sys.argv)>4 else range(648)):
        jpg = page.evaluate('t=>window.take(t)', i/24)
        (out/f'{i:04}.jpg').write_bytes(base64.b64decode(jpg))
        if i%24==0: print(i,round(time.time()-start,1),flush=True)
    browser.close()
