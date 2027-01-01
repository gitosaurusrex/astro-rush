// No die is ever shown in a boss fight (v0.51.0). Runs with Die rolls at Normal, where every roll opens the void, and
// jumps straight to the end of the player's turn (no gameplay). An Overmind turn with and without shields and a
// Gatekeeper turn that walks each distance open no void and use up no forced roll, and the next turn has 3 thrust. The
// shield sound plays only when a shield moves. In a sector the thrust die still opens its void.   node nodice.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({dice:'normal'});await start(page,'solo');const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 const out=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind,k=A.keeper,heard=[],tags=[],X=A.audio.SFX;
  /* sfx() reaches SFX[name] only once audio is unlocked and sound effects are on: record each read */
  for(const k of Object.keys(X)){let v=X[k];Object.defineProperty(X,k,{get(){heard.push(k);return v},set(n){v=n},enumerable:true,configurable:true})}
  /* every void that opens, by its tag */
  const poll=setInterval(()=>{const v=A.void;if(v.on&&v.tag&&tags[tags.length-1]!==v.tag)tags.push(v.tag)},20);
  const idle=async()=>{while(A.busy||S.phase!=='move'&&S.phase!=='fire'){if(S.phase==='over')return;await new Promise(r=>setTimeout(r,40))}};
  /* the end of your turn at a hex, with nothing on the board but the bosses */
  const turn=async(x,y,set)=>{await idle();
   S.ents.forEach(e=>{if(e.alive&&!['overmind','keeper','gen','fuel','repair'].includes(e.type)||e.boss)e.alive=false});
   Object.assign(s,{x,y,alt:1,hull:4,fuel:16});S.cf=[];S.lance=[];S.plan=1;S.shot=true;S.phase='fire';set();
   A.syncRP();A.refresh();A.clearRolls();A.forceRolls(6,2);heard.length=0;tags.length=0;const n0=S.log.length,t0=S.turn;
   await A.doHold();await idle();
   return{thrust:S.thrust,left:A.forceRolls()-0,turned:S.turn===t0+1,tags:tags.slice(),shieldSound:heard.includes('shieldBlock'),
    log:S.log.slice(0,Math.max(0,S.log.length-n0+1)).map(l=>l.m).filter(m=>/The Overmind shields/.test(m))}};
  const py=()=>({at:0,t:9,next:0}),r={walks:[]};
  r.none=await turn(3,D.ZONE_Y+1,()=>{om.shields=[];S.df.n=0;S.df.py=py()});
  r.one=await turn(3,D.ZONE_Y+1,()=>{om.shields=[0];S.df.n=1;S.df.py=py()});
  for(const n of[1,3,6])r.walks.push(await turn(4,D.ARENA_Y0,()=>{Object.assign(k,{x:4,step:n,sh:1});S.df.kp=py()}));
  r.sector=await turn(4,2,()=>{});
  clearInterval(poll);return r});
 for(const[n,t]of[['no shields',out.none],['one shield',out.one],...out.walks.map((t,i)=>['Gatekeeper walk '+[1,3,6][i],t])]){
  ok(t.turned&&t.thrust===3,n+': your next turn starts with 3 thrust');ok(!t.tags.length,n+': no die is shown ('+t.tags+')');ok(t.left===2,n+': no roll is used up')}
 ok(!out.none.shieldSound&&!out.none.log.length,'no shields: no shield sound and no shield line in the log');
 ok(out.one.shieldSound&&out.one.log.length===1,'one shield that moves: the sound and a log line');
 ok(out.sector.tags.includes('Thrust')&&out.sector.thrust===6,'in a sector the thrust die is still thrown');
 console.log(JSON.stringify({...out,fail},null,1));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();
