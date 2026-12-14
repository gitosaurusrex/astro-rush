"""Run with Python Playwright, Chromium and a local copy of three.min.js r158 as argv[1]."""
import base64
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
repo = out.parents[1]
game = (repo/'index.html').read_text()
portrait = game[game.index('function initThumb()'):].split('\nfunction ')[0]
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path='/usr/bin/chromium',
                                  args=['--enable-unsafe-swiftshader'])
    page = browser.new_page()
    page.set_content('<canvas id="thumbCv"></canvas>')
    page.add_script_tag(path=sys.argv[1])
    page.add_script_tag(path=repo/'assets/perk-badges.js')
    page.add_script_tag(content="""
    const renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.setSize(900,900);
    const LITE=false,$=id=>document.getElementById(id);
    let thumbR,thumbScene,thumbCam;
    """ + portrait + """
    initThumb();
    thumbScene.background.set(0);
    thumbCam.position.set(0,.65,4.53);
    thumbCam.lookAt(0,0,0);
    function capture(id,angle) {
      const model=makePerkBadge(id);
      model.rotation.y=angle*Math.PI/180;
      thumbScene.add(model);
      renderer.render(thumbScene,thumbCam);
      thumbScene.remove(model);
      return renderer.domElement.toDataURL().split(',')[1];
    }""")
    for key in ['overcharge','lock','deflector','coldburn','ghost']:
        for view,angle in [('front',-13),('edge',78),('rear',210)]:
            data=page.evaluate('args=>capture(...args)',[key,angle])
            (out/f'{key}-{view}.png').write_bytes(base64.b64decode(data))
    browser.close()
