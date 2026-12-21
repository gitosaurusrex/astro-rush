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
   window.sounds=[];window.cues=[];let last;
   const bank=__astroRush.audio.SFX;
   for(const [k,v] of Object.entries(bank))Object.defineProperty(bank,k,{get(){last=k;return v}});
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer){
     sounds.push(last);
     if(['laserCharge','laserFire','mirrorReflect'].includes(last))cues.push({name:last,buf:this.buffer,t:args[0],rate:this.playbackRate.value})
    }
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
  assert.deepEqual([...new Set(first.fan.map(l=>l[0]))].sort(),[0,2,4]);
  assert.equal(first.mirrors.length,3);assert(first.mirrors.every(r=>r.visible)&&first.debug);
  assert.equal(first.rocket[0],5,'rocket launches next to E, the nearest open spire');
  assert(await page.evaluate(()=>{
   const a=__astroRush,dump=a.debugDump();
   return ['A','E','I'].every(k=>dump.includes('XF '+k+'-'))&&a.ovInfo().red===new Set(a.S.cf.flatMap(l=>l.hexes.map(h=>h.join()))).size
  }),'debug names each source and the board paints each hex once');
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
  assert.equal(double.mirrors.length,3);assert.equal(double.shields,1);
  assert.equal(double.fan.filter(l=>l[3]).length,3);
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
  const mix=await page.evaluate(async()=>{
   // Render the actual scheduled buffers through the maximum effects bus gain.
   const ctx=new OfflineAudioContext(1,44100*5,44100),bus=ctx.createGain();
   bus.gain.value=.8;bus.connect(ctx.destination);
   const count={};
   for(const {name,buf,t,rate} of cues){
    count[name]=(count[name]||0)+1;
    const src=ctx.createBufferSource();src.buffer=buf;src.playbackRate.value=rate;
    src.connect(bus);src.start(t-cues[0].t)
   }
   const samples=(await ctx.startRendering()).getChannelData(0);
   return {count,peak:samples.reduce((a,b)=>Math.max(a,Math.abs(b)),0)}
  });
  console.log('Volley mix',mix);
  assert.equal(mix.count.laserCharge,1);assert.equal(mix.count.laserFire,1);
  assert(mix.peak>0 && mix.peak<1);
  const audio=await page.evaluate(()=>Object.fromEntries(Object.entries(__astroRush.audio.SFX)
   .filter(([k])=>k.startsWith('mirror')).map(([k])=>[k,sounds.includes(k)])));
  console.log(audio);assert.equal(Object.keys(audio).length,4);assert(Object.values(audio).every(Boolean));
  // E61 is covered by A, E and I. Destroy E. The two shielded fans
  // retain the same paths and share one roll even though the phase changed.
  const cancel=await page.evaluate(async()=>{
   const A=__astroRush;A.clearRolls();await A.startArenaLab(new URLSearchParams('spires=3'));
   const S=A.S,s=S.ship;s.y=A.DBG.ZONE_Y+4;A.syncRP();
   const covers=l=>l.hexes.some(([x,y])=>x===s.x&&y===s.y);
   const sources=()=>[...new Set(S.cf.filter(covers).map(l=>l.sec))].sort();
   const before=sources(),kept=JSON.stringify(S.cf.filter(l=>l.sec!==2));
   S.aim='N';A.forceRolls(6);await A.doFire();
   const after=sources(),unchanged=kept===JSON.stringify(S.cf);
   return {before,after,unchanged}
  });
  assert.deepEqual(cancel,{before:[0,2,4],after:[0,4],unchanged:true});
  await page.waitForFunction(()=>__astroRush.mirrors().length===2);
  for(const die of [6,1]){
   if(die===1)await trial('spires=4');
   const check=await page.evaluate(async die=>{
    const A=__astroRush,S=A.S,s=S.ship;
    s.y=A.DBG.ZONE_Y+4;A.syncRP();
    S.ents.find(e=>e.type==='missile'&&e.alive).alive=false;
    const hull=s.hull,inc=S.stats?.inc||0;
    S.phase='fire';S.shot=true;A.clearRolls();A.forceRolls(die,6,3);
    await A.doHold();
    return {rolls:S.stats.inc-inc,damage:hull-s.hull,roll6:S.log.some(l=>l.m.includes('shields move right (rolled 6)'))}
   },die);
   assert.deepEqual(check,{rolls:1,damage:die===6?1:0,roll6:true});
  }
  for(const hp of [1,4,5]){
   const st=await trial('spires='+hp);assert.equal(st.hp,hp);assert.equal(st.mirrors.length,hp===1?2:0);
  }
  assert.equal(new Set((await trial('spires=4')).fan.map(l=>l[0])).size,4);
  assert.equal(new Set((await trial('spires=4&multi=0')).fan.map(l=>l[0])).size,1);
  assert.equal((await trial('spires=2&mirrors=0')).mirrors.length,0);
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
