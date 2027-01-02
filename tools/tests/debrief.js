// The debrief's tally (v0.53.10): jumps straight to the victory and defeat debriefs with set stats (no gameplay) and
// measures every stat tile, its number, each row of tiles, the score and the buttons each time the tally changes the page.
// Nothing may change size or place from the first frame to the last. Short and long numbers, desktop, a narrow window
// and a phone, and the tally still has to run: numbers start at 0, light up and end on their value.
// SHOT=<folder> saves a picture of each debrief while it tallies.
const path=require('path');
const {open,start}=require('./lib');
const SIZES={desktop:{width:1400,height:900},narrow:{width:700,height:800},phone:{width:390,height:844}};
const STATS={short:{score:150,turn:7,shots:3,hits:1,best:1,lost:4,inc:5,dodged:1,low:0,burned:6,gained:0,salv:0,perks:0,kills:{fighter:1}},
 long:{score:1234567,turn:128,shots:1240,hits:1240,best:1113,lost:104,inc:2117,dodged:2013,low:4,burned:1026,gained:1013,salv:112,perks:108,absorbed:1017,conts:12,kills:{fighter:1111}}};
async function tally(page,won,s,shot){await page.evaluate(({won,s})=>{const S=__astroRush.S,t=ST();S.ship.y=32;S.ship.hull=won?3:0;S.ship.fuel=9;S.turn=s.turn;S.score=s.score;S.kills=s.kills;S.start.conts=s.conts||0;
  Object.assign(t,{absorbed:0,run:0,alt:[18,5,3,0],rsum:68,rn:20,src:{Dart:2,'Homing rocket':1},last:{name:'Dart',at:'B33',alt:0}},s);S.phase='over';S.won=won;refresh();
  showEnd(won,won?'The Overmind is down.':'Your Skiff was blasted out of the sky.',525);
  const M=document.getElementById('modal'),q=s=>[...M.querySelectorAll(s)];
  const parts=[...q('.dt').map(e=>[e.firstChild.textContent+' tile',e]),...q('.dt b').map(e=>[e.previousSibling.textContent+' number',e]),...q('.dg').map((e,i)=>['row '+(i+1),e]),
   ['score',M.querySelector('.big')],...q('.endb button').map(e=>[e.textContent+' button',e])];
  const box=e=>[e.offsetLeft,e.offsetTop,e.offsetWidth,e.offsetHeight].join(),first=parts.map(([,e])=>box(e)),T=window.__tally={moved:{},looks:0,lit:new Set,zero:q('[data-count]').every(e=>parseInt(e.textContent)===0),parts:parts.length};
  const plain=getComputedStyle(M.querySelector('.dt b')).color;
  new MutationObserver(()=>{T.looks++;parts.forEach(([n,e],i)=>{const b=box(e);if(b!==first[i])T.moved[n]=first[i]+' > '+b});q('[data-count][class*=count]').forEach(e=>T.lit.add(e))}).observe(M,{subtree:true,childList:true,characterData:true,attributes:true})},{won,s});
 if(shot){await page.waitForTimeout(900);await page.screenshot({path:shot})}
 await page.waitForFunction(()=>{const e=[...document.querySelectorAll('#modal [data-count]')];return e.every(x=>!x.classList.contains('tz')&&x.textContent===(+x.dataset.count).toLocaleString()+x.dataset.suf&&!x.classList.contains('counting'))},null,{timeout:30000});
 return page.evaluate(()=>{const T=__tally;return{moved:T.moved,looks:T.looks,lit:T.lit.size,zero:T.zero,parts:T.parts,all:document.querySelectorAll('#modal [data-count]').length}})}
(async()=>{const SHOT=process.env.SHOT;let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
 const {browser,page,errors}=await open({viewport:SIZES.desktop,hideDebug:true});await start(page,'solo');await page.evaluate(()=>document.fonts.ready);
 for(const [size,vp] of Object.entries(SIZES)){await page.setViewportSize(vp);await page.waitForTimeout(300);
  for(const won of [true,false])for(const len of ['short','long']){const name=`${won?'victory':'defeat'}, ${len} numbers, ${size}`;
   const r=await tally(page,won,STATS[len],SHOT&&path.join(SHOT,`${won?'victory':'defeat'}-${len}-${size}.png`)),m=Object.entries(r.moved);
   ok(!m.length,`${name}: nothing moves (${r.parts} parts, ${r.looks} looks)`+(m.length?`; ${m.length} moved, e.g. ${m.slice(0,3).map(([n,d])=>n+' '+d).join(' | ')}`:''));
   ok(r.zero&&r.lit===r.all,`${name}: the tally runs (from 0, ${r.lit} of ${r.all} numbers light up)`)}}
 ok(!errors.length,'no page errors'+(errors.length?': '+errors.join(' / '):''));
 await browser.close();process.exit(bad?1:0)})();
