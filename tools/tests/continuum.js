// Jump to victory and exercise the coda without playing through the fortress.
const assert=require('node:assert/strict');
const {open,start}=require('./lib');
(async()=>{
 const {browser,page,errors}=await open({http:true,hideDebug:true,q:'?debug&lite',viewport:{width:880,height:540}});
 try{
  await start(page);
  const win=async (options={})=>{
   await page.evaluate(({level=1,pilots=1,reduce=false,music=true})=>{
    closeModal();
    __astroRush.setOpt('motion',reduce);
    if((localStorage.getItem('astro.music')!=='0')!==music)toggleMusic();setVol('music',.5);
    Object.assign(__astroRush.S,{level,pilots,pilot:0,won:true,phase:'over'});
    showVictory(()=>showEnd(true,'The Overmind is shut down.',0));
    victoryContinue(); // finish the crest
   },options);
   await page.keyboard.press('Enter');
  };
  const debrief=async()=>{
   await page.waitForSelector('#ovl:not([hidden])',{timeout:12000});
   assert.equal(await page.locator('#victory video').count(),0);
   assert.ok(await page.locator('#victory').isHidden());
  };
  const video=page.locator('#victory video');
  const playing=()=>page.waitForFunction(()=>document.querySelector('#victory video')?.currentTime>.1,null,{timeout:12000});
  for(const settings of [{pilots:2},{level:2},{reduce:true}]){
   await win(settings);await debrief();
  }
  await win({music:false});await playing();
  assert.ok(await video.evaluate(v=>v.muted));
  await page.keyboard.press('Escape');await debrief();
  await win();await playing();
  assert.ok(await video.evaluate(v=>!v.muted&&Math.abs(v.volume-.35)<.01&&v.playsInline));
  await page.locator('.film-skip').click();await debrief();
  await win();await playing();
  const media=await video.evaluate(v=>{
   const info=[v.videoWidth,v.videoHeight,Math.round(v.duration),/ALEPH ZERO.*XRT-595/.test(v.getAttribute('aria-label'))];
   v.playbackRate=6;
   return info;
  });
  assert.deepEqual(media,[1280,720,34,true]);
  await debrief();
  await page.route('**/continuum.mp4',r=>r.abort());
  await win();await debrief();
  assert.ok(await page.locator('[data-nextlvl]').isVisible());
  assert.deepEqual(errors,[]);
  console.log('OK: bypass, mute, volume, keyboard, click, natural end and unavailable film.');
 }finally{await browser.close()}
})();
