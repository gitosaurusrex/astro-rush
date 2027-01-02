// Install before the first user gesture. Measure the effects bus after gain, pan and fades.
// The worklet is a silent tap. Keep per-block peaks only when a test needs a time window.
const METER=(trace=false)=>{window.__started=[];window.__meter={ready:null,bus:null,peak:0,loud:[],blocks:trace?[]:null};const M=window.__meter,con=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(to,...r){
  if(to===this.context.destination&&!M.bus&&this instanceof GainNode){M.bus=this;const c=this.context;
   const src=`registerProcessor('peak',class extends AudioWorkletProcessor{process(i){let p=0;for(const c of i[0]||[])for(const v of c)p=Math.max(p,Math.abs(v));if(p)this.port.postMessage([p,currentTime]);return true}})`;
   M.ready=c.audioWorklet.addModule('data:text/javascript,'+encodeURIComponent(src)).then(()=>{const n=new AudioWorkletNode(c,'peak');
    n.port.onmessage=e=>{const[p,t]=e.data;if(p>M.peak){M.peak=p;M.peakAt=t}if(M.blocks)M.blocks.push([t,p]);if(p>.001)M.loud.push(t)};con.call(this,n);con.call(n,c.destination)})}
  return con.call(this,to,...r)};
 const st=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(when=0,...r){const c=this.context,at=Math.max(when,c.currentTime);
  const sound={name:window.__last,channels:this.buffer.numberOfChannels,at,end:at+this.buffer.duration/this.playbackRate.value};
  if(trace)sound.buf=this.buffer;
  window.__started.push(sound);return st.call(this,when,...r)}};
/* name each start after the sound the game last read, to identify overlapping effects */
const NAMES=()=>{const X=__astroRush.audio.SFX;for(const k of Object.keys(X)){let v=X[k];Object.defineProperty(X,k,{get(){window.__last=k;return v},set(n){v=n},enumerable:true,configurable:true})}};
const ready=page=>page.waitForFunction(()=>__meter.bus&&__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:30000}).then(()=>page.evaluate(()=>__meter.ready));
const reset=page=>page.evaluate(()=>{__meter.peak=0;__meter.peakAt=null;__meter.loud.length=0;__started.length=0;if(__meter.blocks)__meter.blocks.length=0});
/* wait for every sound to end, then the peak in dBFS at full volume (the bus is .8 x the volume slider) */
const read=async page=>{await page.waitForFunction(()=>{const c=__meter.bus.context;return __started.every(s=>s.end<c.currentTime-.1)},null,{timeout:20000});
 return page.evaluate(()=>({peak:+(20*Math.log10(__meter.peak*.8/__meter.bus.gain.value)).toFixed(2),peakAt:__meter.peakAt,sounds:__started.slice(),loud:__meter.loud.slice()}))};
module.exports={METER,NAMES,ready,reset,read};
