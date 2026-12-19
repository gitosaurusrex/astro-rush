// The end banners hold still where they should (v0.41.3): jumps straight to the DEFEAT and VICTORY banners (no gameplay)
// and checks the Overmind's keep on the DEFEAT emblem (the tall middle tower with the eye) lights once and then stays
// steady: its face and the eye's glow never pulse, with Reduce motion off or on (Reduce motion used to squeeze their
// endless pulse into a 0.01 s loop, a fast flicker). The five spires' light shafts still strobe slowly, as in the game,
// and hold still with Reduce motion. Also checks that a Skiff lined up on a spire when the mission ends loses its target
// outline on both banners. Since v0.43.0 it also checks the VICTORY banner's Skiff: it climbs into place, its wing lights
// once and holds, its canopy opens, and its engine flames pulse slowly (held still with Reduce motion).
// SHOT=<prefix> saves both banners.
const {open,start}=require('./lib');
(async()=>{const SHOT=process.env.SHOT;const {browser,page,errors}=await open({viewport:{width:1280,height:800},hideDebug:true});let bad=0;
 const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};await start(page,'solo');
 // the Skiff lined up on spire E (three rows away), so the target outline is on when the mission ends
 const lineUp=async()=>{
  await page.evaluate(()=>{const A=__astroRush,S=A.S;S.ship.x=4;S.ship.y=A.DBG.SPIRE_Y-3;S.ship.alt=2;
   S.ship.hull=Math.max(S.ship.hull,1);S.phase='fire';S.aim='N';S.shot=false;A.syncRP();A.snapCamera();A.refresh()});
  await page.waitForFunction(()=>__astroRush.outline().on,null,{timeout:45000});
 };
 const outlined=()=>page.evaluate(()=>__astroRush.outline().on);
 // every endless animation running under an element, by class name
 const loops=sel=>page.evaluate(sel=>[...new Set(document.querySelector(sel).getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===Infinity&&a.playState==='running').map(a=>(a.effect.target.getAttribute('class')||a.effect.target.tagName).split(' ')[0]))].sort(),sel);
 // the keep's face, the eye's glow and spire E's shaft, sampled every 80 ms
 const sample=async(ms)=>{const out=[];const t0=Date.now();while(Date.now()-t0<ms){out.push(await page.evaluate(()=>{const q=s=>getComputedStyle(document.querySelector('#defeat .dward '+s));
   const h=q('.halo');return{face:+q('.t2 .lit').opacity,glow:+h.opacity,tf:h.transform,shaft:+getComputedStyle(document.querySelectorAll('#defeat .dward .shaft')[2]).opacity}}));await page.waitForTimeout(80)}return out};
 const spread=(a,k)=>Math.max(...a.map(s=>s[k]))-Math.min(...a.map(s=>s[k]));
 const hideDefeat=()=>page.evaluate(()=>{const d=document.querySelector('#defeat');d.hidden=true;d.classList.remove('done')});

 for(const rm of[false,true]){const tag=rm?'Reduce motion':'motion on';
  await page.evaluate(rm=>__astroRush.setOpt('motion',rm),rm);
  await lineUp();ok(await outlined(),tag+': the spire the Skiff is lined up on is outlined in play');
  await page.evaluate(()=>{__astroRush.S.ship.hull=0;endVoyage(false,'Your Skiff was blasted out of the sky.')});
  await page.waitForFunction(()=>!document.querySelector('#defeat').hidden,null,{timeout:15000});
  ok(!(await outlined()),tag+': no target outline once the mission is over');
  // the keep has lit by 1.85 s (its eye's glow last); sample the rest of the build-up, then the finished banner
  // Read the CSS timeline directly. Under software rendering the page can
  // paint much later than the wall-clock timer in the Playwright process.
  const end=await page.evaluate(()=>Math.max(0,...document.querySelector('#defeat .dward')
   .getAnimations({subtree:true}).filter(a=>['dftTier','dftOrb'].includes(a.animationName)).map(a=>a.effect.getComputedTiming().endTime)));
  ok(end<=1851,tag+': the face and eye finish lighting within 1.85 s');
  await page.waitForFunction(()=>document.querySelector('#defeat .dward').getAnimations({subtree:true})
   .every(a=>!['dftTier','dftOrb'].includes(a.animationName)||a.playState==='finished'),null,{timeout:5000});
  const build=await sample(700);
  await page.waitForFunction(()=>document.querySelector('#defeat').classList.contains('done'),null,{timeout:5000});const done=await sample(2000);
  const all=build.concat(done);
  ok(spread(all,'face')<.01&&Math.abs(all[0].face-.22)<.02,tag+': the keep\'s face lights once and holds at '+all[0].face.toFixed(2)+' (spread '+spread(all,'face').toFixed(3)+')');
  for(const s of all)s.sc=s.tf==='none'?1:+s.tf.slice(7).split(',')[0];
  ok(spread(all,'glow')<.02&&spread(all,'sc')<.02,tag+': the eye\'s glow holds still (opacity spread '+spread(all,'glow').toFixed(3)+', scale spread '+spread(all,'sc').toFixed(3)+')');
  const lp=await loops('#defeat .dward');
  ok(!lp.some(c=>/lit|halo|eye/.test(c)),tag+': no endless animation on the keep (loops: '+(lp.join(', ')||'none')+')');
  if(rm)ok(spread(done,'shaft')<.01,'Reduce motion: the spires\' light shafts hold still at '+done[0].shaft.toFixed(2));
  else ok(spread(done,'shaft')>.2,'motion on: the spires\' light shafts still strobe slowly (opacity '+Math.min(...done.map(s=>s.shaft)).toFixed(2)+' to '+Math.max(...done.map(s=>s.shaft)).toFixed(2)+')');
  if(SHOT&&!rm){await page.screenshot({path:SHOT+'defeat.png'});console.log('saved',SHOT+'defeat.png')}
  await hideDefeat();
  // VICTORY: the same lined-up Skiff, then the Overmind falls
  await page.evaluate(()=>{const S=__astroRush.S;S.phase='move';S.ship.hull=Math.max(S.ship.hull,1)});await lineUp();
  await page.evaluate(()=>endVoyage(true,'The Overmind is offline.'));
  await page.waitForFunction(()=>!document.querySelector('#victory').hidden,null,{timeout:15000});
  ok(!(await outlined()),tag+': no target outline behind the VICTORY banner');
  await page.waitForFunction(()=>document.querySelector('#victory').classList.contains('done'),null,{timeout:5000});
  const vl=await loops('#victory');
  if(rm)ok(vl.every(c=>c==='vrays'),'Reduce motion: on VICTORY only the slow sun rays loop ('+(vl.join(', ')||'none')+')');
  else ok(vl.every(c=>c==='vrays'||c==='flame')&&vl.includes('flame'),'motion on: on VICTORY only the sun rays and the Skiff\'s engine flames loop ('+(vl.join(', ')||'none')+')');
  // the Skiff emblem (v0.43.0): it has climbed into place, its wing lit once and holds, its canopy is open, and its
  // engine flames pulse slowly (2.4 s), or hold still with Reduce motion
  const vs=async()=>page.evaluate(()=>{const q=s=>getComputedStyle(document.querySelector('#victory .vship '+s));
   return{climb:q('.climb').transform,climbOp:+q('.climb').opacity,lit:+q('.lit').opacity,can:q('.can').transform,flame:+getComputedStyle(document.querySelectorAll('#victory .vship .flame')[0]).opacity}});
  const vss=[];const t1=Date.now();while(Date.now()-t1<2600){vss.push(await vs());await page.waitForTimeout(80)}
  const still=m=>m==='none'||m==='matrix(1, 0, 0, 1, 0, 0)';
  ok(vss.every(s=>still(s.climb)&&s.climbOp===1),tag+': the Skiff has climbed into place and stays there');
  ok(spread(vss,'lit')<.01&&Math.abs(vss[0].lit-.12)<.02,tag+': the Skiff\'s wing lights once and holds at '+vss[0].lit.toFixed(2));
  ok(vss.every(s=>still(s.can)),tag+': the canopy is open');
  if(rm)ok(spread(vss,'flame')<.01,'Reduce motion: the engine flames hold still at '+vss[0].flame.toFixed(2));
  else{const sp=spread(vss,'flame');ok(sp>.08&&sp<.3,'motion on: the engine flames pulse slowly (opacity '+Math.min(...vss.map(s=>s.flame)).toFixed(2)+' to '+Math.max(...vss.map(s=>s.flame)).toFixed(2)+')')}
  if(SHOT&&!rm){await page.screenshot({path:SHOT+'victory.png'});console.log('saved',SHOT+'victory.png')}
  await page.evaluate(()=>{const v=document.querySelector('#victory');v.hidden=true;v.classList.remove('done')});
  await page.evaluate(()=>{const S=__astroRush.S;S.phase='move';S.ship.hull=3;S.ship.fuel=Math.max(S.ship.fuel,10)});
 }
 await page.evaluate(()=>__astroRush.setOpt('motion',false));
 ok(!errors.length,'no page errors'+(errors.length?': '+errors.join(' / '):''));
 await browser.close();process.exit(bad?1:0)})();
