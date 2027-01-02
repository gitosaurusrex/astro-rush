/* Astro Rush sound effects: post effects for jsfxr sounds (v0.34.0).
   jsfxr has no reverb, echo or distortion of its own, so a sound in index.html's SFX object can carry an "fx" object
   alongside its jsfxr params, for example "fx":{"reverb":{"room":0.6,"damp":0.5,"mix":0.3}}. The game renders the jsfxr
   sound once, runs it through these effects (sfxBuf in index.html), and caches the result, so an effect costs nothing per
   play. The sound workbench (tools/sfx.html) loads this same file, so what it plays is what the game plays.
   Effects run in a fixed order: reverse, drive, crush, tremolo, echo, reverb, fade. Every one is deterministic. Two more,
   vary (pitch variety) and pan, act as the sound plays (route()), so a sound comes out a little different each time.
   The reverb is Freeverb (Jezar at Dreampoint, public domain): eight lowpass-feedback comb filters into four allpasses,
   with its published tunings, mono. */
(function(root){
'use strict';
/* each effect: label, the preset it starts on (def), a one-line blurb, its params [key, label, min, max, step, default, help], and presets */
const DEFS={
 reverse:{label:'Reverse',blurb:'Plays the sound backwards: a sucking, charging-up swell.',params:[],presets:{}},
 drive:{label:'Drive',def:'Crunch',blurb:'Overdrive: rounds the peaks off into a gritty, louder-feeling crunch.',params:[
   ['amount','Drive',0,1,.01,.4,'How hard it is pushed. The peak level stays the same; the sound gets denser and grittier.']],
  presets:{Warm:{amount:.2},Crunch:{amount:.45},Fuzz:{amount:.85}}},
 crush:{label:'Bitcrush',def:'8-bit',blurb:'Lo-fi: fewer bits and a lower sample rate, like an old console.',params:[
   ['bits','Bits',2,16,1,6,'Fewer bits add a gritty hiss.'],
   ['rate','Downsample',1,16,1,3,'Holds each sample this many times: higher is crunchier and more aliased.']],
  presets:{'8-bit':{bits:8,rate:2},'Old console':{bits:5,rate:4},Broken:{bits:3,rate:8}}},
 tremolo:{label:'Tremolo',def:'Pulse',blurb:'A volume flutter: pulsing alarms, humming fields, a sputtering engine.',params:[
   ['rate','Speed (Hz)',1,40,.5,12,'Pulses per second.'],
   ['depth','Depth',0,1,.01,.6,'How far the volume dips.']],
  presets:{Pulse:{rate:6,depth:.7},Flutter:{rate:16,depth:.5},Buzz:{rate:32,depth:.8}}},
 echo:{label:'Echo',def:'Slapback',blurb:'Repeats of the sound, each one quieter and darker.',params:[
   ['time','Delay (ms)',20,800,5,180,'Time between repeats.'],
   ['fb','Repeats',0,.9,.01,.4,'How much of each repeat feeds the next: more means more repeats.'],
   ['damp','Darkness',0,1,.01,.3,'Each repeat loses this much of its highs.'],
   ['mix','Mix',0,1,.01,.35,'How loud the echoes are next to the sound itself.'],
   ['shift','Pitch per repeat',-12,12,.5,0,'Each repeat climbs (+) or falls (−) this many semitones. 0 keeps the pitch.']],
  presets:{Slapback:{time:90,fb:.15,damp:.2,mix:.35},Canyon:{time:380,fb:.5,damp:.4,mix:.35},Ringing:{time:45,fb:.7,damp:.05,mix:.3},
   Rising:{time:120,fb:.55,damp:.15,mix:.4,shift:2},Falling:{time:140,fb:.55,damp:.2,mix:.4,shift:-3}}},
 reverb:{label:'Reverb',def:'Hall',blurb:'A space around the sound, from a small room to deep space.',params:[
   ['room','Size',0,1,.01,.6,'Bigger spaces ring longer.'],
   ['damp','Darkness',0,1,.01,.5,'How quickly the highs die away in the tail.'],
   ['mix','Mix',0,1,.01,.3,'How loud the reverb is next to the sound itself.']],
  presets:{'Small room':{room:.35,damp:.6,mix:.2},Hall:{room:.75,damp:.45,mix:.3},Cavern:{room:.9,damp:.3,mix:.35},'Deep space':{room:.97,damp:.2,mix:.45}}},
 fade:{label:'Fade out',def:'Medium',blurb:'Fades the sound out and cuts it there: trims a long tail, after any echo or reverb.',params:[
   ['at','Starts at (ms)',0,4000,10,400,'Where the fade begins, from the start of the sound.'],
   ['len','Fade length (ms)',10,2000,10,250,'How long the fade takes. Everything after it is cut.']],
  presets:{Short:{at:120,len:80},Medium:{at:400,len:250},Long:{at:1200,len:800}}},
 /* these two act as the sound plays, not on its samples: the game and the workbench both route each play through route() */
 vary:{label:'Pitch variety',play:true,def:'Subtle',blurb:'Each play comes out a little higher or lower, so a sound heard all the time doesn\'t tire the ear.',params:[
   ['semi','Range (semitones)',0,12,.1,.5,'Each play picks a pitch up to this far above or below; higher also plays a touch faster.']],
  presets:{Subtle:{semi:.5},Lively:{semi:1.5},Wild:{semi:4}}},
 pan:{label:'Pan',play:true,def:'Slight right',blurb:'Places the sound left or right in stereo.',params:[
   ['pan','Position',-1,1,.01,.3,'−1 is hard left, 0 the middle, +1 hard right.']],
  presets:{Left:{pan:-.6},'Slight left':{pan:-.3},Centre:{pan:0},'Slight right':{pan:.3},Right:{pan:.6}}}};
const ORDER=['reverse','drive','crush','tremolo','echo','reverb','fade'],PLAY=['vary','pan'],ALL=ORDER.concat(PLAY);
const MAX_TAIL=4;  // seconds an echo or reverb may add
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function val(fx,k){const d=DEFS[k],o={};for(const[p,,mn,mx,,df]of d.params){const v=fx&&fx[p]!=null?+fx[p]:df;o[p]=clamp(isFinite(v)?v:df,mn,mx)}return o}
/* cut a long tail where it has fallen below -80 dB, with a 20 ms fade */
function trimTail(y,from,sr){let end=y.length;while(end>from&&Math.abs(y[end-1])<1e-4)end--;end=Math.min(y.length,end+Math.round(.02*sr));
 const f=Math.min(end-from,Math.round(.02*sr));for(let i=0;i<f;i++)y[end-1-i]*=i/f;return y.subarray(0,end)}
const FX={
 reverse(x){return x.slice().reverse()},
 drive(x,sr,{amount}){if(amount<=0)return x;const k=1+amount*24;let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));if(!pk)return x;
  const n=Math.tanh(k*pk)/pk,y=new Float32Array(x.length);for(let i=0;i<x.length;i++)y[i]=Math.tanh(k*x[i])/n;return y},
 crush(x,sr,{bits,rate}){const q=Math.pow(2,bits-1),y=new Float32Array(x.length);let h=0;
  for(let i=0;i<x.length;i++){if(i%rate===0)h=Math.round(x[i]*q)/q;y[i]=h}return y},
 tremolo(x,sr,{rate,depth}){const y=new Float32Array(x.length),w=2*Math.PI*rate/sr;for(let i=0;i<x.length;i++)y[i]=x[i]*(1-depth*.5*(1-Math.cos(w*i)));return y},
 echo(x,sr,{time,fb,damp,mix,shift}){if(shift)return echoShift(x,sr,{time,fb,damp,mix,shift});const D=Math.max(1,Math.round(time*sr/1000)),reps=fb>0?Math.min(40,Math.ceil(Math.log(.001)/Math.log(fb))):1;
  const n=x.length+Math.min(Math.round(MAX_TAIL*sr),D*(reps+1)),w=new Float32Array(n),y=new Float32Array(n);let lp=0;
  for(let i=0;i<n;i++){if(i>=D){const s=(i-D<x.length?x[i-D]:0)+fb*w[i-D];lp+= (s-lp)*(1-damp*.85);w[i]=lp}y[i]=(i<x.length?x[i]:0)+mix*w[i]}
  return trimTail(y,x.length,sr)},
 fade(x,sr,{at,len}){const a=Math.round(at*sr/1000),l=Math.max(1,Math.round(len*sr/1000)),n=Math.min(x.length,a+l),y=x.slice(0,n);
  for(let i=Math.max(0,a);i<n;i++)y[i]*=1-(i-a)/l;return y},
 reverb(x,sr,{room,damp,mix}){const sc=sr/44100,CT=[1116,1188,1277,1356,1422,1491,1557,1617],AT=[556,441,341,225];
  const fb=room*.28+.7,d=damp*.4,cb=CT.map(t=>({b:new Float32Array(Math.max(1,Math.round(t*sc))),i:0,s:0})),ab=AT.map(t=>({b:new Float32Array(Math.max(1,Math.round(t*sc))),i:0}));
  const n=x.length+Math.round(MAX_TAIL*sr),y=new Float32Array(n),wet=mix*4,dry=1-mix*.5;
  for(let i=0;i<n;i++){const inp=(i<x.length?x[i]:0)*.015;let o=0;
   for(const c of cb){const v=c.b[c.i];c.s=v*(1-d)+c.s*d;c.b[c.i]=inp+c.s*fb;if(++c.i>=c.b.length)c.i=0;o+=v}
   for(const a of ab){const v=a.b[a.i],out=v-o;a.b[a.i]=o+v*.5;if(++a.i>=a.b.length)a.i=0;o=out}
   y[i]=(i<x.length?x[i]:0)*dry+o*wet}
  return trimTail(y,x.length,sr)}};
