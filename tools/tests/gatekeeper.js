// The Gatekeeper, its arena and the sealed wall (v0.28.0): node gatekeeper.js
// The inner wall and the dark trench in front of it (v0.50.0) are sealed (every hex SEAL_W tall) and the Gatekeeper waits on its row in front of it at full HP. Inside
// the arena (ARENA_Y0..KEEP_Y) the Skiff flies six ways but never back below the arena's first row, and nothing reaches
// past the sealed wall. The Gatekeeper's turn (v0.54.0): it stomps the lines it warned of, one for each crystal it has left (a hit
// costs a shield), their red hexes fade out instead of snapping off and plasma flares burn there, it walks its roll along its
// row (v0.49.0: 1 hex a pip, turning back at the ends, over the Skiff rather than onto it), and it warns of its next lines.
// Each crystal is destroyed from its own line. The third plays the kill cinematic (letterbox on, input locked, Space skips), the wall sinks and is gone, +3 fuel,
// and a banked perk canister drops; collected, the Perk row shows it, and P (or a tap) turns it on with its full uses (v0.37.0: 3 shots, rolls or volleys; a Deflector until it absorbs a hit).
// Since v0.31.0 the arena then powers down before control returns: its tinted rows flicker out row by row, from
// its row back, and the arena is plain hexes (forward moves only, no Hold position, the ray straight ahead).
// All Range Mode uses the normal movement highlights.
// Then again with Reduce motion on: the cinematic still runs, with cuts, and the rows just switch off. SHOT=<prefix> saves frames.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open(process.env.SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:{});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 const idle=()=>page.waitForFunction(()=>!__astroRush.busy&&['move','fire'].includes(__astroRush.S.phase)&&!__astroRush.cine.on,null,{timeout:60000});
 out.start=await page.evaluate(()=>{const A=__astroRush,S=A.S,D=A.DBG,k=A.keeper;
  return{k:k&&{x:k.x,y:k.y,hp:k.hp,alive:k.alive},wall:S.cells[D.INNER_Y].map(c=>c.w+(c.seal?'s':'')),pit:A.cine.pit,arena:A.cine.arena,D:{A0:D.ARENA_Y0,KY:D.KEEP_Y,IY:D.INNER_Y,SW:D.SEAL_W}}});
 const D=out.start.D;
 ok(out.start.k&&out.start.k.x===4&&out.start.k.y===D.KY&&out.start.k.hp===3&&out.start.k.alive,'Gatekeeper on its row with three crystals');
 /* v0.50.0: the walker's three legs. The wall closes in on three sides on every other column, so check them all: no leg may
    be inside the wall where it stands, nor halfway through a step either way */
 out.legs=await page.evaluate(()=>{const A=__astroRush,x0=A.keeper.x,bad=[];let n=0;
  for(let x=0;x<A.DBG.W;x++)for(let f=-1;f<=1;f+=.125){if(x+Math.sign(f)<0||x+Math.sign(f)>=A.DBG.W)continue;const d=A.keeperPose(x,f);n=d.length;if(d.some(v=>v>0))bad.push([x,f,...d].join())}
  A.keeperPose(x0);return{n,bad}});
 ok(out.legs.n===3&&!out.legs.bad.length,'three legs, clear of the sealed wall on every column and all through a step ('+out.legs.bad.join(' ')+')');
 ok(await page.evaluate(()=>{const A=__astroRush,D=A.DBG;return A.S.cells[D.PIT_Y].every(c=>c.pit&&c.seal&&c.w===D.SEAL_W)&&D.PIT_Y===D.KEEP_Y+1&&D.PIT_Y===D.INNER_Y-1}),'the trench behind its track is sealed too');
 ok(out.start.wall.every(w=>w===D.SW+'s'),'inner wall sealed on every column');
 ok(out.start.pit>0,'the trench is on the deck');
 ok(out.start.arena===D.KY-D.A0+1,'every arena row has the temporary tint');
 // park the Skiff in the arena with nothing else around
 const park=(x,y,alt,thrust)=>page.evaluate(([x,y,alt,thrust])=>{const A=__astroRush,S=A.S,s=S.ship;
  for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type))q.alive=false;
  s.x=x;s.y=y;s.alt=alt;s.fuel=20;s.hull=4;S.shot=false;S.phase='move';S.thrust=thrust;S.plan=alt;S.cf=[];A.syncRP();A.refresh();return true},[x,y,alt,thrust]);
 await park(1,D.A0+1,1,3);
 out.mood=await page.evaluate(()=>__astroRush.audio.mood);ok(out.mood==='keeper','the Gatekeeper\'s music plays in the arena');
 out.moves=await page.evaluate(()=>__astroRush.options().map(o=>[o.x,o.y,o.a]));
 ok(out.moves.length>0,'moves offered in the arena');
 ok(out.moves.every(([,y])=>y>=D.A0),'no move below the arena floor');
 ok(out.moves.every(([,y])=>y<=D.KY),'nothing flies behind the Gatekeeper or past the sealed wall');
 ok(out.moves.some(([,y])=>y===D.A0),'All Range Mode: can step back toward the floor row');
 // The same movement fills appear on either side of the arena boundary.
 const highlights=()=>page.evaluate(async()=>{
  const A=__astroRush;A.refresh();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const o=A.options().filter(o=>o.a===A.S.plan);
  return {...A.ovInfo(),opts:o.length,inArena:o.filter(o=>o.y>=A.DBG.ARENA_Y0).length}
 });
 out.ov=await highlights();
 ok(out.ov.fill>0&&out.ov.fill>=out.ov.opts-1,'normal clear hexes inside the arena');
 await park(4,D.A0-2,1,4);
 out.ovOut=await highlights();
 ok(out.ovOut.inArena>0&&out.ovOut.fill>=out.ovOut.opts-1,'normal movement highlights across the arena boundary');
 await park(1,D.A0+1,1,3);
 out.arm=await page.evaluate(()=>document.querySelector('#guide')?.textContent.includes('All Range Mode')??null);
 // the walk's rule, over every column, heading, roll and Skiff column on the rail row
 out.walk=await page.evaluate(()=>{const D=__astroRush.DBG,bad=[];for(let x=0;x<D.W;x++)for(const d of[-1,1])for(let v=1;v<=6;v++)for(let q=-1;q<D.W;q++){if(q===x)continue;
  const w=D.keeperWalk(x,d,v,q<0?null:{x:q,y:D.KEEP_Y}),p=[x,...w.path];
  if(w.x!==p[p.length-1]||w.x===q||p.some(c=>c<0||c>=D.W)||p.some((c,i)=>i&&Math.abs(c-p[i-1])!==1)||(q<0?w.path.length!==v:![v,v+1].includes(w.path.length)))bad.push([x,d,v,q])}
  return{bad:bad.slice(0,5),turn:D.keeperWalk(7,1,4,null)}});
 ok(!out.walk.bad.length,'the walk is 1 hex a pip, on its row, never ending on the Skiff');ok(out.walk.turn.x===5,'it turns back at the end of its row');
 // A hit can narrow the rail before a short stride. Include a Skiff on the first legal stop.
 out.wounded=await page.evaluate(()=>{const D=__astroRush.DBG,bad=[];
  for(const gem of ['SW','SE'])for(let x=0;x<D.W;x++)for(const d of [-1,1])for(let n=1;n<=6;n++)for(let q=-1;q<D.W;q++){
   if(x===q)continue;
   const w=D.keeperWalk(x,d,n,{x:q,y:D.KEEP_Y},[gem]),p=[x,...w.path];
   if(w.x===q||(gem==='SW'?w.x<3:w.x>D.W-4)||p.some((c,i)=>c<0||c>=D.W||i&&Math.abs(c-p[i-1])!==1))bad.push([gem,x,d,n,q])}
  return bad.slice(0,5)});
 ok(!out.wounded.length,'a wounded Gatekeeper finishes inside the new limits and clear of the Skiff');
 // the Gatekeeper's turn: walk 1 hex the way the preview says, warn of its lines
 out.slide=await page.evaluate(async()=>{const A=__astroRush,S=A.S;S.lance=[];A.clearRolls();await A.keeperPhase();S.lance=[];S.ship.hull=4;A.keeper.x=4;A.keeper.step=1;const q=S.ship,said=A.bossAnswer({x:q.x,y:q.y,a:q.alt}).x;await A.keeperPhase();
  return{x:A.keeper.x,said,lance:S.lance.map(l=>({d:l.d,n:l.hexes.length,ys:l.hexes.map(h=>h[1])}))}});
 ok(out.slide.x===out.slide.said&&[3,5].includes(out.slide.x),'a step of 1 walks it 1 hex, the way the preview said');
 ok(out.slide.lance.map(l=>l.d).sort().join()==='S,SE,SW'&&out.slide.lance.every(l=>l.ys.every(y=>y>=D.A0&&y<=D.KY)),'three warned lines (down-left, straight down, down-right), inside the arena');
 ok((out.slide.lance.find(l=>l.d==='S')||{n:0}).n===D.KY-D.A0,'the middle crystal\'s line runs down its column to the arena floor');
 // v0.33.0: every hex you can hit it from is on a line
 out.fanCover=await page.evaluate(()=>{const A=__astroRush,S=A.S,k=A.keeper,D=A.DBG,on=new Set(S.lance.flatMap(l=>l.hexes.map(h=>h+'')));let lined=0,off=0;
  for(const d of['S','SW','SE'])for(const[x,y]of A.hex.hexLine(k.x,D.KEEP_Y,d,4))if(y>=D.ARENA_Y0){lined++;if(!on.has(x+','+y))off++}return{lined,off}});
 ok(out.fanCover.lined>0&&out.fanCover.off===0,'no hex in ray range of the Gatekeeper is left off its lines');
 if(process.env.SHOT){await page.waitForTimeout(400);await page.screenshot({path:process.env.SHOT+'-lance.png'})}
 // stand on a line: it hits for certain, the Gatekeeper walks 6 hexes (from F, left to A and back to B, or right to I and back to F), and the old hexes fade
 const size=page.viewportSize();await page.setViewportSize({width:500,height:400});   // small, so software rendering draws enough frames to see the charge grow
 out.hit=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,[x,y]=S.lance[0].hexes[0];s.x=x;s.y=y;s.alt=1;A.syncRP();
  const h0=s.hull;A.keeper.x=5;A.keeper.step=6;let done=false;const ch=[],feet=[],fx=new Set(),p=A.keeperPhase().then(()=>done=true);while(!done){for(const f of A.fxInfo())fx.add(f.split(':')[0]);{const c=A.charge(),st=A.stomp();ch.push([Math.min(c.S,c.SW,c.SE),st.on?st.a:0,S.posts.length,st.i]);const f=A.keeperParts();f.feet.forEach((on,i)=>feet.push([on,f.lift[i],st.on?'stomp':'walk']))}await new Promise(r=>setTimeout(r,25))}
  for(const f of A.fxInfo())fx.add(f.split(':')[0]);const up=ch.findIndex(c=>c[2]),rise=ch.slice(0,up);return{lost:h0-s.hull,x:A.keeper.x,fx:[...fx],feet:{bad:feet.filter(([on,y])=>on?y>.02:y<=.005).slice(0,4),up:['stomp','walk'].map(w=>feet.some(q=>!q[0]&&q[2]===w)),end:A.keeperParts().feet},charge:{grows:rise.every((c,i)=>!i||c[0]>=rise[i-1][0])&&rise.some(c=>c[0]>.05&&c[0]<.95&&c[1]>0),land:rise.at(-1)[0],end:ch.at(-1)[0],leg:rise.at(-1)[3],rise:rise.map(c=>c[0].toFixed(2)+'@'+c[1].toFixed(2)).filter((v,i,a)=>v!==a[i-1])}}});   // the fade can outlast the phase when die rolls are Off
 await page.setViewportSize(size);
 ok(out.hit.lost===1,'the stomp costs a shield');ok([1,5].includes(out.hit.x),'6 hexes take it to its row\'s end and back: '+out.hit.x);
 ok(!out.hit.feet.bad.length&&out.hit.feet.up.every(Boolean)&&out.hit.feet.end.every(Boolean),'the red ring under a foot shows only while that foot is on the deck, in the stomp and the walk: '+JSON.stringify(out.hit.feet));
 ok(out.hit.fx.includes('fade'),'spent lines fade out');
 ok(out.hit.charge.grows&&out.hit.charge.land>.9&&out.hit.charge.end===0,'its crystals charge as the foreleg lifts, peak as the foot lands, then let go: '+JSON.stringify(out.hit.charge));ok(out.hit.charge.leg<2,'it stomps with a foreleg');
 // it never lands on the Skiff: it goes one hex further, over it
 out.block=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship;A.keeper.x=0;s.x=1;s.y=A.DBG.KEEP_Y;s.alt=1;A.syncRP();S.lance=[];A.keeper.step=1;await A.keeperPhase();const x=A.keeper.x;Object.assign(A.keeper,{x:5,sh:0});return x});
 ok(out.block===2,'it steps over the Skiff rather than land on it');
 // three crystals destroyed: the cinematic
 await park(5,D.A0+1,1,3);
 const hit=async(gem,dir,last)=>{await page.evaluate(([gem,dir])=>{const A=__astroRush,[x,y]=A.lanceLines(A.keeper.x).find(l=>l.d===gem).hexes[2];Object.assign(A.S.ship,{x,y});A.syncRP();A.S.shot=false;A.S.phase='move';A.setAim(dir);A.clearRolls();A.forceRolls(6);A.refresh()},[gem,dir]);
  const lz=await page.evaluate(()=>{const l=__astroRush.laser();return l.k==='ent'?l.e.type:l.k});ok(lz==='keeper','ray lines up on the Gatekeeper');
  if(!last){await page.evaluate(()=>__astroRush.doFire());await idle();return}
  const p=page.evaluate(()=>__astroRush.doFire());
  await page.waitForFunction(()=>__astroRush.cine.on,null,{timeout:15000});
  out.cine=await page.evaluate(()=>({posts:__astroRush.S.posts.length,feet:__astroRush.keeperParts().feet,bars:!document.getElementById('cine').hidden,body:document.body.classList.contains('cine'),mood:__astroRush.audio.mood,lance:__astroRush.S.lance.length}));
  out.lockedFL=await page.evaluate(()=>{document.getElementById('zF').click();return __astroRush.freeLook().on});ok(!out.lockedFL,'free look locked during the cinematic');
  if(process.env.SHOT){await page.waitForTimeout(1800);await page.screenshot({path:process.env.SHOT+'-cine.png'});await page.waitForTimeout(2600);await page.screenshot({path:process.env.SHOT+'-sink.png'})}
  else await page.waitForTimeout(1200);
  if(await page.evaluate(()=>__astroRush.cine.on))await page.keyboard.press('Space');out.skipped=Date.now();await p;out.skipMs=Date.now()-out.skipped};
 out.fuel0=await page.evaluate(()=>{__astroRush.S.ship.fuel=20;return 20});
 out.edgeUp=await page.evaluate(async D=>{await __astroRush.raiseEdge(D.A0);return __astroRush.edge},D);ok(out.edgeUp.on&&out.edgeUp.k===1,'the arena\'s edge field is up');
 await page.evaluate(()=>{__astroRush.S.posts=[{x:0,y:__astroRush.DBG.ARENA_Y0,t:2}]});await hit('SW','NE');out.parts=await page.evaluate(()=>__astroRush.keeperParts());await hit('SE','NW');
 out.hp=await page.evaluate(()=>__astroRush.keeper.hp);ok(out.hp===1,'two crystals destroyed, one to go');
 ok(out.parts.gems.join()==='S,SE'&&out.parts.legs.length===3&&out.parts.legs.every(Boolean),'a hit takes only that line\'s crystal, and all three legs stay whole: '+JSON.stringify(out.parts));
 await hit('S','N',true);await idle();
 ok(out.cine&&out.cine.bars&&out.cine.body,'letterbox bars during the cinematic');
 ok(out.cine&&out.cine.mood==='hush','music cut');ok(out.cine&&out.cine.posts===0,'plasma flares down before the cinematic');ok(out.cine&&!out.cine.feet.some(Boolean),'no rings under its feet in the cinematic');ok(out.cine&&out.cine.lance===0,'warned lance cleared (fading)');
 ok(out.skipMs<4000,'Space skips the rest');
 out.after=await page.evaluate(()=>{const A=__astroRush,S=A.S;return{alive:A.keeper.alive,wall:S.cells[A.DBG.INNER_Y].map(c=>c.w),fuel:S.ship.fuel,salv:(S.salv||[]).filter(q=>q.bank).map(q=>({x:q.x,y:q.y,k:q.perk})),cine:A.cine,score:S.score,phase:S.phase}});
 out.edgeAfter=await page.evaluate(()=>__astroRush.edge);ok(!out.edgeAfter.on,'the edge field sinks with the arena');
 ok(!out.after.alive,'Gatekeeper destroyed');ok(out.after.wall.every(w=>w===0),'sealed wall gone');ok(out.after.cine.gate!==null,'wall group exists');
 ok(out.after.fuel===23,'+3 fuel from the wreck');ok(out.after.salv.length===1,'banked perk canister drops');
 out.moves2=await page.evaluate(()=>{const A=__astroRush,s=A.S.ship;s.x=3;s.y=A.DBG.KEEP_Y;s.alt=1;A.S.plan=1;A.syncRP();A.S.phase='move';A.S.thrust=3;A.refresh();return A.options().filter(o=>o.y>=A.DBG.INNER_Y).length});
 ok(out.moves2>0,'the way on is open');
 ok(out.after.cine.arena===0,'the arena\'s All Range Mode marks are gone');
 // the arena is plain hexes now: forward moves only, the ray straight ahead, no aim ring
 out.plain=await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship;s.x=3;s.y=A.DBG.ARENA_Y0+2;s.alt=1;S.plan=1;A.syncRP();S.phase='move';S.thrust=3;S.aim='NE';A.refresh();
  const o=A.options();return{n:o.length,back:o.filter(q=>q.y<s.y).length,hold:o.filter(q=>q.cost===0).length,guide:(document.querySelector('#guide')||{}).textContent||''}});
 ok(out.plain.n>0&&out.plain.back===0&&out.plain.hold===0,'after the fall the arena is plain hexes: no backing up, no Hold position');
 ok(!/All Range Mode/.test(out.plain.guide),'the guide no longer says All Range Mode in the arena');
 // collect it: banked, shown in the Perk row, P turns it on
 out.bank=await page.evaluate(()=>{const A=__astroRush,S=A.S,c=S.salv.find(q=>q.bank),s=S.ship;s.x=c.x;s.y=c.y-1;s.alt=0;S.plan=0;S.thrust=3;S.phase='move';A.syncRP();A.refresh();return{k:c.perk,x:c.x,y:c.y}});
 await page.evaluate(([x,y])=>__astroRush.doMove(__astroRush.options().find(o=>o.x===x&&o.y===y&&o.a===0)),[out.bank.x,out.bank.y]);await idle();
 out.row=await page.evaluate(()=>{const A=__astroRush,S=A.S,b=document.getElementById('perkBank');return{bank:S.bank&&S.bank.k,perk:S.perk&&S.perk.k,row:!document.getElementById('perkRow').hidden,btn:!b.hidden,on:!b.disabled,name:b.getAttribute('aria-label')||''}});
 ok(out.row.bank===out.bank.k&&!out.row.perk,'collected perk is banked, not running');
 ok(out.row.row&&out.row.btn&&/banked/.test(out.row.name),'Perk row shows the banked perk');
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-bank.png'});
 await page.evaluate(()=>{const A=__astroRush;A.S.phase='move';A.refresh()});
 await page.keyboard.press('p');
 out.used=await page.evaluate(()=>{const S=__astroRush.S;return{bank:S.bank,perk:S.perk&&S.perk.k,left:S.perk&&S.perk.left,full:S.perk&&__astroRush.SALVAGE.perkUses[S.perk.k],btn:!document.getElementById('perkBank').hidden}});
 ok(!out.used.bank&&out.used.perk===out.bank.k&&out.used.left===out.used.full&&out.used.full>=1&&!out.used.btn,'P turns the banked perk on with its full uses');
 // Reduce motion: a fresh mission, the cinematic still plays (cuts), and ends cleanly
 await page.evaluate(()=>{__astroRush.setOpt('motion',true);__astroRush.newGame(1)});await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:15000});
 await park(4,D.A0+1,1,3);
 out.rm=await page.evaluate(async()=>{const A=__astroRush,S=A.S,k=A.keeper;Object.assign(k,{gems:['S'],hp:1});S.lance=[];S.shot=false;S.phase='move';A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh();
  const t0=performance.now();await A.doFire();return{ms:performance.now()-t0,alive:k.alive,wall:S.cells[A.DBG.INNER_Y].every(c=>!c.w),reduce:A.reduceMotion()}});
 ok(out.rm.reduce&&!out.rm.alive&&out.rm.wall,'reduce motion: still destroyed and the wall clears');
 out.rmArena=await page.evaluate(()=>__astroRush.cine.arena);ok(out.rmArena===0,'reduce motion: the arena marks just switch off');
 // the dissolve itself, unskipped: each row strobes and goes out, the Gatekeeper's row first
 await page.evaluate(()=>{__astroRush.setOpt('motion',false);__astroRush.newGame(1)});await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:15000});
 await park(4,D.A0+1,1,3);
 out.dis=await page.evaluate(async()=>{const A=__astroRush,S=A.S,k=A.keeper;Object.assign(k,{gems:['S'],hp:1});S.lance=[];S.shot=false;S.phase='move';A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh();
  const trace=[];let done=false;const p=A.doFire().then(()=>done=true);
  const camAt=[];while(!done){const c=A.cine;if(c.on&&c.arenaOp.length){trace.push(c.arenaOp);if(c.arenaOp.some(v=>v<1))camAt.push(c.cam)}await new Promise(r=>requestAnimationFrame(r))}
  const n=trace.length?trace[0].length:0,outAt=i=>{const j=trace.findIndex(t=>t[i]===0);return j<0?trace.length:j};
  return{n,frames:trace.length,firstOut:outAt(n-1),lastOut:outAt(0),flicker:trace.some(t=>t.some(v=>v>0&&v<1)),gameCam:camAt.length>0&&camAt.every(c=>!c),fov:A.cine.fov,after:A.cine.arena,on:A.cine.on}});
 ok(out.dis.n===D.KY-D.A0+1&&out.dis.flicker,'the arena rows strobe before they go out (headless frames are too slow to catch every flicker)');
 ok(out.dis.firstOut>=0&&out.dis.firstOut<out.dis.lastOut,'row by row, from its row back toward the near edge');
 ok(out.dis.after===0&&!out.dis.on,'the marks are gone before control returns');
 ok(out.dis.gameCam,'the dissolve plays in the normal game view, after the scene camera hands back');ok(out.dis.fov===35,'the perspective lens is reset for free look');
 await page.evaluate(()=>__astroRush.setOpt('motion',false));
 // v0.42.2: like the crossfire, a ground piece in a stomp line's path stops it just before the piece (no piece stands in
 // the arena in a real level, so one is placed for the check), and the line runs on once the piece is gone
 out.lanceStop=await page.evaluate(()=>{const A=__astroRush,S=A.S,D=A.DBG,k=A.keeper;if(!k)return null;const kx=k.x,full=A.lanceLines(kx).find(l=>l.d==='S');
  const [px,py]=full.hexes[2],t={type:'turret',x:px,y:py,id:9999,hp:1,alive:true,zone:'K'};S.ents.push(t);
  const cut=A.lanceLines(kx,S.ents).find(l=>l.d==='S'),r={full:full.hexes.length,cut:cut.hexes.length,stop:cut.stop&&cut.stop.type,onPiece:cut.hexes.some(([x,y])=>x===px&&y===py)};
  S.lance=[cut];A.kill(t,false);r.after=S.lance[0].hexes.length;S.ents.splice(S.ents.indexOf(t),1);S.lance=[];A.refresh();return r});
 ok(out.lanceStop&&out.lanceStop.cut===2&&out.lanceStop.stop==='turret'&&!out.lanceStop.onPiece&&out.lanceStop.after===out.lanceStop.full,'a ground piece stops the Gatekeeper\'s line just before it, and the line runs on once it is gone ('+JSON.stringify(out.lanceStop)+')');
 out.errors=errors;ok(!errors.length,'no console errors');
 console.log(JSON.stringify({...out,fails},null,1));await browser.close();process.exit(fails.length?1:0)})();
