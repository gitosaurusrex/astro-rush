/* Scene timelines follow the game's wait, fixed delay and die-roll clocks independently. */
'use strict';
const Mixer=(()=>{
 const defaults=()=>({music:'',musicAt:0,sfx:1,volume:1,monitor:'stereo',limit:false,repeat:false});
 // With a track on, the mix runs at least MIN_S seconds and TAIL_S past the last cue, so the music is heard under and after it.
 const MIN_S=8,TAIL_S=2;
 let options=defaults(),id=0,scene=null,solo=-1,muted=new Set(),tracks={},decoded,rendered,dirty=false;
 const panel=$('pane-ctx');
 const opt=(key,label,val)=>'<option value="'+esc(String(key))+'" '+(key===val?'selected':'')+'>'+esc(label)+'</option>';
 const db=v=>v>0?(20*Math.log10(v)).toFixed(1):'−∞';
 const fmtAt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 const choices=()=>NOTES.scenes.concat(Studio.saved.scenes);
 function reset(){
  scene=null;id=0;options=defaults();solo=-1;muted.clear();dirty=false;rendered=null;
 }
 function load(i){
  stopAll();reset();id=i;scene=clone(choices()[i]||NOTES.scenes[0]);
  if(i<NOTES.scenes.length)scene.gameTiming=true;
  Object.assign(options,scene.mix);
  if(scene.dice)S.dice=scene.dice;
  if(scene.speed)S.speed=scene.speed;
 }
 function open(i){
  load(i);renderCtx();panel.scrollTop=0;play();
 }
 function cues(){
  const times=sceneTimes(scene);
  $('cueList').innerHTML=times.map(({k,t,rate},i)=>`
   <div class="cue">
    <select data-key="${i}" aria-label="Cue ${i+1} sound">${S.keys.map(x=>opt(x,noteOf(x).name,k)).join('')}</select>
    <input data-time="${i}" type="number" min="0" max="60000" step="1" aria-label="Cue ${i+1} start in milliseconds" value="${Math.round(t)}" title="Set a fixed start in milliseconds${rate===2?' · 2× rate':''}">
    <button data-cue-mute="${i}" aria-label="Mute cue ${i+1}" aria-pressed="${muted.has(i)}">M</button>
    <button data-cue-solo="${i}" aria-label="Solo cue ${i+1}" aria-pressed="${solo===i}">S</button>
    <button data-cue-remove="${i}" aria-label="Remove cue ${i+1}" ${times.length===1?'disabled':''}>×</button>
   </div>`).join('');
 }
 function mount(){
  if(panel.hidden||!S.sel)return;
  if(!scene)load(Math.max(0,NOTES.scenes.findIndex(s=>s.steps.some(([key])=>key===S.sel))));
  // Read only the game's local soundtrack entries. Load and decode one track on demand.
  tracks={};
  for(const m of S.src.matchAll(/(\w+):\s*\{src:'(assets\/audio\/music\/[\w-]+\.mp3)',\s*volume:([.\d]+),\s*loop:(true|false)/g)){
   tracks[m[1]]={src:'../'+m[2],gain:+m[3],loop:m[4]==='true'};
  }
  const box=$('mixer'),timing=panel.querySelector(':scope > .opt')||$('timing')?.firstElementChild;
  box.innerHTML=`
   <div class="caption">Scene mixer <button id="newScene">＋ New</button></div>
   <select id="scenePick" aria-label="Scene">${dirty?opt(-1,"Unsaved scene",-1):""}${choices().map((s,i)=>opt(i,(i>=NOTES.scenes.length?'★ ':'')+s.name,dirty?-1:id)).join('')}</select>
   <div class="opt"><button id="mixPlay" class="pri">▶ Play mix</button><button id="mixStop" aria-label="Stop scene">■</button>
   <label><input type="checkbox" data-mix="repeat" ${options.repeat?'checked':''}> Repeat</label><span id="mixTime"></span></div>
   <div class="mixwave"><canvas id="mixPlot" height="144"></canvas><i class="cursor" id="mixLine" hidden></i></div>
   ${['L','R'].map(k=>'<div class="meter">'+k+'<div><i id="meter'+k+'"></i></div><output id="peak'+k+'">—</output></div>').join('')}
   <p id="mixStatus" class="note" role="status">Play to measure combined peaks before monitoring.</p>
   <label class="mixrow">Track<select data-mix="music">${opt('','No music',options.music)+Object.keys(tracks).map(k=>opt(k,k[0].toUpperCase()+k.slice(1),options.music)).join('')}</select></label>
   <label class="mixrow from">From<input data-mix="musicAt" type="number" min="0" max="600" step="1" value="${options.musicAt}" aria-label="Start the music this many seconds into the track" ${options.music?'':'disabled'}><output>s into the track</output></label>
   ${[['sfx','Effects'],['volume','Music']].map(([key,name])=>`<label class="mixrow">${name}<input data-mix="${key}" type="range" min="0" max="1" step=".01" value="${options[key]}"><output>${Math.round(options[key]*100)}%</output></label>`).join('')}
   <div class="opt"><select data-mix="monitor" aria-label="Monitor"><option value="stereo">Stereo</option><option value="mono">Mono</option><option value="phone">Phone speaker</option></select>
   <label><input data-mix="limit" type="checkbox" ${options.limit?'checked':''}> Limiter</label></div>
   <div id="timing"></div>
   <details id="cuePanel"><summary>Arrange cues · ${scene.steps.length}</summary>
   <p class="note">Starts in ms. Editing a start pins it to that time at every speed. Mute and solo are temporary.</p>
   <div id="cueList"></div><button id="cueAdd">＋ Add selected sound</button></details>
   <div class="opt"><input id="sceneName" type="text" aria-label="Scene name" placeholder="Scene name" maxlength="60" value="${esc(scene.name)}"><button id="saveScene">Save copy</button>
   ${id>=NOTES.scenes.length?'<button id="deleteScene">Delete</button>':''}</div>`;
  box.querySelector('[data-mix=monitor]').value=options.monitor;
  if(timing)$('timing').append(timing);
  cues();
  $('scenePick').onchange=e=>{load(+e.target.value);renderCtx()};
  $('newScene').onclick=()=>{
   load(0);scene={name:'New scene',steps:[[S.sel,0]]};id=-1;dirty=true;renderCtx();$('cuePanel').open=true;$('sceneName').select();
  };
  $('mixPlay').onclick=play;
  $('mixStop').onclick=stopAll;
  $('sceneName').oninput=e=>{scene.name=e.target.value;markDraft()};
  $('saveScene').onclick=()=>{
   const name=$('sceneName').value.trim();
   if(!name)return toast('Name this scene first.');
   const copy={name,steps:clone(scene.steps),gameTiming:!!scene.gameTiming,mix:{...options},speed:S.speed,dice:S.dice||'normal'};
   Studio.saved.scenes.push(copy);
   if(!Studio.persist()){Studio.saved.scenes.pop();return}
   load(choices().length-1);renderCtx();toast('Saved '+name);
  };
  if($('deleteScene'))$('deleteScene').onclick=()=>{
   if(!confirm('Delete this custom scene?'))return;
   Studio.saved.scenes.splice(id-NOTES.scenes.length,1);Studio.persist();load(0);renderCtx();
  };
  $('cueAdd').onclick=()=>{
   if(scene.steps.length>=48)return toast('Maximum 48 cues per scene.');
   const next=Math.max(...sceneTimes(scene).map(x=>x.t))+250;
   scene.steps.push([S.sel,0,Math.min(60000,Math.round(next)),0,true]);changed();
  };
  box.oninput=e=>{
   const t=e.target,k=t.dataset.mix;
   if(k&&t.type==='range')t.nextElementSibling.textContent=Math.round(t.value*100)+'%';
  };
  box.onchange=e=>{
   const t=e.target,d=t.dataset;
   if(d.mix)options[d.mix]=t.type==='checkbox'?t.checked:t.type==='range'||t.type==='number'?Math.max(0,+t.value||0):t.value;
   if(d.mix==='music')box.querySelector('[data-mix=musicAt]').disabled=!t.value;
   else if(d.key!=null)scene.steps[d.key][0]=t.value;
   else if(d.time!=null)scene.steps[d.time]=[scene.steps[d.time][0],0,Math.min(60000,Math.max(0,Math.round(+t.value))),0,true];
   else return;
   changed();
  };
  box.onclick=e=>{
   const d=e.target.dataset;
   if(d.cueMute!=null){const i=+d.cueMute;if(muted.has(i))muted.delete(i);else muted.add(i)}
   else if(d.cueSolo!=null)solo=solo===+d.cueSolo?-1:+d.cueSolo;
   else if(d.cueRemove!=null){scene.steps.splice(+d.cueRemove,1);solo=-1;muted.clear()}
   else return;
   changed(d.cueRemove!=null);
  };
  redraw();
 }
 function markDraft(){
  if(dirty)return;
  dirty=true;
  $('scenePick').prepend(new Option('Unsaved scene',-1,true,true));
 }
 function invalidate(){
  rendered=null;
  if(!$('mixPlot'))return;
  $('mixTime').textContent='';
  $('mixStatus').classList.remove('clip');
  $('mixStatus').textContent='Play to measure combined peaks before monitoring.';
  for(const k of ['L','R']){
   $('peak'+k).textContent='—';$('peak'+k).classList.remove('clip');
  }
  if(!panel.hidden)redraw();
 }
 function changed(draft=true){
  if(draft)markDraft();
  stopAll();invalidate();cues();
  $('cuePanel').querySelector('summary').textContent='Arrange cues · '+scene.steps.length;
  $('mixStatus').textContent='Mix changed. Play to measure.';
 }
 function redraw(){
  if(!$('mixPlot'))return;
  if(!rendered){
   const c=$('mixPlot').getContext('2d');
   c.clearRect(0,0,c.canvas.width,c.canvas.height);c.fillStyle='#8193ae';c.font='13px system-ui';
   // Only the layer end times are needed here. Avoid allocating and summing two waveforms per cue.
   const times=sceneTimes(scene).filter(x=>Object.hasOwn(S.game,x.k)).map(({k,t,rate})=>{
    const layers=layersOf(S.ctxOn==='b'?cur(k):S.game[k]);
    const samples=Math.max(1,...layers.map(([delay,p])=>Math.round(delay*44.1)+renderP(p).length));
    return {start:t/1000,duration:samples/44100/rate}
   });
   const total=Math.max(.25,...times.map(x=>x.start+x.duration));
   times.forEach(({start,duration},i)=>{
    c.fillStyle=['#65d9f4','#ffc36a','#bca5ff'][i%3];
    c.fillRect(start/total*c.canvas.width,25+(i%5)*20,Math.max(3,duration/total*c.canvas.width),12);
   });
   return;
  }
  Studio.plot($('mixPlot'),rendered.wave,'#77dfcd');
  ['L','R'].forEach((k,i)=>{
   $('peak'+k).textContent=db(rendered.peak[i])+' dB';
   $('peak'+k).classList.toggle('clip',rendered.peak[i]>1);
  });
  const peak=Math.max(...rendered.peak);
  $('mixStatus').textContent=(peak>1?'Over full scale by '+db(peak)+' dB':'Peak '+db(peak)+' dBFS')+' · before monitor and limiter'+(rendered.music?' · '+rendered.music:'');
  $('mixStatus').classList.toggle('clip',peak>1);
 }
 function stopped(){
  if(!$('mixLine'))return;
  $('mixLine').hidden=true;
  $('meterL').style.width=$('meterR').style.width='0%';
  $('mixPlay').textContent='▶ Play mix';
 }
 async function music(){
  const track=tracks[options.music];if(!track){decoded=null;return null}
  if(decoded?.src!==track.src){
   decoded=null;
   const response=await fetch(track.src);
   if(!response.ok)throw Error('Could not load music. Check the local server.');
   const buffer=await ac().decodeAudioData(await response.arrayBuffer());
   decoded={src:track.src,buffer};
  }
  const len=decoded.buffer.duration,at=Math.min(options.musicAt,Math.max(0,len-.05));
  return {buffer:decoded.buffer,loop:track.loop,gain:track.gain*options.volume,offset:at};
 }
 async function monitor(buf){
  if(options.monitor==='phone'){
   const c=new OfflineAudioContext(2,buf.length,buf.sampleRate),s=c.createBufferSource();
   s.buffer=buf;
   const hp=c.createBiquadFilter(),lp=c.createBiquadFilter();
   hp.type='highpass';hp.frequency.value=350;lp.type='lowpass';lp.frequency.value=6000;
   s.connect(hp).connect(lp).connect(c.destination);s.start();buf=await c.startRendering();
  }
  const a=buf.getChannelData(0),b=buf.getChannelData(1);
  // Stereo-linked peak ceiling with an 80 ms release. Monitoring only.
  let gain=1;
  for(let i=0;i<a.length;i++){
   if(options.monitor!=='stereo')a[i]=b[i]=(a[i]+b[i])*.5;
   if(options.limit){
    gain=Math.min(gain+(1-gain)/(.08*buf.sampleRate),.96/Math.max(.96,Math.abs(a[i]),Math.abs(b[i])));
    a[i]*=gain;b[i]*=gain;
   }
  }
  return buf;
 }
 async function play(){
  stopAll();ac();
  const token=Sound.generation;
  $('mixPlay').textContent='Rendering…';
  try{
   const list=sceneTimes(scene).flatMap(({k,t,rate},i)=>{
    if(solo!==-1?i!==solo:muted.has(i))return [];
    return Sound.parts(S.ctxOn==='b'?cur(k):S.game[k],S.ctxOn==='b'?k:null,t/1000,rate);
   });
   if(!list.length)throw Error('Unmute a cue to play the mix.');
   const track=await music();
   if(token!==Sound.generation)return;
   const span=track?Math.max(MIN_S,Sound.end(list)+TAIL_S):0;
   const buf=await Sound.render(list,options.sfx,track,span);
   if(token!==Sound.generation)return;
   const peak=Sound.peaks(buf),a=buf.getChannelData(0),b=buf.getChannelData(1);
   const wave=a.map((v,i)=>Math.abs(v)>Math.abs(b[i])?v:b[i]);
   const output=await monitor(buf);
   if(token!==Sound.generation)return;
   rendered={wave,peak,music:track?'music '+buf.duration.toFixed(1)+' s from '+fmtAt(track.offset):''};redraw();
   $('mixPlay').textContent='↻ Restart';
   Sound.playRendered(output,0,output.duration,options.repeat,t=>{
    if(!$('mixLine'))return;
    $('mixTime').textContent=t.toFixed(2)+' / '+output.duration.toFixed(2)+' s';
    $('mixLine').hidden=false;$('mixLine').style.left=100*t/output.duration+'%';
    const i=Math.floor(t*output.sampleRate);
    const levels=Sound.peaks(output,i,i+2000);
    ['L','R'].forEach((k,j)=>$('meter'+k).style.width=(levels[j]>0?Math.max(0,Math.min(100,100+40*Math.log10(levels[j]))):0)+'%');
   });
  }catch(e){if(token===Sound.generation){stopped();$('mixStatus').textContent=e.message}}
 }
 return {mount,open,reset,redraw,stopped,invalidate};
})();
