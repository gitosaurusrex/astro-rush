// Checks the top-down debug view (debug-view.js, ?debug only): it opens with the ` key, lists every piece in play,
// records a snapshot per turn, steps back through them, and Copy state's text holds the seed, the Skiff and the history.
// Then Export replay saves a file, and tools/replay.html opens it on its own and shows the same turns.
// Layout (v0.25.0): the board strip scrolls sideways on its own while the window and the panels under it stay put, the
// column letters stay in sight, every hex name is at least 9 px, the zone band reads its rows from the game, and the
// strip follows the Skiff when the view opens and when a replay step moves it off screen.
// Since v0.37.1 it also sets the arena and the approach zone directly (no flying there) and checks the pieces added since
// v0.28.0: the sealed wall, the Gatekeeper's gems, stomp lines and plasma flares, All Range Mode rows, the edge force fields,
// the spires' crossfire fan, salvage needs, the banked perk, and replay formats 1 to 5 (4, v0.51.0: the fights; 5, v0.54.0: the stomp).
//   node debugview.js [turns]      SHOT=<path prefix> also saves <prefix>-live.png and <prefix>-replay.png (1440x900 @2x)
const {open,start,ROOT}=require('./lib');
const path=require('path'),os=require('os');
const turns=+(process.argv[2]||6);
(async()=>{const SHOT=process.env.SHOT;const {browser,page,errors}=await open({viewport:{width:1440,height:900},dpr:SHOT?2:1});
 const fail=[],ok=(c,m)=>{if(!c)fail.push(m)};
 // where things are: the strip's scroll, the Skiff's chip against the strip's visible part (inside the letter gutters), the panels
 // wait for a smooth scroll to finish (slow in software rendering)
 const settle=pg=>pg.evaluate(async()=>{
  const strip=document.querySelector('#dv .dv-scroll');
  let last=-1,stable=0;
  for(let i=0;i<80&&stable<4;i++){
   await new Promise(r=>requestAnimationFrame(r));
   stable=strip.scrollLeft===last?stable+1:0;
   last=strip.scrollLeft
  }
 });
 const lay=pg=>pg.evaluate(()=>{const dv=document.getElementById('dv'),sc=dv.querySelector('.dv-scroll'),r=sc.getBoundingClientRect(),gw=dv.querySelector('.dv-gl').getBoundingClientRect().width;
  const sk=[...sc.querySelectorAll('svg text')].find(t=>/^SK@/.test(t.textContent)),k=sk&&sk.getBoundingClientRect();
  const names=[...sc.querySelectorAll('svg text')].filter(t=>/^[A-I]\d+$/.test(t.textContent));
  return{sl:sc.scrollLeft,sw:sc.scrollWidth,cw:sc.clientWidth,still:dv.scrollHeight<=dv.clientHeight+1&&dv.scrollWidth<=dv.clientWidth+1&&scrollX===0&&scrollY===0,
   skiff:!!k&&k.left>=r.left+gw-2&&k.right<=r.right-gw+2,lowTop:dv.querySelector('.dv-low').getBoundingClientRect().top,lowLeft:dv.querySelector('.dv-p1').getBoundingClientRect().left,
   letters:[...dv.querySelectorAll('.dv-gl text')].map(t=>t.textContent).join(''),names:names.length,minName:Math.min(...names.map(t=>+t.getAttribute('font-size'))),
   bands:[...sc.querySelectorAll('.dv-band')].map(t=>t.textContent),win:dv.querySelector('.dv-win').style.left}});
 await page.waitForFunction(()=>__astroRush.debugView);
 ok(await page.evaluate(()=>!!document.querySelector('#menuList .dv-mitem')&&!document.querySelector('.hbtns > .dv-hbtn')),'menu item, no header button');
 await start(page,'solo');
 // Debug view in the top bar's menu: opens the view and closes the menu
 await page.click('#menuBtn');await page.click('#menuList .dv-mitem');await page.waitForTimeout(300);
 ok(await page.evaluate(()=>!document.getElementById('dv').hidden&&document.getElementById('menuList').hidden),'menu item opens the view and closes the menu');
 await page.keyboard.press('Escape');await page.waitForTimeout(200);
 ok(await page.evaluate(()=>document.getElementById('dv').hidden),'Escape closes it');
 await page.evaluate(()=>{window.__fast=true;__astroRush.S.ship.fuel+=10});
 // fly forward for a few turns: the move that gets furthest up the board, then hold fire
 for(let i=0;i<turns;i++){
  await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy||__astroRush.S.phase==='over',null,{timeout:20000});
  if(await page.evaluate(()=>__astroRush.S.phase==='over'))break;
  await page.waitForTimeout(300);
  await page.evaluate(async()=>{const A=__astroRush,o=A.options().filter(o=>o.ev.length===0).sort((a,b)=>b.y-a.y||a.climb-b.climb)[0]||A.options()[0];A.setPlanTo(o.a);await A.doMove(o);
   if(A.S.phase==='fire'){if(A.canFire())await A.doFire();else await A.doHold()}});
 }
 await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy||__astroRush.S.phase==='over',null,{timeout:20000});
 await page.waitForTimeout(400);
 await page.keyboard.press('`');await page.waitForTimeout(400);
 const live=await page.evaluate(()=>{const A=__astroRush,dv=document.getElementById('dv');const S=A.S;
  return{shown:!dv.hidden,rows:dv.querySelectorAll('tbody tr, table tr').length,heads:dv.querySelectorAll('table').length,alive:S.ents.filter(e=>e.alive).length+(S.salv||[]).length,
   hexes:dv.querySelectorAll('svg.dv-board polygon').length,hist:A.debugHistory(),turn:S.turn,text:A.debugDump(),ship:'ABCDEFGHI'[S.ship.x]+(S.ship.y+1)}});
 ok(live.shown,'opens with `');
 ok(live.rows-live.heads===live.alive+1,`table rows ${live.rows-live.heads} = pieces ${live.alive} + Skiff`);
 ok(live.hexes>=9*await page.evaluate(()=>__astroRush.DBG.L),'every hex drawn');
 ok(live.hist.turns.length>=Math.min(turns,live.turn),`history ${live.hist.turns.join(',')}`);
 ok(live.text.includes('seed '+(await page.evaluate(()=>__astroRush.S.seed)))&&live.text.includes('SKIFF '+live.ship),'dump has the seed and the Skiff');
 ok(/\nT1 [A-I]\d+@\d/.test(live.text),'dump history starts at turn 1');
 ok(live.text.includes('OVERMIND FIGHT starts on E58')&&await page.evaluate(()=>document.querySelectorAll('#dv polygon.dv-start').length)===1,'the hex the Overmind fight starts on is ringed and named');
 if(SHOT)await page.screenshot({path:SHOT+'-live.png'});
 // the strip scrolls on its own; the window and the panels stay where they are
 const R=await page.evaluate(()=>{const D=__astroRush.DBG;return{L:D.L,W:D.W,WALL_Y:D.WALL_Y,ZONE_Y:D.ZONE_Y,OUTER_Y:D.OUTER_Y,INNER_Y:D.INNER_Y,ARENA_Y0:D.ARENA_Y0}});
 await settle(page);const l0=await lay(page);
 ok(l0.sw>l0.cw*1.3,`board is wider than the window and scrolls (${l0.sw} vs ${l0.cw})`);
 ok(l0.still,'the view itself does not scroll');
 ok(l0.skiff,'opens with the Skiff in sight');
 ok(l0.letters==='ABCDEFGHI','column letters pinned to the edge');
 ok(l0.names===R.W*R.WALL_Y-5,`every hex named (${l0.names}), the 5 spires and the armour aside`);
 ok(l0.minName>=9,`hex names at least 9 px (${l0.minName})`);
 ok(l0.bands.length===6&&l0.bands[1].includes(`${R.OUTER_Y+2}–${R.ARENA_Y0}`)&&l0.bands[2].includes(`ARENA · rows ${R.ARENA_Y0+1}–${R.INNER_Y+1}`)&&l0.bands[4].includes(`${R.ZONE_Y+1}`),'zone band reads its rows from the game: '+l0.bands.join(' | '));
 await page.evaluate(()=>{document.querySelector('#dv .dv-scroll').scrollLeft=0});await settle(page);
 const w0=(await lay(page)).win;
 await page.evaluate(()=>{document.querySelector('#dv .dv-scroll').scrollLeft=1e6});await settle(page);
 const l1=await lay(page);
 ok(l1.sl>0&&l1.sl===l1.sw-l1.cw,'strip scrolls to the far end');
 ok(l1.still&&l1.lowTop===l0.lowTop&&l1.lowLeft===l0.lowLeft&&l1.letters==='ABCDEFGHI','panels and letters stay put while the strip scrolls');
 ok(l1.win!==w0,'overview frame follows the scroll');
 // the mouse wheel scrolls the strip sideways
 const box=await page.locator('#dv .dv-scroll').boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,-400);await page.waitForTimeout(250);
 ok((await lay(page)).sl<l1.sl,'mouse wheel scrolls the strip');
 // ⌖ Skiff brings it back
 await page.click('#dv [data-dv=follow]');await page.waitForTimeout(300);await settle(page);
 ok((await lay(page)).skiff,'⌖ Skiff scrolls back to the Skiff');
 // a key the game would use does nothing while the view is open
 const before=await page.evaluate(()=>JSON.stringify(__astroRush.S));await page.keyboard.press('Space');await page.keyboard.press('f');await page.waitForTimeout(300);
 ok(before===await page.evaluate(()=>JSON.stringify(__astroRush.S)),'game keys ignored while open');
 await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');await page.waitForTimeout(300);
 const rep=await page.evaluate(()=>({cls:document.getElementById('dv').className,hist:__astroRush.debugHistory(),top:document.querySelector('#dv .dv-top').textContent.slice(0,80)}));
 ok(rep.cls==='dv-replay'&&rep.hist.view===rep.hist.turns.length-2,'steps back into replay');
 ok(/REPLAY: start of turn/.test(rep.top),'replay banner');
 if(SHOT)await page.screenshot({path:SHOT+'-replay.png'});
 // the strip follows the Skiff back to turn 1
 await page.evaluate(()=>{const r=document.querySelector('#dv input[type=range]');r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}))});await page.waitForTimeout(300);await settle(page);
 const l2=await lay(page);ok(l2.skiff&&l2.sl<=l0.sl,`replay of turn 1 scrolls to the Skiff (${l0.sl} → ${l2.sl})`);
 await page.evaluate(()=>{const r=document.querySelector('#dv input[type=range]');r.value=r.max-1;r.dispatchEvent(new Event('input',{bubbles:true}))});await page.waitForTimeout(300);await settle(page);
 // the view's hex geometry matches the game's
 ok(await page.evaluate(()=>{const g=__astroRush.hex,d=__astroRush.debugHex;const L=__astroRush.DBG.L;for(let ax=0;ax<9;ax++)for(let ay=0;ay<L;ay++){if(g.hy(ax,ay)!==d.hy(ax,ay))return false;for(let bx=0;bx<9;bx++)for(let by=0;by<L;by+=1)if(g.hexDist(ax,ay,bx,by)!==d.hexDist(ax,ay,bx,by))return false}return true}),'hex geometry matches the game');
 // Export replay downloads a file
 const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#dv [data-dv=export]')]);
 const file=path.join(os.tmpdir(),dl.suggestedFilename());await dl.saveAs(file);
 const rep2=JSON.parse(require('fs').readFileSync(file,'utf8'));
 ok(rep2.format==='astro-rush-replay'&&rep2.snaps.length>=live.hist.turns.length&&rep2.events.length>0,`replay file: ${rep2.snaps.length} snapshots, ${rep2.events.length} turns of events, ${Math.round(require('fs').statSync(file).size/1024)} KB`);
 await page.keyboard.press('Escape');await page.waitForTimeout(200);
 ok(await page.evaluate(()=>document.getElementById('dv').hidden),'Esc closes');
 // the standalone viewer opens it without the game
 const v=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:SHOT?2:1});const verr=[];v.on('pageerror',e=>verr.push(e.message));
 await v.goto('file://'+path.join(ROOT,'tools','replay.html'));await v.setInputFiles('#pick',file);
 await v.waitForFunction(()=>window.__dvViewer,null,{timeout:10000});await v.waitForTimeout(300);
 const vw=await v.evaluate(()=>({three:typeof THREE,game:typeof __astroRush,view:__dvViewer.view(),rows:document.querySelectorAll('#dv table tr').length,top:document.querySelector('#dv .dv-top').textContent.slice(0,90),text:__dvViewer.dump()}));
 ok(vw.three==='undefined'&&vw.game==='undefined','viewer runs without the game');
 ok(vw.view.turns.length===rep2.snaps.length&&vw.view.view===rep2.snaps.length-1,'viewer opens on the last turn');
 ok(/REPLAY FILE/.test(vw.top)&&vw.text.includes('seed '+rep2.seed),'viewer header and dump');
 const lv=await lay(v);ok(lv.skiff&&lv.still&&lv.sw>lv.cw,'viewer: strip scrolls, Skiff in sight');
 await v.keyboard.press('ArrowLeft');await v.waitForTimeout(200);
 ok(await v.evaluate(()=>__dvViewer.view().view)===rep2.snaps.length-2,'viewer steps back');
 if(SHOT){await v.evaluate(()=>__dvViewer.go(Math.max(0,__dvViewer.view().turns.length-3)));await v.waitForTimeout(200);await v.screenshot({path:SHOT+'-viewer.png'})}
 ok(!verr.length,'viewer errors: '+verr.join('; '));
 await v.close();
 // ---- the pieces added since v0.28.0 (v0.37.1): each state is set directly, nothing is flown there ----
 // the arena: the Gatekeeper awake with two crystals left, both lines warned, a plasma flare up, the Skiff on the middle crystal's line, the edge field up
 const arena=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,k=A.keeper;
  for(const q of S.ents)if(['missile','fighter'].includes(q.type))q.alive=false;
  S.pity=0; // Use the base salvage odds regardless of missed drops during the history check.
  k.alive=true;k.gems=['SW','S'];k.hp=2;k.x=4;S.posts=[{x:2,y:D.ARENA_Y0,t:2}];for(const c of S.cells[D.INNER_Y]){c.w=D.SEAL_W;c.seal=true}
  s.x=4;s.y=D.ARENA_Y0+2;s.alt=1;s.hull=4;s.fuel=20;S.phase='move';S.thrust=2;S.left=2;S.plan=1;S.shot=false;S.cf=[];S.lance=A.lanceLines(k.x).filter(l=>l.d!=='SE');S.bank={k:'deflector'};
  const om=A.overmind;om.shields=[1,3];om.down=[];om.hp=5;om.alive=true;A.syncRP();await A.raiseEdge(D.ARENA_Y0);A.refresh();A.debugView(true);await new Promise(r=>setTimeout(r,400));
  const dv=document.getElementById('dv'),tx=[...dv.querySelectorAll('.dv-board text')].map(t=>t.textContent);
  return{dump:A.debugDump(),top:dv.querySelector('.dv-top').textContent,seal:tx.filter(t=>/^SEAL W4$/.test(t)).length,labels:tx.filter(t=>/^ST /.test(t)),lit:tx.filter(t=>/^PF /.test(t)),posts:dv.querySelectorAll('.dv-board .dv-post').length,
   rail:[...dv.querySelectorAll('.dv-board polyline')].some(l=>l.getAttribute('stroke')==='#ffc94a'),edge:dv.querySelectorAll('.dv-board path[stroke="#bff6ff"]').length,
   gk:[...dv.querySelectorAll('.dv-p1 tr')].map(r=>r.textContent).find(t=>t.startsWith('GK')),hot:!!dv.querySelector('.dv-p1 tr td.dv-hot'),D:{A0:D.ARENA_Y0,IY:D.INNER_Y,ZY:D.ZONE_Y,W:D.W}}});
 const AD=arena.D;
 ok(arena.seal===AD.W,`sealed wall drawn as SEAL W4 on every column (${arena.seal})`);
 ok(!arena.rail&&arena.posts===1&&arena.lit.join()==='PF 2','a plasma flare with its turns left, and no rail');ok(arena.edge===1,'the arena\'s edge field is drawn');
 ok(arena.labels.join()==='ST SW always,ST S always','the lines of the crystals it has left are named: '+arena.labels.join());
 ok(/GATEKEEPER E\d+ · 2\/3 crystals \(SW S\) · awake/.test(arena.top)&&/ON WARNED LINE ST S \(hits always\)/.test(arena.top),'header: the Gatekeeper awake, the Skiff on a warned line');
 ok(/awake · crystals SW S · stomps SW S · SKIFF ON S · walks \d to/.test(arena.gk||'')&&arena.hot,'the Gatekeeper\'s row: crystals and lines, the Skiff on one, in red: '+arena.gk);
 ok(arena.dump.includes(`ALL RANGE MODE rows ${AD.A0+1}–${AD.IY-1}, ${AD.ZY+1}–`)&&arena.dump.includes(`EDGE FIELD behind row ${AD.A0+1}`),'dump: All Range Mode rows and the edge field');
 ok(arena.dump.includes(`SEALED WALL row ${AD.IY+1} A–I W4`)&&/STOMP LINE ST S from the Gatekeeper's middle crystal at E\d+ going S, always hits · SKIFF ON IT/.test(arena.dump)&&/PLASMA FLARES .*: C31 2 turns/.test(arena.dump),'dump: the sealed wall, the stomp lines and the plasma flares');
 ok(/banked deflector/.test(arena.dump)&&/· die rolls \w+/.test(arena.dump),'dump: the banked perk and the Die rolls setting');
 ok(/salvage 1[4-7]\+/.test(arena.dump),'dump: salvage d20 needs on guns');
 if(SHOT)await page.screenshot({path:SHOT+'-arena.png'});
 // after the fall: the wall is gone, the arena is plain hexes, no edge field there; the approach zone with four firing spires
 const zone=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;A.kill(A.keeper);for(const r of S.cells)for(const c of r)if(c.seal){c.w=0;c.seal=c.pit=false}
  const om=A.overmind;om.down=[0];om.hp=4;om.shields=[1,3];S.lance=[];S.posts=[];
  s.x=3;s.y=D.ZONE_Y+1;s.alt=1;S.cf=A.rules.planVolley(s,om,S.ents,S.turn);
  S.salv=[];A.dropAt(s.x+1,s.y+1,'perk','lock');A.syncRP();A.refresh();await new Promise(r=>setTimeout(r,400));
  const dv=document.getElementById('dv'),tx=[...dv.querySelectorAll('.dv-board text')].map(t=>t.textContent);
  const bar=dv.querySelector('.dv-board path[stroke="#bff6ff"]');
  return{dump:A.debugDump(),top:dv.querySelector('.dv-top').textContent,labels:tx.filter(t=>/^XF /.test(t)),seal:tx.filter(t=>/^SEAL/.test(t)).length,spires:tx.filter(t=>/^(DOWN|SHIELD|OPEN)$/.test(t)).join(),
   edge:bar&&bar.getAttribute('d').split('M').length-1,sv:[...dv.querySelectorAll('.dv-p1 tr')].map(r=>r.textContent).find(t=>t.startsWith('SV'))}});
 ok(zone.seal===0&&/GATEKEEPER down · wall open · arena powered down/.test(zone.top),'after the fall: wall gone, arena powered down');
 ok(zone.dump.includes(`ALL RANGE MODE rows ${AD.ZY+1}–`)&&!zone.dump.includes(`rows ${AD.A0+1}–`)&&zone.dump.includes(`EDGE FIELD behind row ${AD.ZY+1}`),'dump: only the approach zone is All Range Mode, its edge field up');
 ok(zone.edge===AD.W,'the approach zone\'s edge field runs across every column');
 ok(['C','E','G','I'].every(name=>zone.labels.some(l=>l.includes(name)&&l.endsWith('always'))&&zone.dump.includes('XF '+name+'-')),
   'all four sources including shielded spires appear on the map and in the dump');
 ok(zone.spires==='DOWN,SHIELD,OPEN,SHIELD,OPEN','spires read down, shielded and open: '+zone.spires);
 ok(!zone.dump.includes('OVERMIND FIGHT starts'),'dump: the starting hex goes once the fight is on');
 ok(/CROSSFIRE XF E-S from spire E going S, always hits/.test(zone.dump),'dump: the crossfire fan');
 ok(/perk lock · 2 moves left/.test(zone.sv||''),'salvage canister row: '+zone.sv);
 if(SHOT)await page.screenshot({path:SHOT+'-zone.png'});
 // Export the two-step rocket and also open both earlier replay formats.
 await page.evaluate(()=>{const A=__astroRush;const S=A.S;S.ents.push({type:'missile',id:S.nextId++,alive:true,x:5,y:A.DBG.SPIRE_Y,alt:1,hp:1,fresh:true})});
 const r4=await page.evaluate(()=>__astroRush.debugReplay()),f3=path.join(os.tmpdir(),'dv-format3.json');
 ok(r4.formatVersion===5&&r4.snaps.every(q=>q.S.df&&q.S.posts)&&r4.rules.KEEP_EDGE===3&&!r4.rules.NEED,'format 5: a mission carries the boss fights\' state');
 const r3=JSON.parse(JSON.stringify(r4));r3.formatVersion=3;r3.rules.NEED={crossfire:4,laser:5};for(const q of r3.snaps){delete q.S.df;delete q.S.posts}   // as files from before v0.51.0 were
 ok(r3.snaps.at(-1).S.ents.some(e=>e.fresh),'format 3 records the rocket speed');
 const r2=JSON.parse(JSON.stringify(r3));r2.formatVersion=2;delete r2.rules.FIGHT_START;for(const q of r2.snaps)for(const e of q.S.ents)delete e.fresh;
 ok(r2.formatVersion===2&&r2.rules.NEED&&r2.rules.NEED.laser===5&&r2.rules.KEEP_WAKE!=null&&r2.snaps.every(q=>q.sneed&&q.dice),'replay format 2: rules and per-turn salvage needs');
 const fs=require('fs'),f2=path.join(os.tmpdir(),'dv-format2.json'),f1=path.join(os.tmpdir(),'dv-format1.json');fs.writeFileSync(f2,JSON.stringify(r2));fs.writeFileSync(f3,JSON.stringify(r3));
 const r1=JSON.parse(JSON.stringify(r2));r1.formatVersion=1;for(const k of['KEEP_WAKE','OM_WAKE_Y','ROCKET_Y','SEAL_W','NEED','ZONE_FLOOR','SALV_TYPES'])delete r1.rules[k];for(const q of r1.snaps){delete q.sneed;delete q.dice}fs.writeFileSync(f1,JSON.stringify(r1));
 for(const[f,want]of[[f3,3],[f2,2],[f1,1]]){const pg=await browser.newPage({viewport:{width:1440,height:900}});const pe=[];pg.on('pageerror',e=>pe.push(e.message));
  await pg.goto('file://'+path.join(ROOT,'tools','replay.html'));await pg.setInputFiles('#pick',f);await pg.waitForFunction(()=>window.__dvViewer,null,{timeout:10000});await pg.waitForTimeout(300);
  const t=await pg.evaluate(()=>__dvViewer.dump());
  ok(['C','E','G','I'].every(name=>t.includes('XF '+name+'-')), 'replay names every firing spire');
  ok(!pe.length&&/CROSSFIRE XF E-S from spire E going S/.test(t)&&/ALL RANGE MODE rows/.test(t),`viewer opens a format ${want} file: ${pe.join('; ')}`);
  ok(t.includes('homing · '+(want===3?2:3)+' hexes next'),'rocket speed in format '+want);
  ok(want>=2?/hits the Skiff on 4\+/.test(t)&&/salvage 1[4-7]\+/.test(t):!/hits the Skiff on/.test(t),`format ${want}: to-hit rolls ${want>=2?'shown':'left out'}`);
  if(SHOT&&want===3)await pg.screenshot({path:SHOT+'-viewer-zone.png'});await pg.close()}
 // Formats 4 and 5: a boss fight without dice (v0.51.0). Live and in the viewer: its settings, the Pylon clock, the next Pylon's hex, certain hits.
 {const free=await page.evaluate(async()=>{const A=__astroRush,wait=async()=>{for(let i=0;i<1500&&(A.busy||A.S.phase!=='move');i++)await new Promise(r=>setTimeout(r,20))};
   document.getElementById('dv').hidden||A.debugView(false);A.S.phase='move';await A.startArenaLab(new URLSearchParams('overmind=free&fight=gatekeeper'));await wait();
   const keep=A.debugDump(),gk=A.debugReplay();A.S.df.kp={at:0,t:1,next:2};const gate=A.debugDump();await A.startArenaLab(new URLSearchParams('overmind=free&shields=2'));await wait();const up=A.debugDump();
   A.S.ents.find(e=>e.boss&&e.alive).alive=false;A.S.df.py={at:0,t:1,next:2};A.debugView(true);await new Promise(r=>setTimeout(r,300));
   return{keep,gk,gate,up,next:document.querySelectorAll('#dv polygon.dv-next').length,down:A.debugDump(),file:A.debugReplay()}});
  ok(/NO DICE · thrust 3/.test(free.keep)&&/SHIELDED \(breaks on a hit\)/.test(free.keep)&&/shields the Gatekeeper while it stands · kill: \+2 fuel, back 2 turns later/.test(free.keep)&&!/ST MARK/.test(free.keep)&&/walks \d to [A-I]35/.test(free.keep)&&/STOMP LINE ST S .*always hits/.test(free.keep),'dump: the Gatekeeper');ok(/next Pylon in 1 at H32/.test(free.gate),'dump: the Gatekeeper\'s next Pylon');
  ok(/holds 2 shields \(starts with 2, 0 sector Pylons down\), 1 rocket at once, Pylon shield in 3/.test(free.up)&&/B60 .*shield in 3 · kill: \+2 fuel, back 2 turns later/.test(free.up)&&/CROSSFIRE .*always hits/.test(free.up)&&!/hits the Skiff on/.test(free.up),'dump: the Overmind');
  ok(free.next===1&&/next Pylon in 1 at H60/.test(free.down),'the next Pylon is marked on its hex and named');
  ok(free.file.formatVersion===5&&free.file.snaps.at(-1).S.df.py.next===2,'the replay carries the fight');
  const f4=path.join(os.tmpdir(),'dv-format5.json');fs.writeFileSync(f4,JSON.stringify(free.file));const pg=await browser.newPage({viewport:{width:1440,height:900}}),pe=[];pg.on('pageerror',e=>pe.push(e.message));
  await pg.goto('file://'+path.join(ROOT,'tools','replay.html'));await pg.setInputFiles('#pick',f4);await pg.waitForFunction(()=>window.__dvViewer,null,{timeout:10000});
  const t=await pg.evaluate(()=>__dvViewer.dump()),marks=await pg.evaluate(()=>document.querySelectorAll('polygon.dv-next').length);
  ok(!pe.length&&/next Pylon in 1 at H60/.test(t)&&/always hits/.test(t)&&marks===1,'viewer opens a format 5 file: '+pe.join('; '));
  if(SHOT)await pg.screenshot({path:SHOT+'-viewer-free.png'});await pg.close()
  // A newly narrowed rail in format 5. Files before v0.54.2 show the original short walk.
  for(const updated of [true,false]){
   const file=structuredClone(free.gk),state=file.snaps.at(-1).S;
   if(!updated)delete file.rules.KEEP_RETURN;
   Object.assign(state.ents.find(e=>e.type==='keeper'),{x:0,gems:['SW'],step:1,hp:1});
   const viewer=await browser.newPage();await viewer.goto('file://'+path.join(ROOT,'tools','replay.html'));
   await viewer.setInputFiles('#pick',{name:'edge.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))});
   await viewer.waitForFunction(()=>window.__dvViewer,null,{timeout:10000});
   const dump=await viewer.evaluate(()=>__dvViewer.dump());
   ok(dump.includes(updated?'walks 3 to D35':'walks 1 to B35'),'edge walk follows the version recorded in the replay');
   await viewer.close()
  }
  /* a format 4 file, from before the stomp: laser beams, the relay's too, and the rail */
  const old=free.gk,q=old.snaps.at(-1).S,o4=path.join(os.tmpdir(),'dv-format4.json');old.formatVersion=4;delete old.rules.KEEP_EDGE;delete old.rules.KEEP_RETURN;for(const n of old.snaps){delete n.S.posts;for(const e of n.S.ents)delete e.gems}
  q.ents.find(e=>e.type==='keeper').hp=2;q.lance=[{d:'S',x:4,hexes:[[4,33],[4,32]]},{d:'S',x:6,relay:true,hexes:[[6,34],[6,33]]}];fs.writeFileSync(o4,JSON.stringify(old));
  const p4=await browser.newPage({viewport:{width:1440,height:900}}),e4=[];p4.on('pageerror',e=>e4.push(e.message));await p4.goto('file://'+path.join(ROOT,'tools','replay.html'));await p4.setInputFiles('#pick',o4);await p4.waitForFunction(()=>window.__dvViewer,null,{timeout:10000});
  const d4=await p4.evaluate(()=>({t:__dvViewer.dump(),rail:!!document.querySelector('.dv-board polyline[stroke="#ffc94a"]')}));
  ok(!e4.length&&/2\/3 HP/.test(d4.t)&&/LASER BEAM GL S from the Gatekeeper at/.test(d4.t)&&/LASER BEAM GR S from the Gatekeeper's relay/.test(d4.t)&&d4.rail,'viewer opens a format 4 file with the old beams: '+e4.join('; '));await p4.close()}
 console.log(JSON.stringify({passed:!fail.length,fail,turn:live.turn,history:live.hist.turns,replayTop:rep.top},null,1));
 console.log('errors',errors);await browser.close();process.exit(fail.length||errors.length?1:0)})();
