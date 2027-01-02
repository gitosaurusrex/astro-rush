// The sound workbench (tools/sfx.html): it reads every sound from index.html, every sound has notes in
// tools/sfx-notes.js and is played by at least one sfx() call, every sfx('...') call names a real sound, the scenes
// and starters are valid, and an edit round-trips through Export (For Claude, the whole SFX block, the backup) and
// Import, with Undo, Reset, layers, the one-click effects and quick shapes, and the loudness table; then the game itself
// builds a sound with its fx (sfx-fx.js). The page is served from a fake origin, so ../index.html
// loads as it does on the deployed site. SHOT=<prefix> saves screenshots. node sfxbench.js
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const {ROOT}=require('./lib');
const ORIGIN='http://sfxbench.test';
const TYPES={'.css':'text/css','.html':'text/html','.js':'text/javascript','.json':'application/json','.ico':'image/x-icon','.png':'image/png','.svg':'image/svg+xml'};
(async()=>{const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const page=await browser.newPage({viewport:{width:1500,height:950}});const errors=[],fail=[],out={};const ok=(c,m)=>{if(!c)fail.push(m)};
 page.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errors.push(m.text())});page.on('pageerror',e=>errors.push('PAGEERROR '+e.message));
 const V=process.env.ASTRO_VENDOR;
 if(V){await page.route('**/riffwave.js',r=>r.fulfill({path:path.join(V,'jsfxr-1.4.1/package/riffwave.js')}));
  await page.route('**/sfxr.js',r=>r.fulfill({path:path.join(V,'jsfxr-1.4.1/package/sfxr.js')}))}
 await page.route(ORIGIN+'/**',r=>{const p=decodeURIComponent(new URL(r.request().url()).pathname),f=path.join(ROOT,p);
  if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return r.fulfill({status:404,body:'not found'});
  r.fulfill({path:f,contentType:TYPES[path.extname(f)]||'application/octet-stream'})});
 await page.goto(ORIGIN+'/tools/sfx.html');
 await page.waitForFunction(()=>window.__sfxBench&&__sfxBench.S.keys.length>0,null,{timeout:20000});
 const shot=process.env.SHOT;
 /* coverage: the game's SFX keys, the notes, the code */
 const src=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const called=[...new Set([...src.matchAll(/sfx(?:Play)?\(([^;]*?)\)/g)].flatMap(m=>[...m[1].matchAll(/(?<![=!]==)'(\w+)'/g)].map(x=>x[1])))];
 out.cov=await page.evaluate(called=>{const B=__sfxBench,S=B.S,N=window.SFX_NOTES;return{keys:S.keys.length,
  noNotes:S.keys.filter(k=>!N.sounds[k]),gone:Object.keys(N.sounds).filter(k=>!S.game[k]),noRefs:S.keys.filter(k=>!S.refs[k].length),
  badGroup:Object.entries(N.sounds).filter(([,n])=>!N.groups.some(g=>g[0]===n.group)).map(([k])=>k),
  badWith:Object.entries(N.sounds).flatMap(([k,n])=>(n.with||[]).filter(w=>!S.game[w]).map(w=>k+'>'+w)),
  badScene:N.scenes.flatMap(s=>s.steps.filter(x=>!S.game[x[0]]).map(x=>s.name+':'+x[0])),
  unknownCalls:called.filter(k=>!S.game[k]&&k!=='overcharge'),
  banners:document.querySelectorAll('.banner').length,items:document.querySelectorAll('#items .item').length,
  src:document.getElementById('src').textContent}},called);
 ok(out.cov.keys>=24,'reads the SFX object');ok(out.cov.items===out.cov.keys,'every sound listed');
 ok(!out.cov.noNotes.length,'every sound has notes: '+out.cov.noNotes);ok(!out.cov.gone.length,'no notes for sounds that are gone: '+out.cov.gone);
 ok(!out.cov.noRefs.length,'every sound is played somewhere: '+out.cov.noRefs);ok(!out.cov.unknownCalls.length,'every sfx() call names a sound: '+out.cov.unknownCalls);
 ok(!out.cov.badGroup.length&&!out.cov.badWith.length&&!out.cov.badScene.length,'groups, "heard with" and scenes name real sounds');
 ok(out.cov.banners===0,'no warnings on load');
 /* starters: all render to something audible and not absurdly long */
 out.lib=await page.evaluate(()=>{const B=__sfxBench,r=[];/* lengths include effect tails */for(const[k,{p}]of Object.entries(B.LIBMAP)){const st=B.stats(B.renderV(p));r.push([k,st.ms,+st.loud.toFixed(1),+st.peak.toFixed(1)])}return r});
 const badLib=out.lib.filter(([,ms,l,pk])=>ms<15||ms>5000||l<-30||pk>0);ok(out.lib.length>=40&&!badLib.length,'every starter is audible and a sensible length: '+JSON.stringify(badLib));
 /* the code references for a sound name the right function */
 out.refs=await page.evaluate(()=>__sfxBench.S.refs.fuelPickup.map(r=>r.where));ok(out.refs.includes('kill()')&&out.refs.includes('collect()'),'code references find the functions: '+out.refs);
 if(shot)await page.screenshot({path:shot+'-open.png'});
 /* edit Hull hit: pick it, move a slider, use a starter, undo */
 await page.click('.item[data-sel=hullHit]');
 await page.evaluate(()=>{const r=document.querySelector('input[data-p=p_base_freq]');r.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r.value='0.7';r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))});
 out.ed1=await page.evaluate(()=>({n:document.getElementById('expN').textContent,f:__sfxBench.S.edit.hullHit&&__sfxBench.S.edit.hullHit.p_base_freq,diff:!!document.querySelector('.pr.diff[data-k=p_base_freq]'),dot:!!document.querySelector('.item.ed[data-sel=hullHit]')}));
 ok(out.ed1.n==='(1)'&&out.ed1.f===0.7&&out.ed1.diff&&out.ed1.dot,'a slider edit marks the sound edited');
 await page.click('[data-luse=hullCrunch]');
 out.ed2=await page.evaluate(()=>{const e=__sfxBench.S.edit.hullHit;return{f:e.p_base_freq,vol:e.sound_vol,game:__sfxBench.S.game.hullHit.sound_vol}});
 ok(out.ed2.f===0.55&&out.ed2.vol===out.ed2.game,'Use puts a starter in B and keeps the volume');
 await page.keyboard.press('z');out.undo=await page.evaluate(()=>__sfxBench.S.edit.hullHit.p_base_freq);ok(out.undo===0.7,'Z undoes the starter');
 await page.click('[data-pitch="12"]');out.pitch=await page.evaluate(()=>{const B=__sfxBench;return Math.round(B.hzOf(B.S.edit.hullHit.p_base_freq)/B.hzOf(0.7)*100)/100});ok(Math.abs(out.pitch-2)<.02,'+8va doubles the pitch: '+out.pitch);
 await page.click('[data-vol="-1"]');out.vol=await page.evaluate(()=>{const S=__sfxBench.S,g=v=>Math.exp(v)-1;return +(20*Math.log10(g(S.edit.hullHit.sound_vol)/g(S.game.hullHit.sound_vol))).toFixed(2)});ok(Math.abs(out.vol+1)<.05,'−1 dB lowers the gain by 1 dB: '+out.vol);
 await page.click('[data-act=matchA]');out.match=await page.evaluate(()=>{const B=__sfxBench;return Math.abs(B.stats(B.renderV(B.S.edit.hullHit)).loud-B.stats(B.renderV(B.S.game.hullHit)).loud)});ok(out.match<1.5,'= A matches the loudness: '+out.match);
 if(shot)await page.screenshot({path:shot+'-edit.png'});
 /* a layered sound: add a layer to Turn end, change its delay */
 await page.click('.item[data-sel=turnEnd]');await page.click('[data-act=ladd]');
 await page.fill('#ldelay','120');await page.dispatchEvent('#ldelay','input');
 out.lay=await page.evaluate(()=>{const v=__sfxBench.S.edit.turnEnd;return Array.isArray(v)?v.map(l=>l[0]):null});ok(out.lay&&out.lay.join()==='0,120','+ Add layer makes a layered sound with a delay');
 /* export: For Claude, the whole block, the backup */
 out.exp=await page.evaluate(()=>{const B=__sfxBench;const c=B.exportClaude(),blk=B.exportBlock(),j=JSON.parse(B.exportJSON());
  const parsed=B.parseImport(blk).many,game=B.S.game;const otherSame=Object.keys(game).filter(k=>k!=='hullHit'&&k!=='turnEnd').every(k=>JSON.stringify(parsed[k])===JSON.stringify(JSON.parse(JSON.stringify(game[k]))));
  return{claude:/^ hullHit:\{"wave_type"/m.test(c)&&/^ turnEnd:\[\[0,\{/m.test(c)&&/What changed:/.test(c)&&/hullHit \(Hull hit\): /.test(c),
   blockKeys:Object.keys(parsed).length,keys:B.S.keys.length,otherSame,blockHull:parsed.hullHit.p_base_freq===B.S.edit.hullHit.p_base_freq,blockTurn:Array.isArray(parsed.turnEnd)&&parsed.turnEnd[1][0]===120,
   comments:(blk.match(/\/\*/g)||[]).length===(B.S.block.text.match(/\/\*/g)||[]).length,json:Object.keys(j.sounds).sort().join()}});
 ok(out.exp.claude,'For Claude lists the changed sounds as SFX lines and says what changed');
 ok(out.exp.blockKeys===out.exp.keys&&out.exp.otherSame&&out.exp.blockHull&&out.exp.blockTurn&&out.exp.comments,'the whole SFX block parses, changes only the edited sounds and keeps its comments');
 ok(out.exp.json==='hullHit,turnEnd','the backup holds the edits');
 /* the exported block is valid JavaScript the game can use */
 out.js=await page.evaluate(()=>{try{const SFX=Function(__sfxBench.exportBlock()+'return SFX')();return Object.keys(SFX).length}catch(e){return e.message}});ok(out.js===out.exp.keys,'the block runs as JavaScript: '+out.js);
 /* reset, then import the For Claude text back */
 const claude=await page.evaluate(()=>__sfxBench.exportClaude());
 await page.evaluate(()=>{for(const k of['hullHit','turnEnd']){__sfxBench.select(k,{noPlay:true});document.querySelector('[data-act=reset]').click()}});
 out.reset=await page.evaluate(()=>document.getElementById('expN').textContent);ok(out.reset==='','Reset to game clears the edits');
 await page.click('#impBtn');await page.fill('#impText',claude);await page.click('#impGo');
 out.imp=await page.evaluate(()=>({n:document.getElementById('expN').textContent,f:__sfxBench.S.edit.hullHit&&__sfxBench.S.edit.hullHit.p_base_freq}));ok(out.imp.n==='(2)','Import reads the For Claude text back: '+JSON.stringify(out.imp));
 /* an sfxr.me link imports into the selected sound and keeps its volume */
 out.b58=await page.evaluate(()=>{const B=__sfxBench;B.select('menuMove',{noPlay:true});const p=window.jsfxr.sfxr.generate('blipSelect');const code=window.jsfxr.sfxr.b58encode(p);const r=B.parseImport('https://sfxr.me/#'+code);return r.single&&Math.abs(r.single.p_base_freq-p.p_base_freq)<1e-4});ok(out.b58,'an sfxr.me link imports');
 /* edits survive a reload */
 await page.reload();await page.waitForFunction(()=>window.__sfxBench&&__sfxBench.S.keys.length>0);
 out.kept=await page.evaluate(()=>Object.keys(__sfxBench.S.edit).sort().join());ok(out.kept==='hullHit,turnEnd','edits are kept in the browser');
 /* side tabs */
 await page.click('[data-tab=ctx]');out.ctx=await page.evaluate(()=>[document.querySelectorAll('#pane-ctx .scene').length,SFX_NOTES.scenes.length]);ok(out.ctx[0]===out.ctx[1],'Play in context lists every scene');
 await page.click('[data-scene]');
 /* scene timing follows the game's die-roll void (v0.36.0): SFX_NOTES.roll matches VT in index.html, and Die rolls scales only the rolls */
 {const m=src.match(/const VT=(\{[^}]*\})/),VT=Function('return '+m[1])(),end=VT.dieIn+VT.tumble+VT.flash+VT.out*.4+VT.close;
  out.roll=await page.evaluate(()=>SFX_NOTES.roll);ok(Math.abs(out.roll-end)<1,'SFX_NOTES.roll matches the game\'s die roll: '+out.roll+' vs '+end)}
 out.dice=await page.evaluate(()=>{const B=__sfxBench,sc=SFX_NOTES.scenes.find(s=>s.name==='Wing an ion tower'),t=()=>B.sceneTimes(sc).find(x=>x.k==='armourHit').t;const r={};
  for(const d of['off','fast','normal','slow']){document.querySelector(`[data-cd=${d}]`).click();r[d]=t()}document.querySelector('[data-cd=normal]').click();document.querySelector('[data-cs="0.5"]').click();r.speedFast=t();document.querySelector('[data-cs="1"]').click();return r});
 out.cues=await page.evaluate(()=>{
  const B=__sfxBench,sc=SFX_NOTES.scenes.find(s=>s.name==='Enemy turn: one hit, one miss');
  const times=s=>B.sceneTimes(s).map(x=>x.t);
  B.S.dice='off';
  const off=times(sc),custom=times({steps:sc.steps}),pinned=times({gameTiming:true,steps:[['turnEnd',0,9,0,true]]});
  B.S.dice='normal';return {off,custom,pinned,normal:times(sc)}});
 ok(out.cues.off.join()==='0,60,130,200'&&out.cues.normal.join()===[0,out.roll+60,out.roll,out.roll*2].join(),'game timing with and without dice');
 ok(out.cues.custom.join()==='0,60,0,0'&&out.cues.pinned[0]===9,'keep custom and pinned cue times');
 const lag=60;   // HIT_SFX_LAG in index.html: a hit sounds just after its roll, at every speed (v0.53.7)
 ok(out.dice.off===lag&&out.dice.fast===out.roll/2+lag&&out.dice.normal===out.roll+lag&&out.dice.slow===out.roll*1.5+lag&&out.dice.speedFast===out.roll+lag,'Die rolls scales scene rolls; Speed leaves them alone: '+JSON.stringify(out.dice));
 if(shot)await page.screenshot({path:shot+'-context.png'});
 await page.click('[data-tab=loud]');out.loud=await page.evaluate(()=>document.querySelectorAll('#pane-loud tr[data-sel]').length);ok(out.loud===out.cov.keys,'Loudness lists every sound');
 if(shot)await page.screenshot({path:shot+'-loudness.png'});
 await page.click('#expBtn');if(shot)await page.screenshot({path:shot+'-export.png'});await page.click('[data-ec=close]');
 /* one-click effects: add reverb to Menu confirm, tune it, bypass it, export it; a quick shape toggles on and off */
 await page.evaluate(()=>__sfxBench.select('menuConfirm',{noPlay:true}));
 const len=()=>page.evaluate(()=>__sfxBench.renderV(__sfxBench.S.edit.menuConfirm||__sfxBench.S.game.menuConfirm,'menuConfirm').length);
 const len0=await len();await page.click('[data-fxadd=reverb]');
 out.fx=await page.evaluate(()=>({fx:__sfxBench.S.edit.menuConfirm.fx,cards:document.querySelectorAll('.fxc').length}));
 const len1=await len();ok(out.fx.fx&&out.fx.fx.reverb&&out.fx.fx.reverb.room===.75&&out.fx.cards===1&&len1>len0*5,'Add effect puts a Hall reverb on and opens its card: '+JSON.stringify(out.fx)+' '+len0+'→'+len1);
 await page.evaluate(()=>{const r=document.querySelector('input[data-fxp="reverb.mix"]');r.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));r.value='0.5';r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))});
 out.fxMix=await page.evaluate(()=>__sfxBench.S.edit.menuConfirm.fx.reverb.mix);ok(out.fxMix===.5,'an effect slider tunes it');
 await page.click('[data-fxpre="reverb|Small room"]');out.fxPre=await page.evaluate(()=>__sfxBench.S.edit.menuConfirm.fx.reverb);ok(out.fxPre.room===.35&&out.fxPre.mix===.2,'a preset sets the effect');
 await page.click('[data-fxby=reverb]');const lenBy=await len();ok(lenBy===len0,'Bypass plays it without the effect');await page.click('[data-fxby=reverb]');
 await page.click('[data-fxadd=echo]');out.fxOrder=await page.evaluate(()=>Object.keys(__sfxBench.S.edit.menuConfirm.fx).join());ok(out.fxOrder==='echo,reverb','effects keep their order');
 out.fxExp=await page.evaluate(()=>{const B=__sfxBench,c=B.exportClaude(),SFX=Function(B.exportBlock()+'return SFX')();return{line:/^ menuConfirm:\{.*"fx":\{"echo":\{"time":90,"fb":0.15,"damp":0.2,"mix":0.35,"shift":0\},"reverb":\{"room":0.35,"damp":0.6,"mix":0.2\}\}\},$/m.test(c),
  said:/menuConfirm \(Menu confirm\): echo added \(delay 90, repeats 0.15, darkness 0.2, mix 0.35, pitch per repeat 0\); reverb added/.test(c),block:SFX.menuConfirm.fx.reverb.room===.35}});
 ok(out.fxExp.line&&out.fxExp.said&&out.fxExp.block,'effects export in the SFX line, the change list and the block: '+JSON.stringify(out.fxExp));
 await page.click('[data-fxrm=echo]');await page.click('[data-shape=warble]');
 out.shape=await page.evaluate(()=>{const e=__sfxBench.S.edit.menuConfirm;return[e.p_vib_strength,e.p_vib_speed,!!document.querySelector('[data-shape=warble].on')]});
 await page.click('[data-shape=warble]');out.shapeOff=await page.evaluate(()=>{const e=__sfxBench.S.edit.menuConfirm;return[e.p_vib_strength,e.p_vib_speed]});
 ok(out.shape[0]===.3&&out.shape[1]===.55&&out.shape[2]&&out.shapeOff.join()==='0,0','a quick shape sets its sliders and a second click puts them back');
 /* the second batch: echo that climbs in pitch, fade out, pitch variety and pan */
 await page.click('[data-fxadd=echo]');await page.click('[data-fxpre="echo|Rising"]');out.rise=await page.evaluate(()=>__sfxBench.S.edit.menuConfirm.fx.echo);
 ok(out.rise.shift===2&&out.rise.time===120,'the Rising echo preset climbs 2 semitones a repeat');
 const lenEcho=await len();await page.click('[data-fxadd=fade]');const lenFade=await len();ok(lenFade<=Math.round(.65*44100)+2&&lenFade<lenEcho,'Fade out cuts the tail: '+lenEcho+'→'+lenFade);
 await page.click('[data-fxadd=vary]');await page.click('[data-fxpre="vary|Wild"]');await page.click('[data-fxadd=pan]');
 await page.evaluate(()=>{window.__rates=[];window.__pans=0;const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__rates.push(this.playbackRate.value);return st.apply(this,a)};
  const cp=BaseAudioContext.prototype.createStereoPanner;BaseAudioContext.prototype.createStereoPanner=function(){__pans++;return cp.call(this)}});
 for(let i=0;i<4;i++)await page.click('[data-ab=b]');
 out.play=await page.evaluate(()=>({rates:__rates.map(r=>+r.toFixed(3)),pans:__pans,fx:Object.keys(__sfxBench.S.edit.menuConfirm.fx).join()}));
 ok(new Set(out.play.rates).size>1&&out.play.rates.every(r=>r>=.79&&r<=1.27)&&out.play.pans===4,'Pitch variety changes the pitch each play and Pan adds a panner: '+JSON.stringify(out.play));
 ok(out.play.fx==='echo,reverb,fade,vary,pan','every effect keeps its place in the order: '+out.play.fx);
 out.fx2Exp=await page.evaluate(()=>/"fade":\{"at":400,"len":250\},"vary":\{"semi":4\},"pan":\{"pan":0.3\}\}/.test(__sfxBench.exportClaude()));ok(out.fx2Exp,'the new effects export');
 if(shot)await page.screenshot({path:shot+'-effects.png'});
 out.fxLib=await page.evaluate(()=>Object.entries(__sfxBench.LIBMAP).filter(([,v])=>v.p.fx).map(([k])=>k).length);ok(out.fxLib>=5,'starters with effects');
 /* every sound plays without an error */
 out.played=await page.evaluate(()=>{const B=__sfxBench;let n=0;for(const k of B.S.keys){B.select(k,{noPlay:true});document.querySelector('[data-ab=b]').click();document.querySelector('[data-ab=a]').click();n++}return n});
 await page.waitForTimeout(300);
 await browser.close();
 /* the game builds a sound with its fx: longer for a reverb, the same without */
 {const {open}=require('./lib');const g=await open({q:''});
  out.game=await g.page.evaluate(()=>{auCtx();const S=__astroRush.audio.SFX,p=S.menuConfirm,a=sfxBuf(p).length,b=sfxBuf({...p,fx:{reverb:{room:.75,damp:.45,mix:.3}}}).length,c=sfxBuf({...p,fx:{}}).length;return{fx:!!window.SFXFX,a,b,c}});
  ok(out.game.fx&&out.game.b>out.game.a*5&&out.game.c===out.game.a,'the game applies a sound\'s fx: '+JSON.stringify(out.game));
  out.gamePlay=await g.page.evaluate(()=>{const S=__astroRush.audio.SFX;S.menuConfirm.fx={vary:{semi:4},pan:{pan:-.6}};window.__rates=[];window.__pans=0;
   const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__rates.push(this.playbackRate.value);return st.apply(this,a)};
   const cp=BaseAudioContext.prototype.createStereoPanner;BaseAudioContext.prototype.createStereoPanner=function(){__pans++;return cp.call(this)};
   for(let i=0;i<4;i++)sfxPlay('menuConfirm');return{rates:__rates.map(r=>+r.toFixed(3)),pans:__pans}});
  ok(new Set(out.gamePlay.rates).size>1&&out.gamePlay.pans===4,'the game varies the pitch and pans on each play: '+JSON.stringify(out.gamePlay));
  /* the Fast-speed rate argument (v0.33.1, laserCharge) stacks with pitch variety: every play at rate 2 lands within 4 semitones of 2 */
  out.gameRate=await g.page.evaluate(()=>{window.__rates=[];for(let i=0;i<4;i++)sfxPlay('menuConfirm',0,2);__astroRush.audio.SFX.menuConfirm.fx=undefined;sfxPlay('laserCharge',0,2);return __rates.map(r=>+r.toFixed(3))});
  ok(out.gameRate.slice(0,4).every(r=>r>1.58&&r<2.52)&&new Set(out.gameRate.slice(0,4)).size>1&&out.gameRate[4]===2,'the rate argument stacks with pitch variety: '+JSON.stringify(out.gameRate));
  errors.push(...g.errors);await g.browser.close()}
 console.log(JSON.stringify(out,null,1));console.log('errors',JSON.stringify(errors));
 if(errors.length)fail.push('console errors');
 console.log(fail.length?'FAIL:\n - '+fail.join('\n - '):'PASS');
 process.exit(fail.length?1:0)})();
