// Actual final-hit records drive the banner. Force fields and fuel have no unit.
// Every drawing (defeat-units.js) stands as tall as the Overmind's fortress, its foot a little below the word, and only
// its red light may loop. Then, on a phone held sideways, every button stays on screen.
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
    const art=await page.evaluate(async()=>{
     await Promise.all(document.getElementById('dftUnit').getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));
     const svg=document.getElementById('dftUnit'),root=svg.getBoundingClientRect(),k=root.width/400;
     const box=[...svg.querySelectorAll('.wbody *')].filter(e=>e.getBBox&&!e.matches('g,.shaft,.halo')).map(e=>{
      const b=e.getBBox(),m=e.getCTM(),at=e.points?[...e.points].map(p=>[p.x,p.y]):[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]],y=at.map(([u,v])=>m.b*u+m.d*v+m.f);
      return[Math.min(...y)/k,Math.max(...y)/k]});
     return{top:Math.min(...box.map(b=>b[0])),foot:Math.max(...box.map(b=>b[1])),width:root.width,
      loops:[...new Set(svg.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===Infinity).map(a=>a.effect.target.getAttribute('class')))],
      missing:[...svg.innerHTML.matchAll(/url\(#(\w+)\)/g)].map(m=>m[1]).filter(id=>!svg.querySelector('#'+id))}
    });
    assert.deepEqual(art.missing,[],unit+': every gradient it uses is its own');
    if(unit!=='ship')assert(art.top>=24&&art.top<=42,unit+': as tall as the fortress, top at '+art.top);
    assert(art.foot>=246&&art.foot<=262,unit+': its foot shows below the word, at '+art.foot);
    assert.deepEqual(art.loops,[],unit+': nothing loops with Reduce motion')
   }
   if(process.env.SHOT){
    await page.evaluate(()=>Promise.all(document.querySelector('#defeat').getAnimations({subtree:true})
     .filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished)));
    await page.screenshot({path:process.env.SHOT+'-'+cause+'.png'})
   }
   await page.evaluate(()=>{document.getElementById('defeat').hidden=true})
  }
  // motion on: only the shafts strobe
  await page.evaluate(()=>__astroRush.setOpt('motion',false));
  for(const type of ['keeper','turret','flak','fighter',undefined]){
   const loops=await page.evaluate(type=>{
    const d=document.getElementById('defeat');
    __astroRush.S.ship.hull=0;__astroRush.S.stats.last={name:'Test',type};showDefeat(()=>{});
    const out=[...new Set(document.getElementById('dftUnit').getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===Infinity).map(a=>a.effect.target.getAttribute('class')))];
    d.hidden=true;return out
   },type);
   assert.deepEqual(loops,['keeper','flak','fighter'].includes(type)?['shaft']:[],type+' loops')
  }
  // a phone held sideways, with and without the Continue card
  await page.setViewportSize({width:740,height:360});
  for(const cp of [false,true])for(const type of ['keeper','overmind']){
   const bottom=await page.evaluate(([cp,type])=>{
    const s=__astroRush.S;s.ship.hull=3;if(cp)takeCheckpoint();s.ship.hull=0;s.stats.last={name:'Test',type};showDefeat(()=>{});
    const b=Math.max(...[...document.querySelectorAll('#dftGo button')].map(b=>b.getBoundingClientRect().bottom));
    document.getElementById('defeat').hidden=true;return b
   },[cp,type]);
   assert(bottom<=360,type+(cp?' with Continue':'')+': buttons end at '+bottom+' of 360')
  }
  assert.deepEqual(errors,[]);
  console.log('Defeat drawings passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
