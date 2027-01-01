// The altitude pulse and entrance mix (v0.47.7): node pulsemix.js
// The game has no limiter, so sounds that overlap must add up to less than full scale. The altitude pulse used to play the
// 3.4 s Wall sinks rumble every turn: its tail ran on under the crossfire's beams and the lock sound, and the mix went up to
// about 1.6 dB over. Now it has its own short sound, over before the beams fire. Skipping the Overmind's entrance fades its
// rumble out, which used to peak on top of the ALL RANGE MODE chime. This check puts a peak meter on the game's own
// sound-effects bus and jumps straight to each moment in the Overmind playtest and the row before the arena (no gameplay).
// Peaks are as if at full effects volume. The rumble and the sweep are noise, a little different in each session.
const {open,start}=require('./lib');
const fails=[],ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)fails.push(m)};
const METER=()=>{window.__started=[];window.__meter={ready:null,bus:null,peak:0,loud:[]};const M=window.__meter,con=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(to,...r){
  if(to===this.context.destination&&!M.bus&&this instanceof GainNode){M.bus=this;const c=this.context;
   const src=`registerProcessor('peak',class extends AudioWorkletProcessor{process(i){let p=0;for(const c of i[0]||[])for(const v of c)p=Math.max(p,Math.abs(v));if(p)this.port.postMessage([p,currentTime]);return true}})`;
   M.ready=c.audioWorklet.addModule('data:text/javascript,'+encodeURIComponent(src)).then(()=>{const n=new AudioWorkletNode(c,'peak');
    n.port.onmessage=e=>{const[p,t]=e.data;M.peak=Math.max(M.peak,p);if(p>.001)M.loud.push(t)};con.call(this,n);con.call(n,c.destination)})}
  return con.call(this,to,...r)};
 const st=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(when=0,...r){const c=this.context,at=Math.max(when,c.currentTime);
  window.__started.push({name:window.__last,channels:this.buffer.numberOfChannels,at,end:at+this.buffer.duration/this.playbackRate.value});return st.call(this,when,...r)}};
/* name each start after the sound the game last read, as entrymix.js does */
const NAMES=()=>{const X=__astroRush.audio.SFX;for(const k of Object.keys(X)){let v=X[k];Object.defineProperty(X,k,{get(){window.__last=k;return v},set(n){v=n},enumerable:true,configurable:true})}};
const ready=page=>page.waitForFunction(()=>__meter.bus&&__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:30000}).then(()=>page.evaluate(()=>__meter.ready));
const reset=page=>page.evaluate(()=>{__meter.peak=0;__meter.loud.length=0;__started.length=0});
/* wait for every sound to end, then the peak in dBFS at full volume (the bus is .8 x the volume slider) */
const read=async page=>{await page.waitForFunction(()=>{const c=__meter.bus.context;return __started.every(s=>s.end<c.currentTime-.1)},null,{timeout:20000});
 return page.evaluate(()=>({peak:+(20*Math.log10(__meter.peak*.8/__meter.bus.gain.value)).toFixed(2),sounds:__started.slice(),loud:__meter.loud.slice()}))};
