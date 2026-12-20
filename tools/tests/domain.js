// Run from the repository root. MODE=lite|standard|full, PHONE=1 and
// SHOT=/tmp/domain are optional. The entry jump is the real last approach move.
const {open}=require('./lib');
const assert=require('node:assert/strict');
(async()=>{
 const mode=process.env.MODE||'lite',phone=!!process.env.PHONE;
 const {browser,page,errors}=await open({q:'?debug&overmind=entry&'+mode,
  viewport:phone?{width:390,height:844}:{width:1440,height:900},touch:phone,dpr:phone?2:1,hideDebug:true});
 try{
  const frames=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const shot=async name=>{if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-'+name+'.png'})};
  const info=()=>page.evaluate(()=>__astroRush.domainInfo());
  await page.keyboard.press('Enter');await page.waitForTimeout(400);
  await page.evaluate(()=>document.querySelector('#title [data-solo]').click());
  await page.waitForFunction(()=>__astroRush.S.ship.y===__astroRush.DBG.ZONE_Y-1&&!__astroRush.busy);
  assert.equal(await page.evaluate(()=>__astroRush.graphicsMode),mode);
  assert((await info()).deck);
  await page.evaluate(()=>{const a=__astroRush;a.setOpt('speed','normal');a.setOpt('motion',false)});
  await frames();await shot('before');
  const fly=()=>page.evaluate(()=>{
   const a=__astroRush;window.entered=a.doMove(a.options().find(o=>o.x===4&&o.y===a.DBG.ZONE_Y&&o.a===1))
  });
  await fly();
  await page.waitForFunction(()=>__astroRush.domainInfo().entry);
  assert.equal(await page.evaluate(()=>__astroRush.audio.mood),'hush');
  await page.evaluate(()=>window.entered);await frames();
  const status=()=>page.evaluate(()=>{
   const a=__astroRush,s=a.S;
   return [s.phase,s.ship.fuel,s.ship.hull,s.ship.y,s.ship.alt,s.cf.length,a.audio.mood,a.cine.on,a.busy]
  });
  const expected=['fire',16,4,56,1,0,'boss',false,false];
  assert.deepEqual(await status(),expected);
  const state=await info();
  assert(state.active&&!state.deck&&!state.entry&&state.opening===1);
  assert.equal(state.meshes,mode==='full'?3:2);
  assert(state.extents.flat().every(x=>Math.abs(x)<1),JSON.stringify(state.extents));
  console.log('entry',mode,JSON.stringify(state));
  await page.waitForTimeout(2600);await shot('arrival');
  await page.evaluate(()=>{const a=__astroRush;a.newGame(1);a.setOpt('motion',false)});
  assert(!(await info()).active);
  await fly();
  await page.waitForFunction(()=>__astroRush.domainInfo().entry);
  // Read the actual event after dispatch. A missed tap would still leave
  // the right game state once the entire cut finished playing.
  if(phone)await page.evaluate(()=>document.addEventListener('pointerdown',e=>{window.skipEvent=e},{capture:true,once:true}));
  if(phone)await page.touchscreen.tap(188,385);else await page.keyboard.press('Space');
  await page.evaluate(()=>window.entered);
  if(phone)assert(await page.evaluate(()=>window.skipEvent?.defaultPrevented));
  assert.deepEqual(await status(),expected);
  await page.evaluate(()=>{const a=__astroRush;a.newGame(1);a.setOpt('motion',true)});
  await fly();await page.evaluate(()=>window.entered);
  assert.deepEqual(await status(),expected);
  assert.equal((await info()).opening,1);
  console.log('skip and reduced motion complete');
  for(const hp of [3,2,1]){
   await page.evaluate(hp=>{const a=__astroRush;a.setOpt('motion',false);a.setOpt('speed','fast');
    return a.startArenaLab(new URLSearchParams('spires='+hp+'&seed=10101'))},hp);
   await frames();
   assert.equal(await page.evaluate(()=>__astroRush.overmind.hp),hp);
   assert.deepEqual(await page.evaluate(()=>[__astroRush.domainInfo().active,__astroRush.domainInfo().deck,__astroRush.S.phase]),[true,false,'move']);
   assert(await page.evaluate(()=>__astroRush.mirrors().some(m=>m.visible)));
   await shot('spires'+hp)
  }
  // Defeat the last spire with the real gun and check the victory handoff.
  await page.evaluate(async()=>{
   const a=__astroRush;a.setOpt('speed','normal');a.clearRolls();a.forceRolls(6);a.setAim('N');
   if(!a.canFire())throw Error('No shot at centre spire');
   await a.doFire()
  });
  await page.waitForFunction(()=>__astroRush.domainInfo().fall===1&&!document.getElementById('victory').hidden);
  await frames();
  assert(!(await info()).ruin);
  assert(await page.evaluate(()=>__astroRush.S.won));
  await page.evaluate(()=>__astroRush.newTraining());await frames();
  const reset=await info();
  assert(reset.deck&&!reset.active&&!reset.fall);
  assert.equal(await page.evaluate(()=>__astroRush.frameErrors()),0);
  assert.deepEqual(errors,[]);
  console.log('victory and reset complete')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
