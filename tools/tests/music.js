// Music that fails to load comes back with the next click or key press (v0.53.6). Jumps straight to each track through the
// audio hooks: one the server never answers, one it refuses, and a healthy one, which clicks must not restart. The healthy
// one must also sound through its own gain, and follow the music volume (v0.53.7).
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
 const st=()=>page.evaluate(()=>({made:__made.length,on:__made.filter(a=>!a.paused&&a.currentTime>0&&(a.out?a.out.gain.value:a.volume)>0).length}));
 const want=(v,x)=>Math.abs(v-x)<.02,tap=()=>page.keyboard.press('Shift');
 await set('level');await page.waitForTimeout(1200);await tap();await tap();await page.waitForTimeout(200);let s=await st();
 ok(s.made===1&&s.on===1,'a healthy track plays and key presses leave it alone '+JSON.stringify(s));
 /* v0.53.7: each track plays through a gain in the effects' AudioContext, which can go past 1 (the level track is a quiet file) */
 const heard=()=>page.evaluate(async()=>{const a=__made.at(-1),want=__astroRush.audio.MUSIC.level.volume,c=a.out&&a.out.context;if(!c)return{};
  const n=c.createAnalyser();n.fftSize=32768;a.out.connect(n);await new Promise(r=>setTimeout(r,900));const d=new Float32Array(n.fftSize);n.getFloatTimeDomainData(d);
  return{gain:a.out.gain.value/want,el:a.volume,peak:Math.max(...d.map(Math.abs))}});
 let h=await heard();ok(want(h.gain,1)&&h.el===1&&h.peak>.005,'the level track sounds through its gain, at its level '+JSON.stringify(h));
 await page.evaluate(()=>setVol('music',.5));h=await heard();ok(want(h.gain,.5),'the music volume scales it '+JSON.stringify(h));await page.evaluate(()=>setVol('music',1));
 await page.evaluate(()=>Object.defineProperty(__made[0],'error',{value:{code:2}}));await tap();await page.waitForTimeout(1200);s=await st();
 ok(s.made===2&&s.on===1,'one that breaks while it plays is asked for again '+JSON.stringify(s));
 mode='refuse';await set('keeper');await page.waitForTimeout(500);ok((await st()).on===0,'a refused track is silent');
 mode='ok';await tap();await page.waitForTimeout(1200);s=await st();ok(s.on===1,'the next key press brings it back '+JSON.stringify(s));
 mode='hang';await set('boss');await page.waitForTimeout(1000);await tap();s=await st();
 ok(s.made===1&&s.on===0,'a track still loading is given time '+JSON.stringify(s));
 await page.waitForTimeout(7300);mode='ok';await tap();await page.waitForTimeout(1200);s=await st();
 ok(s.made===2&&s.on===1,'one that never answered is asked for again and plays '+JSON.stringify(s));
 // Change the selection between native playback starting and the game's promise handler running.
 for(const mute of [true,false]){
  const result=await page.evaluate(async mute=>{
   const native=HTMLMediaElement.prototype.play;__made.length=0;
   HTMLMediaElement.prototype.play=function(){
    HTMLMediaElement.prototype.play=native;
    return native.call(this).then(()=>{if(mute)toggleMusic();else setMusic('keeper')})};
   setMusic('level');
   await new Promise(resolve=>setTimeout(resolve,1500));
   const state=__made.map(a=>a.paused);
   if(mute)toggleMusic();
   return state},mute);
  ok(result.join()===(mute?'true':'true,false'),'pending player stops on '+(mute?'mute':'track change')+' '+result);
  if(mute){await set('boss');await page.waitForTimeout(900)}
 }
 const bad=errors.filter(e=>!/401/.test(e));console.log('errors',JSON.stringify(bad));await browser.close();process.exit(fails||bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
