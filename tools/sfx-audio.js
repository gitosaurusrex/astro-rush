/* Web Audio rendering for Audio Workbench. All times inside this module are seconds. */
'use strict';
const Sound = (() => {
 const hz = 44100;
 let generation = 0, analyser, moving, frame;
 const variations = new Map();
 // One pitch roll per cue, shared across its layers. Remember B's roll for its next WAV.
 function parts(value,key,offset=0,rate=1,u=Math.random()*2-1) {
  if(key) variations.set(key,u);
  return layerParts(value,key).map(({p,t})=>{
   const {data,rate:sampleRate}=renderNative(p);
   const pitch=p.fx?.vary ? 2**(u*FXL.val(p.fx.vary,'vary').semi/12) : 1;
   return {data,sampleRate,fx:p.fx,u,rate,at:offset+t/1000/rate,duration:data.length/sampleRate/rate/pitch};
  }).filter(p=>p.data.length);
 }
 function end(list){return list.reduce((len,p)=>Math.max(len,p.at+p.duration),0)}
 function schedule(ctx,bus,list,start,track) {
  for(const p of list) {
   const s=ctx.createBufferSource();
   s.buffer=ctx.createBuffer(1,p.data.length,p.sampleRate);
   s.buffer.copyToChannel(p.data,0);
   s.playbackRate.value=p.rate;
   (p.fx&&FXL ? FXL.route(ctx,s,p.fx,p.u) : s).connect(bus);
   s.start(start+p.at);
   track?.(s,start+p.at);
  }
 }
 // Render an actual stereo graph. The editor master is a monitor trim and never printed.
 // length: the shortest render in seconds, so music can run on past the last cue.
 async function render(list,level=1,music=null,length=0) {
  const seconds=Math.max(end(list),length);
  if(seconds>90 || !Number.isFinite(seconds)) throw Error('Shorten the scene to 90 seconds or less.');
  const ctx=new OfflineAudioContext(2,Math.max(1,Math.ceil(seconds*hz)),hz);
  const bus=ctx.createGain();bus.gain.value=.8*level;bus.connect(ctx.destination);
  schedule(ctx,bus,list,0);
  if(music){
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=music.buffer;src.loop=music.loop;
   gain.gain.value=music.gain;
   src.connect(gain).connect(ctx.destination);src.start(0,music.offset||0);
  }
  return ctx.startRendering();
 }
 function peaks(buf,from=0,to=buf.length) {
  return [0,1].map(c=>{
   const data=buf.getChannelData(c);let peak=0;
   for(let i=from;i<Math.min(to,data.length);i++)peak=Math.max(peak,Math.abs(data[i]));
   return peak;
  });
 }
 function wav(buf) {
  const bytes=buf.length*4,b=new ArrayBuffer(44+bytes),d=new DataView(b);
  function word(at,t){for(let i=0;i<t.length;i++)d.setUint8(at+i,t.charCodeAt(i))}
  word(0,'RIFF');d.setUint32(4,36+bytes,true);word(8,'WAVEfmt ');
  d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,2,true);
  d.setUint32(24,hz,true);d.setUint32(28,hz*4,true);d.setUint16(32,4,true);d.setUint16(34,16,true);
  word(36,'data');d.setUint32(40,bytes,true);
  // Trim both channels equally only if necessary to avoid hard clipping.
  const scale=32767/Math.max(1,...peaks(buf));
  for(let c=0;c<2;c++){
   const a=buf.getChannelData(c);
   for(let i=0;i<a.length;i++)d.setInt16(44+4*i+2*c,Math.round(a[i]*scale),true);
  }
  return b;
 }
 // Noise layers re-render differently and drive is not linear, so measure again after each step, up to four passes.
 async function trim(k){
  stop();
  const original=cur(k),token=generation,roll=variations.get(k),peakDb=async v=>20*Math.log10(Math.max(...peaks(await render(parts(v,null,0,1,roll)))));
  try{
   let v=clone(original),db=await peakDb(v),total=0;
   if(k!==S.sel||cur(k)!==original||token!==generation)return;
   if(db<=-1)return toast('Peak already at or below −1 dBFS');
   for(let pass=0;pass<4&&db>-1;pass++){
    const step=-1.05-db;total+=step;
    for(const [,p] of layersOf(v))volBy(p,step);
    db=await peakDb(v);
    if(k!==S.sel||cur(k)!==original||token!==generation)return;
   }
   editV(()=>v);
   toast('All B layers lowered by '+(-total).toFixed(1)+' dB · peak '+db.toFixed(1)+' dBFS');
  }catch(e){toast(e.message)}
 }
 async function downloadWav(k) {
  try {
   const file='astro-rush-'+k+(edited(k)?'-edit':'')+'.wav';
   const buf=await render(parts(cur(k),null,0,1,variations.get(k)));
   const peak=Math.max(...peaks(buf));
   download(file,wav(buf),'audio/wav');
   toast('Full stereo B'+(peak>1?' · trimmed '+(20*Math.log10(peak)).toFixed(1)+' dB to prevent clipping':' · 44.1 kHz'));
  } catch(e){toast(e.message)}
 }
 // A stored ZIP needs no external library or server. Entry names come from the ASCII game keys.
 async function pack(button,status){
  button.disabled=true;
  const files=S.keys.map(k=>({k,value:clone(cur(k)),roll:variations.get(k)}));
  const crcTable=Uint32Array.from({length:256},(_,v)=>{
   for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);
   return v;
  });
  const pieces=[],directory=[];
  let offset=0,dirSize=0,trimmed=0;
  try{
   for(const [i,{k,value,roll}] of files.entries()){
    if(!button.isConnected||!$('dlg').open)return;
    status.textContent='Rendering '+(i+1)+' / '+files.length+' · '+k;
    const buf=await render(parts(value,null,0,1,roll));
    if(Math.max(...peaks(buf))>1)trimmed++;
    const data=new Uint8Array(wav(buf)),name=new TextEncoder().encode(k+'.wav');
    let crc=-1;
    for(const byte of data)crc=(crc>>>8)^crcTable[(crc^byte)&255];
    // Version needed, flags, method, time/date, CRC, sizes and name length are shared by both headers.
    const local=new DataView(new ArrayBuffer(30)),entry=new DataView(new ArrayBuffer(46));
    local.setUint32(0,0x04034b50,true);
    local.setUint16(4,20,true);local.setUint16(12,33,true);
    local.setUint32(14,~crc,true);
    local.setUint32(18,data.length,true);local.setUint32(22,data.length,true);local.setUint16(26,name.length,true);
    entry.setUint32(0,0x02014b50,true);entry.setUint16(4,20,true);
    new Uint8Array(entry.buffer).set(new Uint8Array(local.buffer,4),6);
    entry.setUint32(42,offset,true);
    pieces.push(local,name,data);directory.push(entry,name);
    offset+=30+name.length+data.length;dirSize+=46+name.length;
   }
   if(!button.isConnected||!$('dlg').open)return;
   const footer=new DataView(new ArrayBuffer(22));
   footer.setUint32(0,0x06054b50,true);
   footer.setUint16(8,files.length,true);footer.setUint16(10,files.length,true);
   footer.setUint32(12,dirSize,true);footer.setUint32(16,offset,true);
   download('astro-rush-sounds.zip',new Blob([...pieces,...directory,footer]),'application/zip');
   status.textContent=files.length+' WAVs · '+trimmed+' trimmed to avoid clipping';
  }catch(e){status.textContent=e.message}
  finally{button.disabled=false}
 }
 function stop(){
  ++generation;
  if(moving){moving.stop();moving=null}
  cancelAnimationFrame(frame);
  Studio.clearCursor();
  Mixer.stopped();
 }
 function watch(ctx,start,duration,loop,update) {
  cancelAnimationFrame(frame);
  const tick=()=>{
   const t=Math.max(0,ctx.currentTime-start);
   if(!loop&&t>=duration){Studio.clearCursor();Mixer.stopped();return}
   update(loop?t%duration:t);
   frame=requestAnimationFrame(tick);
  };
  tick();
 }
 // Offline audio already contains the game's 0.8 gain.
 function playRendered(buf,start,finish,loop,update) {
  const ctx=ac(),s=ctx.createBufferSource();
  s.buffer=buf;
  const gain=ctx.createGain();gain.gain.value=1/.8;
  s.connect(gain).connect(BUS);
  s.loop=loop;s.loopStart=start;s.loopEnd=finish;
  const at=ctx.currentTime+.01;
  if(loop)s.start(at,start);else s.start(at,start,finish-start);
  moving=s;
  watch(ctx,at,finish-start,loop,t=>update(t+start));
 }
 // Hann-windowed 512-point FFT. Bound the work by display width, even on long edits.
 function spectrogram(cv,data,start,span){
  const w=cv.width=Math.max(64,Math.min(540,cv.clientWidth)),h=cv.height;
  const c=cv.getContext('2d'),pixels=c.createImageData(w,h);
  const n=512,re=new Float32Array(n),im=new Float32Array(n);
  const hann=Float32Array.from(re,(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1)));
  const reverse=Uint16Array.from(re,(_,i)=>{
   let r=0;for(let b=1;b<n;b*=2){r=r*2+(i&1);i>>=1}return r;
  });
  for(let x=0;x<w;x++){
   const from=Math.round((start+x/w*span)*hz)-n/2;
   for(let i=0;i<n;i++)re[reverse[i]]=(data[from+i]||0)*hann[i];
   im.fill(0);
   for(let size=2;size<=n;size*=2){
    const half=size/2;
    for(let k=0;k<half;k++){
     const cos=Math.cos(2*Math.PI*k/size),sin=-Math.sin(2*Math.PI*k/size);
     for(let i=k;i<n;i+=size){
      const j=i+half,r=cos*re[j]-sin*im[j],v=sin*re[j]+cos*im[j];
      re[j]=re[i]-r;im[j]=im[i]-v;re[i]+=r;im[i]+=v;
     }
    }
   }
   for(let y=0;y<h;y++){
    const k=Math.round(2**(8*y/h)),power=re[k]**2+im[k]**2;
    const v=Math.max(0,Math.min(1,1+Math.log10(power/16384+1e-9)/7));
    const i=4*((h-1-y)*w+x);
    pixels.data[i]=12+240*v*v;pixels.data[i+1]=19+215*v;
    pixels.data[i+2]=32+380*v*(1-v)+76*v;pixels.data[i+3]=255;
   }
  }
  c.putImageData(pixels,0,0);
  c.fillStyle='#ecf1fa';c.font='10px monospace';c.shadowColor='black';c.shadowBlur=4;
  for(const f of [125,500,2000,8000])c.fillText(f+' Hz',5,h-Math.log2(f*n/hz)*h/8);
 }
 function spectrum(cv){
  if(!analyser){analyser=ac().createAnalyser();analyser.fftSize=2048;BUS.connect(analyser)}
  const values=new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(values);
  const c=cv.getContext('2d'),w=cv.width,h=cv.height;
  c.clearRect(0,0,w,h);
  for(let i=0;i<96;i++){
   const l=Math.floor(2**(i/96*10)),r=Math.ceil(2**((i+1)/96*10));
   let v=0;for(let j=l;j<r;j++)v=Math.max(v,values[j]||0);
   c.fillStyle='hsl('+(178+i*.85)+' 75% 66%)';
   c.fillRect(w*i/96,h-28-v*.48,w/96-2,Math.max(2,v*.48));
  }
  c.font='18px monospace';c.fillStyle='#a8bbcd';
  [40,160,640,2500,10000].forEach(x=>c.fillText(x+' Hz',Math.max(0,Math.log2(x*2048/AC.sampleRate)*w/10-24),h-4));
 }
 return {parts,schedule,render,end,peaks,stop,watch,playRendered,trim,downloadWav,pack,spectrum,spectrogram,get generation(){return generation}};
})();
