// The loudness of every sound and track (v0.53.7): node loudness.js
// Renders each sound effect and decodes each music track as the game plays them at full volume, and measures them as people
// hear them: ITU-R BS.1770 (LUFS), the loudest 400 ms of a sound and the gated average of a track. Fails if a sound or a
// track drifts from its level below, so a new or edited sound has to be matched to the others of its kind. Then it mixes
// the sound workbench's scenes at their closest (die rolls Off), at Normal and Fast, alone and over the music that plays
// there: the game has no limiter, so the effects must stay under full scale. Over the music the usual peak must too; where a
// track's own peak happens to land on a blast's, up to 1 dB over for that instant is let through. Only the audio runs; no game is played.
// REPORT=1 prints the numbers without checking them.
const {open,ROOT}=require('./lib');const path=require('path');
/* LUFS at full volume. A new sound: find its kind here, set its sound_vol to match, and add it */
const SOUNDS={
 /* menus and the scanner: heard all the time, so quietest */
 menuMove:-20.5,titleSelect:-19,menuConfirm:-19,scanSweep:-19,scanLock:-18,scanThreat:-17.5,
 /* shots */
 playerLaser:-19,enemyFire:-19.5,overchargeShot:-16,homingMissile:-15.5,laserCharge:-16,laserFire:-14,
 mirrorSignal:-19.5,mirrorDeploy:-17,mirrorReflect:-18,mirrorRetract:-20,
 /* pickups, perks and the turn change */
 fuelPickup:-16,shieldPickup:-16,perkPickup:-16,bonus:-16,perkExpire:-21,turnEnd:-16,lowFuel:-15,titleStart:-16,
 /* hits, then the blasts from small to large */
 hullHit:-17,armourHit:-17.5,shieldBlock:-16,armFlicker:-20.5,pulseSweep:-14.5,wallRumble:-13.5,
 explosion:-14,spireBlast:-12.5,skiffExplosion:-12.5,keeperStomp:-12.5,overmindExplosion:-12,powerBoom:-12,overmindBrass:-14};
/* by their whole length, except Victory: it is 8 s of brass and then a quiet tail, which would hide how loud the brass is.
   Never go by a quiet opening alone either: Defeat is loud from about 20 s on */
