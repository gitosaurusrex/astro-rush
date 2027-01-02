// The Overmind's laser beams and shields (v0.34.1) and its fan of three (v0.35.0): node overmindfx.js
// In the opening phase one spire warns of its whole fan (SW, S, SE): the spire whose line passes nearest the Skiff.
// The spires' crossfire looks and sounds like the Gatekeeper's laser beams: the crystal facing the warned line charges
// up (OCH), then the line fires as a laser beam (FX 'laser') and the crystal settles back. The shields no longer fly
// from spire to spire: a shield leaving a spire dismantles from the top, then the spire it moves to builds one up from
// the deck (SHB build levels, one kept sleeve per spire). A Pylon kill dismantles its shield; Reduce motion switches them
// at once. Since v0.42.2 a line stops at the first ground piece in its way (a test turret on I59 shelters I58) and
// runs on once that piece is destroyed. SHOT=<prefix> saves a frame mid-charge and one mid-build.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({clock:true,...(process.env.SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:process.env.LITE?{q:"?debug&lite",viewport:{width:900,height:600}}:{})});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 const setup=()=>page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;A.TUNE.liveRockets=0;
  for(const q of S.ents)if(['missile','fighter','turret','flak','radar','keeper'].includes(q.type))q.alive=false;
  const om=A.overmind;om.shields=[1,3];
  om.hp=4;om.down=[0];s.x=0;s.y=D.ZONE_Y;s.alt=1;s.fuel=20;s.hull=4;S.shot=true;S.phase='fire';S.thrust=0;S.left=0;S.plan=1;S.aim='N';A.syncRP();
  S.cf=A.rules.planVolley(s,om,S.ents,S.turn);window.charged=S.cf.map(l=>l.sec+l.d);A.refresh();return{n:S.cf.length,dirs:S.cf.map(l=>l.d).join(),on:S.cf.some(l=>l.hexes.some(([x,y])=>x===s.x&&y===s.y))}});
 out.fan=await page.evaluate(()=>{const A=__astroRush,D=A.DBG,r={};for(const[x,y]of[[3,D.ZONE_Y+1],[4,D.ZONE_Y],[0,D.ZONE_Y+3],[8,D.ZONE_Y+2]]){const ls=A.pickCrossfire(x,y,[1,3],1);r[x+','+y]=ls.map(l=>A.SPIRES[l.sec]+l.d).join(' ')}return r});
 ok(Object.values(out.fan).every(v=>{const p=v.split(' ');return p.length>=2&&new Set(p.map(q=>q[0])).size===1&&p.some(q=>/\dS$/.test(q))}),'at full health one open spire warns of its whole fan, straight line included ('+JSON.stringify(out.fan)+')');
 {const f=await setup();out.setup=f;ok(f.n===11&&!f.on,'four spires warn eleven on-board lines, the Skiff off it ('+JSON.stringify(f)+')')}
 await page.waitForFunction(()=>__astroRush.shieldSleeves()?.some(q=>q.vis));
 // Step the volley on a fixed clock. A slow software renderer can otherwise skip
 // the entire interval between crystal charge and laser discharge.
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+15000));
 out.idle=await page.evaluate(()=>({sleeves:__astroRush.shieldSleeves(),och:__astroRush.och}));
 ok(JSON.stringify(out.idle.sleeves.filter(q=>q.vis).map(q=>[q.sec,q.b]))==='[[1,1],[3,1]]','sleeves stand whole on spires B and D ('+JSON.stringify(out.idle.sleeves)+')');
 // the Overmind's turn: the line fires (you are off it), it moves its two shields where it said it would
 await page.evaluate(()=>{const A=__astroRush;const S=A.S,s=S.ship;S.df.n=2;S.df.py={at:0,t:9,next:0};for(const e of S.ents)if(e.boss)e.alive=false;window.went=A.bossAnswer({x:s.x,y:s.y,a:s.alt}).secs.slice().sort();A.doHold()});
 const went=await page.evaluate(()=>window.went),gone=[1,3].filter(i=>!went.includes(i)),come=went.filter(i=>![1,3].includes(i)),part=(q,l)=>l.some(i=>new RegExp('(^| )'+i+':0\\.\\d').test(q.sl));
 ok(went.length===2&&gone.length&&come.length,'the shields have somewhere to go: '+went);
 const tl=[];let shot1=false,shot2=false;
 for(let elapsed=0;elapsed<25000;elapsed+=80){const q=await page.evaluate(()=>{const A=__astroRush;return{t:0,ph:A.S.phase,busy:A.busy,och:Math.min(...window.charged.map(k=>A.och[k]||0)),laser:A.fxInfo().filter(f=>/^laser/.test(f)).length,shb:A.shb,sl:(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b).join(' '),sh:A.overmind.shields.join('')}});
  q.t=elapsed;tl.push(q);
  if(process.env.SHOT&&!shot1&&q.och>.6){shot1=true;await page.screenshot({path:process.env.SHOT+'-charge.png'})}
  if(process.env.SHOT&&!shot2&&Object.values(q.shb).some(b=>b>.3&&b<.8)&&part(q,come)){shot2=true;await page.screenshot({path:process.env.SHOT+'-build.png'})}
  if(q.ph==='move'&&!q.busy&&q.t>1500)break;await page.clock.fastForward(80)}
 await page.clock.resume();
 out.timeline=tl.map(q=>`${q.t} ${q.ph} och=${q.och.toFixed(2)} laser=${q.laser} sh=${q.sh} shb=${JSON.stringify(q.shb)} sleeves=[${q.sl}]`);
 const firstLaser=tl.findIndex(q=>q.laser>0);
 ok(tl.some(q=>q.och>.6&&q.laser===0),'all eleven crystals charge up together before they fire');
 ok(tl.some(q=>q.laser===11),'eleven laser beams fire in one volley');
 ok(firstLaser>=0,'the crossfire fires as a laser beam');
 ok(tl[tl.length-1].och===0,'the crystal settles back after the volley');
 ok(tl.some(q=>part(q,gone)),'a shield that leaves dismantles (part-built sleeve on '+gone+')');
 ok(tl.some(q=>part(q,come)),'a shield that arrives builds up (part-built sleeve on '+come+')');
 ok(!tl.some(q=>part(q,gone)&&part(q,come)),'it powers down first, then up (never both part-built at once)');
 const end=tl[tl.length-1];
 ok([...end.sh].sort().join()===went.join()&&end.sl===went.map(i=>i+':1').join(' ')&&!Object.keys(end.shb).length,'after the move: whole sleeves on the shielded spires only ('+end.sl+')');
 // a sector Pylon's kill dismantles one of the starting shields
 out.pylon=await page.evaluate(async()=>{const A=__astroRush,S=A.S,om=A.overmind;om.shields=[2,4];Object.assign(S.df,{shields:2,gens:0,n:2,py:null});S.ship.x=8;const g=S.ents.find(e=>e.type==='gen'&&!e.boss);g.alive=true;A.kill(g,true);
  const r={shields:om.shields.slice(),shb:A.shb};await new Promise(res=>setTimeout(res,250));r.mid=(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b);await new Promise(res=>setTimeout(res,900));r.end=(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b);return r});
 ok(JSON.stringify(out.pylon.shields)==='[2]'&&out.pylon.shb[4]>.9,'a Pylon kill starts dismantling the shield on E ('+JSON.stringify(out.pylon)+')');
 ok(out.pylon.end.join(' ')==='2:1','the dismantled sleeve is gone');
 // Reduce motion: the shields switch at once
 out.still=await page.evaluate(async()=>{const A=__astroRush,om=A.overmind;A.setOpt('motion',true);om.shields=[0,2];const t=performance.now();await A.setShields(om,[1,3]);
  const r={ms:Math.round(performance.now()-t),shb:A.shb,shields:om.shields.slice()};await new Promise(res=>setTimeout(res,200));r.sl=(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b).join(' ');A.setOpt('motion',false);return r});
 ok(out.still.ms<100&&!Object.keys(out.still.shb).length&&out.still.sl==='1:1 3:1','Reduce motion: the shields switch at once ('+JSON.stringify(out.still)+')');
 // v0.42.2: a crossfire line stops just before the first ground piece in its way (the piece's hex isn't on it). Spire I's straight line runs down column I
 // through a synthetic turret on I59. The real approach is empty.
 out.block=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind;A.setOpt('motion',false);
  const t={type:'turret',id:S.nextId++,x:8,y:D.ZONE_Y+1,zone:'C',alive:true,hp:1};S.ents.push(t);A.syncRP();om.shields=[0,2];om.down=[];om.hp=5;
  s.x=8;s.y=D.ZONE_Y;s.alt=0;s.hull=4;S.shot=true;S.phase='fire';S.thrust=0;S.left=0;S.plan=0;
  S.cf=A.pickCrossfire(s.x,s.y,A.closedSecs(om),1,S.ents);A.refresh();
  const I=S.cf.find(l=>l.sec===4&&l.d==='S'),onI=l=>l.hexes.some(([x,y])=>x===8&&y===D.ZONE_Y);
  return{sec:S.cf.map(l=>l.sec+l.d).join(' '),hexes:I&&I.hexes.map(p=>p.join(',')).join(' '),full:I&&I.full.length,stop:I&&I.stop&&I.stop.type,on:S.cf.some(onI),log:S.log.length}});
 ok(out.block.stop==='turret'&&out.block.hexes===`8,62 8,61 8,60 8,59`&&out.block.full===6&&!out.block.on,'spire I\'s straight line stops just before the turret on I59 (its hex not red), I58 behind it is off the line ('+JSON.stringify(out.block)+')');
 // the Overmind fires: no crossfire roll against the Skiff sheltered behind the turret (the turret itself still shoots)
 await page.waitForTimeout(300);out.warnMine=await page.evaluate(()=>__astroRush.ovInfo().beams||0);
 await page.evaluate(()=>{const A=__astroRush;A.S.log=[];A.clearRolls();A.forceRolls(6,3);A.doHold()});
 {const t0=Date.now();out.blockRip=0;out.edgeUp=await page.evaluate(()=>__astroRush.edge.on);while(Date.now()-t0<25000){const q=await page.evaluate(()=>({ph:__astroRush.S.phase,busy:__astroRush.busy,rip:__astroRush.fxInfo().filter(f=>/^rip/.test(f)).length,warn:__astroRush.ovInfo().beams||0}));out.blockRip=Math.max(out.blockRip,q.rip);out.warnLines=Math.max(out.warnLines||0,q.warn);if(q.ph==='move'&&!q.busy&&Date.now()-t0>1500)break;await page.waitForTimeout(40)}}
 ok(out.warnMine===0&&out.warnLines>0,'the warning lines show only in the Overmind\'s turn (yours '+out.warnMine+', its '+out.warnLines+')');
 // spire I's SW line leaves the zone's back end, so it ripples on the edge field when that is up; the stopped S line ripples too
 ok(out.blockRip>=(out.edgeUp?2:1),'the stopped line ends in a ripple, like a beam on the edge field ('+out.blockRip+' ripples, edge field '+(out.edgeUp?'up':'down')+')');
 out.blockFire=await page.evaluate(()=>{const S=__astroRush.S;return{hull:S.ship.hull,log:S.log.map(l=>l.m).filter(t=>/crossfire/i.test(t))}});
 ok(!out.blockFire.log.some(t=>/hits you|misses/.test(t)),'the sheltered Skiff takes no crossfire roll ('+JSON.stringify(out.blockFire)+')');
 // shoot the turret and the warned line runs on to its end, over the Skiff
 out.unblock=await page.evaluate(()=>{const A=__astroRush,S=A.S,D=A.DBG,om=A.overmind;om.shields=[0,2];S.cf=A.pickCrossfire(8,D.ZONE_Y,A.closedSecs(om),1,S.ents);
  const t=S.ents.find(e=>e.type==='turret'&&e.x===8&&e.y===D.ZONE_Y+1);const before=S.cf.some(l=>l.hexes.some(([x,y])=>x===8&&y===D.ZONE_Y));A.kill(t,false);A.refresh();
  const I=S.cf.find(l=>l.sec===4&&l.d==='S');return{before,after:S.cf.some(l=>l.hexes.some(([x,y])=>x===8&&y===D.ZONE_Y)),stop:I&&I.stop,n:I&&I.hexes.length}});
 ok(!out.unblock.before&&out.unblock.after&&out.unblock.stop===null&&out.unblock.n===6,'with the turret destroyed the line runs on over I58 ('+JSON.stringify(out.unblock)+')');
 out.errors=errors;out.fails=fails;console.log(JSON.stringify(out,null,1));await browser.close();process.exit(fails.length||errors.length?1:0)})();
