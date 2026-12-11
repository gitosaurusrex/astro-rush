// The Gatekeeper, its arena and the sealed wall (v0.28.0): node gatekeeper.js
// The inner wall is sealed (every hex SEAL_W tall) and the Gatekeeper waits on its rail in front of it at full HP. Inside
// the arena (ARENA_Y0..KEEP_Y) the Skiff flies six ways but never back below the arena's first row, and nothing reaches
// past the sealed wall. The Gatekeeper's turn: a warned lance fires (a hit costs a shield), its red hexes fade out
// instead of snapping off, the slide die moves it along the rail (never onto the Skiff's hex), and it aims the next lance.
// Three hits fade the gold rail off the deck, then play the kill cinematic (letterbox on, input locked, Space skips), the wall sinks and is gone, +3 fuel,
// and a banked perk canister drops; collected, the Perk row shows it, and P (or a tap) turns it on for 3 turns.
// Then again with Reduce motion on: the cinematic still runs, with cuts. SHOT=<prefix> saves frames.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open(process.env.SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:{});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 const idle=()=>page.waitForFunction(()=>!__astroRush.busy&&['move','fire'].includes(__astroRush.S.phase)&&!__astroRush.cine.on,null,{timeout:60000});
 out.start=await page.evaluate(()=>{const A=__astroRush,S=A.S,D=A.DBG,k=A.keeper;
  return{k:k&&{x:k.x,y:k.y,hp:k.hp,alive:k.alive},wall:S.cells[D.INNER_Y].map(c=>c.w+(c.seal?'s':'')),rail:A.cine.rail,D:{A0:D.ARENA_Y0,KY:D.KEEP_Y,IY:D.INNER_Y,SW:D.SEAL_W}}});
 const D=out.start.D;
 ok(out.start.k&&out.start.k.x===4&&out.start.k.y===D.KY&&out.start.k.hp===3&&out.start.k.alive,'Gatekeeper on its rail at full HP');
 ok(out.start.wall.every(w=>w===D.SW+'s'),'inner wall sealed on every column');
 ok(out.start.rail>20,'the gold rail is on the deck');
 // park the Skiff in the arena with nothing else around
 const park=(x,y,alt,thrust)=>page.evaluate(([x,y,alt,thrust])=>{const A=__astroRush,S=A.S,s=S.ship;
  for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type))q.alive=false;
  s.x=x;s.y=y;s.alt=alt;s.fuel=20;s.hull=4;S.shot=false;S.phase='move';S.thrust=thrust;S.plan=alt;S.cf=[];A.syncRP();A.refresh();return true},[x,y,alt,thrust]);
 await park(1,D.A0+1,1,3);
 out.mood=await page.evaluate(()=>__astroRush.audio.mood);ok(out.mood==='keeper','the Gatekeeper\'s music plays in the arena');
 out.moves=await page.evaluate(()=>__astroRush.options().map(o=>[o.x,o.y,o.a]));
 ok(out.moves.length>0,'moves offered in the arena');
 ok(out.moves.every(([,y])=>y>=D.A0),'no move below the arena floor');
 ok(out.moves.every(([,y])=>y<D.IY),'nothing reaches past the sealed wall');
 ok(out.moves.some(([,y])=>y===D.A0),'All Range Mode: can step back toward the floor row');
 out.arm=await page.evaluate(()=>document.querySelector('#guide')?.textContent.includes('All Range Mode')??null);
 // the Gatekeeper's turn: slide right (die 6), aim a lance
 out.slide=await page.evaluate(async()=>{const A=__astroRush,S=A.S;S.lance=[];A.clearRolls();A.forceRolls(6);await A.keeperPhase();
  return{x:A.keeper.x,lance:S.lance.map(l=>({d:l.d,n:l.hexes.length,ys:l.hexes.map(h=>h[1])}))}});
 ok(out.slide.x===5,'slide die 6 moves it right');
 ok(out.slide.lance.length===1&&out.slide.lance[0].ys.every(y=>y>=D.A0&&y<=D.KY),'one warned lance, inside the arena');
 if(process.env.SHOT){await page.waitForTimeout(400);await page.screenshot({path:process.env.SHOT+'-lance.png'})}
 // stand on the lance: it fires (6 hits), the slide holds (3), and the old hexes fade
 out.hit=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,[x,y]=S.lance[0].hexes[0];s.x=x;s.y=y;s.alt=1;A.syncRP();
  const h0=s.hull;A.clearRolls();A.forceRolls(6,3);let done=false;const fx=new Set(),p=A.keeperPhase().then(()=>done=true);while(!done){for(const f of A.fxInfo())fx.add(f.split(':')[0]);await new Promise(r=>setTimeout(r,40))}return{lost:h0-s.hull,x:A.keeper.x,fx:[...fx]}});
 ok(out.hit.lost===1,'lance hit costs a shield');ok(out.hit.x===5,'die 3 holds');
 ok(out.hit.fx.includes('fade'),'spent lance fades out');
 // the slide never lands on the Skiff
 out.block=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship;s.x=A.keeper.x+1;s.y=A.DBG.KEEP_Y;s.alt=1;A.syncRP();S.lance=[];A.clearRolls();A.forceRolls(6);await A.keeperPhase();return A.keeper.x});
 ok(out.block===5,'slide holds rather than land on the Skiff');
 // three hits: the cinematic
 await park(5,D.A0+1,1,3);
 const hit=async last=>{await page.evaluate(()=>{const A=__astroRush;A.S.shot=false;A.S.phase='move';A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh()});
  const lz=await page.evaluate(()=>{const l=__astroRush.laser();return l.k==='ent'?l.e.type:l.k});ok(lz==='keeper','ray lines up on the Gatekeeper');
  if(!last){await page.evaluate(()=>__astroRush.doFire());await idle();return}
  const p=page.evaluate(()=>__astroRush.doFire());
  await page.waitForFunction(()=>__astroRush.cine.on,null,{timeout:15000});
  out.cine=await page.evaluate(()=>({rail:__astroRush.cine.rail,bars:!document.getElementById('cine').hidden,body:document.body.classList.contains('cine'),mood:__astroRush.audio.mood,lance:__astroRush.S.lance.length}));
  out.lockedFL=await page.evaluate(()=>{document.getElementById('zF').click();return __astroRush.freeLook().on});ok(!out.lockedFL,'free look locked during the cinematic');
  if(process.env.SHOT){await page.waitForTimeout(1800);await page.screenshot({path:process.env.SHOT+'-cine.png'});await page.waitForTimeout(2600);await page.screenshot({path:process.env.SHOT+'-sink.png'})}
  else await page.waitForTimeout(1200);
  if(await page.evaluate(()=>__astroRush.cine.on))await page.keyboard.press('Space');out.skipped=Date.now();await p;out.skipMs=Date.now()-out.skipped};
 out.fuel0=await page.evaluate(()=>{__astroRush.S.ship.fuel=20;return 20});
 await hit(false);await hit(false);
 out.hp=await page.evaluate(()=>__astroRush.keeper.hp);ok(out.hp===1,'two hits leave 1 HP');
 await hit(true);await idle();
 ok(out.cine&&out.cine.bars&&out.cine.body,'letterbox bars during the cinematic');
 ok(out.cine&&out.cine.mood==='hush','music cut');ok(out.cine&&out.cine.rail===0,'rail gone before the cinematic');ok(out.cine&&out.cine.lance===0,'warned lance cleared (fading)');
 ok(out.skipMs<4000,'Space skips the rest');
 out.after=await page.evaluate(()=>{const A=__astroRush,S=A.S;return{alive:A.keeper.alive,wall:S.cells[A.DBG.INNER_Y].map(c=>c.w),fuel:S.ship.fuel,salv:(S.salv||[]).filter(q=>q.bank).map(q=>({x:q.x,y:q.y,k:q.perk})),cine:A.cine,score:S.score,phase:S.phase}});
 ok(!out.after.alive,'Gatekeeper destroyed');ok(out.after.wall.every(w=>w===0),'sealed wall gone');ok(out.after.cine.gate!==null,'wall group exists');
 ok(out.after.fuel===23,'+3 fuel from the wreck');ok(out.after.salv.length===1,'banked perk canister drops');
 out.moves2=await page.evaluate(()=>{const A=__astroRush,s=A.S.ship;s.x=3;s.y=A.DBG.KEEP_Y;s.alt=1;A.S.plan=1;A.syncRP();A.S.phase='move';A.S.thrust=3;A.refresh();return A.options().filter(o=>o.y>=A.DBG.INNER_Y).length});
 ok(out.moves2>0,'the way on is open');
 // collect it: banked, shown in the Perk row, P turns it on
 out.bank=await page.evaluate(()=>{const A=__astroRush,S=A.S,c=S.salv.find(q=>q.bank),s=S.ship;s.x=c.x;s.y=c.y-1;s.alt=0;S.plan=0;S.thrust=3;S.phase='move';A.syncRP();A.refresh();return{k:c.perk,x:c.x,y:c.y}});
 await page.evaluate(([x,y])=>__astroRush.doMove(__astroRush.options().find(o=>o.x===x&&o.y===y&&o.a===0)),[out.bank.x,out.bank.y]);await idle();
 out.row=await page.evaluate(()=>{const A=__astroRush,S=A.S,b=document.getElementById('perkBank');return{bank:S.bank&&S.bank.k,perk:S.perk&&S.perk.k,row:!document.getElementById('perkRow').hidden,btn:!b.hidden,on:!b.disabled,name:b.getAttribute('aria-label')||''}});
 ok(out.row.bank===out.bank.k&&!out.row.perk,'collected perk is banked, not running');
 ok(out.row.row&&out.row.btn&&/banked/.test(out.row.name),'Perk row shows the banked perk');
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-bank.png'});
 await page.evaluate(()=>{const A=__astroRush;A.S.phase='move';A.refresh()});
 await page.keyboard.press('p');
 out.used=await page.evaluate(()=>{const S=__astroRush.S;return{bank:S.bank,perk:S.perk&&S.perk.k,left:S.perk&&S.perk.left,btn:!document.getElementById('perkBank').hidden}});
 ok(!out.used.bank&&out.used.perk===out.bank.k&&out.used.left===3&&!out.used.btn,'P turns the banked perk on for 3 turns');
 // Reduce motion: a fresh mission, the cinematic still plays (cuts), and ends cleanly
 await page.evaluate(()=>{__astroRush.setOpt('motion',true);__astroRush.newGame(1)});await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:15000});
 await park(4,D.A0+1,1,3);
 out.rm=await page.evaluate(async()=>{const A=__astroRush,S=A.S,k=A.keeper;k.hp=1;S.lance=[];S.shot=false;S.phase='move';A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh();
  const t0=performance.now();await A.doFire();return{ms:performance.now()-t0,alive:k.alive,wall:S.cells[A.DBG.INNER_Y].every(c=>!c.w),reduce:A.reduceMotion()}});
 ok(out.rm.reduce&&!out.rm.alive&&out.rm.wall,'reduce motion: still destroyed and the wall clears');
 await page.evaluate(()=>__astroRush.setOpt('motion',false));
 out.errors=errors;ok(!errors.length,'no console errors');
 console.log(JSON.stringify({...out,fails},null,1));await browser.close();process.exit(fails.length?1:0)})();