const TRACKS={title:-22,level:-22,boss:-22,keeper:-22,victory:-22,defeat:-22},OPENING={victory:8};
const SCENE_MUSIC=[[/Gatekeeper's stomp|crystal/,'keeper'],[/Gatekeeper falls/,null],[/Overmind|pulse|mirror|reflected|homing|destroyed/i,'boss'],[/Title/,'title'],[/./,'level']];
const report=!!process.env.REPORT,fails=[],ok=(c,m)=>{if(report)return;if(!c){fails.push(m);console.log('  FAIL '+m)}};
(async()=>{const {browser,page,errors}=await open({q:'?debug&lite',http:true});
 await page.keyboard.press('Enter');await page.addScriptTag({path:path.join(ROOT,'tools/sfx-notes.js')});
 await page.evaluate(()=>{const A=__astroRush.audio,ctx=auCtx(),SR=48000,W=.4*SR;
  const bq=(x,b,a)=>{const y=new Float32Array(x.length);let p=0,q=0,r=0,s=0;for(let i=0;i<x.length;i++){const v=b[0]*x[i]+b[1]*p+b[2]*q-a[0]*r-a[1]*s;q=p;p=x[i];s=r;r=v;y[i]=v}return y};
  /* BS.1770's K-weighting at 48 kHz: a shelf for the head, then a high-pass for how little we hear of the lows */
  const K=x=>bq(bq(x,[1.53512485958697,-2.69169618940638,1.19839281085285],[-1.69065929318241,.73248077421585]),[1,-2,1],[-1.99004745483398,.99007225036621]);
  const lufs=p=>p>0?-.691+10*Math.log10(p):-99;
  /* mean square of both channels in 400 ms blocks, one every step samples */
  const blocks=(chs,step,pad)=>{const ks=chs.map(x=>{const y=new Float32Array(x.length+pad);y.set(x);return K(y)}),n=ks[0].length,out=[];let s=0;
   for(let i=0;i<n;i++){for(const k of ks)s+=k[i]*k[i]-(i>=W?k[i-W]*k[i-W]:0);if(i>=W-1&&(i+1-W)%step===0)out.push(s/W)}return out};
  const L=window.__loud={SR,
   moment:b=>lufs(Math.max(...blocks([b.getChannelData(0),b.getChannelData(1)],480,W))),
   integrated(b,secs){const n=Math.min(b.length,(secs||1e9)*SR),P=blocks([0,1].map(c=>b.getChannelData(Math.min(c,b.numberOfChannels-1)).subarray(0,n)),4800,0),mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
    const loud=P.filter(p=>lufs(p)>-70),gate=lufs(mean(loud))-10;return lufs(mean(loud.filter(p=>lufs(p)>gate)))},
   peak(b){let p=0;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c))p=Math.max(p,Math.abs(v));return 20*Math.log10(p)},
   decode:async url=>new OfflineAudioContext(2,1,SR).decodeAudioData(await(await fetch(url)).arrayBuffer()),
   async layers(k){if(k==='overmindBrass')return[[0,L.brass||(L.brass=await L.decode('assets/audio/sfx/overmind-braaam.mp3'))]];
    const p=A.SFX[k];return(Array.isArray(p)?p:[[0,p]]).map(([t,q])=>[t,sfxBuf(q)])},
   /* cues [layers, start in ms, rate] through the effects bus, .8 at full volume */
   async mix(cues){const end=Math.max(...cues.flatMap(([ls,at,r])=>ls.map(([t,b])=>at/1000+(t/1000+b.duration)/r))),c=new OfflineAudioContext(2,Math.ceil(end*SR)+1,SR),g=c.createGain();g.gain.value=.8;g.connect(c.destination);
    for(const[ls,at,r]of cues)for(const[t,b]of ls){const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=r;s.connect(g);s.start((at+t/r)/1000)}return c.startRendering()},
   tracks:{}}});
 console.log('sound effects: loudest 400 ms in LUFS, and peak in dBFS');
 const snd=await page.evaluate(async()=>{const L=__loud,X=__astroRush.audio.SFX,out={};
  for(const k in X){const noisy=k!=='overmindBrass'&&(Array.isArray(X[k])?X[k]:[[0,X[k]]]).some(([,q])=>q.wave_type===3),m=[],p=[];
   for(let i=0;i<(noisy?8:1);i++){const b=await L.mix([[await L.layers(k),0,1]]);m.push(L.moment(b));p.push(L.peak(b))}   // noise differs in each session
   m.sort((a,b)=>a-b);out[k]=[m[m.length>>1],Math.max(...p)]}return out});
 for(const[k,[m,p]]of Object.entries(snd).sort((a,b)=>a[1][0]-b[1][0]))console.log('  '+k.padEnd(18),m.toFixed(1).padStart(6),p.toFixed(1).padStart(6));
 for(const k in snd){const t=SOUNDS[k];ok(t!=null,k+' has no level in SOUNDS');ok(Math.abs(snd[k][0]-t)<=1.5,`${k} is ${snd[k][0].toFixed(1)} LUFS, should be about ${t}`);ok(snd[k][1]<-1,`${k} peaks at ${snd[k][1].toFixed(1)} dBFS, should stay under -1`)}
 console.log('music: average in LUFS, and peak in dBFS');
 const mus=await page.evaluate(async opening=>{const L=__loud,M=__astroRush.audio.MUSIC,out={};
  for(const k in M){const b=await L.decode(M[k].src),g=20*Math.log10(M[k].volume);L.tracks[k]=b;out[k]=[L.integrated(b,opening[k])+g,L.peak(b)+g]}return out},OPENING);
 for(const k in mus){console.log('  '+k.padEnd(18),mus[k][0].toFixed(1).padStart(6),mus[k][1].toFixed(1).padStart(6));ok(Math.abs(mus[k][0]-TRACKS[k])<=.7,`${k} music is ${mus[k][0].toFixed(1)} LUFS, should be about ${TRACKS[k]}`)}
 console.log('scenes, die rolls Off: peak in dBFS of the effects alone, then over the music (the middle and the worst of 30 moments)');
 const scenes=await page.evaluate(async music=>{const L=__loud,M=__astroRush.audio.MUSIC,out=[],FAST=['laserCharge','mirrorSignal','mirrorDeploy','mirrorRetract','pulseSweep','wallRumble'];
  for(const sc of SFX_NOTES.scenes){if(/reveals itself/.test(sc.name))continue;   // pulsemix.js meters the real one, with its own volumes
   const track=music.find(([re])=>new RegExp(re,'i').test(sc.name))[1];
   for(const speed of[1,.5]){let alone=-99,over=-99;const all=[];
    /* as the game does: the same sound asked for twice at once plays 130 ms apart (sfxAt), and with die rolls Off the turn's end waits 200 ms */
    for(let n=0;n<3;n++){const bufs={};for(const[k]of sc.steps)bufs[k]=bufs[k]||await L.layers(k);
     const seen={},b=await L.mix(sc.steps.map(([k,w,d=0])=>{const at=w*speed+d+(k==='turnEnd'?200:0),n=seen[k+at]=(seen[k+at]??-1)+1;return[bufs[k],at+130*n,FAST.includes(k)?1/speed:1]}));alone=Math.max(alone,L.peak(b));
     if(!track)continue;const t=L.tracks[track],g=M[track].volume,x=[0,1].map(c=>b.getChannelData(c)),y=[0,1].map(c=>t.getChannelData(Math.min(c,t.numberOfChannels-1)));
     for(let i=0;i<10;i++){const at=Math.floor(Math.random()*Math.max(1,t.length-b.length));let p=0;for(const c of[0,1])for(let j=0;j<b.length;j++)p=Math.max(p,Math.abs(x[c][j]+g*(y[c][at+j]||0)));over=Math.max(over,20*Math.log10(p));all.push(20*Math.log10(p))}}
    all.sort((a,b)=>a-b);
    out.push([sc.name,speed<1?'Fast':'Normal',track,alone,track?all[all.length>>1]:null,track?over:null])}}return out},SCENE_MUSIC.map(([re,k])=>[re.source,k]));
 for(const[n,sp,t,a,mid,o]of scenes){console.log('  '+(n+', '+sp).padEnd(44),a.toFixed(1).padStart(6),o==null?'':mid.toFixed(1).padStart(6)+o.toFixed(1).padStart(6)+'  '+t);
  ok(a<0,`${n}, ${sp}: the effects peak at ${a.toFixed(1)} dBFS`);if(o!=null)ok(mid<0&&o<1,`${n}, ${sp}: effects over the ${t} music peak at ${mid.toFixed(1)}, at worst ${o.toFixed(1)} dBFS`)}
 console.log('errors',JSON.stringify(errors));await browser.close();
 console.log(fails.length?'FAILED '+fails.length:report?'report only':'all ok');process.exit(fails.length||errors.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
