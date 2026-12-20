// A knocked-out spire's warned fan (v0.44.4): at five spires one open spire warns of its fan of three
// crossfire lines. Before v0.44.4, knocking that spire out on your turn left the warning in place and the dead spire
// fired its whole fan anyway. Jumps straight to your attack step in the approach zone (no gameplay): the Skiff is placed
// on E60 at ALT 1, straight below spire E, on the fan spire E has just warned of, every other enemy is cleared and the
// rolls are forced. Checks that a hit on spire E drops its warned lines at once (red hexes fade, the debug view stops
// listing them, the log says so), and that the enemy's turn then fires no crossfire, rolls no crossfire die and costs no
// shield. A miss on spire E is the control: the fan still fires and rolls. node spirefan.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({});await start(page,'solo');const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 const out=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind,R=A.rules;
  const idle=async()=>{while(A.busy||S.phase!=='move'&&S.phase!=='fire'){if(S.phase==='over')return;await new Promise(r=>setTimeout(r,40))}};
  const xf=()=>(A.debugDump().match(/XF [ACEGI]-(SW|SE|S)\b/g)||[]).filter((v,i,a)=>a.indexOf(v)===i).sort();
  /* your attack step on E60 ALT 1, spire E open and lined up straight ahead, spire E's fan warned */
  const shot=async(...rolls)=>{await idle();
   S.ents.forEach(e=>{if(e.alive&&e.type!=='overmind')e.alive=false});
   om.down=[];om.hp=5;om.alive=true;om.shields=[0,1];s.x=4;s.y=D.SPIRE_Y-3;s.alt=1;s.hull=4;s.fuel=16;S.plan=1;
   S.cf=R.planVolley(s,om,S.ents,S.turn);
   S.shot=false;S.phase='fire';S.aim='N';A.syncRP();A.refresh();A.clearRolls();A.forceRolls(...rolls);
   const before={warned:S.cf.map(l=>l.d),sec:S.cf.length?S.cf[0].sec:null,onLine:S.cf.some(l=>l.hexes.some(([x,y])=>x===s.x&&y===s.y)),
    lined:A.laser().k==='ent'&&A.laser().sec===2,xf:xf()};
   const n0=S.log.length,t0=S.turn;
   const p=A.doFire();
   /* straight after the shot's roll, before the enemy's turn ends */
   while(!S.shot)await new Promise(r=>setTimeout(r,10));
   const mid={cf:S.cf.length,xf:xf()};
   await p;await idle();
   const log=S.log.slice(0,S.log.length-n0).map(l=>l.m);
   return{before,mid,next:[...new Set(S.cf.map(l=>l.sec))],down:om.down.slice(),hull:s.hull,turned:S.turn===t0+1,log}};
  const r={};
  /* the hit: E's fan drops; enemy's turn rolls the shield die (3, hold) and then the thrust die (2) */
  r.hit=await shot(6,3,2);
  /* the control, a miss: E's fan fires; the crossfire roll (6) hits, then shields (3) and thrust (2) */
  r.miss=await shot(1,6,3,2);
  return r});
 const {hit,miss}=out;
 for(const[k,v]of Object.entries(out)){
  ok(v.before.sec===2&&v.before.warned.length===3,`${k}: spire E has warned of its fan of three`);
  ok(v.before.onLine,`${k}: the Skiff starts on spire E's warned crossfire`);
  ok(v.before.lined,`${k}: the ray is lined up on spire E`);
  ok(['XF E-S','XF E-SE','XF E-SW'].every(n=>v.before.xf.includes(n)),`${k}: the debug view lists spire E's three lines`);
  ok(v.turned,`${k}: the enemy's turn ends and your next turn starts`)}
 ok(hit.next.length>1&&!hit.next.includes(2),'the next warning starts multi-spire fire and excludes E');
 ok(miss.next.length===1,'five surviving spires keep the opening rule');
 ok(hit.down.join()==='2','hit: spire E is knocked out');
 ok(hit.mid.cf===0,'hit: spire E\'s warned lines are dropped as soon as it is knocked out');
 ok(!hit.mid.xf.length,'hit: the debug view stops listing spire E\'s lines');
 ok(hit.log.some(m=>/Spire E's warned crossfire powers down/.test(m)),'hit: the log says spire E\'s warned crossfire powers down');
 ok(!hit.log.some(m=>/crossfire from spire E|crossfire misses/.test(m)),'hit: spire E\'s fan never fires (no crossfire roll in the log)');
 ok(hit.hull===4,'hit: no shield lost');
 ok(hit.log.some(m=>/shields hold \(rolled 3\)/.test(m)),'hit: the first enemy roll goes to the shield die, not a crossfire roll');
 ok(!miss.down.length,'miss: spire E stays live');
 ok(miss.mid.cf===3,'miss: spire E\'s warned lines stay');
 ok(miss.log.some(m=>/crossfire from spire E hits you/.test(m)),'miss: spire E\'s fan fires and hits on the forced 6');
 ok(miss.hull===3,'miss: the crossfire hit costs a shield');
 console.log(JSON.stringify({...out,fail},null,1));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();
