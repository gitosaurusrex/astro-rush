// The fixed-zone HUD (v0.26.0). Desktop: the right rail's three zones (Skiff, Command, info box) keep their sizes in
// every state and the rail never scrolls; the top bar's labels share a ceiling, its values a floor, and ? / ☰ match the
// readout's height. All Range Mode shows only valid targets. Aim lines can be selected by click or Q / E.
// Phone: nothing scrolls, the
// altitude block flies out the full altimeter, and the Guide/Log drawer opens and closes.
// node hud.js
const {open,start}=require('./lib');
(async()=>{const fail=[],ok=(c,m)=>{if(!c)fail.push(m)},out={};
 /* ---------- desktop ---------- */
 {const {browser,page,errors}=await open({hideDebug:true,viewport:{width:1366,height:768}});
  await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:20000});
  const rail=()=>page.evaluate(()=>{const h=s=>Math.round(document.querySelector(s).getBoundingClientRect().height),P=document.getElementById('panel');
   return{zones:[h('#panel .status'),h('#panel .controls'),h('#info')].join(' '),scroll:P.scrollHeight-P.clientHeight,doc:document.documentElement.scrollHeight-innerHeight}});
  const aim=()=>page.evaluate(async()=>{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return __astroRush.ovInfo().aim
  });
  out.move=await rail();
  ok(out.move.scroll===0&&out.move.doc===0,'rail and page do not scroll');
  ok(!(await aim()).length,'no all-range aim lines outside the arenas');
  /* the top bar: one ceiling for the labels, one floor for the values, buttons as tall as the readout */
  out.top=await page.evaluate(()=>{const r=e=>e.getBoundingClientRect();
   const tl=[...document.querySelectorAll('.tcell .tl')].map(e=>Math.round(r(e).top)),vb=[document.getElementById('lvlV'),document.getElementById('turn'),document.getElementById('tVal')].map(e=>Math.round(r(e).bottom));
   const box=r(document.querySelector('.tstat')),bs=[...document.querySelectorAll('.hicon')].map(e=>[Math.round(r(e).top),Math.round(r(e).bottom)]);
   return{tl,vb,box:[Math.round(box.top),Math.round(box.bottom)],bs}});
  ok(new Set(out.top.tl).size===1,'top bar labels share a ceiling');
  ok(Math.max(...out.top.vb)-Math.min(...out.top.vb)<=1,'top bar values share a floor');
  ok(out.top.bs.every(([t,b])=>Math.abs(t-out.top.box[0])<=1&&Math.abs(b-out.top.box[1])<=1),'? and menu buttons match the readout height');
  /* At E61 the Skiff can reach A, E and I. All three share the same entity ID. */
  await page.evaluate(()=>{
   const A=__astroRush,S=A.S;
   Object.assign(S.ship,{x:4,y:A.DBG.ZONE_Y+4,alt:1});A.overmind.shields=[4];
   S.aim='N';S.plan=1;S.thrust=S.left=3;S.roll=3;A.syncRP();A.snapCamera();A.refresh()
  });
  await page.mouse.move(1340,740);
  // Measure motion across actual frames even on a slow software renderer.
  await page.evaluate(async()=>{
   const A=__astroRush,s=A.S.ship;
   let p=A.cellScreen(s.x,s.y);
   for(let i=0;i<80;i++){
    await new Promise(r=>requestAnimationFrame(r));
    const q=A.cellScreen(s.x,s.y);
    if(Math.hypot(q.x-p.x,q.y-p.y)<.3)break;
    p=q
   }
  });
  out.arm=await rail();out.moveLines=await aim();
  ok(out.arm.zones===out.move.zones&&out.arm.scroll===0,'rail zones keep their size in All Range Mode');
  ok(out.moveLines.join()==='N,NE,NW','every spire in reach can be targeted, shielded or open');
  ok(await page.evaluate(()=>!document.getElementById('aring')),'no aim ring intercepts short moves');
  await page.keyboard.press('e');
  ok(await page.evaluate(()=>__astroRush.S.aim==='NE'),'cycle to the next spire');
  await page.evaluate(()=>{__astroRush.S.phase='fire';__astroRush.refresh()});
  out.fireLines=await aim();
  ok(out.fireLines.join()==='N,NE,NW','no line toward empty hexes');
  const at=await page.evaluate(()=>__astroRush.aimPoint('N'));
  if(at)await page.mouse.click(at.x,at.y);
  out.selection=await page.evaluate(()=>[__astroRush.aimPoint('N'),__astroRush.S.aim,__astroRush.S.shot]);
  ok(at&&await page.evaluate(()=>__astroRush.S.aim==='N'&&!__astroRush.S.shot),'click a line to select a different spire without firing');
  await page.evaluate(()=>{const A=__astroRush;A.S.ship.alt=3;A.syncRP();A.refresh()});
  ok(!(await aim()).length,'no lines over the spires at ALT 3');
  await page.evaluate(()=>{const A=__astroRush;A.S.ship.alt=1;A.syncRP();A.refresh()});
  ok((await aim()).length===3,'lines resume after descending');
  ok((await rail()).zones===out.move.zones,'rail zones keep their size in the fire step');
  await page.evaluate(()=>__astroRush.panelView('log'));await page.waitForTimeout(300);ok((await rail()).zones===out.move.zones,'rail zones keep their size in the log view');
  await page.evaluate(()=>__astroRush.panelView('hud'));
  await page.evaluate(()=>{__astroRush.S.shot=true;__astroRush.refresh()});ok(!(await aim()).length,'lines hide once the shot is used');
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
