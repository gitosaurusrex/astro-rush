// A hit on the Skiff, then your thrust roll (v0.41.2): the thrust roll's void opens only once the explosion on the
// Skiff has played out and its sound has ended, plus half a beat (250 ms at Normal, half at Fast, 1.5x at Slow).
// With Die rolls Off the turn starts at once, as before. Since v0.41.4 the same goes for your own hit when your shot
// ends the turn. Jumps straight to the moment: the Skiff is placed 2 hexes from a ray turret with nothing else in reach,
// the turret's roll forced to hit and the thrust forced, then Hold ends the turn; or, for your hit, the Skiff lined up
// on the turret after its move, your roll forced to hit, then Fire ray ends the turn (no gameplay). node hitsettle.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({dice:'normal'});await start(page,'solo');const bad=[];
 const ok=(c,m)=>{console.log((c?'  ok   ':'  FAIL ')+m);if(!c)bad.push(m)};
 const run=(dice,speed,mine)=>page.evaluate(async([dice,speed,mine])=>{const A=__astroRush,S=A.S,s=S.ship;
  while(A.busy||S.phase!=='move'&&S.phase!=='fire')await new Promise(r=>setTimeout(r,40));
  A.setOpt('dice',dice);A.setOpt('speed',speed);
  const free=(x,y)=>y>=0&&S.cells[y]&&S.cells[y][x]&&!S.cells[y][x].w&&!S.ents.some(e=>e.alive&&e.x===x&&e.y===y);
  const tur=S.ents.find(e=>e.alive&&e.type==='turret'&&e.y>=3&&free(e.x,e.y-2));
  s.x=tur.x;s.y=tur.y-2;s.alt=0;s.hull=4;s.fuel=16;S.plan=0;S.cf=[];S.salv=[];
  S.ents.forEach(e=>{if(e!==tur&&e.alive&&(e.type==='fighter'||Math.abs(e.y-s.y)<=4))e.alive=false});
  A.refresh();await new Promise(r=>setTimeout(r,300));
  if(mine){S.shot=false;S.phase='fire';A.setAim('N')}else S.shot=true;S.phase='fire';A.clearRolls();A.forceRolls(6,3);
  const hull=s.hull,was=()=>mine?!tur.alive:s.hull<hull,T=()=>performance.now();let fxMove=-1,tHit=0,tFx=0,tFxOpen=-1,sndOpen=-1,tOpen=0,tMove=0,kinds=[],enemy=null;
  if(mine)A.doFire();else A.doHold();
  const t0=T();while(T()-t0<30000){const h=A.hit,v=A.void;
   if(!tHit&&was()){tHit=T();kinds=h.kinds}
   if(v.on&&!tHit)enemy=v.tag;
   if(tHit&&!tFx&&h.fx===0)tFx=T();
   if(v.on&&v.tag==='Thrust'&&!tOpen){tOpen=T();tFxOpen=h.fx;sndOpen=h.sndLeft}
   if(tHit&&S.phase==='move'&&!A.busy){tMove=T();fxMove=h.fx;break}
   await new Promise(r=>setTimeout(r,8))}
  return{enemy,hit:was(),kinds,thrust:S.thrust,fxAfterHit:tFx?Math.round(tFx-tHit):null,fxAtMove:fxMove,gapAfterFx:tOpen?Math.round(tOpen-tFx):null,fxAtOpen:tFxOpen,sndAtOpen:sndOpen,hitToMove:Math.round(tMove-tHit),opened:!!tOpen}},[dice,speed,mine]);
 const r={};
 for(const[d,sp,beat]of[['normal','normal',250],['fast','normal',125],['slow','normal',375],['normal','fast',250]]){
  const o=r[d+'/'+sp]=await run(d,sp);console.log('  '+d+' rolls, '+sp+' speed',JSON.stringify(o));
  ok(o.hit&&o.thrust===3&&o.kinds.includes('boom'),`${d}/${sp}: the turret hits (explosion on the Skiff) and the thrust comes up 3`);
  ok(o.opened&&o.fxAtOpen===0&&o.sndAtOpen===0,`${d}/${sp}: the thrust void opens only after the explosion and its sound have finished`);
  ok(o.gapAfterFx>=beat*.9,`${d}/${sp}: then half a beat (${beat} ms) before the void opens: ${o.gapAfterFx} ms`)}
 // your hit destroys the turret, and each run clears what is near it, so these runs start on a fresh board
 const fresh=async()=>{await page.evaluate(()=>__astroRush.newGame(1));await page.waitForFunction(()=>__astroRush.S.phase==='move'&&!__astroRush.busy,null,{timeout:15000})};
 for(const[d,beat]of[['normal',250],['slow',375]]){await fresh();
  const o=r['mine/'+d]=await run(d,'normal',true);console.log('  your hit, '+d+' rolls',JSON.stringify(o));
  ok(o.hit&&o.thrust===3&&o.kinds.includes('boom'),`your hit (${d}): the turret is destroyed in an explosion and the thrust comes up 3`);
  ok(o.opened&&o.fxAtOpen===0&&o.sndAtOpen===0,`your hit (${d}): the thrust void opens only after the explosion and its sound have finished`);
  ok(o.gapAfterFx>=beat*.9,`your hit (${d}): then half a beat (${beat} ms): ${o.gapAfterFx} ms`)}
 await fresh();const off=await run('off','normal');console.log('  off',JSON.stringify(off));
 ok(off.hit&&!off.opened&&off.fxAtMove>0,'Die rolls Off: no void, and the turn starts without waiting for the explosion');
 console.log('errors',JSON.stringify(errors));await browser.close();process.exit(bad.length||errors.length?1:0)})();
