// Darts (v0.24.0): they launch one a turn, nearest first, hunt from in front of you for 2 turns, and fire only straight
// down their own column. node darts.js
// 1. A new mission: every deep-space Dart starts waiting; after each of the first turns exactly one more has launched,
//    and it was the waiting Dart nearest the Skiff. Waiting Darts hold their hex and altitude.
// 2. A hunting Dart that reaches its spot 3 hexes ahead in your column fires (the Dart-fire roll is forced to hit); one
//    that ends a column off holds its fire; one you have flown past turns back instead of vanishing; one whose hunt is
//    over breaks off.
// 3. (v0.24.1) A Dart that breaks off, or a waiting Dart left behind, stays on screen while it leaves: the log line
//    appears while its model is still on the board, and the model moves before it goes. They used to blink out.
//    A Dart that breaks off banks and climbs nose-up; one lined up 2 ahead of you holds its hex instead of backing
//    off; two Darts heading for the same spot don't end in the same hex.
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
 // 2. firing: one hunting Dart, nothing else in the air. c = {x, dy, alt, hunt}, dy rows from the Skiff, which waits in
 // column E at ALT 1, 4 rows into Sector A (row B).
 const B=await page.evaluate(()=>__astroRush.DBG.OUTER_Y+4);
 const fireCase=async c=>{c={...c,y:B+c.dy,B};delete c.dy;await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:15000});await page.evaluate(c=>{const A=__astroRush,S=A.S,s=S.ship;
   // reuse a Dart that is still in play (it has a model on the board); every other air piece goes
   // (once the last one has left, bring the test Dart back: syncRP below gives it a model and a place again)
   const d=S.ents.find(e=>e.type==='fighter'&&e.alive)||window.__dart;d.alive=true;
   for(const e of S.ents)if(e!==d&&(e.type==='fighter'||e.type==='missile'))e.alive=false;
   s.x=4;s.y=c.B;s.alt=1;s.hull=4;s.fuel=16;
   const{B,extra,...cc}=c;Object.assign(d,{wait:false},cc);window.__dart=d;
   for(const e of S.ents)if(e!==d&&e.type!=='overmind'&&Math.abs(e.y-(c.B+2))<=6)e.alive=false;
   // more hunting Darts: other Darts brought back into play (c.extra = [{x,dy,alt,hunt}])
   const spare=S.ents.filter(e=>e.type==='fighter'&&e!==d&&!e.script&&!e.drone);
   window.__extra=(extra||[]).map((q,i)=>{const e=spare[i];Object.assign(e,{alive:true,wait:false,x:q.x,y:c.B+q.dy,alt:q.alt,hunt:q.hunt});return e});
   S.phase='fire';S.thrust=0;S.shot=true;A.syncRP();A.clearRolls();A.forceRolls(6);A.refresh()},c);
  await page.waitForTimeout(300);
  const t0=await page.evaluate(()=>__astroRush.S.turn);
  // sample the Dart every 40 ms while the enemy phase plays: is it in play, does it have a model, where is it on screen
  await page.evaluate(()=>{const A=__astroRush,d=window.__dart;window.__samples=[];
   window.__sampler=setInterval(()=>{const p=A.screenOf(d.id);window.__samples.push({alive:d.alive,mesh:!!p,sx:p&&Math.round(p.x),sy:p&&Math.round(p.y),pose:A.pose(d.id),log:A.S.log[0]&&A.S.log[0].m})},40);
   A.doHold()});
  try{await page.waitForFunction(t=>__astroRush.S.turn>t,t0,{timeout:15000})}catch(e){console.error('stuck',JSON.stringify(await page.evaluate(()=>[__astroRush.S.turn,__astroRush.S.phase,__astroRush.busy,__astroRush.S.log.slice(0,8).map(l=>l.m)])))}
  return page.evaluate(()=>{clearInterval(window.__sampler);const S=__astroRush.S,d=window.__dart;
   return{samples:window.__samples,extra:window.__extra.map(e=>({x:e.x,y:e.y,alt:e.alt,alive:e.alive})),dart:{x:d.x,y:d.y,alt:d.alt,alive:d.alive,hunt:d.hunt},ship:{x:S.ship.x,y:S.ship.y},hull:S.ship.hull,log:S.log.slice(0,6).map(l=>l.m)}})};
 // from 4 rows up column E it flies one hex, to 3 ahead in your column, and fires
 out.sameColumn=await fireCase({x:4,dy:4,alt:1,hunt:2});
 // from column I, 3 rows up, it flies 3 hexes toward its spot and stops a column short
 out.offColumn=await fireCase({x:8,dy:3,alt:1,hunt:2});
 // from column G, 3 rows behind you, it turns back toward its spot instead of streaking off
 out.behind=await fireCase({x:6,dy:-3,alt:3,hunt:2});
 // its hunt is over: it breaks off
 out.huntOver=await fireCase({x:4,dy:4,alt:1,hunt:0});
 // (v0.24.1) one already lined up 2 ahead of you holds its hex and fires instead of backing off to 3 ahead
 out.linedUp=await fireCase({x:4,dy:2,alt:1,hunt:2});
 out.holdsSpot=out.linedUp.dart.x===4&&out.linedUp.dart.y===B+2&&out.linedUp.hull===3;
 // (v0.24.1) two Darts head for the same spot 3 ahead: the second stops short instead of sharing the hex
 out.twoDarts=await fireCase({x:4,dy:5,alt:1,hunt:2,extra:[{x:4,dy:7,alt:1,hunt:2}]});
 {const a=out.twoDarts.dart,b=out.twoDarts.extra[0];out.noSharedHex=a.alive&&b.alive&&!(a.x===b.x&&a.y===b.y)&&a.y===B+3}
 // a waiting Dart 2 rows behind you is left behind and powers down
 out.leftBehind=await fireCase({x:4,dy:-2,alt:1,wait:true});
 // it leaves on screen: the log says so while its model is still there and moving, and only then is it gone
 const leavesVisibly=(r,word)=>{const sm=r.samples,seen=sm.filter(q=>q.mesh&&q.alive&&q.log&&q.log.includes(word));
  const moved=seen.length>1&&seen.some(q=>Math.hypot(q.sx-seen[0].sx,q.sy-seen[0].sy)>4);
  // it banks into its turn and pitches its nose up as it climbs away (v0.24.1: it used to slide off facing you)
  const banked=Math.max(0,...seen.map(q=>Math.abs(q.pose?q.pose.bank:0))),noseUp=Math.min(0,...seen.map(q=>q.pose?q.pose.pitch:0));
  return{shownWhileLeaving:seen.length,moved,banked,noseUp,gone:!r.dart.alive,ok:moved&&!r.dart.alive}};
 out.breakOffVisible=leavesVisibly(out.huntOver,'breaks off');
 out.powerDownVisible=leavesVisibly(out.leftBehind,'powers down');
 out.breakOffBanks=out.breakOffVisible.banked>.3&&out.breakOffVisible.noseUp<-.2;
 for(const k of['sameColumn','offColumn','behind','huntOver','linedUp','twoDarts','leftBehind'])out[k].samples=out[k].samples.length;
 out.firesInColumn=out.sameColumn.hull===3&&out.sameColumn.dart.x===4&&out.sameColumn.dart.y===B+3&&out.sameColumn.dart.hunt===1;
 out.holdsFireOffColumn=out.offColumn.hull===4&&out.offColumn.dart.alive&&Math.abs(out.offColumn.dart.x-out.offColumn.ship.x)===1;
 out.turnsBack=out.behind.dart.alive&&out.behind.dart.y>B-3&&out.behind.hull===4;
 out.breaksOff=!out.huntOver.dart.alive&&out.huntOver.hull===4;
 out.pass=out.allWaitAtStart&&out.oneLaunchPerTurn&&out.firesInColumn&&out.holdsFireOffColumn&&out.turnsBack&&out.breaksOff&&out.breakOffVisible.ok&&out.powerDownVisible.ok&&out.breakOffBanks&&out.holdsSpot&&out.noSharedHex;
 console.log(JSON.stringify(out,null,1));console.log('errors',errors);
 await browser.close();process.exit(out.pass&&!errors.length?0:1)})();
