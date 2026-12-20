// Exercise the playable lab, real warning, rocket, audio and cancellation.
const assert=require('node:assert/strict');
const {open}=require('./lib');

(async()=>{
 const phone=!!process.env.PHONE;
 const {browser,page,errors}=await open({q:'?debug&overmind=lab&spires=3&seed=10101'+(process.env.LITE?'&lite':''),
  viewport:phone?{width:390,height:844}:{width:1320,height:850},touch:phone});
 try{
  await page.evaluate(()=>{
   const original=AudioBufferSourceNode.prototype.start;
   window.sounds=[];let last;
   const bank=__astroRush.audio.SFX;
   for(const [k,v] of Object.entries(bank))Object.defineProperty(bank,k,{get(){last=k;return v}});
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer)sounds.push(last);
    return original.apply(this,args)
   }
  });
  await page.keyboard.press('Enter');await page.waitForTimeout(300);
  await page.evaluate(()=>document.querySelector('#title [data-solo]').click());
  const idle=()=>page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
  await page.waitForFunction(()=>__astroRush.S.lab&&!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:60000});
  await page.waitForFunction(()=>window.__astroRush.debugDump);
  const state=()=>page.evaluate(()=>{
   const A=__astroRush,S=A.S,m=S.ents.find(e=>e.alive&&e.type==='missile');
   return {hp:A.overmind.hp,shields:A.overmind.shields.length,roll:S.roll,rocket:[m?.x,m?.alt],
    fan:S.cf.map(l=>[l.sec,l.d,l.hexes.length,l.direct||0]),mirrors:A.mirrors(),stats:A.labStats(),
    debug:A.debugDump().includes('↳'),mode:A.graphicsMode,errors:A.frameErrors()}
  });
  const first=await state();console.log(first);
  assert.equal(first.hp,3);assert.equal(first.shields,2);
  assert.equal(first.mirrors.length,1);assert(first.mirrors[0].visible&&first.debug);
  assert.equal(first.errors,0);
  if(process.env.SHOT){
   await page.waitForTimeout(2500);
   await page.screenshot({path:process.env.SHOT+'-'+first.mode+'.png'})
  }
  const trial=async q=>{
   await page.evaluate(q=>__astroRush.startArenaLab(new URLSearchParams(q)),q);
   await idle();return state()
  };
  await page.evaluate(()=>{__astroRush.setOpt('speed','fast');__astroRush.setOpt('motion',true)});
  assert.deepEqual(await trial('spires=3&seed=10101'),first);
  const double=await trial('spires=2&hull=3&fuel=12');
  if(process.env.SHOT){await page.waitForTimeout(2000);await page.screenshot({path:process.env.SHOT+'-double-'+first.mode+'.png'})}
  assert.equal(double.mirrors.length,2);assert.equal(double.shields,1);
  assert.equal(double.fan.filter(l=>l[3]).length,2);
  // Force a miss on the shared E59 hex. A second die would be a hit.
  const fired=await page.evaluate(async()=>{
   const A=__astroRush,S=A.S,s=S.ship;
   s.y=A.DBG.ZONE_Y+2;A.syncRP();
   S.ents.find(e=>e.type==='missile'&&e.alive).alive=false;
   const n=S.cf.filter(l=>l.hexes.some(([x,y])=>x===s.x&&y===s.y)).length;
   const before=s.hull;
   A.setOpt('motion',false);S.phase='fire';S.shot=true;
   A.clearRolls();A.forceRolls(1,6,3);await A.doHold();
   return {n,loss:before-s.hull,rolls:S.stats.inc}
  });
  await idle();console.log(fired);
  assert(fired.n>=2);assert.equal(fired.loss,0);assert.equal(fired.rolls,1);
  const audio=await page.evaluate(()=>Object.fromEntries(Object.entries(__astroRush.audio.SFX)
   .filter(([k])=>k.startsWith('mirror')).map(([k])=>[k,sounds.includes(k)])));
  console.log(audio);assert.equal(Object.keys(audio).length,4);assert(Object.values(audio).every(Boolean));
  const cancel=await page.evaluate(async()=>{
   const A=__astroRush;A.clearRolls();await A.startArenaLab(new URLSearchParams('spires=3'));
   A.S.aim='N';A.forceRolls(6);await A.doFire();
   return A.S.cf.length
  });
  assert.equal(cancel,0);await page.waitForFunction(()=>!__astroRush.mirrors().length);
  for(const hp of [1,4,5]){
   const st=await trial('spires='+hp);assert.equal(st.hp,hp);assert.equal(st.mirrors.length,hp===1?2:0);
  }
  assert.equal((await trial('spires=2&targeting=0&mirrors=0')).mirrors.length,0);
  await page.click('#menuBtn');await page.getByRole('menuitem',{name:'Overmind playtest'}).click();
  await page.fill('#arenaSetup [name=spires]','1');
  await page.click('#arenaSetup [type=submit]');await idle();
  const last=await state();assert.equal(last.hp,1);assert.equal(last.errors,0);
  assert.deepEqual(errors,[]);console.log('Mirror checks passed',first.mode)
 }catch(e){
  console.error(errors,await page.evaluate(()=>[__astroRush.S.phase,__astroRush.busy,__astroRush.S.lab,__astroRush.mirrors()]));
  throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
