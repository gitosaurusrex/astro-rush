// Check the published illustrations without overwriting them. --render-title also exports the old 3D studies.
const {open}=require('./lib');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');

async function check(phone){
 const viewport=phone?{width:390,height:844}:{width:1366,height:768};
 const {browser,page,errors}=await open({http:true,viewport,touch:phone,dpr:phone?2:1,hideDebug:true});
 try{
  await page.locator('#splash .spfront').waitFor();
  await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.endsWith("/assets/cover.webp")),null,{timeout:15000});
  const splash=await page.evaluate(()=>{
   const box=document.querySelector('.spfront');
   return {ratio:box.offsetWidth/box.offsetHeight,background:getComputedStyle(box).backgroundImage,
    loaded:performance.getEntriesByType('resource').filter(e=>/\/assets\/cover\./.test(e.name)).map(e=>e.name.split('/').pop())}
  });
  assert.ok(Math.abs(splash.ratio-.75)<.01);
  assert.match(splash.background,/cover\.webp/);
  assert.deepEqual(splash.loaded,['cover.webp']);
  if(process.env.SHOT)await page.screenshot({animations:'disabled',path:process.env.SHOT+(phone?'-phone.png':'-desktop.png')});
  if(phone)await page.tap('#splash');else await page.keyboard.press('Enter');
  await page.locator('#splash').waitFor({state:'hidden'});
  await page.locator('#title [data-solo]').waitFor();
  if(!phone){
   const sizes=await page.evaluate(()=>Promise.all(['cover.png','cover.webp','banner.png'].map(async file=>{
    const img=new Image();img.src='assets/'+file;await img.decode();
    return [img.naturalWidth,img.naturalHeight]
   })));
   assert.deepEqual(sizes,[[1200,1600],[1200,1600],[1600,640]]);
   if(process.argv.includes('--render-title')){
    const dir=fs.mkdtempSync(path.join(os.tmpdir(),'astro-rush-title-'));
    for(const [w,h,out] of [[1200,1600,'cover.png'],[1600,640,'banner.png']]){
     const data=await page.evaluate(([w,h])=>__astroRush.boxArt(w,h),[w,h]);
     fs.writeFileSync(path.join(dir,out),Buffer.from(data.split(',')[1],'base64'));
    }
    console.log('Title studies saved in',dir)
   }
  }
  assert.deepEqual(errors,[]);
  console.log(phone?'Phone':'Desktop','splash and title passed')
 }finally{await browser.close()}
}
check(false).then(()=>check(true)).catch(e=>{console.error(e);process.exitCode=1});
