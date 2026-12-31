// The Overmind's arrival (v0.48.1), stepped on a fake clock from the row outside the zone: node reveal.js
// MODE=lite|standard|full, PHONE=1 and SHOT=/tmp/reveal are optional.
const {open}=require('./lib');
const assert=require('node:assert/strict');
(async()=>{
 const mode=process.env.MODE||'lite',phone=!!process.env.PHONE;
 const {browser,page,errors}=await open({q:'?debug&overmind=entry&'+mode,clock:true,hideDebug:true,
  viewport:phone?{width:390,height:844}:{width:960,height:600},touch:phone});
 try{
  const STEP=50;
  await page.addStyleTag({content:'.cskip{display:none!important}'});   // not part of the picture measured below
  await page.keyboard.press('Enter');await page.waitForTimeout(400);
  await page.evaluate(()=>document.querySelector('#title [data-solo]').click());
  await page.waitForFunction(()=>__astroRush.S.ship.y===__astroRush.DBG.ZONE_Y-1&&!__astroRush.busy);
  const now=await page.evaluate(()=>Date.now());await page.clock.pauseAt(now+3000);
  // one drawn frame for each step of the clock
  await page.evaluate(step=>{window.requestAnimationFrame=cb=>setTimeout(()=>cb(performance.now()),step)},STEP);
  await page.clock.runFor(200);
  const fly=(speed='normal')=>page.evaluate(speed=>{
   const a=__astroRush;a.newGame(1);a.setOpt('motion',false);a.setOpt('speed',speed);a.setOpt('hints',false);
   a.doMove(a.options().find(o=>o.x===4&&o.y===a.DBG.ZONE_Y&&o.a===1))
  },speed);
  const look=()=>page.evaluate(()=>{
   const i=__astroRush.domainInfo(),c=document.getElementById('domainCut');
   return {entry:i.entry,opening:i.opening,...i.dawn,shade:+c.style.opacity,word:+c.firstElementChild.style.opacity}
  });
  // Lit pixels of the arena: how many, how many of them blue (the eye is red, outlines and
  // tracers are pale blue), and how far they reach from left to right. The void and the scan lines and
  // vignette over it stay under 40 in every channel. The letterbox bars are left out.
  const lit=async name=>{
   const png=await page.locator('#stage').screenshot(name&&process.env.SHOT?{path:process.env.SHOT+'-'+name+'.png'}:{});
   return page.evaluate(async data=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))])),c=new OffscreenCanvas(im.width,im.height).getContext('2d');
    c.drawImage(im,0,0);const w=im.width,y0=Math.ceil(im.height*.1),y1=Math.floor(im.height*.9),d=c.getImageData(0,y0,w,y1-y0).data;
    let n=0,blue=0,left=w,right=0;
    for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])>=40){const x=i/4%w;n++;if(d[i+2]>d[i]+20)blue++;left=Math.min(left,x);right=Math.max(right,x)}
    return {n:n/(w*(y1-y0)),blue,wide:n?(right-left)/w:0}
   },png.toString('base64'))
  };

  await fly();
  let closed=false,t=0,shown=[];const first={},done={},seen={};
  const parts={eye:[0,1],outline:[0,1],tracers:[0,1],tracerRun:[1.3,16.5],outlineRun:[1.3,16.5],room:[0,1],opening:[0,1]};
  for(;t<20000;t+=STEP){
   await page.clock.runFor(STEP);const d=await look();
   if(d.shade===1)closed=true;
   if(!closed)continue;
   if(!d.entry)break;
   // The curtain never lifts on anything but the dark: whatever is behind it is hidden first, and the title is gone.
   if(d.shade<1){
    if(!shown.length)assert(!d.eye&&!d.room&&!d.opening&&d.word===0,JSON.stringify(d));
    shown.push(t);
    for(const k in parts){
     if(first[k]===undefined&&d[k]>parts[k][0])first[k]=t;
     if(done[k]===undefined&&d[k]>=parts[k][1])done[k]=t
    }
   }
   const at=async(name,ok)=>{if(ok&&!seen[name])seen[name]=await lit(name)};
   if(d.shade===0){
    await at('void',d.eye===0);
    await at('eye',d.eye===1&&d.outline===0);
    await at('outline',d.outline===1&&d.tracers===0&&t>=first.outline+500);
    await at('tracers',d.tracers===1&&d.tracerRun===1.3);
    await at('spread',d.tracerRun>6&&d.tracerRun<16);
    await at('towers',d.tracerRun===16.5&&d.outlineRun===1.3);
    await at('outlines',d.outlineRun===16.5&&d.room===0);
    await at('walls',d.room===1&&d.opening===0);
    await at('floor',d.opening===1)
   }
  }
  console.log('starts',JSON.stringify(first),'ends',JSON.stringify(done),'over',t);
  // the user's order, each part after the one before has finished, with a beat (500 ms) before the keep's outline and two
  // before the other towers
  const order=Object.keys(parts);
  order.slice(1).forEach((k,i)=>assert(first[k]>=done[order[i]],k+' starts before '+order[i]+' is done'));
  assert(first.outline-done.eye>=450&&first.tracerRun-done.tracers>=950);
  for(const k in seen)console.log(k.padEnd(9),'lit',(100*seen[k].n).toFixed(2)+'%','width',(100*seen[k].wide).toFixed(0)+'%','blue',seen[k].blue);
  assert.equal(seen.void.n,0);                       // nothing at all before the eye
  assert(seen.eye.n>0&&seen.eye.n<.05&&seen.eye.wide<(phone?.6:.35));
  assert(seen.eye.blue===0&&seen.outline.blue>50&&seen.tracers.blue>seen.outline.blue);
  assert(seen.outline.wide<(phone?.6:.35)&&seen.tracers.wide<(phone?.6:.35));
  if(!phone)assert(seen.spread.wide>.4&&seen.towers.wide>.95);   // the towers' light runs out to both sides
  assert(seen.towers.n>seen.tracers.n*1.5&&seen.outlines.n>seen.towers.n&&seen.walls.n>seen.outlines.n&&seen.floor.n>seen.walls.n);
  const day=await page.evaluate(()=>__astroRush.domainInfo().dawn);
  assert(day.eye===1&&day.room===1&&day.tracerRun>1e3&&day.outlineRun>1e3);

  // Skipping lands on the finished arena from any point in it.
  for(const wait of [300,2200,4300,7000,9400]){
   await fly();await page.clock.runFor(wait);
   assert((await look()).entry,'still running at '+wait);
   await page.keyboard.press('Space');await page.clock.runFor(1000);
   const d=await look();
   assert(!d.entry&&d.shade===0,JSON.stringify(d));
   assert.deepEqual(await page.evaluate(()=>__astroRush.domainInfo().dawn),day);
   assert.equal(d.opening,1)
  }
  console.log('skip complete');
  assert.equal(await page.evaluate(()=>__astroRush.frameErrors()),0);
  assert.deepEqual(errors,[]);
  console.log('reveal complete',mode,phone?'phone':'desktop')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
