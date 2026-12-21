// Actual final-hit records drive the banner. Force fields and fuel have no unit.
const assert=require('node:assert/strict');
const {open,start}=require('./lib');
(async()=>{
 const phone=!!process.env.PHONE;
 const {browser,page,errors}=await open({q:'?debug&lite',hideDebug:true,
  viewport:phone?{width:390,height:844}:{width:1280,height:800},touch:phone});
 try{
  await start(page);
  for(const [cause,unit] of [['turret','turret'],['flak','flak'],['fighter','fighter'],['keeper','keeper'],
   ['field','ship'],['missile','overmind'],['overmind','overmind'],['fuel','ship']]){
   await page.evaluate(cause=>{
    const a=__astroRush,s=a.S,d=a.DBG;
    a.setOpt('motion',true);
    s.ship.y=cause==='keeper'?d.KEEP_Y-2:['overmind','missile','fuel'].includes(cause)?d.ZONE_Y+2:4;
    s.ship.hull=cause==='fuel'?2:1;s.ship.fuel=cause==='fuel'?0:9;
    a.syncRP();a.snapCamera();
    damage(1,'Test',true,cause==='field'?{name:'Force field'}:{name:cause,type:cause==='fuel'?'overmind':cause});
    s.phase='over';a.refresh();showDefeat(()=>{});
    document.getElementById('defeat').classList.add('done')
   },cause);
   assert.equal(await page.getAttribute('#defeat','data-unit'),unit);
   assert.equal(await page.isVisible('#defeat .dward'),unit==='overmind');
   if(unit!=='overmind'){
    await page.evaluate(()=>document.getElementById('dftUnit').decode());
    assert.equal(await page.getAttribute('#dftUnit','src'),'assets/defeat-'+unit+'.webp')
   }
   if(process.env.SHOT){
    await page.evaluate(()=>Promise.all(document.querySelector('#defeat').getAnimations({subtree:true})
     .filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished)));
    await page.screenshot({path:process.env.SHOT+'-'+cause+'.png'})
   }
   await page.evaluate(()=>{document.getElementById('defeat').hidden=true})
  }
  assert.deepEqual(errors,[]);
  console.log('Defeat portraits passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
