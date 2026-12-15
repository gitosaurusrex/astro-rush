// The Overmind's shield die (v0.42.3): it is rolled only while the Overmind has a shield to move. Jumps straight to the
// end of the player's turn in the approach zone (no gameplay): the Skiff is placed, every other enemy is cleared, the
// shields are set, and the rolls are forced. With no shields left (two Pylons down) the enemy's turn opens no
// "Overmind shields" void, plays no shield sound (Deflector, shieldBlock) and logs no shield line, and the first forced
// roll goes to the next thrust die. With one shield the die is still rolled, moves it and plays the sound. Also checks
// that slideShields on no shields plays nothing. Runs with Die rolls at Normal so the voids can be seen. node shieldroll.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({dice:'normal'});await start(page,'solo');const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 const out=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind,heard=[],tags=[],X=A.audio.SFX;
  /* sfx() reaches SFX[name] only once audio is unlocked and sound effects are on: record each read */
  for(const k of Object.keys(X)){let v=X[k];Object.defineProperty(X,k,{get(){heard.push(k);return v},set(n){v=n},enumerable:true,configurable:true})}
  /* every void that opens, by its tag */
  const poll=setInterval(()=>{const v=A.void;if(v.on&&v.tag&&tags[tags.length-1]!==v.tag)tags.push(v.tag)},20);
  const idle=async()=>{while(A.busy||S.phase!=='move'&&S.phase!=='fire'){if(S.phase==='over')return;await new Promise(r=>setTimeout(r,40))}};
  /* the end of your turn in the approach zone with the given shields: nothing else on the board can fire or roll */
  const turn=async(shields,...rolls)=>{await idle();
   S.ents.forEach(e=>{if(e.alive&&!['overmind','keeper','gen','fuel','repair'].includes(e.type))e.alive=false});
   om.down=[];om.hp=5;om.alive=true;om.shields=shields.slice();s.x=3;s.y=D.ZONE_Y+1;s.alt=1;s.hull=4;s.fuel=16;S.cf=[];S.plan=1;
   S.shot=true;S.phase='fire';A.syncRP();A.refresh();A.clearRolls();A.forceRolls(...rolls);heard.length=0;tags.length=0;const n0=S.log.length,t0=S.turn;
   await A.doHold();await idle();
   return{shields:om.shields.slice(),thrust:S.roll,turned:S.turn===t0+1,tags:tags.slice(),heard:heard.slice(),
    log:S.log.slice(0,Math.max(0,S.log.length-n0+1)).map(l=>l.m).filter(m=>/shield/i.test(m))}};
  const r={};
  r.none=await turn([],6,2);
  r.one=await turn([2],6,2);
  /* the hook itself: nothing to move, no sound */
  om.shields=[];heard.length=0;await A.slideShields(om,1);r.slideNone={shields:om.shields.slice(),heard:heard.slice()};
  clearInterval(poll);return r});
 const has=(h,n)=>h.includes(n);
 ok(out.none.turned,'no shields: the enemy turn ends and your next turn starts');
 ok(!out.none.tags.includes('Overmind shields'),'no shields: no Overmind shields void');
 ok(out.none.tags.includes('Thrust'),'no shields: the thrust void still opens');
 ok(out.none.thrust===6,'no shields: the first forced roll goes to the thrust die (no shield roll took it)');
 ok(!has(out.none.heard,'shieldBlock'),'no shields: no shield sound (Deflector)');
 ok(!out.none.log.length,'no shields: no shield line in the log');
 ok(out.one.tags.includes('Overmind shields'),'one shield: the Overmind shields void opens');
 ok(out.one.thrust===2,'one shield: the shield die takes the first forced roll, thrust the second');
 ok(out.one.shields.join()==='3','one shield: a 6 moves it right, spire E to spire G');
 ok(has(out.one.heard,'shieldBlock'),'one shield: the shield sound plays as it moves');
 ok(out.one.log.some(m=>/shields move right/.test(m)),'one shield: the log says the shields move right');
 ok(!out.slideNone.heard.includes('shieldBlock')&&!out.slideNone.shields.length,'slideShields with no shields plays no sound');
 console.log(JSON.stringify({...out,fail},null,1));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();
