// One thrust, four altitudes and a real enemy phase. MODE, PHONE and SHOT as in domain.js.
const {open,start}=require('./lib');
const assert=require('node:assert/strict');
(async()=>{
 const mode=process.env.MODE||'lite',phone=!!process.env.PHONE;
 const {browser,page,errors}=await open({q:'?debug&overmind=lab&spires=1&seed=10011&'+mode,
  viewport:phone?{width:390,height:844}:{width:1440,height:900},touch:phone,dpr:phone?2:1,hideDebug:true});
 try{
  await start(page);
  const shot=async name=>{if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-'+name+'.png'})};
  await page.waitForFunction(()=>__astroRush.domainInfo().pulseLit===1&&!__astroRush.busy);
  const init=await page.evaluate(()=>{
   const a=__astroRush,s=a.S,p=s.ship,plan=a.rules.altitudeVolley;
   const lock=(alt,fuel,ents=[])=>plan({...p,alt,fuel},ents,s.cells,s.cf).pulse;
   const at=[p.x,p.y],out=[p.x+1,p.y];
   const test=plan(p,[],s.cells,[{hexes:[at,out],direct:1},{hexes:[out,at],direct:1}]);
   return [s.roll,s.pulse,s.ents.some(e=>e.alive&&e.type==='missile'),s.cf.some(l=>l.hexes.some(([x,y])=>p.x===x&&p.y===y)),
    [0,1,2,3].map(i=>lock(i,3)),lock(0,2),lock(1,1),lock(2,5,[{type:'missile',alive:true}]),test.fan.map(l=>l.hexes),
    document.querySelector('#altim .locked').dataset.l]
  });
  assert.deepEqual(init,[1,1,false,false,[0,1,2,3],null,null,null,[[[5,59]]],'1']);
  assert(await page.isVisible('#pulseAlert'));
  await shot('lock');
  await page.evaluate(()=>{const a=__astroRush;a.setPlanTo(0);a.setOpt('motion',false)});
  assert.match(await page.textContent('#pulseAlert'),/ALT 0 planned/);
  const endTurn=async (alt,shield=false)=>page.evaluate(async({alt,shield})=>{
   const a=__astroRush,s=a.S,p=s.ship;
   a.clearRolls();a.forceRolls(2,6);
   if(shield)s.perk={k:'deflector',left:1};
   await a.doMove(a.options().find(o=>o.x===p.x&&o.y===p.y&&o.a===alt));
   if(s.phase==='fire')await a.doHold();
   return [p.alt,p.hull,s.roll,s.pulse,a.labStats().pulse,!!s.perk]
  },{alt,shield});
  assert.deepEqual(await endTurn(0),[0,4,2,0,0,false]);
  await page.evaluate(()=>{const a=__astroRush;a.setOpt('motion',true);a.setOpt('speed','fast')});
  assert.deepEqual(await endTurn(0),[0,3,2,0,1,false]);
  assert.deepEqual(await endTurn(0,true),[0,3,2,0,1,false]);
  assert.deepEqual(await endTurn(1),[1,3,2,1,1,false]);
  // Fly into both threats. A pulse hit consumes the attack, even if a
  // crossfire hit would otherwise be certain. The next die is thrust.
  const overlap=await page.evaluate(async()=>{
   const a=__astroRush,s=a.S;
   const o=a.options().find(o=>o.a===s.pulse&&s.cf.some(l=>l.hexes.some(([x,y])=>o.x===x&&o.y===y)));
   if(!o)throw Error('No overlap reachable');
   a.clearRolls();a.forceRolls(6,2);
   await a.doMove(o);
   if(s.phase==='fire')await a.doHold();
   return [s.ship.hull,s.roll,a.labStats().pulse,a.labStats().fan]
  });
  assert.deepEqual(overlap,[2,6,2,0]);
  assert.deepEqual(errors,[]);
  await finale(mode);
  console.log('Pulse passed',mode,phone?'phone':'desktop');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
/* The second-to-last spire falls, on a portrait screen, where the camera has to pull back: it eases out with no jump, the
   wedges rise with it, and they stay up, dark, while no altitude is locked. */
async function finale(mode){
 const {browser,page,errors}=await open({q:'?debug&overmind=lab&spires=2&seed=10101&'+mode,viewport:{width:390,height:844},touch:true,hideDebug:true});
 try{
  await start(page);
  await page.waitForFunction(()=>__astroRush.S.lab&&__astroRush.S.phase==='move'&&!__astroRush.busy);
  const fall=reduce=>page.evaluate(async reduce=>{
   const a=__astroRush,s=a.S;a.setOpt('motion',reduce);
   if(reduce)await a.startArenaLab(new URLSearchParams('spires=2&seed=10101'));
   const om=a.overmind,info=()=>{const d=a.domainInfo();return[d.stand,d.halfHeight,d.projectors,d.pulseLit]};
   const next=()=>new Promise(r=>requestAnimationFrame(r));
   await next();const seen=[info()];
   om.shields=[];om.down.push([0,1,2,3,4].find(i=>!om.down.includes(i)));om.hp=1;
   const t0=performance.now();do{await next();await next();seen.push(info())}while(seen.at(-1)[0]<1&&performance.now()-t0<20000);
   for(let i=0;i<3;i++){await next();seen.push(info())}
   return {seen,pulse:a.S.pulse}
  },reduce);
  const {seen,pulse}=await fall(false),k=seen.map(v=>v[0]),h=seen.map(v=>v[1]),grown=h.at(-1)-h[0];
  assert.equal(pulse,null);
  assert.deepEqual(seen[0].slice(2),[false,0]);
  assert.deepEqual([seen.at(-1)[0],...seen.at(-1).slice(2)],[1,true,0]);
  assert(k.every((v,i)=>!i||v>=k[i-1])&&k.filter(v=>v>0&&v<1).length>=3,'the wedges rise over several frames: '+k);
  assert(grown>1&&h.every((v,i)=>Math.abs(v-h[0]-grown*k[i])<.02),'the camera pulls back on the same clock: '+h);
  // a lock lights them, and losing it only puts them out
  const lit=()=>page.evaluate(()=>{const d=__astroRush.domainInfo();return[d.projectors,d.pulseLit]});
  await page.evaluate(()=>{__astroRush.S.pulse=1});await page.waitForFunction(()=>__astroRush.domainInfo().pulseLit===1);
  assert.deepEqual(await lit(),[true,1]);
  await page.evaluate(()=>{__astroRush.S.pulse=null});await page.waitForFunction(()=>__astroRush.domainInfo().pulseLit===0);
  assert.deepEqual(await lit(),[true,0]);
  // Reduce motion cuts straight to it
  const cut=(await fall(true)).seen.map(v=>v[0]);
  assert(cut[0]===0&&cut.slice(1).every(v=>v===1),'Reduce motion: '+cut);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
