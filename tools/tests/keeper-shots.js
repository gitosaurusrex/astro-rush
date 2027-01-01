// README gallery. Capture the same encounter from the player camera and Free Look.
const {open,start,ROOT}=require('./lib');
const {join}=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const {browser,page,errors}=await open({q:'?debug&full',hideDebug:true,viewport:{width:1320,height:820},dpr:1});
 const file=name=>join(ROOT,'assets','screenshot-gatekeeper-'+name+'.png');
 try{
  await start(page);
  await page.waitForFunction(()=>!__astroRush.busy);
  await page.evaluate(async()=>{
   const a=__astroRush,s=a.S;
   Object.assign(s.ship,{x:4,y:a.DBG.KEEP_Y-3,alt:1,fuel:18});
   Object.assign(s,{phase:'move',turn:12,thrust:3,roll:3,left:3,plan:1,shot:false,cf:[],lance:[]});
   for(const e of s.ents)if(e.type==='fighter')e.alive=false;
   a.syncRP();a.snapCamera();a.raiseEdge(a.DBG.ARENA_Y0);
   s.posts=[];s.lance=a.lanceLines(6).map(l=>({...l,x:6}));Object.assign(a.keeper,{x:4,step:6});a.S.shot=true;await a.keeperPhase();   // plasma flares from its last stomp, two columns over
   Object.assign(a.keeper,{x:4,step:3,sh:0});s.lance=a.rules.DiceFree.stomps({W:9,...a.rules},4,s.ship,s.ents,s.cells,s.posts);s.shot=false;a.syncRP();   // its lines from the middle
   const py=s.ents.find(e=>e.alive&&e.boss==='gk');if(py)a.kill(py,true);   // you've just destroyed its Pylon, so its crystals are open
   a.setAim('N');a.refresh()
  });
  await page.waitForFunction(()=>document.getElementById('toast').hasAttribute('data-off'));
  await page.waitForTimeout(2500);
  assert(await page.evaluate(()=>__astroRush.S.lance.length===3&&__astroRush.canFire()));
  await page.screenshot({path:file('arena')});
  await page.evaluate(()=>{__astroRush.setOpt('hints',false);document.getElementById('zF').click()});
  await page.waitForFunction(()=>__astroRush.freeLook().on);
  await page.evaluate(()=>__astroRush.freeLook({t:[4.5,.35,-33.45],az:1.03,el:.43,d:7.3}));
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const download=page.waitForEvent('download');
  await page.click('#zPhoto');
  await (await download).saveAs(file('rail'));
  assert.deepEqual(errors,[]);
  console.log('Gatekeeper, three warnings, live target and close-up photo captured.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
