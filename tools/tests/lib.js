// Shared Playwright helpers for the Astro Rush checks. The game loads with ?debug so the test helpers
// (forceRolls, kill, setShields) are on window.__astroRush.
// Where jsDelivr is blocked (some sandboxes), set ASTRO_VENDOR to a folder holding the npm packs
// three-0.158.0/package and jsfxr-1.4.1/package (npm pack three@0.158.0 jsfxr@1.4.1, then extract);
// set ASTRO_NO_AUDIO=1 to skip the music files.
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const ROOT=path.resolve(__dirname,'..','..');
const IDX='file://'+path.join(ROOT,'index.html');
async function open(opts={}){
  const browser=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  const page=await browser.newPage({viewport:opts.viewport||{width:1400,height:900},hasTouch:!!opts.touch,isMobile:!!opts.touch,deviceScaleFactor:opts.dpr||1});
  const errors=[];
  page.on('console',m=>{if(m.type()==='error'&&!/ERR_FAILED/.test(m.text()))errors.push(m.text())});
  page.on('pageerror',e=>errors.push('PAGEERROR '+e.message));
  // http:true serves the repo at https://astro.test/ through Playwright instead of opening file://. Headless Chromium can
  // lose a file:// page's whole localStorage on a reload, so a check that reloads to test a saved setting needs it.
  if(opts.http)await page.route('https://astro.test/**',r=>{const f=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));
    if(f.startsWith(ROOT)&&fs.existsSync(f)&&fs.statSync(f).isFile())r.fulfill({path:f});else r.fulfill({status:404,body:''})});
  const V=process.env.ASTRO_VENDOR;
  if(V){
    await page.route('**/three.min.js',r=>r.fulfill({path:path.join(V,'three-0.158.0/package/build/three.min.js')}));
    await page.route('**/riffwave.js',r=>r.fulfill({path:path.join(V,'jsfxr-1.4.1/package/riffwave.js')}));
    await page.route('**/sfxr.js',r=>r.fulfill({path:path.join(V,'jsfxr-1.4.1/package/sfxr.js')}));
  }
  if(process.env.ASTRO_NO_AUDIO)await page.route('**/*.mp3',r=>r.abort());
  // clock:true installs Playwright's fake clock first, so a check can pause time and step it (page.clock.runFor)
  // die rolls play their void (~2 s each) only where a check asks for them (opts.dice); elsewhere they are Off, so the
  // other checks run at their old pace (ASTRO_DICE=normal runs them with the void). A value already saved is kept.
  await page.addInitScript(d=>{try{if(localStorage.getItem('astro.dice')==null)localStorage.setItem('astro.dice',d)}catch(e){}},opts.dice||process.env.ASTRO_DICE||'off');
  if(opts.clock)await page.clock.install();
  await page.goto((opts.http?'https://astro.test/index.html':IDX)+(opts.q||'?debug'));
  await page.waitForFunction(()=>window.__astroRush&&window.__astroRush.S);
  // screenshots for players: keep the ?debug-only menu item out of the picture
  if(opts.hideDebug)await page.addStyleTag({content:'.dv-mitem{display:none!important}'});
  return {browser,page,errors};
}
// dismiss the splash and start a game from the title menu: kind = solo | duo | train
async function start(page,kind='solo'){await page.keyboard.press('Enter');await page.waitForTimeout(300);
 await page.evaluate(k=>{document.querySelector('#title [data-'+k+']').click()},kind);
 // only setup, so be patient: a cloud machine without a GPU can take over 15 s to draw a new game
 await page.waitForFunction(()=>__astroRush.S.phase==='move',null,{timeout:45000});}
module.exports={open,start,ROOT};
