// Checks the top-down debug view (debug-view.js, ?debug only): it opens with the ` key, lists every piece in play,
// records a snapshot per turn, steps back through them, and Copy state's text holds the seed, the Skiff and the history.
//   node debugview.js [turns]      SHOT=<path prefix> also saves <prefix>-live.png and <prefix>-replay.png (1440x900 @2x)
const {open,start}=require('./lib');
const turns=+(process.argv[2]||6);
(async()=>{const SHOT=process.env.SHOT;const {browser,page,errors}=await open({viewport:{width:1440,height:900},dpr:SHOT?2:1});
 const fail=[],ok=(c,m)=>{if(!c)fail.push(m)};
 await page.waitForFunction(()=>__astroRush.debugView);
 ok(await page.evaluate(()=>!!document.querySelector('.dv-hbtn')),'header button');
 await start(page,'solo');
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
 ok(live.hexes>=9*36,'every hex drawn');
 ok(live.hist.turns.length>=Math.min(turns,live.turn),`history ${live.hist.turns.join(',')}`);
 ok(live.text.includes('seed '+(await page.evaluate(()=>__astroRush.S.seed)))&&live.text.includes('SKIFF '+live.ship),'dump has the seed and the Skiff');
 ok(/\nT1 [A-I]\d+@\d/.test(live.text),'dump history starts at turn 1');
 if(SHOT)await page.screenshot({path:SHOT+'-live.png'});
 // a key the game would use does nothing while the view is open
 const before=await page.evaluate(()=>JSON.stringify(__astroRush.S));await page.keyboard.press('Space');await page.keyboard.press('f');await page.waitForTimeout(300);
 ok(before===await page.evaluate(()=>JSON.stringify(__astroRush.S)),'game keys ignored while open');
 await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowLeft');await page.waitForTimeout(300);
 const rep=await page.evaluate(()=>({cls:document.getElementById('dv').className,hist:__astroRush.debugHistory(),top:document.querySelector('#dv .dv-top').textContent.slice(0,80)}));
 ok(rep.cls==='dv-replay'&&rep.hist.view===rep.hist.turns.length-2,'steps back into replay');
 ok(/REPLAY: start of turn/.test(rep.top),'replay banner');
 if(SHOT)await page.screenshot({path:SHOT+'-replay.png'});
 await page.keyboard.press('Escape');await page.waitForTimeout(200);
 ok(await page.evaluate(()=>document.getElementById('dv').hidden),'Esc closes');
 console.log(JSON.stringify({passed:!fail.length,fail,turn:live.turn,history:live.hist.turns,replayTop:rep.top},null,1));
 console.log('errors',errors);await browser.close();process.exit(fail.length?1:0)})();
