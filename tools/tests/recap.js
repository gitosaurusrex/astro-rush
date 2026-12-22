// The death recap's damage bar (v0.37.4): jumps straight to the DEFEAT debrief with set damage sources (no gameplay)
// and checks the one bar split by share of hits: segments and legend in step, whole percentages that add to 100,
// the final blow's marker, the fold into "Other" past six sources (the final blow's source keeps its colour),
// textures under the Colour-blind board setting, and the out-of-fuel card.
// SHOT=<path.png> saves the codex picture (assets/screenshot-death-recap.png) at 1280x800 @2x.
const {open,start}=require('./lib');
const CASES={
 three:{y:32,turn:13,src:{'Dart':2,'Ray turret · Sector A':1,'Gatekeeper laser beam':1},last:{name:'Gatekeeper laser beam',at:'B33',need:5,v:6,alt:0}},
 thirds:{y:20,turn:9,src:{'Dart':1,'Homing rocket':1,'Force field':1},last:{name:'Force field',at:'C21'}},
 many:{y:58,turn:31,src:{'Dart':3,'Ray turret · Sector A':2,'Homing rocket':2,'Force field':1,'Dart (ram)':1,'Gatekeeper laser beam':1,'Ram: Dart':1,'Overmind crossfire':1},last:{name:'Overmind crossfire',at:'D59',need:4,v:5,alt:1}},
 fuel:{y:40,turn:22,fuel:true,src:{'Dart':1}},
 codex:{y:61,turn:26,score:2550,src:{'Homing rocket':2,'Dart':1,'Ray turret · Sector B':1},last:{name:'Homing rocket',at:'F62',need:3,v:4,alt:0}},
};
async function show(page,s){await page.evaluate(s=>{const S=__astroRush.S;S.ship.y=s.y;S.turn=s.turn;S.score=s.score||0;S.ship.hull=s.fuel?2:0;if(s.fuel)S.ship.fuel=0;
  const t=ST();Object.assign(t,{shots:19,hits:11,run:0,best:9,lost:4,inc:7,dodged:3,low:0,burned:26,gained:3,alt:[18,5,3,0],rsum:68,rn:20,src:s.src,last:s.last||null});S.phase='over';S.won=false;refresh();
  showEnd(false,s.fuel?'Your tanks ran dry.':'Your Skiff was blasted out of the sky.')},s);await page.waitForTimeout(400);
 return page.evaluate(()=>{const c=document.querySelector('.recap .rc');return{h4:c.querySelector('h4').textContent,
  seg:[...c.querySelectorAll('.dmg i')].map(i=>({k:i.className,t:i.title,w:i.getBoundingClientRect().width,bg:getComputedStyle(i).backgroundImage})),
  lg:[...c.querySelectorAll('.lgd li')].map(l=>l.textContent.trim()),fb:(c.querySelector('.fb')||{}).textContent||'',old:c.querySelectorAll('.src').length}})}
(async()=>{const SHOT=process.env.SHOT;const {browser,page,errors}=await open({viewport:{width:1280,height:800},dpr:SHOT?2:1,hideDebug:true});let bad=0;
 const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};await start(page,'solo');
 const pct=r=>r.lg.map(t=>+t.match(/(\d+)%$/)[1]);
 let r=await show(page,CASES.three);
 ok(r.old===0&&r.seg.length===3&&r.lg.length===3,'one bar with three segments and three legend entries, no per-source rows');
 ok(/4 hits$/.test(r.h4),'heading carries the total: '+r.h4);
 ok(pct(r).join()==='50,25,25','shares 50/25/25 in order of damage: '+r.lg.join(' | '));
 ok(r.seg[0].w>r.seg[1].w*1.8&&Math.abs(r.seg[1].w-r.seg[2].w)<1,'segment widths follow the hits');
 ok(r.seg[2].k.includes('fin')&&!r.seg[0].k.includes('fin'),'the final blow\'s segment carries the marker');
 ok(/^Final blow: Gatekeeper laser beam at B33: it needed 5\+ and rolled a 6 while you held ALT 0\./.test(r.fb),'final blow line: '+r.fb);
 ok(r.seg.every(s=>s.bg==='none'),'plain colours with the Colour-blind board off');
 r=await show(page,CASES.thirds);ok(pct(r).reduce((a,b)=>a+b)===100,'thirds add to 100: '+pct(r).join('/'));
 r=await show(page,CASES.many);
 ok(r.seg.length===6&&/^Other/.test(r.lg[5])&&r.seg[5].k.includes('k0'),'eight sources fold to five plus Other: '+r.lg.join(' | '));
 ok(r.lg.some(t=>/^Overmind crossfire/.test(t))&&r.seg.find(s=>s.k.includes('fin')),'the final blow\'s source keeps its own colour and marker');
 ok(pct(r).reduce((a,b)=>a+b)===100,'shares add to 100: '+pct(r).join('/'));
 ok(/Other \(.*Ram: Dart/.test(r.seg[5].t),'Other names what it holds on hover: '+r.seg[5].t);
 r=await show(page,CASES.fuel);ok(/^Out of fuel/.test(r.h4)&&r.seg.length===1&&!r.seg[0].k.includes('fin')&&/tanks ran dry/.test(r.fb),'out of fuel: hits still shown, no final-blow marker');
 await page.evaluate(()=>__astroRush.setOpt('cb',true));r=await show(page,CASES.many);
 ok(r.seg[0].bg==='none'&&r.seg.slice(1,5).every(s=>s.bg!=='none'),'Colour-blind board: each source after the first gets a texture');
 await page.evaluate(()=>__astroRush.setOpt('cb',false));
 if(SHOT){await show(page,CASES.codex);await page.waitForTimeout(2500);await page.screenshot({path:SHOT});console.log('saved',SHOT)}
 ok(!errors.length,'no page errors'+(errors.length?': '+errors.join(' / '):''));
 await browser.close();process.exit(bad?1:0)})();
