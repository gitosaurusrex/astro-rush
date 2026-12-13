// Die rolls (v0.36.0): every roll opens a round void in the middle of the board, a 3D die tumbles and lands on the
// rolled face, the outcome word flashes, and the void closes. node dievoid.js [shots-dir]
// 1. Normal lasts about 2 s; Fast about half; Slow about 1.5x; Off shows no void and returns at once.
// 2. Words and colours: your HIT green, your MISS red, enemy HIT red, enemy MISS green, THRUST n in the roll's colour.
// 3. A click, Space or Enter skips ahead, and that Space doesn't reach the game.
// 4. Salvage is one d20: a Dart needs 17+, a scanner dish 15+, an ion tower 14+; a forced 20 drops a canister and a
//    forced 1 counts a dry kill. It rolls without a void (SALVAGE_VOID off), though the d20 void still works.
// 5. Reduce motion: the void fades in and out and the die doesn't tumble.
// 6. The Die rolls slider in Settings > General shows Off · Fast · Normal · Slow and is remembered.
const {open,start}=require('./lib');const fs=require('fs'),path=require('path');
const DIR=process.argv[2];if(DIR)fs.mkdirSync(DIR,{recursive:true});
(async()=>{const {browser,page,errors}=await open({dice:'normal'});await start(page,'solo');
 const out={},bad=[];const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad.push(m)};
 const timed=(args)=>page.evaluate(async a=>{const t0=performance.now();await __astroRush.roll(...a);return Math.round(performance.now()-t0)},args);
 /* 1. lengths */
 for(const d of ['normal','fast','slow','off']){await page.evaluate(d=>__astroRush.setOpt('dice',d),d);out[d]=await timed(['Your ray · Ray turret',4,true,{force:5}])}
 console.log('  lengths',JSON.stringify(out));
 ok(out.normal>=1900&&out.normal<2900,'Normal about 2 s');ok(out.fast>=900&&out.fast<out.normal*.7,'Fast about half');
 ok(out.slow>=2900&&out.slow>out.normal*1.3,'Slow about 1.5x');ok(out.off<60,'Off returns at once');
 await page.evaluate(()=>__astroRush.setOpt('dice','normal'));
 /* 2. words and colours, sampled after the die lands */
 const look=async(args,name)=>{await page.evaluate(a=>{if(a[3].wt){const t=a[3].wt;a[3].word=()=>t}window.__rp=__astroRush.roll(...a)},args);
  await page.waitForFunction(()=>__astroRush.void.on&&__astroRush.void.t>1250,null,{timeout:8000});
  const r=await page.evaluate(()=>{const w=document.querySelector('.vroll .vw'),cs=getComputedStyle(w);return{word:w.textContent,cls:w.className,color:cs.color,op:+cs.opacity,tag:document.querySelector('.vroll .vtag').textContent,die:__astroRush.void.die,gl:__astroRush.void.gl}});
  if(DIR){await page.evaluate(()=>__astroRush.voidAt(1450));await page.waitForTimeout(400);await page.screenshot({path:path.join(DIR,name+'.png')});await page.evaluate(()=>__astroRush.voidAt(null))}
  await page.evaluate(()=>window.__rp);return r};
 const g='rgb(87, 217, 138)',rd='rgb(255, 77, 90)';
 const yh=await look(['Your ray · Ray turret',4,true,{force:5}],'your-hit');ok(yh.word==='HIT'&&yh.color===g&&yh.op>.5&&yh.gl,'your HIT is green: '+JSON.stringify(yh));
 const ym=await look(['Your ray · Ray turret',4,true,{force:2}],'your-miss');ok(ym.word==='MISS'&&ym.color===rd,'your MISS is red');
 const eh=await look(['Dart fires',4,false,{force:6}],'enemy-hit');ok(eh.word==='HIT'&&eh.color===rd,'enemy HIT is red');
 const em=await look(['Dart fires',4,false,{force:1}],'enemy-miss');ok(em.word==='MISS'&&em.color===g,'enemy MISS is green');
 const th=await look(['Thrust',0,true,{kind:'thrust',force:4,wt:'THRUST 4'}],'thrust');ok(th.word==='THRUST 4'&&th.color==='rgb(58, 216, 255)','THRUST 4 in cyan');
 const om=await look(['Overmind shields',0,false,{kind:'om',force:6,wt:'MOVE RIGHT ▶'}],'shields');ok(om.color==='rgb(169, 123, 255)','shield move in violet');
 /* 3. skip */
 out.skip=await page.evaluate(async()=>{const t0=performance.now(),ph=__astroRush.S.phase,p=__astroRush.roll('Dart fires',4,false,{force:3});await new Promise(r=>setTimeout(r,400));
  document.dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true,cancelable:true}));await p;return{ms:Math.round(performance.now()-t0),same:__astroRush.S.phase===ph}});
 ok(out.skip.ms<1400&&out.skip.same,'Space skips ahead and stays out of the game: '+JSON.stringify(out.skip));
 out.click=await page.evaluate(async()=>{const t0=performance.now(),p=__astroRush.roll('Dart fires',4,false,{force:3});await new Promise(r=>setTimeout(r,400));
  const st=document.getElementById('stage');st.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,100));st.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));await p;return Math.round(performance.now()-t0)});
 ok(out.click<1300,'two clicks end it: '+out.click+' ms');
 /* 4. salvage on a d20 */
 out.need=await page.evaluate(()=>{const A=__astroRush;A.S.pity=0;A.S.ship.hull=4;A.S.ship.fuel=20;return ['fighter','turret','radar','flak'].map(A.salvNeed)});
 ok(out.need.join()==='17,17,15,14','d20 needs: Dart/turret 17+, scanner 15+, ion tower 14+ ('+out.need+')');
 out.drop=await page.evaluate(async()=>{const A=__astroRush,S=A.S;S.salv.length=0;S.pity=0;const d=S.ents.find(e=>e.alive&&e.type==='fighter');A.clearRolls();A.forceSalvage(20);
  const t0=performance.now(),p=A.kill(d,true);const mid={...A.void};await p;return{mid,ms:Math.round(performance.now()-t0),salv:S.salv.length,pity:S.pity}});
 ok(!out.drop.mid.on&&out.drop.ms<300&&out.drop.salv===1&&out.drop.pity===0,'forced 20 drops a canister at once, no void: '+JSON.stringify(out.drop));
 out.dry=await page.evaluate(async()=>{const A=__astroRush,S=A.S;S.salv.length=0;S.pity=0;const d=S.ents.find(e=>e.alive&&e.type==='fighter');A.forceSalvage(1);await A.kill(d,true);return{salv:S.salv.length,pity:S.pity,log:S.log[0].m}});
 ok(out.dry.salv===0&&out.dry.pity===1&&/No salvage.*rolled 1, needed 17\+/.test(out.dry.log),'forced 1 is a dry kill: '+JSON.stringify(out.dry));
 if(DIR){await page.evaluate(()=>{const A=__astroRush,S=A.S;S.salv.length=0;S.pity=0;window.__rp=A.roll('Salvage · Dart',17,true,{die:'d20',kind:'salv',force:18,nostat:true,words:['NO SALVAGE','SALVAGE']})});
  await page.waitForFunction(()=>__astroRush.void.on);await page.evaluate(()=>__astroRush.voidAt(1450));await page.waitForTimeout(400);await page.screenshot({path:path.join(DIR,'salvage.png')});await page.evaluate(()=>__astroRush.voidAt(null));await page.evaluate(()=>window.__rp)}
 /* 5. Reduce motion */
 await page.evaluate(()=>__astroRush.setOpt('motion',true));
 out.rm=await page.evaluate(async()=>{const t0=performance.now(),p=__astroRush.roll('Dart fires',4,false,{force:2});let op=0,sc=[],spin=0,q0=null;
  while(__astroRush.void.on){await new Promise(r=>setTimeout(r,120));op=Math.max(op,+document.querySelector('.vroll .vw').style.opacity);sc.push(document.querySelector('.vroll .vhole').style.transform)}
  await p;return{op,scale:[...new Set(sc)].join('|'),ms:Math.round(performance.now()-t0)}});
 ok(out.rm.op>.9&&/^[^|]*scale\(1\)$/.test(out.rm.scale),'Reduce motion: the word shows early and the void fades rather than grows: '+JSON.stringify(out.rm));
 await page.evaluate(()=>__astroRush.setOpt('motion',false));
 /* 6. the slider */
 await page.evaluate(()=>openSettings(null,'gen'));await page.waitForSelector('[data-dice]');
 out.sl=await page.evaluate(()=>({labels:[...document.querySelectorAll('.sdl i')].map(i=>i.textContent).join(' · '),v:document.querySelector('[data-dice]').value}));
 await page.evaluate(()=>{const r=document.querySelector('[data-dice]');r.value=0;r.dispatchEvent(new Event('input',{bubbles:true}))});
 if(DIR)await page.locator('#pmodal').screenshot({path:path.join(DIR,'settings.png')});
 out.sl.after=await page.evaluate(()=>({opt:__astroRush.opt.dice,saved:localStorage.getItem('astro.dice'),on:document.querySelector('.sdl i.on').textContent}));
 ok(out.sl.labels==='Off · Fast · Normal · Slow'&&out.sl.v==='2'&&out.sl.after.opt==='off'&&out.sl.after.saved==='off'&&out.sl.after.on==='Off','slider Off · Fast · Normal · Slow, saved: '+JSON.stringify(out.sl));
 ok(!errors.length,'no page errors '+JSON.stringify(errors));
 await browser.close();if(bad.length){console.log(bad.length+' failed');process.exit(1)}console.log('all ok')})().catch(e=>{console.error(e);process.exit(1)});
