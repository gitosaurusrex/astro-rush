// The Skiff turns to face the target you choose in both boss fights (v0.53.0), and the way it is about to fly before a
// move there (v0.53.9): node facing.js [overmind gatekeeper flight]
// It lands straight in each fight with ?debug&near&fight=, on a paused page clock, and samples the heading every 20 ms.
// Set SHOT=<prefix> to save a still of each fight before, during and after a turn.
const {open}=require('./lib');
(async()=>{const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)},errs=[];
 const deg=v=>Math.round(v*180/Math.PI),near=(a,b,t=2)=>Math.abs(((a-b)%360+540)%360-180)<=t;
 const pick=process.argv.slice(2),all=['overmind','gatekeeper','flight'],want=pick.length?pick:all;
 const flight=async()=>{
  const {browser,page,errors}=await open({clock:true,q:'?debug&near&fuel=30&fight=overmind',viewport:{width:640,height:420}});errs.push(errors);
  const o=out.flight={},run=ms=>page.clock.runFor(ms);
  await page.waitForFunction(()=>__astroRush.S.ship.fuel===30&&!__astroRush.busy&&__astroRush.S.phase==='move');
  await page.clock.pauseAt(await page.evaluate(()=>Date.now())+3000);await run(600);
  /* the plan, without the board: headings and banks in degrees, left positive, from a nose facing up the board */
  o.plan=await page.evaluate(()=>{const F=(path,x,y,a,from=0)=>{const t=__astroRush.attPlan(path,x,a),h=__astroRush.flyPlan(path,x,y,from,t);
    return h&&{h:h.map(v=>Math.round(v*180/Math.PI)),b:t.map(q=>Math.round(q.b*180/Math.PI)),y:t.map(q=>q.y)}};
   return{back:F([[4,59,1],[4,58,1]],4,60,1),side:F([[5,60,1],[6,60,1],[7,60,1],[8,60,1]],4,60,1),bend:F([[4,61,1],[4,62,1],[5,62,1]],4,60,1),
    climbFirst:F([[4,60,2],[3,59,2]],4,60,1),climb:F([[4,60,2],[4,60,3]],4,60,1),hold:F([],4,60,1),fromBehind:F([[3,59,1]],4,60,1,Math.PI)}});
  const P=o.plan,turn=h=>h.slice(1).map((v,i)=>Math.abs(((v-h[i])%360+540)%360-180));
  ok(P.back.h.every(v=>Math.abs(v)===180)&&P.back.b.every(v=>v===0),'a move straight back faces back, with no bank');
  ok(P.side.h.every(v=>near(v,-90,12))&&Math.max(...turn(P.side.h))<=12,'a sideways zigzag is flown as one line');ok(P.side.b.every(v=>v<-20),'and banks right, the side it turned to');
  ok(P.bend.h[0]===0&&P.bend.h[2]<P.bend.h[1]&&P.bend.h[1]<0&&Math.max(...turn(P.bend.h))<40,'a bend is flown as a curve');
  ok(P.climbFirst.h[0]===P.climbFirst.h[1]&&P.climbFirst.h[0]>90,'a climb before the move already faces the way it goes');
  ok(P.climb===null&&P.hold===null,'a climb in place or a hold has no heading');ok(P.fromBehind.b[0]<0,'facing back, a move to board left is a turn to its right');
  ok(Object.values(P).every(q=>!q||q.y.every(v=>v===0)),'no extra yaw on top of the heading');
  /* in the fight: each move starts from the same hex, two below the middle spire */
  const look=()=>page.evaluate(()=>{const A=__astroRush,a=A.att,S=A.S,p=A.screenOf('ship'),c=A.cellScreen(S.ship.x,S.ship.y);return{f:a.face*180/Math.PI,go:a.go,phase:S.phase,x:p.x,y:p.y,sx:S.ship.x,sy:S.ship.y,busy:A.busy}});
  const from=await page.evaluate(()=>({x:__astroRush.S.ship.x,y:__astroRush.S.ship.y}));
  const reset=async(shot=false)=>{await page.evaluate(([f,shot])=>{const A=__astroRush,S=A.S,s=S.ship;s.x=f.x;s.y=f.y;s.alt=S.plan=1;s.fuel=30;s.hull=4;S.cf=[];S.shot=shot;S.phase='move';S.thrust=S.left=3;S.aim='N';Object.assign(A.att,{go:null,face:0,spin:0,bank:0,pitch:0});
    for(const e of S.ents)if(e.type!=='overmind')e.alive=false;A.syncRP();A.refresh()},[from,shot]);await run(300)};
  const go=(dx,dy,a=1)=>page.evaluate(([x,y,a])=>{const A=__astroRush;A.S.plan=a;const o=A.options().find(o=>o.x===x&&o.y===y&&o.a===a);if(o)A.doMove(o);return!!o},[from.x+dx,from.y+dy,a]);
  const fly=async(n,max=90)=>{const a=[await look()];for(let i=0;i<max;i++){await run(20);a.push(await look());if(!a.at(-1).busy&&a.at(-1).phase==='fire')break}o[n]={ms:(a.length-1)*20};return a};
  /* straight back: the nose comes round first, then it lifts off, then it turns to the target */
  await reset();ok(await go(0,-2),'the move back is in reach');let a=await fly('back');
  let t=a.findIndex(v=>Math.hypot(v.x-a[0].x,v.y-a[0].y)>3);Object.assign(o.back,{liftMs:t*20,atLift:Math.round(a[t].f),end:Math.round(a.at(-1).f)});
  ok(near(a[t].f,180,22),'the nose is round before it lifts off');ok(t*20>=200&&t*20<=440,`and the wait is short (${t*20} ms)`);ok(near(a.at(-1).f,180,3),'it flies nose first');
  await run(700);ok(near((await look()).f,0),'then it faces the target auto-aim took');
  /* sideways: no swing from hex to hex */
  await reset();await go(2,0);a=await fly('side');t=a.findIndex(v=>v.sx!==from.x);const w=a.slice(t).map(v=>v.f);o.side.swing=Math.round(Math.max(...w)-Math.min(...w));
  ok(near(a.at(-1).f,-90,14)&&o.side.swing<=35,'it flies sideways nose first, without swinging');
  /* a climb in place keeps the nose on the target */
  await reset();await go(0,0,2);a=await fly('climb');ok(a.every(v=>near(v.f,0,1)),'a climb in place keeps its heading');
  /* no target where it lands: it stays the way it flew */
  await reset();await page.evaluate(()=>{const o=__astroRush.S.ents.find(e=>e.type==='overmind');o.was=o.down.slice();o.down=[0,1,2,3,4]});await go(-2,-1);await fly('noTarget');await run(400);a=await look();o.noTarget.f=Math.round(a.f);
  ok(near(a.f,90,45)&&a.go!=null,'with no target in line it keeps the heading it flew');await page.evaluate(()=>{const o=__astroRush.S.ents.find(e=>e.type==='overmind');o.down=o.was;delete o.was});
  /* Reduce motion: round at once, and no wait */
  await page.evaluate(()=>__astroRush.setOpt('motion',true));await reset();await go(0,-2);a=await fly('reduced');ok(near(a[2].f,180,1),'Reduce motion turns at once');ok(a.length*20<=o.back.ms-150,'and lifts off without a wait');
  await page.evaluate(()=>__astroRush.setOpt('motion',false));
  /* the shot already spent: the nose stays the way it flew through the Overmind's turn, then finds its target */
  await reset(true);await go(0,-2);const held=[];let n=0;
  while(n++<400){await run(40);const v=await look();if(v.phase==='move'&&!v.busy)break;if(v.sy===from.y-2)held.push(v.f)}
  o.spent={samples:held.length,turn:n};ok(held.length>3&&held.every(v=>near(v,180,22)),'with the shot spent it holds its heading through the enemy turn');
  await run(100);a=await look();ok(a.go===null,'and faces its target when the next turn starts');
  await browser.close()};
 await Promise.all(want.map(async boss=>{if(boss==='flight')return flight();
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
