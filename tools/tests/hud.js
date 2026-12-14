// The fixed-zone HUD (v0.26.0). Desktop: the right rail's three zones (Skiff, Command, info box) keep their sizes in
// every state and the rail never scrolls; the top bar's labels share a ceiling, its values a floor, and ? / ☰ match the
// readout's height. All Range Mode: the aim ring around the Skiff shows only when aiming applies, in the move step its arrows
// are quiet (faded, no key caps, taps pass through to the hexes, v0.33.1) while Q / E still turn the ray; in the attack step they
// aim the ray, Q / E caps sit beside the current aim, and the board dims. Phone: nothing scrolls, the
// altitude block flies out the full altimeter, and the Guide/Log drawer opens and closes.
// node hud.js
const {open,start}=require('./lib');
(async()=>{const fail=[],ok=(c,m)=>{if(!c)fail.push(m)},out={};
 /* ---------- desktop ---------- */
 {const {browser,page,errors}=await open({hideDebug:true,viewport:{width:1366,height:768}});
  await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:20000});
  const rail=()=>page.evaluate(()=>{const h=s=>Math.round(document.querySelector(s).getBoundingClientRect().height),P=document.getElementById('panel');
   return{zones:[h('#panel .status'),h('#panel .controls'),h('#info')].join(' '),scroll:P.scrollHeight-P.clientHeight,doc:document.documentElement.scrollHeight-innerHeight}});
  const ring=()=>page.evaluate(()=>{const R=document.getElementById('aring');return{arrows:R.querySelectorAll('.ra').length,quiet:R.querySelectorAll('.ra.quiet').length,mask:!!R.querySelector('mask'),
   caps:[...R.querySelectorAll('text')].map(t=>t.textContent).join('')}});
  out.move=await rail();
  ok(out.move.scroll===0&&out.move.doc===0,'rail and page do not scroll');
  ok((await ring()).arrows===0,'no aim ring outside All Range Mode');
  /* the top bar: one ceiling for the labels, one floor for the values, buttons as tall as the readout */
  out.top=await page.evaluate(()=>{const r=e=>e.getBoundingClientRect();
   const tl=[...document.querySelectorAll('.tcell .tl')].map(e=>Math.round(r(e).top)),vb=[document.getElementById('lvlV'),document.getElementById('turn'),document.getElementById('tVal')].map(e=>Math.round(r(e).bottom));
   const box=r(document.querySelector('.tstat')),bs=[...document.querySelectorAll('.hicon')].map(e=>[Math.round(r(e).top),Math.round(r(e).bottom)]);
   return{tl,vb,box:[Math.round(box.top),Math.round(box.bottom)],bs}});
  ok(new Set(out.top.tl).size===1,'top bar labels share a ceiling');
  ok(Math.max(...out.top.vb)-Math.min(...out.top.vb)<=1,'top bar values share a floor');
  ok(out.top.bs.every(([t,b])=>Math.abs(t-out.top.box[0])<=1&&Math.abs(b-out.top.box[1])<=1),'? and menu buttons match the readout height');
  /* All Range Mode */
  await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=3;S.ship.y=A.DBG.ZONE_Y+1;S.ship.alt=1;S.plan=1;S.thrust=S.left=3;S.roll=3;A.syncRP();A.setAim('NE');A.refresh()});
  await page.mouse.move(1340,740);
  /* the camera eases after the Skiff jumps ahead: wait until it settles */
  for(let i=0,p=null;i<80;i++){await page.waitForTimeout(250);const q=await page.evaluate(()=>{const s=__astroRush.S.ship;return __astroRush.cellScreen(s.x,s.y)});if(p&&Math.hypot(q.x-p.x,q.y-p.y)<.3)break;p=q}
  out.arm=await rail();out.ringMove=await ring();
  ok(out.arm.zones===out.move.zones&&out.arm.scroll===0,'rail zones keep their size in All Range Mode');
  ok(out.ringMove.arrows===6&&!out.ringMove.mask,'six arrows in the move step, board not dimmed');
  /* v0.33.1: in the move step the ring is quiet, so taps on the hexes next to the Skiff reach the board */
  ok(out.ringMove.quiet===6&&out.ringMove.caps==='','move step: the arrows are quiet, with no key caps');
  out.through=await page.evaluate(()=>[...document.querySelectorAll('#aring .ra')].every(g=>{const b=g.getBoundingClientRect(),e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return e&&!e.closest('#aring')}));
  ok(out.through,'move step: a tap on an arrow reaches the hex beneath it');
  await page.keyboard.press('q');await page.waitForTimeout(200);ok(await page.evaluate(()=>__astroRush.S.aim)==='N','move step: Q still turns the ray');
  await page.keyboard.press('e');await page.waitForTimeout(200);
  /* the shoot step: the full ring */
  await page.evaluate(()=>{__astroRush.S.phase='fire';__astroRush.refresh()});await page.waitForTimeout(300);
  out.ringFire0=await ring();ok(out.ringFire0.quiet===0&&(out.ringFire0.caps==='QE'||out.ringFire0.caps==='EQ'),'fire step: live arrows with Q and E caps');
  /* the Q cap sits beside the arrow Q turns to, E beside E's */
  out.caps=await page.evaluate(()=>{const R=document.getElementById('aring'),D=['N','NE','SE','S','SW','NW'],i=D.indexOf(__astroRush.S.aim);
   const c=s=>{const b=R.querySelector(s).getBoundingClientRect();return[b.x+b.width/2,b.y+b.height/2]},cap=k=>{const t=[...R.querySelectorAll('text')].find(t=>t.textContent===k).parentNode.getBoundingClientRect();return[t.x+t.width/2,t.y+t.height/2]};
   const near=(k,d)=>{const p=cap(k);return D.map(x=>[x,Math.hypot(...c(`.ra[data-d="${x}"]`).map((v,j)=>v-p[j]))]).sort((a,b)=>a[1]-b[1])[0][0]===d};
   return near('Q',D[(i+5)%6])&&near('E',D[(i+1)%6])});
  ok(out.caps,'Q / E caps beside the arrows they turn to');
  const at=await page.evaluate(()=>{const b=document.querySelector('#aring .ra[data-d="S"]').getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height/2}});
  await page.mouse.move(at.x,at.y);await page.waitForTimeout(200);out.hover=await ring();ok(out.hover.mask,'the board is dimmed with the pointer on the ring');
  await page.mouse.click(at.x,at.y);await page.waitForTimeout(200);out.aim=await page.evaluate(()=>__astroRush.S.aim);ok(out.aim==='S','clicking an arrow aims the ray');
  await page.keyboard.press('e');await page.waitForTimeout(200);ok(await page.evaluate(()=>__astroRush.S.aim)==='SW','E still turns the ray');
  await page.mouse.move(1340,740);await page.waitForTimeout(300);
  out.ringFire=await ring();ok(out.ringFire.arrows===6&&out.ringFire.mask,'fire step: ring shown, board dimmed');
  ok((await rail()).zones===out.move.zones,'rail zones keep their size in the fire step');
  await page.evaluate(()=>__astroRush.panelView('log'));await page.waitForTimeout(300);ok((await rail()).zones===out.move.zones,'rail zones keep their size in the log view');
  await page.evaluate(()=>__astroRush.panelView('hud'));
  await page.evaluate(()=>{__astroRush.S.shot=true;__astroRush.refresh()});await page.waitForTimeout(200);ok((await ring()).arrows===0,'ring hides once the shot is used');
  out.errors=errors;ok(!errors.length,'no page errors (desktop)');await browser.close()}
 /* ---------- phone ---------- */
 {const {browser,page,errors}=await open({hideDebug:true,viewport:{width:390,height:844}});
  await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:20000});
  const ph=()=>page.evaluate(()=>{const v=s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'};
   const b=s=>document.querySelector(s).getBoundingClientRect();
   return{doc:document.documentElement.scrollHeight-innerHeight,stage:Math.round(b('#stage').height),dock:Math.round(b('#panel').height),fly:v('#afly'),drawer:v('#info'),
    nums:[document.getElementById('hullN').textContent,document.getElementById('fuelN').textContent],gauges:v('#hull')||v('#fuel'),
    fire:v('#fire'),hold:v('#hold'),alt:v('#altim .lvl[aria-checked=true]'),plan:__astroRush.S.plan}});
  out.phone=await ph();
  ok(out.phone.doc<=0,'phone page does not scroll');
  ok(out.phone.fire&&out.phone.hold&&out.phone.alt,'phone dock shows the altitude block, Fire and End turn');
  ok(!out.phone.gauges&&/^4\/4$/.test(out.phone.nums[0])&&/^\d+\/\d+$/.test(out.phone.nums[1]),'phone shows shields and fuel as numbers');
  ok(out.phone.stage>=out.phone.dock*4,'the board keeps most of the screen');
  const one=await page.evaluate(()=>document.getElementById('altim').classList.contains('one'));
  if(!one){await page.click('#altim .lvl[aria-checked=true]');await page.waitForTimeout(200);ok((await ph()).fly,'tapping the altitude block flies out the altimeter');
   const pick=await page.evaluate(()=>{const b=[...document.querySelectorAll('#afly .lvl:not(:disabled)')].find(b=>b.getAttribute('aria-checked')!=='true');return b?+b.dataset.l:null});
   if(pick!=null){await page.click(`#afly .lvl[data-l="${pick}"]`);await page.waitForTimeout(200);const p=await ph();ok(p.plan===pick&&!p.fly,'picking an altitude plans it and closes the flyout')}
   await page.click('#altim .lvl[aria-checked=true]');await page.waitForTimeout(200);await page.keyboard.press('Escape');await page.waitForTimeout(200);ok(!(await ph()).fly,'Escape closes the flyout')}
  else fail.push('setup: only one altitude reachable at the start');
  await page.click('#dh');await page.waitForTimeout(300);ok((await ph()).drawer,'Guide/Log opens the drawer');
  await page.keyboard.press('Escape');await page.waitForTimeout(300);ok(!(await ph()).drawer,'Escape closes the drawer');
  ok(!errors.length,'no page errors (phone)');out.phoneErrors=errors;await browser.close()}
 console.log(JSON.stringify({pass:!fail.length,fail,out},null,1));process.exit(fail.length?1:0)})();