/* an echo whose every repeat is pitched shift semitones from the one before: each repeat is the last one resampled,
   darkened and turned down, laid in at its own delay */
function echoShift(x,sr,{time,fb,damp,mix,shift}){const D=Math.max(1,Math.round(time*sr/1000)),r=Math.pow(2,shift/12),cap=x.length+Math.round(MAX_TAIL*sr);
 const taps=[];let cur=x,g=mix,k=1;
 while(k<=40&&g>.001&&k*D<cap){const n=Math.max(1,Math.floor(cur.length/r)),nx=new Float32Array(n);let lp=0;
  for(let i=0;i<n;i++){const f=i*r,j=f|0,a=cur[j]||0,b=cur[j+1]||0,s=a+(b-a)*(f-j);lp+=(s-lp)*(1-damp*.85);nx[i]=lp}
  taps.push([k*D,nx,g]);cur=nx;g*=fb;k++;if(fb<=0)break}
 const n=Math.min(cap,taps.reduce((m,[o,b])=>Math.max(m,o+b.length),x.length)),y=new Float32Array(n);y.set(x.subarray(0,Math.min(x.length,n)));
 for(const[o,b,gg]of taps)for(let i=0;i<b.length&&o+i<n;i++)y[o+i]+=b[i]*gg;
 return trimTail(y,x.length,sr)}
