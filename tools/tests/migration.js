// Exercise the actual Pages artifact and Workbench on separate, simulated origins.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const {ROOT}=require('./lib');
const old='https://gitosaurusrex.github.io/astro-rush/',live='https://astro-rush.vercel.app/';
const editor='astroRush.sfxbench.v1',studio='astroRush.studio.v2',file='tools/sfx.html?debug#mix';
(async()=>{
 const browser=await chromium.launch({}),dir=fs.mkdtempSync(path.join(os.tmpdir(),'astro-pages-'));
 try{
  execFileSync('bash',['.github/pages-redirect/build.sh',dir],{cwd:ROOT});
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const vendor=process.env.ASTRO_VENDOR;
  if(vendor)for(const f of ['riffwave','sfxr'])await p.route('**/'+f+'.js',r=>r.fulfill({path:path.join(vendor,'jsfxr-1.4.1/package',f+'.js')}));
  for(const [base,root] of [[old,dir],[live,ROOT]])await p.route(base+'**',r=>{
   const name=r.request().url().slice(base.length).split('?')[0];
   const target=path.resolve(root,name);
   if(!target.startsWith(root+path.sep)||!fs.statSync(target,{throwIfNoEntry:false})?.isFile())return r.fulfill({status:404,body:''});
   return r.fulfill({path:target});
  });
  const ready=()=>p.waitForFunction(()=>window.__sfxBench?.S.keys.length);
  for(const [link,heading] of [['manual/gatekeeper.html#laser','stomp'],['manual/overmind.html#guards','shields']]){
   await p.goto(old+link,{waitUntil:'commit'});await p.waitForURL(live+link,{waitUntil:'domcontentloaded'});
   const anchor=p.locator(link.slice(link.indexOf('#')));
   assert.equal(await anchor.evaluate(a=>a.nextElementSibling.id),heading);
   await p.waitForFunction(id=>{const y=document.getElementById(id).getBoundingClientRect().top;return y>=0&&y<innerHeight},heading);
  }
  await p.goto(old+file,{waitUntil:'commit'});await p.waitForURL(live+file);await ready();
  const data=await p.evaluate(()=>{
   const base=S.game.hullHit,edit={...base,sound_vol:.31};
   const scene={name:'Test',steps:[['turnEnd',0,42]],mix:{music:'',musicAt:0,sfx:1,volume:1,monitor:'stereo'},speed:1,dice:'off'};
   return {editor:{...editorState(),master:1.5,edit:{hullHit:edit},base:{hullHit:base}},
    studio:{stars:['turnEnd'],takes:[{name:'First',time:1,key:'hullHit',value:base}],
     projects:[{name:'Original',time:2,edit:{turnEnd:S.game.turnEnd},base:{turnEnd:S.game.turnEnd},scenes:[scene]}],scenes:[scene]}};
  });
  await p.context().addInitScript(({old,editor,studio,data})=>{
   if(location.href.startsWith(old)){localStorage.setItem(editor,JSON.stringify(data.editor));localStorage.setItem(studio,JSON.stringify(data.studio))}
  },{old,editor,studio,data});
  await p.goto(old+file);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-recovery.png'});
  const download=p.waitForEvent('download');await p.click('#save');
  const backup=fs.readFileSync(await (await download).path(),'utf8');
  assert.deepEqual(JSON.parse(backup),{format:'astro-rush-workbench',version:1,...data});
  await p.click('#next');await p.waitForURL(live+file);await ready();
  const stores=()=>p.evaluate(keys=>keys.map(k=>JSON.parse(localStorage.getItem(k))),[editor,studio]);
  const original=await stores();
  await p.click('#impBtn');
  await p.fill('#impText',JSON.stringify({...JSON.parse(backup),studio:{}}));await p.click('#impGo');
  assert.match(await p.textContent('#impErr'),/Invalid studio/);
  await p.fill('#impText',backup);
  p.once('dialog',d=>d.dismiss());await p.click('#impGo');assert.deepEqual(await stores(),original);
  await p.evaluate(key=>{const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){if(k===key){Storage.prototype.setItem=set;throw Error('quota')}set.call(this,k,v)}},studio);
  p.once('dialog',d=>d.accept());await p.click('#impGo');
  assert.match(await p.textContent('#impErr'),/storage/);assert.deepEqual(await stores(),original);
  p.once('dialog',d=>d.accept());await p.click('#impGo');
  assert.deepEqual(await stores(),[data.editor,data.studio]);
  await p.reload();await ready();
  await p.click('#expBtn');await p.click('[data-em=backup]');
  assert.deepEqual(JSON.parse(await p.inputValue('#emText')),JSON.parse(backup));
  assert.deepEqual(errors,[]);console.log('PASS legacy sections, forwarding, download, validation, cancel, rollback and full restore');
 }finally{await browser.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
