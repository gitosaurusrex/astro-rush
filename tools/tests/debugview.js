// Checks the top-down debug view (debug-view.js, ?debug only): it opens with the ` key, lists every piece in play,
// records a snapshot per turn, steps back through them, and Copy state's text holds the seed, the Skiff and the history.
// Then Export replay saves a file, and tools/replay.html opens it on its own and shows the same turns.
// Layout (v0.25.0): the board strip scrolls sideways on its own while the window and the panels under it stay put, the
// column letters stay in sight, every hex name is at least 9 px, the zone band reads its rows from the game, and the
// strip follows the Skiff when the view opens and when a replay step moves it off screen.
//   node debugview.js [turns]      SHOT=<path prefix> also saves <prefix>-live.png and <prefix>-replay.png (1440x900 @2x)
const {open,start,ROOT}=require('./lib');
const path=require('path'),os=require('os');
const turns=+(process.argv[2]||6);
(async()=>{const SHOT=process.env.SHOT;const {browser,page,errors}=await open({viewport:{width:1440,height:900},dpr:SHOT?2:1});
 const fail=[],ok=(c,m)=>{if(!c)fail.push(m)};
 // where things are: the strip's scroll, the Skiff's chip against the strip's visible part (inside the letter gutters), the panels
 // wait for a smooth scroll to finish (slow in software rendering)
 const settle=async pg=>{let a=-1,same=0;for(let i=0;i<40&&same<3;i++){const b=await pg.evaluate(()=>document.querySelector('#dv .dv-scroll').scrollLeft);same=b===a?same+1:0;a=b;await pg.waitForTimeout(250)}};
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
 if(SHOT)await page.screenshot({path:SHOT+'-live.png'});
 // the strip scrolls on its own; the window and the panels stay where they are
 const R=await page.evaluate(()=>{const D=__astroRush.DBG;return{L:D.L,W:D.W,WALL_Y:D.WALL_Y,ZONE_Y:D.ZONE_Y,OUTER_Y:D.OUTER_Y,INNER_Y:D.INNER_Y,ARENA_Y0:D.ARENA_Y0}});
 const l0=await lay(page);
 ok(l0.sw>l0.cw*1.3,`board is wider than the window and scrolls (${l0.sw} vs ${l0.cw})`);
 ok(l0.still,'the view itself does not scroll');
 ok(l0.skiff,'opens with the Skiff in sight');
 ok(l0.letters==='ABCDEFGHI','column letters pinned to the edge');
 ok(l0.names===R.W*R.WALL_Y-5,`every hex named (${l0.names}), the 5 spires and the armour aside`);
 ok(l0.minName>=9,`hex names at least 9 px (${l0.minName})`);
 ok(l0.bands.length===6&&l0.bands[1].includes(`${R.OUTER_Y+2}–${R.ARENA_Y0}`)&&l0.bands[2].includes(`ARENA · rows ${R.ARENA_Y0+1}–${R.INNER_Y+1}`)&&l0.bands[4].includes(`${R.ZONE_Y+1}`),'zone band reads its rows from the game: '+l0.bands.join(' | '));
 await page.evaluate(()=>{document.querySelector('#dv .dv-scroll').scrollLeft=0});await page.waitForTimeout(150);
 const w0=(await lay(page)).win;
 await page.evaluate(()=>{document.querySelector('#dv .dv-scroll').scrollLeft=1e6});await page.waitForTimeout(150);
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
 console.log(JSON.stringify({passed:!fail.length,fail,turn:live.turn,history:live.hist.turns,replayTop:rep.top},null,1));
 console.log('errors',errors);await browser.close();process.exit(fail.length?1:0)})();
