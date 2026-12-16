/* Workbench-only editor state. Keep the v1 edit store separate for compatibility. */
'use strict';
const Studio=(()=>{
 const store='astroRush.studio.v2',mobile=matchMedia('(max-width: 1020px)');
 const saved={stars:[],takes:[],projects:[],scenes:[]};
 try{Object.assign(saved,JSON.parse(localStorage.getItem(store)))}catch{}
 function persist(){
  try{localStorage.setItem(store,JSON.stringify(saved));return true}
  catch{toast('Storage unavailable. Export your edits before leaving.');return false}
 }
 const favorite=k=>saved.stars.includes(k);
 let filter='all',changed=false,notesOpen=!mobile.matches;
 const includes=k=>filter==='all'||(filter==='fav'?favorite(k):edited(k));
 const collapsed=new Set();
 const wave={key:null,start:0,zoom:1,len:1,lo:0,hi:null,loop:false,fft:false};
 const btn=(what)=>document.querySelector('[data-studio="'+what+'"]');
 const setPressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
 const ms=t=>Math.round(t*1000)+' ms';
 function view(name){
  if(name==='export'){openExport();return}
  stopAll();document.body.dataset.view=name;
  document.querySelectorAll('#mobile button').forEach(el=>setPressed(el,el.dataset.view===name));
  if(name==='edit'&&S.sel){drawWaves();timeline()}
  if(name==='mix'){
   document.querySelector('.tabs [data-tab=ctx]').click();
  }
 }
 function focusEditor(){
  if(mobile.matches)view('edit');
  $('main').scrollTop=0;
 }
 function mount(){
  if(wave.key!==S.sel){wave.key=S.sel;resetRange()}
  for(const cv of [$('cvA'),$('cvB')]){
   const holder=document.createElement('div');holder.className='plot';
   cv.replaceWith(holder);holder.appendChild(cv);
   holder.insertAdjacentHTML('beforeend','<i class="region"></i><i class="cursor" hidden></i>');
   cv.setAttribute('aria-label','Waveform '+cv.id.slice(-1)+' · click to seek or drag to loop');
   cv.onpointerdown=beginSeek;
  }
  $('notes').ontoggle=e=>{notesOpen=e.target.open};
  $('panTime').oninput=e=>{wave.start=+e.target.value;drawWaves()};
  $('analysis').hidden=!wave.fft;
  setPressed(btn('fft'),wave.fft);
  setPressed(btn('changed'),changed);
 }
 function resetRange(){Object.assign(wave,{start:0,zoom:1,lo:0,hi:null,loop:false})}
 function plot(cv,a,color,start=0,duration=a.length/44100,ghost=null){
  const w=cv.width=Math.max(2,Math.round(cv.clientWidth*2)),h=cv.height,c=cv.getContext('2d');
  const samples=duration*44100/w;
  c.fillStyle='#1d2a3c';c.fillRect(0,h/2,w,1);
  for(let i=1;i<8;i++)c.fillRect(Math.round(w*i/8),0,1,h);
  function draw(data,ink){
   c.fillStyle=ink;
   for(let x=0;x<w;x++){
    const pos=start*44100+x*samples,from=Math.floor(pos),to=Math.min(data.length,Math.ceil(pos+samples));
    if(from>=data.length)break;
    let low=0,high=0;
    for(let i=from;i<to;i++){low=Math.min(low,data[i]);high=Math.max(high,data[i])}
    c.fillRect(x,h/2-high*h*.39,1,Math.max(1,(high-low)*h*.39));
   }
  }
  if(ghost)draw(ghost,'#b9d3ff2e');
  draw(a,color);
 }
 function pct(t){return 100*(t-wave.start)*wave.zoom/wave.len}
 function updateRange(){
  document.querySelectorAll('.region').forEach(el=>{
   el.style.left=pct(wave.lo)+'%';el.style.width=wave.hi?(pct(wave.hi)-pct(wave.lo))+'%':'0px';
   el.hidden=!wave.lo&&!wave.hi;
  });
  $('rangeInfo').textContent=(wave.zoom>1?wave.zoom+'× · ':'')+ms(wave.lo)+' – '+ms(wave.hi??wave.len);
  setPressed(btn('loop'),wave.loop);
 }
 function waves(a,b){
  wave.len=Math.max(a.length,b.length,1)/44100;
  if(wave.lo>=wave.len)resetRange();
  if(wave.hi)wave.hi=Math.min(wave.hi,wave.len);
  const span=wave.len/wave.zoom,scroll=$('panTime');
  wave.start=Math.max(0,Math.min(wave.start,wave.len-span));
  scroll.hidden=wave.zoom===1;scroll.max=wave.len-span;scroll.value=wave.start;
  btn('zoomIn').disabled=wave.zoom>=16;btn('zoomOut').disabled=wave.zoom===1;
  $('ticks').textContent=ms(wave.start)+'   /   '+ms(wave.start+span);
  plot($('cvA'),a,'#61d7fb',wave.start,span);
  plot($('cvB'),b,'#ffc36a',wave.start,span,a);
  if(wave.fft){
   $('fft').width=Math.max(2,$('fft').clientWidth*2);
   Sound.spectrogram($('spectrogram'),b,wave.start,span);
  }
  updateRange();
 }
 function beginSeek(e){
  if(e.button!==0)return;
  const cv=e.currentTarget,rect=cv.getBoundingClientRect();
  const time=x=>wave.start+Math.min(.99999,Math.max(0,(x-rect.left)/rect.width))*wave.len/wave.zoom;
  stopAll();cv.setPointerCapture(e.pointerId);
  const origin=time(e.clientX);wave.lo=origin;wave.hi=null;wave.loop=false;
  updateRange();
  cv.onpointermove=ev=>{
   if(Math.abs(ev.clientX-e.clientX)<4)return;
   const t=time(ev.clientX);wave.lo=Math.min(t,origin);wave.hi=Math.max(t,origin);wave.loop=true;updateRange();
  };
  cv.onlostpointercapture=()=>{cv.onpointermove=null};
  cv.onpointercancel=()=>{resetRange();drawWaves()};
  cv.onpointerup=()=>transport(cv.id==='cvA'?'a':'b');
 }
 function clearCursor(){
  document.querySelectorAll('.cursor').forEach(el=>el.hidden=true);
  document.querySelectorAll('[data-ab].playing').forEach(b=>b.classList.remove('playing'));
 }
 function cursor(which,t){
  for(const side of ['a','b']){
   const el=$('cv'+side.toUpperCase()).parentNode.querySelector('.cursor');
   el.hidden=side!==which;el.style.left=pct(t)+'%';
   document.querySelector('[data-ab='+side+']').classList.toggle('playing',side===which);
  }
  if(wave.fft)Sound.spectrum($('fft'));
 }
 async function transport(which){
  stopAll();
  if(which==='stop'||!S.sel)return;
  const c=ac(),start=c.currentTime+.01,key=S.sel;
  if(which==='ab'){
   const first=play(key,'a')/1000,pause=first+.35;
   const total=pause+play(key,'b',pause*1000)/1000;
   Sound.watch(c,start,total,false,t=>t<first?cursor('a',t):t<pause?clearCursor():cursor('b',t-pause));
  }else if(wave.lo||wave.hi||wave.loop){
   const token=Sound.generation;
   try{
    const buf=await Sound.render(Sound.parts(which==='a'?S.game[key]:cur(key),which==='a'?null:key));
    if(token!==Sound.generation)return;
    const finish=Math.min(buf.duration,wave.hi??buf.duration);
    if(wave.lo>=finish)return toast('Selection is outside this sound. Choose Fit.');
    Sound.playRendered(buf,wave.lo,finish,wave.loop,t=>cursor(which,t));
   }catch(e){toast(e.message)}
  }else{
   const len=play(key,which)/1000;
   Sound.watch(c,start,len,false,t=>cursor(which,t));
  }
 }
 // jsfxr uses squared times and a linear punch boost at the start of sustain.
 function envelope(){
  const el=$('envelope');if(!el)return;
  const p=curP(),a=p.p_env_attack**2,s=p.p_env_sustain**2,d=p.p_env_decay**2;
  const scale=300/Math.max(.0001,a+s+d),h=52/(1+2*p.p_env_punch);
  const x=a*scale,y=(a+s)*scale;
  el.innerHTML=`<path d="M0 56 L${x} ${56-h} V4 L${y} ${56-h} L300 56Z" fill="#ffc36a25"/>
   <path d="M0 56 L${x} ${56-h} V4 L${y} ${56-h} L300 56" fill="none" stroke="#ffc36a" stroke-width="2"/>
   <path d="M${x} 0V58 M${y} 0V58" stroke="#a0b3d4" stroke-dasharray="3 3"/>`;
 }
 function folds(){
  const groups=[...document.querySelectorAll('.pg')];
  groups.forEach((g,i)=>{
   const h=g.querySelector('h4'),title=h.firstChild.textContent.trim();
   if(title==='Envelope'){
    h.insertAdjacentHTML('afterend','<svg id="envelope" viewBox="0 0 300 60" width="100%" height="52" preserveAspectRatio="none" role="img" aria-label="Attack, sustain and decay"></svg>');
    envelope();
   }
   const button=document.createElement('button');button.className='fold';button.textContent=title;
   h.firstChild.replaceWith(button);
   button.onclick=()=>{if(collapsed.has(i))collapsed.delete(i);else collapsed.add(i);refresh()};
   function refresh(){
    g.classList.toggle('folded',collapsed.has(i));button.setAttribute('aria-expanded',!collapsed.has(i));
    btn('fold').textContent=collapsed.size?'Expand all':'Collapse all';
   }
   refresh();
   const params=i===0?['wave_type']:[...g.querySelectorAll('[data-p],[data-sel-p]')].map(t=>t.dataset.p||t.dataset.selP);
   const orig=layersOf(S.game[S.sel])[S.layer]?.[1];
   const dirty=params.filter(k=>!orig||r4(full(curP())[k])!==r4(full(orig)[k]));
   g.hidden=changed&&!dirty.length;
   for(const row of g.querySelectorAll('.pr')){
    const param=row.dataset.k||row.querySelector('[data-sel-p]')?.dataset.selP;
    row.hidden=changed&&!dirty.includes(param);
   }
  });
  if(changed&&groups.every(g=>g.hidden))$('pgrid').insertAdjacentHTML('beforeend','<p class="note">No synthesizer changes in this layer. Turn off Modified only to edit.</p>');
 }
 function timeline(){
  const L=layersOf(cur(S.sel)),span=Math.max(.25,...L.map(([t,p])=>t/1000+renderP(p).length/44100));
  $('timeline').innerHTML=L.map(([delay,p],i)=>{
   const pan=p.fx?.pan?.pan||0;
   return `<div class="track${i===S.layer?' chosen':''}">
    <button data-layer="${i}" title="Edit layer ${i+1}">L${i+1}</button>
    <div class="lane"><canvas height="64" data-drag="${i}" title="Drag left or right to change the layer delay"></canvas></div>
    <label>Vol <input type="range" min="0" max="1" step=".001" data-volume="${i}" value="${p.sound_vol}" aria-label="Layer ${i+1} volume"></label>
    <label>Pan <input type="range" min="-1" max="1" step=".01" data-pan="${i}" value="${pan}" aria-label="Layer ${i+1} pan"></label>
   </div>`;
  }).join('');
  $('timeline').querySelectorAll('canvas').forEach((cv,i)=>{
   const [delay,p]=L[i],len=renderP(p).length/44100;
   cv.style.left=delay/1000/span*100+'%';cv.style.width=Math.max(1,len/span*100)+'%';
   plot(cv,renderP(p),'#ffca82',0,len);
   cv.onpointerdown=e=>{
    if(e.button!==0)return;
    const width=cv.parentNode.clientWidth;
    cv.setPointerCapture(e.pointerId);
    let next=delay;
    cv.onpointermove=ev=>{
     next=Math.min(5000,Math.max(0,Math.round(delay+(ev.clientX-e.clientX)*span*1000/width)));
     cv.style.left=next/1000/span*100+'%';
     if($('ldelay')&&S.layer===i)$('ldelay').value=next;
     $('rangeInfo').textContent='Layer '+(i+1)+' · '+next+' ms';
    };
    cv.onpointercancel=()=>{timeline();renderLayersLabels();drawWaves()};
    cv.onpointerup=()=>{
     S.layer=i;
     if(next!==delay)editV(v=>{const list=layersOf(v);list[i][0]=next;return list});
     else {renderEditor();renderLayers();drawWaves()}
    };
   };
  });
 }
 $('main').addEventListener('change',e=>{
  const d=e.target.dataset;
  if(d.volume==null&&d.pan==null)return;
  S.layer=Number(d.volume??d.pan);
  editV(v=>{
   const p=layersOf(v)[S.layer][1];
   if(d.volume!=null)p.sound_vol=+e.target.value;
   else {
    const fx={...p.fx,pan:{pan:+e.target.value}};
    if(!fx.pan.pan)delete fx.pan;
    p.fx=canonFx(fx);if(!p.fx)delete p.fx;
   }
   return v;
  });
 });

 function dialog(body){
  const d=$('dlg');d.onclick=null;
  d.innerHTML=body+'<div class="row"><button id="done">Close</button></div>';
  $('done').onclick=()=>d.close();
  if(!d.open)d.showModal();
  return d;
 }
 function library(project,focus=false){
  const list=project?saved.projects:saved.takes,key=S.sel;
  const title=project?'Project snapshots':'Saved takes';
  const d=dialog(`<h2>${title}</h2>
   <p class="note">${project?'Save all current B edits and custom scenes in this browser. Loading a project replaces the active edits and scenes.':'Save this complete sound, including every layer. Load a take into any sound or audition it first.'}</p>
   <form id="nameForm" class="row"><input id="takeName" required maxlength="55" placeholder="${project?'Project':'Take'} name" aria-label="Name">
   <button class="pri">Save ${project?'project':'take'}</button></form>
   ${list.map((v,i)=>`<div class="row snapshot"><div><b>${esc(v.name)}</b><br><small>${project?Object.keys(v.edit).length+' edits · '+v.scenes.length+' scenes':esc(noteOf(v.key).name)} · ${esc(new Date(v.time).toLocaleString())}</small></div>
   <span class="sp"></span>${project?'':'<button data-listen="'+i+'">▷ Play</button>'}<button data-use="${i}">Load</button><button data-remove="${i}">Delete</button></div>`).join('')}`);
  $('nameForm').onsubmit=e=>{
   e.preventDefault();const name=$('takeName').value.trim();if(!name)return;
   const asset=project?{edit:clone(S.edit),base:clone(S.base),scenes:clone(saved.scenes)}:{key,value:clone(cur(key))};
   list.unshift({...asset,name,time:Date.now()});
   if(!persist()){list.shift();return}
   d.close();toast('Saved '+name);
  };
  d.onclick=e=>{
   const {listen,use,remove}=e.target.dataset;
   if(listen!=null){stopAll();playV(list[listen].value)}
   if(remove!=null&&confirm('Delete '+list[remove].name+'?')){list.splice(remove,1);persist();library(project)}
   if(use!=null){
    const v=list[use];
    if(project){
     if(!confirm('Replace active edits and custom scenes with '+v.name+'?'))return;
     stopAll();
     S.edit={};S.hist={};S.base={};S.layer=0;S.solo={};S.mute={};S.bypass={};
     for(const [k,value] of Object.entries(v.edit)){
      if(!S.game[k]||!validV(value))continue;
      S.edit[k]=clone(value);S.base[k]=clone(v.base[k]||S.game[k]);
     }
     saved.scenes=clone(v.scenes);Mixer.reset();saveLocal();persist();renderAll();
    }else{clearListen(key);S.layer=0;editV(()=>clone(v.value))}
    d.close();toast('Loaded '+v.name);
   }
  };
  if(focus)$('takeName').focus();
 }
 function preview(){
  if(location.protocol==='file:')return toast('Preview requires a local server or deployed copy.');
  stopAll();
  const frame=document.createElement('iframe'),d=$('gamePreview');
  frame.title='Astro Rush · temporary B mix';
  $('gameStatus').textContent='Loading game…';
  frame.onload=()=>{
   const sounds=frame.contentWindow.__astroRush?.audio?.SFX;
   if(!sounds){$('gameStatus').textContent='Game unavailable. Check your connection.';return}
   const keys=changedKeys().filter(k=>Object.hasOwn(sounds,k));
   for(const k of keys)sounds[k]=clone(cur(k));
   $('gameStatus').textContent=keys.length+' temporary edits · Game settings and scores still save';
   frame.focus();
  };
  frame.src='../index.html';
  d.append(frame);d.showModal();
  $('exitGame').onclick=()=>d.close();
  d.onclose=()=>frame.remove();
 }
 $('projects').onclick=()=>library(true);
 $('preview').onclick=preview;
 $('filter').onclick=e=>{
  if(!e.target.dataset.filter)return;
  filter=e.target.dataset.filter;
  $('filter').querySelectorAll('button').forEach(b=>setPressed(b,b===e.target));renderList();
 };
 $('mobile').onclick=e=>{if(e.target.dataset.view)view(e.target.dataset.view)};
 $('items').addEventListener('click',e=>{
  const k=e.target.dataset.star;if(!k)return;
  if(favorite(k))saved.stars=saved.stars.filter(x=>x!==k);else saved.stars.push(k);
  persist();renderList();
 });
 $('main').addEventListener('click',e=>{
  const action=e.target.dataset.studio;if(!action)return;
  if(action==='take'||action==='takes')return library(false,action==='take');
  if(action==='fold'||action==='changed'){
   if(action==='changed'){changed=!changed;setPressed(e.target,changed);collapsed.clear()}
   else if(collapsed.size)collapsed.clear();
   else document.querySelectorAll('.pg').forEach((_,i)=>collapsed.add(i));
   renderEditor();return;
  }
  if(action==='loop'){wave.loop=!wave.loop;updateRange();if(wave.loop)transport('b');else stopAll();return}
  if(action==='fft'){stopAll();wave.fft=!wave.fft;$('analysis').hidden=!wave.fft;setPressed(e.target,wave.fft);drawWaves();if(wave.fft)transport('b');return}
  if(action==='fit'){stopAll();resetRange()}
  if(action==='zoomIn'||action==='zoomOut'){
   const center=wave.lo||wave.start+wave.len/wave.zoom/2;
   wave.zoom=Math.max(1,Math.min(16,wave.zoom*(action==='zoomIn'?2:.5)));
   wave.start=center-wave.len/wave.zoom/2;
  }
  drawWaves();
 });
 let resize;
 window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{
  if(!S.sel)return;drawWaves();timeline();Mixer.redraw();
 },120)});
 return {saved,persist,includes,favorite,notesOpen:()=>notesOpen,view,focusEditor,mount,folds,envelope,plot,waves,timeline,transport,clearCursor};
})();
