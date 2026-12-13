// The Somersault and the fire-before-you-move hint (v0.23.0): node somersault.js
// Outside the approach zone the End turn slot reads Somersault; with 2 thrust it loops the Skiff back to the same hex and
// altitude for 1 fuel (Space or the button), a roll of 1 greys it out and only toasts, a loop from ALT 3 goes through
// ALT 2, a force field at the loop's top altitude costs a shield, clicking the Skiff offers "Somersault · 2 thrusts",
// and inside the zone the slot still reads Hold position. Then a missed shot: the next turn's Fire ray pulses and a
// toast says to fire again before moving, and the retry hits. SHOT=<prefix> saves a frame from the middle of the loop.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open(process.env.SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:{});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 // park the Skiff at ALT 0 right in front of a fuel pod, with nothing else around
 const park=(alt,thrust)=>page.evaluate(([alt,thrust])=>{const A=__astroRush,S=A.S,s=S.ship;
  for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type))q.alive=false;
  const e=S.ents.find(e=>e.type==='fuel'&&e.alive&&e.y>=A.DBG.OUTER_Y+3&&e.y<A.DBG.INNER_Y&&!S.cells[e.y-1][e.x].w&&!S.cells[e.y-1][e.x].f&&!S.ents.some(q=>q.alive&&q!==e&&q.x===e.x&&q.y===e.y-1));
  s.x=e.x;s.y=e.y-1;s.alt=alt;s.fuel=12;s.hull=4;S.shot=false;S.phase='move';S.thrust=thrust;S.plan=alt;S.cf=[];A.syncRP();A.refresh();
  return{pod:e.id,at:[e.x,e.y]}},[alt,thrust]);
 const ui=()=>page.evaluate(()=>{const A=__astroRush,s=A.S.ship,h=document.getElementById('hold'),f=document.getElementById('fire');
  return{hold:h.textContent,holdOn:!h.disabled,firePulse:f.classList.contains('pulse'),fireOn:!f.disabled,at:[s.x,s.y,s.alt],fuel:s.fuel,hull:s.hull,phase:A.S.phase,toast:document.getElementById('toast').hasAttribute('data-off')?'':document.getElementById('toast').textContent}});
 const idle=()=>page.waitForFunction(()=>!__astroRush.busy&&['move','fire'].includes(__astroRush.S.phase),null,{timeout:30000});
 const pod=await park(0,3);out.pod=pod;
 out.ready=await ui();ok(out.ready.hold==='Somersault'&&out.ready.holdOn,'button reads Somersault and is live with 3 thrust');
 ok(out.ready.firePulse,'Fire ray pulses when lined up in the move step');
 out.popup=await page.evaluate(()=>__astroRush.choicesFor({ship:true}).map(a=>a.t));ok(out.popup.includes('Somersault · 2 thrusts'),'Skiff pop-up offers Somersault');
 // Space loops; catch a frame in the middle
 await page.keyboard.press('Space');await page.waitForTimeout(260);
 out.mid=await page.evaluate(()=>__astroRush.loopFx);ok(out.mid.k>0&&out.mid.k<1&&out.mid.dir===1,'loop animates up and over');
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-loop.png'});
 await idle();out.after=await ui();
 ok(out.after.at[0]===out.ready.at[0]&&out.after.at[1]===out.ready.at[1]&&out.after.at[2]===0,'back on the same hex and altitude');
 ok(out.after.fuel===out.ready.fuel-1,'costs 1 fuel');ok(out.after.phase==='fire'&&out.after.fireOn,'still lined up in the shoot step');
 out.log=await page.evaluate(()=>(__astroRush.S.log.find(l=>/Somersault/.test(l.m))||{}).m);ok(!!out.log,'logged');
 // a roll of 1: greyed out, Space only toasts
 await park(0,1);out.one=await ui();ok(out.one.hold==='Somersault'&&!out.one.holdOn,'greyed out on 1 thrust');
 await page.keyboard.press('Space');await page.waitForTimeout(150);out.oneAfter=await ui();
 ok(out.oneAfter.phase==='move'&&/needs 2 thrust/.test(out.oneAfter.toast),'a roll of 1 only explains');
 // from ALT 3 the loop goes down through ALT 2; a force field there costs a shield
 await park(3,3);out.top=await page.evaluate(()=>{const A=__astroRush,s=A.S.ship;A.S.cells[s.y][s.x].f|=1<<2;A.refresh();const o=A.loopOpt();return{top:o.top,ev:o.ev.map(e=>e.k)}});
 ok(out.top.top===2&&out.top.ev.includes('zap'),'ALT 3 loops through ALT 2 and sees the force field');
 await page.evaluate(()=>__astroRush.doHold());await idle();out.zapped=await ui();ok(out.zapped.hull===3&&out.zapped.at[2]===3,'force field costs 1 shield, back at ALT 3');
 await page.evaluate(()=>{const A=__astroRush,s=A.S.ship;A.S.cells[s.y][s.x].f&=~(1<<2)});
 // inside the approach zone the slot is Hold position
 out.zone=await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship;s.x=4;s.y=A.DBG.ZONE_Y+1;s.alt=1;S.phase='move';S.thrust=3;S.plan=1;S.shot=false;A.syncRP();A.refresh();return{hold:document.getElementById('hold').textContent,loop:A.loopOpt()}});
 ok(out.zone.hold==='Hold position'&&out.zone.loop===null,'zone keeps Hold position, no Somersault');
 // a miss, then the next turn: pulse + toast, and the retry from the same hex
 await park(0,3);await page.evaluate(async()=>{const A=__astroRush;A.S.phase='fire';A.refresh();A.forceRolls(1);await A.doFire()});
 await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:30000});await page.waitForTimeout(400);
 out.retry=await ui();ok(out.retry.firePulse&&/fire again before you move/.test(out.retry.toast),'after a miss: pulse and toast');
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-retry.png'});
 out.hit=await page.evaluate(async id=>{const A=__astroRush;A.forceRolls(6);await A.doFire();return{podAlive:A.S.ents.find(e=>e.id===id).alive,phase:A.S.phase}},pod.pod);
 ok(!out.hit.podAlive&&out.hit.phase==='move','the retry before moving hits and the move step stays open');
 out.pass=!fails.length;out.fails=fails;console.log(JSON.stringify(out,null,1));console.log('errors',errors);await browser.close();process.exit(fails.length||errors.length?1:0)})();