const names=r=>[...new Set(r.sounds.map(s=>s.name))].join(', ');
(async()=>{
 const {browser,page,errors}=await open({q:'?debug&overmind=lab&spires=1&seed=10011&lite'});
 await page.evaluate(METER);await start(page);await page.evaluate(NAMES);await ready(page);
 for(const [what,speed,motion,caught] of [['dodged','normal',false,false],['dodged, Fast','fast',false,false],['dodged, Reduce motion','normal',true,false],
  ['caught','normal',false,true],['caught, Fast','fast',false,true]]){
  await page.evaluate(([speed,motion])=>{const A=__astroRush;A.setOpt('speed',speed);A.setOpt('motion',motion);A.S.ship.hull=4;A.S.ship.fuel=16;A.refresh()},[speed,motion]);
  await reset(page);
  const locked=await page.evaluate(async caught=>{const A=__astroRush,S=A.S,s=S.ship,p=S.pulse;A.clearRolls();A.forceRolls(1,3);
   const o=A.options().filter(o=>o.x===s.x&&o.y===s.y&&(o.a===p)===caught)[0];await A.doMove(o);if(S.phase==='fire')await A.doHold();return p!=null},caught);
  await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:30000});
  const r=await read(page),at=k=>r.sounds.filter(s=>s.name===k),sweep=at('pulseSweep'),fire=at('laserFire')[0];
  ok(locked&&sweep.length>0&&!at('wallRumble').length,`${what}: the pulse plays its own sound (${names(r)})`);
  if(fire&&!motion)ok(Math.max(...sweep.map(s=>s.end))<fire.at,`${what}: the sweep is over before the beams fire`);
  ok(r.peak<0,`${what}: the turn stays under full scale (${r.peak} dBFS)`)}
 console.log('errors',JSON.stringify(errors));if(errors.length)fails.push('page errors');await browser.close();
 /* the entrance, watched to the end and skipped as its rumble swells, at both speeds. The spires' blasts and the
    rumble as the walls light up (v0.48.1) are skipped too */
 /* served over http, so the brass is the recording (SFX_FILES in index.html), not its synthesized stand-in */
 for(const [what,speed,skip] of [['entrance','normal',null],['entrance, Fast','fast',null],['entrance skipped','normal',900],['entrance skipped, Fast','fast',450],['entrance skipped as the brass swells','normal',5500],['entrance skipped as the spires fire','normal',17000],['entrance skipped as the walls light up','normal',19000],['entrance skipped as the floor blips in','normal',24800]]){
  const {browser,page,errors}=await open({q:'?debug&lite',http:true});await page.evaluate(METER);await start(page,'solo');await page.evaluate(NAMES);await ready(page);
  await page.evaluate(speed=>{const A=__astroRush,S=A.S,s=S.ship;A.setOpt('speed',speed);A.setOpt('motion',false);for(const q of S.ents)if(['missile','fighter','turret','flak'].includes(q.type))q.alive=false;
   s.x=4;s.y=A.DBG.ZONE_Y-1;s.alt=1;s.fuel=20;s.hull=4;S.shot=false;S.plan=1;S.thrust=S.left=2;S.cf=[];A.syncRP();A.refresh()},speed);
  await page.waitForTimeout(300);await reset(page);
  await page.evaluate(()=>{const A=__astroRush;A.doMove(A.options().find(o=>o.x===4&&o.y===A.DBG.ZONE_Y+1&&o.a===1))});
  await page.waitForFunction(()=>__started.some(s=>s.name==='wallRumble'),null,{timeout:15000});
  if(skip){await page.waitForTimeout(skip);await page.keyboard.press('Space')}
  await page.waitForFunction(()=>__started.some(s=>s.name==='shieldBlock'),null,{timeout:45000});
  const r=await read(page),brass=r.sounds.filter(s=>s.name==='overmindBrass');
  if(!process.env.ASTRO_NO_AUDIO&&(!skip||brass.length))ok(brass.length>0&&brass.every(s=>s.channels===2)&&(skip||brass.length===3),`${what}: the recorded brass plays on each cut (${brass.length})`);
  /* silence (under -60 dBFS) before the second and third blasts: half a second at Normal, half that on Fast */
  if(!skip)for(const b of brass.slice(1)){const gap=b.at-Math.max(...r.loud.filter(t=>t<b.at-.01));ok(gap>=(speed==='fast'?.25:.5),`${what}: silence before the next blast (${gap.toFixed(2)} s)`)}
  ok(r.peak<0,`${what}: the mix stays under full scale (${r.peak} dBFS: ${names(r)})`);
  if(errors.length)fails.push('page errors '+errors);await browser.close()}
 console.log(fails.length?'FAILED '+fails.length:'all ok');process.exit(fails.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
