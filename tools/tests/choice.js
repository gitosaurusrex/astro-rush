// The choice pop-up (v0.19.1): a click on a piece that could mean two things asks which, above the piece; a click with
// one meaning acts at once. Checks fire/scan in the shoot step, fire/fly/scan in the move step, a plain scan, and Escape.
// node choice.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();
 await page.evaluate(()=>{window.__fast=true});
 await start(page,'solo');
 // find a fuel pod with the Skiff parked two hexes straight below it at ALT 0: lined up for the ray, and reachable at ALT 1
 const setup=async(phase)=>{await page.waitForFunction(()=>!__astroRush.busy&&['move','fire'].includes(__astroRush.S.phase),null,{timeout:60000});return page.evaluate(async(phase)=>{const A=__astroRush,S=A.S,s=S.ship;
  for(const e of S.ents.filter(e=>e.type==='fuel'&&e.alive&&e.y>=__astroRush.DBG.OUTER_Y+3&&e.y<__astroRush.DBG.INNER_Y)){
   s.x=e.x;s.y=e.y-2;s.alt=0;s.fuel=16;s.hull=4;S.shot=false;S.phase='move';S.thrust=3;S.plan=1;S.cf=[];
   if(S.ents.some(q=>q.alive&&q!==e&&!['fighter','missile','overmind'].includes(q.type)&&q.x===e.x&&(q.y===e.y-1||q.y===e.y-2)))continue;
   if(S.cells[e.y-1][e.x].w||S.cells[e.y-2][e.x].w)continue;
   const l=A.laser('N');if(!(l.k==='ent'&&l.e===e))continue;if(!A.options().some(o=>o.x===e.x&&o.y===e.y&&o.a===1))continue;
   for(const q of S.ents)if(q.type==='missile'||q.type==='fighter')q.alive=false;
   /* fly the last hex in, so the Skiff's model and the camera are there too */
   if(s.y>0&&!S.cells[s.y-1][s.x].w){s.y--;S.thrust=1;S.plan=0;const m=A.options().find(o=>o.x===e.x&&o.y===e.y-2&&o.a===0);if(m)await A.doMove(m)}
   s.x=e.x;s.y=e.y-2;s.alt=0;s.fuel=16;S.shot=false;S.thrust=3;S.plan=1;S.phase=phase;A.refresh();return{pod:e.id,at:[e.x,e.y]}}
  return null},phase)};
 const menu=()=>page.evaluate(()=>{const c=document.getElementById('choice');return c.hidden?null:[...c.querySelectorAll('button')].map(b=>b.textContent)});
 /* wait for the camera to settle on the Skiff, then click the piece's model */
 const clickPiece=async id=>{let p=null;for(let i=0;i<40;i++){await page.waitForTimeout(150);const q=await page.evaluate(id=>__astroRush.screenOf(id),id);if(p&&Math.hypot(q.x-p.x,q.y-p.y)<.5){p=q;break}p=q}await page.mouse.move(p.x,p.y);await page.mouse.click(p.x,p.y);await page.waitForTimeout(300)};
 const out={};let seeds=0,pod=null;
 /* a layout where the pod's model is in clear view (another piece's model in front of it would take the click) */
 out.misses=[];for(;seeds<30;seeds++){pod=await setup('fire');if(pod){await clickPiece(pod.pod);out.fireStep=await menu();if(out.fireStep)break;
   out.misses.push(await page.evaluate(()=>{const s=__astroRush.sel,e=s&&s.id!=null&&__astroRush.S.ents.find(q=>q.id===s.id);return s?(s.ship?'ship':e?e.type:'salvage'):'nothing'}))}
  await page.evaluate(()=>__astroRush.newGame(1));await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:15000})}
 out.pod=pod;
 // 1. shoot step: Fire or Scan; Scan doesn't shoot
 await page.click('#choice button:last-child');await page.waitForTimeout(300);
 out.afterScan=await page.evaluate(()=>({shot:__astroRush.S.shot,scanned:!!__astroRush.sel,menu:!document.getElementById('choice').hidden}));
 // Escape closes the menu without acting
 await clickPiece(pod.pod);out.again=await menu();await page.keyboard.press('Escape');await page.waitForTimeout(200);
 out.afterEsc=await page.evaluate(()=>({shot:__astroRush.S.shot,menu:!document.getElementById('choice').hidden}));
 // choosing Fire shoots
 await clickPiece(pod.pod);await page.evaluate(()=>__astroRush.forceRolls(1));await page.click('#choice button.primary');
 out.afterFire={shot:await page.waitForFunction(()=>__astroRush.S.log.slice(0,12).some(l=>/ray misses/.test(l.m)),null,{timeout:20000}).then(()=>true,()=>false)};
 // 2. move step at ALT 1 planned: Fire, Fly here or Scan; Fly here flies
 await setup('move');await page.evaluate(()=>__astroRush.setSel(null));await clickPiece(pod.pod);out.moveStep=await menu();out.header=await page.evaluate(()=>document.querySelector('#choice small').innerText);
 await page.click('#choice button:nth-of-type(2)');await page.waitForFunction(()=>!__astroRush.busy,null,{timeout:20000});
 out.afterFly=await page.evaluate(()=>{const s=__astroRush.S.ship;return[s.x,s.y,s.alt]});
 // 3. shot used and ALT 0 planned: the pod can only be scanned, so a click scans it at once
 await setup('move');await page.evaluate(()=>{const A=__astroRush;A.setSel(null);A.S.shot=true;A.S.plan=0;A.refresh()});await clickPiece(pod.pod);
 out.plainScan=await page.evaluate(id=>({menu:!document.getElementById('choice').hidden,sel:!!(__astroRush.sel&&__astroRush.sel.id===id)}),pod.pod);
 out.clean=await page.evaluate(()=>!Object.hasOwn(window,'r'));
 out.pass=out.clean&&!!pod&&!!out.fireStep&&out.fireStep.join('|').startsWith('Fire at Fuel pod')&&out.fireStep.length===2&&!out.afterScan.shot&&out.afterScan.scanned&&!out.afterScan.menu&&
  out.again.includes('Close scan')&&!out.afterEsc.menu&&!out.afterEsc.shot&&out.afterFire.shot&&
  out.moveStep.length===3&&out.moveStep[1]===`Fly to ${'ABCDEFGHI'[pod.at[0]]}${pod.at[1]+1} · ALT 1`&&out.moveStep[2]==='Scan Fuel pod'&&out.header==='ACTION'&&out.afterFly.join()===[...pod.at,1].join()&&!out.plainScan.menu&&out.plainScan.sel;
 console.log(JSON.stringify(out,null,1));console.log('errors',errors);
 await browser.close();process.exit(out.pass&&!errors.length?0:1)})();
