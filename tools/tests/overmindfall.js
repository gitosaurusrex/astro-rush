// Jump to the final ray. Check the live destruction, skip, and short ending.
const assert=require('node:assert/strict');
const {open,start}=require('./lib');
(async()=>{
 const {browser,page,errors}=await open({http:true,hideDebug:true,q:'?debug&lite',viewport:{width:960,height:540}});
 try{
  await start(page);
  const fire=async(sec,{fast=false,reduce=false,mute=false}={})=>{
   await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
   const result=await page.evaluate(async({sec,fast,reduce,mute})=>{
    const A=__astroRush,S=A.S,om=A.overmind,s=S.ship;
    A.setOpt('motion',reduce);A.setOpt('speed',fast?'fast':'normal');
    if(mute===A.audio.on.sfx)toggleSfx();
    Object.assign(s,{x:A.SPIRES[sec],y:A.DBG.ZONE_Y+2,alt:1});
    S.plan=1;S.cf=[];S.shot=false;
    om.shields=[];om.down=[0,1,2,3,4].filter(i=>i!==sec);om.hp=1;
    A.syncRP();A.snapCamera();A.setAim('N');A.refresh();
    const expected=S.score+A.DBG.SPEC.overmind.pts+s.fuel*25+s.hull*150;
    const blasts=A.audio.SFX.overmindExplosion;
    let count=0;
    Object.defineProperty(A.audio.SFX,'overmindExplosion',{configurable:true,get(){count++;return blasts}});
    A.clearRolls();A.forceRolls(6);
    await A.doFire();
    Object.defineProperty(A.audio.SFX,'overmindExplosion',{configurable:true,value:blasts,writable:true});
    return {won:S.won,score:S.score,expected,count,active:A.cine.on&&A.cine.cam,
     other:S.ents.filter(e=>e.alive).map(e=>e.id),kills:S.kills};
   },{sec,fast,reduce,mute});
   assert.equal(result.won,true);assert.equal(result.score,result.expected);
   assert.equal(result.active,!reduce);assert.equal(result.count,mute?0:reduce?1:5);
   assert.equal(await page.locator('#cine').isVisible(),!reduce);
   return result;
  };
  const finish=async(result)=>{
   await page.waitForSelector('#victory:not([hidden])',{timeout:15000});
   const end=await page.evaluate(()=>{
    const A=__astroRush,S=A.S;
    return {active:A.cine.on||A.cine.cam,score:S.results[S.pilot].score,kills:S.kills,
     other:S.ents.filter(e=>e.alive).map(e=>e.id),mood:A.audio.mood,errors:A.frameErrors()};
   });
   assert.deepEqual(end,{active:false,score:result.expected,kills:result.kills,other:result.other,mood:'victory',errors:0});
   assert.equal(await page.locator('body.falling, body.cine, #cine:not([hidden])').count(),0);
  };
  const restart=()=>page.evaluate(()=>{
   document.getElementById('victory').hidden=true;__astroRush.newGame(1);
  });
  const natural=await fire(2);
  await page.waitForFunction(()=>__astroRush.audio.mood==='hush'&&__astroRush.cine.on);
  await finish(natural);
  await page.waitForSelector('#victory.done');
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('#victory video')?.currentTime>0);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#ovl [data-nextlvl]');
  await page.click('[data-nextlvl]');
  assert.deepEqual(await page.evaluate(()=>[__astroRush.S.level,__astroRush.S.score]),[2,natural.expected]);
  const skipped=await fire(0,{mute:true});
  await page.keyboard.press('Space');await finish(skipped);
  await restart();
  const quick=await fire(4,{fast:true});
  await page.locator('#cv').click({position:{x:150,y:150}});await finish(quick);
  await restart();await finish(await fire(2,{reduce:true}));
  assert.deepEqual(errors,[]);
  console.log('OK: last ray, five blast cues, mute, victory film, debrief, score, both outer spires, skips and Reduce motion.');
 }finally{await browser.close()}
})();
