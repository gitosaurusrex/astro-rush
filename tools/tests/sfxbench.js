// The sound workbench (tools/sfx.html): it reads every sound from index.html, every sound has notes in
// tools/sfx-notes.js and is played by at least one sfx() call, every sfx('...') call names a real sound, the scenes
// and starters are valid, and an edit round-trips through Export (For Claude, the whole SFX block, the backup) and
// Import, with Undo, Reset, layers and the loudness table. The page is served from a fake origin, so ../index.html
// loads as it does on the deployed site. SHOT=<prefix> saves screenshots. node sfxbench.js
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const {ROOT}=require('./lib');
const ORIGIN='http://sfxbench.test';
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.ico':'image/x-icon','.png':'image/png','.svg':'image/svg+xml'};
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
 out.lib=await page.evaluate(()=>{const B=__sfxBench,r=[];for(const[k,{p}]of Object.entries(B.LIBMAP)){const st=B.stats(B.renderV(p));r.push([k,st.ms,+st.loud.toFixed(1),+st.peak.toFixed(1)])}return r});
 const badLib=out.lib.filter(([,ms,l])=>ms<15||ms>2500||l<-30);ok(out.lib.length>=40&&!badLib.length,'every starter is audible and a sensible length: '+JSON.stringify(badLib));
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
 if(shot)await page.screenshot({path:shot+'-context.png'});
 await page.click('[data-tab=loud]');out.loud=await page.evaluate(()=>document.querySelectorAll('#pane-loud tr[data-sel]').length);ok(out.loud===out.cov.keys,'Loudness lists every sound');
 if(shot)await page.screenshot({path:shot+'-loudness.png'});
 await page.click('#expBtn');if(shot)await page.screenshot({path:shot+'-export.png'});await page.click('[data-ec=close]');
 /* every sound plays without an error */
 out.played=await page.evaluate(()=>{const B=__sfxBench;let n=0;for(const k of B.S.keys){B.select(k,{noPlay:true});document.querySelector('[data-ab=b]').click();document.querySelector('[data-ab=a]').click();n++}return n});
 await page.waitForTimeout(300);
 console.log(JSON.stringify(out,null,1));console.log('errors',JSON.stringify(errors));
 if(errors.length)fail.push('console errors');
 console.log(fail.length?'FAIL:\n - '+fail.join('\n - '):'PASS');
 await browser.close();process.exit(fail.length?1:0)})();
