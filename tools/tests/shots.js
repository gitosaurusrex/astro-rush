// Re-takes the README and codex screenshots into assets/ at 2x (README pictures never show the Overmind: see docs/governance.md): node shots.js [title sector approach outline pylon action victory defeat scanner freelook debrief log cadet]
// (no names = all but cadet: the tutorial is hidden until its overhaul). The death recap comes from SHOT=<png> node recap.js.
const {open,start,ROOT}=require('./lib');const A=require('path').join(ROOT,'assets')+'/';
const want=process.argv.slice(2);const on=k=>want.length?want.includes(k):k!=='cadet';
(async()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 if(on('title')){const {browser,page}=await open({hideDebug:true,dpr:2});await page.keyboard.press('Enter');await page.waitForTimeout(4000);await page.screenshot({path:A+'screenshot-title.png'});await browser.close()}
 const {browser,page,errors}=await open({hideDebug:true,dpr:2});await start(page,'solo');
 // the staged shots set their own thrust: make the log's thrust-die line agree with the top bar
 await page.evaluate(()=>{window.__fixRoll=(n,arm)=>{const t=`${arm?'All Range Mode:':'Thrust die gave you'} ${n} thrust${n>1?'s':''}`,re=/^(Thrust die gave you|All Range Mode:) \d/;__astroRush.S.log.forEach(l=>{if(re.test(l.m))l.m=t});
  document.querySelectorAll('#log li').forEach(li=>{const tx=li.lastChild;if(tx&&tx.nodeType===3&&re.test(tx.textContent))tx.textContent=t});const tk=document.getElementById('tickT');if(tk&&re.test(tk.textContent))tk.textContent=t}});
 const hoverHex=async(x,y)=>{const p=await page.evaluate(([x,y])=>__astroRush.cellScreen(x,y),[x,y]);await page.mouse.move(p.x,p.y);await page.waitForTimeout(600)};
 if(on('sector')){await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.OUTER_Y+5;S.ship.alt=0;
  for(const e of S.ents)if(e.alive&&e.x===4&&Math.abs(e.y-S.ship.y)<2)A.kill(e);   // nothing on the Skiff's own hex or right beside it
  S.plan=0;S.thrust=S.left=4;S.roll=4;__fixRoll(4);A.syncRP();A.snapCamera();A.refresh()});
  await page.waitForTimeout(5000);const o=await page.evaluate(()=>{const o=__astroRush.options().filter(q=>q.a===0&&q.cost>=3).sort((a,b)=>b.y-a.y)[0];return o&&[o.x,o.y]});if(o)await hoverHex(o[0],o[1]);
  await page.screenshot({path:A+'screenshot-sector.png'});await page.mouse.move(5,5)}
 if(on('approach')){await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=3;S.ship.y=A.DBG.ZONE_Y+1;S.ship.alt=1;S.plan=1;S.thrust=S.left=3;S.roll=3;__fixRoll(3,true);const om=A.overmind;om.shields=[1,3];om.down=[];S.cf=A.pickCrossfire(S.ship.x,S.ship.y,A.closedSecs(om),A.TUNE.crossfireLines,S.ents);A.syncRP();A.snapCamera();A.setAim('NE');A.refresh()});
  /* the camera eases after the long jump ahead: wait until the Skiff stops moving */
  for(let i=0,p=null;i<120;i++){await page.waitForTimeout(250);const q=await page.evaluate(()=>{const s=__astroRush.S.ship;return __astroRush.cellScreen(s.x,s.y)});if(p&&Math.hypot(q.x-p.x,q.y-p.y)<.2)break;p=q}
  await page.waitForTimeout(800);await page.screenshot({path:A+'screenshot-approach.png'})}
 if(on('outline')){await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.ZONE_Y+2;S.ship.alt=1;S.plan=1;S.thrust=S.left=S.roll=3;__fixRoll(3,true);S.cf=[];const om=A.overmind;om.shields=[0,3];om.down=[1];om.hp=4;A.syncRP();A.snapCamera();A.setAim('N');A.refresh()});
  await page.waitForTimeout(5000);await page.screenshot({path:A+'screenshot-outline.png'});await page.evaluate(()=>__astroRush.setSel(null))}
 if(on('pylon')){await page.evaluate(()=>{const A=__astroRush,S=A.S;__fixRoll(S.thrust);Object.assign(A.overmind,{shields:[0,1,3,4],down:[],hp:5});const g=S.ents.find(e=>e.type==='gen'&&e.zone!=='C'&&e.x>=2&&e.x<=6)||S.ents.find(e=>e.type==='gen'&&e.zone!=='C');S.ship.x=g.x;S.ship.y=Math.max(0,g.y-2);S.ship.alt=0;S.plan=0;S.cf=[];
   /* nothing between the Skiff and the Pylon, so the ray (and its target outline) lands on it */
   for(const e of S.ents)if(e.alive&&e!==g&&e.x===g.x&&e.y>S.ship.y&&e.y<g.y)A.kill(e);A.syncRP();A.snapCamera();A.refresh()});
  await page.waitForTimeout(6000);await page.evaluate(()=>{const A=__astroRush,g=A.S.ents.find(e=>e.type==='gen'&&e.zone!=='C'&&e.x>=2&&e.x<=6)||A.S.ents.find(e=>e.type==='gen'&&e.zone!=='C');A.setSel({id:g.id})});await page.click('#zV');await page.waitForTimeout(600);await page.click('#zIn');await page.click('#zIn');await page.click('#zV');await page.click('button[title*="oom in"], #zin').catch(()=>{});await page.waitForTimeout(2500);await page.screenshot({path:A+'screenshot-pylon.png'});await page.evaluate(()=>__astroRush.setSel(null))}
 if(on('action')){/* the ACTION menu over a piece lined up two hexes ahead, in the move step with ALT 1 planned (so it can also be flown to) */
  const ok=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship;
   for(const type of['turret','fuel'])for(const e of S.ents.filter(e=>e.type===type&&e.alive&&e.y>=A.DBG.OUTER_Y+7&&e.y<=A.DBG.OUTER_Y+11&&e.x>=2&&e.x<=6)){
    s.x=e.x;s.y=e.y-2;s.alt=0;S.shot=false;S.phase='move';S.thrust=S.left=3;S.roll=3;__fixRoll(3);S.plan=1;S.cf=[];
    if(S.ents.some(q=>q.alive&&q!==e&&q.x===e.x&&(q.y===e.y-1||q.y===e.y-2)))continue;if(S.cells[e.y-1][e.x].w||S.cells[e.y-2][e.x].w)continue;
    const l=A.laser('N');if(!(l.k==='ent'&&l.e===e))continue;if(!A.options().some(o=>o.x===e.x&&o.y===e.y&&o.a===1))continue;
    for(const q of S.ents)if(q.type==='fighter'||q.type==='missile')q.alive=false;A.syncRP();A.snapCamera();A.refresh();window.__shotPiece=e.id;return true}
   return false});
  if(ok){await page.waitForTimeout(5000);let p=null;for(let i=0;i<30;i++){await page.waitForTimeout(150);const q=await page.evaluate(()=>__astroRush.screenOf(window.__shotPiece));if(p&&Math.hypot(q.x-p.x,q.y-p.y)<.5){p=q;break}p=q}
   await page.mouse.move(p.x,p.y);await page.mouse.click(p.x,p.y);await page.waitForTimeout(900);await page.screenshot({path:A+'screenshot-action.png'});
   await page.keyboard.press('Escape');await page.evaluate(()=>__astroRush.setSel(null))}else console.log('action: no layout')}
 if(on('victory')){await page.evaluate(async()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.SPIRE_Y-3;S.ship.alt=1;S.plan=1;S.cf=[];S.shot=false;S.phase='move';const om=A.overmind;om.shields=[];om.down=[0,1,3,4];om.hp=1;A.syncRP();A.snapCamera();A.setAim('N');A.refresh();
   await new Promise(r=>setTimeout(r,2500));A.clearRolls();A.forceRolls(6);await A.doFire()});
  await page.waitForTimeout(6500);await page.screenshot({path:A+'screenshot-victory.png'})}
 await browser.close();
 if(on('defeat')){const {browser,page}=await open({hideDebug:true,dpr:2});await start(page,'solo');
  await page.evaluate(async()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.ZONE_Y;S.ship.alt=1;S.plan=1;S.ship.fuel=1;const om=A.overmind;om.down=[1];om.hp=4;om.shields=[2,3];A.syncRP();A.snapCamera();A.refresh();await new Promise(r=>setTimeout(r,2500));const o=A.options().find(q=>q.cost>0);await A.doMove(o)});
  await page.waitForTimeout(9000);await page.screenshot({path:A+'screenshot-defeat.png'});await browser.close()}
 console.log('errors',errors);

 if(on('scanner')){const {browser,page,errors}=await open({hideDebug:true,viewport:{width:1280,height:760},dpr:2});await start(page,'solo');
  await page.evaluate(()=>{const A=__astroRush,S=A.S;const t=S.ents.find(e=>e.type==='flak'&&e.zone==='A');S.ship.x=Math.max(0,Math.min(8,t.x+1));S.ship.y=t.y-4;S.ship.alt=2;S.plan=2;
   /* one thrust, so only a couple of hexes light up and the tower's red reach stays in view; the log's thrust-die line agrees */
   S.thrust=S.left=S.roll=1;S.log.forEach(l=>{if(/^Thrust die gave you/.test(l.m))l.m='Thrust die gave you 1 thrust'});renderLog();A.syncRP();A.snapCamera();A.refresh()});
  await page.waitForTimeout(6000);await page.evaluate(()=>{const A=__astroRush,t=A.S.ents.find(e=>e.type==='flak'&&e.zone==='A');A.setSel({id:t.id})});await page.waitForTimeout(1800);
  await page.screenshot({path:A+'screenshot-scanner.png'});console.log('scanner',errors.filter(e=>!/ERR_FAILED/.test(e)));await browser.close()}
 /* free look as a photo mode: the HUD gone, a low angle on the Overmind's spires with the Skiff in front */
 if(on('freelook')){const {browser,page,errors}=await open({hideDebug:true,dpr:2});await start(page,'solo');
  await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.SPIRE_Y-3;S.ship.alt=1;S.plan=1;S.cf=[];const om=A.overmind;om.shields=[0,3];om.down=[4];om.hp=4;
   for(const q of S.ents)if(q.type==='fighter'||q.type==='missile')q.alive=false;A.syncRP();A.snapCamera();A.setAim('N');A.refresh()});
  await page.waitForTimeout(4000);await page.click('#zV');await page.waitForTimeout(500);await page.click('#zF');await page.waitForTimeout(600);
  await page.click('#ovl [data-close]');await page.waitForTimeout(300);
  /* the default view looks across the Overmind's arena at its spires */
  const Yr=await page.evaluate(()=>__astroRush.DBG.SPIRE_Y);
  const F=(process.env.FL||`4.5,${-(Yr-1.2)},0.25,0.62,7`).split(',').map(Number);
  await page.evaluate(F=>__astroRush.freeLook({t:[F[0],0,F[1]],az:F[2],el:F[3],d:F[4]}),F);
  await page.mouse.move(5,300);await page.waitForTimeout(5000);await page.screenshot({path:A+'screenshot-freelook.png'});console.log('freelook',errors);await browser.close()}
 /* a won debrief, staged like recap.js does the lost one: the board behind it, then the mission's numbers */
 if(on('debrief')){const {browser,page,errors}=await open({hideDebug:true,viewport:{width:1280,height:800},dpr:2});await start(page,'solo');
  await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.SPIRE_Y-3;S.ship.alt=1;S.ship.hull=3;S.ship.fuel=9;S.plan=1;S.cf=[];S.thrust=S.left=S.roll=3;S.turn=24;S.score=4975;const om=A.overmind;om.shields=[];om.down=[0,1,2,3,4];om.hp=0;S.kills={turret:3,flak:1,fighter:2,gen:2,fuel:1};
   for(const q of S.ents)if(q.type==='fighter'||q.type==='missile')q.alive=false;A.syncRP();A.snapCamera();A.refresh()});
  await page.waitForTimeout(4000);
  await page.evaluate(()=>{const S=__astroRush.S;Object.assign(ST(),{shots:22,hits:19,run:0,best:11,lost:4,inc:7,dodged:3,low:3,burned:24,gained:3,salv:1,perks:1,alt:[11,7,4,2],rsum:70,rn:16});S.phase='over';S.won=true;refresh();showEnd(true,'The Overmind is shut down.',S.ship.fuel*25+S.ship.hull*200)});
  await page.waitForTimeout(3000);await page.screenshot({path:A+'screenshot-debrief.png'});console.log('debrief',errors);await browser.close()}
 /* the sidebar on ACTION LOG after a few turns of a real mission */
 if(on('log')){const {browser,page,errors}=await open({hideDebug:true,dpr:2});
  /* a fixed dice sequence, so the bot gets 8 turns in without the mission ending */
  await page.keyboard.press('Enter');await page.waitForTimeout(300);await page.evaluate(()=>{let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647});
  await page.evaluate(()=>document.querySelector('#title [data-solo]').click());await page.waitForFunction(()=>__astroRush.S.phase==='move',null,{timeout:15000});
  await page.evaluate(()=>{window.__fast=true;__astroRush.S.ship.fuel+=10});
  for(let i=0;i<8;i++){await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy||__astroRush.S.phase==='over',null,{timeout:30000});
   if(await page.evaluate(()=>__astroRush.S.phase==='over'))break;await page.waitForTimeout(300);
   await page.evaluate(async()=>{const A=__astroRush;A.S.ship.hull=Math.max(A.S.ship.hull,3);A.S.ship.fuel=Math.max(A.S.ship.fuel,12);const o=A.options().filter(o=>o.ev.length===0).sort((a,b)=>b.y-a.y||a.climb-b.climb)[0]||A.options()[0];A.setPlanTo(o.a);await A.doMove(o);
    if(A.S.phase==='fire'){if(A.canFire())await A.doFire();else await A.doHold()}})}
  await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy||__astroRush.S.phase==='over',null,{timeout:30000});console.log('log at turn',await page.evaluate(()=>__astroRush.S.turn+' '+__astroRush.S.phase));
  await page.evaluate(()=>{window.__fast=false;__astroRush.panelView('log')});
  await page.mouse.move(5,300);await page.waitForTimeout(4000);await page.screenshot({path:A+'screenshot-log.png'});console.log('log',errors);await browser.close()}
 if(on('cadet')){const {browser,page,errors}=await open({hideDebug:true,viewport:{width:1280,height:760},dpr:2});await start(page,'train');
  await page.evaluate(async()=>{const A=__astroRush,sl=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('[data-tnext]').click();await sl(300);A.setSel({ship:true});await sl(600);A.setSel(null);await sl(400)});
  const b=await page.$('#altim [data-a="1"], #altim button:nth-child(3)');if(b){await b.hover()}await page.waitForTimeout(3500);
  await page.screenshot({path:A+'screenshot-cadet.png'});console.log('cadet',errors.filter(e=>!/ERR_FAILED/.test(e)));await browser.close()}
})();
