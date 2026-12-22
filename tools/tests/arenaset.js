// The set of the Overmind fight and where it starts (v0.48.0). Jumps straight to each state.
// MODE=lite|standard|full, PHONE=1 and SHOT=/tmp/arenaset are optional.
const {open}=require('./lib');
const assert=require('node:assert/strict');
const fs=require('fs'),path=require('path'),vm=require('vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..','..',f),'utf8');

// The crescent's footprint, in Node only. Every tower joins touching hexes of
// different columns, and no tower overlaps another or the keep's armour.
function footprint(){
 const box={window:{}};vm.runInNewContext(read('overmind-arena.js'),box);
 const half=JSON.parse(JSON.stringify(box.window.OvermindArena.CRESCENT));
 const armour=vm.runInNewContext('['+read('index.html').match(/const ARMOUR=\[([\s\S]*?)\];\n/)[1]+']',{AR1:0,AR2:1});
 const towers=half.concat(half.map(([hexes,h])=>[hexes.map(([x,y])=>[8-x,y]),h]),armour),taken=new Set();
 for(const [hexes] of towers){
  assert.equal(new Set(hexes.map(p=>p[0])).size,hexes.length,'same column joined: '+JSON.stringify(hexes));
  hexes.slice(1).forEach(([x,y],i)=>{
   const [a,b]=hexes[i];
   assert(Math.abs(x-a)===1&&[0,a&1?1:-1].includes(y-b),'not touching: '+JSON.stringify(hexes))
  });
  for(const p of hexes){assert(!taken.has(p.join()),'overlap at '+p);taken.add(p.join())}
 }
 // The glow starts blue and gets redder with every spire that falls.
 const red=[5,4,3,2,1].map(hp=>{const [r,,b]=box.window.OvermindArena.damageColor((5-hp)/4);return r-b});
 assert(red[0]<-.4&&red[4]>.8&&red.every((v,i)=>!i||v>red[i-1]+.1),'glow '+red);
 return towers.length
}
(async()=>{
 const mode=process.env.MODE||'lite',phone=!!process.env.PHONE;
 console.log('footprint',footprint(),'towers');
 const {browser,page,errors}=await open({q:'?debug&overmind=entry&'+mode,
  viewport:phone?{width:390,height:844}:{width:1440,height:900},touch:phone,dpr:phone?2:1,hideDebug:true});
 try{
  const frames=(n=2)=>page.evaluate(async n=>{while(n--)await new Promise(r=>requestAnimationFrame(r))},n);
  const shot=async name=>{if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-'+name+'.png'})};
  await page.keyboard.press('Enter');await page.waitForTimeout(400);
  await page.evaluate(()=>document.querySelector('#title [data-solo]').click());
  await page.waitForFunction(()=>__astroRush.S.ship.y===__astroRush.DBG.ZONE_Y-1&&!__astroRush.busy);

  // Cross the line at both edges, up to three rows deep and at every altitude,
  // each time from the row outside. The fight always starts on E57.
  const enter=(x,deep,alt,motion)=>page.evaluate(async([x,deep,alt,motion])=>{
   const a=__astroRush;a.newGame(1);a.setOpt('motion',motion);a.setOpt('speed','fast');
   Object.assign(a.S.ship,{x,alt});a.S.plan=alt;a.S.thrust=a.S.left=6;a.syncRP();a.refresh?.();
   const o=a.options().filter(o=>o.a===alt&&o.y===a.DBG.ZONE_Y+deep).sort((p,q)=>Math.abs(p.x-x)-Math.abs(q.x-x))[0];
   if(!o)throw Error('no move '+[x,deep,alt]);
   const want=a.DBG.FIGHT_START,fuel=a.S.ship.fuel-1-o.climb,flown=a.doMove(o);
   if(!motion){while(!a.domainInfo().entry)await new Promise(r=>setTimeout(r,10));a.cine;document.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true}))}
   await flown;const s=a.S.ship;
   return {to:[o.x,o.y],at:[s.x,s.y,s.alt],want:[want.x,want.y,alt],fuel:s.fuel===fuel,hull:s.hull,phase:a.S.phase,active:a.domainInfo().active}
  },[x,deep,alt,motion]);
  for(const [x,deep,alt,motion] of [[0,0,0,true],[8,1,1,true],[2,2,2,true],[6,0,3,true],[0,1,1,false]]){
   const r=await enter(x,deep,alt,motion);
   assert.deepEqual(r.at,r.want,JSON.stringify(r));
   assert(r.fuel&&r.hull===4&&r.phase==='fire'&&r.active,JSON.stringify(r));
   assert.notDeepEqual(r.to,r.at.slice(0,2))
  }
  assert.deepEqual(await page.evaluate(()=>{const f=__astroRush.DBG;return [f.FIGHT_START.x,f.FIGHT_START.y===f.ZONE_Y,f.W]}),[4,true,9]);
  // A move inside the arena is an ordinary move.
  assert.deepEqual(await page.evaluate(async()=>{
   const a=__astroRush;a.S.phase='move';a.S.thrust=a.S.left=2;a.S.shot=false;
   const o=a.options().find(o=>o.x===3&&o.y===a.DBG.ZONE_Y&&o.a===a.S.ship.alt);
   await a.doMove(o);return [a.S.ship.x,a.S.ship.y===a.DBG.ZONE_Y]
  }),[3,true]);
  console.log('entry complete');

  // Nothing in the set hides a playable hex or a spire, in any phase's framing.
  const lab=(hp,motion=false)=>page.evaluate(async([hp,motion])=>{
   const a=__astroRush;a.setOpt('motion',motion);a.setOpt('speed','fast');
   await a.startArenaLab(new URLSearchParams('spires='+hp+'&seed=10101'));a.snapCamera()
  },[hp,motion]);
  const info=()=>page.evaluate(()=>__astroRush.domainInfo());
  let heat=-1;
  for(const hp of [5,4,1]){
   await lab(hp);await frames(3);
   const sight=await page.evaluate(()=>__astroRush.arenaSight()),d=await info();
   assert.deepEqual(sight,{hidden:[],off:[],spires:0,behind:3},hp+' '+JSON.stringify(sight));
   assert.equal(d.heat,(5-hp)/4);assert(d.heat>heat);heat=d.heat;
   assert(d.pictures>0);
   await shot('spires'+hp)
  }
  // Lite takes the shards' picture once and leaves it until the turn changes.
  if(mode==='lite'){const n=(await info()).pictures;await frames(20);assert.equal((await info()).pictures,n)}

  // The shockwave starts at the spire that fell, and only without Reduce motion.
  const strike=(hp,x,motion)=>page.evaluate(async([hp,x,motion])=>{
   const a=__astroRush,g=a.DBG;a.setOpt('motion',motion);a.setOpt('speed','normal');
   await a.startArenaLab(new URLSearchParams('spires='+hp+'&seed=10101'));
   a.overmind.shields=[];Object.assign(a.S.ship,{x,y:g.ZONE_Y+3,alt:1});a.syncRP();
   a.clearRolls();a.forceRolls(6);a.setAim('N');if(!a.canFire())throw Error('no shot at column '+x);
   const before=a.domainInfo().flash,fired=a.doFire();let top=-1;
   while(a.overmind.hp===hp)await new Promise(r=>setTimeout(r,5));
   for(let i=0;i<4;i++){await new Promise(r=>requestAnimationFrame(r));top=Math.max(top,a.domainInfo().flash)}
   await fired;return {before,top,hit:a.domainInfo().hit}
  },[hp,x,motion]);
  for(const x of [0,4,8]){
   const r=await strike(5,x,false);
   assert(r.before===-1&&r.top>=0,JSON.stringify(r));
   assert.deepEqual(r.hit,[x-4,.9,-6])
  }
  assert.equal((await strike(4,4,true)).top,-1);
  await lab(4);assert.equal((await info()).flash,-1);
  assert.equal(await page.evaluate(()=>__astroRush.frameErrors()),0);
  assert.deepEqual(errors,[]);
  console.log('set and shockwave complete',mode,phone?'phone':'desktop')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
