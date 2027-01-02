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
   return {entry:i.entry,opening:i.opening,...i.dawn,cam:i.cam,dark:i.darkFloor,shake:__astroRush.shake,shade:+c.style.opacity,word:+c.firstElementChild.style.opacity}
  });
  // Lit pixels of the arena: how many, how many of them blue (the eye is red, outlines and
  // tracers are pale blue), and how far they reach from left to right. The void and the scan lines and
  // vignette over it stay under 40 in every channel. The letterbox bars are left out. low: those in the lowest strip,
  // which is all floor in shots 2 and 3, so whatever is lit there is a reflection.
  const lit=async name=>{
   const png=await page.locator('#stage').screenshot(name&&process.env.SHOT?{path:process.env.SHOT+'-'+name+'.png'}:{});
   return page.evaluate(async data=>{
    const im=await createImageBitmap(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))])),c=new OffscreenCanvas(im.width,im.height).getContext('2d');
    c.drawImage(im,0,0);const w=im.width,y0=Math.ceil(im.height*.1),y1=Math.floor(im.height*.9),d=c.getImageData(0,y0,w,y1-y0).data;
    let n=0,blue=0,red=0,low=0,left=w,right=0;const foot=d.length*.93;
    for(let i=0;i<d.length;i+=4)if(Math.max(d[i],d[i+1],d[i+2])>=40){const x=i/4%w;n++;if(i>foot)low++;if(d[i+2]>d[i]+20)blue++;if(d[i]>140&&d[i]>d[i+2]+60)red++;left=Math.min(left,x);right=Math.max(right,x)}
    return {n:n/(w*(y1-y0)),blue,red,low,wide:n?(right-left)/w:0}
   },png.toString('base64'))
  };

  await fly();
  let closed=false,t=0,shown=[];const first={},done={},seen={},track=[];
  const parts={eye:[0,1],outline:[0,1],tracers:[0,1],outlineRun:[1.3,16.5],tracerRun:[1.3,16.5],fire:[0,1],room:[0,1],opening:[0,1]};
  for(;t<36000;t+=STEP){
   await page.clock.runFor(STEP);const d=await look();
   if(d.shade===1)closed=true;
   if(!closed)continue;
   if(!d.entry)break;
   // The curtain never lifts on anything but the dark: whatever is behind it is hidden first, and the title is gone.
   if(d.shade<1){
    if(d.room>0)assert.equal(d.shake,0,'nothing shakes from the last boom on');
    assert(d.dark,'the dark floor is there all the time, at '+t);
    if(!shown.length)assert(!d.eye&&!d.room&&!d.opening&&d.word===0,JSON.stringify(d));
    shown.push(t);if(d.cam)track.push({t,open:d.opening,...d.cam});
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
    await at('tracers',d.tracers===1&&d.outlineRun===1.3);
    await at('spread',d.outlineRun>4&&d.outlineRun<7);
    await at('towers',d.outlineRun===16.5&&d.tracerRun===1.3);
    await at('streams',d.tracerRun===16.5&&d.fire===0);
    await at('blast',d.fire>.27&&d.fire<.4);
    await at('settled',d.fire===1&&d.room===0);
    await at('walls',d.room===1&&d.opening===0);
    await at('back',d.room===1&&d.cam&&d.cam.f<1.21&&d.opening===0);
    await at('floor',d.opening===1)
   }
  }
  console.log('starts',JSON.stringify(first),'ends',JSON.stringify(done),'over',t);
  // the user's order, each part after the one before has finished, with two beats (500 ms each) before the other towers
  const order=Object.keys(parts);
  order.slice(1).forEach((k,i)=>assert(first[k]>=done[order[i]],k+' starts before '+order[i]+' is done'));
  assert(first.outlineRun-done.tracers>=950);
  // The camera: head-on, three shots, each cut further back than the last and pulling away all the time, down to a stop at
  // floor level in the middle of the battlefield. at: how far it stands from the keep, up: its height.
  const RAD=Math.PI/180,film=track.filter(c=>c.t<=done.room).map(c=>{const D=c.d*Math.tan(17.5*RAD)/Math.tan(c.f/2*RAD);return{t:c.t,az:c.az,z:c.z+D*Math.cos(c.el),up:c.ty+D*Math.sin(c.el),frame:2*c.d*Math.tan(17.5*RAD)}});
  const cuts=film.filter((c,i)=>i&&c.frame>film[i-1].frame*1.25).map(c=>c.t);
  console.log('cuts',cuts,'camera height and row',film.filter((c,i)=>i%12===0).map(c=>c.up.toFixed(1)+'/'+(-c.z).toFixed(1)).join(' '));
  assert.equal(cuts.length,2);
  assert(cuts[0]>done.eye&&cuts[0]<=first.outline&&cuts[1]>done.tracers&&cuts[1]<=first.outlineRun);
  assert(film.every(c=>Math.abs(c.az)<.01));
  const pull=film.filter(c=>c.t<cuts[1]),wide=film.filter(c=>c.t>=cuts[1]),rest=wide.filter(c=>c.t>=done.tracerRun+150);
  assert(pull.every((c,i)=>!i||c.z>pull[i-1].z)&&wide.every((c,i)=>!i||c.z>=wide[i-1].z-1e-6));
  assert(wide[1].z-wide[0].z>5*(wide[60].z-wide[59].z)&&rest.length>50);
  assert(rest.every(c=>Math.abs(c.z-rest[0].z)<1e-3&&c.up>.3&&c.up<.8&&-c.z>58&&-c.z<61));   // rows 57 to 62, floor at 0
  for(const k in seen)console.log(k.padEnd(9),'lit',(100*seen[k].n).toFixed(2)+'%','width',(100*seen[k].wide).toFixed(0)+'%','blue',seen[k].blue,'red',seen[k].red,'low',seen[k].low);
  assert.equal(seen.void.n,0);                       // nothing at all before the eye
  assert(seen.eye.n>.6&&seen.eye.wide>.99&&seen.eye.blue===0);          // which fills the screen
  assert(seen.outline.n<.3&&seen.outline.blue>50&&seen.tracers.blue>seen.outline.blue);
  assert(seen.spread.wide>.25&&seen.spread.wide<.9&&seen.towers.wide>.95);   // the towers' outlines run out to both sides
  assert(seen.towers.blue>seen.spread.blue&&seen.streams.blue>seen.towers.blue*1.15);
  assert(seen.towers.red<seen.blast.red/4&&seen.blast.red>3*seen.settled.red);   // tall red blasts, then the usual shafts
  assert(seen.walls.n>seen.settled.n&&seen.floor.blue>seen.back.blue);
  assert(seen.tracers.low>100&&seen.blast.low>1000&&seen.walls.low>1000);   // the floor reflects
  // The camera is home before the first solid hex, and doesn't move while they blip in.
  const home=track.filter(c=>c.open>0);
  assert(home.length>30&&home.every(c=>c.f<1.21&&c.x===home[0].x&&c.z===home[0].z&&c.el===home[0].el&&c.d===home[0].d));
  const day=await page.evaluate(()=>__astroRush.domainInfo().dawn);
  assert(day.eye===1&&day.room===1&&day.fire===1&&day.tracerRun>1e3&&day.outlineRun>1e3);

  // Skipping lands on the finished arena from any point in it.
  for(const wait of [300,2200,3500,6000,10000,14000,17200,19400,22600,24600]){
   await fly();await page.clock.runFor(wait);
   assert((await look()).entry,'still running at '+wait);
   await page.keyboard.press('Space');await page.clock.runFor(1000);
   const d=await look();
   assert(!d.entry&&!d.dark&&d.shade===0&&d.cam===null,JSON.stringify(d));
   assert.deepEqual(await page.evaluate(()=>__astroRush.domainInfo().dawn),day);
   assert.equal(d.opening,1)
  }
  console.log('skip complete');
  assert.equal(await page.evaluate(()=>__astroRush.frameErrors()),0);
  assert.deepEqual(errors,[]);
  // ?debug&overmind=reveal goes straight to it from the title.
  const direct=await open({q:'?debug&overmind=reveal&lite',hideDebug:true});
  try{
   await direct.page.keyboard.press('Enter');await direct.page.waitForTimeout(400);
   await direct.page.evaluate(()=>document.querySelector('#title [data-solo]').click());
   await direct.page.waitForFunction(()=>__astroRush.domainInfo().entry,null,{timeout:15000});
   assert.deepEqual(direct.errors,[])
  }finally{await direct.browser.close()}
  console.log('reveal complete',mode,phone?'phone':'desktop')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
