// Settings tabs and the Audio tab (v0.27.0): Audio holds the sound and music switches and volumes, and its Sound check lists every music
// track (named for where it plays, never by song title) and every sound effect, and plays them even with a switch off.
// The game's music fades for a preview and comes back when it stops or Settings closes. SHOT=<prefix> saves screenshots.
// node soundcheck.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();const out={},fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};const shot=process.env.SHOT;
 await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:20000});
 await page.click('#menuBtn');await page.click('#setBtn');
 const st=()=>page.evaluate(()=>({tabs:[...document.querySelectorAll('#pmodal [role=tab]')].map(b=>b.textContent+(b.getAttribute('aria-selected')==='true'?':on':'')).join('|'),
  gen:!document.getElementById('stGen').hidden,snd:!document.getElementById('stSnd').hidden,sw:document.querySelectorAll('#stGen [data-sw]').length,vol:document.querySelectorAll('#stSnd [data-vol]').length,asw:document.querySelectorAll('#stSnd [data-sw]').length}));
 out.open=await st();
 ok(out.open.tabs==='General:on|Assists|Audio'&&out.open.gen&&!out.open.snd&&out.open.sw===2&&out.open.asw===2&&out.open.vol===2,'Settings opens on General; the sound and music switches and volumes are on the Audio tab');
 if(shot)await page.screenshot({path:shot+'-general.png'});
 await page.click('#stSndT');out.snd=await st();ok(out.snd.tabs==='General|Assists|Audio:on'&&!out.snd.gen&&out.snd.snd,'Audio tab shows');
 /* the pickers: six tracks by game context (a slot with no track yet stays out), and every sound effect the game has, each once */
 out.lists=await page.evaluate(()=>{const A=__astroRush.audio;return{mus:[...document.querySelectorAll('#scMus option')].map(o=>o.value+'='+o.textContent),
  sfx:[...document.querySelectorAll('#scSfx option')].map(o=>o.value),groups:[...document.querySelectorAll('#scSfx optgroup')].map(g=>g.label),
  all:Object.keys(A.SFX),tracks:Object.keys(A.MUSIC).filter(k=>A.MUSIC[k].src)}});
 ok(out.lists.mus.join('|')==='title=Title screen|level=Level|keeper=The Gatekeeper|boss=The Overmind|victory=Victory|defeat=Defeat','music named by game context');
 ok(out.lists.mus.every(m=>!/Hella|Exploration|Rising|Tune|Space/.test(m)),'no song titles');
 ok(out.lists.tracks.every(k=>out.lists.mus.some(m=>m.startsWith(k+'='))),'every music track listed');
 ok(out.lists.sfx.length===out.lists.all.length&&new Set(out.lists.sfx).size===out.lists.sfx.length&&out.lists.all.every(k=>out.lists.sfx.includes(k)),'every sound effect listed once');
 /* sound effects play even with the switch off; picking one plays it */
 await page.evaluate(()=>{window.__played=0;const f=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){__played++;return f.apply(this,a)};
  if(__astroRush.audio.on.sfx)document.querySelector('#stSnd [data-sw=sfx]').click()});
 out.sfxOff=!(await page.evaluate(()=>__astroRush.audio.on.sfx));
 await page.click('[data-scplay=sfx]');await page.selectOption('#scSfx','hullHit');
 out.played=await page.evaluate(()=>__played);out.sfxNote=await page.textContent('#scSfxNote .w');
 ok(out.sfxOff&&out.played===2&&out.sfxNote==='Your Skiff takes a hit','sound effects play with the switch off; a new pick plays');
 await page.evaluate(()=>document.querySelector('#stSnd [data-sw=sfx]').click());
 /* music: the preview replaces the game's music, then hands back when stopped */
 out.mood=await page.evaluate(()=>__astroRush.audio.mood);
 await page.selectOption('#scMus','keeper');
 ok(await page.textContent('#scMusNote .w')==='During the Gatekeeper fight','Gatekeeper music describes the encounter');
 await page.selectOption('#scMus','boss');await page.click('[data-scplay=music]');await page.waitForTimeout(1200);
 out.playing=await page.evaluate(()=>({k:__astroRush.audio.preview,btn:document.querySelector('[data-scplay=music]').textContent,pressed:document.querySelector('[data-scplay=music]').getAttribute('aria-pressed'),
  note:document.querySelector('#scMusNote').textContent,game:__astroRush.audio.playing||''}));
 ok(await page.textContent('#scMusNote .w')==='During the Overmind fight','Overmind music describes the encounter during playback');
 ok(out.playing.k==='boss'&&out.playing.btn==='Stop'&&out.playing.pressed==='true','music preview plays, button reads Stop');
 ok(!/level\.mp3/.test(out.playing.game),'the game music is not playing during the preview');
 if(shot)await page.screenshot({path:shot+'-sound-check.png'});
 await page.selectOption('#scMus','victory');out.switched=await page.evaluate(()=>__astroRush.audio.preview);ok(out.switched==='victory','a new pick while playing switches track');
 await page.click('[data-scplay=music]');out.stopped=await page.evaluate(()=>({k:__astroRush.audio.preview,mood:__astroRush.audio.mood,btn:document.querySelector('[data-scplay=music]').textContent}));
 ok(out.stopped.k===null&&out.stopped.mood===out.mood&&out.stopped.btn==='Play','Stop ends the preview and the game mood is kept');
 /* closing Settings stops a preview; arrow keys switch tabs */
 await page.click('[data-scplay=music]');await page.keyboard.press('Escape');out.closed=await page.evaluate(()=>({k:__astroRush.audio.preview,hidden:document.getElementById('pov').hidden}));
 ok(out.closed.k===null&&out.closed.hidden,'closing Settings stops the preview');
 await page.click('#menuBtn');await page.click('#setBtn');await page.focus('#stGenT');await page.keyboard.press('ArrowRight');
 out.keys=await page.evaluate(()=>({tabs:[...document.querySelectorAll('#pmodal [role=tab]')].map(b=>b.getAttribute('aria-selected')).join(','),focus:document.activeElement.id}));
 ok(out.keys.tabs==='false,true,false'&&out.keys.focus==='stAstT','ArrowRight moves to Assists');
 await page.keyboard.press('End');out.end=await page.evaluate(()=>document.activeElement.id);ok(out.end==='stSndT','End moves to Audio');
 await page.keyboard.press('Escape');
 console.log(JSON.stringify({out,fail},null,1));console.log('errors',errors);await browser.close();process.exit(fail.length?1:0)})();
