// Hit sounds (v0.36.1): a ray hit that damages a piece without destroying it plays Armour hit (the first hit on an
// ion tower and on a Pylon), the killing hit plays the Explosion, and knocking out an Overmind spire other than the
// last plays the Explosion. Jumps straight to each shot (no gameplay): the Skiff is placed in front of the target and
// the roll forced. Each SFX entry is read through a getter that records which sounds play. node hitsound.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open();await start(page,'solo');const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 const out=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,heard=[],X=A.audio.SFX;
  /* sfx() reaches SFX[name] only once audio is unlocked and sound effects are on: record each read */
  for(const k of Object.keys(X)){let v=X[k];Object.defineProperty(X,k,{get(){heard.push(k);return v},set(n){v=n},enumerable:true,configurable:true})}
  const on=A.audio.on.sfx;
  const idle=async()=>{while(A.busy||S.phase!=='move'&&S.phase!=='fire'){if(S.phase==='over')return;await new Promise(r=>setTimeout(r,40))}};
  /* one shot from 2 hexes in front of e (same column, aimed N), forced to hit, then back to a fresh fire step */
  const shoot=async(e,alt)=>{await idle();S.ents.forEach(o=>{if(o!==e&&o.alive&&o.x===e.x&&o.y<e.y&&o.y>=e.y-3&&o.type!=='overmind')o.alive=false});
   s.x=e.x;s.y=e.y-2;s.alt=alt;s.hull=4;s.fuel=16;S.shot=false;S.phase='fire';S.cf=[];S.plan=alt;A.refresh();
   A.setAim('N');A.clearRolls();A.forceRolls(6);heard.length=0;const hp=e.hp;await A.doFire();
   return{type:e.type,hp0:hp,hp:e.hp,alive:e.alive,heard:heard.slice()}};
  const r={};
  const flak=S.ents.find(e=>e.type==='flak'&&e.alive&&e.y>=3);r.flak1=await shoot(flak,1);r.flak2=await shoot(flak,1);
  const gen=S.ents.find(e=>e.type==='gen'&&e.alive&&e.y>=3);r.gen1=await shoot(gen,0);
  /* the Overmind: one spire, with its shield moved off */
  await idle();const om=A.overmind;om.shields=[4];s.x=A.SPIRES[0];s.y=A.DBG.SPIRE_Y-3;s.alt=1;s.hull=4;S.shot=false;S.phase='fire';S.cf=[];
  S.ents.forEach(e=>{if(e.type==='missile')e.alive=false});A.refresh();A.setAim('N');A.clearRolls();A.forceRolls(6);heard.length=0;
  const hp=om.hp;await A.doFire();r.spire={hp0:hp,hp:om.hp,heard:heard.slice()};
  return{...r,on}});
 const has=(h,n)=>h.includes(n);
 ok(out.on,'sound effects on');ok(out.flak1.hp===1&&out.flak1.alive&&has(out.flak1.heard,'armourHit')&&!has(out.flak1.heard,'explosion'),'first hit on an ion tower plays Armour hit, no Explosion');
 ok(!out.flak2.alive&&has(out.flak2.heard,'explosion')&&!has(out.flak2.heard,'armourHit'),'the killing hit on an ion tower plays the Explosion only');
 ok(out.gen1.alive&&out.gen1.hp===out.gen1.hp0-1&&has(out.gen1.heard,'armourHit'),'first hit on a Pylon plays Armour hit');
 ok(out.spire.hp===out.spire.hp0-1&&has(out.spire.heard,'explosion'),'knocking out a spire (not the last) plays the Explosion');
 console.log(JSON.stringify({...out,fail},null,1));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();
