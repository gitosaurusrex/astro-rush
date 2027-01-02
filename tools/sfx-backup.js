// Full backups also come from the recovery page on the old GitHub Pages origin.
// Keep sound-only imports separate. They merge into B and support Undo.
'use strict';
const WorkbenchBackup=(()=>{
 const exportFile=()=>JSON.stringify({format:'astro-rush-workbench',version:1,editor:editorState(),studio:Studio.saved});
 const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const all=(a,test)=>Array.isArray(a)&&a.every(test);
 const key=k=>typeof k==='string'&&/^\w+$/.test(k)&&!Object.hasOwn(Object.prototype,k);
 const sounds=o=>record(o)&&Object.entries(o).every(([k,v])=>key(k)&&validV(v));
 const edits=o=>record(o)&&sounds(o.edit)&&sounds(o.base);
 const named=o=>record(o)&&typeof o.name==='string';
 const range=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
 function scene(s){
  if(!named(s)||![.5,1].includes(s.speed)||!Object.hasOwn(DICE,s.dice)||!record(s.mix))return false;
  const m=s.mix;
  return range(m.musicAt,600)&&range(m.volume,1)&&range(m.sfx,1)&&typeof m.music==='string'&&
   ['stereo','mono','phone'].includes(m.monitor)&&all(s.steps,c=>Array.isArray(c)&&key(c[0])&&
    range(c[1],60000)&&range(c[2]??0,60000)&&range(c[3]??0,100))&&s.steps.length>0&&s.steps.length<=48
 }
 function validate({version,editor,studio}){
  // Either store can be absent on Pages. Leave the corresponding local store untouched.
  if(version!==1||(!editor&&!studio))throw Error('Unsupported or empty Workbench backup.');
  if(editor!==null&&!(edits(editor)&&all(editor.locks,key)&&range(editor.master,1.5)&&
   range(editor.mut,1)&&(editor.sel===null||key(editor.sel))))throw Error('Invalid editor backup.');
  if(studio!==null&&!(record(studio)&&all(studio.stars,key)&&all(studio.scenes,scene)&&
   all(studio.takes,t=>named(t)&&key(t.key)&&validV(t.value))&&
   all(studio.projects,p=>named(p)&&edits(p)&&all(p.scenes,scene))))throw Error('Invalid studio backup.');
 }
 function restore(data){
  validate(data);
  const updates=[[STORE,data.editor],[STUDIO_STORE,data.studio]].filter(([,v])=>v!==null);
  const parts=[data.editor&&'edits and settings',data.studio&&'projects, takes, stars and scenes'].filter(Boolean);
  if(!confirm('Replace local '+parts.join(' and ')+' with this backup? You cannot undo this.'))return false;
  const written=[];
  try{
   for(const [k,v] of updates){
    const old=localStorage.getItem(k);
    localStorage.setItem(k,JSON.stringify(v));written.push([k,old]);
   }
  }catch(e){
   for(const [k,old] of written)if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old);
   throw Error('Could not save the backup. Check browser storage and free space.');
  }
  stopAll();Mixer.reset();
  if(data.studio)for(const k of ['stars','scenes','takes','projects'])Studio.saved[k]=data.studio[k];
  S.layer=0;S.hist={};S.mute={};S.solo={};S.bypass={};
  useSource(S.src,S.from);setMaster();toast('Workbench restored');return true
 }
 return {exportFile,restore}
})();
