// Darts (v0.23.0): they launch one a turn, nearest first, and fire only straight down their own column. node darts.js
// 1. A new mission: every deep-space Dart starts waiting; after each of the first turns exactly one more has launched,
//    and it was the waiting Dart nearest the Skiff. Waiting Darts hold their hex and altitude.
// 2. A launched Dart that ends its dive one column off, at your altitude and 2 hexes ahead, doesn't fire; one that
//    ends in your column does (the Dart-fire roll is forced to hit).
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();
 await page.evaluate(()=>{window.__fast=true});
 await start(page,'solo');
 const out={};
 const darts=()=>page.evaluate(()=>__astroRush.S.ents.filter(e=>e.type==='fighter').map(e=>({id:e.id,x:e.x,y:e.y,alt:e.alt,wait:!!e.wait,alive:e.alive})));
 out.atStart=await darts();
 out.allWaitAtStart=out.atStart.length>=4&&out.atStart.every(d=>d.wait);
 // fly 1 hex straight ahead each turn (no altitude change) and watch the launches
 const turn=async()=>{const t0=await page.evaluate(()=>__astroRush.S.turn);
  const pick=await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship;
   const want=nextDart(S.ents,{x:s.x,y:s.y+1,alt:s.alt});const o=A.options().find(o=>o.x===s.x&&o.y===s.y+1&&o.a===s.alt);
   if(!o)return 'none';S.ship.hull=4;A.doMove(o);return want&&want.id});
  if(pick==='none')throw new Error('no straight move');
  await page.waitForFunction(()=>__astroRush.S.phase==='fire'||__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:20000});
  if(await page.evaluate(()=>__astroRush.S.phase==='fire'))await page.evaluate(()=>__astroRush.doHold());
  await page.waitForFunction(t=>__astroRush.S.turn>t&&__astroRush.S.phase==='move'||__astroRush.S.ship.hull<=0,t0,{timeout:20000});
  return pick};
 out.turns=[];let ok=true;
 for(let i=0;i<3;i++){const before=await darts();const expect=await turn();const after=await darts();
  // a launched Dart may already be gone (it rammed you or streaked past), so look at every Dart, alive or not
  const launched=after.filter(d=>!d.wait&&before.find(b=>b.id===d.id&&b.wait)).map(d=>d.id);
  const stillWaiting=after.filter(d=>d.wait&&d.alive);
  const held=stillWaiting.every(d=>{const b=before.find(q=>q.id===d.id);return b&&b.x===d.x&&b.y===d.y&&b.alt===d.alt});
  out.turns.push({launched,expected:expect,held,waiting:stillWaiting.length});
  if(expect!=null&&(launched.length!==1||launched[0]!==expect))ok=false;if(expect==null&&launched.length)ok=false;if(!held)ok=false}
 out.oneLaunchPerTurn=ok;
 // 2. firing: one launched Dart, nothing else in the air
 const fireCase=async dx=>{await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:15000});await page.evaluate(dx=>{const A=__astroRush,S=A.S,s=S.ship;
   // reuse a Dart that is still in play (it has a model on the board); every other air piece goes
   const d=S.ents.find(e=>e.type==='fighter'&&e.alive);
   for(const e of S.ents)if(e!==d&&(e.type==='fighter'||e.type==='missile'))e.alive=false;
   s.x=4;s.y=12;s.alt=1;s.hull=4;s.fuel=16;
   // dx 0: starts 4 hexes up column E and dives straight; dx 3: starts 3 columns over and drifts 2 columns in
   Object.assign(d,{x:4+dx,y:dx?15:16,alt:1,wait:false});
   for(const e of S.ents)if(e!==d&&e.type!=='overmind'&&Math.abs(e.y-14)<=6)e.alive=false;
   S.phase='fire';S.thrust=0;S.shot=true;A.clearRolls();A.forceRolls(6);A.refresh()},dx);
  await page.waitForTimeout(300);
  const t0=await page.evaluate(()=>__astroRush.S.turn);
  await page.evaluate(()=>{__astroRush.doHold()});
  try{await page.waitForFunction(t=>__astroRush.S.turn>t,t0,{timeout:15000})}catch(e){console.error('stuck',JSON.stringify(await page.evaluate(()=>[__astroRush.S.turn,__astroRush.S.phase,__astroRush.busy,__astroRush.S.log.slice(0,8).map(l=>l.m)])))}
  return page.evaluate(()=>{const S=__astroRush.S,d=S.ents.filter(e=>e.type==='fighter'&&e.alive).pop();
   return{dart:d&&{x:d.x,y:d.y,alt:d.alt},ship:{x:S.ship.x,y:S.ship.y},hull:S.ship.hull,log:S.log.slice(0,6).map(l=>l.m)}})};
 out.sameColumn=await fireCase(0);
 out.offColumn=await fireCase(3);
 out.firesInColumn=out.sameColumn.hull===3;
 out.holdsFireOffColumn=out.offColumn.hull===4&&!!out.offColumn.dart&&Math.abs(out.offColumn.dart.x-out.offColumn.ship.x)===1;
 out.pass=out.allWaitAtStart&&out.oneLaunchPerTurn&&out.firesInColumn&&out.holdsFireOffColumn;
 console.log(JSON.stringify(out,null,1));console.log('errors',errors);
 await browser.close();process.exit(out.pass&&!errors.length?0:1)})();
