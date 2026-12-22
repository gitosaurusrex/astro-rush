// Check the Settings controls and the running renderer before and after each reload.
const {open}=require('./lib');
const assert=require('node:assert/strict');
async function profiles(touch){
 const {browser,page,errors}=await open({http:true,touch,dpr:touch?3:1,viewport:touch?{width:375,height:812}:{width:1024,height:800}});
 const button=mode=>'[data-seg=gfx][data-val='+mode+']';
 const click=sel=>touch?page.tap(sel):page.click(sel);
 async function settings(mode,locked=false){
  await page.waitForFunction(()=>window.__astroRush?.S);
  await page.keyboard.press('Enter');await click('#title [data-tset]');
  const info=await page.evaluate(()=>{
   const a=__astroRush,g=a.gl(),buttons=[...document.querySelectorAll('[data-seg=gfx]')];
   return {active:a.graphicsMode,caption:document.querySelector('#gfxActive').textContent,
    selected:buttons.filter(b=>b.getAttribute('aria-checked')==='true').map(b=>b.dataset.val),
    buttons:buttons.map(b=>b.dataset.val),disabled:buttons.filter(b=>b.disabled).length,
    fits:buttons.every(b=>b.getBoundingClientRect().left>=0&&b.getBoundingClientRect().right<=innerWidth&&b.scrollWidth<=b.clientWidth),
    pending:document.querySelector('#gfxNote').open,deck:g.deckPPC,dpr:g.dpr,shadows:g.shadows}});
  console.log(touch?'touch':'desktop',info);
  assert.equal(info.active,mode);assert.equal(info.caption.toLowerCase(),mode+' active');
  assert.deepEqual(info.buttons,['lite','standard','full']);assert.deepEqual(info.selected,[mode]);
  assert.equal(info.disabled,locked?3:0);assert(info.fits&&!info.pending);
  assert.equal(info.deck,{lite:60,standard:72,full:96}[mode]);
  assert.equal(info.dpr,touch?{lite:1,standard:1.25,full:2}[mode]:1);
  assert.equal(info.shadows,mode==='full');
  if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+(touch?'phone':'desktop')+'-'+mode+'.png',scale:'css'});
 }
 async function change(from,to){
  const saved=()=>page.evaluate(()=>localStorage.getItem('astroRush.graphics'));
  const original=await saved();
  await click(button(to));
  assert.equal(await page.evaluate(()=>__astroRush.graphicsMode),from);
  assert.equal(await page.getAttribute(button(from),'aria-checked'),'true');
  assert.equal(await page.getAttribute(button(to),'aria-checked'),'false');
  assert(await page.isVisible('#gfxNote'));
  assert.equal(await saved(),original);
  if(touch)await click('#gfxCancel');else await page.keyboard.press('Escape');
  assert(await page.isHidden('#gfxNote'));
  assert(await page.isVisible('#stGen'));
  assert.equal(await saved(),original);
  assert.equal(await page.getAttribute(button(from),'aria-checked'),'true');
  await click(button(to));
  await Promise.all([page.waitForEvent('load'),click('#gfxNote [data-reload]')]);
  await settings(to)}
 try{
  if(touch){
   await settings('standard');
   await page.evaluate(()=>document.querySelector('#cv').dispatchEvent(new Event('webglcontextlost',{cancelable:true})));
   assert.equal(await page.evaluate(()=>localStorage.getItem('astroRush.graphics')),'lite');
   assert(await page.isHidden('#gfxNote'));
   await page.reload();await settings('lite');await change('lite','full');
   // Check the actual reflection pass and touch controls in a running mission.
   await page.keyboard.press('Escape');await click('#title [data-solo]');
   await page.waitForFunction(()=>__astroRush.S.phase==='move'&&__astroRush.gl().mirror?.every(v=>v>1&&v<=720));
   if(process.env.SHOT)await page.screenshot({path:process.env.SHOT+'phone-full-game.png'});
   await click('#menuBtn');await click('#setBtn');await change('full','standard');
  }else{
   await settings('full');await change('full','standard');
   await page.evaluate(()=>{localStorage.removeItem('astroRush.graphics');localStorage.setItem('astroRush.lite','1')});
   await page.reload();await settings('lite');
   const url=new URL(page.url());url.searchParams.set('full','');await page.goto(url.href);
   await settings('full');assert(!new URL(page.url()).searchParams.has('full'));
   await change('full','lite');
   url.searchParams.delete('full');url.searchParams.set('lite','');await page.goto(url.href);
   await settings('lite',true)}
  assert.deepEqual(errors,[])
 }finally{await browser.close()}}
(async()=>{for(const device of ['touch','desktop'])if(!process.argv[2]||process.argv.includes(device))await profiles(device==='touch')})().catch(e=>{console.error(e);process.exit(1)});
