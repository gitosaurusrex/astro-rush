// The checkpoint (v0.44.0): once the Gatekeeper falls, a later game over offers Continue, which flies on from the back of
// its old arena. Jumps straight to each state (no gameplay): the Skiff parked in the arena and one forced hit on a
// Gatekeeper with one crystal left (Reduce motion, so the kill cinematic cuts), then a Skiff downed in Sector B by setting its shields
// to 0. Checks:
//  - before the kill, the DEFEAT banner and the debrief are as before (Retry Level 1 / Debrief; no Continue)
//  - the kill sets the checkpoint; the banner then leads with Continue (focused first), lists what it starts with, and
//    has Retry Level, New game and Debrief beneath; the debrief leads with Continue from the arena
//  - Continue: the Skiff at E31 ALT 2, the level's starting shields (or more), the kill's fuel never under 15, the kill's
//    score, a turret destroyed after the kill is back, the Gatekeeper stays down, the wall open, the arena powered down,
//    the Gatekeeper's perk in the bank, turns keep counting, the debrief counts the continue
//  - New game starts a fresh Level 1 with no checkpoint; Retry Level goes back to the launch pad with none
//  - two pilots get no checkpoint (their banner keeps its single Continue, the hand-over)
//  - on a phone the banner's buttons fit the screen, the three small ones in one row
//  - the debug view's header names the checkpoint, and its recorded turns keep only the flag, not the copy
// SHOT=<prefix> saves the banner on desktop and phone.
const {open,start}=require('./lib');
(async()=>{const SHOT=process.env.SHOT;let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
 const {browser,page,errors}=await open({viewport:{width:1280,height:800},hideDebug:true});await start(page,'solo');
 const idle=()=>page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:20000});
 const D=await page.evaluate(()=>{const D=__astroRush.DBG;__astroRush.setOpt('motion',true);return{A0:D.ARENA_Y0,IY:D.INNER_Y}});
 // park the Skiff in the arena with nothing else around it, then one forced hit on a Gatekeeper with one crystal left
 const killKeeper=(fuel,hull)=>page.evaluate(async([fuel,hull])=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;
  for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type)&&q.y<D.INNER_Y)q.alive=false;
  s.x=4;s.y=D.ARENA_Y0+1;s.alt=1;s.fuel=fuel;s.hull=hull;S.shot=false;S.phase='move';S.thrust=3;S.plan=1;S.cf=[];S.lance=[];A.syncRP();
  const k=A.keeper;Object.assign(k,{gems:['S'],hp:1});A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh();await A.doFire();
  return{cp:A.cpOn(),fuel:s.fuel,score:S.score,log:S.log.some(l=>/^Checkpoint/.test(l.m))}},[fuel,hull]);
 // down in Sector B: fly on, knock out a Sector B turret, then lose the last shield
 const downInB=()=>page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;s.x=4;s.y=D.INNER_Y+6;s.alt=1;A.syncRP();
  const t=S.ents.find(e=>e.type==='turret'&&e.y>D.INNER_Y&&e.alive);t.alive=false;S.score+=999;s.hull=0;A.refresh();
  endVoyage(false,'Your Skiff was blasted out of the sky.');return t.id});
 const banner=async()=>{await page.waitForFunction(()=>!document.querySelector('#defeat').hidden,null,{timeout:15000});
  await page.evaluate(()=>defeatAct(null));await page.waitForTimeout(400);
  return page.evaluate(()=>{const g=document.querySelector('#dftGo'),bs=[...g.querySelectorAll('button')];
   return{labels:bs.map(b=>[...b.childNodes].map(n=>n.textContent.trim()).filter(Boolean).join(' ')),focus:document.activeElement===bs[0],kit:(g.querySelector('.cpkit')||{}).innerText||''}})};
 const debriefBtns=()=>page.evaluate(()=>[...document.querySelectorAll('#modal .btns.endb button')].map(b=>b.textContent));

 // 1. before the kill: as before
 await page.evaluate(()=>{const A=__astroRush,S=A.S,D=A.DBG;S.ship.y=D.ARENA_Y0-4;S.ship.hull=0;A.syncRP();endVoyage(false,'Your Skiff was blasted out of the sky.')});
 let b=await banner();ok(JSON.stringify(b.labels)==='["Retry Level 1","Debrief"]','before the Gatekeeper falls: Retry Level 1 and Debrief only ('+b.labels.join(' / ')+')');
 await page.keyboard.press('Escape');await page.waitForTimeout(600);
 ok(!(await debriefBtns()).some(t=>/Continue/.test(t)),'before the Gatekeeper falls: no Continue in the debrief');
 await page.evaluate(()=>{document.querySelector('#ovl').hidden=true;__astroRush.newGame(1)});await idle();

 // 2. the kill sets the checkpoint (fuel 9 + 3 = 12, so a continue starts on the 15 floor; 2 shields, so back to 4)
 const k1=await killKeeper(9,2);ok(k1.cp&&k1.log,'the Gatekeeper\'s fall sets the checkpoint and logs it');await idle();
 const tid=await downInB();b=await banner();
 ok(b.labels[0]==="Continue from the Gatekeeper's arena"&&b.focus,'after the kill: Continue leads and has the focus ('+b.labels[0]+')');
 ok(JSON.stringify(b.labels.slice(1))==='["Retry Level 1","New game","Debrief"]','Retry Level 1, New game and Debrief beneath it');
 ok(/4 shields · 15 fuel · banked perk · score 800/.test(b.kit),'it lists what Continue starts with ('+b.kit+')');
 if(SHOT){await page.screenshot({path:SHOT+'desktop.png'});console.log('saved',SHOT+'desktop.png')}
 await page.keyboard.press('Escape');await page.waitForTimeout(600);
 const db=await debriefBtns();ok(db[0]==='Continue from the arena'&&db.includes('New fortress'),'the debrief leads with Continue from the arena ('+db.join(' / ')+')');
 const turn0=await page.evaluate(()=>__astroRush.S.turn);
 await page.click('#modal [data-cont]');await idle();
 const c=await page.evaluate(t=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;return{x:s.x,y:s.y,alt:s.alt,hull:s.hull,fuel:s.fuel,score:S.score,turn:S.turn,conts:S.start.conts,
  turret:S.ents.find(e=>e.id===t).alive,keeper:A.keeper.alive,wall:S.cells[D.INNER_Y].every(q=>!q.w),arm:A.arm(s.y),bank:S.bank&&S.bank.k,salv:S.salv.filter(v=>v.bank).length,cp:A.cpOn(),
  banner:document.querySelector('#defeat').hidden,modal:document.querySelector('#ovl').hidden}},tid);
 ok(c.x===4&&c.y===D.A0&&c.alt===2,'Continue: the Skiff at the back of the old arena, E'+(D.A0+1)+' ALT 2 (got '+'ABCDEFGHI'[c.x]+(c.y+1)+' ALT '+c.alt+')');
 ok(c.hull===4&&c.fuel===15,'the level\'s starting shields (4, not the 2 at the kill) and fuel on the 15 floor (got '+c.hull+' / '+c.fuel+')');
 ok(c.score===k1.score,'the score goes back to the kill\'s ('+c.score+')');
 ok(c.turret&&!c.keeper&&c.wall&&!c.arm,'the turret destroyed after the kill is back; the Gatekeeper stays down, the wall open, the arena powered down');
 ok(!!c.bank&&c.salv===0,'the Gatekeeper\'s perk is in the bank ('+c.bank+')');
 ok(c.turn===turn0+1&&c.conts===1&&c.cp,'turns keep counting, the continue is counted and the checkpoint stays');
 ok(c.banner&&c.modal,'the banner and the debrief are closed');
 // the debug view: the header names the checkpoint; a recorded turn keeps the flag, not the copy
 const dv=await page.evaluate(()=>{const A=__astroRush,r=A.debugReplay(),last=r.snaps[r.snaps.length-1];return{dump:A.debugDump(),cp:last&&last.S.cp,size:JSON.stringify(r).length}});
 ok(/CHECKPOINT set/.test(dv.dump)&&/continues so far: 1/.test(dv.dump),'the debug view\'s header names the checkpoint and the continues');
 ok(dv.cp===true,'a recorded turn keeps only the checkpoint flag ('+typeof dv.cp+')');
 // down again: the debrief counts the continue; then New game from the banner
 await downInB();b=await banner();ok(b.labels[0]==="Continue from the Gatekeeper's arena",'a second game over offers Continue again');
 await page.keyboard.press('Escape');await page.waitForTimeout(600);
 ok(await page.evaluate(()=>[...document.querySelectorAll('#modal .dt span')].some(s=>s.textContent==='Continues')),'the debrief counts the continues');
 await page.evaluate(()=>{document.querySelector('#ovl').hidden=true});
 // the fuel the kill leaves is kept when it is over the floor (25 + 3 = 28)
 await page.evaluate(()=>{__astroRush.newGame(1)});await idle();
 await killKeeper(25,4);await idle();await downInB();b=await banner();
 ok(/4 shields · 28 fuel/.test(b.kit),'the kill\'s fuel is kept when it is more than 15 ('+b.kit+')');
 const seed=await page.evaluate(()=>__astroRush.S.seed);
 await page.click('#dftGo [data-dnew]');await idle();
 const ng=await page.evaluate(()=>{const S=__astroRush.S;return{seed:S.seed,level:S.level,score:S.score,y:S.ship.y,cp:__astroRush.cpOn()}});
 ok(ng.seed!==seed&&ng.level===1&&ng.score===0&&ng.y===0&&!ng.cp,'New game: a fresh Level 1 fortress, no checkpoint');
 // Retry Level: the launch pad, no checkpoint
 await killKeeper(20,4);await idle();await downInB();await banner();const seed2=await page.evaluate(()=>__astroRush.S.seed);
 await page.click('#dftGo [data-dretry]');await idle();
 const rt=await page.evaluate(()=>{const S=__astroRush.S;return{seed:S.seed,y:S.ship.y,cp:__astroRush.cpOn()}});
 ok(rt.seed===seed2&&rt.y===0&&!rt.cp,'Retry Level 1: the same fortress from the launch pad, no checkpoint');
 // two pilots: no checkpoint
 await page.evaluate(()=>__astroRush.newGame(2));await idle();
 const duo=await killKeeper(20,4);await idle();await downInB();b=await banner();
 ok(!duo.cp&&JSON.stringify(b.labels)==='["Continue"]','two pilots: no checkpoint, the banner keeps its hand-over Continue');
 ok(!errors.length,'no page errors'+(errors.length?': '+errors.join(' / '):''));
 await browser.close();
 // a phone: everything fits, the three small buttons in one row
 {const {browser,page,errors}=await open({viewport:{width:390,height:844},touch:true,dpr:SHOT?2:1,hideDebug:true});await start(page,'solo');
  await page.evaluate(()=>__astroRush.setOpt('motion',true));
  await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type)&&q.y<D.INNER_Y)q.alive=false;
   s.x=4;s.y=D.ARENA_Y0+1;s.alt=1;s.fuel=20;s.hull=3;S.shot=false;S.phase='move';S.thrust=3;S.plan=1;S.cf=[];S.lance=[];A.syncRP();Object.assign(A.keeper,{gems:['S'],hp:1});A.setAim('N');A.clearRolls();A.forceRolls(6);A.refresh();await A.doFire()});
  await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:20000});
  await page.evaluate(()=>{const A=__astroRush,S=A.S,D=A.DBG;S.ship.y=D.INNER_Y+6;S.ship.hull=0;A.syncRP();endVoyage(false,'Your Skiff was blasted out of the sky.')});
  await page.waitForFunction(()=>!document.querySelector('#defeat').hidden,null,{timeout:15000});await page.evaluate(()=>defeatAct(null));await page.waitForTimeout(400);
  const r=await page.evaluate(()=>{const bs=[...document.querySelectorAll('#dftGo button')].map(b=>b.getBoundingClientRect());
   return{fit:bs.every(q=>q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight),row:bs.slice(1).every(q=>Math.abs(q.top-bs[1].top)<1),wrap:[...document.querySelectorAll('#dftGo .cprow button')].every(b=>b.scrollWidth<=b.clientWidth+1)}});
  ok(r.fit&&r.row&&r.wrap,'phone: the buttons fit the screen, the three small ones in one row, no label cut ('+JSON.stringify(r)+')');
  if(SHOT){await page.screenshot({path:SHOT+'phone.png'});console.log('saved',SHOT+'phone.png')}
  ok(!errors.length,'phone: no page errors'+(errors.length?': '+errors.join(' / '):''));await browser.close()}
 process.exit(bad?1:0)})();
