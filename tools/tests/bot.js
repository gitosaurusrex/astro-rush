// Plays a voyage with a simple greedy bot and prints the result, the end of the ship's log and any console errors:
//   node bot.js <solo|duo> [maxTurns]
// BOOST=1 adds 10 fuel at the start; SHOT=<path prefix> saves the debrief as <prefix>-won.png / -lost.png (1280x800 @2x).
// (The cadet run has its own driver, tut.js.)
const {open,start}=require('./lib');
const mode=process.argv[2]||'solo',maxT=+(process.argv[3]||80);
(async()=>{const SHOT=process.env.SHOT;const {browser,page,errors}=await open(SHOT?{viewport:{width:1280,height:800},dpr:2,hideDebug:true}:{});
 await page.evaluate(()=>{window.__fast=true});
 await start(page,mode==='train'?'train':mode);
 if(process.env.BOOST)await page.evaluate(()=>{__astroRush.S.ship.fuel+=10;__astroRush.S.ship.hull=4;__astroRush.refresh()});
 const res=await page.evaluate(async(maxT)=>{const A=__astroRush;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const log=[];let pilotsDone=0;const seen={minThrust:9,fireFirst:0,holds:0,altOnly:0,perkAsks:0};
  /* a perk canister met while another perk runs asks Keep / Activate (v0.38.0): the bot always activates the new one */
  setInterval(()=>{if(A.perkAsk){seen.perkAsks++;A.answerPerk(true)}},50);
  const evalAt=(x,y,a,fn)=>{const s=A.S.ship,o={x:s.x,y:s.y,alt:s.alt};s.x=x;s.y=y;s.alt=a;try{return fn()}finally{s.x=o.x;s.y=o.y;s.alt=o.alt}};
  const val=e=>e.type==='overmind'?20:e.type==='gen'?8:e.type==='fuel'?(A.S.ship.fuel<8?6:2):e.type==='repair'?(A.S.ship.hull<4?5:1):3;
  for(let guard=0;guard<4000;guard++){const S=A.S;
   if(S.phase==='over'){
    if(S.pilots>1&&S.pilot===0){log.push({pilot:0,won:S.won,turn:S.turn,y:S.ship.y,hull:S.ship.hull,fuel:S.ship.fuel});await sleep(4500);
     for(let i=0;i<3;i++){for(const id of['defeat','victory']){const d=document.getElementById(id);if(d.hidden)continue;const b=[...d.querySelectorAll('button')].find(b=>/debrief|continue/i.test(b.textContent));(b||d).click()}await sleep(700)}
     const b=document.querySelector('#modal [data-next]');if(b){b.click();await sleep(300);continue}}
    break}
   if(S.turn>maxT)break;
   if(A.busy||S.phase==='roll'||S.phase==='anim'){await sleep(60);continue}
   if(S.phase==='move'){
    seen.minThrust=Math.min(seen.minThrust,S.thrust);
    if(S.mode!=='train'&&A.canFire()){const l=A.laser();if(l.e&&val(l.e)>=3){seen.fireFirst++;await A.doFire();continue}}
    if(S.mode!=='train'&&S.ship.y>=A.DBG.ZONE_Y&&!S.shot){for(const d of['N','NE','NW','SE','SW','S']){const l=A.laser(d);if(l.k==='ent'){A.setAim(d);break}}}
    let opts=A.options();if(!opts.length){log.push('NO OPTIONS thrust '+S.thrust);break}
    if(S.mode==='train'){const al=A.tutStep&&A.tutStep();const st=al;if(st&&st.kind==='move'){const o=opts.find(o=>o.x===st.at[0]&&o.y===st.at[1]&&o.a===st.at[2]);if(o){A.setPlanTo(o.a);await A.doMove(o);continue}}
      if(st&&st.kind==='fire'){if(A.canFire()){await A.doFire();continue}const o=opts.find(o=>o.x===S.ship.x&&o.y===S.ship.y&&o.a===S.ship.alt);if(o){await A.doMove(o);continue}}
      if(st&&(st.kind==='scan')){const tg=st.target==='ship'?{ship:true}:{id:S.ents.find(e=>e.tag===st.target&&e.alive).id};A.setSel(tg);await sleep(200);continue}
      if(st&&st.kind==='info'){document.querySelector('[data-tnext]').click();await sleep(200);continue}
      await sleep(100);continue}
    const om=A.overmind,cf=S.cf;
    let best=null,bv=-1e9;for(const o of opts){let v=0;const s=S.ship;
     v+=(o.y+(o.x&1)*.5)*(s.y<A.DBG.ZONE_Y?1:0.1);
     v-=o.th.reduce((a,t)=>a+(7-t.need)/6,0)*3;v-=o.ev.length*3;v-=o.climb*.4;
     if(cf.some(l=>l.hexes.some(([x,y])=>x===o.x&&y===o.y)))v-=3;
     if(S.pulse===o.a)v-=8;  // the last spire's altitude pulse always hits at the ALT it locked (v0.47.0)
     const lz=evalAt(o.x,o.y,o.a,()=>{let b=null;for(const d of (o.y>=A.DBG.ZONE_Y?['N','NE','NW','SE','SW','S']:['N'])){const l=A.laser(d);if(l.k==='ent'&&(!b||val(l.e)>val(b.e)))b=l}return b});
     if(lz&&!S.shot)v+=val(lz.e)*(7-lz.need)/6*1.5;
     if(S.ship.fuel<6)for(const e of S.ents)if(e.alive&&e.type==='fuel'&&o.a===0&&e.x===o.x&&e.y>o.y&&e.y-o.y<=4)v+=4;
     if(v>bv){bv=v;best=o}}
    if(best.cost===0)seen.holds++;if(best.x===S.ship.x&&best.y===S.ship.y&&best.cost>0)seen.altOnly++;
    if(best.cost===0){await A.doHold();continue}  // the Hold position button
    A.setPlanTo(best.a);await A.doMove(best);continue}
   if(S.phase==='fire'){if(S.ship.y>=A.DBG.ZONE_Y){for(const d of['N','NE','NW','SE','SW','S']){const l=A.laser(d);if(l.k==='ent'&&l.e.type==='overmind'){A.setAim(d);break}}}
    if(A.canFire())await A.doFire();else await A.doHold();continue}
   await sleep(50)}
  const S=A.S,om=A.overmind;
  log.push({pilot:S.pilot,won:S.won,turn:S.turn,y:S.ship.y,hull:S.ship.hull,fuel:S.ship.fuel,om:om&&{hp:om.hp,sh:om.shields},score:S.score,phase:S.phase,tut:S.tut&&S.tut.i});
  return {log,seen,logTail:S.log.slice(0,25).map(l=>'T'+l.t+' '+l.m)}},maxT);
 console.log(JSON.stringify(res,null,1));
 await page.waitForTimeout(500);await page.screenshot({path:require('path').join(require('os').tmpdir(),'bot-'+mode+'.png')});
 if(SHOT){await page.waitForTimeout(6000);const won=await page.evaluate(()=>__astroRush.S.won);
  await page.evaluate(()=>{for(const id of['defeat','victory']){const d=document.getElementById(id);if(!d.hidden)d.click()}});await page.waitForTimeout(800);
  await page.evaluate(()=>{for(const id of['defeat','victory']){const d=document.getElementById(id);if(d.hidden)continue;const b=[...d.querySelectorAll('button')].find(b=>/debrief|continue/i.test(b.textContent));if(b)b.click()}});
  await page.waitForTimeout(5000);await page.screenshot({path:SHOT+(won?'-won':'-lost')+'.png'});console.log('shot',won)}
 console.log('errors',errors);await browser.close()})();
