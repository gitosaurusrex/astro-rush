// Phase 2 acceptance checks (v0.17.0): a roll of 1 always has a move, All Range Mode switches on entry and aims six
// ways, shields slide and wrap over the live spires, a Pylon removes a shield for good, the spires' lanes, and one hit on
// each of the five spires wins (v0.21.0). node accept.js
const {open,start}=require('./lib');
const assert=require('node:assert/strict');
(async()=>{const {browser,page,errors}=await open();
 await page.evaluate(()=>{window.__fast=true});
 await start(page,'solo');
 const out={};
 // 1. a roll of 1 always has a legal move, over many layouts and every reachable (hex, alt)
 out.rollOf1=await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship;const save={cells:S.cells,ents:S.ents,x:s.x,y:s.y,alt:s.alt,thrust:S.thrust};
  let states=0,fail=[],altOnlyOnly=0;
  for(let seed=1;seed<=40;seed++){const lay=A.makeLayout(seed*7919,1+(seed%3));S.cells=lay.cells;S.ents=lay.ents;
   for(let y=0;y<=A.DBG.MAXROW;y++)for(let x=0;x<9;x++)for(let a=0;a<4;a++){
    const c=S.cells[y][x];if(c.w>a)continue;if(S.ents.some(e=>e.alive&&!A.S.ents.includes&&0))continue;
    if(S.ents.some(e=>e.alive&&e.type!=='overmind'&&!['fighter','missile'].includes(e.type)&&e.x===x&&e.y===y))continue;
    s.x=x;s.y=y;s.alt=a;S.thrust=1;const o=A.options();states++;
    if(!o.length)fail.push([seed,x,y,a]);else if(o.every(q=>q.x===x&&q.y===y))altOnlyOnly++}}
  S.cells=save.cells;S.ents=save.ents;s.x=save.x;s.y=save.y;s.alt=save.alt;S.thrust=save.thrust;
  return{states,fail:fail.length,examples:fail.slice(0,8),altOnlyOnly}});
 // 2. All Range Mode on/off at the zone's first row (ZONE_Y), six-way rays
 out.allRange=await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship;const sv={x:s.x,y:s.y,alt:s.alt,th:S.thrust};
  const dirsOf=()=>{const o=A.options(),d=new Set();for(const q of o){if(q.cost===0)d.add('hold');if(q.path[0]){const[x,y]=q.path[0];if(x!==s.x||y!==s.y){const dy=A.hex.hy(x,y)-A.hex.hy(s.x,s.y);d.add(dy>0?'fwd':'back')}}}return[...d].sort().join(',')};
  const r={},Z=A.DBG.ZONE_Y;s.x=4;s.alt=1;S.thrust=2;
  for(const y of[Z-2,Z-1,Z,Z+1,Z+3]){s.y=y;r['row'+(y+1)]={arm:A.arm(y),moves:dirsOf()}}
  s.y=Z+1;s.x=4;const rays={};for(const d of['N','NE','NW','SE','SW','S']){const l=A.laser(d);rays[d]=l.k+'@'+l.x+','+l.y}
  r.rays=rays;s.y=Z-4;r.outsideAimForcedN=(()=>{A.setAim('SE');return A.laser().d})();
  s.x=sv.x;s.y=sv.y;s.alt=sv.alt;S.thrust=sv.th;return r});
 // 3. shields slide and wrap over the live spires; a Pylon kill removes a shield for good; a knocked-out spire is skipped
 out.shields=await page.evaluate(async()=>{const A=__astroRush,S=A.S,om=A.overmind,r={start:om.shields.slice()};
  om.down=[];om.shields=[0,2,4];await A.slideShields(om,1);r.right=om.shields.slice();await A.slideShields(om,1);r.right2=om.shields.slice();
  await A.slideShields(om,-1);await A.slideShields(om,-1);await A.slideShields(om,-1);r.left3=om.shields.slice();
  om.shields=[0,2,4];const g=S.ents.find(e=>e.type==='gen'&&e.alive);S.ship.x=8;A.kill(g,true);r.afterGen=om.shields.slice();
  for(let i=0;i<5;i++)await A.slideShields(om,1);r.after5slides=om.shields.slice();r.count=om.shields.length;
  om.down=[1];om.shields=[0,2];await A.slideShields(om,1);r.skipDeadRight=om.shields.slice();await A.slideShields(om,-1);await A.slideShields(om,-1);r.skipDeadLeft=om.shields.slice();
  om.down=[];return r});
 // 4. lanes: straight up a spire's column hits it, up an armour column is absorbed, a knocked-out spire absorbs and stops firing
 out.lanes=await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,om=A.overmind,r={};om.shields=[];om.down=[];s.y=A.DBG.SPIRE_Y-2;s.alt=1;
  s.x=4;r.E=A.laser('N').k;s.x=3;r.D=A.laser('N').k;s.x=3;r.DtoE=A.laser('NE').k+'@'+A.laser('NE').sec;s.alt=3;r.alt3=A.laser('N').k;s.alt=1;
  om.down=[2];s.x=4;r.deadE=A.laser('N').k;r.cfFromE=A.crossLines(A.closedSecs(om)).filter(l=>l.sec===2).length;r.cfAll=A.crossLines([]).length;om.down=[];return r});
 out.warnings=await page.evaluate(()=>{
  const A=__astroRush,S=A.S,ship={x:4,y:A.DBG.ZONE_Y+2,alt:1};
  const origins=down=>[...new Set(A.rules.planVolley(ship,{down,hp:5-down.length,shields:[0,4]},[],S.turn).map(l=>l.sec))].sort();
  return [origins([]),origins([3]),origins([1,3])]
 });
 assert.deepEqual(out.warnings,[[2],[0,1,2,4],[0,2,4]]);
 // 5. five spires, one hit each = VICTORY; a shield with no spire left to guard powers down
 out.victory=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,om=A.overmind;
  const log=[];
  for(const sec of[0,1,2,3,4]){while(A.busy||S.phase!=='move'&&S.phase!=='fire'){if(S.phase==='over')break;await new Promise(r=>setTimeout(r,50))}
   if(S.phase==='over')break;
   /* keep the target open with a shield on spire I; once only I is left, that shield must power down (the cap) */
   om.shields=sec===4?om.shields:[4];s.x=A.SPIRES[sec];s.y=A.DBG.SPIRE_Y-3;s.alt=1;s.hull=4;s.fuel=16;S.cf=[];S.ents.forEach(e=>{if(e.type==='missile')e.alive=false});
   A.setAim('N');A.clearRolls();A.forceRolls(6);const before=S.score;await A.doFire();
   log.push({sec,hp:om.hp,down:om.down.slice(),shields:om.shields.slice(),pts:S.score-before});
   if(S.phase==='move'){const o=A.options().find(q=>q.cost===0);A.clearRolls();await A.doMove(o)}}
  await new Promise(r=>setTimeout(r,6000));
  return{log,won:S.won,phase:S.phase,victoryShown:!document.getElementById('victory').hidden}});
 console.log(JSON.stringify(out,null,1));
 // Hold position: in the approach zone End turn (or Space) holds the hex in the move step; outside it the slot reads Somersault (v0.23.0)
 {const r2=await (async()=>{const {browser:b2,page:p2,errors:e2}=await open({q:'?debug&lite'});await start(p2,'solo');
  const r=await p2.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship;const btn=document.getElementById('hold');
   s.x=4;s.y=12;s.alt=1;S.plan=1;S.shot=false;A.refresh();const outside={text:btn.textContent,disabled:btn.disabled};
   s.x=4;s.y=A.DBG.ZONE_Y+1;s.alt=1;S.plan=1;A.refresh();const inside={text:btn.textContent,disabled:btn.disabled};
   const f0=s.fuel;document.body.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}));await new Promise(r=>setTimeout(r,1200));
   return{outside,inside,afterSpace:{x:s.x,y:s.y,alt:s.alt,phase:S.phase,fuelSpent:f0-s.fuel,button:btn.textContent}}});
  await b2.close();return{...r,errors:e2}})();
  console.log(JSON.stringify({hold:r2},null,1))}
 console.log('errors',errors);
 await browser.close()})();
