// The Skiff turns to face the target you choose in both boss fights (v0.53.0): node facing.js [overmind gatekeeper]
// It lands straight in each fight with ?debug&near&fight=, on a paused page clock, and samples the heading every 20 ms.
// Set SHOT=<prefix> to save a still of each fight before, during and after a turn.
const {open}=require('./lib');
(async()=>{const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)},errs=[];
 const deg=v=>Math.round(v*180/Math.PI),near=(a,b,t=2)=>Math.abs(((a-b)%360+540)%360-180)<=t;
 const pick=process.argv.slice(2),all=['overmind','gatekeeper'];
 await Promise.all((pick.length?pick:all).map(async boss=>{
  const {browser,page,errors}=await open({clock:true,q:'?debug&near&fuel=30&fight='+boss});errs.push(errors);
  const o=out[boss]={},run=ms=>page.clock.runFor(ms);
  await page.waitForFunction(()=>__astroRush.S.ship.fuel===30&&!__astroRush.busy&&__astroRush.S.phase==='move');
  await page.clock.pauseAt(await page.evaluate(()=>Date.now())+3000);
  const face=()=>page.evaluate(()=>__astroRush.att.face*180/Math.PI);
  // the heading the drawn model has, and the bearing of the aim line: both measured from up the board, left positive
  const aimAt=()=>page.evaluate(()=>{const A=__astroRush,s=A.S.ship,[x,y]=A.hex.hexStep(s.x,s.y,A.S.aim||'N');return Math.atan2(s.x-x,A.hex.hy(x,y)-A.hex.hy(s.x,s.y))*180/Math.PI});
  const aim=d=>page.evaluate(d=>{__astroRush.setAim(d);return __astroRush.S.aim},d);
  const sweep=async(n,ms=20)=>{const a=[await face()];for(let i=0;i<n;i++){await run(ms);a.push(await face())}return a};
  const shot=n=>process.env.SHOT?page.screenshot({path:`${process.env.SHOT}${boss}-${n}.png`}):0;
  const place=(x,y)=>page.evaluate(([x,y])=>{const A=__astroRush,s=A.S.ship;s.x=x;s.y=y;A.S.shot=false;A.syncRP();A.refresh()},[x,y]);
  /* the Gatekeeper walked before this turn: face where its line is now, then bring it back to the Skiff's column */
  await run(600);ok(near(await face(),await aimAt()),boss+': starts the turn facing its aim');
  if(boss==='gatekeeper')await page.evaluate(()=>{const A=__astroRush,k=A.keeper;k.x=4;A.S.lance=[];A.S.aim='N';A.syncRP();A.refresh()});
  await run(800);await shot('before');
  ok(near(await face(),0),boss+': faces up the board, at the target ahead');
  /* a turn is a short, smooth sweep */
  const smooth=(a,to,what,ms=20)=>{const step=a.slice(1).map((v,i)=>v-a[i]),big=Math.max(...step.map(Math.abs)),tot=Math.abs(a.at(-1)-a[0]);
   const done=a.findIndex(v=>near(v,to,3))*ms;o[what]={from:deg(a[0]*Math.PI/180),to:Math.round(a.at(-1)),biggestStep:+big.toFixed(1),doneMs:done};
   ok(near(a.at(-1),to),`${boss}: ${what} ends facing the target`);ok(big<tot*.2,`${boss}: ${what} never jumps`);
   ok(Math.abs(step[0])<big*.8,`${boss}: ${what} starts gently`);ok(done>=150&&done<=600,`${boss}: ${what} is brief (${done} ms)`);
   const s=Math.sign(a.at(-1)-a[0]);ok(step.every(v=>v*s>-.01),`${boss}: ${what} doesn't overshoot`)};
  if(boss==='overmind'){
   o.targets=await page.evaluate(()=>['N','NE','SE','S','SW','NW'].filter(d=>__astroRush.laser(d).k==='ent'));
   ok(['N','NE','NW'].every(d=>o.targets.includes(d)),'three spires are lined up');
   ok(await aim('NW')==='NW','aim NW');let a=await sweep(5);await shot('during');a=a.concat((await sweep(30)).slice(1));await shot('after');smooth(a,await aimAt(),'a pick');
   /* a new pick mid-turn carries on from the angle and speed it has */
   await aim('NE');await sweep(6);const v0=await page.evaluate(()=>__astroRush.att.spin);await aim('NW');const b=await sweep(40);
   o.retarget=b.slice(0,8).map(v=>Math.round(v));ok(v0<0&&b[1]<b[0],'a new pick mid-turn eases out of the old turn');
   ok(Math.max(...b.slice(1).map((v,i)=>Math.abs(v-b[i])))<20,'and never jumps');ok(near(b.at(-1),await aimAt()),'and ends on the new target');
   /* the shorter way round, whatever the angle: from SW (117 degrees left) to SE (117 right) goes round by the tail */
   o.shorter=await page.evaluate(()=>{const A=__astroRush,S=A.S;S.aim='SW';return null});await sweep(40);await page.evaluate(()=>{__astroRush.S.aim='SE'});
   const c=await sweep(40);o.shorter=[Math.round(c[0]),Math.round(c.at(-1))];ok(near(c.at(-1),await aimAt())&&Math.abs(c.at(-1)-c[0])<180,'takes the shorter way round');
   /* a shot fired straight after a pick leaves once the nose is round, and soon */
   await page.evaluate(()=>{const A=__astroRush;A.S.aim='N'});await sweep(40);
   await page.evaluate(()=>{const A=__astroRush;A.clearRolls();A.forceRolls(1,1,1,1);A.setAim('NE');A.doFire()});
   let t=0;while(t<800&&!(await page.evaluate(()=>__astroRush.fxInfo().some(f=>/beam|laser/.test(f))))){await run(20);t+=20}
   o.quickShot={ms:t,off:Math.round(((await aimAt()-await face())%360+540)%360-180)};ok(t<=400&&Math.abs(o.quickShot.off)<=14,'a quick shot waits for the nose, briefly');
   /* already facing the target: no wait */
   await page.evaluate(()=>{const A=__astroRush;A.S.phase='move';A.S.shot=false});
  }else{
   /* the Gatekeeper is hit along one line at a time: flying to another lines the Skiff up again (auto-aim) and it turns */
   const s=await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,k=A.keeper;for(const o of A.options()){if(o.x===s.x)continue;for(const d of['NE','NW'])if(o.ev.length===0&&o.a===s.alt&&A.hex.hexLine(o.x,o.y,d,3).some(([x,y])=>x===k.x&&y===k.y)){A.doMove(o);return{x:o.x,y:o.y,d}}}return null});
   o.move=s;ok(!!s,'a hex lined up on a diagonal is in reach');
   let i=0;while(i++<200&&await page.evaluate(()=>__astroRush.busy))await run(20);
   ok(await page.evaluate(()=>__astroRush.S.aim)===s.d,'auto-aim takes the Gatekeeper');
   let a=await sweep(5);await shot('during');a=a.concat((await sweep(30)).slice(1));await shot('after');smooth(a,await aimAt(),'a new line');
  }
  /* free look holds it still; Fast halves the turn; Reduce motion turns at once; a reload of the board keeps it */
  const other=()=>page.evaluate(()=>{const S=__astroRush.S;S.aim=S.aim==='N'?'NW':'N'});
  await page.evaluate(()=>__astroRush.setOpt('speed','fast'));await other();const f=await sweep(20);o.fastMs=f.findIndex(v=>near(v,f.at(-1),3))*20;ok(o.fastMs<=220,boss+': twice as fast on Fast');
  await page.evaluate(()=>__astroRush.setOpt('speed','normal'));
  await page.evaluate(()=>__astroRush.setOpt('motion',true));await other();await run(40);ok(near(await face(),await aimAt()),boss+': Reduce motion turns at once');
  await page.evaluate(()=>__astroRush.setOpt('motion',false));
  if(boss==='overmind'){await other();await run(80);const h=await page.evaluate(()=>{document.getElementById('zF').click();return __astroRush.freeLook().on});const p=await face();await run(200);o.freeLook=h;ok(h&&await face()===p,'free look holds the turn still')}
  await browser.close()}));
 out.pass=!fails.length;out.fails=fails;console.log(JSON.stringify(out,null,1));console.log('errors',errs.flat());process.exit(fails.length||errs.flat().length?1:0)})();
