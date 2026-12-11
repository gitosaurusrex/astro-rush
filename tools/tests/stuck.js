// Regression check for "my Skiff got stuck" (v0.19.1): pinned at ALT 0 against a wall (the outer wall since v0.28.0: the inner wall now stands behind the Gatekeeper's arena) with a low roll, the
// only way on is to climb in place, and that move's lit hex sits under the Skiff. Clicking the Skiff, the Climb button
// and Space must all make the climb (clicking the Skiff asks first: Climb to ALT 2 or Scan), and the move card must say how to clear the wall. node stuck.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();
 await page.evaluate(()=>{window.__fast=true});
 await start(page,'solo');
 // put the Skiff at ALT 0 in column E, two hexes short of the outer wall, with nothing else near it, and give it a roll of 2
 const setup=async()=>{await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship;
   const IW=A.DBG.OUTER_Y;for(let x=0;x<9;x++){const c=S.cells[IW][x];c.w=2;c.f=1<<3}S.cells[IW][0]={w:0,f:1|1<<3};S.cells[IW][1]={w:0,f:1|1<<3};
   for(const e of S.ents)if(e.type!=='overmind'&&Math.abs(e.y-(IW-2))<=4)e.alive=false;
   s.x=4;s.y=IW-3;s.alt=0;s.fuel=16;s.hull=4;S.phase='move';S.thrust=1;S.plan=0;S.shot=false;
   await A.doMove(A.options().find(o=>o.x===4&&o.y===IW-2&&o.a===0));
   s.fuel=16;S.phase='move';S.thrust=2;S.plan=0;S.shot=false;A.refresh()});await page.waitForTimeout(900);
  /* the camera glides after the Skiff, which jumped most of the board (the v0.24.0 board is long): wait until it settles */
  let last=null;for(let i=0;i<60;i++){const p=await page.evaluate(()=>__astroRush.screenOf('ship'));if(last&&Math.hypot(p.x-last.x,p.y-last.y)<.5)break;last=p;await page.waitForTimeout(150)}};
 const state=()=>page.evaluate(()=>{const A=__astroRush,S=A.S;return{phase:S.phase,alt:S.ship.alt,x:S.ship.x,y:S.ship.y,fuel:S.ship.fuel,
   hold:document.getElementById('hold').textContent,holdOn:!document.getElementById('hold').disabled,guide:document.getElementById('guide').innerText.replace(/\s+/g,' ')}});
 const out={};
 await setup();
 const s0=await state();
 out.wallNote=/blocks ALT 0\. Climb to ALT 2/.test(s0.guide);
 out.pastWallAtAlt0=await page.evaluate(()=>__astroRush.options().filter(o=>o.a===0).some(o=>o.y>=__astroRush.DBG.OUTER_Y));
 // 1. plan ALT 2 on the altimeter, then click the Skiff
 await page.click('#altim [data-l="2"]');await page.mouse.move(5,5);await page.evaluate(()=>document.activeElement.blur());await page.waitForTimeout(300);
 const s1=await state();out.button=s1.hold;out.buttonOn=s1.holdOn;out.inPlaceHint=/click your Skiff/.test(s1.guide);
 const p=await page.evaluate(()=>__astroRush.screenOf('ship'));
 await page.mouse.move(p.x,p.y);await page.waitForTimeout(200);await page.mouse.click(p.x,p.y);await page.waitForTimeout(300);
 out.chooser=await page.evaluate(()=>[...document.querySelectorAll('#choice button')].map(b=>b.textContent));
 await page.click('#choice button[data-ch="0"]');await page.waitForTimeout(1200);
 const s2=await state();out.clickSkiff={alt:s2.alt,at:[s2.x,s2.y],fuelSpent:16-s2.fuel,phase:s2.phase};
 // 2. the Climb button
 await setup();await page.click('#altim [data-l="2"]');await page.waitForTimeout(300);await page.evaluate(()=>document.getElementById('hold').click());await page.waitForTimeout(1200);
 out.climbButton=(await state()).alt;
 // 3. Space
 await setup();await page.click('#altim [data-l="1"]');await page.waitForTimeout(300);await page.keyboard.press('Space');await page.waitForTimeout(1200);
 out.spaceKey=(await state()).alt;
 // 4. with no altitude change planned, clicking the Skiff offers the Somersault (v0.23.0) or a scan; Scan still scans it
 await setup();const q=await page.evaluate(()=>__astroRush.screenOf('ship'));await page.mouse.click(q.x,q.y);await page.waitForTimeout(400);
 out.chooserNoClimb=await page.evaluate(()=>{const c=document.getElementById('choice');return c.hidden?[]:[...c.querySelectorAll('button')].map(b=>b.textContent)});
 await page.click('#choice button[data-ch="1"]');await page.waitForTimeout(400);
 out.scanStill=await page.evaluate(()=>!!(__astroRush.sel&&__astroRush.sel.ship)&&__astroRush.S.ship.alt===0);
 out.pass=out.wallNote&&!out.pastWallAtAlt0&&out.button==='Climb to ALT 2'&&out.buttonOn&&out.inPlaceHint&&out.chooser.join('|')==='Climb to ALT 2 · 2 thrusts|Scan your Skiff'&&out.clickSkiff.alt===2&&out.clickSkiff.fuelSpent===3&&out.climbButton===2&&out.spaceKey===1&&out.chooserNoClimb.join('|')==='Somersault · 2 thrusts|Scan your Skiff'&&out.scanStill;
 console.log(JSON.stringify(out,null,1));console.log('errors',errors);
 await browser.close();process.exit(out.pass&&!errors.length?0:1)})();
