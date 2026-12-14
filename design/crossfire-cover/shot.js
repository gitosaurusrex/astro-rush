// Before/after picture for v0.42.1: node shot.js <repo root> <out.png>, run with ASTRO_VENDOR as in tools/tests/README.md. Jumps straight to the
// approach zone (Skiff on I57 behind the turret on I58, spires A and E shielded so spire I aims its fan); no gameplay.
const root=process.argv[2],out=process.argv[3];
const {open,start}=require(root+'/tools/tests/lib');
(async()=>{const {browser,page,errors}=await open({viewport:{width:1280,height:800},dpr:2,hideDebug:true});
 await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move');
 await page.evaluate(()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind;A.TUNE.liveRockets=0;
  for(const q of S.ents)if(['missile','fighter'].includes(q.type))q.alive=false;om.shields=[0,2];om.down=[];
  s.x=8;s.y=D.ZONE_Y;s.alt=0;s.hull=4;s.fuel=16;S.shot=false;S.phase='move';S.thrust=1;S.left=1;S.plan=0;A.syncRP();
  S.cf=A.pickCrossfire(s.x,s.y,A.closedSecs(om),1,S.ents);A.snapCamera();A.refresh();A.raiseEdge(D.ZONE_Y)});
 await page.waitForTimeout(3500);
 await page.screenshot({path:out});console.log(JSON.stringify(errors));await browser.close()})();
