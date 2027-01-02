// The All Range Mode entry mix (v0.44.2): node entrymix.js
// Flying into the Gatekeeper's arena or the approach zone flashes the ALL RANGE MODE banner (Salvage and All Range Mode,
// `bonus`) and raises the edge force field behind you (Deflector, `shieldBlock`). Played at the same moment the two summed
// to about +3.4 dBFS on the sound-effects bus and clipped, since the game has no limiter. Now the field's sound waits
// EDGE_SFX_LAG (220 ms), until the banner's chime has finished. Jumps straight to the row before each zone (no gameplay), makes the one move in, records every
// sound effect that starts (its name, its start time and the buffer it plays) and measures the effects bus at full
// volume. Checks both sounds play, the field's comes 220 ms after the banner's (a little more the first time, while the game renders
// the sound), after the chime has ended, and the summed peak stays under 0 dBFS and no higher than the louder sound alone.
const {open,start}=require('./lib');
const {METER,NAMES,ready,reset}=require('./effects-meter');
(async()=>{const {browser,page,errors}=await open({q:'?debug&lite',http:true});await page.evaluate(METER,true);await start(page,'solo');await ready(page);
 const out={},fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
 await page.evaluate(NAMES);
 out.on=await page.evaluate(()=>__astroRush.audio.on.sfx);
 ok(out.on,'sound effects on');
 const D=await page.evaluate(()=>{const D=__astroRush.DBG;return{A0:D.ARENA_Y0,Z:D.ZONE_Y}});
 const park=(x,y,alt)=>page.evaluate(([x,y,alt])=>{const A=__astroRush,S=A.S,s=S.ship;
  for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type))q.alive=false;
  s.x=x;s.y=y;s.alt=alt;s.fuel=20;s.hull=4;S.shot=false;S.phase='move';S.thrust=3;S.plan=alt;S.cf=[];S.aim='N';A.syncRP();A.refresh();return true},[x,y,alt]).then(()=>page.waitForTimeout(250));
 /* one move into the zone; then the sounds that started with it, summed at the bus gain (0.8 at full volume) */
 const enter=async(y0,y1)=>{await park(4,y0,1);await reset(page);
  return page.evaluate(async([y1])=>{const A=__astroRush,S=A.S;S.thrust=S.left=2;
   const o=A.options().find(o=>o.x===4&&o.y===y1&&o.a===1);if(!o)return{err:'no move to row '+y1};
   const w=A.doMove(o);const t0=Date.now();while(!__started.some(h=>h.name==='shieldBlock')&&Date.now()-t0<45000)await new Promise(r=>setTimeout(r,30));
   const hs=__started.slice();await w;
   const b=hs.find(h=>h.name==='bonus'),f=hs.find(h=>h.name==='shieldBlock');if(!b||!f)return{names:hs.map(h=>h.name)};
   // Measure the window containing these two cues, including any sound still audible under them.
   const t0s=Math.min(b.at,f.at),end=Math.max(b.end,f.end);
   const mix=hs.filter(h=>h.at<end&&h.end>t0s);
   const {bus,blocks}=__meter,c=bus.context,gain=.8;
   const deadline=Date.now()+5000;
   while(c.currentTime<end+.1){
    if(Date.now()>deadline)throw Error('Audio clock stopped during the banner');
    await new Promise(r=>setTimeout(r,30))
   }
   let pk=0;
   for(const [t,v] of blocks)if(t+128/c.sampleRate>t0s&&t<end)pk=Math.max(pk,v*gain/bus.gain.value);
   if(!pk)throw Error('No effects bus samples during the banner');
   const solo=h=>{let p=0;for(const v of h.buf.getChannelData(0))p=Math.max(p,Math.abs(v)*gain);return+(20*Math.log10(p)).toFixed(2)};
   return{names:mix.map(h=>h.name),lagMs:Math.round((f.at-b.at)*1000),chimeMs:Math.round(b.buf.duration*1000),gain:+gain.toFixed(2),peakDb:+(20*Math.log10(pk)).toFixed(2),bonusDb:solo(b),fieldDb:solo(f)}},[y1])};
 out.arena=await enter(D.A0-2,D.A0);
 await page.waitForFunction(()=>!__astroRush.busy,null,{timeout:15000});
 out.zone=await enter(D.Z-1,D.Z+1);
 for(const k of['arena','zone']){const r=out[k];
  ok(r.lagMs!==undefined,`${k}: entering plays both the banner chime and the field's hum (${JSON.stringify(r)})`);if(r.lagMs===undefined)continue;
  ok(r.lagMs>=218&&r.lagMs<=280,`${k}: the field's hum starts 220 ms after the banner's chime (${r.lagMs} ms)`);
  ok(r.lagMs>=r.chimeMs,`${k}: the hum starts once the chime is over (${r.lagMs} ms, chime ${r.chimeMs} ms)`);
  ok(r.peakDb<0,`${k}: the summed peak stays under 0 dBFS (${r.peakDb} dBFS)`);
  ok(r.peakDb<=Math.max(r.bonusDb,r.fieldDb)+.5,`${k}: the mix peaks no higher than the louder sound alone, give or take 0.5 dB (${r.peakDb} vs ${Math.max(r.bonusDb,r.fieldDb)})`)}
 console.log(JSON.stringify({out,fails},null,1));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fails.length||errors.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
