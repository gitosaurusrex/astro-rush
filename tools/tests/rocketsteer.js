// Homing rockets steer around ground pieces (v0.44.4): before, a rocket flew straight through a ray turret or Pylon and
// could end its move inside one, clipping into it, and your ray then hit the piece instead of the rocket. Jumps straight
// to the end of your turn (no gameplay): the Skiff is placed in Sector B's last rows, where the Overmind is awake, every
// other enemy is cleared, a rocket and a ground piece are set, and the rolls are forced. Each rocket step is recorded.
// Checks that a rocket with a turret, a Pylon or an ion tower straight in its way never enters that hex and still closes
// on you; that one with its whole way forward walled off by pieces sidesteps or holds rather than fly into them; that a
// rocket still reaches a Skiff flying over an ion tower, staying above the tower; and that the Skiff's scan card ("Threat")
// the rules hook rocketStep and the autopilot bot's model agree with the flight the game flies. node rocketsteer.js
const {open,start}=require('./lib');
(async()=>{const {browser,page,errors}=await open({});await start(page,'solo');const fail=[];const ok=(c,m)=>{if(!c)fail.push(m)};
 const out=await page.evaluate(async()=>{const A=__astroRush,S=A.S,s=S.ship,D=A.DBG,om=A.overmind,R=A.rules;
  const idle=async()=>{while(A.busy||S.phase!=='move'&&S.phase!=='fire'){if(S.phase==='over')return;await new Promise(r=>setTimeout(r,40))}};
  const dist=(a,b)=>R.hexDist(a[0],a[1],b[0],b[1]);
  /* the end of your turn with the Skiff at (sx,sy,sa), ground pieces gs [[type,x,y]] and a rocket at (rx,ry,ra) */
  const turn=async(sp,gs,rk,...rolls)=>{await idle();
   S.ents.forEach(e=>{if(e.alive&&e.type!=='overmind')e.alive=false});
   om.down=[];om.hp=5;om.alive=true;om.shields=[0,1];[s.x,s.y,s.alt]=sp;s.hull=4;s.fuel=16;S.plan=s.alt;S.cf=[];
   const pcs=gs.map(([type,x,y])=>({type,x,y,alt:0,id:S.nextId++,hp:R.SPEC[type].hp,alive:true}));
   const m={type:'missile',x:rk[0],y:rk[1],alt:rk[2],id:S.nextId++,hp:1,alive:true};
   /* record every hex and altitude the rocket takes (the game sets x, y, then alt) */
   const path=[];let ma=m.alt;Object.defineProperty(m,'alt',{get(){return ma},set(v){ma=v;path.push([m.x,m.y,v])},enumerable:true,configurable:true});
   S.ents.push(...pcs,m);A.syncRP();A.refresh();
   /* what the rules hook and the scan card's threat line predict before the Overmind moves */
   const pred=[];{let q={x:m.x,y:m.y,alt:m.alt},pv=null;for(let i=0;i<3;i++){const[x,y,a]=R.rocketStep(q,s,S.ents,pv);pv=[q.x,q.y];q={x,y,alt:a};pred.push([x,y,a]);if(x===s.x&&y===s.y&&a===s.alt)break}}
   const threat=isThreat(m);
   /* the autopilot bot's own model of the flight (its drift check) */
   const bp=window.AstroAutopilot?AstroAutopilot.create(R).predictAir(S).find(e=>e.id===m.id):null,bot=bp?[bp.x,bp.y,bp.alt,bp.alive]:null;
   S.shot=true;S.phase='fire';A.clearRolls();A.forceRolls(...rolls);const hull0=s.hull,n0=S.log.length;
   await A.doHold();await idle();
   const ground=new Set(pcs.map(p=>p.x+','+p.y));
   return{start:rk,ship:sp,path,pred,threat,bot,alive:m.alive,end:[m.x,m.y,ma],hull:s.hull,hull0,
    intoPiece:path.filter(([x,y])=>ground.has(x+','+y)&&!(x===sp[0]&&y===sp[1])).length,
    closer:dist([m.x,m.y],sp)<dist(rk,sp),log:S.log.slice(0,S.log.length-n0).map(l=>l.m).filter(t=>/rocket/i.test(t))}};
  const Z=D.ZONE_Y,r={};
  /* a turret straight between the rocket (E60, ALT 0) and the Skiff (E54, ALT 0) */
  r.turret=await turn([4,Z-2,0],[['turret',4,Z+2]],[4,Z+3,0],3,3,3);
  /* the same with a Pylon, and with an ion tower (2 high) */
  r.pylon=await turn([4,Z-2,0],[['gen',4,Z+2]],[4,Z+3,0],3,3,3);
  r.flak=await turn([4,Z-2,0],[['flak',4,Z+2]],[4,Z+3,0],3,3,3);
  /* walled off: every hex toward the Skiff from the rocket on E59 holds a piece */
  {const fwd=['S','SW','SE'].map(d=>R.hexStep(4,Z+2,d));r.boxed=await turn([4,Z-2,0],fwd.map(([x,y])=>['turret',x,y]),[4,Z+2,0],3,3,3);r.boxed.blockers=fwd}
  /* the Skiff at ALT 2 over an ion tower (2 high) on E57; the rocket next to it on E58 at ALT 0 dives in over the tower
     (the tower itself fires first and misses on a forced 1; the rocket's forced 6 hits) */
  r.over=await turn([4,Z+1,2],[['flak',4,Z+1]],[4,Z+2,0],1,6,3,3);
  return r});
 for(const k of['turret','pylon','flak']){const v=out[k];
  ok(v.path.length===3,`${k}: the rocket flies its three steps`);
  ok(!v.intoPiece,`${k}: the rocket never enters the piece's hex`);
  ok(v.alive&&v.closer,`${k}: the rocket is still flying and closer to the Skiff`);
  ok(JSON.stringify(v.path)===JSON.stringify(v.pred),`${k}: rocketStep predicts the game's flight`)}
 for(const[k,v]of Object.entries(out))ok(JSON.stringify(v.bot)===JSON.stringify([...v.end,v.alive]),`${k}: the autopilot bot predicts where the rocket ends`);
 ok(!out.boxed.intoPiece,'boxed: the rocket never flies into a piece walling off its way');
 ok(out.boxed.alive,'boxed: the rocket is still flying');
 ok(JSON.stringify(out.boxed.path)===JSON.stringify(out.boxed.pred),'boxed: rocketStep predicts the game\'s flight');
 ok(out.over.threat,'over an ion tower: the scan card calls the rocket a threat');
 ok(!out.over.alive&&out.over.hull===out.over.hull0-1,'over an ion tower: the rocket reaches the Skiff and its forced 6 hits');
 ok(out.over.path.length===1&&out.over.path[0][2]===2,'over an ion tower: the rocket enters the tower\'s hex at ALT 2, above the tower, not inside it');
 ok(out.over.log.some(t=>/Homing rocket hits you/.test(t)),'over an ion tower: the log says the rocket hits you');
 console.log(JSON.stringify({...out,fail}));console.log('errors',JSON.stringify(errors));
 await browser.close();process.exit(fail.length||errors.length?1:0)})();
