// The Settings General tab's options (v0.27.0): Game speed, Graphics, Reduce motion and Colour-blind board; and the Assists tab
// (v0.33.0): Hints, Auto-aim, Course plotter warnings, Threat notes, Threat rings and Fire warning lines.
// Each applies at once (Graphics on reload) and is remembered after a reload. node settings.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();const out={},fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 await start(page,'solo');await page.waitForFunction(()=>!__astroRush.busy&&__astroRush.S.phase==='move',null,{timeout:20000});
 const timeWait=()=>page.evaluate(async()=>{let best=1e9;for(let i=0;i<3;i++){const t=performance.now();await __astroRush.wait(600);best=Math.min(best,performance.now()-t)}return Math.round(best)});  // best of 3: the headless page is busy rendering
 await page.click('#menuBtn');await page.click('#setBtn');
 out.defaults=await page.evaluate(()=>({opt:{...__astroRush.opt},segs:[...document.querySelectorAll('[data-seg][aria-checked=true]')].map(b=>b.dataset.seg+'='+b.dataset.val).join(' '),
  sw:[...document.querySelectorAll('#stGen [data-sw]')].map(b=>b.dataset.sw+'='+b.getAttribute('aria-checked')).join(' '),
  ast:[...document.querySelectorAll('#stAst [data-sw]')].map(b=>b.dataset.sw+'='+b.getAttribute('aria-checked')).join(' ')}));
 ok(out.defaults.segs==='speed=normal gfx=full'&&out.defaults.sw==='motion=false cb=false'&&out.defaults.ast==='hints=true autoAim=true plotter=true threat=true rings=false warn=true','defaults: Normal, Full, motion and colour-blind off; Assists all on except threat rings');
 /* Game speed: Fast halves every wait */
 out.normal=await timeWait();await page.click('[data-seg=speed][data-val=fast]');out.fast=await timeWait();
 out.k=await page.evaluate(()=>__astroRush.speedK());ok(out.k===.5&&out.normal>=580&&out.fast>=280&&out.fast<out.normal*.75,'Fast halves the waits');
 /* Hints off: no how-to steps, no Fire ray pulse */
 /* Fire warning lines off: warned crossfire keeps its red hexes but loses the thin beam along it */
 await page.click('#stAstT');
 // since v0.42.2 the lines show only in the enemy's turn: count them there, and check none show on your own turn
 const beams=(foe=true)=>page.evaluate(async foe=>{const A=__astroRush,S=A.S;S.cf=A.pickCrossfire(4,A.DBG.ZONE_Y+1,[],1);const ph=S.phase,ao=S.animOf;if(foe){S.phase='anim';S.animOf='enemy'}A.refresh();for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));const n=A.ovInfo().beams||0;S.phase=ph;S.animOf=ao;A.refresh();return n},foe);
 out.beamsMine=await beams(false);out.beamsOn=await beams();await page.click('[data-sw=warn]');out.beamsOff=await beams();
 out.warnOpt=await page.evaluate(()=>({opt:__astroRush.opt.warn,ls:localStorage.getItem('astro.warnLines')}));
 ok(out.beamsMine===0,'on your own turn no warning line shows, only the red hexes ('+out.beamsMine+')');
 ok(out.beamsOn>0&&out.beamsOff===0&&!out.warnOpt.opt&&out.warnOpt.ls==='0','fire warning lines off hides the beams along warned fire, and is saved');
 await page.evaluate(()=>{__astroRush.S.cf=[];__astroRush.refresh()});
 /* Threat rings: off in a mission by default; on, the hexes a turret covers at your planned altitude wear a red ring */
 const rings=()=>page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,t=S.ents.find(e=>e.alive&&e.type==='turret');
  s.x=t.x;s.y=t.y-4;s.alt=1;S.phase='move';S.shot=false;S.thrust=S.left=6;S.plan=1;A.syncRP();A.refresh();for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(r));return A.ovInfo().rings||0});
 out.ringsOff=await rings();await page.click('[data-sw=rings]');out.ringsOn=await rings();
 ok(out.ringsOff===0&&out.ringsOn>0,'threat rings show in a mission only when switched on');
 /* Auto-aim, Course plotter warnings and Threat notes switch off and are saved */
 for(const k of['autoAim','plotter','threat'])await page.click(`[data-sw=${k}]`);
 out.offs=await page.evaluate(()=>{const o=__astroRush.opt;return[o.autoAim,o.plotter,o.threat,localStorage.getItem('astro.autoAim'),localStorage.getItem('astro.plotter'),localStorage.getItem('astro.threat'),localStorage.getItem('astro.rings')].join()});
 ok(out.offs==='false,false,false,0,0,0,1','auto-aim, plotter warnings and threat notes off, saved; rings on, saved');
 await page.click('[data-sw=hints]');out.hints=await page.evaluate(()=>({ol:!!document.querySelector('#gb ol'),pulse:document.getElementById('fire').classList.contains('pulse')}));
 ok(!out.hints.ol&&!out.hints.pulse,'hints off hide the how-to steps and the pulse');
 /* Colour-blind board: palette, body class and the board key */
 await page.click('#stGenT');await page.click('[data-sw=cb]');out.cb=await page.evaluate(()=>({cls:document.body.classList.contains('cb'),key:getComputedStyle(document.querySelector('.bkey [data-tip=lg-ok] i')).backgroundColor}));
 ok(out.cb.cls&&out.cb.key==='rgb(74, 168, 255)','colour-blind board: blue Clear in the key');
 /* Reduce motion: the CSS reduce-motion blocks switch on, and a hit no longer shakes the camera */
 await page.click('[data-sw=motion]');
 out.motion=await page.evaluate(()=>{const sh=[...document.styleSheets].find(s=>!s.href);const rs=[...sh.cssRules].filter(r=>r.type===4&&/min-width: 0px/.test(r.media.mediaText));
  return{rm:__astroRush.reduceMotion(),rules:rs.length,die:getComputedStyle(Object.assign(document.createElement('div'),{className:'die spin'})).animationName}});
 ok(out.motion.rm&&out.motion.rules>=8,'reduce motion switches the CSS blocks on');
 out.shake=await page.evaluate(async()=>{__astroRush.shake=12;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return __astroRush.shake});ok(out.shake===0,'no screen shake');
 /* Hover must not dim a freshly enabled switch. */
 const pink=()=>page.evaluate(()=>getComputedStyle(document.querySelector('[data-sw=motion]')).backgroundColor);
 ok(await pink()==='rgb(255, 62, 165)','enabled switch stays pink under the pointer');
 /* Graphics stay on Full until the second dialog confirms the reload. */
 const lite='[data-seg=gfx][data-val=lite]';
 await page.click(lite);
 out.gfx=await page.evaluate(()=>({ls:localStorage.getItem('astroRush.graphics'),note:document.querySelector('#gfxNote').open,
  warning:document.querySelector('#gfxWarning').textContent}));
 ok(!out.gfx.ls&&out.gfx.note&&/mission/.test(out.gfx.warning),'warn about progress before saving');
 await page.click('#gfxCancel');
 ok(await page.isVisible('#stGen')&&await page.getAttribute(lite,'aria-checked')==='false','cancel returns to the original setting');
 await page.click(lite);
 await Promise.all([page.waitForEvent('load'),page.click('#gfxNote [data-reload]')]);
 await page.waitForFunction(()=>window.__astroRush&&window.__astroRush.S);
 out.after=await page.evaluate(()=>({opt:{...__astroRush.opt},lite:__astroRush.lite,cb:document.body.classList.contains('cb'),rm:__astroRush.reduceMotion()}));
 ok(out.after.opt.speed==='fast'&&!out.after.opt.hints&&!out.after.opt.warn&&out.after.opt.cb&&out.after.cb&&out.after.rm&&out.after.lite,'options remembered after a reload, lite graphics on');
 await page.evaluate(()=>localStorage.clear());
 console.log(JSON.stringify({out,fail},null,1));console.log('errors',errors);await browser.close();process.exit(fail.length?1:0)})();
