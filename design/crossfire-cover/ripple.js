// The ripple frame for v0.42.2: node ripple.js <repo root> <out.png> (AGE=<ms> picks the ripple's age). Fake clock, no gameplay:
// jumps to the Skiff on I57 behind the turret on I58 and steps the Overmind's turn until the stopped beam ripples.
const root=process.argv[2],out=process.argv[3];
const {open,start}=require(root+'/tools/tests/lib');
(async()=>{const {browser,page,errors}=await open({viewport:{width:1280,height:800},dpr:2,hideDebug:true,clock:true});
 await page.addInitScript(()=>{});
 await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind;A.TUNE.liveRockets=0;
  for(const q of S.ents)if(['missile','fighter'].includes(q.type))q.alive=false;om.shields=[0,2];om.down=[];
  s.x=8;s.y=D.ZONE_Y;s.alt=0;s.hull=4;s.fuel=16;S.shot=true;S.phase='fire';S.thrust=0;S.left=0;S.plan=0;A.syncRP();
  S.cf=A.pickCrossfire(s.x,s.y,A.closedSecs(om),1,S.ents);A.snapCamera();A.refresh()});
 await page.waitForTimeout(3500);
 const t=await page.evaluate(()=>Date.now());await page.clock.pauseAt(t+3000);
 await page.evaluate(()=>{window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),16)});
 await page.evaluate(()=>{const A=__astroRush;A.clearRolls();A.forceRolls(1,3);{A.doHold()}});
 let n=0;for(let i=0;i<300;i++){await page.clock.runFor(40);const r=await page.evaluate(()=>__astroRush.fxInfo());const rip=r.filter(f=>/^rip/.test(f));
  if(rip.length&&+rip[0].split(':')[1]>=Number(process.env.AGE||250)){await page.screenshot({path:out});console.log(r);n=1;break}}
 console.log(n,JSON.stringify(errors));await browser.close()})();
