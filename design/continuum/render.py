"""Render the miniature set in Chromium with the game's Three.js r158 and Skiff."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, json, base64, time
here=Path(__file__).resolve().parent
game=(here.parents[1]/'index.html').read_text()
out=Path(sys.argv[2])
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
    page=browser.new_page()
    page.on('pageerror',lambda e: print(e))
    page.add_script_tag(path=sys.argv[1])
    ship=game[game.index('function skiffTrim('):game.index('function halo(')] + game[game.index('function buildShip('):game.index('function buildDart(')]
    page.add_script_tag(content=ship+(here/'scene.js').read_text())
    print(page.evaluate('document.createElement("video").canPlayType(\'video/mp4; codecs="avc1.42E01E, mp4a.40.2"\')'))
    start=time.time()
    for i in (map(int,sys.argv[3:]) if len(sys.argv)>3 else range(408)):
        jpeg,tags=page.evaluate('t=>frame(t)',i/24)
        (out/f'{i:03}.jpg').write_bytes(base64.b64decode(jpeg))
        (out/f'{i:03}.json').write_text(json.dumps(tags))
        if i%48==0:print(i,round(time.time()-start,1),flush=True)
    browser.close()
