// All Range Mode's edges (v0.33.1): node armedge.js
// Inside the Gatekeeper's arena or the approach zone, the ray only reaches hexes inside that zone: a fuel pod a few rows
// behind the arena's first row, in the Skiff's column, can't be lined up, fired at or offered in the ACTION menu. On the
// arena's first row the aim ring has no arrows pointing back out of it (S, SW, SE on an even column), nor off the board
// at the board's side, and Q / E skip the missing arrows. Flying into the arena raises the edge field behind you, and the
// Gatekeeper's straight lance ends on it in a ripple. Since v0.35.1 the approach zone gets the same field: no way back out,
// and the Overmind's crossfire beams out of its back edge ripple on it. SHOT=<prefix> saves the ring at the edge.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open(process.env.SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:{});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 const park=(x,y,alt)=>page.evaluate(([x,y,alt])=>{const A=__astroRush,S=A.S,s=S.ship;
  for(const q of S.ents)if(['missile','fighter','turret','flak','fuel','repair','radar','gen'].includes(q.type)&&q.y<A.DBG.ZONE_Y)q.alive=false;
  s.x=x;s.y=y;s.alt=alt;s.fuel=20;s.hull=4;S.shot=false;S.phase='move';S.thrust=3;S.plan=alt;S.cf=[];S.aim='N';A.syncRP();A.refresh();return true},[x,y,alt]).then(()=>page.waitForTimeout(250));
 const D=await page.evaluate(()=>{const D=__astroRush.DBG;return{A0:D.ARENA_Y0,KY:D.KEEP_Y,Z:D.ZONE_Y}});
 // a fuel pod 2 rows behind the arena's first row, straight behind a Skiff on the arena's first row, at ALT 0
 await park(4,D.A0,0);
 out.pod=await page.evaluate(D=>{const A=__astroRush,S=A.S;let f=S.ents.find(e=>e.type==='fuel');f.alive=true;f.x=4;f.y=D.A0-2;A.refresh();
  const lz=A.laser('S'),acts=A.choicesFor({id:f.id}).map(a=>a.k);return{k:lz.k,r:lz.r,acts}},D);
 ok(!out.pod.acts.includes('fire'),'no Fire at in the pod\'s ACTION menu');
 ok(out.pod.k==='none','the ray fired back (S) from the arena stops at its edge and finds nothing');
 out.aimS=await page.evaluate(()=>{const A=__astroRush;A.setAim('S');return A.S.aim});
 ok(out.aimS==='N','S is not a line you can aim along on the arena\'s first row');
 out.ring=await page.evaluate(()=>[...document.querySelectorAll('#aring .ra')].map(g=>g.dataset.d));
 ok(out.ring.join()==='N,NE,NW','even column on the arena\'s first row: only N, NE and NW arrows ('+out.ring+')');
 // the aim arrows are drawn on the deck, on the Skiff's hex edges (v0.33.1): the aim N lit, the lines out of the zone flat
 out.floor=await page.evaluate(()=>__astroRush.aimFloor);
 ok(out.floor&&out.floor.quiet&&out.floor.dirs.N==='aim'&&['S','SW','SE'].every(d=>out.floor.dirs[d]==='off')&&['NE','NW'].every(d=>['line','target'].includes(out.floor.dirs[d])),'floor arrows: N aimed, NE/NW live, S/SW/SE flat edges ('+JSON.stringify(out.floor)+')');
 await page.evaluate(()=>{const A=__astroRush;A.S.phase='fire';A.refresh()});await page.waitForTimeout(400);
 out.floorFire=await page.evaluate(()=>{const A=__astroRush;return{f:A.aimFloor,svg:document.querySelectorAll('#aring .ra path, #aring polygon').length,hit:document.querySelectorAll('#aring .ra:not(.quiet) circle').length}});
 ok(out.floorFire.f&&!out.floorFire.f.quiet&&out.floorFire.svg===0&&out.floorFire.hit===3,'attack step: floor arrows, no SVG arrowheads or corner polygon, 3 tap targets ('+JSON.stringify(out.floorFire)+')');
 await page.evaluate(()=>{const A=__astroRush;A.S.phase='move';A.refresh()});
 if(process.env.SHOT){await page.waitForTimeout(400);await page.screenshot({path:process.env.SHOT+'-arena-edge.png'})}
 // odd columns sit half a row higher: SW and SE stay inside the arena, only S leaves it
 await park(3,D.A0,0);
 out.ringOdd=await page.evaluate(()=>[...document.querySelectorAll('#aring .ra')].map(g=>g.dataset.d));
 ok(out.ringOdd.join()==='N,NE,SE,SW,NW','odd column on the first row: no S arrow ('+out.ringOdd+')');
 // the board's side: column A has no SW or NW line
 await park(0,D.A0+1,0);
 out.ringA=await page.evaluate(()=>[...document.querySelectorAll('#aring .ra')].map(g=>g.dataset.d));
 ok(!out.ringA.includes('SW')&&!out.ringA.includes('NW'),'column A: no arrows off the board ('+out.ringA+')');
 // Q and E skip the missing arrows
 await park(4,D.A0,0);
 out.qe=[];for(const k of['e','e','e','q']){await page.keyboard.press(k);out.qe.push(await page.evaluate(()=>__astroRush.S.aim))}
 ok(out.qe.join()==='NE,NW,N,NW','E turns N > NE > NW > N and Q back to NW ('+out.qe+')');
 // the approach zone: no shot back into Sector B
 await park(4,D.Z,0);
 out.zone=await page.evaluate(D=>{const A=__astroRush,S=A.S;const f=S.ents.find(e=>e.type==='fuel');f.alive=true;f.x=4;f.y=D.Z-2;A.refresh();return{k:A.laser('S').k,ring:[...document.querySelectorAll('#aring .ra')].map(g=>g.dataset.d)}},D);
 ok(out.zone.k==='none','the ray fired back from the approach zone\'s first row stops at its edge');
 ok(!out.zone.ring.includes('S'),'no S arrow on the approach zone\'s first row');
 // deeper in the arena the ray still reaches back to the arena's first row
 await park(4,D.A0+2,0);
 out.deep=await page.evaluate(()=>__astroRush.laser('S').r);
 ok(out.deep===2,'two rows in, the ray back reaches the 2 arena hexes behind ('+out.deep+')');
 // v0.33.1: flying into the arena raises the edge field behind you; a lance that runs out of the arena ends on it
 await park(4,D.A0-2,1);
 out.edge0=await page.evaluate(()=>__astroRush.edge);ok(!out.edge0.on,'no edge field outside the arena');
 await page.evaluate(D=>{const A=__astroRush;A.S.thrust=A.S.left=2;A.doMove(A.options().find(o=>o.x===4&&o.y===D.A0&&o.a===1))},D);
 await page.waitForFunction(()=>__astroRush.edge.k===1,null,{timeout:15000}).catch(()=>{});
 out.edge1=await page.evaluate(()=>__astroRush.edge);ok(out.edge1.on&&out.edge1.k===1&&out.edge1.y0===D.A0,'the edge field rises along the arena\'s first row');
 await page.waitForFunction(()=>!__astroRush.busy,null,{timeout:15000});
 out.rip=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship;s.x=1;s.y=A.DBG.ARENA_Y0+2;A.syncRP();S.lance=A.pickLance(A.keeper.x,s.x,s.y);
  const S0=S.lance.find(l=>l.d==='S');A.clearRolls();A.forceRolls(1,1,1,3);let done=false,rips=0;const p=A.keeperPhase().then(()=>done=true);
  while(!done){rips=Math.max(rips,A.edge.fx);await new Promise(r=>setTimeout(r,30))}return{rips,sEnd:S0&&S0.hexes[S0.hexes.length-1]}});
 ok(out.rip.rips>0,'the straight lance strikes the edge field ('+JSON.stringify(out.rip)+')');
 // v0.35.1 (the user's call, reversing v0.33.1's): the approach zone gets the same field as you fly in, no way back out
 // through it, and the Overmind's crossfire laser beams that run out of its back end on it in a ripple
 await park(4,D.Z-1,1);
 await page.evaluate(D=>{const A=__astroRush;A.S.thrust=A.S.left=2;A.doMove(A.options().find(o=>o.x===4&&o.y===D.Z+1&&o.a===1))},D);
 await page.waitForFunction(Z=>__astroRush.edge.y0===Z&&__astroRush.edge.k===1,D.Z,{timeout:15000}).catch(()=>{});
 out.edgeZ=await page.evaluate(()=>__astroRush.edge);ok(out.edgeZ.on&&out.edgeZ.k===1&&out.edgeZ.y0===D.Z,'the edge field rises along the approach zone\'s first row ('+JSON.stringify(out.edgeZ)+')');
 await page.waitForFunction(()=>!__astroRush.busy,null,{timeout:15000});
 await park(4,D.Z,1);
 out.zoneBack=await page.evaluate(D=>{const A=__astroRush;A.S.thrust=A.S.left=6;return A.options().filter(o=>o.y<D.Z).length},D);
 ok(out.zoneBack===0,'from the zone\'s first row no move leads back out ('+out.zoneBack+')');
 out.zoneRip=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind;A.TUNE.liveRockets=0;
  for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type))q.alive=false;om.shields=[1,3];om.down=[];
  const fan=A.crossLines(A.closedSecs(om)).filter(l=>l.sec===2),spot=[[0,D.ZONE_Y+3],[8,D.ZONE_Y+3],[1,D.ZONE_Y+3],[7,D.ZONE_Y+3]].find(([x,y])=>!fan.some(l=>l.hexes.some(([hx,hy_])=>hx===x&&hy_===y)));
  s.x=spot[0];s.y=spot[1];s.alt=1;S.shot=true;S.phase='fire';A.syncRP();S.cf=fan;A.refresh();A.clearRolls();A.forceRolls(3);
  let rips=0;A.doHold();const t0=Date.now();while(Date.now()-t0<20000){rips=Math.max(rips,A.edge.fx);if(A.S.phase==='move'&&!A.busy&&Date.now()-t0>1500)break;await new Promise(r=>setTimeout(r,30))}
  return{rips,spot,hull:s.hull}});
 ok(out.zoneRip.rips>0&&out.zoneRip.hull===4,'the Overmind\'s straight beam out of the zone strikes the edge field ('+JSON.stringify(out.zoneRip)+')');
 console.log(JSON.stringify({out,fails},null,0));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fails.length||errors.length?1:0)})();
