// Exercise the actual WebGL renderer and graphics profiles. Optional SHOT=/tmp/gl-.
const {open,start}=require('./lib');
const assert=require('node:assert/strict');
const shot=process.env.SHOT;
async function check(name,touch,lite){
 const {browser,page,errors}=await open({q:'?debug'+(lite?'&lite':''),touch,dpr:touch?3:1,
  viewport:touch?{width:390,height:844}:{width:1024,height:700},hideDebug:true,http:name==='touch'});   // touch reloads to read a saved setting (see lib.js)
 try{
  assert.equal(await page.evaluate(()=>__astroRush.graphicsMode),lite?'lite':touch?'standard':'full');
  await start(page);
  const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(__astroRush.gl())))));
  const g=await frame();console.log(name,g);
  assert.equal(g.deckPPC,lite?60:touch?72:96);
  assert.equal(g.shadows,!touch&&!lite);assert.equal(g.dpr,touch&&!lite?1.25:1);
  assert(!g.lost&&g.calls>0);
  if(touch||lite)assert.equal(g.mirror,null);
  else assert(g.mirror.every(v=>v>1&&v<=720));
  const capture=async n=>{if(shot)await page.screenshot({path:shot+name+'-'+n+'.png'})};
  await capture('launch');
  // Fly a real legal move and visit both special regions. Catch errors from
  // the wake, batched gate, shield shaders, palette changes and reduced motion.
  await page.evaluate(async()=>{
   const a=__astroRush,s=a.S;
   const dest=a.options().find(o=>o.y>s.ship.y&&o.a===s.ship.alt&&!o.ev.length);
   if(!dest)throw Error('Missing clear opening move');
   await a.doMove(dest);
   if(s.ship.x!==dest.x||s.ship.y!==dest.y)throw Error('Opening move failed')});
  for(const zone of ['ARENA_Y0','ZONE_Y']){
   await page.evaluate(zone=>{
    const a=__astroRush,s=a.S;
    a.setOpt('motion',zone==='ARENA_Y0');a.setOpt('cb',zone==='ARENA_Y0');
    s.ship.y=a.DBG[zone]+1;s.ship.x=4;s.ship.alt=s.plan=1;s.phase='move';s.thrust=s.left=3;
    a.syncRP();a.snapCamera();a.refresh()},zone);
   assert(!(await frame()).lost);await capture(zone)}

  if(touch){
   assert(await page.isHidden('#zV'));
   await page.tap('#menuBtn');await page.tap('#viewItem');
   assert(await page.isHidden('#menuList'));
   await page.tap('#zF');
  }else{await page.click('#zV');await page.click('#zF')}
  await page.click('#ovl [data-close]');await frame();
  assert(await page.evaluate(()=>__astroRush.freeLook().paused));
  assert(await page.evaluate(()=>[...document.querySelectorAll('.zbox button')].every(b=>b.getBoundingClientRect().left>=0)));
  const download=page.waitForEvent('download');
  await page.click('#zPhoto');const file=await download;
  assert.equal(file.suggestedFilename(),'astro-rush.png');assert.equal(await file.failure(),null);
  if(shot)await file.saveAs(shot+name+'-photo.png');
  if(touch){await page.setViewportSize({width:844,height:390});await frame();await capture('landscape')}
  await page.click('#zF');await page.waitForFunction(()=>!__astroRush.freeLook().on);
  assert.equal((await frame()).dpr,g.dpr);
  if(name==='touch'){
   // Exercise the game's context-loss listener and its saved preference on a fresh load.
   await page.evaluate(()=>document.querySelector('#cv').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
   assert.equal(await page.evaluate(()=>localStorage.getItem('astroRush.graphics')),'lite');
   await page.reload();await page.waitForFunction(()=>window.__astroRush?.S);
   assert(await page.evaluate(()=>__astroRush.lite&&__astroRush.gl().mirror===null))}
  assert.deepEqual(errors,[])
 }finally{await browser.close()}}
(async()=>{for(const [name,t,l] of [['lite',true,true],['touch',true,false],['full',false,false]])
 if(!process.argv[2]||process.argv.includes(name))await check(name,t,l)})().catch(e=>{console.error(e);process.exit(1)});
