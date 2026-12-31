// A/B the optional final rocket using identical dice, fan and starting position.
const assert=require('node:assert/strict');
const {open,start}=require('./lib');
(async()=>{
 const query='overmind=lab&final=rocket&spires=1&seed=10020&hull=3&fuel=5';
 const {browser,page,errors}=await open({q:'?debug&lite&'+query});
 try{
  await start(page);
  const idle=()=>page.waitForFunction(()=>__astroRush.S.lab&&!__astroRush.busy&&__astroRush.S.phase==='move');
  await idle();
  const state=()=>page.evaluate(()=>{
   const a=__astroRush,s=a.S,m=s.ents.filter(e=>e.alive&&e.type==='missile');
   const at=x=>a.rules.rocketForecast(m[0],{...s.ship,x},s.ents,s.cells).hit;
   return {count:m.length,limit:a.rules.rocketLimit(m[0]),left:at(3),right:at(5),exits:a.labStats().exits,
    roll:s.roll,alt:m[0].alt,draw:s.lab.draw,fan:s.cf.map(l=>l.hexes)}
  });
  const normal=await state();
  assert.deepEqual([normal.count,normal.limit,normal.roll,normal.exits,normal.left,normal.right],[1,2,3,13,false,false]);
  await page.evaluate(()=>{const a=__astroRush;a.setOpt('speed','fast');a.setOpt('motion',true)});
  await page.click('#menuBtn');await page.getByRole('menuitem',{name:'Overmind playtest'}).click();
  const toggle=page.locator('#arenaSetup [name=final]');
  assert.equal(await toggle.inputValue(),'rocket');
  await toggle.selectOption('surge');await page.click('#arenaSetup [type=submit]');await idle();
  const fast=await state();assert(fast.exits<normal.exits&&fast.exits>0,'the fast rocket leaves fewer exits, but some: '+fast.exits);
  assert.deepEqual(fast,{...normal,limit:3,right:true,exits:fast.exits});
  // F61 is clear of the fan, but the third step of the flight reaches it.
  const hit=await page.evaluate(async()=>{
   const a=__astroRush,s=a.S;
   await a.doMove(a.options().find(o=>o.x===5&&o.y===a.DBG.ZONE_Y+3&&o.a===1));
   if(s.phase==='fire')await a.doHold();
   return [s.ship.hull,a.labStats().rocket]
  });
  assert.deepEqual(hit,[2,1]);
  for(const setup of ['spires=2','spires=1&fuel=1']){
   await page.evaluate(q=>__astroRush.startArenaLab(new URLSearchParams(q+'&seed=10020&surge=1')),setup);
   await idle();assert.equal((await state()).limit,2)
  }
  assert.deepEqual(errors,[]);
  console.log('Last spire passed. F61 threatened, D61 clear, full-speed flight hits once. Earlier and fuel-limited launches unchanged.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
