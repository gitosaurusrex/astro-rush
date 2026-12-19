// Configuration C. Jump to the entry fixture, then resolve the real enemy phases.
const assert = require('node:assert/strict');
const {open, start} = require('./lib');
(async () => {
 const {browser, page, errors} = await open({q:'?debug&overmind=entry', viewport:{width:1320,height:850}, hideDebug:true});
 try {
  await start(page);
  const idle = () => page.waitForFunction(()=>!__astroRush.busy && __astroRush.S.phase==='move');
  const before = await page.evaluate(async () => {
   const A=__astroRush,S=A.S,R=A.rules;
   A.setOpt('speed','fast');A.setOpt('dice','off');
   const lay=A.makeLayout(10101,1);
   const result={size:[R.W,R.SPIRE_Y-R.ZONE_Y],gens:lay.ents.filter(e=>e.type==='gen').map(e=>e.zone),
    pieces:lay.ents.filter(e=>e.y>=R.ZONE_Y&&e.type!=='overmind').length,
    wall:R.gunNeed({type:'turret',x:4,y:R.ZONE_Y-2},4,R.ZONE_Y,0,0)};
   S.phase='fire';S.shot=true;A.refresh();A.clearRolls();A.forceRolls(1);
   await A.doHold();
   return result;
  });
  assert.deepEqual(before,{size:[9,6],gens:['A','B'],pieces:0,wall:0});
  await idle();
  const entry=await page.evaluate(async()=>{
   const A=__astroRush,S=A.S,D=A.DBG,quiet=!S.cf.length&&!S.ents.some(e=>e.alive&&e.type==='missile')&&A.audio.mood==='level';
   await A.doMove(A.options().find(o=>o.x===4&&o.y===D.ZONE_Y&&o.a===1));
   const ordinary=A.laser('N').k;S.perk={k:'overcharge',left:3};const boosted=A.laser('N');S.perk=null;
   const state={quiet,ordinary,boosted:[boosted.k,boosted.r],music:A.audio.mood,entry:A.arm(S.ship.y)};
   A.clearRolls();A.forceRolls(3,2);await A.doHold();return state;
  });
  assert.deepEqual(entry,{quiet:true,ordinary:'none',boosted:['ent',6],music:'boss',entry:true});
  await idle();
  const armed=await page.evaluate(()=>{
   const A=__astroRush,S=A.S,R=A.rules,m=S.ents.find(e=>e.type==='missile'&&e.alive);
   return {hull:S.ship.hull,edge:A.edge.on,fan:S.cf.length,beam:S.cf.find(l=>l.d==='S').hexes.length,
    limit:R.rocketLimit(m),atLaunch:m.y===R.SPIRE_Y,rows:[...new Set(S.cf.flatMap(l=>l.hexes.map(h=>h[1])))].length};
  });
  assert.deepEqual(armed,{hull:4,edge:true,fan:3,beam:6,limit:2,atLaunch:true,rows:6});
  if(process.env.SHOT)for(const [width,height] of [[1320,850],[390,844]]){
   await page.setViewportSize({width,height});await page.waitForTimeout(3200);
   await page.screenshot({path:process.env.SHOT+'-'+width+'.png'});
  }
  const flight=await page.evaluate(async()=>{
   const A=__astroRush,S=A.S,R=A.rules,m=S.ents.find(e=>e.type==='missile'&&e.alive);
   const pred=R.rocketForecast(m,S.ship,S.ents,S.cells).path.at(-1);
   A.clearRolls();A.forceRolls(6,3,2);
   await A.doMove(A.options().find(o=>o.cost===0));
   if(S.phase==='fire')await A.doHold();
   return {matches:pred.x===m.x&&pred.y===m.y&&pred.alt===m.alt,hull:S.ship.hull,limit:R.rocketLimit(m)};
  });
  assert.deepEqual(flight,{matches:true,hull:3,limit:3});
  assert.deepEqual(errors,[]);
  console.log({before,entry,armed,flight});
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
