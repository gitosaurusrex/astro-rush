// The Overmind's laser beams and shields (v0.34.1) and its fan of three (v0.35.0): node overmindfx.js
// Each turn one spire warns of its whole fan (SW, S, SE): the spire whose line passes nearest the Skiff.
// The spires' crossfire looks and sounds like the Gatekeeper's laser beams: the crystal facing the warned line charges
// up (OCH), then the line fires as a laser beam (FX 'laser') and the crystal settles back. The shields no longer fly
// from spire to spire: a shield leaving a spire dismantles from the top, then the spire it moves to builds one up from
// the deck (SHB build levels, one kept sleeve per spire). A Pylon kill dismantles its shield; Reduce motion switches them
// at once. SHOT=<prefix> saves a frame mid-charge and one mid-build.
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open(process.env.SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:{});
 await start(page,'solo');
 await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 const setup=()=>page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG;A.TUNE.liveRockets=0;
  for(const q of S.ents)if(['missile','fighter','turret','flak','radar','keeper'].includes(q.type))q.alive=false;
  const om=A.overmind;om.shields=[1,3];om.down=[];
  s.x=3;s.y=D.ZONE_Y+1;s.alt=1;s.fuel=20;s.hull=4;S.shot=true;S.phase='fire';S.thrust=0;S.left=0;S.plan=1;S.aim='N';A.syncRP();
  S.cf=A.crossLines(A.closedSecs(om)).filter(l=>l.sec===2);A.refresh();return{n:S.cf.length,dirs:S.cf.map(l=>l.d).join(),on:S.cf.some(l=>l.hexes.some(([x,y])=>x===s.x&&y===s.y))}});
 out.fan=await page.evaluate(()=>{const A=__astroRush,D=A.DBG,r={};for(const[x,y]of[[3,D.ZONE_Y+1],[4,D.ZONE_Y],[0,D.ZONE_Y+3],[8,D.ZONE_Y+2]]){const ls=A.pickCrossfire(x,y,[1,3],1);r[x+','+y]=ls.map(l=>A.SPIRES[l.sec]+l.d).join(' ')}return r});
 ok(Object.values(out.fan).every(v=>{const p=v.split(' ');return p.length>=2&&new Set(p.map(q=>q[0])).size===1&&p.some(q=>/\dS$/.test(q))}),'each turn one open spire warns of its whole fan, straight line included ('+JSON.stringify(out.fan)+')');
 {const f=await setup();out.setup=f;ok(f.n===3&&f.dirs==='SW,S,SE'&&!f.on,'spire E warns of its fan of three, the Skiff off it ('+JSON.stringify(f)+')')}
 await page.waitForTimeout(600);
 out.idle=await page.evaluate(()=>({sleeves:__astroRush.shieldSleeves(),och:__astroRush.och}));
 ok(JSON.stringify(out.idle.sleeves.filter(q=>q.vis).map(q=>[q.sec,q.b]))==='[[1,1],[3,1]]','sleeves stand whole on spires B and D ('+JSON.stringify(out.idle.sleeves)+')');
 // the Overmind's turn: the line fires (you are off it), the shield die rolls 6 (move right)
 await page.evaluate(()=>{const A=__astroRush;A.clearRolls();A.forceRolls(6);A.doHold()});
 const tl=[];let shot1=false,shot2=false;const t0=Date.now();
 while(Date.now()-t0<25000){const q=await page.evaluate(()=>{const A=__astroRush;return{t:0,ph:A.S.phase,busy:A.busy,och:Math.min(A.och['2SW']||0,A.och['2S']||0,A.och['2SE']||0),laser:A.fxInfo().filter(f=>/^laser/.test(f)).length,shb:A.shb,sl:(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b).join(' '),sh:A.overmind.shields.join('')}});
  q.t=Date.now()-t0;tl.push(q);
  if(process.env.SHOT&&!shot1&&q.och>.6){shot1=true;await page.screenshot({path:process.env.SHOT+'-charge.png'})}
  if(process.env.SHOT&&!shot2&&Object.values(q.shb).some(b=>b>.3&&b<.8)&&q.sh==='24'&&/2:0\.[3-7]/.test(q.sl)){shot2=true;await page.screenshot({path:process.env.SHOT+'-build.png'})}
  if(q.ph==='move'&&!q.busy&&q.t>1500)break;await page.waitForTimeout(60)}
 out.timeline=tl.map(q=>`${q.t} ${q.ph} och=${q.och.toFixed(2)} laser=${q.laser} sh=${q.sh} shb=${JSON.stringify(q.shb)} sleeves=[${q.sl}]`);
 const firstLaser=tl.findIndex(q=>q.laser>0);
 ok(tl.some(q=>q.och>.6&&q.laser===0),'all three crystals charge up together before they fire');
 ok(tl.some(q=>q.laser===3),'three laser beams fire in one volley');
 ok(firstLaser>=0,'the crossfire fires as a laser beam');
 ok(tl[tl.length-1].och===0,'the crystal settles back after the volley');
 ok(tl.some(q=>/(^| )1:0\.\d/.test(q.sl)),'the shield leaving spire B dismantles (part-built sleeve on B)');
 ok(tl.some(q=>/(^| )2:0\.\d/.test(q.sl)),'the shield arriving on spire C builds up (part-built sleeve on C)');
 ok(!tl.some(q=>/(^| )2:0\.\d/.test(q.sl)&&/(^| )1:0\.\d/.test(q.sl)),'it powers down first, then up (never both part-built at once)');
 const end=tl[tl.length-1];
 ok(end.sh==='24'&&end.sl==='2:1 4:1'&&!Object.keys(end.shb).length,'after the move: whole sleeves on C and E only ('+end.sl+')');
 // a Pylon kill dismantles its shield
 out.pylon=await page.evaluate(async()=>{const A=__astroRush,S=A.S,om=A.overmind;om.shields=[2,4];S.ship.x=8;const g=S.ents.find(e=>e.type==='gen');g.alive=true;A.kill(g,true);
  const r={shields:om.shields.slice(),shb:A.shb};await new Promise(res=>setTimeout(res,250));r.mid=(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b);await new Promise(res=>setTimeout(res,900));r.end=(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b);return r});
 ok(JSON.stringify(out.pylon.shields)==='[2]'&&out.pylon.shb[4]>.9,'a Pylon kill starts dismantling the shield on E ('+JSON.stringify(out.pylon)+')');
 ok(out.pylon.end.join(' ')==='2:1','the dismantled sleeve is gone');
 // Reduce motion: the shields switch at once
 out.still=await page.evaluate(async()=>{const A=__astroRush,om=A.overmind;A.setOpt('motion',true);om.shields=[0,2];const t=performance.now();await A.slideShields(om,1);
  const r={ms:Math.round(performance.now()-t),shb:A.shb,shields:om.shields.slice()};await new Promise(res=>setTimeout(res,200));r.sl=(A.shieldSleeves()||[]).filter(q=>q.vis).map(q=>q.sec+':'+q.b).join(' ');A.setOpt('motion',false);return r});
 ok(out.still.ms<100&&!Object.keys(out.still.shb).length&&out.still.sl==='1:1 3:1','Reduce motion: the shields switch at once ('+JSON.stringify(out.still)+')');
 out.errors=errors;out.fails=fails;console.log(JSON.stringify(out,null,1));await browser.close();process.exit(fails.length||errors.length?1:0)})();
