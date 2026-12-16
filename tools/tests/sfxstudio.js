// Audio Workbench 2.0. Run with node tools/tests/sfxstudio.js. SHOT=<prefix> saves the layouts.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {ROOT}=require('./lib');

(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required','--enable-webgl','--ignore-gpu-blocklist']});
 try{
  const p=await browser.newPage({viewport:{width:1500,height:950}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  const vendor=process.env.ASTRO_VENDOR;
  if(vendor){
   for(const f of ['riffwave','sfxr'])await p.route('**/'+f+'.js',r=>r.fulfill({path:path.join(vendor,'jsfxr-1.4.1/package',f+'.js')}));
   await p.route('**/three.min.js',r=>r.fulfill({path:path.join(vendor,'three-0.158.0/package/build/three.min.js')}));
  }
  await p.route('http://studio.test/**',r=>{
   const file=path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname));
   if(!file.startsWith(ROOT+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return r.fulfill({status:404,body:''});
   return r.fulfill({path:file});
  });
  const shot=async name=>{if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-'+name+'.png'})};
  const click=s=>p.locator(s).click();
  const select=k=>p.evaluate(k=>__sfxBench.select(k,{noPlay:true}),k);
  const ready=()=>p.waitForFunction(()=>window.__sfxBench?.S.keys.length);
  const drag=async(s,dist)=>{
   const el=p.locator(s);await el.scrollIntoViewIfNeeded();
   const {x,y,width,height}=await el.boundingBox();
   await p.mouse.move(x+width*.2,y+height/2);await p.mouse.down();
   await p.mouse.move(x+width*.2+dist,y+height/2,{steps:4});await p.mouse.up();
  };
  const download=async selector=>{
   const [file]=await Promise.all([p.waitForEvent('download'),click(selector)]);
   return fs.readFileSync(await file.path());
  };
  await p.goto('http://studio.test/tools/sfx.html');await ready();
  assert.deepEqual(await p.evaluate(()=>__sfxBench.S.keys.filter(k=>!SFX_NOTES.scenes.some(s=>s.steps.some(([key])=>key===k)))),[]);
  assert.equal(await p.evaluate(()=>document.querySelector('#notes').open),true,'Usage notes start open on a wide screen');
  await shot('desktop');
  await click('#auto');
  await click('[data-star=playerLaser]');await click('[data-filter=fav]');
  assert.equal(await p.locator('#items .item').count(),1);
  await click('[data-filter=all]');
  await select('overmindExplosion');
  const before=await p.inputValue('#ldelay');
  await p.fill('#ldelay','100');await p.locator('#ldelay').blur();
  await click('[data-act=undo]');assert.equal(await p.inputValue('#ldelay'),before);
  await click('[data-act=redo]');assert.equal(await p.inputValue('#ldelay'),'100');
  await drag('[data-drag="0"]',35);
  assert.ok(+(await p.inputValue('#ldelay'))>100);
  await click('[data-solo="1"]');await click('[data-act=reset]');
  assert.equal(await p.evaluate(()=>__sfxBench.S.solo.overmindExplosion),undefined);
  await drag('#cvB',80);
  assert.equal(await p.getAttribute('[data-studio=loop]','aria-pressed'),'true');
  await click('[data-studio=zoomIn]');assert.ok(await p.isVisible('#panTime'));
  await click('[data-studio=fit]');await click('[data-studio=fft]');
  await p.waitForFunction(()=>document.querySelector('#fft').width>30);
  assert.ok(await p.isVisible('#spectrogram'));
  await p.waitForSelector('#toast.on',{state:'hidden'});
  await shot('analysis');
  await click('[data-studio=fft]');await click('[data-ab=stop]');
  /* since v0.44.3 the game's Boss destroyed peaks under -1 dBFS, so Trim would leave it alone: push B's first layer
     6 dB up first, then Trim brings the whole sound back under -1 dBFS */
  for(let i=0;i<6;i++)await click('[data-vol="1"]');
  const loud=await p.evaluate(()=>__sfxBench.S.edit.overmindExplosion.map(([,v])=>v.sound_vol));
  const over=await p.evaluate(async()=>20*Math.log10(Math.max(...Sound.peaks(await Sound.render(Sound.parts(cur('overmindExplosion'),null))))));
  assert.ok(over>-1,'6 dB up, Boss destroyed peaks over -1 dBFS, got '+over.toFixed(2));
  await click('[data-act=trim]');
  await p.waitForFunction(l=>__sfxBench.S.edit.overmindExplosion.some(([,v],i)=>v.sound_vol<l[i]),loud);
  assert.ok(await p.evaluate(l=>__sfxBench.S.edit.overmindExplosion.every(([,v],i)=>v.sound_vol<=l[i]),loud));
  const trimmed=await p.evaluate(async()=>20*Math.log10(Math.max(...Sound.peaks(await Sound.render(Sound.parts(cur('overmindExplosion'),null))))));
  assert.ok(trimmed<=-0.99,'Trim peaks reaches -1 dBFS, got '+trimmed.toFixed(2));
  await click('[data-act=reset]');
  await select('menuConfirm');
  await click('[data-fxadd=pan]');await click('[data-fxpre="pan|Right"]');
  await click('[data-fxadd=vary]');await click('[data-ab=b]');
  const wav=await download('[data-act=wav]');
  assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.readUInt16LE(22),2);
  assert.equal(wav.readUInt32LE(24),44100);assert.equal(wav.readUInt32LE(40),wav.length-44);
  let l=0,r=0;
  for(let i=44;i<wav.length;i+=4){l+=Math.abs(wav.readInt16LE(i));r+=Math.abs(wav.readInt16LE(i+2))}
  assert.ok(l>0&&r>l*2,'Pan survives the WAV export');
  console.log('PASS layer edits, undo, loop, spectrum and stereo WAV');
  await click('[data-studio=take]');await p.fill('#takeName','Right');await click('#nameForm button');
  await click('[data-act=reset]');await click('[data-studio=takes]');await click('[data-use="0"]');
  await click('#expBtn');
  assert.equal(await p.getAttribute('[data-em=claude]','aria-selected'),'true','Export opens on For Claude');
  assert.ok(await p.evaluate(()=>__sfxBench.parseImport(document.querySelector('#emText').value).many.menuConfirm.fx.pan));
  const zip=await download('[data-ec=pack]');
  assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50);
  assert.equal(zip.readUInt16LE(zip.length-12),await p.evaluate(()=>__sfxBench.S.keys.length));
  assert.ok(zip.includes(Buffer.from('menuConfirm.wav')));
  if(process.env.SHOT)fs.writeFileSync(process.env.SHOT+'-sounds.zip',zip);
  await click('[data-ec=close]');
  await click('[data-tab=ctx]');await click('[data-tab=lib]');await click('[data-tab=ctx]');
  await click('[data-cs="0.5"]');
  const times=await p.evaluate(()=>__sfxBench.sceneTimes({steps:[['laserCharge',0],['laserFire',1000,50]]}));
  assert.equal(times[0].rate,2);assert.equal(times[1].t,550);
  await click('[data-cs="1"]');
  const arena=await p.evaluate(()=>SFX_NOTES.scenes.findIndex(s=>s.name==='The Gatekeeper falls'));
  await p.selectOption('#scenePick',String(arena));
  /* v0.44.3: the game's whole kill scene stays under full scale (it used to peak about 7 dB over) */
  await click('#mixPlay');await p.waitForFunction(()=>/^Peak /.test(document.querySelector('#mixStatus').textContent));
  const killPeak=await p.evaluate(()=>document.querySelector('#mixStatus').textContent);
  assert.ok(!(await p.evaluate(()=>document.querySelector('#mixStatus').classList.contains('clip'))),'The Gatekeeper falls stays under full scale: '+killPeak);
  /* the clip warning still works: Wall sinks 10 dB up in B pushes the scene over */
  await select('wallRumble');for(let i=0;i<10;i++)await click('[data-vol="1"]');
  await p.selectOption('#scenePick',String(arena));
  await click('#mixPlay');await p.waitForSelector('#mixStatus.clip');
  await click('[data-act=reset]');await select('menuConfirm');
  assert.equal(await p.locator('[data-mix=music] option').count(),7);
  await p.selectOption('[data-mix=music]','title');
  await p.fill('[data-mix=musicAt]','20');await p.locator('[data-mix=musicAt]').blur();
  await click('#mixPlay');await p.waitForFunction(()=>/music [\d.]+ s from 0:20/.test(document.querySelector('#mixStatus').textContent));
  const win=await p.evaluate(()=>{const sc=SFX_NOTES.scenes.find(s=>s.name==='The Gatekeeper falls');
   return{music:+document.querySelector('#mixStatus').textContent.match(/music ([\d.]+) s/)[1],cues:Sound.end(sceneTimes(sc).flatMap(({k,t,rate})=>Sound.parts(S.game[k],null,t/1000,rate)))}});
  assert.ok(win.music>=8&&win.music>=win.cues+1.95,'Music runs at least 8 s and 2 s past the last cue: '+JSON.stringify(win));
  await p.selectOption('[data-mix=monitor]','phone');
  await click('[data-mix=limit]');await click('[data-mix=repeat]');await click('#mixPlay');
  await p.waitForSelector('#mixLine:visible');
  await shot('mix');await click('#mixStop');
  await click('#newScene');await click('#cueAdd');await p.fill('[data-time="1"]','260');
  await p.locator('[data-time="1"]').blur();await p.fill('#sceneName','Two notes');await click('#saveScene');
  await click('#projects');await p.fill('#takeName','Session');await click('#nameForm button');
  await click('[data-act=reset]');await click('#projects');
  p.once('dialog',d=>d.accept());await click('[data-use="0"]');
  assert.equal(await p.evaluate(()=>__sfxBench.S.edit.menuConfirm.fx.pan.pan),.6);
  await p.reload();await ready();await click('[data-tab=ctx]');
  await p.selectOption('#scenePick',{label:'★ Two notes'});assert.equal(await p.inputValue('[data-time="1"]'),'260');
  assert.equal(await p.getAttribute('[data-star=playerLaser]','aria-pressed'),'true');
  console.log('PASS favorites, takes, scenes, music, clipping, monitoring and reload');
  await select('playerLaser');
  for(const width of [1280,1100,1024,768,390,360]){
   await p.setViewportSize({width,height:844});
   if(width<=1020)await click('#mobile [data-view=edit]');
   const check=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('body,.main,.list,.side,.pane,#mixer')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.id,e.scrollWidth,e.clientWidth])),[],'Overflow at '+width);
   await check();
   if(width===390)await shot('phone');
   if(width<=1020){
    await click('#mobile [data-view=browse]');await check();
    await click('#mobile [data-view=mix]');await check();
    if(width===390)await shot('phone-mix');
   }
  }
  console.log('PASS responsive panels');
  await p.setViewportSize({width:1500,height:950});
  await click('#preview');
  await p.waitForFunction(()=>document.querySelector('#gameStatus').textContent.includes('temporary edits'),null,{timeout:50000});
  assert.equal(await p.evaluate(()=>document.querySelector('#gamePreview iframe').contentWindow.__astroRush.audio.SFX.menuConfirm.fx.pan.pan),.6);
  await click('#exitGame');await p.waitForSelector('#gamePreview iframe',{state:'detached'});
  assert.deepEqual(errors,[]);console.log('PASS temporary game preview');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
