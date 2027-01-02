// Check the published illustrations without overwriting them. --render-title also exports the old 3D studies.
const {open}=require('./lib');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');

async function check(phone){
 const viewport=phone?{width:390,height:844}:{width:1366,height:768};
 const {browser,page,errors}=await open({http:true,viewport,touch:phone,dpr:phone?2:1,hideDebug:true});
 try{
  await page.locator('#splash').waitFor();
  const front=page.locator('#title .spfront');
  await front.waitFor();
  const turn=await page.evaluateHandle(()=>document.querySelector('.spstage').getAnimations()[0]);
  assert.equal(await page.locator('#titleControls').evaluate(el=>el.inert),true);
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.endsWith("/assets/cover.webp")),null,{timeout:15000});
  const splash=await page.evaluate(()=>{
   const box=document.querySelector('.spfront');
   return {ratio:box.offsetWidth/box.offsetHeight,background:getComputedStyle(box).backgroundImage,
    loaded:performance.getEntriesByType('resource').filter(e=>/\/assets\/cover\./.test(e.name)).map(e=>e.name.split('/').pop())}
  });
  assert.match(await page.locator('.spspine').evaluate(el=>getComputedStyle(el).backgroundImage),/box-spine\.svg/);
  assert.ok(Math.abs(splash.ratio-.75)<.01);
  assert.match(splash.background,/cover\.webp/);
  assert.deepEqual(splash.loaded,['cover.webp']);
  if(process.env.SHOT){
   // Freeze the turn with the spine visible. Disabling animation removes the rotation.
   await page.evaluate(()=>{
    for(const el of document.querySelectorAll('#splash,#title')){
     for(const anim of el.getAnimations({subtree:true})){anim.pause();anim.currentTime=0}
    }
   });
   await page.screenshot({path:process.env.SHOT+(phone?'-phone.png':'-desktop.png')});
  }
  if(phone)await page.tap('#splash');else await page.keyboard.press('Enter');
  await page.locator('#splash').waitFor({state:'hidden'});
  await page.locator('#title [data-solo]').waitFor();
  assert.ok(await page.evaluate(a=>a && a===document.querySelector('.spstage').getAnimations()[0],turn),'one continuous turn');
  assert.equal(await page.locator('#titleControls').evaluate(el=>el.inert),false);
  assert.equal(await page.locator('#title picture, #title img').count(),0);
  assert.ok(!await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/assets/banner.'))));
  const title=async name=>{
   await page.locator('#title').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).filter(a=>a instanceof CSSTransition).map(a=>a.finished)));
   const box=await front.boundingBox();
   const menu=await page.locator('.tmenu').boundingBox();
   assert.ok(box.height>80 && box.y>=0 && box.y+box.height<=menu.y && menu.y+menu.height<=page.viewportSize().height);
   assert.ok(await page.locator('#title').evaluate(t=>t.scrollHeight<=t.clientHeight+1));
   assert.equal(await page.locator('#titleControls').evaluate(el=>getComputedStyle(el).opacity),'1');
   if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'-title-'+name+'.png'});
  };
  await title(phone?'phone':'desktop');
  if(phone){
   for(const [width,height] of [[320,568],[844,390],[390,844]]){
    await page.setViewportSize({width,height});await title(String(width));
   }
  }else{
   const sizes=await page.evaluate(()=>Promise.all(['cover.png','cover.webp','banner.png','banner.webp','box-spine.svg'].map(async file=>{
    const img=new Image();img.src='assets/'+file;await img.decode();
    return file==='box-spine.svg'?img.naturalWidth>0:[img.naturalWidth,img.naturalHeight]
   })));
   assert.deepEqual(sizes,[[1200,1600],[1200,1600],[1600,640],[1600,640],true]);
   if(process.argv.includes('--render-title')){
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'astro-rush-title-'));
    for(const [w,h,out] of [[1200,1600,'cover.png'],[1600,640,'banner.png']]){
     const data=await page.evaluate(([w,h])=>__astroRush.boxArt(w,h),[w,h]);
     fs.writeFileSync(path.join(dir,out),Buffer.from(data.split(',')[1],'base64'));
    }
    console.log('Title studies saved in',dir)
   }
  }
  await page.click('#title [data-solo]');
  await page.waitForFunction(()=>__astroRush.S.phase==='move',null,{timeout:20000});
  assert.deepEqual(errors,[]);
  console.log(phone?'Phone':'Desktop','splash and title passed')
 }finally{await browser.close()}
}
check(false).then(()=>check(true)).catch(e=>{console.error(e);process.exitCode=1});
