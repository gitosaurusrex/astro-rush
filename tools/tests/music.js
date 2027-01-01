// Music that fails to load comes back with the next click or key press (v0.53.6). Jumps straight to each track through the
// audio hooks: one the server never answers, one it refuses, and a healthy one, which clicks must not restart.
const {open}=require('./lib');const path=require('path');
(async()=>{const {browser,page,errors}=await open({http:true});let fails=0;
 const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
 const file=n=>path.join(__dirname,'../../assets/audio/music/',n+'.mp3');let mode='ok';
 await page.route('**/music/*.mp3',r=>{const n=path.basename(new URL(r.request().url()).pathname,'.mp3');
  if(mode==='hang')return;if(mode==='refuse')return r.fulfill({status:401,contentType:'text/html',body:'no'});return r.fulfill({path:file(n)})});
 await page.keyboard.press('Enter');
 // keep every player the game makes from here on
 await page.evaluate(()=>{const A=window.Audio;window.__made=[];window.Audio=function(s){const a=new A(s);__made.push(a);return a}});
 const set=m=>page.evaluate(m=>{__made.length=0;__astroRush.audio.setMusic(m)},m);
 const st=()=>page.evaluate(()=>({made:__made.length,on:__made.filter(a=>!a.paused&&a.currentTime>0&&a.volume>0).length}));
 const tap=()=>page.keyboard.press('Shift');
 await set('level');await page.waitForTimeout(1200);await tap();await tap();await page.waitForTimeout(200);let s=await st();
 ok(s.made===1&&s.on===1,'a healthy track plays and key presses leave it alone '+JSON.stringify(s));
 await page.evaluate(()=>Object.defineProperty(__made[0],'error',{value:{code:2}}));await tap();await page.waitForTimeout(1200);s=await st();
 ok(s.made===2&&s.on===1,'one that breaks while it plays is asked for again '+JSON.stringify(s));
 mode='refuse';await set('keeper');await page.waitForTimeout(500);ok((await st()).on===0,'a refused track is silent');
 mode='ok';await tap();await page.waitForTimeout(1200);s=await st();ok(s.on===1,'the next key press brings it back '+JSON.stringify(s));
 mode='hang';await set('boss');await page.waitForTimeout(1000);await tap();s=await st();
 ok(s.made===1&&s.on===0,'a track still loading is given time '+JSON.stringify(s));
 await page.waitForTimeout(7300);mode='ok';await tap();await page.waitForTimeout(1200);s=await st();
 ok(s.made===2&&s.on===1,'one that never answered is asked for again and plays '+JSON.stringify(s));
 const bad=errors.filter(e=>!/401/.test(e));console.log('errors',JSON.stringify(bad));await browser.close();process.exit(fails||bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