/* run a sound's fx object over its samples; returns new samples (or the same array when there is nothing to do) */
function apply(x,fx,sr=44100){if(!fx)return x;let y=x;for(const k of ORDER){if(!fx[k])continue;y=FX[k](y,sr,val(fx[k],k))}return y}
const has=fx=>!!fx&&ORDER.some(k=>fx[k]);
/* the play-time part: set a buffer source's rate for Pitch variety (u is one random number in -1..1 per play, shared by
   every layer of the sound so they stay in tune) and put a panner after it for Pan; returns the node to connect onward */
function route(ctx,src,fx,u){if(!fx)return src;
 if(fx.vary){const{semi}=val(fx.vary,'vary');if(semi)src.playbackRate.value*=Math.pow(2,u*semi/12)}
 if(fx.pan&&ctx.createStereoPanner){const{pan}=val(fx.pan,'pan');if(pan){const p=ctx.createStereoPanner();p.pan.value=pan;src.connect(p);return p}}
 return src}
/* the game's side: an AudioBuffer in, an AudioBuffer out */
function applyBuffer(buf,fx,ctx){if(!buf||!has(fx))return buf;const y=apply(buf.getChannelData(0),fx,buf.sampleRate);
 const b=ctx.createBuffer(1,y.length,buf.sampleRate);b.copyToChannel(y instanceof Float32Array?y:Float32Array.from(y),0);return b}
// Game and Workbench use milliseconds. Space near-simultaneous copies of a sound,
// and leave room for the last shot when there is no roll to wait for.
function cueTime(last,key,ms){
 const prev=last[key];
 if(!prev||Math.abs(ms-prev.at)>=30){last[key]={at:ms,count:0};return ms}
 prev.count=Math.min(3,prev.count+1);
 return ms+130*prev.count
}
const turnDelay=diceOff=>diceOff?200:0;
const fastRate=['wallRumble','pulseSweep','laserCharge','mirrorSignal','mirrorDeploy','mirrorRetract'];
function sceneTimes(steps,speed,rollMs,gameTiming){
 const last=Object.create(null);
 return steps.map(([k,wait,delay=0,rolls=0,pinned=false])=>{
  let t=wait*speed+rolls*rollMs+delay;
  if(gameTiming&&!pinned)t=cueTime(last,k,t+(k==='turnEnd'?turnDelay(rollMs===0):0));
  return {k,t,rate:fastRate.includes(k)?1/speed:1}
 })
}
root.SFXFX={cueTime,turnDelay,sceneTimes,DEFS,ORDER,PLAY,ALL,apply,applyBuffer,route,has,val};
})(typeof window!=='undefined'?window:globalThis);
