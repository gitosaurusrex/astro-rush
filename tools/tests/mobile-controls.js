// Phone controls, stacked warnings and the settings confirmation over a live run.
const {open,start}=require('./lib');
const assert=require('node:assert/strict');
(async()=>{
 const {browser,page,errors}=await open({q:'?debug&overmind=lab&spires=1&seed=10011',touch:true,
  viewport:{width:390,height:844},hideDebug:true});
 const shot=async name=>{if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-'+name+'.png'})};
 try{
  await start(page);
  await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.pulse===1);
  assert(await page.isHidden('#zV'));
  await page.tap('#menuBtn');await shot('menu');await page.tap('#viewItem');
  await page.waitForTimeout(600);
  assert(await page.isVisible('#zV'));
  for(const [width,height] of [[320,660],[844,390],[390,844]]){
   await page.setViewportSize({width,height});
   const bounds=await page.evaluate(async()=>{
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    toast('The Gatekeeper: shoot it down to open the wall');
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const tray=rect('zoom'),pulse=rect('pulseAlert'),hint=rect('toast');
    return [tray.left>=0,tray.bottom<=pulse.top,pulse.bottom<=hint.top,hint.bottom<=rect('stage').bottom]
   });
   assert.deepEqual(bounds,[true,true,true,true],'tray, pulse and hint at '+width+': '+bounds)
  }
  await page.evaluate(()=>document.querySelector('#toast').setAttribute('data-off',''));
  await shot('view');await page.tap('#zV');assert(await page.isHidden('#zV'));
  await page.tap('#menuBtn');await page.tap('#setBtn');
  const pink='rgb(255, 62, 165)';
  for(const [tab,key] of [['stGenT','cb'],['stAstT','rings'],['stSndT','sfx']]){
   await page.tap('#'+tab);
   const b=page.locator('[data-sw='+key+']');
   for(let i=0;i<2;i++){
    await b.tap();
    const on=await b.getAttribute('aria-checked')==='true';
    assert.equal(await b.evaluate(e=>getComputedStyle(e).backgroundColor)===pink,on,key);
    if(on&&key==='cb')await shot('switch')
   }
  }
  await page.tap('#stGenT');
  const before=await page.evaluate(()=>JSON.stringify(__astroRush.S));
  await page.tap('[data-seg=gfx][data-val=full]');
  assert(await page.isVisible('#gfxNote'));
  await shot('confirm');await page.tap('#gfxCancel');
  assert(await page.isVisible('#stGen'));
  assert.equal(await page.getAttribute('[data-seg=gfx][data-val=standard]','aria-checked'),'true');
  assert.equal(await page.evaluate(()=>JSON.stringify(__astroRush.S)),before);
  assert.equal(await page.evaluate(()=>localStorage.getItem('astroRush.graphics')),null);
  assert.deepEqual(errors,[]);
  console.log('Mobile tray, hints, immediate switches and cancel passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
